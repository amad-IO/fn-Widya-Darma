"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { PublicationMosaic } from "@/components/shared/PublicationGrid";
import { useCollage } from "@/hooks/useCollage";
import { adminApi } from "@/lib/admin-api";
import type { CmsContent } from "@/lib/site-content";
import { collageOverrideDefaults, getPublicationCollage, publicList } from "@/lib/site-content-public";
import {
  type CollageSlot,
  type CollageText,
} from "@/lib/collage-settings";
import {
  apiRequest,
  mediaUrl,
  type GalleryRecord,
  type SaveStage,
} from "@/lib/gallery-api";
import AdminPhotoField from "./AdminPhotoField";
import SaveFeedback from "./SaveFeedback";

const buttonClass =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60";

export default function CollageEditor() {
  const [content, setContent] = useState<CmsContent | null>(null);
  const [contentError, setContentError] = useState("");
  const collage = getPublicationCollage(content ?? {});
  const { slots, loading, error, reload, updateSlot, replaceSlots } = useCollage(content !== null, collage.photoIds);
  const [photo, setPhoto] = useState<CollageSlot | null>(null);
  const [notice, setNotice] = useState("");
  const [arrangingSlots, setArrangingSlots] = useState<CollageSlot[] | null>(null);
  const [draggedPosition, setDraggedPosition] = useState<number | null>(null);
  const [arrangeStage, setArrangeStage] = useState<SaveStage>("idle");
  const [arrangeError, setArrangeError] = useState("");
  const isArranging = arrangingSlots !== null;
  const visibleSlots = arrangingSlots ?? slots;

  useEffect(() => {
    let active = true;
    adminApi<CmsContent>("/site-content")
      .then((data) => { if (active) setContent(data); })
      .catch((error: Error) => { if (active) setContentError(error.message); });
    return () => { active = false; };
  }, []);

  async function saveSlotPhoto(slot: CollageSlot, path: string) {
    const key = "publikasi.collage.overrides";
    const current = await adminApi<CmsContent>("/site-content");
    const position = slot.id + 1;
    const entries = publicList(current, key, collageOverrideDefaults)
      .filter((item) => Number(item.slot) !== position);
    const next = await adminApi<CmsContent>("/site-content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries: {
        [key]: [...entries, { slot: String(position), image: path, alt: "", position: "50% 50%" }],
      } }),
    });
    setContent(next);
  }

  function movePhotoToPosition(targetPosition: number) {
    if (!arrangingSlots || draggedPosition === null || draggedPosition === targetPosition) return;
    if (collage.photoOverrides.some((override) => override.slot === targetPosition)) {
      setDraggedPosition(null);
      return;
    }
    setArrangingSlots((current) => {
      if (!current) return current;
      const source = current.find(
        (slot) => (slot.collageOrder ?? slot.id + 1) === draggedPosition,
      );
      const target = current.find(
        (slot) => (slot.collageOrder ?? slot.id + 1) === targetPosition,
      );
      if (!source) return current;
      return current.map((slot) => {
        if (slot === source) return { ...slot, collageOrder: targetPosition };
        if (slot === target) return { ...slot, collageOrder: draggedPosition };
        return slot;
      });
    });
    setDraggedPosition(null);
  }

  async function saveArrangement() {
    if (!arrangingSlots) return;
    setArrangeError("");
    setArrangeStage("saving");
    try {
      const ordered = [...arrangingSlots].sort(
        (first, second) =>
          (first.collageOrder ?? first.id + 1) -
          (second.collageOrder ?? second.id + 1),
      );
      await Promise.all(
        ordered.map((slot) => {
          if (!slot.backendId) {
            throw new Error("Salah satu foto belum tersimpan di backend.");
          }
          return apiRequest<GalleryRecord>(
            `/api/admin/galleries/${slot.backendId}`,
            {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ collage_order: slot.collageOrder }),
            },
          );
        }),
      );
      replaceSlots(ordered);
      setArrangingSlots(null);
      setArrangeStage("idle");
      setNotice("Susunan kolase berhasil disimpan dan akan tampil sama di halaman publik.");
    } catch (error) {
      setArrangeError((error as Error).message);
      setArrangeStage("error");
    }
  }

  return (
    <section
      aria-labelledby="collage-preview-heading"
      className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-7"
    >
      <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div>
          <h3 id="collage-preview-heading" className="text-lg font-semibold text-primary">
            Susun kolase foto
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Susunan ini sama dengan kolase yang muncul di halaman publik.
          </p>
        </div>
        {slots.length > 0 && !loading && !error && !isArranging && (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setArrangeError("");
              setArrangeStage("idle");
              setArrangingSlots(
                slots.map((slot, index) => ({
                  ...slot,
                  collageOrder: slot.collageOrder ?? index + 1,
                })),
              );
            }}
            className="rounded-xl border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-blue-50"
          >
            Atur susunan
          </button>
        )}
      </div>
      {loading && (
        <SaveFeedback stage="preparing" message="Memuat foto kolase…" />
      )}
      {contentError && <SaveFeedback stage="error" error={contentError} />}
      {error && (
        <div className="mb-4">
          <SaveFeedback stage="error" error={error} />
          <button
            type="button"
            onClick={reload}
            className="mt-2 text-sm font-semibold text-primary"
          >
            Muat ulang foto
          </button>
        </div>
      )}
      {notice && (
        <div className="mb-4">
          <SaveFeedback stage="success" message={notice} />
        </div>
      )}
      <PublicationMosaic
        compact
        slots={visibleSlots}
        text={collage.text}
        photoOverrides={collage.photoOverrides}
        fillEmptySlots={content !== null && !isArranging && !loading && !error}
        showEmptySlots={isArranging}
        animated={false}
        draggedPosition={isArranging ? draggedPosition : undefined}
        onArrangeDragStart={
          isArranging ? (position) => setDraggedPosition(position) : undefined
        }
        onArrangeDrop={
          isArranging ? (position) => movePhotoToPosition(position) : undefined
        }
        onEditPhoto={
          content !== null && !loading && !error && !isArranging
            ? (slot) => {
                setNotice("");
                setPhoto(slot);
              }
            : undefined
        }
      />
      {!loading && !error && !slots.length && (
        <p className="mt-5 text-center text-sm text-slate-500">
          Unggah foto melalui publikasi kegiatan terlebih dahulu. Foto yang tersimpan akan otomatis muncul sebagai slot kolase di sini.
        </p>
      )}
      {isArranging && arrangingSlots && (
        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-semibold text-slate-900">Urutan slot kolase</h4>
              <p className="mt-1 text-sm text-slate-500">
                Seret foto langsung ke kotak kolase di atas, termasuk kotak yang masih kosong.
              </p>
            </div>
            <span className="text-xs font-medium text-primary">{arrangingSlots.length} foto</span>
          </div>
          {(arrangeError || arrangeStage === "saving") && (
            <div className="mt-4">
              <SaveFeedback stage={arrangeStage} error={arrangeError} />
            </div>
          )}
          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              disabled={arrangeStage === "saving"}
              onClick={() => setArrangingSlots(null)}
              className="px-4 py-2 text-sm font-semibold text-slate-600"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={arrangeStage === "saving"}
              onClick={() => void saveArrangement()}
              className={buttonClass}
            >
              Simpan susunan
            </button>
          </div>
        </section>
      )}
      {photo && (
        <CollagePhotoEditor
          key={photo.id}
          slot={photo}
          saveSlotPhoto={saveSlotPhoto}
          onClose={() => setPhoto(null)}
          onSaved={(slot) => {
            if (slot?.backendId) updateSlot(slot);
            setPhoto(null);
            setNotice("Foto kolase berhasil disimpan ke backend.");
          }}
        />
      )}
    </section>
  );
}

function CollagePhotoEditor({
  slot,
  saveSlotPhoto,
  onClose,
  onSaved,
}: {
  slot: CollageSlot;
  saveSlotPhoto: (slot: CollageSlot, path: string) => Promise<void>;
  onClose: () => void;
  onSaved: (slot?: CollageSlot) => void;
}) {
  const [image, setImage] = useState(slot.image);
  const [busy, setBusy] = useState(false);
  const frame =
    slot.aspect === 1
      ? ([1, 1] as const)
      : ([Math.round(slot.aspect * 10), 10] as const);

  async function save(path: string) {
    if (!slot.backendId) {
      await saveSlotPhoto(slot, path);
      onSaved();
      return;
    }
    const record = await apiRequest<GalleryRecord>(
      `/api/admin/galleries/${slot.backendId}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: path }),
      },
    );
    if (slot.newsId && slot.isCover) {
      await apiRequest(`/api/admin/news/${slot.newsId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: path }),
      });
    }
    setImage(path);
    onSaved({
      ...slot,
      image: mediaUrl(record.image_url),
      backendId: record.gallery_id,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="crop-title" className="text-xl font-semibold">
            Atur foto kolase {slot.id + 1}
          </h2>
          <button
            aria-label="Tutup editor foto"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        <AdminPhotoField
          src={mediaUrl(image)}
          frame={frame}
          folder="collage"
          onBusyChange={setBusy}
          onApply={save}
        />
      </section>
    </div>
  );
}

function CollageTextEditor({
  text,
  onSave,
  onClose,
}: {
  text: CollageText;
  onSave: (text: CollageText) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(text);
  const [error, setError] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="collage-text-title"
        onSubmit={(event) => {
          event.preventDefault();
          try {
            onSave(draft);
          } catch {
            setError(
              "Teks belum tersimpan. Penyimpanan browser tidak tersedia.",
            );
          }
        }}
        className="max-h-[90dvh] w-full max-w-xl space-y-5 overflow-y-auto rounded-3xl bg-white p-6"
      >
        <div className="flex items-center justify-between">
          <h2 id="collage-text-title" className="text-xl font-semibold">
            Edit teks kolase
          </h2>
          <button
            type="button"
            aria-label="Tutup editor teks"
            onClick={onClose}
          >
            <X size={22} />
          </button>
        </div>
        {(
          [
            ["label", "Label"],
            ["title", "Judul utama"],
            ["accent", "Teks penekanan"],
            ["description", "Kalimat pendukung"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-sm font-medium">
            {label}
            <input
              required
              maxLength={
                key === "label" ? 60 : key === "description" ? 160 : 100
              }
              value={draft[key]}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  [key]: event.target.value,
                }))
              }
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5"
            />
          </label>
        ))}
        <p className="rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-800">
          Teks sementara disimpan di browser ini. Backend belum menyediakan
          penyimpanan teks kolase untuk semua pengunjung.
        </p>
        {error && <SaveFeedback stage="error" error={error} />}
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="px-4 text-sm">
            Batal
          </button>
          <button type="submit" className={buttonClass}>
            Simpan teks
          </button>
        </div>
      </form>
    </div>
  );
}
