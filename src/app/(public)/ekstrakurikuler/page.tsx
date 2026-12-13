import Image from "next/image";
import PageHeader from "@/components/shared/PageHeader";
import CTASection from "@/components/sections/CTASection";
import Reveal from "@/components/shared/Reveal";
import Link from "next/link";
import { ArrowUpRight } from "@/components/shared/Svg";
import { cmsLink } from "@/lib/site-content";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { extracurricularDefaults, publicCallToAction, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";

export function generateMetadata() {
  return sitePageMetadata("ekstrakurikuler", "Ekstrakurikuler");
}

export default async function EkstrakurikulerPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `ekstrakurikuler.${key}`);
  const items = publicList(content, "ekstrakurikuler.activities", extracurricularDefaults);
  return (
    <>
      <PageHeader title={t("header.title")} label={t("header.label")} intro={t("header.intro")} />
      <section className="panel -mt-12 bg-white">
        <div className="container-width grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={`${index}-${item.title}`}>
              <Link
                href={cmsLink(item.href, "/kontak")}
                className="group block overflow-hidden rounded-[2rem] bg-mist"
              >
                <div className="relative aspect-[1.4]">
                  <Image
                    src={publicImage(item.image, "/images/48.webp")}
                    alt={item.alt.trim() || (item.title.trim() ? `Foto kegiatan ${item.title.trim()}` : "Foto kegiatan ekstrakurikuler SMA Widya Darma")}
                    fill
                    unoptimized
                    style={{ objectPosition: publicPosition(item.position) }}
                    sizes="(max-width: 640px) 90vw, 400px"
                    className="image-zoom object-cover"
                  />
                </div>
                <div className="p-7">
                  <span className="text-xs text-primary">/ {String(index + 1).padStart(2, "0")}</span>
                  <h2 className="mt-4 text-2xl font-medium">{item.title}</h2>
                  <p className="body-copy mt-3">{item.desc}</p>
                  <span className="mt-6 inline-flex items-center gap-5 text-xs font-semibold">
                    {item.button}
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
      <CTASection {...publicCallToAction(content, "ekstrakurikuler")} />
    </>
  );
}
