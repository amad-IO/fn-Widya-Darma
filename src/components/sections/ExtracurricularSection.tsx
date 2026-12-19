import Image from "next/image";
import Link from "next/link";
import { Compass } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { ArrowUpRight } from "@/components/shared/Svg";
import { Button } from "@/components/ui/button";
import { cmsLink, type CmsContent } from "@/lib/site-content";
import { extracurricularDefaults, publicImage, publicList, publicPosition } from "@/lib/site-content-public";

const featuredTitles = new Set(["Music Club", "English Club"]);

export function ExtracurricularGrid({ content, preview = false }: { content: CmsContent; preview?: boolean }) {
  const activities = publicList(content, "ekstrakurikuler.activities", extracurricularDefaults);
  const photographed = activities.filter((activity) => publicImage(activity.image));
  const featured = photographed.filter((activity) => featuredTitles.has(activity.title));
  const remaining = photographed.filter((activity) => !featuredTitles.has(activity.title));
  const items = preview ? (photographed.length ? [...featured, ...remaining] : activities).slice(0, 4) : activities;
  const Heading = preview ? "h3" : "h2";

  return (
    <ul className={preview ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
      {items.map((item, index) => {
        const image = publicImage(item.image);

        return (
          <li key={`${index}-${item.title}`}>
            <Reveal className="group flex h-full flex-col rounded-3xl bg-white p-3.5 shadow-sm shadow-blue-950/5 transition-shadow duration-300 hover:shadow-lg hover:shadow-blue-950/10">
              <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-blue-50">
                {image ? (
                  <Image
                    src={image}
                    alt={item.alt.trim() || `Foto kegiatan ${item.title}`}
                    fill
                    unoptimized
                    style={{ objectPosition: publicPosition(item.position) }}
                    sizes={preview ? "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 25vw" : "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 33vw"}
                    className="image-zoom object-cover"
                  />
                ) : (
                  <Compass className="h-10 w-10 text-primary/40" strokeWidth={1.25} aria-hidden="true" />
                )}
              </div>
              <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-4 sm:px-3.5">
                <Heading className="text-lg font-semibold leading-snug tracking-tight text-ink sm:text-xl">{item.title}</Heading>
                <p className="mt-2 text-sm leading-6 text-muted">{item.desc}</p>
                {!preview && (
                  <Link href={cmsLink(item.href, "/kontak")} className="mt-auto inline-flex w-fit items-center gap-2 pt-5 text-sm font-semibold text-primary hover:underline">
                    {item.button}
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

export function ExtracurricularSection({ content }: { content: CmsContent }) {
  return (
    <section aria-labelledby="ekstrakurikuler" className="school-section bg-blue-50/45 py-16 sm:py-24">
      <div className="container-width">
        <Reveal className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <h2 id="ekstrakurikuler" className="school-heading scroll-mt-24 text-ink">Ekstrakurikuler</h2>
          <p className="body-copy mt-3">
            Kenali kegiatan siswa SMA Widya Darma di bidang kepanduan, seni, olahraga, dan pengembangan bakat.
          </p>
        </Reveal>
        <ExtracurricularGrid content={content} preview />
        <Reveal className="mt-10 flex justify-center">
          <Button asChild className="rounded-full px-6">
            <Link href="/ekstrakurikuler">Lihat semua ekstrakurikuler</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
