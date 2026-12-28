import { cmsLink, cmsValue, type CmsContent } from "@/lib/site-content";

export const announcementKey = "announcement.popup";
const defaults = { enabled: false, image: "", link: "", description: "" };

export function getAnnouncement(content: CmsContent) {
  const announcement = cmsValue(content, announcementKey, defaults);
  return {
    enabled: announcement.enabled,
    image: announcement.image,
    link: cmsLink(announcement.link),
    description: announcement.description,
  };
}
