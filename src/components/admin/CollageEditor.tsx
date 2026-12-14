"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { PublicationMosaic } from "@/components/shared/PublicationGrid";
import { useCollage } from "@/hooks/useCollage";
import { adminApi } from "@/lib/admin-api";
import type { CmsContent } from "@/lib/site-content";
import { collageOverrideDefaults, getPublicationCollage, publicList } from "@/lib/site-content-public";
import {
  collageLayoutKey,
  collageSlotAspects,
  type CollageSlot,
} from "@/lib/collage-settings";
import {
  mediaUrl,
  type SaveStage,
} from "@/lib/gallery-api";
import AdminPhotoField from "./AdminPhotoField";
import SaveFeedback from "./SaveFeedback";
import InlineEditorPanel from "./InlineEditorPanel";

type CollageOverride = ReturnType<typeof getPublicationCollage>["photoOverrides"][number];

const buttonClass =
  "rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-60";

export default function CollageEditor() {
  const [content, setContent] = useState<CmsContent | null>(null);
  const [contentError, setContentError] = useState("");
  const collage = getPublicationCollage(content ?? {});
  const { slots, loading, error, reload } = useCollage(content !== null, collage.photoIds, collage.photoLayout);
  const [photo, setPhoto] = useState<CollageSlot | null>(null);
  const reduced = useReducedMotion();
  const [notice, setNotice] = useState("");
  const [arrangement, setArrangement] = useState<{
    slots: CollageSlot[];
    overrides: CollageOverride[];
  } | null>(null);
  const [draggedPosition, setDraggedPosition] = useState<number | null>(null);
  const [arrangeStage, setArrangeStage] = useState<SaveStage>("idle");
  const [arrangeError, setArrangeError] = useState("");
  const isArranging = arrangement !== null;
  const visibleSlots = arrangement?.slots ?? slots;
  const visibleOverrides = arrangement?.overrides ?? collage.photoOverrides;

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
    if (!arrangement || draggedPosition === null || draggedPosition === targetPosition) return;
    const movedPosition = (position: number) => {
      if (position === draggedPosition) return targetPosition;
      return position === targetPosition ? draggedPosition : position;
    };
    setArrangement({
      slots: arrangement.slots.map((slot) => ({
        ...slot,
        collageOrder: movedPosition(slot.collageOrder ?? slot.id + 1),
      })),
      overrides: arrangement.overrides.map((override) => ({ ...override, slot: movedPosition(override.slot) })),
    });
    setDraggedPosition(null);
  }

  async function saveArrangement() {
    if (!arrangement) return;
    setArrangeError("");
    setArrangeStage("saving");
    try {
      const layout = Array.from({ length: collageSlotAspects.length }, () => "");
      for (const slot of arrangement.slots) {
        if (slot.backendId) layout[(slot.collageOrder ?? slot.id + 1) - 1] = String(slot.backendId);
      }
      const next = await adminApi<CmsContent>("/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: {
          [collageLayoutKey]: layout,
          "publikasi.collage.overrides": arrangement.overrides.map((override) => ({ ...override, slot: String(override.slot) })),
        } }),
      });
      setContent(next);
      setArrangement(null);
      setArrangeStage("idle");
      setNotice("Susunan kolase berhasil disimpan dan akan tampil sama di halaman publik.");
    } catch (error) {
      setArrangeError((error as Error).message);
      setArrangeStage("error");
    }
  }

  return (
    <section aria-labelledby="collage-preview-heading">
      <div className="mb-6 flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <div>
          <h3 id="collage-preview-heading" className="text-lg font-semibold text-primary">
            Susun kolase foto
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Susunan ini sama dengan kolase yang muncul di halaman publik.
          </p>
        </div>
        {(slots.length > 0 || collage.photoOverrides.length > 0) && !loading && !error && !isArranging && !photo && (
          <button
            type="button"
            onClick={() => {
              setNotice("");
              setArrangeError("");
              setArrangeStage("idle");
              setArrangement({ slots, overrides: collage.photoOverrides });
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
      <LayoutGroup>
        <div className="relative grid [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:self-start">
          <AnimatePresence initial={false}>
            {!photo && (
              <motion.div key="mosaic" exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : 0.18 }}>
                <PublicationMosaic
                  compact
                  sharedEditLayout={!reduced}
                  slots={visibleSlots}
                  text={collage.text}
                  photoOverrides={visibleOverrides}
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
              </motion.div>
            )}
          </AnimatePresence>
          {photo && (
            <CollagePhotoEditor
              key={photo.id}
              slot={photo}
              saveSlotPhoto={saveSlotPhoto}
              onClose={() => setPhoto(null)}
              onSaved={() => {
                setPhoto(null);
                setNotice("Foto kolase berhasil disimpan ke backend.");
              }}
            />
          )}
        </div>
      </LayoutGroup>
      {!loading && !error && !slots.length && !collage.photoOverrides.length && (
        <p className="mt-5 text-center text-sm text-slate-500">
          Unggah foto melalui publikasi kegiatan terlebih dahulu. Foto yang tersimpan akan otomatis muncul sebagai slot kolase di sini.
        </p>
      )}
      {arrangement && (
        <section className="mt-6 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-semibold text-slate-900">Urutan slot kolase</h4>
              <p className="mt-1 text-sm text-slate-500">
                Seret foto langsung ke kotak kolase di atas, termasuk kotak yang masih kosong.
              </p>
            </div>
            <span className="text-xs font-medium text-primary">{new Set([...arrangement.slots.map((slot) => slot.collageOrder ?? slot.id + 1), ...arrangement.overrides.map((override) => override.slot)]).size} foto</span>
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
              onClick={() => setArrangement(null)}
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
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const reduced = useReducedMotion();
  const frame =
    slot.aspect === 1
      ? ([1, 1] as const)
      : ([Math.round(slot.aspect * 10), 10] as const);

  async function save(path: string) {
    await saveSlotPhoto(slot, path);
    onSaved();
  }

  return (
    <div className="relative z-10 grid items-start gap-4 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
      <motion.div
        layoutId={reduced ? undefined : `edit-collage-${slot.id + 1}`}
        className="relative w-36 overflow-hidden rounded-2xl bg-blue-50 md:w-full"
        style={{ aspectRatio: slot.aspect }}
      >
        <Image src={mediaUrl(slot.image)} alt={slot.caption || ""} fill unoptimized sizes="224px" className="object-cover" />
      </motion.div>
      <InlineEditorPanel>
        <section
          aria-labelledby="crop-title"
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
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
            src={mediaUrl(slot.image)}
            frame={frame}
            folder="collage"
            onBusyChange={setBusy}
            onApply={save}
            hidePreview
          />
        </section>
      </InlineEditorPanel>
    </div>
  );
}
