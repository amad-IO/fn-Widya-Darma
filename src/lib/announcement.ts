import { cmsLink, cmsValue, type CmsContent } from "@/lib/site-content";

export const announcementKey = "announcement.popup";
const defaults = { enabled: false, image: "", link: "", description: "" };

export function getAnnouncement(content: CmsContent) {
  const announcement = cmsValue(content, announcementKey, defaults);
  return { ...announcement, link: cmsLink(announcement.link) };
}
