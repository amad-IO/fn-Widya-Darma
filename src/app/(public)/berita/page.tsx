import PublicationArchive from "@/components/shared/PublicationArchive";
import { sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("Berita");
}

export default function Page() {
  return <PublicationArchive page="berita" />;
}
