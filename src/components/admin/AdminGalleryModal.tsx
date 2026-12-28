"use client";

import React, { useId, useState, useRef } from "react";
import Image from "next/image";
import SaveFeedback from "./SaveFeedback";
import AdminPhotoField, { usePhotoUnloadWarning } from "./AdminPhotoField";
import { mediaUrl } from "@/lib/gallery-api";
import { MAX_SOURCE_PHOTO_BYTES, MAX_SOURCE_PHOTO_MB, PHOTO_ACCEPT } from "@/lib/image-crop";
import { saveStageLabels, type SaveStage } from "@/lib/gallery-api";
import { GalleryActivity, GalleryPhoto, CropConfig } from "@/types/gallery";
import type { Teacher } from "@/types/teacher";
import RoundedSelect from "@/components/ui/rounded-select";
import SearchableSelect from "@/components/ui/searchable-select";
import {
  galleryCategories,
  journalCategoryLabel,
  normalizeGalleryCategory,
} from "@/lib/gallery-categories";

interface AdminGalleryModalProps {
  onClose: () => void;
  onSave: (
    activity: GalleryActivity,
    onStage: (stage: SaveStage) => void,
  ) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  initialData?: GalleryActivity | null;
  initialCategory?: string;
  authors: Pick<Teacher, "name">[];
  authorsLoading: boolean;
  authorsError: boolean;
}

const INDONESIAN_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function toDateInputValue(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;

  const match = value.match(/^(\d{1,2})\s+([^\s]+)\s+(\d{4})$/);
  if (!match) return "";

  const month = INDONESIAN_MONTHS.findIndex(
    (item) => item.toLowerCase() === match[2].toLowerCase(),
  );
  if (month < 0) return "";

  return `${match[3]}-${String(month + 1).padStart(2, "0")}-${match[1].padStart(2, "0")}`;
}

function formatEventDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;

  return `${match[3]} ${INDONESIAN_MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

function toLocalDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return new Date();

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function toDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AdminGalleryModal({
  onClose,
  onSave,
  onDelete,
  initialData,
  initialCategory = "Galeri Kegiatan",
  authors,
  authorsLoading,
  authorsError,
}: AdminGalleryModalProps) {
  const formId = useId();
  const [saveStage, setSaveStage] = useState<SaveStage>("idle");
  const [saveError, setSaveError] = useState("");
  const [photoBusy, setPhotoBusy] = useState(false);
  const [pendingCrop, setPendingCrop] = useState(false);
  usePhotoUnloadWarning(photoBusy);
  const busy = photoBusy || ["preparing", "uploading", "compressing", "saving"].includes(saveStage);
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [date, setDate] = useState(() => initialData ? toDateInputValue(initialData.date) : toDateValue(new Date()));
  const [authorName, setAuthorName] = useState(initialData?.authorName ?? "");
  const authorOptions = [...new Set(authors.map(({ name }) => name.trim()).filter(Boolean))]
    .sort((first, second) => first.localeCompare(second, "id"));
  const savedAuthor = initialData?.authorName;
  const showSavedAuthor = savedAuthor && !authorOptions.includes(savedAuthor);
  const [category, setCategory] = useState(initialData?.category ?? initialCategory);
  const selectedCategory = normalizeGalleryCategory(category);
  const [content, setContent] = useState(initialData?.content ?? "");
  const [photos, setPhotos] = useState<GalleryPhoto[]>(() =>
    [...(initialData?.photos ?? [])].sort((first, second) => first.order - second.order));
  const coverPhotoId = photos[0]?.id ?? "";
  const [cropPhotoId, setCropPhotoId] = useState("");
  const [photoCrops, setPhotoCrops] = useState<Record<string, CropConfig>>(() => Object.fromEntries(
    photos.map((photo) => [photo.id, photo.cropConfig ||
      (photo.id === initialData?.coverPhotoId ? initialData.cropConfig : undefined) || { zoom: 1, x: 0, y: 0 }]),
  ));
  const [status, setStatus] = useState<GalleryActivity["status"]>(initialData?.status ?? "Draf");
  const [publishTime, setPublishTime] = useState(() => {
    if (!initialData?.publishedAt) return "";
    const utc = Date.parse(initialData.publishedAt);
    return Number.isFinite(utc) ? new Date(utc + 7 * 3600000).toISOString().slice(0, 16) : "";
  });
  const [original] = useState(() => ({
    title: title.trim(),
    date,
    authorName: authorName.trim(),
    category,
    content: content.trim(),
    status,
    publishTime,
    photos,
    photoCrops,
  }));
  const cropTargetId = photos.some((photo) => photo.id === cropPhotoId)
    ? cropPhotoId
    : coverPhotoId;
  const hasChanges = !initialData
    || title.trim() !== original.title
    || date !== original.date
    || authorName.trim() !== original.authorName
    || category !== original.category
    || content.trim() !== original.content
    || publishTime !== original.publishTime
    || status !== original.status
    || photos.length !== original.photos.length
    || photos.some((photo, index) => {
      const previous = original.photos[index];
      const crop = photoCrops[photo.id];
      const previousCrop = original.photoCrops[photo.id];
      return photo.id !== previous.id
        || photo.url !== previous.url
        || photo.storedUrl !== previous.storedUrl
        || (photo.caption ?? "") !== (previous.caption ?? "")
        || (crop?.zoom ?? 1) !== (previousCrop?.zoom ?? 1)
        || (crop?.x ?? 0) !== (previousCrop?.x ?? 0)
        || (crop?.y ?? 0) !== (previousCrop?.y ?? 0);
    });
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isActivityDeleteOpen, setIsActivityDeleteOpen] = useState(false);
  const [photoPendingDeletion, setPhotoPendingDeletion] = useState<
    string | null
  >(null);
  const [pendingDate, setPendingDate] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());

  // Errors & UI state
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const openDatePicker = () => {
    const selectedDate = date ? toLocalDate(date) : new Date();
    setPendingDate(date || toDateValue(selectedDate));
    setCalendarMonth(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
    setIsDatePickerOpen(true);
  };

  const calendarDays = (() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;

    return Array.from({ length: totalCells }, (_, index) => {
      const day = index - firstWeekday + 1;
      return day > 0 && day <= daysInMonth ? new Date(year, month, day) : null;
    });
  })();

  // Photo Management
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    if (
      files.some((file) => !PHOTO_ACCEPT.split(",").includes(file.type) || file.size > MAX_SOURCE_PHOTO_BYTES)
    ) {
      setErrors((current) => ({ ...current, photos: `Gunakan JPG, PNG, WebP, atau GIF. Maksimal ${MAX_SOURCE_PHOTO_MB} MB per foto.` }));
      return;
    }

    try {
      const nextPhotos = await Promise.all(
        files.map(
          (file, index) =>
            new Promise<GalleryPhoto>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                resolve({
                  id: crypto.randomUUID(),
                  url: String(reader.result),
                  caption: "",
                  order: photos.length + index + 1,
                });
              reader.onerror = () =>
                reject(new Error("Foto tidak dapat dibaca."));
              reader.readAsDataURL(file);
            }),
        ),
      );
      setPhotos((current) => [...current, ...nextPhotos]);
      setSaveStage("idle");
    } catch (error) {
      setSaveError((error as Error).message);
      setSaveStage("error");
    }
  };

  const handleDeletePhoto = (id: string) => {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
  };

  const handleMovePhoto = (index: number, targetIndex: number) => {
    setPhotos((current) => {
      if (targetIndex < 0 || targetIndex >= current.length || !current[index]) return current;
      const reordered = [...current];
      const [photo] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, photo);
      return reordered;
    });
  };

  const handleDeleteActivity = () => {
    if (!initialData || !onDelete) return;
    setIsActivityDeleteOpen(true);
  };

  const confirmDeleteActivity = async () => {
    if (!initialData || !onDelete || busy) return;
    setSaveError("");
    setSaveStage("saving");
    setIsActivityDeleteOpen(false);
    try {
      await onDelete(initialData.id);
      onClose();
    } catch (error) {
      setSaveError((error as Error).message);
      setSaveStage("error");
    }
  };

  // Form Validation & Save
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || pendingCrop || !hasChanges) return;
    const form = e.currentTarget;
    setSaveError("");
    const newErrors: { [key: string]: string } = {};

    if (!title.trim()) {
      newErrors.title = "Judul kegiatan wajib diisi!";
    }
    if (!authorName.trim()) {
      newErrors.authorName = "Penulis / Penanggung Jawab Artikel wajib diisi!";
    }
    if (status === "Terbit" && publishTime && (publishTime < "1970-01-01T07:01" || publishTime > "2038-01-19T10:14" || !Number.isFinite(Date.parse(publishTime + ":00+07:00")))) {
      newErrors.publishTime = "Pilih waktu terbit hingga 19 Januari 2038 pukul 10.14 WIB.";
    }
    if (!date.trim()) {
      newErrors.date = "Tanggal kegiatan wajib diisi!";
    }
    if (!content.trim()) {
      newErrors.content = "Deskripsi publikasi wajib diisi.";
      setSaveError(newErrors.content);
    }
    if (photos.length === 0) {
      newErrors.photos = "Minimal 1 foto kegiatan harus diunggah!";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setSaveError(Object.values(newErrors)[0]);
      form.scrollTop = 0;
      return;
    }

    const savedActivity: GalleryActivity = {
      backendId: initialData?.backendId,
      id: initialData?.id || `galeri-${Date.now()}`,
      title: title.trim(),
      slug: initialData?.slug ?? "",
      excerpt: initialData?.excerpt,
      date: formatEventDate(date.trim()),
      authorName: authorName.trim(), // REQUIRED authorName
      category,
      content: content.trim(),
      photos: photos.map((p, idx) => ({
        ...p,
        order: idx + 1,
        cropConfig: photoCrops[p.id],
      })),
      coverPhotoId,
      cropConfig: photoCrops[coverPhotoId] || { zoom: 1, x: 0, y: 0 },
      status,
      publishedAt: status !== "Terbit" || publishTime === original.publishTime
        ? undefined
        : publishTime ? new Date(publishTime + ":00+07:00").toISOString() : null,
      createdAt:
        initialData?.createdAt || new Date().toISOString().split("T")[0],
    };

    try {
      await onSave(savedActivity, setSaveStage);
      onClose();
    } catch (error) {
      setSaveError((error as Error).message);
      setSaveStage("error");
      form.scrollTop = 0;
    }
  };

  const activePhoto = photos.find((photo) => photo.id === cropTargetId) || photos[0];
  const actions = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <button type="button" disabled={busy} onClick={onClose}
        className="min-w-28 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
        Batal
      </button>
      {initialData && onDelete && (
        <button type="button" disabled={busy} onClick={handleDeleteActivity}
          className="min-w-28 rounded-xl border border-rose-200 bg-rose-50 px-5 py-2.5 text-center text-xs font-bold text-rose-600 transition hover:bg-rose-100">
          Hapus
        </button>
      )}
      <button type="submit" form={formId} disabled={busy || pendingCrop || !hasChanges}
        className="min-w-28 rounded-xl bg-primary px-6 py-2.5 text-center text-xs font-bold text-white shadow-md transition enabled:hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50">
        {saveStageLabels[saveStage]}
      </button>
    </div>
  );

  return (
    <div className="h-full min-h-0 min-w-0">
      <div className="relative flex h-full min-h-0 w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-[#07528c] via-[#0b639f] to-[#07528c] px-4 py-3.5 text-center sm:px-6 sm:py-4">
          <h2 className="text-base font-bold tracking-wide text-white sm:text-lg">
            {initialData ? "Edit Galeri Kegiatan" : "Tambah Kegiatan Baru"}
          </h2>
        </div>

        {/* Modal Form Body */}
        <form
          id={formId}
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain p-6"
        >
          <SaveFeedback stage={saveStage} error={saveError} />
          <fieldset disabled={busy} className="contents">
            <div className="@container mx-auto w-full max-w-2xl space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Judul Kegiatan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masukkan judul kegiatan"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-rose-500">{errors.title}</p>
                )}
              </div>

              <div className="grid items-start gap-4 @md:grid-cols-2">
                <div className="min-w-0">
                  <label htmlFor={`${formId}-date`} className="block text-xs font-semibold text-slate-700">
                    Tanggal Kegiatan <span className="text-rose-500">*</span>
                  </label>
                  <button
                    id={`${formId}-date`}
                    type="button"
                    onClick={isDatePickerOpen ? () => setIsDatePickerOpen(false) : openDatePicker}
                    aria-expanded={isDatePickerOpen}
                    className="mt-1 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-left text-sm text-slate-800 transition hover:border-primary/50 focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                  >
                    <span>{date ? formatEventDate(date) : "Pilih tanggal"}</span>
                    <span className="text-base leading-none text-slate-400">
                      ⌄
                    </span>
                  </button>
                  {isDatePickerOpen && (
                      <div
                        aria-labelledby="date-picker-title"
                        className="mt-2 w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                          <h3
                            id="date-picker-title"
                            className="text-lg font-bold text-slate-900"
                          >
                            Pilih Tanggal
                          </h3>
                          <button
                            type="button"
                            onClick={() => setIsDatePickerOpen(false)}
                            className="rounded-lg px-2 py-1 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                          >
                            Tutup
                          </button>
                        </div>

                        <div className="p-3">
                          <div className="mb-5 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() =>
                                setCalendarMonth(
                                  (current) =>
                                    new Date(
                                      current.getFullYear(),
                                      current.getMonth() - 1,
                                      1,
                                    ),
                                )
                              }
                              aria-label="Bulan sebelumnya"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-primary/40 hover:text-primary"
                            >
                              ←
                            </button>
                            <span className="text-sm font-bold text-slate-800">
                              {INDONESIAN_MONTHS[calendarMonth.getMonth()]}{" "}
                              {calendarMonth.getFullYear()}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setCalendarMonth(
                                  (current) =>
                                    new Date(
                                      current.getFullYear(),
                                      current.getMonth() + 1,
                                      1,
                                    ),
                                )
                              }
                              aria-label="Bulan berikutnya"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-primary/40 hover:text-primary"
                            >
                              →
                            </button>
                          </div>

                          <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
                            {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
                              (day) => (
                                <span
                                  key={day}
                                  className={day === "Min" ? "text-rose-500" : ""}
                                >
                                  {day}
                                </span>
                              ),
                            )}
                          </div>

                          <div className="mt-3 grid grid-cols-7 gap-y-1">
                            {calendarDays.map((calendarDate, index) => {
                              if (!calendarDate) return <span key={`empty-${index}`} />;

                              const value = toDateValue(calendarDate);
                              const isSelected = value === pendingDate;
                              const isToday = value === toDateValue(new Date());

                              return (
                                <button
                                  key={value}
                                  type="button"
                                  onClick={() => setPendingDate(value)}
                                  className={`mx-auto flex h-9 w-full max-w-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                                    isSelected
                                      ? "bg-primary text-white shadow-sm"
                                      : isToday
                                        ? "border border-primary/40 text-primary"
                                        : "text-slate-700 hover:bg-slate-100"
                                  }`}
                                >
                                  {calendarDate.getDate()}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-5 py-4">
                          <button
                            type="button"
                            onClick={() => setIsDatePickerOpen(false)}
                            className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDate(pendingDate);
                              setIsDatePickerOpen(false);
                            }}
                            className="rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-primary-dark"
                          >
                            Pilih Tanggal
                          </button>
                        </div>
                      </div>
                  )}
                  {errors.date && (
                    <p className="mt-1 text-xs text-rose-500">{errors.date}</p>
                  )}
                </div>

                <div className="min-w-0">
                  <label id={`${formId}-author-label`} htmlFor={`${formId}-author`} className="block text-xs font-semibold text-slate-700">
                    Nama Penulis <span className="text-rose-500">*</span>
                  </label>
                  <SearchableSelect
                    id={`${formId}-author`}
                    value={authorName}
                    onValueChange={setAuthorName}
                    disabled={busy || !authorOptions.length}
                    invalid={Boolean(errors.authorName)}
                    placeholder={authorsLoading ? "Memuat daftar penulis…" : authorsError ? "Daftar penulis gagal dimuat" : authorOptions.length ? "Cari nama penulis" : "Belum ada data penulis"}
                    options={[
                      ...(showSavedAuthor ? [{ value: savedAuthor, label: `${savedAuthor} (tersimpan)` }] : []),
                      ...authorOptions.map((name) => ({ value: name, label: name })),
                    ]}
                  />
                  {errors.authorName && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.authorName}
                    </p>
                  )}
                </div>
              </div>

              <fieldset>
                <legend className="text-xs font-semibold text-slate-700">
                  Kategori Kegiatan
                </legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {galleryCategories.map((option) => (
                    <label key={option}>
                      <input
                        type="radio"
                        name="category"
                        value={option}
                        checked={selectedCategory === option}
                        onChange={() => setCategory(option)}
                        className="peer sr-only"
                      />
                      <span className="inline-flex cursor-pointer rounded-full border border-blue-100 bg-white px-4 py-2 text-xs font-medium text-muted transition hover:border-primary hover:text-primary peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-60">
                        {option === "Jurnal Karya" ? journalCategoryLabel : option}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Caption Kegiatan
                </label>
                <textarea
                  rows={4}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Masukkan caption kegiatan"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-primary focus:outline-hidden focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label htmlFor={`${formId}-status`} className="block text-sm font-semibold">Status publikasi</label>
                <RoundedSelect
                  id={`${formId}-status`}
                  value={status}
                  onValueChange={(nextStatus) => setStatus(nextStatus as GalleryActivity["status"])}
                  disabled={busy}
                  className="mt-1"
                  options={[
                    { value: "Draf", label: "Draf" },
                    { value: "Dalam tinjauan", label: "Dalam tinjauan" },
                    { value: "Terbit", label: "Terbit" },
                  ]}
                />
              </div>

              {status === "Terbit" && (
                <label className="block text-sm font-semibold">
                  Waktu terbit (WIB)
                  <input type="datetime-local" min="1970-01-01T07:01" max="2038-01-19T10:14"
                    value={publishTime} onChange={(event) => setPublishTime(event.target.value)}
                    disabled={busy} className="mt-1 block w-full rounded-xl border border-slate-300 p-3" />
                  <span className="text-xs font-normal text-slate-600">Kosongkan untuk terbit langsung.</span>
                </label>
              )}

              <section className="border-t border-slate-200 pt-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Edit Foto</h3>
                    <p className="mt-1 text-xs text-slate-500">{photos.length} foto</p>
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-white shadow-xs transition hover:bg-primary-dark"
                  >
                    + Upload Foto
                  </button>
                </div>
                {errors.photos && (
                  <p className="mt-2 text-xs text-rose-500">{errors.photos}</p>
                )}

                {/* Photos Sequence List */}
                <div className="mt-1 space-y-2 max-h-60 overflow-y-auto pr-1">
                  {photos.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-slate-300 py-6 text-center text-xs text-slate-400">
                      Belum ada foto.
                    </div>
                  ) : (
                    photos.map((photo, index) => {
                      const isCover = photo.id === coverPhotoId;
                      return (
                        <div
                          key={photo.id}
                          className={`flex items-center justify-between rounded-xl border p-2.5 transition ${
                            isCover
                              ? "border-primary/50 bg-primary/5 shadow-xs"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
                              {index + 1}
                            </span>
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-slate-200 border border-slate-200">
                              <Image
                                src={photo.url}
                                alt={photo.caption || `Foto ${index + 1}`}
                                fill
                                unoptimized={photo.url.startsWith("data:")}
                                className="object-cover"
                              />
                            </div>
                            <div className="min-w-0 truncate">
                              <p className="truncate text-xs font-semibold text-slate-800">
                                {photo.caption || `Foto Kegiatan #${index + 1}`}
                              </p>
                              <div className="mt-0.5 flex items-center gap-2">
                                {isCover ? (
                                  <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">★ Sampul Utama</span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleMovePhoto(index, 0)}
                                    title="Pindahkan foto ke urutan pertama"
                                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-200"
                                  >
                                    Set Jadi Sampul
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setCropPhotoId(photo.id)}
                                  className="rounded-full bg-blue-50 px-2 py-1 text-xs font-semibold text-primary"
                                >
                                  {cropTargetId === photo.id
                                    ? "Sedang diatur"
                                    : "Atur foto"}
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <button
                              type="button"
                              disabled={index === 0}
                              onClick={() => handleMovePhoto(index, index - 1)}
                              title="Pindahkan ke Atas"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={index === photos.length - 1}
                              onClick={() => handleMovePhoto(index, index + 1)}
                              title="Pindahkan ke Bawah"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={() => setPhotoPendingDeletion(photo.id)}
                              title="Hapus Foto"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-600 hover:bg-rose-100 transition"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>

              {activePhoto && (
                <section className="rounded-xl border border-slate-200 p-3">
                  <p className="text-sm font-semibold">
                    Foto {photos.indexOf(activePhoto) + 1}
                  </p>
                  <label className="my-2 block text-sm font-medium">
                    Keterangan foto
                    <input value={activePhoto.caption ?? ""} maxLength={255}
                      onChange={(event) => {
                        const caption = event.target.value;
                        setPhotos((current) => current.map((photo) => photo.id === activePhoto.id ? { ...photo, caption } : photo));
                      }}
                      className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2" />
                  </label>
                  <AdminPhotoField
                    key={activePhoto.id}
                    src={activePhoto.url}
                    frame={[16, 10]}
                    folder="gallery"
                    onBusyChange={setPhotoBusy} onCropPendingChange={setPendingCrop}
                    onApply={(path) => {
                      setPhotos((current) =>
                        current.map((photo) =>
                          photo.id === activePhoto.id
                            ? { ...photo, url: mediaUrl(path), storedUrl: path }
                            : photo,
                        ),
                      );
                      setPhotoCrops((current) => {
                        const updated = { ...current };
                        delete updated[activePhoto.id];
                        return updated;
                      });
                    }}
                  />
                </section>
              )}
            </div>

          </fieldset>
        </form>
        <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 sm:px-6">
          {actions}
        </div>
      </div>

      {isActivityDeleteOpen && initialData && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Tutup konfirmasi hapus publikasi"
            onClick={() => setIsActivityDeleteOpen(false)}
            className="absolute inset-0 cursor-default"
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              Hapus publikasi?
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Anda yakin ingin menghapus &ldquo;{initialData.title}&rdquo;?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsActivityDeleteOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteActivity}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {photoPendingDeletion && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm">
          <button
            type="button"
            aria-label="Tutup konfirmasi hapus foto"
            onClick={() => setPhotoPendingDeletion(null)}
            className="absolute inset-0 cursor-default"
          />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Hapus foto?</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Anda yakin ingin menghapus foto ini dari publikasi?
            </p>
            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPhotoPendingDeletion(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeletePhoto(photoPendingDeletion);
                  setPhotoPendingDeletion(null);
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
