"use client";

import AdminSectionTitle from "./AdminSectionTitle";

import { useMemo, useState, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { GalleryActivity } from "@/types/gallery";
import CollageEditor from "./CollageEditor";
import { journalCategoryLabel, normalizeGalleryCategory } from "@/lib/gallery-categories";
import { cn } from "@/lib/utils";
import InlineEditorPanel from "./InlineEditorPanel";

export type GalleryTab =
  "semua" | "jurnal-karya" | "prestasi" | "galeri-kegiatan";

export const galleryTabs: {
  id: GalleryTab;
  label: string;
  category: string;
}[] = [
  { id: "semua", label: "Semua", category: "Galeri Kegiatan" },
  { id: "jurnal-karya", label: journalCategoryLabel, category: "Jurnal Karya" },
  { id: "prestasi", label: "Prestasi", category: "Prestasi" },
  {
    id: "galeri-kegiatan",
    label: "Galeri Kegiatan",
    category: "Galeri Kegiatan",
  },
];

export function galleryTabForCategory(category: string): GalleryTab {
  const normalized = normalizeGalleryCategory(category);
  return galleryTabs.find(
    (tab) => tab.id !== "semua" && tab.category === normalized,
  )!.id;
}

export function galleryCategoryForTab(tab: GalleryTab) {
  return (
    galleryTabs.find((item) => item.id === tab)?.category ?? "Galeri Kegiatan"
  );
}

function previewContent(content: string, maxWords = 100) {
  const words = content.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return content;

  return `${words.slice(0, maxWords).join(" ")}…`;
}

interface AdminGallerySectionProps {
  activities: GalleryActivity[];
  onAdd: () => void;
  onEdit: (activity: GalleryActivity) => void;
  onView: (activity: GalleryActivity) => void;
  activeTab: GalleryTab;
  onTabChange: (tab: GalleryTab) => void;
  editingActivity?: GalleryActivity | null;
  editor?: ReactNode;
}

const ITEMS_PER_PAGE = 15;

export default function AdminGallerySection({
  activities,
  onAdd,
  onEdit,
  onView,
  activeTab,
  onTabChange,
  editingActivity,
  editor,
}: AdminGallerySectionProps) {
  const reduced = useReducedMotion();
  const [page, setPage] = useState(1);
  const editorOpen = Boolean(editor);
  const visibleActivities = useMemo(
    () =>
      activities.filter(
        (activity) =>
          activeTab === "semua" ||
          galleryTabForCategory(activity.category) === activeTab,
      ),
    [activities, activeTab],
  );
  const totalPages = Math.max(1, Math.ceil(visibleActivities.length / ITEMS_PER_PAGE));
  const activePage = Math.min(page, totalPages);
  const paginatedActivities = useMemo(() => {
    const startIndex = (activePage - 1) * ITEMS_PER_PAGE;
    return visibleActivities.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [visibleActivities, activePage]);
  const displayedActivities = editingActivity
    ? [activities.find(({ id }) => id === editingActivity.id) ?? editingActivity]
    : editorOpen ? [] : paginatedActivities;
  const emptyState = {
    semua: {
      title: "Belum ada publikasi",
      description: "Tambahkan publikasi pertama untuk ditampilkan di galeri.",
      action: "Tambah Publikasi",
    },
    "jurnal-karya": {
      title: "Belum ada jurnal karya",
      description: "Tambahkan jurnal karya pertama untuk ditampilkan.",
      action: `Tambah ${journalCategoryLabel}`,
    },
    prestasi: {
      title: "Belum ada prestasi",
      description: "Tambahkan prestasi pertama untuk ditampilkan.",
      action: "Tambah Prestasi",
    },
    "galeri-kegiatan": {
      title: "Belum ada galeri kegiatan",
      description: "Tambahkan kegiatan pertama untuk ditampilkan di galeri.",
      action: "Tambah Kegiatan",
    },
  }[activeTab];

  return (
    <section className={cn("mx-auto w-full max-w-6xl", editorOpen ? "flex min-h-0 flex-1 flex-col gap-3 sm:gap-5" : "space-y-8 pb-8")}>
      {!editorOpen && (
        <>
          <AdminSectionTitle>Galeri Kegiatan</AdminSectionTitle>
          <CollageEditor />
        </>
      )}

      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter kategori galeri kegiatan"
          className="grid flex-1 grid-cols-2 gap-1 rounded-2xl bg-gradient-to-r from-[#07528c] via-[#0b639f] to-[#07528c] p-1.5 text-center shadow-sm sm:grid-cols-4"
        >
          {galleryTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={activeTab === tab.id}
              disabled={editorOpen}
              onClick={() => {
                setPage(1);
                onTabChange(tab.id);
              }}
              className={cn(
                "min-h-11 min-w-0 rounded-xl px-1 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white sm:px-3 sm:text-sm",
                activeTab === tab.id
                  ? "bg-white text-[#07528c] shadow-sm"
                  : "text-white enabled:hover:bg-white/15",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!editorOpen && (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            {totalPages > 1 && (
              <nav
                aria-label="Halaman galeri kegiatan"
                className="flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-2 py-1.5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setPage(Math.max(1, activePage - 1))}
                  disabled={activePage === 1}
                  aria-label="Halaman sebelumnya"
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Sebelumnya
                </button>
                <span className="min-w-12 text-center text-xs font-semibold text-slate-600">
                  {activePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(Math.min(totalPages, activePage + 1))}
                  disabled={activePage >= totalPages}
                  aria-label="Halaman selanjutnya"
                  className="min-h-9 rounded-xl px-2.5 text-xs font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Selanjutnya
                </button>
              </nav>
            )}
            <button
              type="button"
              onClick={onAdd}
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-primary-dark active:scale-[0.99] sm:text-sm"
            >
              <span aria-hidden="true" className="text-base font-bold leading-none">+</span>
              <span>Tambah Kegiatan</span>
            </button>
          </div>
        )}
      </div>

      <div className={editorOpen ? "min-h-0 flex-1" : undefined}>
        {displayedActivities.length === 0 && !editorOpen ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <h4 className="font-semibold text-slate-900">
              {emptyState.title}
            </h4>
            <p className="mt-2 text-sm text-slate-500">
              {emptyState.description}
            </p>
            <button
              type="button"
              onClick={onAdd}
              className="mt-5 rounded-full border border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-blue-50"
            >
              {emptyState.action}
            </button>
          </div>
        ) : (
          <div className={cn("relative grid items-start", editingActivity
            ? "h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:grid-rows-[minmax(0,1fr)] lg:gap-5"
            : editorOpen ? "h-full min-h-0 grid-rows-[minmax(0,1fr)]"
              : "gap-5 sm:grid-cols-2 xl:grid-cols-3")}>
            <AnimatePresence initial={false} mode="popLayout">
              {displayedActivities.map((activity) => {
                const cover =
                  activity.photos.find(
                    (photo) => photo.id === activity.coverPhotoId,
                  ) || activity.photos[0];
                const crop = activity.cropConfig || { zoom: 1, x: 0, y: 0 };
                return (
                  <motion.article
                    key={activity.id}
                    layout={reduced ? false : "position"}
                    initial={reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, scale: reduced ? 1 : 0.96 }}
                    transition={{ duration: reduced ? 0 : 0.18 }}
                    className={cn(
                      "group flex flex-col rounded-3xl border border-slate-100 bg-white p-3 shadow-sm",
                      !editingActivity && "transition-shadow hover:border-blue-200 hover:shadow-lg",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onEdit(activity)}
                      disabled={Boolean(editingActivity)}
                      aria-label={`Edit ${activity.title}`}
                      className={cn(
                        "flex flex-1 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary",
                        editingActivity ? "items-center gap-3 lg:flex-col lg:items-stretch lg:gap-0" : "flex-col",
                      )}
                    >
                      <span className={cn("relative block aspect-[16/10] overflow-hidden rounded-2xl bg-blue-50",
                        editingActivity ? "w-20 shrink-0 lg:w-full lg:max-h-[28dvh]" : "w-full")}>
                        <Image
                          src={cover?.url || "/images/32.webp"}
                          alt={activity.title}
                          fill
                          unoptimized
                          sizes="(min-width: 1280px) 28vw, (min-width: 640px) 45vw, 90vw"
                          className="object-cover"
                          style={{
                            transform: `scale(${crop.zoom}) translate(${crop.x}%, ${crop.y}%)`,
                          }}
                        />
                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-700">
                          {activity.status}
                        </span>
                        <span className="absolute inset-0 flex items-center justify-center bg-slate-950/20 opacity-0 transition group-hover:opacity-100 group-focus-within:opacity-100">
                          <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-primary">
                            Edit publikasi
                          </span>
                        </span>
                      </span>
                      <span className={editingActivity ? "min-w-0 lg:p-4" : "block p-4"}>
                        <span className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                          <span className="font-semibold text-primary">
                            {normalizeGalleryCategory(activity.category)}
                          </span>
                          <span>{activity.date}</span>
                        </span>
                        <span className={cn("block font-semibold leading-snug text-slate-900 group-hover:text-primary",
                          editingActivity ? "mt-1 line-clamp-2 text-sm lg:mt-3 lg:text-lg" : "mt-3 text-lg")}>
                          {activity.title}
                        </span>
                        <span className={cn("mt-2 h-[4.5rem] overflow-hidden text-sm leading-6 text-slate-500",
                          editingActivity ? "hidden lg:line-clamp-3" : "line-clamp-3")}>
                          {previewContent(
                            activity.content ||
                              "Tambahkan cerita dan dokumentasi kegiatan sekolah.",
                          )}
                        </span>
                      </span>
                    </button>
                    <div className={cn("mx-4 items-center justify-between gap-3 border-t border-slate-100 py-3 text-xs text-slate-500",
                      editingActivity ? "hidden lg:flex" : "flex")}>
                      <span>{activity.photos.length} foto</span>
                      {!editingActivity && <button
                        type="button"
                        onClick={() => onView(activity)}
                        className="rounded px-1 py-1 text-sm font-medium text-primary hover:underline"
                      >
                        Lihat detail
                      </button>}
                    </div>
                  </motion.article>
                );
              })}
              {!editorOpen && <motion.button
                key="add-gallery"
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.18 }}
                type="button"
                onClick={onAdd}
                className="group flex min-h-[340px] flex-col items-center justify-center rounded-3xl border-2 border-dashed border-blue-200 bg-white p-5 text-center transition hover:border-primary hover:bg-blue-50/45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-3xl font-light leading-none text-primary transition group-hover:scale-110 group-hover:bg-primary group-hover:text-white">
                  +
                </span>
                <span className="mt-4 text-base font-semibold text-slate-800">
                  Tambah Kegiatan
                </span>
                <span className="mt-1 text-sm text-slate-500">
                  Buat publikasi dan unggah foto baru
                </span>
              </motion.button>}
            </AnimatePresence>
            {editor && <InlineEditorPanel className="h-full min-h-0 min-w-0">{editor}</InlineEditorPanel>}
          </div>
        )}
      </div>
    </section>
  );
}
