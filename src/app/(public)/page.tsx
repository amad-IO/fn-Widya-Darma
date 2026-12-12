import HeroSection from "@/components/sections/HeroSection";
import {
  SchoolIntro,
  PublicationPreview,
} from "@/components/sections/SchoolSections";
import StaffSection from "@/components/sections/StaffSection";
import { getSiteContent, sitePageMetadata } from "@/lib/site-content-server";

export function generateMetadata() {
  return sitePageMetadata("beranda", "Beranda");
}

export default async function Home() {
  const content = await getSiteContent();
  return (
    <>
      <HeroSection content={content} />
      <SchoolIntro content={content} />
      <StaffSection content={content} showPrincipalWelcome showButton limit={5} />
      <PublicationPreview content={content} />
    </>
  );
}
