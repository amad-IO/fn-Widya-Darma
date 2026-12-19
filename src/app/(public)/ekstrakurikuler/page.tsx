import PageHeader from "@/components/shared/PageHeader";
import CTASection from "@/components/sections/CTASection";
import { ExtracurricularGrid } from "@/components/sections/ExtracurricularSection";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { publicCallToAction, publicText } from "@/lib/site-content-public";

export function generateMetadata() {
  return sitePageMetadata("Ekstrakurikuler");
}

export default async function EkstrakurikulerPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `ekstrakurikuler.${key}`);
  return (
    <>
      <PageHeader title={t("header.title")} label={t("header.label")} intro={t("header.intro")} />
      <section className="panel -mt-12 bg-white">
        <div className="container-width">
          <ExtracurricularGrid content={content} />
        </div>
      </section>
      <CTASection {...publicCallToAction(content, "ekstrakurikuler")} />
    </>
  );
}
