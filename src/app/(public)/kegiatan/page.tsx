import PublicationArchive from "@/components/shared/PublicationArchive";
import { sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("kegiatan", "Kegiatan");
}

export default function Page() {
  return <PublicationArchive page="kegiatan" />;
}
