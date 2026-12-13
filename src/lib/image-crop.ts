import type { CropConfig } from "@/types/gallery";

export const MAX_SOURCE_PHOTO_MB = 20;
export const MAX_SOURCE_PHOTO_BYTES = MAX_SOURCE_PHOTO_MB * 1024 * 1024;
export const MAX_UPLOAD_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";

export function checkPhotoSize(blob: Blob) {
  if (blob.size > MAX_SOURCE_PHOTO_BYTES) {
    throw new Error(`Ukuran foto asli maksimal ${MAX_SOURCE_PHOTO_MB} MB.`);
  }
}

export function cropGeometry(
  iw: number,
  ih: number,
  width: number,
  height: number,
  crop: CropConfig,
) {
  const scale = Math.max(width / iw, height / ih) * Math.max(1, crop.zoom);
  const dw = iw * scale,
    dh = ih * scale;
  return {
    width: dw,
    height: dh,
    x:
      (width - dw) / 2 +
      (((dw - width) / 2) * Math.max(-100, Math.min(100, crop.x))) / 100,
    y:
      (height - dh) / 2 +
      (((dh - height) / 2) * Math.max(-100, Math.min(100, crop.y))) / 100,
  };
}

export async function decodePhoto(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const image = new window.Image();
    image.src = url;
    await image.decode();
    return image;
  } catch {
    throw new Error(
      "Format foto tidak dapat dibaca. Gunakan JPG, PNG, WebP, atau GIF.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function cropBlob(
  blob: Blob,
  crop: CropConfig,
  aspect: number,
): Promise<Blob> {
  const image = await decodePhoto(blob);
  const width = Math.max(1, Math.floor(Math.min(1200, 1600 * aspect, image.naturalWidth)));
  const height = Math.max(1, Math.round(width / aspect));
  return encodePhoto(image, width, height, crop);
}

export async function preparePhotoForUpload(blob: Blob): Promise<Blob> {
  checkPhotoSize(blob);
  if (blob.size <= MAX_UPLOAD_PHOTO_BYTES) return blob;

  const image = await decodePhoto(blob);
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  return encodePhoto(
    image,
    Math.max(1, Math.round(image.naturalWidth * scale)),
    Math.max(1, Math.round(image.naturalHeight * scale)),
  );
}

async function encodePhoto(
  image: HTMLImageElement,
  width: number,
  height: number,
  crop?: CropConfig,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Browser tidak mendukung crop foto.");

  while (true) {
    canvas.width = width;
    canvas.height = height;
    const rect = crop
      ? cropGeometry(image.naturalWidth, image.naturalHeight, width, height, crop)
      : { x: 0, y: 0, width, height };
    context.drawImage(image, rect.x, rect.y, rect.width, rect.height);

    for (const quality of [0.85, 0.72, 0.6]) {
      const result = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
      if (result && result.size <= MAX_UPLOAD_PHOTO_BYTES) return result;
      if (result?.type === "image/png") break;
    }

    if (Math.max(width, height) <= 320) break;
    width = Math.max(1, Math.floor(width * 0.75));
    height = Math.max(1, Math.floor(height * 0.75));
  }

  throw new Error("Foto tidak dapat disiapkan di bawah 5 MB. Coba gunakan foto lain.");
}
