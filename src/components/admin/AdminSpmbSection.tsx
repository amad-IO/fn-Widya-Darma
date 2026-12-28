"use client";

import AdminSectionTitle from "./AdminSectionTitle";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Plus, Trash2, TriangleAlert } from "lucide-react";
import { SpmbInfo, SpmbStep, SpmbWave } from "@/types/spmb";
import { readLocalSpmbDraft, readSpmbInfo, spmbEntries, spmbHeadlineLayout, spmbHeadlinePhoto } from "@/lib/spmb-data";
import { adminApi } from "@/lib/admin-api";
import { cmsMediaUrl, type CmsContent } from "@/lib/site-content";
import SpmbHeadline from "@/components/shared/SpmbHeadline";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import AdminSectionLayout from "./AdminSectionLayout";
import InlineEditorPanel from "./InlineEditorPanel";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import RoundedSelect from "@/components/ui/rounded-select";
import AdminPhotoField, { usePhotoUnloadWarning } from "./AdminPhotoField";

interface AdminSpmbSectionProps {
  onNotify?: (message: string) => void;
}

const requirementSections = [
  { id: "requirements", title: "Persyaratan calon siswa", itemLabel: "Persyaratan" },
  { id: "documents", title: "Dokumen Pendaftaran", itemLabel: "Berkas" },
] as const;

const procedureSections = [...requirementSections, { id: "steps", title: "Alur pendaftaran" }] as const;

type SpmbList = (typeof requirementSections)[number]["id"];
type SpmbProcedure = (typeof procedureSections)[number]["id"];

type SpmbTab = "umum" | "gelombang" | "syarat-alur" | "brosur";

const tabs = [
  { id: "umum", label: "Informasi pokok" },
  { id: "gelombang", label: "Jadwal gelombang" },
  { id: "syarat-alur", label: "Syarat & alur" },
  { id: "brosur", label: "Brosur resmi" },
] as const;

const statusTone: Record<SpmbInfo["status"], string> = {
  Buka: "bg-emerald-500",
  "Segera Dibuka": "bg-amber-500",
  Ditutup: "bg-slate-400",
};

const mainFieldClass =
  "mt-2 block min-h-11 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-500 hover:border-slate-300 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/15";
const mainLabelClass = "block min-w-0 text-sm font-medium text-slate-700";
const addItemButtonClass =
  "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border border-blue-200 px-3 text-sm font-semibold text-primary transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#31529a] focus:ring-2 focus:ring-[#31529a]/10";

function saveSpmbContent(entries: CmsContent) {
  return adminApi<CmsContent>("/site-content", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ entries }),
  });
}

export default function AdminSpmbSection({ onNotify }: AdminSpmbSectionProps) {
  const [data, setData] = useState(() => readSpmbInfo({}));
  const [needsPeriod, setNeedsPeriod] = useState(false);
  const [baseline, setBaseline] = useState<SpmbInfo | null>(null);
  const [localDraft, setLocalDraft] = useState<SpmbInfo | null>(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [activeTab, setActiveTab] = useState<SpmbTab>("umum");
  const [activeProcedure, setActiveProcedure] = useState<SpmbProcedure>("requirements");
  const [previewBrochureOpen, setPreviewBrochureOpen] = useState(false);
  const reduced = useReducedMotion();
  const [editingWaveIndex, setEditingWaveIndex] = useState<number | null>(null);
  const [wavePendingDeletion, setWavePendingDeletion] = useState<string | null>(null);
  const [pendingListDeletion, setPendingListDeletion] =
    useState<{ list: SpmbList; index: number } | null>(null);
  const [stepPendingDeletion, setStepPendingDeletion] = useState<SpmbStep | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [pendingCrop, setPendingCrop] = useState(false);

  const busy = saving || photoBusy || uploadingDocument;
  usePhotoUnloadWarning(photoBusy || uploadingDocument);

  useEffect(() => {
    const controller = new AbortController();
    adminApi<CmsContent>("/site-content", { signal: controller.signal })
      .then((content) => {
        if (controller.signal.aborted) return;
        const info = readSpmbInfo(content);
        setData(info);
        setBaseline(info);
        setNeedsPeriod(!Object.hasOwn(content, "spmb.period.status"));
        setLocalDraft(readLocalSpmbDraft(info));
        setError("");
      })
      .catch((failure: Error) => {
        if (!controller.signal.aborted) setError(failure.message);
      });
    return () => controller.abort();
  }, [revision]);

  const savedEntries: CmsContent = baseline ? spmbEntries(baseline) : {};
  const entries = Object.fromEntries(Object.entries(spmbEntries(data)).filter(([key, value]) =>
    JSON.stringify(value) !== JSON.stringify(savedEntries[key])));
  const dirty = Object.keys(entries).length > 0;
  const invalidRequirement = data.requirements.some((item) => !item.trim() || /^(w{2,}|lorem ipsum.*)$/i.test(item.trim()));
  const missingStepTitle = data.steps.some((step) => !step.title.trim());
  const saveWarning = pendingCrop ? "Terapkan potongan foto sebelum menyimpan." :
    missingStepTitle ? "Isi judul setiap langkah sebelum menyimpan." :
      dirty ? "Ada perubahan yang belum disimpan." : "";

  async function handleSave() {
    if (!baseline || busy || !dirty || pendingCrop || missingStepTitle) return;
    setError("");
    if (!/^\d{4}\/\d{4}$/.test(data.academicYear.trim())) {
      setError("Isi tahun ajaran dengan format 2026/2027.");
      return;
    }
    if (invalidRequirement && Object.hasOwn(entries, "spmb.requirements.items")) {
      setError("Ganti teks sementara dengan persyaratan resmi atau hapus baris kosong.");
      return;
    }
    const hasActiveWave = data.waves.some((wave) => wave.name.trim() && wave.status === "Aktif");
    const changedSchedule = Object.keys(entries).some((key) => key.startsWith("spmb.period.") || key === "spmb.schedule.rows");
    if (changedSchedule && (data.status === "Buka") !== hasActiveWave) {
      setError("Pendaftaran hanya dapat dibuka jika ada gelombang aktif. Periksa status dan jadwal.");
      return;
    }
    if (data.registrationFormUrl.trim() && !cmsMediaUrl(data.registrationFormUrl)) {
      setError("Gunakan tautan formulir yang valid atau unggah PDF.");
      return;
    }
    setSaving(true);
    try {
      const updated = readSpmbInfo(await saveSpmbContent({
        ...(needsPeriod && {
          "spmb.period.year": data.academicYear.trim(),
          "spmb.period.status": data.status,
          "spmb.period.wave": spmbEntries(data)["spmb.period.wave"],
        }),
        ...entries,
      }));
      setData(updated);
      setBaseline(updated);
      setNeedsPeriod(false);
      onNotify?.("Pengaturan SPMB tersimpan dan tersedia di halaman publik.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Pengaturan SPMB gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function saveHeadlinePhoto(path: string) {
    setError("");
    const updated = await saveSpmbContent({ "spmb.hero.inlineImage": path });
    const { headlinePhoto } = readSpmbInfo(updated);
    if (headlinePhoto !== path) {
      throw new Error("Backend belum menyimpan foto judul SPMB.");
    }

    setData((current) => ({ ...current, headlinePhoto }));
    setBaseline((current) => current && { ...current, headlinePhoto });
    setLocalDraft((current) => current && { ...current, headlinePhoto });
    onNotify?.("Foto judul tersimpan dan tampil di halaman SPMB.");
  }

  async function resetHeadlinePhoto() {
    if (busy || pendingCrop) return;
    setSaving(true);
    try {
      await saveHeadlinePhoto("");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Foto bawaan gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadDocument(file: File) {
    setError("");
    if (!file.name.toLowerCase().endsWith(".pdf") || file.size > 10 * 1024 * 1024) {
      setError("Pilih dokumen PDF berukuran maksimal 10 MB.");
      return;
    }
    setUploadingDocument(true);
    try {
      const body = new FormData();
      body.set("file", file);
      const result = await adminApi<{ path: string }>("/documents", { method: "POST", body });
      setData((current) => ({ ...current, registrationFormUrl: result.path }));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Dokumen gagal diunggah.");
    } finally {
      setUploadingDocument(false);
    }
  }

  const titleLayout = spmbHeadlineLayout(data.headline, data.headlinePhotoAfter);
  const titlePhoto = spmbHeadlinePhoto(data.headlinePhoto);
  const lastPhotoPosition = Math.max(1, titleLayout.words.length);
  const photoSliderPosition = Math.max(1, titleLayout.splitAt);
  const photoSliderProgress = lastPhotoPosition > 1
    ? ((photoSliderPosition - 1) / (lastPhotoPosition - 1)) * 100
    : 0;
  const photoPositionLabel = "Setelah kata “" + (titleLayout.words[photoSliderPosition - 1] ?? "") + "”";
  const brochureSrc = cmsMediaUrl(data.brochureUrl);

  const applyBrochure = (path: string) => {
    setData((current) => ({
      ...current,
      brochureUrl: path,
      brochureFileName: "Brosur-SPMB-Widya-Darma.webp",
      brochureUploadedAt: new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" }).format(new Date()),
    }));
  };

  const handleUpdateWave = (index: number, fields: Partial<SpmbWave>) => {
    const waves = [...data.waves];
    waves[index] = { ...waves[index], ...fields };
    setData({ ...data, waves });
  };

  const handleAddWave = () => {
    const newWave: SpmbWave = {
      id: `wave-${Date.now()}`,
      name: `Gelombang ${data.waves.length + 1}`,
      period: "",
      status: "Segera Dibuka",
      quota: "",
    };
    setData({ ...data, waves: [...data.waves, newWave] });
    setEditingWaveIndex(data.waves.length);
  };

  const handleDeleteWave = (id: string) => {
    setWavePendingDeletion(id);
  };

  const confirmDeleteWave = () => {
    if (!wavePendingDeletion) return;
    setData({
      ...data,
      waves: data.waves.filter((wave) => wave.id !== wavePendingDeletion),
    });
    setWavePendingDeletion(null);
    setEditingWaveIndex(null);
  };

  function updateListItem(list: SpmbList, index: number, value: string) {
    setData((current) => ({
      ...current,
      [list]: current[list].map((item, itemIndex) => itemIndex === index ? value : item),
    }));
  }

  function addListItem(list: SpmbList) {
    setData((current) => ({
      ...current,
      [list]: [...current[list], ""],
    }));
  }

  function confirmDeleteListItem() {
    if (!pendingListDeletion) return;
    const { list, index } = pendingListDeletion;
    setData((current) => ({
      ...current,
      [list]: current[list].filter((_, itemIndex) => itemIndex !== index),
    }));
    setPendingListDeletion(null);
  }

  function addStep() {
    setData((current) => ({
      ...current,
      steps: [...current.steps, {
        step: (current.steps.at(-1)?.step ?? 0) + 1,
        title: "",
        description: "",
      }],
    }));
  }

  function updateStep(stepId: number, field: "title" | "description", value: string) {
    setData((current) => ({
      ...current,
      steps: current.steps.map((step) => step.step === stepId ? { ...step, [field]: value } : step),
    }));
  }

  function deleteStep() {
    if (!stepPendingDeletion) return;
    setData((current) => ({
      ...current,
      steps: current.steps.filter((step) => step.step !== stepPendingDeletion.step),
    }));
    setStepPendingDeletion(null);
  }

  const editingWave =
    editingWaveIndex === null ? null : data.waves[editingWaveIndex];

  if (!baseline) {
    return error ? (
      <div role="alert" className="space-y-2 text-sm text-red-700">
        <p>{error}</p>
        <button type="button" onClick={() => { setError(""); setRevision((current) => current + 1); }}>
          Coba muat kembali
        </button>
      </div>
    ) : <p role="status">Memuat data SPMB…</p>;
  }

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 sm:gap-5">
      <header className="flex shrink-0 flex-col items-end gap-2 sm:gap-3">
        <AdminSectionTitle>Informasi SPMB</AdminSectionTitle>
        <a href="/spmb" target="_blank" rel="noreferrer"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-primary transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
          Buka halaman publik <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      </header>
      {localDraft && (
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <p>Ada data SPMB lama di browser ini.</p>
          <button type="button" disabled={busy} className="font-semibold text-primary underline"
            onClick={() => { setData(localDraft); setLocalDraft(null); }}>
            Muat ke draf
          </button>
        </div>
      )}
      <AdminSectionLayout
          label="Bagian SPMB"
          items={tabs}
          activeId={activeTab}
          disabled={busy}
          hideLabel
          scrollContent
          onSelect={(id) => { setActiveTab(id); setEditingWaveIndex(null); }}
          footer={
            <>
              {error ? <p role="alert" className="break-words text-sm text-red-700">{error}</p> : (
                <p role="status" className={cn(
                  "text-sm",
                  saveWarning ? "flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-amber-900" : "text-slate-600",
                )}>
                  {saveWarning && <TriangleAlert aria-hidden="true" size={16} className="mt-0.5 shrink-0 text-amber-700" />}
                  <span>{saveWarning || "Semua perubahan tersimpan."}</span>
                </p>
              )}
              <button type="button" disabled={busy || !dirty || pendingCrop || missingStepTitle} onClick={() => void handleSave()}
                className="mt-2 min-h-10 w-full rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white transition enabled:hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">
                {saving ? "Menyimpan…" : "Simpan perubahan"}
              </button>
            </>
          }
      >
      <fieldset disabled={busy} className="min-w-0">
      {activeTab === "umum" && (
        <div className="min-w-0 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          <section aria-labelledby="spmb-period-title" className="p-5 @2xl:p-6">
            <h3 id="spmb-period-title" className="text-base font-semibold text-slate-900">Periode penerimaan</h3>
            <div className="mt-4 grid gap-4 @sm:grid-cols-2">
              <label className={mainLabelClass}>
                Tahun ajaran
                <input
                  type="text"
                  value={data.academicYear}
                  onChange={(event) => setData({ ...data, academicYear: event.target.value })}
                  placeholder="2026/2027"
                  className={mainFieldClass}
                />
              </label>
              <div>
                {(data.status === "Buka") !== data.waves.some((wave) => wave.status === "Aktif") && (
                  <p role="alert" className="mb-2 text-sm text-amber-800">Status penerimaan dan gelombang tidak sesuai. Periksa jadwal sebelum membuka pendaftaran.</p>
                )}
                <label htmlFor="spmb-admission-status" className={mainLabelClass}>Status penerimaan</label>
                <div className="relative">
                  <span className={cn("pointer-events-none absolute left-3.5 top-1/2 z-10 size-2 -translate-y-1/2 rounded-full", statusTone[data.status])} aria-hidden="true" />
                  <RoundedSelect
                    id="spmb-admission-status"
                    value={data.status}
                    onValueChange={(status) => setData({ ...data, status: status as SpmbInfo["status"] })}
                    className={cn(mainFieldClass, "flex pl-8")}
                    options={[
                      { value: "Buka", label: "Dibuka" },
                      { value: "Segera Dibuka", label: "Segera dibuka" },
                      { value: "Ditutup", label: "Ditutup" },
                    ]}
                  />
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="spmb-opening-title" className="min-w-0 p-5 @2xl:p-6">
            <h3 id="spmb-opening-title" className="text-base font-semibold text-slate-900">Pembuka halaman</h3>
            <div className="mt-5 space-y-5">
              <label className={mainLabelClass}>
                Judul utama
                <input
                  type="text"
                  value={data.headline}
                  onChange={(event) => setData({ ...data, headline: event.target.value })}
                  placeholder={spmbHeadlineLayout("", 0).words.join(" ")}
                  className={mainFieldClass}
                />
              </label>
              <div className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="spmb-headline-photo-position" className={mainLabelClass}>Letak foto di judul</label>
                  {titleLayout.selectedAfter > 0 && (
                    <button
                      type="button"
                      onClick={() => setData((current) => ({ ...current, headlinePhotoAfter: 0 }))}
                      className="text-xs font-semibold text-primary underline"
                    >
                      Posisi bawaan
                    </button>
                  )}
                </div>
                <div>
                  <div className="relative flex h-8 items-center">
                    <div aria-hidden="true" className="pointer-events-none absolute inset-x-2.5 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full bg-blue-500" style={{ width: photoSliderProgress + "%" }} />
                    </div>
                    <input
                      id="spmb-headline-photo-position"
                      type="range"
                      min={1}
                      max={lastPhotoPosition}
                      step={1}
                      value={photoSliderPosition}
                      aria-valuetext={photoPositionLabel}
                      disabled={busy || lastPhotoPosition <= 1}
                      onChange={(event) => {
                        const headlinePhotoAfter = event.currentTarget.valueAsNumber;
                        setData((current) => ({ ...current, headlinePhotoAfter }));
                      }}
                      className="relative m-0 h-8 w-full cursor-pointer appearance-none rounded-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-blue-500 [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-blue-500"
                    />
                  </div>
                  <p className="text-xs text-slate-600">{photoPositionLabel}</p>
                </div>
                <div className="rounded-lg bg-white px-3 py-4">
                  <p className="mb-1 text-xs font-medium text-slate-500">Pratinjau judul</p>
                  <p className="break-words text-2xl font-bold leading-tight text-slate-900">
                    <SpmbHeadline before={titleLayout.before} after={titleLayout.after} {...titlePhoto} />
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className={mainLabelClass}>Foto di judul</p>
                  {data.headlinePhoto && (
                    <button
                      type="button"
                      disabled={pendingCrop}
                      onClick={() => void resetHeadlinePhoto()}
                      className="text-xs font-semibold text-primary underline disabled:opacity-50"
                    >
                      Pakai foto bawaan
                    </button>
                  )}
                </div>
                <p className="text-xs text-slate-600">Foto langsung tersimpan saat hasil crop diterapkan.</p>
                <AdminPhotoField
                  src={titlePhoto.src}
                  position={titlePhoto.position}
                  frame={[9, 4]}
                  dropZone
                  hidePreview
                  onApply={saveHeadlinePhoto}
                  onBusyChange={setPhotoBusy}
                  onCropPendingChange={setPendingCrop}
                />
              </div>
              <label className={mainLabelClass}>
                Sambutan
                <textarea
                  value={data.subheadline}
                  onChange={(event) => setData({ ...data, subheadline: event.target.value })}
                  placeholder="Tulis pengantar singkat untuk calon siswa."
                  rows={4}
                  className={cn(mainFieldClass, "resize-y leading-6")}
                />
              </label>
            </div>
          </section>

          <section aria-labelledby="spmb-contact-title" className="p-5 @2xl:p-6">
            <h3 id="spmb-contact-title" className="text-base font-semibold text-slate-900">Kontak panitia</h3>
            <div className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,13rem),1fr))] gap-4">
              <label className={mainLabelClass}>
                WhatsApp
                <input
                  type="tel"
                  value={data.contactPhone}
                  onChange={(event) => setData({ ...data, contactPhone: event.target.value })}
                  placeholder="0812 3456 7890"
                  className={mainFieldClass}
                />
              </label>
              <label className={mainLabelClass}>
                Email
                <input
                  type="email"
                  value={data.contactEmail}
                  onChange={(event) => setData({ ...data, contactEmail: event.target.value })}
                  placeholder="spmb@sekolah.sch.id"
                  className={mainFieldClass}
                />
              </label>
            </div>
          </section>
        </div>
      )}

      {activeTab === "gelombang" && (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Jadwal gelombang
              </h3>
            </div>
            <button
              type="button"
              onClick={handleAddWave}
              disabled={editingWaveIndex !== null}
              className="self-start rounded-lg bg-[#31529a] px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-[#26437f] sm:self-auto"
            >
              + Tambah gelombang
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="admin-records min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 sm:px-7">Gelombang</th>
                  <th className="px-5 py-3.5">Periode</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Kuota</th>
                  <th className="px-5 py-3.5 text-right sm:px-7"> </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <AnimatePresence initial={false}>
                  {data.waves.map((wave, index) => editingWaveIndex !== null && editingWaveIndex !== index ? null : (
                    <motion.tr
                      key={wave.id || index}
                      initial={reduced ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.16 }}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4 font-medium text-slate-900 sm:px-7">
                        {wave.name}
                      </td>
                      <td data-label="Periode" className="px-5 py-4 text-slate-600">{wave.period}</td>
                      <td data-label="Status" className="px-5 py-4">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-xs font-medium",
                            wave.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : wave.status === "Segera Dibuka"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-600",
                          )}
                        >
                          {wave.status}
                        </span>
                      </td>
                      <td data-label="Kuota" className="px-5 py-4 text-slate-600">{wave.quota}</td>
                      <td className="px-5 py-4 text-right sm:px-7">
                        <button
                          type="button"
                          onClick={() => setEditingWaveIndex(index)}
                          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-[#31529a] transition hover:bg-blue-50"
                        >
                          Edit
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
          {editingWave && editingWaveIndex !== null && (
            <InlineEditorPanel>
              <div className="border-t border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">
                      Edit gelombang
                    </h3>
                    <p className="mt-0.5 text-sm text-slate-500">
                      Perbarui detail jadwal pendaftaran.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingWaveIndex(null)}
                    aria-label="Tutup editor"
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    ×
                  </button>
                </div>
                <div className="grid gap-4 p-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Nama gelombang
                    </label>
                    <input
                      type="text"
                      value={editingWave.name}
                      onChange={(event) =>
                        handleUpdateWave(editingWaveIndex, {
                          name: event.target.value,
                        })
                      }
                      className={fieldClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Periode
                    </label>
                    <input
                      type="text"
                      placeholder="01 Jan 2027 - 28 Feb 2027"
                      value={editingWave.period}
                      onChange={(event) =>
                        handleUpdateWave(editingWaveIndex, {
                          period: event.target.value,
                        })
                      }
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="spmb-wave-status" className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
                    <RoundedSelect
                      id="spmb-wave-status"
                      value={editingWave.status}
                      onValueChange={(status) =>
                        handleUpdateWave(editingWaveIndex, {
                          status: status as SpmbWave["status"],
                        })
                      }
                      className={fieldClass}
                      options={[
                        { value: "Aktif", label: "Aktif" },
                        { value: "Segera Dibuka", label: "Segera dibuka" },
                        { value: "Ditutup", label: "Ditutup" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Kuota
                    </label>
                    <input
                      type="text"
                      value={editingWave.quota}
                      onChange={(event) =>
                        handleUpdateWave(editingWaveIndex, {
                          quota: event.target.value,
                        })
                      }
                      className={fieldClass}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                  <button
                    type="button"
                    onClick={() => handleDeleteWave(editingWave.id)}
                    className="text-sm font-semibold text-rose-600 transition hover:text-rose-700"
                  >
                    Hapus gelombang
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingWaveIndex(null)}
                    className="rounded-lg bg-[#31529a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#26437f]"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            </InlineEditorPanel>
          )}
        </div>
      )}

      {activeTab === "syarat-alur" && (
        <div className="min-w-0">
          <div className="bg-[#f6f7f9] pb-3 @2xl:sticky @2xl:top-0 @2xl:z-10">
            <div role="group" aria-label="Pilihan pengaturan Syarat & alur"
              className="flex flex-wrap gap-2">
              {procedureSections.map(({ id, title }) => (
                <button key={id} type="button" aria-pressed={activeProcedure === id}
                  onClick={() => setActiveProcedure(id)}
                  className="min-h-10 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-white">
                  {title}
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
            {requirementSections.filter(({ id }) => id === activeProcedure).map(({ id: list, title, itemLabel }) => (
              <section key={list}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <h3 className="text-base font-semibold text-slate-900">{title}</h3>
                  <button type="button" onClick={() => addListItem(list)} className={addItemButtonClass}>
                    <Plus aria-hidden="true" size={16} /> Tambah {itemLabel.toLowerCase()}
                  </button>
                </div>
                {list === "requirements" && invalidRequirement && (
                  <p role="alert" className="mt-3 text-sm text-amber-800">Ganti isian sementara dengan syarat resmi. Isian kosong atau sementara tidak ditampilkan kepada pengunjung.</p>
                )}
                {list === "requirements" && !invalidRequirement && (
                  <details className="mt-3 text-sm">
                    <summary className="cursor-pointer text-primary">Pratinjau persyaratan</summary>
                    <ol className="ml-5 list-decimal">{data.requirements.map((item, i) => <li key={i}>{item.trim()}</li>)}</ol>
                  </details>
                )}
                {list === "documents" && (
                  <div className="mt-4 space-y-3">
                    {([
                      ["documentsLabel", "Label kartu"],
                      ["documentsTitle", "Judul kartu"],
                    ] as const).map(([field, label]) => (
                      <label key={field} className={mainLabelClass}>
                        {label}
                        <input
                          value={data[field]}
                          onChange={(event) => setData({ ...data, [field]: event.target.value })}
                          className={mainFieldClass}
                        />
                      </label>
                    ))}
                    <label className={mainLabelClass}>
                      Teks pengantar
                      <textarea
                        rows={2}
                        value={data.documentsIntro}
                        onChange={(event) => setData({ ...data, documentsIntro: event.target.value })}
                        className={cn(mainFieldClass, "resize-y")}
                      />
                    </label>
                  </div>
                )}
                {data[list].length === 0 && (
                  <p className="mt-4 text-sm text-slate-500">Belum ada {itemLabel.toLowerCase()}.</p>
                )}
                <ol className="mt-3 divide-y divide-slate-100">
                  {data[list].map((item, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-[#31529a]">
                        {index + 1}
                      </span>
                      <input
                        type="text"
                        value={item}
                        aria-label={itemLabel + " " + (index + 1)}
                        placeholder={"Tulis " + itemLabel.toLowerCase()}
                        onChange={(event) => updateListItem(list, index, event.target.value)}
                        className="min-w-0 flex-1 rounded-md border-0 bg-transparent px-2 py-1 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-primary/20"
                      />
                      <button
                        type="button"
                        onClick={() => setPendingListDeletion({ list, index })}
                        aria-label={"Hapus " + itemLabel.toLowerCase() + " " + (index + 1)}
                        className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
                      >
                        <Trash2 aria-hidden="true" size={16} />
                      </button>
                    </li>
                  ))}
                </ol>
              </section>
            ))}

            {activeProcedure === "steps" && <section>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <h3 className="text-base font-semibold text-slate-900">Alur pendaftaran</h3>
                <button type="button" onClick={addStep}
                  className={addItemButtonClass}>
                  <Plus aria-hidden="true" size={16} /> Tambah langkah
                </button>
              </div>
              {data.steps.length === 0 && (
                <p className="mt-4 text-sm text-slate-500">Belum ada langkah pendaftaran.</p>
              )}
              <ol className="mt-3 divide-y divide-slate-100">
                {data.steps.map((step, index) => (
                  <li key={step.step} className="flex gap-3 py-3.5">
                    <span className="mt-2 flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-primary">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <input
                        type="text"
                        value={step.title}
                        onChange={(event) => updateStep(step.step, "title", event.target.value)}
                        aria-label={`Judul langkah ${index + 1}`}
                        aria-required="true"
                        placeholder="Judul tahapan"
                        className={cn(fieldClass, "font-semibold")}
                      />
                      <textarea
                        rows={2}
                        value={step.description}
                        onChange={(event) => updateStep(step.step, "description", event.target.value)}
                        aria-label={`Deskripsi langkah ${index + 1}`}
                        placeholder="Keterangan tahapan"
                        className={cn(fieldClass, "resize-y leading-6")}
                      />
                    </div>
                    <button type="button" aria-label={`Hapus langkah ${index + 1}`}
                      onClick={() => setStepPendingDeletion(step)}
                      className="grid size-9 shrink-0 place-items-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600">
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </li>
                ))}
              </ol>
            </section>}
          </div>
        </div>
      )}

      {activeTab === "brosur" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-col gap-6 md:flex-row md:items-start">
            {brochureSrc && <div className="w-full shrink-0 md:w-56">
              <button
                type="button"
                onClick={() => setPreviewBrochureOpen(true)}
                className="group relative block aspect-[3/4] w-full overflow-hidden rounded-xl bg-slate-100"
              >
                <Image
                  src={brochureSrc}
                  alt="Brosur Resmi SPMB"
                  fill
                  sizes="224px"
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-slate-950/65 px-3 py-2 text-center text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                  Lihat ukuran penuh
                </span>
              </button>
            </div>}

            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-slate-900">
                Brosur resmi SPMB
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                Brosur dan formulir tampil di kartu Dokumen Pendaftaran pada halaman SPMB publik setelah disimpan.
              </p>

              <dl className="mt-5 grid gap-4 border-y border-slate-100 py-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500">Nama file</dt>
                  <dd className="mt-1 truncate font-medium text-slate-800">
                    {data.brochureFileName || (brochureSrc ? "Brosur SPMB" : "Belum diunggah")}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Terakhir diperbarui</dt>
                  <dd className="mt-1 font-medium text-slate-800">
                    {data.brochureUploadedAt || "—"}
                  </dd>
                </div>
              </dl>

              <div className="mt-5">
                <p className="text-sm font-medium text-slate-700">
                  Ganti brosur
                </p>
                <AdminPhotoField src={brochureSrc} onApply={applyBrochure} onBusyChange={setPhotoBusy} onCropPendingChange={setPendingCrop} />
                {brochureSrc && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={brochureSrc} download={data.brochureFileName || "Brosur-SPMB"}
                      className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold">
                      Unduh brosur
                    </a>
                    <button type="button"
                      onClick={() => setData((current) => ({ ...current, brochureUrl: "", brochureFileName: "", brochureUploadedAt: "" }))}
                      className="rounded-lg px-3.5 py-2 text-sm font-semibold text-red-700">
                      Hapus brosur
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-6 space-y-2 border-t border-slate-100 pt-4">
                <label className="block text-sm font-semibold">
                  Tautan formulir pendaftaran
                  <input className={fieldClass} value={data.registrationFormUrl}
                    onChange={(event) => setData({ ...data, registrationFormUrl: event.target.value })} />
                </label>
                <label className="block text-sm font-medium">Unggah formulir PDF
                  <input type="file" accept=".pdf,application/pdf" className="mt-1 block text-sm"
                    onChange={(event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) void uploadDocument(file);
                    }} />
                </label>
                {uploadingDocument && <p role="status" className="text-sm">Mengunggah formulir PDF…</p>}
              </div>
            </div>
          </div>
        </div>
      )}
      </fieldset>
      </AdminSectionLayout>

      {previewBrochureOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm sm:p-6">
          <button
            type="button"
            aria-label="Tutup pratinjau brosur"
            className="absolute inset-0 cursor-default"
            onClick={() => setPreviewBrochureOpen(false)}
          />
          <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Pratinjau brosur
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  {data.brochureFileName || "Brosur-SPMB.jpg"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBrochureOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>
            <div className="flex min-h-0 flex-1 justify-center overflow-auto bg-slate-50 p-5">
              <div className="relative aspect-[3/4] w-full max-w-md overflow-hidden rounded-lg bg-white shadow-sm">
                <Image
                  src={brochureSrc}
                  alt="Brosur Resmi SPMB"
                  fill
                  sizes="600px"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {wavePendingDeletion && (
        <ConfirmDialog
          title="Hapus gelombang?"
          description="Anda yakin ingin menghapus gelombang pendaftaran ini?"
          confirmLabel="Ya, Hapus"
          onCancel={() => setWavePendingDeletion(null)}
          onConfirm={confirmDeleteWave}
        />
      )}

      {pendingListDeletion && (
        <ConfirmDialog
          title={pendingListDeletion.list === "documents" ? "Hapus berkas?" : "Hapus persyaratan?"}
          description="Item ini akan dihapus dari daftar saat perubahan disimpan."
          confirmLabel="Ya, Hapus"
          onCancel={() => setPendingListDeletion(null)}
          onConfirm={confirmDeleteListItem}
        />
      )}

      {stepPendingDeletion && (
        <ConfirmDialog
          title="Hapus langkah pendaftaran?"
          description={stepPendingDeletion.title.trim()
            ? `Hapus langkah “${stepPendingDeletion.title.trim()}” dari alur pendaftaran?`
            : "Hapus langkah tanpa judul dari alur pendaftaran?"}
          confirmLabel="Ya, Hapus"
          onCancel={() => setStepPendingDeletion(null)}
          onConfirm={deleteStep}
        />
      )}
    </section>
  );
}
