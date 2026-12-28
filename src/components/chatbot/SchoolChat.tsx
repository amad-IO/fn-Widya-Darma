"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpLeftIcon, NewspaperIcon } from "@phosphor-icons/react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Reveal from "@/components/shared/Reveal";
import { Globe, Sparkle } from "@/components/shared/Svg";
import { WhatsAppSymbol } from "@/components/shared/WhatsAppButton";
import ChatLinkCard from "@/components/chatbot/ChatLinkCard";
import { chatPrompts, questionSchema, suggestQuestion, type QuestionValues } from "@/lib/chat";
import { cmsLink, type CmsContent } from "@/lib/site-content";
import { siteContact } from "@/lib/site-content-core";
import { chatShortcuts, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";
import { cn } from "@/lib/utils";

type PublicationCard = { slug: string; title: string; category: string; description: string };
type Exchange = { id: string; text: string; reply?: string; pending?: boolean; publications?: PublicationCard[] };
type HistoryMessage = { message_id: number; sender: string; message: string; reply_to_message_id: number | null; publications?: PublicationCard[] };
type ChatSession = { token: string; expires_at: string };

const sessionKey = "widya-school-chat-session-v2";
const minimumThinkingMs = 600;
const whatsappQuestion = /\b(?:wa|whats[ .-]?app)\b/i;
const contactSuggestion = /\b(?:hubungi|menghubungi|kontak)\s+(?:langsung\s+)?(?:pihak\s+)?(?:sekolah|panitia|kami)\b|\b(?:via|melalui|lewat)\s+(?:wa|whats[ .-]?app)\b/i;

function storeSession(token: string | null) {
  try {
    if (token) sessionStorage.setItem(sessionKey, token);
    else sessionStorage.removeItem(sessionKey);
  } catch {
    // The current page can still chat when storage is unavailable.
  }
}

async function claimTabToken(token: string, signal: AbortSignal): Promise<boolean> {
  if (!navigator.locks || !crypto.subtle || signal.aborted) return false;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)).catch(() => null);
  if (!digest || signal.aborted) return false;
  const lockName = sessionKey + ":" + Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return new Promise((resolve) => {
    void navigator.locks.request(lockName, { ifAvailable: true }, (lock) => {
      if (!lock || signal.aborted) {
        resolve(false);
        return;
      }
      resolve(true);
      return new Promise<void>((release) => signal.addEventListener("abort", () => release(), { once: true }));
    }).catch(() => resolve(false));
  });
}

function toExchanges(messages: HistoryMessage[]) {
  const replies = new Map(messages.filter((message) => message.sender === "bot")
    .map((message) => [message.reply_to_message_id, message]));
  return messages.filter((message) => message.sender === "user").map((message) => ({
    id: String(message.message_id), text: message.message, reply: replies.get(message.message_id)?.message,
    publications: replies.get(message.message_id)?.publications,
  }));
}

export default function SchoolChat({ content }: { content: CmsContent }) {
  const t = (key: string) => publicText(content, `chat.${key}`);
  const contact = siteContact(content);
  const shortcuts = publicList(content, "chat.shortcuts", chatShortcuts)
    .flatMap(({ href, label }) => cmsLink(href) ? [{ href: cmsLink(href), label }] : []);
  const [questions, setQuestions] = useState<Exchange[]>([]);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<ChatSession | null>(null);
  const [sessionNotice, setSessionNotice] = useState("");
  const [closing, setClosing] = useState(false);
  const sessionRef = useRef<ChatSession | null>(null);
  const tabLifetime = useRef<AbortController | null>(null);
  const conversation = useRef<HTMLDivElement>(null);
  const [canSuggest, setCanSuggest] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [promptPaused, setPromptPaused] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    reset,
    setFocus,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<QuestionValues>({
    resolver: zodResolver(questionSchema),
    defaultValues: { question: "" },
    mode: "onSubmit",
    reValidateMode: "onChange",
  });
  const draft = useWatch({ control, name: "question" });
  const suggestion = canSuggest ? suggestQuestion(draft) : null;
  const showPrompt = !draft && !isSubmitting && !closing && !errors.question;
  const prompt = showPrompt ? chatPrompts[promptIndex] : "";

  useEffect(() => {
    if (!showPrompt || promptPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setPromptIndex((index) => (index + 1) % chatPrompts.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [showPrompt, promptPaused]);

  function fillQuestion(question: string) {
    setValue("question", question, { shouldDirty: true, shouldValidate: true });
    setFocus("question");
    setCanSuggest(false);
  }

  const updateSession = useCallback((next: ChatSession | null) => {
    sessionRef.current = next;
    setSession(next);
  }, []);

  const finishSession = useCallback((notice: string) => {
    updateSession(null);
    storeSession(null);
    setQuestions([]);
    reset();
    setSessionNotice(notice);
  }, [reset, updateSession]);

  useEffect(() => {
    const controller = new AbortController();
    tabLifetime.current = controller;
    async function restore() {
      try {
        const token = sessionStorage.getItem(sessionKey);
        if (!token || !/^[a-f0-9]{64}$/.test(token)) return;
        if (!await claimTabToken(token, controller.signal)) {
          if (!controller.signal.aborted) storeSession(null);
          return;
        }
        const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
        const response = await fetch("/api/chat/history", {
          headers: { Authorization: "Bearer " + token }, signal, cache: "no-store",
        });
        if (controller.signal.aborted) return;
        if (response.status === 410) {
          finishSession("Sesi sebelumnya telah berakhir. Kamu bisa mulai percakapan baru.");
          return;
        }
        if (!response.ok) return;
        const result = await response.json() as { data?: { messages?: HistoryMessage[]; expires_at?: string } };
        if (!controller.signal.aborted && result.data?.expires_at && Array.isArray(result.data.messages)) {
          updateSession({ token, expires_at: result.data.expires_at });
          setQuestions(toExchanges(result.data.messages));
        }
      } catch {
        // Restoring history is optional when storage or the backend is unavailable.
      } finally {
        if (!controller.signal.aborted) setReady(true);
      }
    }
    void restore();
    return () => controller.abort();
  }, [finishSession, updateSession]);

  useEffect(() => {
    if (!session || isSubmitting) return;
    const remaining = Date.parse(session.expires_at) - Date.now();
    const timeout = window.setTimeout(() => {
      if (sessionRef.current === session) finishSession("Sesi berakhir karena tidak ada pesan baru selama 30 menit.");
    }, Math.max(0, remaining));
    return () => window.clearTimeout(timeout);
  }, [session, isSubmitting, finishSession]);

  useEffect(() => {
    if (conversation.current)
      conversation.current.scrollTop = conversation.current.scrollHeight;
  }, [questions]);

  async function submit(values: QuestionValues) {
    if (!ready || isSubmitting || closing) return;
    const startedAt = performance.now();
    setSessionNotice("");
    const id = crypto.getRandomValues(new Uint32Array(4)).join("-");
    setQuestions((previous) => [...previous, { id, text: values.question, pending: true }]);
    reset();
    let reply: string | undefined;
    let publications: PublicationCard[] | undefined;
    let blocked = false;
    try {
      let current = sessionRef.current;
      if (!current || Date.parse(current.expires_at) <= Date.now()) {
        const start = await fetch("/api/chat/session", { method: "POST", signal: AbortSignal.timeout(5000) });
        if (!start.ok) throw new Error("Sesi gagal dimulai.");
        const { data } = await start.json() as { data: ChatSession };
        const signal = tabLifetime.current?.signal;
        if (!signal || signal.aborted) return;
        if (await claimTabToken(data.token, signal)) storeSession(data.token);
        if (signal.aborted) return;
        current = data;
        updateSession(data);
        setQuestions((items) => items.filter((item) => item.id === id));
      }
      const response = await fetch("/api/chat/send", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + current.token },
        body: JSON.stringify({ message: values.question }),
        signal: AbortSignal.timeout(30_000),
      });
      if (sessionRef.current?.token !== current.token) return;
      if (response.status === 410) {
        finishSession("Sesi berakhir. Kirim kembali pertanyaanmu untuk memulai percakapan baru.");
        return;
      }
      const result = await response.json() as {
        code?: string;
        message?: unknown;
        data?: { bot_response?: unknown; expires_at?: string; publications?: PublicationCard[] };
      };
      if (response.status === 403 && result.code === "chat_message_blocked" && typeof result.message === "string") {
        blocked = true;
        reply = result.message;
      } else if (response.ok && typeof result.data?.bot_response === "string" && result.data.expires_at) {
        reply = result.data.bot_response;
        publications = result.data.publications;
        updateSession({ token: current.token, expires_at: result.data.expires_at });
      }
    } catch {
      // The exchange remains visible with the configured service error text.
    } finally {
      const remaining = minimumThinkingMs - (performance.now() - startedAt);
      if (reply && remaining > 0) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, remaining));
      }
      setQuestions((previous) => previous.map((item) =>
        item.id === id ? { ...item, text: blocked ? "Pesan diblokir" : item.text, pending: false, reply, publications } : item,
      ));
    }
  }

  async function endConversation() {
    if (!session || closing) return;
    setClosing(true);
    try {
      const response = await fetch("/api/chat/session", {
        method: "DELETE", headers: { Authorization: "Bearer " + session.token }, signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error("Sesi gagal diakhiri.");
      finishSession("Percakapan telah diakhiri. Kamu bisa mulai percakapan baru.");
    } catch {
      setSessionNotice("Percakapan belum bisa diakhiri. Coba lagi.");
    } finally {
      setClosing(false);
    }
  }

  return (
    <section
      aria-labelledby="ai-heading"
      className="ai-workspace px-4 sm:px-8"
    >
      {/* Foto mengisi .site-shell, termasuk area di belakang navbar. */}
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

      <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col">
        <div className="mx-auto flex min-h-0 w-full min-w-0 max-w-3xl flex-1 flex-col py-4 sm:py-6">
          {questions.length === 0 ? (
            <div className="mb-4 flex min-h-0 flex-1 flex-col overflow-y-auto [scrollbar-width:none]">
              <Reveal className="my-auto py-4 text-center">
                <div
                  aria-hidden="true"
                  className="ai-orb mx-auto mb-7 h-16 w-16"
                />
                <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-slate-400">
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
            </div>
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
                tabIndex={0}
                className="mb-4 min-h-0 min-w-0 flex-1 space-y-6 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-lg px-1 py-3 focus-visible:outline-2 focus-visible:outline-primary [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {questions.map((item) => (
                  <div key={item.id} className="space-y-5">
                    <div className="flex justify-end">
                      <div className="min-w-0 max-w-[90%] rounded-2xl rounded-br-md bg-blue-50 px-3.5 py-2.5 text-sm leading-6 text-blue-950 sm:max-w-[80%] sm:px-5">
                        <span className="sr-only">Kamu: </span>
                        <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                          {item.text}
                        </p>
                      </div>
                    </div>
                    {item.pending ? (
                      <p role="status" className="w-fit px-1 py-2 text-sm font-medium text-slate-600 motion-safe:animate-pulse">
                        {t("conversation.pending")}
                      </p>
                    ) : (
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-white"
                        >
                          <Sparkle className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-white/90 px-3.5 py-3 sm:px-5">
                          <p className="mb-2 text-xs font-semibold text-ink">
                            {t("conversation.assistant")}
                          </p>
                          <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700 [overflow-wrap:anywhere]">
                            {(item.reply || t("conversation.error"))
                              .replace(/^([ \t]*)(?:[-*][ \t]+|\*(?=\*\*[^*]))/gm, "$1• ")
                              .split(/\*\*([^*\n]+)\*\*/)
                              .map((part, index) => index % 2
                                ? <strong key={index} className="font-semibold text-ink">{part}</strong>
                                : part)}
                          </p>
                          {!!item.publications?.length && (
                            <ul aria-label="Publikasi terkait" className="mt-3 grid gap-2">
                              {item.publications.map((publication) => (
                                <li key={publication.slug}>
                                  <ChatLinkCard
                                    href={`/publikasi/${encodeURIComponent(publication.slug)}`}
                                    title={publication.title}
                                    caption={publication.category}
                                    description={publication.description}
                                    icon={<NewspaperIcon size={18} aria-hidden="true" />}
                                  />
                                </li>
                              ))}
                            </ul>
                          )}
                          {item.reply && !item.reply.startsWith("Akses ditolak.") &&
                            (whatsappQuestion.test(item.text) || whatsappQuestion.test(item.reply) || contactSuggestion.test(item.reply)) && (
                            <div className="mt-3 sm:max-w-sm">
                              <ChatLinkCard
                                href={contact.whatsappUrl}
                                title="WhatsApp sekolah"
                                caption="Kontak resmi"
                                description={contact.whatsappDisplay}
                                icon={<WhatsAppSymbol />}
                                external
                              />
                            </div>
                          )}
                          {!item.reply && (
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
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {(session || sessionNotice) && (
            <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-3">
              <p role="status" className="text-xs text-slate-600">{sessionNotice}</p>
              {session && (
                <button type="button" onClick={() => void endConversation()} disabled={closing}
                  className="ml-auto rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-primary disabled:opacity-50">
                  {closing ? "Mengakhiri…" : "Akhiri percakapan"}
                </button>
              )}
            </div>
          )}
          {errors.question && (
            <p id="ai-question-error" role="alert" className="mb-2 shrink-0 pl-3 text-xs text-red-600">
              {errors.question.message}
            </p>
          )}
          <form
            noValidate
            onSubmit={(event) => void handleSubmit(submit)(event)}
            className={cn(
              "ai-composer relative shrink-0 overflow-hidden rounded-2xl border bg-white p-3 transition duration-300 focus-within:border-blue-200 focus-within:shadow-lg focus-within:shadow-primary/8 sm:px-4",
              errors.question ? "border-red-300" : "border-slate-200/80",
            )}
          >
            <div
              className="flex items-start gap-3"
              onFocus={() => setPromptPaused(true)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setPromptPaused(false);
              }}
            >
              <Sparkle className="mt-1 h-4 w-4 shrink-0 text-primary" />
              <label htmlFor="ai-question" className="sr-only">
                {t("composer.label")}
              </label>
              <div className="grid min-w-0 flex-1 text-sm leading-6">
                {suggestion?.suffix && (
                  <div aria-hidden="true" className="pointer-events-none col-start-1 row-start-1 whitespace-pre-wrap text-gray-500 [overflow-wrap:anywhere]">
                    <span className="invisible">{draft}</span>
                    <span className="pointer-events-auto relative cursor-pointer" onMouseDown={(event) => event.preventDefault()}
                      onClick={() => fillQuestion(suggestion.question)}>{suggestion.suffix}</span>
                  </div>
                )}
                <textarea
                  id="ai-question"
                  rows={1}
                  maxLength={2000}
                  enterKeyHint="enter"
                  placeholder={prompt || t("composer.placeholder")}
                  className="col-start-1 row-start-1 field-sizing-content max-h-24 min-h-6 w-full resize-none overflow-y-auto bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-gray-500 focus-visible:outline-none [scrollbar-width:none]"
                  aria-autocomplete="inline"
                  aria-invalid={!!errors.question}
                  aria-describedby={errors.question ? "ai-question-error ai-preview-note" : "ai-preview-note"}
                  {...register("question")}
                  onSelect={({ currentTarget }) => {
                    if (currentTarget.selectionStart !== currentTarget.value.length) setCanSuggest(false);
                  }}
                  onInput={({ currentTarget, nativeEvent }) => {
                    setCanSuggest(currentTarget.selectionStart === currentTarget.value.length &&
                      !(nativeEvent as InputEvent).isComposing);
                  }}
                  onCompositionStart={() => setCanSuggest(false)}
                  onCompositionEnd={({ currentTarget }) => setCanSuggest(currentTarget.selectionStart === currentTarget.value.length)}
                  onKeyDown={(event) => {
                    if (event.shiftKey || event.nativeEvent.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
                    if (prompt && event.key === "ArrowRight") {
                      event.preventDefault();
                      fillQuestion(prompt);
                      return;
                    }
                    if (suggestion && event.key === "Escape") {
                      event.preventDefault();
                      setCanSuggest(false);
                      return;
                    }
                    if (suggestion && (event.key === "Tab" || event.key === "ArrowRight")) {
                      event.preventDefault();
                      fillQuestion(suggestion.question);
                      return;
                    }
                    if (event.key !== "Enter" || window.matchMedia("(hover: none) and (pointer: coarse)").matches) return;

                    event.preventDefault();
                    if (ready && !isSubmitting && !closing && !event.repeat) {
                      event.currentTarget.form?.requestSubmit();
                    }
                  }}
                />
                <span role="status" className="sr-only">
                  {suggestion && `Saran: ${suggestion.question} Tekan Tab untuk melengkapi.`}
                </span>
              </div>
              {prompt && (
                <button
                  type="button"
                  aria-label={`Gunakan saran: ${prompt}`}
                  title="Gunakan saran (→)"
                  onClick={() => fillQuestion(prompt)}
                  className="-my-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-ink focus-visible:outline-primary"
                >
                  <ArrowUpLeftIcon size={18} aria-hidden="true" />
                </button>
              )}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              {suggestion ? (
                <button type="button" aria-label={`Lengkapi menjadi ${suggestion.question}`}
                  onMouseDown={(event) => event.preventDefault()} onClick={() => fillQuestion(suggestion.question)}
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-2 text-xs text-gray-600 hover:bg-gray-100">
                  <kbd className="hidden rounded border border-gray-300 bg-white px-1 font-sans sm:inline [@media(hover:none)]:hidden">Tab</kbd>
                  {suggestion.suffix ? "Lengkapi" : suggestion.question}
                </button>
              ) : (
                <span className="inline-flex items-center gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-500">
                  <Globe className="h-3.5 w-3.5" />
                  {t("composer.topic")}
                </span>
              )}
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-slate-500 sm:block [@media(hover:none)_and_(pointer:coarse)]:hidden">
                  <kbd className="font-sans">Enter</kbd> {t("composer.shortcut")}
                  {" · "}
                  <kbd className="font-sans">Shift + Enter</kbd> untuk baris baru
                </span>
                <button
                  type="submit"
                  aria-label={t("composer.send")}
                  disabled={!ready || isSubmitting || closing}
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
            className="mt-4 shrink-0 text-center text-xs leading-5 text-slate-400"
          >
            {t("composer.note")}
          </p>
        </div>
      </div>
    </section>
  );
}
