import type { Metadata } from "next";
import { connection } from "next/server";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { coreMediaPath, coreText } from "@/lib/site-content-core";
import { getSiteContent } from "@/lib/site-content-server";

export const metadata: Metadata = { title: "Dashboard Admin" };

export default async function DashboardPage() {
  await connection();
  const content = await getSiteContent();
  return (
    <AdminDashboard
      teacherCodeLabel={coreText(content, "teachers.directory.code")}
      teacherFallbackPhoto={coreMediaPath(content, "teachers.fallbackPhoto") || "/images/staff-placeholder.svg"}
    />
  );
}
