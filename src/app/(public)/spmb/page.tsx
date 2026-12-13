import Image from "next/image";
import Link from "next/link";
import SectionLabel from "@/components/shared/SectionLabel";
import Reveal from "@/components/shared/Reveal";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { cmsLink, cmsMediaUrl, cmsValue } from "@/lib/site-content";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { siteContact } from "@/lib/site-content-core";
import { admissionDefaults, publicImage, publicList, publicPhotoAlt, publicPosition, publicText } from "@/lib/site-content-public";
export function generateMetadata() {
  return sitePageMetadata("spmb", "SPMB");
}

// ─── Static barcode pattern (server/client safe) ───────────────────────────
import { admissionStatus } from "@/lib/spmb-data";

const barcode = [
  3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 2, 4, 1, 2, 1, 3, 1, 1, 2, 3, 1, 2, 4, 1, 1,
  2, 1, 3, 2, 1, 4, 1, 2, 1, 1, 3,
];

const stepIcons = [
  (
      <svg key="form" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M9 12h6M9 16h4M7 4H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V6a2 2 0 00-2-2h-2M9 4h6a1 1 0 010 2H9a1 1 0 010-2z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  ),
  (
      <svg key="documents" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M9 17v-2a4 4 0 014-4h0a4 4 0 014 4v2M9 11a4 4 0 114 4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.7" />
      </svg>
  ),
  (
      <svg key="send" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  ),
  (
      <svg key="verify" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  ),
  (
      <svg key="announce" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  ),
  (
      <svg key="register" viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
        <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
  ),
];

export default async function SpmbPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `spmb.${key}`);
  const year = t("period.year");
  const firstYear = year.split("/")[0];
  const status = t("period.status");
  const admission = admissionStatus(status);
  const jadwalGelombang = publicList(content, "spmb.schedule.rows", admissionDefaults.schedule);
  const activeWaves = jadwalGelombang.filter((row) => admissionStatus(row.status) === "Buka");
  const scheduleNeedsConfirmation = jadwalGelombang === admissionDefaults.schedule
    || jadwalGelombang.length === 0
    || typeof content["spmb.period.status"] !== "string"
    || !status.trim()
    || (activeWaves.length > 0 && (
    admission !== "Buka" || activeWaves.some((row) => {
      const years = row.date.match(/\b20\d{2}\b/g) ?? [];
      return years.some((waveYear) => !year.split("/").includes(waveYear));
    })
    ));
  const displayStatus = scheduleNeedsConfirmation ? "Jadwal perlu konfirmasi" : status;
  const open = admission === "Buka" && !scheduleNeedsConfirmation;
  const headline = cmsValue(content, "spmb.hero.customTitle", "");
  const subtitle = cmsValue(content, "spmb.hero.subtitle", "");
  const accent = scheduleNeedsConfirmation ? "Jadwal perlu konfirmasi."
    : open ? (headline ? "Pendaftaran dibuka." : t("hero.accent"))
    : admission === "Segera Dibuka" ? "Segera dibuka." : "Pendaftaran ditutup.";
  const contact = siteContact(content);
  const admissionsNumber = t("help.whatsapp").replace(/\D/g, "").replace(/^0/, "62");
  const admissionsWhatsApp = /^62\d{8,13}$/.test(admissionsNumber)
    ? `https://wa.me/${admissionsNumber}`
    : contact.whatsappUrl;
  const passDetails = publicList(content, "spmb.ticket.details", admissionDefaults.ticket);
  const persyaratan = publicList(content, "spmb.requirements.items", admissionDefaults.requirements);
  const dokumen = publicList(content, "spmb.documents.items", admissionDefaults.documents);
  const steps = publicList(content, "spmb.workflow.steps", admissionDefaults.steps);
  const biayaItems = publicList(content, "spmb.fees.items", admissionDefaults.fees);
  const faq = publicList(content, "spmb.faq.items", admissionDefaults.faq).filter(
    (item) => item.question.trim() && item.answer.trim(),
  );
  const downloadUrl = cmsMediaUrl(t("documents.url"));
  const brochureUrl = cmsMediaUrl(t("documents.brochure"));
  const email = t("help.email").trim();
  const image = (key: string, fallback: string) => publicImage(t(key), fallback);
  return (
    <>
      {/* ════════════════════════════════════════════════════════════════════
          HERO — SPMB: Konsep "Admission Pass" (tiket masuk masa depan)
      ════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#f6f7f9] pb-16 pt-6 sm:pb-24 sm:pt-10">
        {/* Teks dekoratif raksasa di latar belakang */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-4 select-none text-[9rem] font-black leading-none tracking-tighter text-primary/[0.04] sm:text-[14rem] lg:text-[18rem]"
        >
          {firstYear}
        </p>

        <div className="container-width relative">
          <div className="flex items-center gap-3 text-xs text-muted">
            <Link href="/" className="transition hover:text-primary">
              {t("breadcrumbs.home")}
            </Link>
            <span>/</span>
            <span className="text-ink">{t("breadcrumbs.page")}</span>
          </div>

          {/* Headline dengan foto inline di tengah kalimat */}
          <h1 className="spmb-rise mt-8 max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-[4rem]">
            {headline ? headline : <>{t("hero.prefix")}{" "}
            <span className="relative mx-1 inline-block h-[0.85em] w-[1.9em] -rotate-3 overflow-hidden rounded-full border-[3px] border-white align-middle shadow-lg shadow-blue-950/15">
              <Image
                src={image("hero.inlineImage", "/images/34.webp")}
                unoptimized
                style={{ objectPosition: publicPosition(t("hero.inlinePosition")) }}
                alt=""
                fill
                sizes="140px"
                className="object-cover"
              />
            </span>{" "}
            {t("hero.suffix")}</>}{" "}
            <span className="relative whitespace-nowrap text-primary">
              {accent}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="spmb-scribble absolute -bottom-2 left-0 h-3 w-full text-sky-400"
              >
                <path
                  d="M2 9 C 60 2, 120 2, 180 6 S 260 10, 298 4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          {subtitle && <p className="mt-5 max-w-3xl whitespace-pre-line text-base text-muted">{subtitle}</p>}

          {/* Kartu Tiket */}
          <div className="spmb-ticket mt-10 sm:mt-12">
            <div className="flex flex-col overflow-hidden rounded-[28px] bg-white shadow-[0_30px_60px_-30px_rgba(7,82,140,0.35)] ring-1 ring-slate-900/5 lg:flex-row">
              {/* Bagian utama tiket: foto */}
              <div className="relative min-h-[280px] flex-1 sm:min-h-[340px] lg:min-h-[400px]">
                <Image
                  src={image("hero.ticketImage", "/images/33.webp")}
                  alt={publicPhotoAlt(content, "spmb.hero.ticketImage")}
                  unoptimized
                  style={{ objectPosition: publicPosition(t("hero.ticketPosition")) }}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
                <div className="absolute left-4 top-4 flex flex-wrap gap-2 sm:left-6 sm:top-6">
                  <span className="rounded-full bg-white/95 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary shadow-sm">
                    {t("ticket.label")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-sm">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                    {displayStatus}
                  </span>
                </div>
              </div>

              {/* Garis sobekan (perforasi) + lubang setengah lingkaran */}
              <div className="relative flex shrink-0 items-center justify-center lg:w-0">
                <span className="absolute -left-4 h-8 w-8 rounded-full bg-[#f6f7f9] lg:-top-4 lg:left-auto" />
                <span className="absolute -right-4 h-8 w-8 rounded-full bg-[#f6f7f9] lg:-bottom-4 lg:right-auto lg:top-auto" />
                <span className="mx-6 w-full border-t-2 border-dashed border-slate-200 lg:mx-0 lg:h-full lg:w-auto lg:border-l-2 lg:border-t-0" />
              </div>

              {/* Potongan tiket (stub) */}
              <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:w-[360px]">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                        {t("ticket.yearLabel")}
                      </p>
                      <p className="mt-1 text-2xl font-black tracking-tight text-ink">
                        {year}
                      </p>
                    </div>
                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-primary">
                      {t("period.wave")}
                    </span>
                  </div>

                  <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-4">
                    {passDetails.map((item) => (
                      <div key={item.label}>
                        <dt className="text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {item.label}
                        </dt>
                        <dd className="mt-0.5 text-sm font-semibold text-ink">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div>
                  {/* Barcode dekoratif */}
                  <div
                    aria-hidden="true"
                    className="flex h-12 items-stretch gap-[2px] overflow-hidden"
                  >
                    {barcode.map((w, i) => (
                      <span
                        key={i}
                        className="bg-ink"
                        style={{ width: `${w}px` }}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.3em] text-muted">
                    {t("ticket.code")}-{firstYear}
                  </p>

                  <a
                    href={cmsLink(t("ticket.url"), "#jadwal-syarat")}
                    className="group mt-5 flex items-center justify-between rounded-2xl bg-primary px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
                  >
                    {t("ticket.button")}
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition group-hover:translate-y-0.5">
                      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                        <path
                          d="M8 3.5V12.5M8 12.5L12 8.5M8 12.5L4 8.5"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes spmbRise {
            from { opacity: 0; transform: translateY(24px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes spmbTicket {
            from { opacity: 0; transform: translateY(48px) rotate(-1.5deg); }
            to { opacity: 1; transform: translateY(0) rotate(0); }
          }
          @keyframes spmbDraw {
            from { stroke-dasharray: 320; stroke-dashoffset: 320; }
            to { stroke-dasharray: 320; stroke-dashoffset: 0; }
          }
          .spmb-rise { animation: spmbRise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
          .spmb-ticket { animation: spmbTicket 1s 0.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
          .spmb-scribble path { animation: spmbDraw 1.1s 0.7s ease-out both; }
        `}</style>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 01 — Jadwal & Persyaratan
      ════════════════════════════════════════════════════════════════════ */}
      <section id="jadwal-syarat" className="school-section scroll-mt-24 py-16 sm:py-24">
        <div className="container-width">
          <SectionLabel number="01">{t("schedule.section")}</SectionLabel>

          <div className="grid gap-6 lg:grid-cols-3">

            {/* Jadwal Penerimaan */}
            <Reveal className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary/40">01</p>
              <h2 className="mt-4 text-xs font-semibold uppercase tracking-widest text-primary">
                {t("schedule.label")}
              </h2>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">
                {t("schedule.yearLabel")} {year}
              </h3>
              <p className="mt-2 text-xs text-muted">{t("schedule.intro")}</p>

              <ul className="mt-6 space-y-3">
                {jadwalGelombang.map((row, index) => (
                  <li key={`${index}-${row.gelombang}`} className="flex items-center gap-3">
                    <span className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-primary/50" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{row.gelombang}</p>
                      {!scheduleNeedsConfirmation && <p className="text-xs text-muted">{row.date}</p>}
                      {(row.quota || row.discount) && (
                        <p className="mt-1 text-xs text-muted">{[row.quota, row.discount].filter(Boolean).join(" · ")}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-medium text-primary">
                      {scheduleNeedsConfirmation ? "Perlu konfirmasi" : row.status}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl bg-blue-50 px-4 py-3 text-xs text-primary/80">
                <span className="font-semibold">{t("schedule.noteLabel")}</span> {t("schedule.note")}
              </div>
            </Reveal>

            {/* Persyaratan Akademis */}
            <Reveal className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary/40">02</p>
              <h2 className="mt-4 text-xs font-semibold uppercase tracking-widest text-primary">
                {t("requirements.label")}
              </h2>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">
                {t("requirements.title")}
              </h3>
              <p className="mt-2 text-xs text-muted">{t("requirements.intro")}</p>

              <ul className="mt-6 space-y-3">
                {persyaratan.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="text-sm text-ink/80">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            {/* Dokumen yang diperlukan */}
            <Reveal className="rounded-3xl border border-slate-100 bg-white p-7 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-widest text-primary/40">03</p>
              <h2 className="mt-4 text-xs font-semibold uppercase tracking-widest text-primary">
                {t("documents.label")}
              </h2>
              <h3 className="mt-3 text-xl font-bold tracking-tight text-ink">
                {t("documents.title")}
              </h3>
              <p className="mt-2 text-xs text-muted">{t("documents.intro")}</p>

              <ul className="mt-6 space-y-3">
                {dokumen.map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500">
                      <path d="M3 8.5l3.5 3.5L13 4" stroke="currentColor" strokeWidth="1.8"
                        strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="text-sm text-ink/80">{item}</span>
                  </li>
                ))}
              </ul>

              {downloadUrl && <a
                href={downloadUrl}
                download={downloadUrl.startsWith("/api/documents/") ? true : undefined}
                className="mt-6 inline-flex items-center gap-2 rounded-xl border border-primary/20 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-primary transition hover:bg-blue-100"
              >
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                  <path d="M8 2v8M8 10l-3-3M8 10l3-3M3 14h10" stroke="currentColor"
                    strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t("documents.button")}
              </a>}
              {brochureUrl && (
                <a href={brochureUrl} download className="mt-4 block">
                  <Image src={brochureUrl} alt={publicPhotoAlt(content, "spmb.documents.brochure")} width={320} height={200} unoptimized className="h-auto w-full rounded-xl" />
                  <span className="mt-2 inline-block text-sm font-semibold text-primary underline">Unduh brosur</span>
                </a>
              )}
            </Reveal>

          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 02 — Alur Pendaftaran
      ════════════════════════════════════════════════════════════════════ */}
      <section id="alur-pendaftaran" className="school-section scroll-mt-24 bg-white/55 py-16 sm:py-24">
        <div className="container-width">
          <SectionLabel number="02">{t("workflow.label")}</SectionLabel>

          <div className="mt-2 max-w-xl">
            <h2 className="school-heading">{Object.hasOwn(content, "spmb.workflow.steps") && !Object.hasOwn(content, "spmb.workflow.title") ? "Langkah pendaftaran" : t("workflow.title")}</h2>
            <p className="body-copy mt-4">{steps.length ? t("workflow.intro") : "Hubungi panitia untuk informasi alur pendaftaran."}</p>
          </div>

          {/* Steps grid */}
          {steps.length > 0 && <div className="mt-12 grid gap-x-8 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
            {steps.map((step, idx) => {
              const number = String(idx + 1).padStart(2, "0");
              return <Reveal key={`${idx}-${step.title}`}>
                <div className="relative flex gap-5 border-t border-blue-100 py-8">
                  {/* Nomor besar latar */}
                  <p aria-hidden="true"
                    className="absolute right-0 top-6 select-none text-6xl font-black leading-none tracking-tighter text-slate-100">
                    {number}
                  </p>

                  {/* Icon lingkaran */}
                  <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    {stepIcons[idx % stepIcons.length]}
                  </div>

                  <div className="relative z-10">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-primary/40">
                      {t("workflow.stepLabel")} {number}
                    </p>
                    <h3 className="mt-1.5 text-base font-bold text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.desc}</p>
                  </div>
                </div>
              </Reveal>;
            })}
          </div>}

          {/* Info box */}
          <Reveal className="mt-8 flex flex-col gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-6 sm:flex-row sm:items-center sm:gap-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                <path fillRule="evenodd" d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1 9a1 1 0 01-1-1v-4a1 1 0 112 0v4a1 1 0 01-1 1z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-sm text-ink/80">
              <span className="font-semibold text-primary">{t("help.title")}</span>{" "}
              {t("help.body")}
              {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && (
                <> <a className="underline" href={`mailto:${email}`}>{email}</a></>
              )}
            </p>
            <WhatsAppButton className="shrink-0" href={admissionsWhatsApp} label={t("help.button") || contact.whatsappLabel} />
          </Reveal>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 03 — Biaya Pendidikan
      ════════════════════════════════════════════════════════════════════ */}
      <section id="biaya-pendidikan" className="school-section scroll-mt-24 py-16 sm:py-24">
        <div className="container-width">
          <SectionLabel number="03">{t("fees.label")}</SectionLabel>

          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:items-start">
            {/* Kiri: teks pengantar + foto */}
            <Reveal className="space-y-6">
              <h2 className="school-heading">{t("fees.title")}</h2>
              <p className="body-copy">{t("fees.intro")}</p>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image
                  src={image("fees.image", "/images/32.webp")}
                  alt={publicPhotoAlt(content, "spmb.fees.image")}
                  unoptimized
                  style={{ objectPosition: publicPosition(t("fees.position")) }}
                  fill
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 flex items-end p-5">
                  <span className="rounded-xl bg-white/90 px-4 py-2 text-xs font-semibold text-ink shadow">
                    {t("fees.photoNote")}
                  </span>
                </div>
              </div>
            </Reveal>

            {/* Kanan: tabel biaya */}
            <Reveal className="rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
              <h3 className="text-lg font-bold text-ink">{t("fees.tableTitle")}</h3>
              <p className="mt-1 text-sm text-muted">{t("ticket.yearLabel")} {year} {t("fees.tableNote") && `· ${t("fees.tableNote")}`}</p>

              <div className="mt-6 divide-y divide-slate-100">
                {t("fees.registration") && (
                  <div className="flex items-center justify-between gap-3 py-4 text-sm font-semibold">
                    <span>{t("fees.registrationLabel")}</span>
                    <span className="text-primary">{t("fees.registration")}</span>
                  </div>
                )}
                {biayaItems.map((item, index) => (
                  <div key={`${index}-${item.label}`} className="flex items-center justify-between py-4">
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.label}</p>
                      <p className="text-xs text-muted">{item.note}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-blue-50 px-3 py-1.5 text-sm font-bold text-primary">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Beasiswa callout */}
              <div className="mt-6 rounded-2xl bg-primary p-5 text-white">
                <p className="text-xs font-bold uppercase tracking-widest opacity-70">
                  {t("scholarship.label")}
                </p>
                <p className="mt-2 text-base font-bold leading-snug">
                  {t("scholarship.title")}
                </p>
                <p className="mt-2 text-sm opacity-80">{t("scholarship.body")}</p>
                <a
                  href={cmsLink(t("scholarship.url"), "#alur-pendaftaran")}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/20 px-4 py-2 text-xs font-semibold transition hover:bg-white/30"
                >
                  {t("scholarship.button")}
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-3.5 w-3.5">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6"
                      strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {faq.length > 0 && (
        <section className="school-section py-16">
          <div className="container-width max-w-3xl">
            <h2 className="school-heading mb-6">{t("faq.title")}</h2>
            <div className="space-y-3">
              {faq.map((item, index) => (
                <details key={`${index}-${item.question}`} className="rounded-2xl border border-blue-100 bg-white p-5">
                  <summary className="cursor-pointer font-semibold text-ink">{item.question}</summary>
                  <p className="mt-3 whitespace-pre-line text-sm text-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ════════════════════════════════════════════════════════════════════
          SECTION 05 — CTA Daftar Sekarang
      ════════════════════════════════════════════════════════════════════ */}
      <section className="school-section py-16 sm:py-24">
        <div className="container-width">
          <Reveal>
            <div className="relative overflow-hidden rounded-[32px] bg-primary px-8 py-14 text-center sm:px-16 sm:py-20">
              {/* Dekorasi latar */}
              <p aria-hidden="true"
                className="pointer-events-none absolute -right-8 -top-6 select-none text-[10rem] font-black leading-none tracking-tighter text-white/[0.04] sm:text-[16rem]">
                GO
              </p>
              <p aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -left-4 select-none text-[10rem] font-black leading-none tracking-tighter text-white/[0.04] sm:text-[16rem]">
                {firstYear}
              </p>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" />
                {displayStatus}
              </span>

              <h2 className="relative mt-5 text-3xl font-bold leading-snug tracking-tight text-white sm:text-4xl lg:text-5xl">
                {t("cta.title")}<br className="hidden sm:block" /> {t("cta.titleSecond")}
              </h2>
              <p className="relative mt-4 text-base text-white/70 sm:text-lg">
                {t("cta.body")}
              </p>

              <div className="relative mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <a
                  href={open ? cmsLink(t("cta.url"), "#jadwal-syarat") : "#jadwal-syarat"}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-7 py-4 text-sm font-bold text-primary shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                >
                  {open ? t("cta.button") : "Lihat jadwal penerimaan"}
                  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="h-4 w-4">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8"
                      strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
                <WhatsAppButton className="border border-white/40 bg-white/10 text-white hover:bg-white/20" href={admissionsWhatsApp} label={t("cta.whatsapp") || contact.whatsappLabel} />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}

