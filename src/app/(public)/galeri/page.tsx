import GalleryGrid from "@/components/shared/GalleryGrid";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("galeri", "Galeri Foto");
}

export default async function GaleriPage() {
  return (
    <section className="school-section min-h-[75svh] bg-white pb-24 pt-28 sm:pb-32 sm:pt-36">
      <div className="container-width">
      <GalleryGrid content={await getSiteContent()} />
      </div>
    </section>
  );
}
