import Image from "next/image";
import PublicationGrid, {
  PublicationMosaic,
} from "@/components/shared/PublicationGrid";
import { cmsLink, cmsValue } from "@/lib/site-content";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { collageOverrideDefaults, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";

export function generateMetadata() {
  return sitePageMetadata("publikasi", "Galeri Kegiatan");
}

export default async function PublicationsPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `publikasi.${key}`);
  const photoIds = cmsValue<string[]>(content, "publikasi.collage.photoIds", []).filter((id) => typeof id === "string" && /^\d+$/.test(id));
  const photoOverrides = publicList(content, "publikasi.collage.overrides", collageOverrideDefaults)
    .flatMap(({ slot, image, alt, position }) => {
      const index = Number(slot);
      if (!Number.isInteger(index) || index < 1 || index > 14) return [];
      return [{ slot: index, image: publicImage(image), alt, position: publicPosition(position, "") }];
    });
  return (
    <>
      <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-[#062f4d] px-5 pb-8 pt-32 text-white sm:px-8 sm:pb-10 lg:px-12 lg:pt-36">
        <Image
          src={publicImage(t("hero.image"), "/images/48.webp")}
          alt={t("hero.alt")}
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{ objectPosition: publicPosition(t("hero.position")) }}
          className="-z-20 object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-black/25 to-black/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-48 bg-gradient-to-b from-transparent via-white/55 via-60% to-white sm:h-64 lg:h-72"
        />

        <div className="relative z-20 mx-auto flex w-full max-w-[1480px] flex-1 items-center pb-16 sm:pb-24">
          <div className="max-w-3xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-blue-100 sm:text-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              {t("hero.label")}
            </p>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              {t("hero.title")}
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
              {t("hero.description")}
            </p>
            <a
              href={cmsLink(t("hero.url"), "#galeri")}
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-primary shadow-lg shadow-black/10 transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              {t("hero.button")}
            </a>
          </div>
        </div>
      </section>

      <section
        id="galeri"
        aria-label="Kolase publikasi dan galeri sekolah"
        className="relative z-20 scroll-mt-24 bg-white px-5 pt-4 pb-10 sm:px-8 sm:pt-8 sm:pb-12 lg:px-10"
      >
        <div className="mx-auto w-full max-w-[1480px]">
          <PublicationMosaic photoIds={photoIds} photoOverrides={photoOverrides} text={{
            label: t("collage.label"),
            title: t("collage.title"),
            accent: t("collage.accent"),
            description: t("collage.description"),
          }} />
        </div>
      </section>

      <section
        id="kegiatan"
        aria-label="Daftar galeri kegiatan dan berita sekolah"
        className="bg-white pt-4 pb-16 sm:pt-8 sm:pb-24"
      >
        <div className="container-width">
          <PublicationGrid showFilters content={content} />
        </div>
      </section>
    </>
  );
}
