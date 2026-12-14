"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AdminLayout from "./AdminLayout";
import AdminGalleryModal from "./AdminGalleryModal";
import AdminGalleryDetailModal from "./AdminGalleryDetailModal";
import AdminTeacherModal from "./AdminTeacherModal";
import AdminTeacherTable from "./AdminTeacherTable";
import AdminOverview from "./AdminOverview";
import AdminKnowledgeBase from "./AdminKnowledgeBase";
import AdminChatHistory from "./AdminChatHistory";
import AdminAnnouncement from "./AdminAnnouncement";
import AdminGallerySection, {
  galleryCategoryForTab,
  galleryTabForCategory,
  type GalleryTab,
} from "./AdminGallerySection";
import SaveFeedback from "./SaveFeedback";
import type { SaveStage } from "@/lib/gallery-api";
import AdminSpmbSection from "./AdminSpmbSection";
import TeacherDetailModal from "@/components/shared/TeacherDetailModal";
import { GalleryActivity } from "@/types/gallery";
import { Teacher } from "@/types/teacher";
import { adminNavigation, type AdminSection } from "@/lib/admin-preview";
import { updateAdminLocation } from "@/lib/admin-location";
import { useAdminGallery } from "@/hooks/admin/useAdminGallery";
import { useAdminNotice } from "@/hooks/admin/useAdminNotice";
import { useAdminTeachers } from "@/hooks/admin/useAdminTeachers";
import { useAdminDashboardStats } from "@/hooks/admin/useAdminDashboardStats";
import { validateAdminSession } from "@/lib/admin-auth";

type AdminDashboardProps = {
  teacherCodeLabel: string;
  teacherFallbackPhoto: string;
};

export default function AdminDashboard({ teacherCodeLabel, teacherFallbackPhoto }: AdminDashboardProps) {
  const router = useRouter();
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const params = useSearchParams();
  const section = adminNavigation.find(({ id }) => id === params.get("section"))?.id ?? "dashboard";
  const [showChatHistory, setShowChatHistory] = useState(false);
  const { notice, setNotice, clearNotice } = useAdminNotice();

  const {
    activities: galleryActivities,
    saveActivity,
    removeActivity,
    loading: galleryLoading,
    error: galleryError,
    reload: reloadGallery,
  } = useAdminGallery();
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [galleryTab, setGalleryTab] = useState<GalleryTab>("semua");
  const [editingGalleryActivity, setEditingGalleryActivity] =
    useState<GalleryActivity | null>(null);
  const [viewingGalleryActivity, setViewingGalleryActivity] =
    useState<GalleryActivity | null>(null);

  const mobileDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let isActive = true;

    async function checkSession() {
      const isValid = await validateAdminSession();
      if (!isActive) return;
      if (!isValid) {
        router.replace("/admin/login");
        return;
      }
      setIsSessionChecked(true);
    }

    void checkSession();
    return () => {
      isActive = false;
    };
  }, [router]);

  function navigate(next: AdminSection) {
    setIsGalleryModalOpen(false);
    setEditingGalleryActivity(null);
    setIsTeacherModalOpen(false);
    setEditingTeacher(null);
    updateAdminLocation({ section: next === "dashboard" ? null : next });
    setNotice("");
    mobileDialogRef.current?.close();
  }

  // Gallery CRUD Operations
  const handleOpenAddGallery = () => {
    setEditingGalleryActivity(null);
    setIsGalleryModalOpen(true);
  };

  const handleOpenEditGallery = (act: GalleryActivity) => {
    setEditingGalleryActivity(act);
    setIsGalleryModalOpen(true);
  };

  const handleDeleteGallery = async (id: string) => {
    await removeActivity(id);
    setNotice("Publikasi galeri berhasil dihapus.");
  };

  const handleSaveGallery = async (
    savedActivity: GalleryActivity,
    onStage: (stage: SaveStage) => void,
  ) => {
    const saved = await saveActivity(savedActivity, onStage);
    setGalleryTab(galleryTabForCategory(saved.category));
    setNotice(
      editingGalleryActivity
        ? "Publikasi galeri berhasil diperbarui."
        : saved.status === "Terbit" ? "Publikasi galeri baru berhasil dipublikasikan." : "Publikasi galeri berhasil disimpan.",
    );
  };

  const { teachers, isLoading: isTeachersLoading, error: teachersError, saveTeacher, removeTeacher } =
    useAdminTeachers();
  const { stats: dashboardStats, refreshStats } = useAdminDashboardStats();
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [viewingTeacher, setViewingTeacher] = useState<Teacher | null>(null);
  const [teacherPendingDeletion, setTeacherPendingDeletion] =
    useState<Teacher | null>(null);

  // Teacher CRUD Operations
  const handleOpenAddTeacher = () => {
    setEditingTeacher(null);
    setIsTeacherModalOpen(true);
  };

  const handleOpenEditTeacher = (t: Teacher) => {
    setEditingTeacher(t);
    setIsTeacherModalOpen(true);
  };

  const handleDeleteTeacher = (id: string) => {
    const target = teachers.find((t) => t.id === id);
    if (target) setTeacherPendingDeletion(target);
  };

  const confirmDeleteTeacher = async () => {
    if (!teacherPendingDeletion) return;
    try {
      await removeTeacher(teacherPendingDeletion.id);
      if (editingTeacher?.id === teacherPendingDeletion.id) {
        setEditingTeacher(null);
        setIsTeacherModalOpen(false);
      }
      setNotice(`Data guru "${teacherPendingDeletion.name}" berhasil dihapus.`);
      setTeacherPendingDeletion(null);
    } catch (reason) {
      setNotice(
        reason instanceof Error
          ? reason.message
          : "Data guru gagal dihapus.",
      );
    }
  };

  const handleSaveTeacher = async (teacher: Teacher, imagePath?: string) => {
    const savedTeacher = await saveTeacher(teacher, imagePath);
    setNotice(
      editingTeacher
        ? `Data guru "${savedTeacher.name}" berhasil diperbarui.`
        : `Guru baru "${savedTeacher.name}" berhasil ditambahkan.`,
    );
  };

  if (!isSessionChecked) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50 px-5 text-sm font-medium text-slate-500">
        Memeriksa sesi admin…
      </div>
    );
  }

  const galleryEditor = isGalleryModalOpen && (
    <AdminGalleryModal
      key={editingGalleryActivity?.id ?? "new"}
      onClose={() => { setIsGalleryModalOpen(false); setEditingGalleryActivity(null); }}
      onSave={handleSaveGallery}
      onDelete={handleDeleteGallery}
      initialData={editingGalleryActivity}
      initialCategory={galleryCategoryForTab(galleryTab)}
      authors={teachers}
      authorsLoading={isTeachersLoading}
      authorsError={Boolean(teachersError)}
      inline={Boolean(editingGalleryActivity)}
    />
  );
  const teacherEditor = isTeacherModalOpen && (
    <AdminTeacherModal
      key={editingTeacher?.id ?? "new"}
      onClose={() => { setIsTeacherModalOpen(false); setEditingTeacher(null); }}
      onSave={handleSaveTeacher}
      initialData={editingTeacher}
      codeLabel={teacherCodeLabel}
      fallbackPhoto={teacherFallbackPhoto}
      inline={Boolean(editingTeacher)}
    />
  );

  return (
    <AdminLayout
      section={section}
      focusEditor={section === "galeri" && Boolean(editingGalleryActivity)}
      galleryCount={galleryActivities.length}
      teachersCount={teachers.length}
      notice={notice}
      mobileDialogRef={mobileDialogRef}
      onNavigate={navigate}
      onOpenMobileMenu={() => {
        mobileDialogRef.current?.showModal();
      }}
      onCloseMobileMenu={() => {
        mobileDialogRef.current?.close();
      }}
      onClearNotice={clearNotice}
    >
      {section === "dashboard" ? (
        <AdminOverview
          teachers={teachers}
          galleryActivities={galleryActivities}
          dashboardStats={dashboardStats}
          onNavigate={navigate}
        />
      ) : section === "galeri" ? (
        <>
          {galleryLoading && !editingGalleryActivity && (
            <SaveFeedback
              stage="preparing"
              message="Memuat publikasi dari backend…"
            />
          )}
          {galleryError && !editingGalleryActivity && (
            <div className="mb-4">
              <SaveFeedback stage="error" error={galleryError} />
              <button
                type="button"
                onClick={reloadGallery}
                className="mt-2 text-sm font-semibold text-primary"
              >
                Muat ulang publikasi
              </button>
            </div>
          )}
          <AdminGallerySection
            activities={galleryActivities}
            onAdd={handleOpenAddGallery}
            onEdit={handleOpenEditGallery}
            onView={setViewingGalleryActivity}
            activeTab={galleryTab}
            onTabChange={setGalleryTab}
            editingActivity={editingGalleryActivity}
            editor={editingGalleryActivity ? galleryEditor : null}
          />
        </>
      ) : section === "guru" ? (
        <AdminTeacherTable
          teachers={teachers}
          isLoading={isTeachersLoading}
          error={teachersError}
          onOpenAdd={handleOpenAddTeacher}
          onEdit={handleOpenEditTeacher}
          onDelete={handleDeleteTeacher}
          onViewDetail={(t) => setViewingTeacher(t)}
          editingTeacher={editingTeacher}
          editor={editingTeacher ? teacherEditor : null}
        />
      ) : section === "spmb" ? (
        <AdminSpmbSection onNotify={(message) => { setNotice(message); void refreshStats(); }} />
      ) : section === "basis-pengetahuan" ? (
        <div className="space-y-4">
          <div role="group" aria-label="Pengelolaan Tanya AI" className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={!showChatHistory} onClick={() => setShowChatHistory(false)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-white">
              Basis Pengetahuan
            </button>
            <button type="button" aria-pressed={showChatHistory} onClick={() => setShowChatHistory(true)}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold aria-pressed:bg-primary aria-pressed:text-white">
              Riwayat Tanya AI
            </button>
          </div>
          {showChatHistory ? <AdminChatHistory /> : <AdminKnowledgeBase />}
        </div>
      ) : section === "pengumuman" ? (
        <AdminAnnouncement />
      ) : null}

      {/* Admin Gallery Modal */}
      {section === "galeri" && !editingGalleryActivity && galleryEditor}

      {/* Admin Gallery Detail Modal */}
      <AdminGalleryDetailModal
        activity={viewingGalleryActivity}
        onClose={() => setViewingGalleryActivity(null)}
        onEdit={(act) => {
          setViewingGalleryActivity(null);
          handleOpenEditGallery(act);
        }}
      />

      {/* Admin Teacher Modal (Add / Edit) */}
      {section === "guru" && !editingTeacher && teacherEditor}

      {/* Teacher Detail Modal (Profil Lengkap) */}
      <TeacherDetailModal
        teacher={viewingTeacher}
        onClose={() => setViewingTeacher(null)}
        isAdmin={true}
        onEdit={(t) => {
          setViewingTeacher(null);
          handleOpenEditTeacher(t);
        }}
      />

      {teacherPendingDeletion && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Tutup konfirmasi hapus guru"
            onClick={() => setTeacherPendingDeletion(null)}
            className="absolute inset-0 cursor-default"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-teacher-title"
            className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 text-slate-800 shadow-2xl"
          >
            <h2 id="delete-teacher-title" className="text-base font-bold">
              Hapus data guru?
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Anda yakin ingin menghapus data guru &ldquo;
              {teacherPendingDeletion.name}&rdquo;?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTeacherPendingDeletion(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteTeacher}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
