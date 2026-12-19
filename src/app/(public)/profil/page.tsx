import Image from "next/image";
import { Building2, FlaskConical, LibraryBig, Mosque, Projector, Snowflake, Stethoscope, Volleyball, type LucideIcon } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { SchoolIntro } from "@/components/sections/SchoolSections";
import StaffSection from "@/components/sections/StaffSection";
import { coreImage, coreList, coreText, coreUnoptimized, getMissionPoints } from "@/lib/site-content-core";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("Profil Sekolah");
}

const photoLayouts = [
  "relative h-60 w-28 overflow-hidden rounded-[2rem] border-2 border-white shadow-lg shadow-blue-950/10 sm:h-72 sm:w-36 lg:h-80 lg:w-44",
  "relative h-72 w-32 -translate-y-3 overflow-hidden rounded-[2.2rem] border-2 border-white shadow-xl shadow-blue-950/15 sm:h-84 sm:w-44 sm:-translate-y-4 lg:h-[23rem] lg:w-52",
  "relative h-60 w-28 translate-y-3 overflow-hidden rounded-[2rem] border-2 border-white shadow-lg shadow-blue-950/10 sm:h-72 sm:w-36 lg:h-80 lg:w-44",
];

const facilityIcons = new Map<string, LucideIcon>([
  ["Ruang kelas ber-AC dan Wi-Fi gratis", Snowflake],
  ["LCD proyektor di setiap kelas", Projector],
  ["Lapangan olahraga", Volleyball],
  ["Laboratorium komputer dan IPA", FlaskConical],
  ["Poliklinik", Stethoscope],
  ["Perpustakaan", LibraryBig],
  ["Masjid Baitul Qohar", Mosque],
]);

function ProfilePhotos({ photos }: { photos: ReturnType<typeof coreImage>[] }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-4 sm:gap-3.5">
      {photos.map((photo, index) => (
        <div key={index} className={photoLayouts[index]}>
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            quality={95}
            unoptimized={coreUnoptimized(photo.src)}
            style={{ objectPosition: photo.position }}
            sizes="(max-width: 640px) 240px, (max-width: 1024px) 360px, 480px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-blue-950/30 to-transparent" />
        </div>
      ))}
    </div>
  );
}

export default async function ProfilPage() {
  const content = await getSiteContent();
  const photo = coreImage(content, "profile.hero.photo");
  const facilities = coreList(content, "profile.facilities").filter((item): item is string => typeof item === "string");
  const visionPhotos = [1, 2, 3].map((index) => coreImage(content, `profile.vision.photo${index}`));
  const missionPhotos = [1, 2, 3].map((index) => coreImage(content, `profile.mission.photo${index}`));

  return (
    <>
      <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden">
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          priority
          unoptimized={coreUnoptimized(photo.src)}
          style={{ objectPosition: photo.position }}
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative z-10 px-6 text-center text-white">
          <p
            className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-white"
            style={{ animation: "fadeSlideUp 0.7s ease both" }}
          >
            {coreText(content, "profile.hero.label")}
          </p>
          <h1
            className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
            style={{ animation: "fadeSlideUp 0.85s 0.15s ease both" }}
          >
            {coreText(content, "profile.hero.title") || coreText(content, "school.shortName")}
          </h1>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-[#f5f7fb] to-transparent" />
      </section>

      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <section className="school-section py-16 sm:py-20">
        <div className="container-width max-w-3xl">
          <p className="body-copy whitespace-pre-line leading-8 text-gray-600">
            {coreText(content, "profile.hero.paragraph1")}
          </p>
          <p className="body-copy mt-5 whitespace-pre-line leading-8 text-gray-600">
            {coreText(content, "profile.hero.paragraph2")}
          </p>
        </div>
      </section>

      <SchoolIntro content={content} profile />

      <section aria-labelledby="fasilitas" className="school-section py-16 sm:py-24">
        <div className="container-width">
          <Reveal className="mx-auto mb-12 max-w-2xl text-center">
            <h2 id="fasilitas" className="relative inline-block scroll-mt-24 text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Fasilitas Sekolah
              <span className="absolute -bottom-3 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full bg-primary" />
            </h2>
          </Reveal>
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <Reveal className="mx-auto w-full max-w-lg lg:col-span-5">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[2rem] border-2 border-white bg-white shadow-lg shadow-blue-950/5">
                <Image
                  src="/images/widya-darma/epic-school.webp"
                  alt={coreText(content, "school.motto")}
                  fill
                  sizes="(max-width: 1023px) min(90vw, 512px), 40vw"
                  className="object-contain"
                />
              </div>
            </Reveal>
            <Reveal className="lg:col-span-7">
              <p className="eyebrow text-primary">{coreText(content, "school.curriculum")}</p>
              <ul className="mt-4 grid gap-x-7 border-t border-blue-100 sm:grid-cols-2">
                {facilities.map((facility) => {
                  const Icon = facilityIcons.get(facility) ?? Building2;

                  return (
                    <li key={facility} className="flex items-center gap-3 border-b border-blue-100 py-3 text-sm leading-6 text-ink sm:text-base">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-primary" aria-hidden="true">
                        <Icon className="size-[18px]" strokeWidth={1.75} />
                      </span>
                      {facility}
                    </li>
                  );
                })}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="visi-misi" className="school-section py-20 sm:py-28">
        <div className="container-width">
          <Reveal className="mb-20 text-center">
            <h2 className="relative inline-block text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {coreText(content, "profile.vision.heading")}
              <span className="absolute -bottom-3 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full bg-primary" />
            </h2>
          </Reveal>

          <div className="space-y-24 sm:space-y-32">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="flex justify-center lg:col-span-6">
                <ProfilePhotos photos={visionPhotos} />
              </Reveal>

              <Reveal delay={0.08} className="flex flex-col justify-center lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {coreText(content, "profile.vision.label")}
                </span>
                <blockquote className="mt-4 whitespace-pre-line text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl lg:text-4xl">
                  &ldquo;{coreText(content, "profile.vision.quote")}&rdquo;
                </blockquote>
                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-muted sm:text-base sm:leading-8">
                  {coreText(content, "profile.vision.description")}
                </p>
              </Reveal>
            </div>

            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="order-2 flex flex-col justify-center lg:order-1 lg:col-span-6">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  {coreText(content, "profile.mission.label")}
                </span>
                <h3 className="mt-4 text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl lg:text-4xl">
                  {coreText(content, "profile.mission.heading")}
                </h3>
                <ol className="mt-6 space-y-4">
                  {getMissionPoints(content).map((item, index) => (
                    <li key={index} className="flex items-start gap-4">
                      <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-xs font-bold text-primary">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <h4 className="text-sm font-semibold text-ink">{item.title}</h4>
                        <p className="mt-1 whitespace-pre-line text-xs leading-6 text-muted sm:text-sm">{item.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Reveal>
              <Reveal delay={0.08} className="order-1 flex justify-center lg:order-2 lg:col-span-6">
                <ProfilePhotos photos={missionPhotos} />
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <StaffSection
        content={content}
        id="guru"
        limit={7}
        showButton
        className="school-section bg-white/55 py-16 sm:py-24"
      />
    </>
  );
}
