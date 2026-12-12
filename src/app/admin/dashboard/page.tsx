import { Suspense } from "react";
import type { Metadata } from "next";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getSiteContent } from "@/lib/site-content-server";
import { cmsMediaUrl, cmsValue } from "@/lib/site-content";

export const metadata: Metadata = { title: "Dashboard Admin" };

export default async function DashboardPage() {
  const content = await getSiteContent();
  const schoolName = cmsValue(content, "school.shortName", "SMA Widya Darma");
  const schoolLogo = cmsMediaUrl(cmsValue(content, "school.logoAdmin", "")) || "/images/logo.webp";
  return (
    <Suspense fallback={null}>
      <AdminDashboard schoolName={schoolName} schoolLogo={schoolLogo} />
    </Suspense>
  );
}
