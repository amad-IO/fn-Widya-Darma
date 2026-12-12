import Link from "next/link";
import { notFound } from "next/navigation";
import { backendUrl } from "@/lib/backend-proxy";
import { newsToPublication } from "@/lib/gallery-public";
import type { NewsRecord } from "@/lib/gallery-api";
import ActivitySlider from "@/components/shared/ActivitySlider";
import { getSiteContent } from "@/lib/site-content-server";
import { publicText } from "@/lib/site-content-public";

export default async function PublicationDetail({
  slug,
  base = "/publikasi",
}: {
  slug: string;
  base?: string;
}) {
  const content = await getSiteContent();
  const t = (key: string) => publicText(content, `publikasi.detail.${key}`);
  const backLabel = publicText(content, `${base.slice(1)}.detail.back`) || t("back");
  let record: NewsRecord | null = null;
  let missing = false;
  try {
    const response = await fetch(
      backendUrl(`/news/${encodeURIComponent(slug)}`),
      { headers: { Accept: "application/json" }, cache: "no-store" },
    );
    missing = response.status === 404;
    if (response.ok) record = (await response.json()).data;
  } catch {
    /* The public page remains readable when the backend is unavailable. */
  }
  if (missing) notFound();
  if (!record)
    return (
      <section className="container-width py-24">
        <h1 className="text-2xl font-semibold">{t("errorTitle")}</h1>
        <p className="mt-3 text-muted">
          {t("error")}
        </p>
        <Link href={base} className="mt-6 inline-block text-primary">
          {backLabel}
        </Link>
      </section>
    );
  const item = newsToPublication(record);
  const photos = item.photos?.length
    ? item.photos
    : [{ src: item.image, alt: item.title }];
  return (
    <article className="school-section pb-20 pt-10 sm:pt-14">
      <div className="container-width max-w-5xl">
        <Link
          href={base}
          className="text-sm text-muted hover:text-primary"
        >
          ← {backLabel}
        </Link>
        <header className="mb-10 mt-8 max-w-3xl">
          <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {item.title}
          </h1>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs leading-6 text-muted">
            {item.activityDate && (
              <time dateTime={item.activityDate}>
                {/^\d{4}-\d{2}-\d{2}$/.test(item.activityDate)
                  ? new Intl.DateTimeFormat("id-ID", {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(`${item.activityDate}T00:00:00Z`))
                  : item.activityDate}
              </time>
            )}
            {item.authorName && (
              <span>
                {t("author")}{" "}
                <span className="font-medium text-ink">{item.authorName}</span>
              </span>
            )}
          </div>
        </header>
        <ActivitySlider
          photos={photos}
          labels={{ section: t("photos"), previous: t("previous"), next: t("next") }}
        />
        <div className="mx-auto mt-10 max-w-2xl sm:mt-14">
          {(item.article?.length ? item.article : [item.excerpt]).map(
            (paragraph, index) => (
              <p
                key={index}
                className="mb-6 whitespace-pre-line text-sm leading-8 text-muted sm:text-base"
              >
                {paragraph}
              </p>
            ),
          )}
          <Link
            href={base}
            className="mt-6 inline-flex rounded-full border border-blue-100 px-5 py-3 text-sm font-medium text-primary hover:bg-blue-50"
          >
            {t("explore")} ↗
          </Link>
        </div>
      </div>
    </article>
  );
}
