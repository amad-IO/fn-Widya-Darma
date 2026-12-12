import PageHeader from "@/components/shared/PageHeader";
import CTASection from "@/components/sections/CTASection";
import Reveal from "@/components/shared/Reveal";
import { Flower } from "@/components/shared/Svg";
import { coreText, getMissionPoints } from "@/lib/site-content-core";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { publicCallToAction, publicText } from "@/lib/site-content-public";

export function generateMetadata() {
  return sitePageMetadata("visi-misi", "Visi & Misi");
}

export default async function VisiMisiPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `visi-misi.${key}`);
  return (
    <>
      <PageHeader title={t("header.title")} label={t("header.label")} intro={t("header.intro")} />
      <section className="panel -mt-12 bg-white">
        <div className="container-width grid gap-10 lg:grid-cols-2">
          <Reveal className="rounded-[2rem] bg-primary p-8 text-white sm:p-12">
            <Flower className="mb-12 h-20 w-20 text-blue-200" />
            <p className="eyebrow mb-6 text-blue-100">01 / {t("vision.label")}</p>
            <h2 className="text-3xl font-medium leading-snug tracking-tight sm:text-4xl">
              {coreText(content, "profile.vision.quote")}
            </h2>
            <p className="mt-8 text-sm leading-7 text-blue-100">{coreText(content, "profile.vision.description")}</p>
          </Reveal>
          <div className="divide-y divide-blue-100">
            {getMissionPoints(content).map((point, index) => (
              <Reveal key={`${index}-${point.title}`} className="py-8">
                <span className="text-xs text-primary">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mb-4 mt-4 text-2xl font-medium">{point.title}</h3>
                <p className="body-copy">{point.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      <CTASection {...publicCallToAction(content, "visi-misi")} />
    </>
  );
}
