import { getAdminSession } from "@/lib/admin-auth";
import { cropBlob, preparePhotoForUpload } from "@/lib/image-crop";
import type { GalleryActivity } from "@/types/gallery";

export type SaveStage =
  "idle" | "preparing" | "uploading" | "compressing" | "saving" | "success" | "error";
export const saveStageLabels: Record<SaveStage, string> = {
  idle: "Simpan",
  preparing: "Menyiapkan foto…",
  uploading: "Mengunggah…",
  compressing: "Mengompres…",
  saving: "Menyimpan…",
  success: "Berhasil disimpan",
  error: "Coba lagi",
};

export type GalleryRecord = {
  gallery_id: number;
  title: string;
  image_url: string;
  caption?: string;
  news_id?: number | null;
  is_cover?: boolean;
  collage_order?: number | null;
};
export type NewsRecord = {
  news_id: number;
  title: string;
  slug: string;
  author_name?: string;
  category: string;
  content: string;
  excerpt?: string | null;
  activity_date?: string;
  status?: string;
  created_at?: string;
  image_url?: string;
  galleries?: GalleryRecord[];
};

export function mediaUrl(value: string) {
  if (value.startsWith("/storage/"))
    return `/api/media?path=${encodeURIComponent(value)}`;
  if (/^https?:/.test(value)) {
    const parsed = new URL(value);
    if (parsed.pathname.startsWith("/storage/"))
      return `/api/media?path=${encodeURIComponent(parsed.pathname)}`;
  }
  return value;
}

function sendMultipart(
  path: string,
  method: string,
  headers: Headers,
  body: FormData,
  onUploadComplete: () => void,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open(method, path);
    headers.forEach((value, key) => request.setRequestHeader(key, value));
    request.upload.addEventListener("load", onUploadComplete);
    request.addEventListener("load", () => resolve(new Response(request.responseText || null, { status: request.status })));
    request.addEventListener("error", () => reject(new Error("Upload gagal.")));
    request.addEventListener("abort", () => reject(new Error("Upload dibatalkan.")));
    request.send(body);
  });
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { onUploadComplete?: () => void } = {},
  authenticated = true,
): Promise<T> {
  const { onUploadComplete, ...request } = init;
  const headers = new Headers(request.headers);
  headers.set("Accept", "application/json");
  if (authenticated) {
    const session = getAdminSession();
    if (!session)
      throw new Error("Sesi admin berakhir. Silakan login kembali.");
    headers.set("Authorization", `${session.tokenType} ${session.token}`);
  }
  let response: Response;
  try {
    response = onUploadComplete && request.body instanceof FormData
      ? await sendMultipart(path, request.method ?? "POST", headers, request.body, onUploadComplete)
      : await fetch(path, { ...request, headers, cache: "no-store" });
  } catch {
    throw new Error("Koneksi terputus. Periksa backend dan coba lagi.");
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || payload?.success === false) {
    const details = payload?.errors
      ? Object.values(payload.errors).flat().join(" ")
      : "";
    throw new Error(
      details || payload?.message || `Permintaan gagal (${response.status}).`,
    );
  }
  return payload?.data as T;
}

const pendingLists = new Map<string, Promise<unknown[]>>();

export function fetchAll<T>(path: string, authenticated = true): Promise<T[]> {
  const identity = authenticated
    ? getAdminSession()?.token || "no-session"
    : "public";
  const key = `${path}\u0000${identity}`;
  const pending = pendingLists.get(key);
  if (pending) return pending as Promise<T[]>;
  const request = fetchAllPages<T>(path, authenticated);
  pendingLists.set(key, request);
  const cleanup = () => {
    if (pendingLists.get(key) === request) pendingLists.delete(key);
  };
  void request.then(cleanup, cleanup);
  return request;
}

async function fetchAllPages<T>(
  path: string,
  authenticated = true,
): Promise<T[]> {
  const result: T[] = [];
  for (let page = 1; page <= 100; page++) {
    const data = await apiRequest<{ data: T[]; last_page: number }>(
      `${path}${path.includes("?") ? "&" : "?"}per_page=50&page=${page}`,
      {},
      authenticated,
    );
    if (!data || !Array.isArray(data.data))
      throw new Error("Format daftar dari backend tidak valid.");
    result.push(...data.data);
    if (page >= data.last_page) return result;
  }
  throw new Error("Daftar terlalu panjang. Persempit data dari backend.");
}

export function fromNews(record: NewsRecord): GalleryActivity {
  const photos = (record.galleries || []).map((photo, index) => ({
    id: String(photo.gallery_id),
    url: mediaUrl(photo.image_url),
    storedUrl: photo.image_url,
    caption: photo.caption || "",
    order: index + 1,
  }));
  if (!photos.length && record.image_url)
    photos.push({
      id: `cover-${record.news_id}`,
      url: mediaUrl(record.image_url),
      storedUrl: record.image_url,
      caption: record.title,
      order: 1,
    });
  const cover = record.galleries?.find((photo) => photo.is_cover);
  return {
    id: String(record.news_id),
    backendId: record.news_id,
    title: record.title,
    slug: record.slug,
    authorName: record.author_name || "",
    category: record.category || "Galeri Kegiatan",
    content: record.content,
    excerpt: record.excerpt ?? undefined,
    date: record.activity_date || "",
    photos,
    coverPhotoId: cover ? String(cover.gallery_id) : photos[0]?.id || "",
    cropConfig: { zoom: 1, x: 0, y: 0 },
    status: record.status === "Dalam tinjauan" ? record.status :
      ["Terbit", "published"].includes(record.status || "") ? "Terbit" : "Draf",
    createdAt: record.created_at,
  };
}

export async function uploadPhoto(
  blob: Blob,
  folder = "gallery",
  onStage?: (stage: "uploading" | "compressing") => void,
): Promise<string> {
  const photo = await preparePhotoForUpload(blob);
  const extension = photo.type.split("/")[1] || "png";
  const form = new FormData();
  form.set("folder", folder);
  form.set("file", photo, `foto.${extension}`);
  const uploadStarted = performance.now();
  let compressionFeedback: Promise<void> | undefined;
  const showCompression = onStage && (() => {
    // Keep fast uploads readable without delaying the request itself.
    compressionFeedback ??= new Promise<void>((resolve) => {
      setTimeout(() => {
        onStage("compressing");
        setTimeout(resolve, 400);
      }, Math.max(0, 300 - (performance.now() - uploadStarted)));
    });
    return compressionFeedback;
  });
  onStage?.("uploading");
  try {
    const result = await apiRequest<{ path: string }>("/api/admin/upload", {
      method: "POST",
      body: form,
      onUploadComplete: showCompression,
    });
    if (!result?.path?.startsWith("/storage/"))
      throw new Error("Backend tidak mengembalikan alamat foto yang valid.");
    const check = await fetch(mediaUrl(result.path), { cache: "no-store" });
    if (!check.ok) throw new Error(await check.text());
    await showCompression?.();
    return result.path;
  } finally {
    // Let queued feedback finish before the caller shows success or an error.
    await compressionFeedback;
  }
}

export async function saveNews(
  activity: GalleryActivity,
  onStage: (stage: SaveStage) => void,
): Promise<GalleryActivity> {
  onStage("preparing");
  const cover =
    activity.photos.find((photo) => photo.id === activity.coverPhotoId) ||
    activity.photos[0];
  const ordered = cover
    ? [cover, ...activity.photos.filter((photo) => photo.id !== cover.id)]
    : [];
  const photos: { id?: number; url: string; caption: string; order: number }[] = [];
  const updatePhotos = !activity.backendId || activity.photosChanged !== false;
  for (const [index, photo] of (updatePhotos ? ordered : []).entries()) {
    const crop = photo.cropConfig;
    const changedCrop = crop && (crop.zoom !== 1 || crop.x !== 0 || crop.y !== 0);
    const id = /^\d+$/.test(photo.id) ? Number(photo.id) : undefined;
    if (photo.storedUrl && !changedCrop) {
      photos.push({ id, url: photo.storedUrl, caption: photo.caption || "", order: index + 1 });
      continue;
    }
    onStage("preparing");
    const response = await fetch(photo.url);
    if (!response.ok)
      throw new Error(
        "Salah satu foto tidak dapat dibaca. Pilih ulang foto tersebut.",
      );
    let blob = await response.blob();
    if (index === 0 || changedCrop) {
      blob = await cropBlob(
        blob,
        crop || activity.cropConfig,
        16 / 10,
      );
    }
    onStage("uploading");
    photos.push({
      id,
      url: await uploadPhoto(blob, "gallery", onStage),
      caption: photo.caption || "",
      order: index + 1,
    });
  }
  onStage("saving");
  const record = await apiRequest<NewsRecord>(
    `/api/admin/news${activity.backendId ? `/${activity.backendId}` : ""}`,
    {
      method: activity.backendId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: activity.title,
        author_name: activity.authorName,
        category: activity.category,
        activity_date: activity.date,
        content: activity.content,
        excerpt: activity.excerpt?.trim() || null,
        status: activity.status,
        ...(updatePhotos && {
          image_url: photos[0]?.url,
          crop_config: { zoom: 1, x: 0, y: 0 },
          photos,
        }),
      }),
    },
  );
  return fromNews(record);
}
