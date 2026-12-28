import TeacherNotice from "@/components/shared/TeacherNotice";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import SectionLabel from "@/components/shared/SectionLabel";
import StaffMarquee from "@/components/shared/StaffMarquee";
import { Button } from "@/components/ui/button";
import { getPublicTeachers } from "@/lib/public-teachers";
import type { CmsContent } from "@/lib/site-content";
import { coreLink, coreList, coreMediaPath, coreTemplate, coreText, coreUnoptimized, getPrincipal } from "@/lib/site-content-core";

const sectionClass = "school-section relative py-16 sm:py-24";

type StaffSectionProps = {
  content: CmsContent;
  showPrincipalWelcome?: boolean;
  showButton?: boolean;
  limit?: number;
  className?: string;
  id?: string;
};

export default async function StaffSection({
  content,
  showPrincipalWelcome = false,
  showButton = false,
  limit,
  className = sectionClass,
  id,
}: StaffSectionProps) {
  const principal = getPrincipal(content);
  const result = await getPublicTeachers();
  const teachers = result ?? [];
  const ids = new Set(coreList(content, showPrincipalWelcome ? "home.staff.featured" : "profile.staff.featured").flatMap((id) =>
    typeof id === "number" || typeof id === "string" ? [String(id)] : [],
  ));
  const selected = Array.from(ids).flatMap((id) => teachers.filter((teacher) => teacher.id === id));
  const fallbackPhoto = coreMediaPath(content, "teachers.fallbackPhoto");
  const allItems = (selected.length ? selected : teachers).map((person) => ({
    person: fallbackPhoto && person.image === "/images/staff-placeholder.svg"
      ? { ...person, image: fallbackPhoto }
      : person,
    teacher: true,
  }));
  const visibleItems = limit ? allItems.slice(0, limit) : allItems;

  return (
    <section
      className={className + " overflow-hidden"}
      id={id}
      aria-label="Profil guru dan tenaga pendidik"
    >
      <div className="container-width">
        <Reveal className="mb-6 text-center">
          <p className="mx-auto inline-flex rounded-full border border-slate-300 bg-white/95 px-6 py-2.5 text-xs font-semibold text-ink shadow-sm sm:text-sm">
            {coreText(content, "staff.label")}
          </p>
        </Reveal>

        <Reveal className="mx-auto mb-12 max-w-4xl text-center sm:mb-16 lg:max-w-5xl">
          <h2 className="text-3xl font-bold leading-[1.18] tracking-tight text-ink sm:text-4xl md:text-5xl lg:text-[3.25rem]">
            <span className="block">
              {coreText(content, "staff.title")}
            </span>
            <span className={`block font-semibold ${showPrincipalWelcome ? "text-primary" : "text-slate-400"}`}>
              {coreText(content, "staff.accent")}
            </span>
          </h2>
          {!showPrincipalWelcome && teachers.length > 0 && (
            <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
              {coreTemplate(content, "staff.description", { jumlah: teachers.length, sekolah: coreText(content, "school.name") })}
            </p>
          )}
        </Reveal>

        {showPrincipalWelcome && (
          <Reveal className="mx-auto mb-14 grid max-w-5xl items-center gap-8 sm:mb-16 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-12 lg:gap-16">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-[50px_0_50px_0] border-2 border-white bg-blue-50 shadow-[0_16px_36px_-24px_rgba(32,44,69,0.35)]">
              <Image
                src={principal.image.src}
                alt={principal.image.alt}
                unoptimized={coreUnoptimized(principal.image.src)}
                style={{ objectPosition: principal.image.position }}
                fill
                sizes="(max-width: 767px) min(320px, 90vw), 320px"
                className="object-cover"
              />
            </div>

            <div>
              <SectionLabel>{principal.label}</SectionLabel>
              <h2 className="text-2xl font-semibold leading-tight tracking-tight text-ink sm:text-3xl lg:text-4xl">
                {principal.title}{" "}
                <span className="text-primary">{principal.accent}</span>
              </h2>
              <div className="mt-5 space-y-4 text-sm leading-7 text-muted">
                {principal.paragraphs.map((paragraph, index) => (
                  <p key={index} className="whitespace-pre-line">{paragraph}</p>
                ))}
              </div>
              <div className="mt-6 border-t border-blue-100 pt-5">
                {principal.name && <p className="text-base font-semibold text-ink">{principal.name}</p>}
                <p className="text-sm font-semibold text-ink">{principal.role}</p>
              </div>
            </div>
          </Reveal>
        )}

        {teachers.length === 0 && (
          <p className="text-base leading-relaxed text-muted sm:text-lg">
            <TeacherNotice failed={result === null} />
          </p>
        )}
      </div>

      <StaffMarquee
        items={visibleItems}
        wideGap={ Boolean(limit && limit <= 5) }
      />

      {showButton && (
        <div className="container-width">
          <Reveal className="mt-10 flex justify-center">
            <Button asChild className="rounded-full px-6">
              <Link href={coreLink(content, "staff.buttonHref")}>{coreText(content, "staff.button")}</Link>
            </Button>
          </Reveal>
        </div>
      )}
    </section>
  );
}
