import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/shared/Reveal";
import { ArrowUpRight } from "@/components/shared/Svg";
import { Button } from "@/components/ui/button";
import { cmsLink, type CmsContent } from "@/lib/site-content";
import { extracurricularDefaults, publicImage, publicList, publicPosition } from "@/lib/site-content-public";

export function ExtracurricularGrid({ content, preview = false }: { content: CmsContent; preview?: boolean }) {
  const activities = publicList(content, "ekstrakurikuler.activities", extracurricularDefaults);
  const photographed = activities.filter((activity) => publicImage(activity.image));
  const items = preview ? (photographed.length ? photographed : activities).slice(0, 4) : activities;
  const Heading = preview ? "h3" : "h2";

  return (
    <ul className={preview ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-4" : "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"}>
      {items.map((item, index) => {
        const image = publicImage(item.image);

        return (
          <li key={`${index}-${item.title}`}>
            <Reveal className="flex h-full flex-col overflow-hidden rounded-3xl border border-blue-100 bg-white">
              {image && (
                <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                  <Image
                    src={image}
                    alt={item.alt.trim() || `Foto kegiatan ${item.title}`}
                    fill
                    unoptimized
                    style={{ objectPosition: publicPosition(item.position) }}
                    sizes={preview ? "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 25vw" : "(max-width: 639px) 90vw, (max-width: 1023px) 45vw, 33vw"}
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <Heading className="text-xl font-semibold text-ink">{item.title}</Heading>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.desc}</p>
                {!preview && (
                  <Link href={cmsLink(item.href, "/kontak")} className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold text-primary hover:underline">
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
    <section aria-labelledby="ekstrakurikuler" className="school-section bg-blue-50/50 py-16 sm:py-24">
      <div className="container-width">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div>
            <h2 id="ekstrakurikuler" className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Ekstrakurikuler</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Kenali kegiatan siswa SMA Widya Darma di bidang kepanduan, seni, olahraga, dan pengembangan bakat.
            </p>
          </div>
          <Button asChild className="rounded-full px-6">
            <Link href="/ekstrakurikuler">Lihat semua ekstrakurikuler</Link>
          </Button>
        </Reveal>
        <ExtracurricularGrid content={content} preview />
      </div>
    </section>
  );
}
