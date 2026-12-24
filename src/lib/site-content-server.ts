import type { Metadata } from "next";
import { cache } from "react";
import { announcementKey } from "@/lib/announcement";
import { backendUrl } from "@/lib/backend-proxy";
import { collageLayoutKey } from "@/lib/collage-settings";
import { spmbContentKeys, type CmsContent } from "@/lib/site-content";

const readableKeys = [
  "profile.vision.quote",
  "profile.mission.points",
  ...spmbContentKeys,
  collageLayoutKey,
  "publikasi.collage.overrides",
  announcementKey,
];

export const getSiteContent = cache(async (): Promise<CmsContent> => {
  try {
    const response = await fetch(backendUrl("/site-content?include_profile=1"), {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return {};
    const { success, data } = await response.json();
    if (!success || !data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(
      readableKeys.filter((key) => Object.hasOwn(data, key)).map((key) => [key, data[key]]),
    );
  } catch {
    return {};
  }
});

export function sitePageMetadata(title: string): Metadata {
  return { title };
}
