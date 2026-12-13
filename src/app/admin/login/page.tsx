import Image from "next/image";
import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";
import Reveal from "@/components/shared/Reveal";
import SchoolLogo from "@/components/shared/SchoolLogo";
import { getSiteContent } from "@/lib/site-content-server";
import { cmsMediaUrl, cmsValue } from "@/lib/site-content";
import { photoDescription } from "@/lib/photo-description";

export const metadata: Metadata = { title: "Login Admin" };

export default async function LoginPage() {
  const content = await getSiteContent();
  const schoolName = cmsValue(content, "school.shortName", "SMA Widya Darma");
  const schoolLogo = cmsMediaUrl(cmsValue(content, "school.logoAdmin", "")) || "/images/logo.webp";
  const background = cmsMediaUrl(cmsValue(content, "admin.login.image", "")) || "/images/01.webp";
  return (
    <div className="relative isolate flex min-h-dvh flex-col justify-between overflow-hidden bg-slate-950 px-5 py-6 text-white sm:px-10 lg:px-14">
      {/* Background Image with Soft Blur & Rich Gradient Overlay */}
      <Image
        src={background}
        alt={photoDescription(content, "admin.login.image", background, "/images/01.webp", "Lingkungan SMA Widya Darma")}
        unoptimized
        fill
        priority
        sizes="100vw"
        className="-z-20 scale-105 object-cover blur-[2px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-slate-950/55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/80 via-blue-950/30 to-slate-950/50"
      />

      {/* Center Auth Card */}
      <div className="my-auto flex items-center justify-center py-8">
        <Reveal className="w-full max-w-[420px]">
          <section
            aria-labelledby="login-heading"
            className="relative overflow-hidden rounded-[1.75rem] border border-white/90 bg-white/95 p-7 text-ink shadow-[0_25px_60px_-15px_rgba(8,15,35,0.45)] ring-1 ring-black/5 backdrop-blur-2xl sm:p-9"
          >
            {/* Subtle Top Accent Glow inside Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-blue-400/15 blur-2xl"
            />

            {/* Header Icon, ADMINISTRATOR & School Name */}
            <div className="relative flex flex-col items-center text-center">
              <SchoolLogo size={64} src={schoolLogo} />

              <p className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                {cmsValue(content, "admin.login.label", "Administrator")}
              </p>

              <h1
                id="login-heading"
                className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]"
              >
                {schoolName}
              </h1>
            </div>

            <LoginForm />
          </section>
        </Reveal>
      </div>

      {/* Footer */}
      <footer className="text-center text-[11px] leading-5 text-white/60">
        {cmsValue(content, "admin.login.footer", "© 2026 SMA Widya Darma · Akses khusus pengelola resmi")}
      </footer>
    </div>
  );
}
