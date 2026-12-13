"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { PublicationMosaic } from "@/components/shared/PublicationGrid";
import { useCollage } from "@/hooks/useCollage";
import type { CollageSlot } from "@/lib/collage-settings";
import { adminApi } from "@/lib/admin-api";
import type { CmsContent } from "@/lib/site-content";
import { collageOverrideDefaults, getPublicationCollage, publicList } from "@/lib/site-content-public";
import {
  mediaUrl,
  type SaveStage,
} from "@/lib/gallery-api";
import AdminPhotoField from "./AdminPhotoField";
import SaveFeedback from "./SaveFeedback";

const buttonClass =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60";

export default function CollageEditor() {
  const [content, setContent] = useState<CmsContent | null>(null);
  const [contentError, setContentError] = useState("");
  const [contentRevision, setContentRevision] = useState(0);
  const collage = useMemo(() => getPublicationCollage(content ?? {}), [content]);
  const { slots, loading, error, reload } = useCollage(content !== null, collage.photoIds);
  const [photo, setPhoto] = useState<CollageSlot | null>(null);
  const [notice, setNotice] = useState("");
  const [arrangingSlots, setArrangingSlots] = useState<CollageSlot[] | null>(null);
  const [draggedPosition, setDraggedPosition] = useState<number | null>(null);
  const [arrangeStage, setArrangeStage] = useState<SaveStage>("idle");
  const [arrangeError, setArrangeError] = useState("");
  const isArranging = arrangingSlots !== null;
  const visibleSlots = arrangingSlots ?? slots.map((slot) => ({ ...slot, collageOrder: slot.id + 1 }));
  const unavailable = contentError || error;

  useEffect(() => {
    let active = true;
    adminApi<CmsContent>("/site-content")
      .then((data) => { if (active) setContent(data); })
      .catch((failure: Error) => { if (active) setContentError(failure.message); });
    return () => { active = false; };
  }, [contentRevision]);

  async function saveContent(entries: CmsContent) {
    const next = await adminApi<CmsContent>("/site-content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entries }),
    });
    setContent(next);
    window.dispatchEvent(new Event("website-content-updated"));
  }

  function movePhotoToPosition(targetPosition: number) {
    if (!arrangingSlots || draggedPosition === null || draggedPosition === targetPosition) return;
    setArrangingSlots((current) => {
      if (!current) return current;
      const source = current.find(
        (slot) => (slot.collageOrder ?? slot.id + 1) === draggedPosition,
      );
      const target = current.find(
        (slot) => (slot.collageOrder ?? slot.id + 1) === targetPosition,
      );
      if (!source || !target || collage.photoOverrides.some((override) => override.slot === targetPosition)) return current;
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
      const photoIds = ordered.map((slot) => String(slot.backendId));
      await saveContent({ "publikasi.collage.photoIds": photoIds });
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
        {slots.length > 1 && content && !loading && !unavailable && !isArranging && (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setArrangeError("");
              setArrangeStage("idle");
              setArrangingSlots(
                visibleSlots,
              );
            }}
            className="rounded-xl border border-primary px-4 py-2 text-sm font-semibold text-primary transition hover:bg-blue-50"
          >
            Atur susunan
          </button>
        )}
      </div>
      {(loading || (!content && !contentError)) && (
        <SaveFeedback stage="preparing" message="Memuat foto kolase…" />
      )}
      {unavailable && (
        <div className="mb-4">
          <SaveFeedback stage="error" error={unavailable} />
          <button
            type="button"
            onClick={() => {
              setContentError("");
              setContentRevision((current) => current + 1);
              reload();
            }}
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
        animated={false}
        slots={visibleSlots}
        text={collage.text}
        photoOverrides={collage.photoOverrides}
        showEmptySlots
        fillEmptySlots={Boolean(content && !loading)}
        draggedPosition={isArranging ? draggedPosition : undefined}
        onArrangeDragStart={
          isArranging ? (position) => setDraggedPosition(position) : undefined
        }
        onArrangeDrop={
          isArranging ? (position) => movePhotoToPosition(position) : undefined
        }
        onEditPhoto={
          content && !loading && !isArranging
            ? (slot) => {
                setNotice("");
                setPhoto(slot);
              }
            : undefined
        }
      />
      {isArranging && arrangingSlots && (
        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-semibold text-slate-900">Urutan slot kolase</h4>
              <p className="mt-1 text-sm text-slate-500">
                Seret foto publikasi ke foto publikasi lainnya. Foto yang dipasang khusus per slot dapat diganti lewat tombol edit.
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
          position={collage.photoOverrides.find((override) => override.slot === photo.id + 1)?.position}
          onClose={() => setPhoto(null)}
          onSaved={async (path) => {
            const current = await adminApi<CmsContent>("/site-content");
            const key = "publikasi.collage.overrides";
            const position = photo.id + 1;
            const existing = publicList(current, key, collageOverrideDefaults)
              .filter((item) => Number(item.slot) !== position && item.image);
            await saveContent({
              [key]: [...existing, { slot: String(position), image: path, alt: "", position: "50% 50%" }],
            });
            setNotice("Foto kolase berhasil disimpan ke backend.");
          }}
        />
      )}
    </section>
  );
}

function CollagePhotoEditor({
  slot,
  position,
  onClose,
  onSaved,
}: {
  slot: CollageSlot;
  position?: string;
  onClose: () => void;
  onSaved: (path: string) => Promise<void>;
}) {
  const [image, setImage] = useState(slot.image);
  const [busy, setBusy] = useState(false);
  const frame = slot.aspect === 1 ? [1, 1] as const : [Math.round(slot.aspect * 10), 10] as const;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        className="max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-7"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 id="crop-title" className="text-xl font-semibold">Atur foto kolase {slot.id + 1}</h2>
          <button aria-label="Tutup editor foto" type="button" disabled={busy} onClick={onClose}>
            <X size={22} />
          </button>
        </div>
        <AdminPhotoField
          src={mediaUrl(image)}
          frame={frame}
          position={image === slot.image ? position : "50% 50%"}
          folder="collage"
          onBusyChange={setBusy}
          onApply={async (path) => {
            await onSaved(path);
            setImage(path);
          }}
        />
      </section>
    </div>
  );
}
