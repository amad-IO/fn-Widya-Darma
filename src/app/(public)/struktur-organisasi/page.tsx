import PageHeader from "@/components/shared/PageHeader";
import SectionLabel from "@/components/shared/SectionLabel";
import StaffCard from "@/components/shared/StaffCard";
import Link from "next/link";
import { getPrincipal } from "@/lib/site-content-core";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";
import { deputyDefaults, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";

export function generateMetadata() {
  return sitePageMetadata("struktur-organisasi", "Struktur Organisasi");
}

export default async function OrganizationPage() {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `struktur-organisasi.${key}`);
  const principal = getPrincipal(content);
  const deputies = publicList(content, "struktur-organisasi.deputies", deputyDefaults);
  return (
    <>
      <PageHeader
        title={t("header.title")}
        label={t("header.label")}
        intro={t("header.intro")}
      />
      <section className="school-section py-16 sm:py-24">
        <div className="container-width">
          <SectionLabel number="01">
            {t("chart.label")}
          </SectionLabel>
          <p className="body-copy mb-12 max-w-xl">{t("chart.body")}</p>
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-xs">
              <StaffCard
                person={{ id: "principal", name: principal.name || principal.role, role: principal.name ? principal.role : "", image: principal.image.src }}
                photoAlt={principal.image.alt}
                photoPosition={principal.image.position}
              />
            </div>
            <div className="mx-auto h-10 w-px bg-blue-200" aria-hidden="true" />
            <div className="relative grid gap-6 border-l border-blue-200 pl-6 md:grid-cols-3 md:border-l-0 md:border-t md:pl-0 md:pt-10">
              {deputies.map((person, index) => (
                <div
                  key={`${index}-${person.name}`}
                  className="relative md:before:absolute md:before:-top-10 md:before:left-1/2 md:before:h-10 md:before:w-px md:before:bg-blue-200"
                >
                  <StaffCard
                    person={{ ...person, id: String(index), name: person.name.trim() || person.role, role: person.name.trim() ? person.role : "", image: publicImage(person.image, "/images/staff-placeholder.svg") }}
                    photoAlt={person.alt.trim() || (person.name.trim() ? `Foto ${person.name.trim()}` : "Foto wakil kepala sekolah SMA Widya Darma")}
                    photoPosition={publicPosition(person.position)}
                  />
                </div>
              ))}
            </div>
            <div className="mx-auto h-10 w-px bg-blue-200" aria-hidden="true" />
            <div className="mx-auto max-w-sm rounded-2xl border border-blue-100 bg-white p-6 text-center">
              <p className="text-xs font-semibold text-primary">
                {t("staff.title")}
              </p>
              <p className="mt-3 text-sm text-muted">{t("staff.body")}</p>
              <Link
                href="/guru"
                className="mt-5 inline-block text-xs font-semibold text-primary hover:underline"
              >
                {t("staff.button")}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
