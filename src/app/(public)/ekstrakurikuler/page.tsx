import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Compass, FlaskConical, Music2, TentTree, type LucideIcon } from "lucide-react";
import { cmsLink } from "@/lib/site-content";
import { extracurricularDefaults, publicCallToAction, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

const activityIcons = new Map<string, LucideIcon>([
  ["Pramuka", TentTree],
  ["Karawitan", Music2],
  ["KIR Club", FlaskConical],
]);

export function generateMetadata() {
  return sitePageMetadata("Ekstrakurikuler");
}

export default async function EkstrakurikulerPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `ekstrakurikuler.${key}`);
  const { href: contactHref } = publicCallToAction(content, "ekstrakurikuler");
  const activities = publicList(content, "ekstrakurikuler.activities", extracurricularDefaults)
    .map((activity) => ({ ...activity, image: publicImage(activity.image) }));
  const photographed = activities.filter((activity) => activity.image);
  const additionalActivities = activities.filter((activity) => !activity.image);
  const heroPhoto = photographed.find((activity) => activity.title === "English Club") ?? photographed[0];

  return (
    <>
      <section className="container-width pb-12 pt-8 sm:pb-16 sm:pt-12">
        <nav aria-label="Navigasi halaman" className="mb-5 flex items-center gap-2.5 text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-primary">Beranda</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span aria-current="page">{t("header.label")}</span>
        </nav>

        <div className="relative isolate flex min-h-[20rem] items-end overflow-hidden rounded-[1.75rem] bg-blue-950 text-white sm:min-h-[25rem] sm:rounded-[2rem]">
          {heroPhoto && (
            <Image
              src={heroPhoto.image}
              alt={heroPhoto.alt || heroPhoto.title}
              fill
              preload
              unoptimized
              sizes="(max-width: 767px) 92vw, (max-width: 1279px) 90vw, 1184px"
              style={{ objectPosition: heroPhoto.title === "English Club" ? "50% 32%" : publicPosition(heroPhoto.position) }}
              className="-z-20 object-cover"
            />
          )}
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-blue-950 via-blue-950/55 via-36% to-transparent to-80%" />
          <div className="w-full px-5 pb-7 pt-40 sm:px-10 sm:pb-10 lg:px-12">
            <h1 className="text-[clamp(1.75rem,7vw,3.75rem)] font-bold leading-[1.1] tracking-tight">
              {t("header.title")}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base sm:leading-7">
              {t("header.intro")}
            </p>
          </div>
        </div>
      </section>

      <section id="daftar-kegiatan" aria-labelledby="judul-daftar-kegiatan" className="rounded-t-[2rem] border-t border-blue-100 bg-white py-12 sm:rounded-t-[3rem] sm:py-16">
        <div className="container-width">
          <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-blue-100 pb-4 sm:mb-8">
            <h2 id="judul-daftar-kegiatan" className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Pilihan kegiatan
            </h2>
            <p className="text-sm font-medium text-primary">{activities.length} ekstrakurikuler</p>
          </div>

          {photographed.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {photographed.map((activity, index) => {
                const href = cmsLink(activity.href, "/kontak");
                const wide = index === 0 && photographed.length % 4 === 3;
                return (
                  <li key={activity.title} className={`group overflow-hidden rounded-2xl border border-blue-100 bg-white ${wide ? "lg:col-span-2" : ""}`}>
                    <div className="relative h-48 overflow-hidden bg-blue-50 sm:h-52">
                      <Image
                        src={activity.image}
                        alt={activity.alt || activity.title}
                        fill
                        unoptimized
                        sizes={wide ? "(max-width: 639px) 90vw, 50vw" : "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 25vw"}
                        style={{ objectPosition: publicPosition(activity.position) }}
                        className="image-zoom object-cover"
                      />
                    </div>
                    <div className="px-5 pb-5 pt-4">
                      <h3 className="text-lg font-semibold tracking-tight text-ink">{activity.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted">{activity.desc}</p>
                      {href !== contactHref && (
                        <Link href={href} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                          {activity.button}
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {additionalActivities.length > 0 && (
            <div className={photographed.length ? "mt-10 sm:mt-12" : ""}>
              {photographed.length > 0 && <h3 className="mb-4 text-xl font-semibold tracking-tight text-ink">Kegiatan lainnya</h3>}
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {additionalActivities.map((activity) => {
                  const Icon = activityIcons.get(activity.title) ?? Compass;
                  const Heading = photographed.length ? "h4" : "h3";
                  const href = cmsLink(activity.href, "/kontak");
                  return (
                    <li key={activity.title} className="flex items-start gap-3.5 rounded-2xl bg-blue-50/80 p-4 sm:p-5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary" aria-hidden="true">
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <Heading className="font-semibold text-ink">{activity.title}</Heading>
                        <p className="mt-1 text-sm leading-6 text-muted">{activity.desc}</p>
                        {href !== contactHref && (
                          <Link href={href} className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
                            {activity.button}
                            <ArrowUpRight className="size-4" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
