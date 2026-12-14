"use client";

import Image from "next/image";
import { Upload } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { PhotoCropCanvas } from "./CropPreview";
import { uploadPhoto } from "@/lib/gallery-api";
import { cropBlob, cropGeometry, decodePhoto, checkPhotoSize, PHOTO_ACCEPT } from "@/lib/image-crop";
import type { CropConfig } from "@/types/gallery";

const moveButton = "rounded-md border border-slate-200 px-2 py-1 text-xs font-medium disabled:opacity-40";

export function usePhotoUnloadWarning(transferring: boolean) {
  useEffect(() => {
    if (!transferring) return;
    function warnBeforeLeaving(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warnBeforeLeaving);
    return () => window.removeEventListener("beforeunload", warnBeforeLeaving);
  }, [transferring]);
}

const centeredCrop: CropConfig = { zoom: 1, x: 0, y: 0 };
const mediaStatus = {
  reading: "Memuat foto…",
  preparing: "Menyiapkan foto…",
  uploading: "Mengunggah…",
  compressing: "Mengompres…",
  saving: "Menyimpan foto…",
  success: "Berhasil diunggah",
} as const;
const cropArrowOffsets: Partial<Record<string, [number, number]>> = {
  ArrowLeft: [-8, 0],
  ArrowRight: [8, 0],
  ArrowUp: [0, -8],
  ArrowDown: [0, 8],
};

function shiftCropPosition(position: number, delta: number, overflow: number) {
  if (overflow <= 0) return position;
  return Math.max(-100, Math.min(100, position + (200 * delta) / overflow));
}

export type PhotoFrame = readonly [width: number, height: number];

export default function AdminPhotoField({
  src, onApply, frame, position, folder = "site-content", disabled = false, onBusyChange, onCropPendingChange, children, dropZone = false, hidePreview = false,
}: {
  src: string;
  hidePreview?: boolean;
  onApply: (path: string) => void | Promise<void>;
  frame?: PhotoFrame;
  position?: string;
  folder?: string;
  disabled?: boolean;
  onBusyChange?: (busy: boolean) => void;
  onCropPendingChange?: (pending: boolean) => void;
  children?: ReactNode;
  dropZone?: boolean;
}) {
  const [dragging, setDragging] = useState(false);
  const [stage, setStage] = useState<keyof typeof mediaStatus | null>(null);
  const [error, setError] = useState("");
  const [cropPhoto, setCropPhoto] = useState<{ blob: Blob; image: HTMLImageElement }>();
  const [crop, setCrop] = useState(centeredCrop);
  const cropDragPoint = useRef<{ x: number; y: number } | null>(null);
  const uploadedCrop = useRef<{ blob: Blob; crop: CropConfig; aspect: number; path: string } | null>(null);
  const cropHelpId = useId();
  const transferring = stage === "preparing" || stage === "uploading" || stage === "compressing" || stage === "saving";
  const busy = transferring || stage === "reading";
  const inactive = busy || disabled;
  const hasPendingCrop = Boolean(cropPhoto);
  const showCrop = hasPendingCrop && !transferring;

  usePhotoUnloadWarning(transferring);

  useEffect(() => {
    onBusyChange?.(busy);
    return () => onBusyChange?.(false);
  }, [busy, onBusyChange]);

  useEffect(() => {
    onCropPendingChange?.(hasPendingCrop);
    return () => onCropPendingChange?.(false);
  }, [hasPendingCrop, onCropPendingChange]);

  useEffect(() => {
    if (stage !== "success") return;
    const timer = window.setTimeout(() => setStage(null), 2100);
    return () => window.clearTimeout(timer);
  }, [stage]);

  function panCrop(canvas: HTMLCanvasElement, deltaX: number, deltaY: number) {
    if (!cropPhoto || inactive) return;
    const { width, height } = canvas.getBoundingClientRect();
    const { naturalWidth, naturalHeight } = cropPhoto.image;
    setCrop((current) => {
      const rect = cropGeometry(naturalWidth, naturalHeight, width, height, current);
      return {
        ...current,
        x: shiftCropPosition(current.x, deltaX, rect.width - width),
        y: shiftCropPosition(current.y, deltaY, rect.height - height),
      };
    });
  }

  async function startCrop(source: Blob | string) {
    setError("");
    setStage("reading");
    try {
      let blob: Blob;
      let initialCrop = centeredCrop;
      if (typeof source === "string") {
        const response = await fetch(source);
        if (!response.ok) throw new Error("Foto saat ini tidak bisa dimuat.");
        blob = await response.blob();
        if (position && /^\d{1,3}% \d{1,3}%$/.test(position)) {
          const [x, y] = position.split(" ").map(Number.parseFloat);
          initialCrop = { zoom: 1, x: 100 - 2 * x, y: 100 - 2 * y };
        }
      } else {
        blob = source;
      }
      checkPhotoSize(blob);
      setCropPhoto({ blob, image: await decodePhoto(blob) });
      setCrop(initialCrop);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Foto tidak bisa dimuat.");
    } finally {
      setStage(null);
    }
  }

  async function applyCrop() {
    if (!cropPhoto || inactive) return;
    setStage("preparing");
    setError("");
    try {
      const priorUpload = uploadedCrop.current;
      let path = priorUpload?.blob === cropPhoto.blob && priorUpload.crop === crop && priorUpload.aspect === aspect
        ? priorUpload.path
        : undefined;
      if (!path) {
        const photo = await cropBlob(cropPhoto.blob, crop, aspect);
        path = await uploadPhoto(photo, folder, setStage);
        uploadedCrop.current = { blob: cropPhoto.blob, crop, aspect, path };
      }
      setStage("saving");
      await onApply(path);
      uploadedCrop.current = null;
      setCropPhoto(undefined);
      setStage("success");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Foto gagal diunggah.");
      setStage(null);
    }
  }

  const aspect = frame ? frame[0] / frame[1] : cropPhoto ? cropPhoto.image.naturalWidth / cropPhoto.image.naturalHeight : 1;
  const canvasWidth = Math.max(1, Math.round(480 * Math.min(1, aspect)));
  const canvasHeight = Math.max(1, Math.round(480 * Math.min(1, 1 / aspect)));
  const cropLabel = frame ? "Pratinjau crop " + frame.join(":") : "Pratinjau crop";
  const uploadLabel = src || showCrop ? "Ganti gambar" : "Unggah gambar";
  return (
    <div className="mt-2 flex flex-wrap items-start gap-3">
      {src && !showCrop && !hidePreview && (
        <Image src={src} alt="Pratinjau foto" width={144} height={frame ? Math.round(144 / aspect) : 144} unoptimized
          className={"w-28 rounded-lg border border-slate-200 bg-white " + (frame ? "object-cover" : "max-h-32 object-contain")}
          style={{ aspectRatio: frame ? aspect : undefined, height: frame ? "auto" : undefined, objectPosition: position }} />
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <label
            onDragOver={dropZone ? (event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = inactive ? "none" : "copy";
              if (!inactive) setDragging(true);
            } : undefined}
            onDragLeave={dropZone ? (event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
            } : undefined}
            onDrop={dropZone ? (event) => {
              event.preventDefault();
              setDragging(false);
              if (inactive) return;
              const files = event.dataTransfer.files;
              if (files.length !== 1 || !PHOTO_ACCEPT.split(",").includes(files[0].type)) {
                setError("Seret satu gambar JPG, PNG, WebP, atau GIF.");
                return;
              }
              void startCrop(files[0]);
            } : undefined}
            className={`relative grid items-center overflow-hidden rounded-lg border px-3 py-1.5 text-sm font-semibold focus-within:ring-2 focus-within:ring-primary/30 ${transferring ? "cursor-wait border-red-200 bg-red-50 text-red-700" : "cursor-pointer border-slate-300 bg-white text-primary"} ${dropZone ? "w-full justify-items-center gap-2 border-dashed py-5 text-center" : ""} ${dragging ? "border-primary bg-blue-50" : ""}`}>
            <span aria-hidden="true" className={`col-start-1 row-start-1 ${stage === "success" ? "opacity-0 motion-safe:animate-[media-label-in_2.1s_ease_both]" : ""}`}>
              {dropZone && <Upload className="mx-auto mb-2" size={22} />}
              {busy && stage ? mediaStatus[stage] : dropZone
                ? src ? "Ganti gambar · seret atau klik" : "Seret gambar ke sini atau klik untuk memilih"
                : uploadLabel}
            </span>
            {stage === "success" && (
              <span aria-hidden="true" className="col-start-1 row-start-1 text-emerald-700 before:absolute before:inset-0 before:bg-emerald-500/10 before:content-[''] motion-safe:animate-[media-status-out_2.1s_ease_both]">
                {mediaStatus.success}
              </span>
            )}
            <input aria-label={uploadLabel} type="file" accept={PHOTO_ACCEPT}
              onChange={(event) => {
                const selected = event.target.files?.[0];
                event.target.value = "";
                if (selected) void startCrop(selected);
              }} disabled={inactive} className="sr-only" />
          </label>
          <span role="status" className="sr-only">{stage ? mediaStatus[stage] : ""}</span>
          {src && !showCrop && (
            <button type="button" className={moveButton} disabled={inactive} onClick={() => void startCrop(src)}>
              Atur crop
            </button>
          )}
        </div>
        {transferring && <p className="text-xs font-medium text-red-700">Jangan refresh atau tutup halaman selama proses ini.</p>}
        {cropPhoto && showCrop ? (
          <div className="grid gap-4 rounded-lg border border-slate-200 bg-white p-3 sm:grid-cols-[minmax(0,9rem)_minmax(0,1fr)]">
            <PhotoCropCanvas
              image={cropPhoto.image}
              crop={crop}
              width={canvasWidth}
              height={canvasHeight}
              aria-label={cropLabel}
              style={{ width: Math.min(144, 208 * aspect), height: "auto" }}
              aria-describedby={cropHelpId}
              tabIndex={inactive ? -1 : 0}
              onPointerDown={(event) => {
                if (inactive || event.button !== 0 || !event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                cropDragPoint.current = { x: event.clientX, y: event.clientY };
              }}
              onPointerMove={(event) => {
                const previous = cropDragPoint.current;
                if (!previous || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                cropDragPoint.current = { x: event.clientX, y: event.clientY };
                panCrop(event.currentTarget, event.clientX - previous.x, event.clientY - previous.y);
              }}
              onLostPointerCapture={() => { cropDragPoint.current = null; }}
              onKeyDown={(event) => {
                const offset = cropArrowOffsets[event.key];
                if (!offset || inactive) return;
                event.preventDefault();
                panCrop(event.currentTarget, ...offset);
              }}
              className={`max-h-52 max-w-full self-start touch-none select-none rounded-lg bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary ${busy ? "cursor-wait" : "cursor-grab active:cursor-grabbing"}`}
            />
            <div className="min-w-0 space-y-2">
              <p className="text-sm font-semibold">{cropLabel}</p>
              <p id={cropHelpId} className="text-xs text-slate-600">Seret foto atau gunakan tombol panah untuk mengatur posisi.</p>
              <label className="block text-xs font-medium text-slate-700">
                Zoom
                <input type="range" min={1} max={3} step={0.01} value={crop.zoom} disabled={inactive}
                  onChange={(event) => setCrop({ ...crop, zoom: Number(event.target.value) })}
                  className="block w-full accent-primary" />
              </label>
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className={moveButton} disabled={inactive} onClick={() => setCrop(centeredCrop)}>Reset</button>
                <button type="button" className={moveButton} disabled={inactive} onClick={() => { setCropPhoto(undefined); setError(""); }}>Batal</button>
                <button type="button" className={`${moveButton} bg-primary text-white`} disabled={inactive} onClick={() => void applyCrop()}>Gunakan hasil crop</button>
              </div>
            </div>
          </div>
        ) : children}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
    </div>
  );
}
