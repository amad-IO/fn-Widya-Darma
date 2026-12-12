import PageHeader from "@/components/shared/PageHeader";
import PublicationGrid from "@/components/shared/PublicationGrid";
import { getSiteContent } from "@/lib/site-content-server";
import { publicText } from "@/lib/site-content-public";

export default async function PublicationArchive({ page }: { page: "berita" | "kegiatan" }) {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `${page}.header.${key}`);
  return (
    <>
      <PageHeader title={t("title")} label={t("label")} intro={t("intro")} />
      <section className="panel -mt-12 bg-white">
        <div className="container-width">
          <PublicationGrid content={content} base={`/${page}`} showFilters searchable />
        </div>
      </section>
    </>
  );
}
