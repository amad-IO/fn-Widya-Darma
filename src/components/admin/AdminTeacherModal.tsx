"use client";

import { useState, type FormEvent } from "react";
import StaffDirectoryCard from "@/components/shared/StaffDirectoryCard";
import RoundedSelect from "@/components/ui/rounded-select";
import type { Teacher, TeacherStatus } from "@/types/teacher";
import AdminIcon from "./AdminIcon";
import AdminPhotoField, { usePhotoUnloadWarning } from "./AdminPhotoField";
import { mediaUrl } from "@/lib/gallery-api";

interface AdminTeacherModalProps {
  inline?: boolean;
  onClose: () => void;
  onSave: (teacher: Teacher, imagePath?: string) => Promise<void> | void;
  initialData?: Teacher | null;
  codeLabel: string;
  fallbackPhoto: string;
}

const TEACHER_STATUSES: readonly TeacherStatus[] = ["Guru Tetap", "Guru Honorer", "Aktif", "Cuti"];
const DEFAULT_ROLE = "Guru Mata Pelajaran";

export default function AdminTeacherModal({
  inline = false,
  onClose,
  onSave,
  initialData,
  codeLabel,
  fallbackPhoto,
}: AdminTeacherModalProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [status, setStatus] = useState(initialData?.status ?? "Guru Tetap");
  const [code, setCode] = useState(initialData?.code ?? "");
  const [education, setEducation] = useState(initialData?.education?.[0] ?? "");
  const [bio, setBio] = useState(initialData?.bio ?? "");
  const [image, setImage] = useState(initialData?.image ?? "");
  const [imagePath, setImagePath] = useState<string>();
  const [photoBusy, setPhotoBusy] = useState(false);
  const [pendingCrop, setPendingCrop] = useState(false);
  usePhotoUnloadWarning(photoBusy);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; form?: string }>({});

  const role = initialData?.role || DEFAULT_ROLE;
  const originalStatus = initialData?.status;
  const otherEducation = initialData?.education?.slice(1) ?? [];
  const educationEntries = education.trim() ? [education.trim(), ...otherEducation] : otherEducation;
  const bioText = bio.trim();
  const wordCount = bioText ? bioText.split(/\s+/).length : 0;

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving || photoBusy || pendingCrop) return;
    const nextErrors: { name?: string } = {};
    if (!name.trim()) nextErrors.name = "Nama lengkap wajib diisi.";

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setIsSaving(true);
    setErrors({});
    try {
      await onSave(
        {
          ...initialData,
          id: initialData?.id || `guru-${Date.now()}`,
          name: name.trim(),
          subject: initialData?.subject ?? "",
          bio: bioText || undefined,
          education: educationEntries,
          code: code.trim() || undefined,
          image,
          role,
          category: initialData?.category || "Lainnya",
          email: initialData?.email || "",
          status,
          order: initialData?.order || Date.now(),
        },
        imagePath,
      );
      onClose();
    } catch (reason) {
      setErrors({
        form:
          reason instanceof Error
            ? reason.message
            : "Data guru gagal disimpan. Silakan coba lagi.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#31529a] focus:bg-white focus:ring-2 focus:ring-[#31529a]/15";

  return (
    <div className={inline ? "min-w-0" : "fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 backdrop-blur-xs sm:p-5"}>
      {!inline && <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />}

      <div className={inline ? "w-full overflow-hidden rounded-2xl border border-slate-200 bg-white" : "relative z-10 my-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"}>
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-6 py-4">
          <h2 className="text-base font-bold text-slate-900">
            {initialData ? "Edit Data Guru" : "Tambah Guru Baru"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
          >
            <AdminIcon name="close" className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSave}
          className={inline ? "space-y-5 p-6 sm:p-8" : "max-h-[82vh] space-y-5 overflow-y-auto p-6 sm:p-8"}
        >
          <div>
            <label htmlFor="teacher-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama lengkap & gelar <span className="text-rose-500">*</span>
            </label>
            <input
              id="teacher-name"
              type="text"
              required
              maxLength={255}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Misalnya Rina Wulandari, S.Pd., M.Pd."
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
            )}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="teacher-status" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Status guru
              </label>
              <RoundedSelect
                id="teacher-status"
                value={status}
                onValueChange={(nextStatus) => setStatus(nextStatus as TeacherStatus)}
                className={inputClass}
                options={[
                  ...(originalStatus && !TEACHER_STATUSES.includes(originalStatus) ? [{ value: originalStatus, label: originalStatus }] : []),
                  ...TEACHER_STATUSES.map((item) => ({ value: item, label: item })),
                ]}
              />
            </div>
            <div>
              <label htmlFor="teacher-code" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Kode guru <span className="font-normal text-slate-500">(opsional)</span>
              </label>
              <input
                id="teacher-code"
                type="text"
                maxLength={20}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="Misalnya RW"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="teacher-education" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Pendidikan
            </label>
            <input
              id="teacher-education"
              type="text"
              maxLength={255}
              value={education}
              onChange={(event) => setEducation(event.target.value)}
              placeholder="Misalnya S2 Pendidikan Matematika - Universitas Negeri Surabaya"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="teacher-bio" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Bio singkat
            </label>
            <textarea
              id="teacher-bio"
              rows={3}
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              aria-describedby="teacher-bio-hint"
              className={inputClass}
            />
            <p id="teacher-bio-hint" className="mt-1 text-xs text-slate-500">
              {wordCount} kata · Target 12–22 kata
            </p>
          </div>

          <div className="rounded-2xl border border-dashed border-blue-200 bg-blue-50/40 p-4">
            <label className="block text-xs font-semibold text-slate-700">
              Foto guru{" "}
              <span className="font-normal text-slate-400">(opsional)</span>
            </label>
            <AdminPhotoField
              src={image}
              frame={[20, 21]}
              folder="teachers"
              onBusyChange={setPhotoBusy} onCropPendingChange={setPendingCrop}
              disabled={isSaving}
              onApply={(path) => {
                setImagePath(path);
                setImage(mediaUrl(path));
              }}
            />
          </div>

          <div className="border-t border-slate-100 pt-5">
            <p className="mb-3 text-xs font-semibold text-slate-700">
              Pratinjau kartu Profil Guru
            </p>
            <div className="max-w-sm">
              <StaffDirectoryCard
                person={{
                  name: name.trim() || "Nama Guru",
                  role,
                  image: image || fallbackPhoto,
                  badge: status,
                  code: code.trim(),
                  alumni: educationEntries[0],
                  experience: bioText,
                }}
                codeLabel={codeLabel}
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            {errors.form && (
              <p className="mr-auto text-xs font-medium text-rose-600">
                {errors.form}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={isSaving}
              className="rounded-xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || photoBusy || pendingCrop}
              className="rounded-xl bg-[#31529a] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#26437f] disabled:cursor-wait disabled:opacity-70"
            >
              {isSaving
                ? "Menyimpan…"
                : initialData
                  ? "Simpan Perubahan"
                  : "Tambahkan Guru"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
