import type { Metadata } from "next";
import { cache } from "react";
import { backendUrl } from "@/lib/backend-proxy";
import { cmsMediaUrl, cmsValue, type CmsContent } from "@/lib/site-content";

export const getSiteContent = cache(async (): Promise<CmsContent> => {
  try {
    const response = await fetch(backendUrl("/site-content"), {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};
    const { success, data } = await response.json();
    return success && data && typeof data === "object" && !Array.isArray(data)
      ? data
      : {};
  } catch {
    return {};
  }
});

export async function sitePageMetadata(page: string, title: string): Promise<Metadata> {
  const content = await getSiteContent();
  const value = (field: string, fallback = "") =>
    cmsValue(content, `seo.${page}.${field}`, fallback).trim();
  const heading = value("title", title) || title;
  const description = value("description");
  const image = cmsMediaUrl(value("image"));
  const suffix = cmsValue(content, "seo.default.suffix", "SMA Widya Darma").trim() || "SMA Widya Darma";
  return {
    title: heading,
    ...(description && { description }),
    ...(description || image ? {
      openGraph: {
        title: `${heading} - ${suffix}`,
        ...(description && { description }),
        ...(image && { images: [{ url: image, alt: `Gambar untuk halaman ${heading}` }] }),
      },
    } : {}),
  };
}
