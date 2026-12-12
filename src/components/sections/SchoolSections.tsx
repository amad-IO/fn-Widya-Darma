import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import SectionLabel from "@/components/shared/SectionLabel";
import PublicationGrid from "@/components/shared/PublicationGrid";
import WhatsAppButton from "@/components/shared/WhatsAppButton";
import { ArrowUpRight } from "@/components/shared/Svg";
import { Button } from "@/components/ui/button";
import { copy } from "@/lib/constants";
import { getPublicTeachers } from "@/lib/public-teachers";
import type { CmsContent } from "@/lib/site-content";
import { coreImage, coreLink, coreList, coreNumber, coreText, coreUnoptimized } from "@/lib/site-content-core";

const sectionClass = "school-section relative py-16 sm:py-24";

export async function SchoolIntro({ content, profile = false }: { content: CmsContent; profile?: boolean }) {
  const teachers = await getPublicTeachers();
  const photo = coreImage(content, "home.intro.photo");
  const period = coreText(content, "school.statsPeriod");
  const title = (
    <h2 className="text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-[2.65rem]">
      {coreText(content, "intro.title")}{" "}
      <span className="text-primary">{coreText(content, "intro.accent")}</span>
    </h2>
  );
  const stats = (
    <div className="mt-8 border-t border-black/10 pt-6 sm:pt-8">
      <dl className="flex flex-wrap items-center gap-6 sm:gap-8">
        {[
          { key: "Accreditation", value: coreText(content, "school.accreditation") },
          { key: "Teachers", value: teachers.length },
          { key: "Students", value: coreNumber(content, "school.students") },
        ].map((item, index) => (
          <div key={item.key} className={index > 0 ? "flex flex-col border-l border-black/10 pl-6 sm:pl-8" : "flex flex-col"}>
            <dt className="order-last text-[11px] text-muted">{coreText(content, `school.label${item.key}`)}</dt>
            <dd className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {item.value === "A+" ? <>A<span className="text-primary">+</span></> : item.value}
            </dd>
          </div>
        ))}
      </dl>
      {period && <p className="mt-2 text-xs text-muted">{period}</p>}
    </div>
  );
  const pillars = [1, 2, 3].map((position, index) => (
    <Reveal key={position} delay={0.12 + index * 0.06}>
      <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
        0{position} · {coreText(content, `intro.pillars.${position}.label`)}
      </span>
      <h3 className="mt-2.5 text-base font-semibold tracking-tight text-ink sm:text-lg">
        {coreText(content, `intro.pillars.${position}.title`)}
      </h3>
      <p className="mt-2 text-xs leading-6 text-muted">
        {coreText(content, `intro.pillars.${position}.description`)}
      </p>
    </Reveal>
  ));

  if (profile) {
    return (
      <section
        id="sekilas-sekolah"
        className={`${sectionClass} relative`}
        aria-label={`Tentang ${coreText(content, "school.shortName")}`}
      >
        <div className="container-width">
          {/* Top Row: Grid 2 Kolom (Kiri: Judul & Statistik, Kanan: Paragraf Penjelasan) */}
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Kolom Kiri: Judul & Statistik */}
            <Reveal className="flex flex-col justify-between lg:col-span-5">
              {title}
              {stats}
            </Reveal>

            {/* Kolom Kanan: Paragraf Penjelasan */}
            <Reveal delay={0.06} className="flex flex-col gap-5 lg:col-span-7">
              {["history", "progress", "present"].map((key) => (
                <p key={key} className="body-copy whitespace-pre-line leading-8">
                  {coreText(content, `profile.intro.${key}`)}
                </p>
              ))}
            </Reveal>
          </div>

          {/* Bottom Row — 3 Pillars (Open Editorial, Tanpa Card) */}
          <div className="mt-14 grid gap-8 border-t border-black/10 pt-10 md:grid-cols-3">
            {pillars}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="sekilas-sekolah"
      className={`${sectionClass} relative`}
      aria-label={`Tentang ${coreText(content, "school.shortName")}`}
    >
      <div className="container-width">
        {/* Top Row: Open Editorial Text + Visual Showcase */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Main Story */}
          <Reveal className="flex flex-col justify-between lg:col-span-7">
            <div>
              {title}
              <p className="body-copy mt-5 max-w-2xl whitespace-pre-line">{coreText(content, "home.intro.paragraph1")}</p>
              <p className="body-copy mt-3 max-w-2xl whitespace-pre-line">{coreText(content, "home.intro.paragraph2")}</p>
            </div>

            {stats}
          </Reveal>

          {/* Visual Showcase — hanya tampil di beranda */}
          <Reveal
            delay={0.08}
            className="group relative min-h-[340px] overflow-hidden rounded-[2rem] border-2 border-white bg-white shadow-[0_12px_30px_-18px_rgba(32,44,69,0.2)] lg:col-span-5"
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              unoptimized={coreUnoptimized(photo.src)}
              style={{ objectPosition: photo.position }}
              fill
              sizes="(max-width: 1024px) 95vw, 40vw"
              className="object-cover image-zoom"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />

            <div className="absolute left-5 top-5 rounded-full border border-white/30 bg-white/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink backdrop-blur-md">
              {coreText(content, "home.intro.badge")}
            </div>

            <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-white/25 bg-white/90 p-4 backdrop-blur-xl">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-primary">
                {coreText(content, "home.intro.captionLabel")}
              </p>
              <p className="mt-1 text-sm font-semibold text-ink">
                {coreText(content, "home.intro.caption")}
              </p>
            </div>
          </Reveal>
        </div>

        {/* Bottom Row — 3 Pillars (Open Editorial, Tanpa Card) */}
        <div className="mt-12 grid gap-8 border-t border-black/10 pt-10 md:grid-cols-3">
          {pillars}
        </div>
      </div>
    </section>
  );
}

export function PublicationPreview({ content }: { content: CmsContent }) {
  const featuredSlugs = coreList(content, "home.publications.featured").filter((value): value is string => typeof value === "string");
  return (
    <section
      className={`${sectionClass} bg-blue-50/45`}
      aria-label="Publikasi dan galeri sekolah"
    >
      <div className="container-width">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mx-auto inline-flex rounded-full border border-slate-300 bg-white/90 px-5 py-2 text-xs font-medium text-ink shadow-sm">
            {coreText(content, "home.publications.label")}
          </p>
          <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl lg:text-[2.5rem]">
            {coreText(content, "home.publications.title")}
            <span className="block text-slate-400">{coreText(content, "home.publications.accent")}</span>
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted">
            {coreText(content, "home.publications.description")}
          </p>
        </Reveal>
        <PublicationGrid preview featuredSlugs={featuredSlugs} content={content} />
        <Reveal className="mt-10 flex justify-center">
          <Button asChild className="rounded-full px-6">
            <Link href={coreLink(content, "home.publications.buttonHref")}>{coreText(content, "home.publications.button")}</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

export function SpmbPreview() {
  return (
    <section
      className={sectionClass}
      aria-label="Informasi penerimaan siswa baru"
    >
      <div className="container-width">
        <Reveal className="grid gap-10 rounded-[2rem] border border-blue-100 bg-white/70 p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:p-14">
          <div>
            <SectionLabel number="05">
              Informasi SPMB · Penerimaan siswa baru
            </SectionLabel>
            <h2 className="school-heading">
              Lorem ipsum.
              <br />
              <span className="text-primary">Dolor sit amet.</span>
            </h2>
            <p className="body-copy mt-5 max-w-lg">{copy.body}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild className="rounded-xl">
                <Link href="/spmb">
                  Informasi SPMB
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <WhatsAppButton />
            </div>
          </div>
          <div className="flex flex-col justify-center divide-y divide-blue-100">
            {["Jadwal penerimaan", "Persyaratan", "Alur pendaftaran"].map(
              (label, index) => (
                <div key={label} className="flex gap-5 py-5">
                  <span className="text-sm text-primary/40">0{index + 1}</span>
                  <div>
                    <h3 className="text-sm font-semibold">{label}</h3>
                    <p className="mt-2 text-xs leading-6 text-muted">
                      {copy.short}
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

