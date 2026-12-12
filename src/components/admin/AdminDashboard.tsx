"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import AdminLayout from "./AdminLayout";
import AdminGalleryModal from "./AdminGalleryModal";
import AdminGalleryDetailModal from "./AdminGalleryDetailModal";
import AdminTeacherModal from "./AdminTeacherModal";
import AdminTeacherTable from "./AdminTeacherTable";
import AdminOverview from "./AdminOverview";
import AdminGallerySection, {
  galleryCategoryForTab,
  galleryTabForCategory,
  type GalleryTab,
} from "./AdminGallerySection";
import SaveFeedback from "./SaveFeedback";
import type { SaveStage } from "@/lib/gallery-api";
import AdminSiteContent, { type ContentArea } from "./AdminSiteContent";
import AdminKnowledgeBase from "./AdminKnowledgeBase";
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

const contentAreas: Partial<Record<AdminSection, readonly ContentArea[]>> = {
  beranda: ["home"],
  profil: ["profile", "additional"],
  guru: ["teachers"],
  spmb: ["spmb"],
  galeri: ["publications"],
  "tanya-ai": ["chat"],
  kontak: ["shared"],
};

export default function AdminDashboard({ schoolName, schoolLogo }: { schoolName: string; schoolLogo: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const section = adminNavigation.find((item) => item.id === searchParams.get("menu"))?.id ?? "dashboard";
  const showPageEditor = searchParams.get("tampilan") === "halaman";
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
    if (next !== section) {
      updateAdminLocation({
        menu: next === "dashboard" ? null : next,
        tampilan: null,
        area: null,
        bagian: null,
        kartu: null,
      });
    }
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
        : saved.status === "Draf"
          ? "Draf publikasi berhasil disimpan."
          : "Publikasi galeri baru berhasil dipublikasikan.",
    );
  };

  const { teachers, isLoading: isTeachersLoading, error: teachersError, saveTeacher, removeTeacher } =
    useAdminTeachers();
  const teacherChoices = teachers.map((teacher) => ({ value: teacher.id, label: teacher.name }));
  const publishedActivities = galleryActivities.filter((activity) => activity.status === "Terbit");
  const galleryPhotoChoices = publishedActivities.flatMap((activity) => activity.photos
    .filter((photo) => /^\d+$/.test(photo.id))
    .map((photo) => ({ value: photo.id, label: `${activity.title} — ${photo.caption || `Foto ${photo.order}`}` })));
  const contentChoices = {
    "home.staff.featured": teacherChoices,
    "profile.staff.featured": teacherChoices,
    "home.publications.featured": publishedActivities.map((activity) => ({ value: activity.slug, label: activity.title })),
    "publikasi.collage.photoIds": galleryPhotoChoices,
  };
  const { stats: dashboardStats } = useAdminDashboardStats();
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

  const handleSaveTeacher = async (teacher: Teacher, imageFile?: File) => {
    const savedTeacher = await saveTeacher(teacher, imageFile);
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

  const areas = contentAreas[section];
  const hasDataView = section === "guru" || section === "galeri";

  return (
    <AdminLayout
      schoolName={schoolName}
      schoolLogo={schoolLogo}
      section={section}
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
      {hasDataView && (
        <div role="group" aria-label="Tampilan pengelolaan" className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={!showPageEditor}
            onClick={() => updateAdminLocation({ tampilan: null })}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
          >
            {section === "guru" ? "Data Guru" : "Artikel & Foto"}
          </button>
          <button
            type="button"
            aria-pressed={showPageEditor}
            onClick={() => updateAdminLocation({ tampilan: "halaman" })}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white"
          >
            Tampilan Halaman
          </button>
        </div>
      )}
      {section === "dashboard" ? (
        <AdminOverview
          teachers={teachers}
          galleryActivities={galleryActivities}
          dashboardStats={dashboardStats}
          onNavigate={navigate}
        />
      ) : section === "galeri" && !showPageEditor ? (
        <>
          {galleryLoading && (
            <SaveFeedback
              stage="preparing"
              message="Memuat publikasi dari backend…"
            />
          )}
          {galleryError && (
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
          />
        </>
      ) : section === "guru" && !showPageEditor ? (
        <AdminTeacherTable
          teachers={teachers}
          isLoading={isTeachersLoading}
          error={teachersError}
          onOpenAdd={handleOpenAddTeacher}
          onEdit={handleOpenEditTeacher}
          onDelete={handleDeleteTeacher}
          onViewDetail={(t) => setViewingTeacher(t)}
        />
      ) : section === "kelas" ? (
        <section className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-xs">
          <h2 className="text-lg font-bold text-slate-900">Kelas</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Menu pengelolaan kelas akan tersedia di sini.</p>
        </section>
      ) : null}
      {areas && (
        <div hidden={hasDataView && !showPageEditor}>
          <AdminSiteContent
            areaIds={areas}
            choices={contentChoices}
            canImportAdmission={section === "spmb"}
            knowledgeBase={section === "tanya-ai" ? <AdminKnowledgeBase /> : undefined}
          />
        </div>
      )}

      {/* Admin Gallery Modal */}
      <AdminGalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
        onSave={handleSaveGallery}
        onDelete={handleDeleteGallery}
        initialData={editingGalleryActivity}
        initialCategory={galleryCategoryForTab(galleryTab)}
      />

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
      <AdminTeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
        onSave={handleSaveTeacher}
        initialData={editingTeacher}
      />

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
