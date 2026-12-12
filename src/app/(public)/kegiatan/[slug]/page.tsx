import PublicationDetail from "@/components/shared/PublicationArticle";
import { sitePageMetadata } from "@/lib/site-content-server";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return sitePageMetadata("kegiatan", "Kegiatan");
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <PublicationDetail slug={(await params).slug} base="/kegiatan" />;
}
