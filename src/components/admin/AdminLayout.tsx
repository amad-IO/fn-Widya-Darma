"use client";

import "./admin-mobile.css";
import type { ReactNode, RefObject } from "react";
import type { AdminSection } from "@/lib/admin-preview";
import { adminTheme } from "@/lib/admin-theme";
import SchoolLogo from "@/components/shared/SchoolLogo";
import AdminIcon from "./AdminIcon";
import AdminSidebar from "./AdminSidebar";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: ReactNode;
  section: AdminSection;
  galleryCount: number;
  teachersCount: number;
  notice: string;
  mobileDialogRef: RefObject<HTMLDialogElement | null>;
  onNavigate: (section: AdminSection) => void;
  onOpenMobileMenu: () => void;
  onCloseMobileMenu: () => void;
  onClearNotice: () => void;
  focusEditor?: boolean;
}

export default function AdminLayout({
  children,
  section,
  galleryCount,
  teachersCount,
  notice,
  mobileDialogRef,
  onNavigate,
  onOpenMobileMenu,
  onCloseMobileMenu,
  onClearNotice,
  focusEditor = false,
}: AdminLayoutProps) {
  const fixedSpmbLayout = section === "spmb";
  const fixedViewport = focusEditor || fixedSpmbLayout;
  const mobileMenu = (
    <button
      type="button"
      onClick={onOpenMobileMenu}
      className={cn(
        "flex shrink-0 size-11 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 lg:hidden",
        !focusEditor && "absolute left-0 top-1/2 -translate-y-1/2",
      )}
      aria-label="Buka navigasi"
    >
      <AdminIcon name="menu" className="h-4 w-4" />
    </button>
  );

  return (
    <div
      data-spmb-fixed-layout={fixedSpmbLayout ? "" : undefined}
      className={cn(
        adminTheme.classNames.shell, "admin-shell",
        focusEditor && "lg:h-dvh lg:overflow-hidden",
        fixedSpmbLayout && "lg:fixed lg:inset-0 lg:overflow-hidden",
      )}
    >
      <aside
        className={adminTheme.classNames.desktopSidebar}
        style={{ backgroundColor: adminTheme.colors.sidebar }}
      >
        <AdminSidebar
          section={section}
          galleryCount={galleryCount}
          teachersCount={teachersCount}
          onNavigate={onNavigate}
          onClose={onCloseMobileMenu}
        />
      </aside>

      <dialog
        ref={mobileDialogRef}
        aria-label="Navigasi dashboard"
        onClose={onCloseMobileMenu}
        className={adminTheme.classNames.mobileSidebar}
        style={{ backgroundColor: adminTheme.colors.sidebar }}
      >
        <AdminSidebar
          mobile
          section={section}
          galleryCount={galleryCount}
          teachersCount={teachersCount}
          onNavigate={onNavigate}
          onClose={onCloseMobileMenu}
        />
      </dialog>

      <div className={cn("flex min-w-0 flex-1 flex-col", fixedViewport && "lg:h-full min-h-0")}>
        <main className={cn(
          fixedViewport ? "flex min-h-0 min-w-0 flex-1 flex-col gap-3" : adminTheme.classNames.pageContent,
          focusEditor && "p-3 sm:p-5",
          fixedSpmbLayout && "p-4 pb-0 sm:gap-5 sm:p-7 sm:pb-0",
        )}>
          {focusEditor && mobileMenu}

          {notice && !focusEditor && (
            <div className="flex shrink-0 items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/90 p-3.5 text-xs font-semibold text-emerald-800 shadow-2xs animate-in fade-in">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-200 text-[10px] text-emerald-800">
                  ✓
                </span>
                <span>{notice}</span>
              </div>
              <button
                type="button"
                onClick={onClearNotice}
                className="rounded px-2 py-0.5 text-emerald-600 transition hover:bg-emerald-100 hover:text-emerald-900"
                aria-label="Tutup notifikasi"
              >
                ✕
              </button>
            </div>
          )}

          {!focusEditor && (
            <div className={cn(
              "flex shrink-0 flex-col items-center justify-center pb-1 pt-2 text-center",
              "relative max-lg:flex-row max-lg:gap-2 max-lg:px-10 max-lg:pt-0",
            )}>
              {mobileMenu}
              <SchoolLogo size={56} />
              <p className={cn(
                "mt-2 text-sm font-bold tracking-[0.18em] text-primary",
                "max-lg:mt-0 max-sm:text-xs",
              )}>
                SMA WIDYA DARMA
              </p>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
