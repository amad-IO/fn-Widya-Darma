"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Reveal from "@/components/shared/Reveal";
import { Globe, Sparkle } from "@/components/shared/Svg";
import { questionSchema, type QuestionValues } from "@/lib/chat";
import { cmsLink, type CmsContent } from "@/lib/site-content";
import { chatShortcuts, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";
import { cn } from "@/lib/utils";

type Exchange = { id: string; text: string; reply?: string; pending?: boolean };
type HistoryMessage = { message_id: number; sender: string; message: string };

const visitorKey = "widya-school-chat-visitor";

function chatVisitor() {
  const token = Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  try {
    const saved = localStorage.getItem(visitorKey);
    if (saved && /^[a-f0-9]{48}$/.test(saved)) return saved;
    localStorage.setItem(visitorKey, token);
  } catch {
    // Private browsing settings may prevent access to storage.
  }
  return token;
}

function toExchanges(messages: HistoryMessage[]) {
  const exchanges: Exchange[] = [];
  for (const message of messages) {
    if (message.sender === "user") {
      exchanges.push({ id: String(message.message_id), text: message.message });
    } else if (message.sender === "bot") {
      const last = exchanges.at(-1);
      if (last) last.reply = message.message;
    }
  }
  return exchanges;
}

export default function SchoolChat({ content }: { content: CmsContent }) {
  const t = (key: string) => publicText(content, `chat.${key}`);
  const shortcuts = publicList(content, "chat.shortcuts", chatShortcuts)
    .flatMap(({ href, label }) => cmsLink(href) ? [{ href: cmsLink(href), label }] : []);
  const [questions, setQuestions] = useState<Exchange[]>([]);
  const [ready, setReady] = useState(false);
  const visitor = useRef("");
  const conversation = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<QuestionValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { question: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  useEffect(() => {
    const controller = new AbortController();
    visitor.current = chatVisitor();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
    void fetch(`/api/chat/history/${encodeURIComponent(visitor.current)}`, { signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return;
        const result = await response.json() as { data?: { messages?: HistoryMessage[] } };
        if (!controller.signal.aborted && Array.isArray(result.data?.messages)) {
          setQuestions(toExchanges(result.data.messages));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setReady(true);
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (conversation.current)
      conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [questions]);

  async function submit(values: QuestionValues) {
    if (!ready || isSubmitting) return;
    const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
    setQuestions((previous) => [...previous, { id, text: values.question, pending: true }]);
    reset();
    let reply: string | undefined;
    try {
      const response = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ visitor_token: visitor.current, message: values.question }),
        signal: AbortSignal.timeout(30_000),
      });
      const result = await response.json() as { data?: { bot_response?: unknown } };
      if (response.ok && typeof result.data?.bot_response === "string") reply = result.data.bot_response;
    } catch {
      // The exchange remains visible with the configured service error text.
    } finally {
      setQuestions((previous) => previous.map((item) =>
        item.id === id ? { ...item, pending: false, reply } : item,
      ));
      setFocus("question");
    }
  }

  return (
    <section
      aria-labelledby="ai-heading"
      className="ai-workspace relative isolate overflow-hidden px-6 sm:px-10"
    >
      {/* Background foto abu-abu putih & transparan (berbeda dari Beranda) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <Image
          src={publicImage(t("hero.image"), "/images/31.webp")}
          alt=""
          fill
          priority
          unoptimized
          style={{ objectPosition: publicPosition(t("hero.position")) }}
          sizes="100vw"
          className="object-cover object-center grayscale opacity-45 contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#f6f7f9]/55 via-white/50 to-[#f6f7f9]/95" />
      </div>

      <div className="mx-auto flex h-full w-full max-w-6xl flex-1 flex-col">
        <div
          className={cn(
            "mx-auto flex w-full max-w-3xl flex-1 flex-col",
            questions.length === 0
              ? "justify-center pb-10 pt-8 sm:pb-12 sm:pt-10"
              : "justify-end pb-10 pt-6",
          )}
        >
          {questions.length === 0 ? (
            <Reveal className="text-center">
              <div
                aria-hidden="true"
                className="ai-orb mx-auto mb-7 h-16 w-16"
              />
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.2em] text-slate-400">
                {t("hero.label")}
              </p>
              <h1
                id="ai-heading"
                className="text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-[34px]"
              >
                {t("hero.title")}
                <br />
                <span className="mt-1.5 inline-block">
                  {t("hero.subtitle")}{" "}
                  <span className="ai-heading-accent">{t("hero.accent")}</span>
                </span>
              </h1>
              <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-muted sm:text-sm">
                {t("hero.intro")}
              </p>
            </Reveal>
          ) : (
            <>
              <h1 id="ai-heading" className="sr-only">
                {t("conversation.title")}
              </h1>
              <div
                ref={conversation}
                role="log"
                aria-label={t("conversation.title")}
                aria-live="polite"
                aria-relevant="additions"
                className="mb-6 max-h-[48svh] space-y-7 overflow-y-auto px-1 py-4"
              >
                {questions.map((item) => (
                  <div key={item.id} className="space-y-5">
                    <div className="flex justify-end">
                      <div className="max-w-[90%] rounded-2xl rounded-br-md bg-blue-50 px-5 py-3.5 text-sm leading-7 text-blue-950 sm:max-w-[80%]">
                        <span className="sr-only">Kamu: </span>
                        <p className="whitespace-pre-wrap break-words">
                          {item.text}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white"
                      >
                        <Sparkle className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="mb-2 text-xs font-semibold text-ink">
                          {t("conversation.assistant")}
                        </p>
                        <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                          {item.pending ? t("conversation.pending") : item.reply || t("conversation.error")}
                        </p>
                        {!item.pending && !item.reply && (
                          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-primary">
                            {shortcuts.map(({ href, label }, index) => (
                              <Link key={`${href}-${index}`} href={href} className="underline-offset-4 hover:underline">
                                {label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          <form
            noValidate
            onSubmit={(event) => void handleSubmit(submit)(event)}
            className={cn(
              "ai-composer relative overflow-hidden rounded-2xl border bg-white p-4 transition duration-300 focus-within:border-blue-200 focus-within:shadow-lg focus-within:shadow-primary/8 sm:rounded-3xl sm:p-5",
              questions.length === 0 && "mt-8",
              errors.question ? "border-red-300" : "border-slate-200/80",
            )}
          >
            <div className="flex items-start gap-3">
              <Sparkle className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <label htmlFor="ai-question" className="sr-only">
                {t("composer.label")}
              </label>
              <textarea
                id="ai-question"
                rows={3}
                maxLength={2000}
                placeholder={t("composer.placeholder")}
                className="min-h-24 w-full resize-none bg-transparent text-sm leading-7 text-ink outline-none placeholder:text-slate-400 focus-visible:outline-none"
                aria-invalid={!!errors.question}
                aria-describedby={
                  errors.question
                    ? "ai-question-error ai-preview-note"
                    : "ai-preview-note"
                }
                {...register("question")}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    (event.ctrlKey || event.metaKey) &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    void handleSubmit(submit)();
                  }
                }}
              />
            </div>
            {errors.question && (
              <p
                id="ai-question-error"
                role="alert"
                className="mb-3 pl-7 text-xs text-red-600"
              >
                {errors.question.message}
              </p>
            )}
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-[10px] text-slate-500 sm:text-xs">
                <Globe className="h-3.5 w-3.5" />
                {t("composer.topic")}
              </span>
              <div className="flex items-center gap-3">
                <span className="hidden text-[10px] text-slate-400 sm:block">
                  <kbd className="font-sans">Ctrl + Enter</kbd> {t("composer.shortcut")}
                </span>
                <button
                  type="submit"
                  aria-label={t("composer.send")}
                  disabled={!ready || isSubmitting}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/15 transition duration-300 hover:-translate-y-0.5 hover:bg-primary-dark focus-visible:outline-offset-4 disabled:opacity-50"
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <path d="M12 19V5m-6 6 6-6 6 6" />
                  </svg>
                </button>
              </div>
            </div>
          </form>
          <p
            id="ai-preview-note"
            className="mt-4 text-center text-[10px] leading-5 text-slate-400 sm:text-xs"
          >
            {t("composer.note")}
          </p>
        </div>
      </div>
    </section>
  );
}
