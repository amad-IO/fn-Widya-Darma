import { connection } from "next/server";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import PublicFooterVisibility from "@/components/layout/PublicFooterVisibility";
import VisitorTracker from "@/components/analytics/VisitorTracker";
import AnnouncementPopup from "@/components/shared/AnnouncementPopup";
import { getAnnouncement } from "@/lib/announcement";
import { cmsMediaUrl } from "@/lib/site-content";
import { getSiteContent } from "@/lib/site-content-server";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const announcement = getAnnouncement(await getSiteContent());
  const image = cmsMediaUrl(announcement.image);

  return (
    <div className="site-shell">
      <VisitorTracker />
      <Navbar />
      <main id="main-content">{children}</main>
      <PublicFooterVisibility>
        <Footer />
      </PublicFooterVisibility>
      {announcement.enabled && image && (
        <AnnouncementPopup image={image} description={announcement.description} link={announcement.link} />
      )}
    </div>
  );
}
