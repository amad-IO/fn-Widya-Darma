import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronRight, Compass, FlaskConical, Music2, TentTree, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cmsLink } from "@/lib/site-content";
import { extracurricularDefaults, publicCallToAction, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

const activityIcons = new Map<string, LucideIcon>([
  ["Pramuka", TentTree],
  ["Karawitan", Music2],
  ["KIR Club", FlaskConical],
]);

const heroActivities = ["Music Club", "English Club", "Voli"];

export function generateMetadata() {
  return sitePageMetadata("Ekstrakurikuler");
}

export default async function EkstrakurikulerPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `ekstrakurikuler.${key}`);
  const cta = publicCallToAction(content, "ekstrakurikuler");
  const activities = publicList(content, "ekstrakurikuler.activities", extracurricularDefaults)
    .map((activity) => ({ ...activity, image: publicImage(activity.image) }));
  const photographed = activities.filter((activity) => activity.image);
  const additionalActivities = activities.filter((activity) => !activity.image);
  const gallery = [
    ...heroActivities.flatMap((title) => photographed.filter((activity) => activity.title === title)),
    ...photographed.filter((activity) => !heroActivities.includes(activity.title)),
  ].slice(0, 3);
  const lead = photographed.find((activity) => activity.title === "English Club") ?? photographed[0];
  const catalog = lead ? [lead, ...photographed.filter((activity) => activity !== lead)] : [];

  return (
    <>
      <section className="container-width pb-12 pt-8 sm:pb-16 sm:pt-12">
        <nav aria-label="Navigasi halaman" className="mb-5 flex items-center gap-2.5 text-sm text-muted">
          <Link href="/" className="transition-colors hover:text-primary">Beranda</Link>
          <ChevronRight className="size-4" aria-hidden="true" />
          <span aria-current="page">{t("header.label")}</span>
        </nav>

        <div className={`overflow-hidden rounded-[1.75rem] bg-blue-950 text-white sm:rounded-[2.25rem] ${gallery.length ? "md:grid md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]" : ""}`}>
          <div className="flex flex-col items-start justify-center bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16">
            <h1 className="text-[clamp(1.75rem,8vw,2.75rem)] font-bold leading-[1.1] tracking-tight md:text-[clamp(2rem,4.4vw,4.25rem)]">
              {t("header.title")}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-blue-100 sm:mt-5 sm:text-base">
              {t("header.intro")}
            </p>
            <Button asChild className="mt-7 rounded-full bg-white px-5 text-blue-950 hover:bg-blue-100">
              <a href="#daftar-kegiatan">
                Jelajahi kegiatan
                <ArrowDown aria-hidden="true" />
              </a>
            </Button>
          </div>

          {gallery.length > 0 && (
            <div className="grid h-[clamp(15rem,33vw,24rem)] grid-cols-[1.35fr_1fr] grid-rows-2 gap-1.5 p-2 sm:gap-2 md:h-full md:min-h-[23rem] md:pl-0">
              {gallery.map((activity, index) => (
                <div
                  key={activity.title}
                  className={`relative overflow-hidden rounded-xl sm:rounded-2xl ${index === 0 || gallery.length === 2 ? "row-span-2" : ""} ${gallery.length === 1 ? "col-span-2" : ""}`}
                >
                  <Image
                    src={activity.image}
                    alt={activity.alt || activity.title}
                    fill
                    preload={index === 0}
                    unoptimized
                    sizes="(max-width: 767px) 52vw, 26vw"
                    style={{ objectPosition: activity.title === "Music Club" ? "70% 50%" : publicPosition(activity.position) }}
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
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

          {catalog.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {catalog.map((activity, index) => {
                const href = cmsLink(activity.href, "/kontak");
                return (
                  <li key={activity.title} className={`group overflow-hidden rounded-2xl border border-blue-100 bg-white ${index === 0 ? "lg:col-span-2" : ""}`}>
                    <div className="relative h-48 overflow-hidden bg-blue-50 sm:h-52">
                      <Image
                        src={activity.image}
                        alt={activity.alt || activity.title}
                        fill
                        unoptimized
                        sizes={index === 0 ? "(max-width: 639px) 90vw, 50vw" : "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 25vw"}
                        style={{ objectPosition: activity.title === "English Club" ? "50% 32%" : publicPosition(activity.position) }}
                        className="image-zoom object-cover"
                      />
                    </div>
                    <div className="px-5 pb-5 pt-4">
                      <h3 className="text-lg font-semibold tracking-tight text-ink">{activity.title}</h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted">{activity.desc}</p>
                      {href !== cta.href && (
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
            <div className={catalog.length ? "mt-10 sm:mt-12" : ""}>
              {catalog.length > 0 && <h3 className="mb-4 text-xl font-semibold tracking-tight text-ink">Kegiatan lainnya</h3>}
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {additionalActivities.map((activity) => {
                  const Icon = activityIcons.get(activity.title) ?? Compass;
                  const Heading = catalog.length ? "h4" : "h3";
                  const href = cmsLink(activity.href, "/kontak");
                  return (
                    <li key={activity.title} className="flex items-start gap-3.5 rounded-2xl bg-blue-50/80 p-4 sm:p-5">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-primary" aria-hidden="true">
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <div>
                        <Heading className="font-semibold text-ink">{activity.title}</Heading>
                        <p className="mt-1 text-sm leading-6 text-muted">{activity.desc}</p>
                        {href !== cta.href && (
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

          <aside className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-blue-950 px-5 py-6 text-white sm:mt-12 sm:px-8">
            <div>
              <h2 className="text-lg font-semibold">{cta.title}</h2>
              <p className="mt-1 text-sm leading-6 text-blue-100">{cta.body}</p>
            </div>
            <Button asChild className="shrink-0 rounded-full bg-white px-5 text-blue-950 hover:bg-blue-100">
              <Link href={cta.href}>
                {cta.button}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </Button>
          </aside>
        </div>
      </section>
    </>
  );
}
