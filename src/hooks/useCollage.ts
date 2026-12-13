"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  collageSlotAspects,
  collageTextKey,
  defaultCollageText,
  parseCollageText,
  type CollageSlot,
  type CollageText,
} from "@/lib/collage-settings";
import { fetchAll, mediaUrl, type NewsRecord } from "@/lib/gallery-api";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("collage-text-updated", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("collage-text-updated", onChange);
  };
}
function textSnapshot() {
  try {
    return localStorage.getItem(collageTextKey);
  } catch {
    return null;
  }
}

export function useCollageText() {
  const raw = useSyncExternalStore(subscribe, textSnapshot, () => null);
  const text = raw ? parseCollageText(raw) : defaultCollageText;
  function saveText(next: CollageText) {
    localStorage.setItem(collageTextKey, JSON.stringify(next));
    window.dispatchEvent(new Event("collage-text-updated"));
  }
  return { text, saveText };
}

export function useCollage(enabled = true, photoIds?: string[]) {
  const selection = photoIds?.join(",") || "";
  const [slots, setSlots] = useState<CollageSlot[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  useEffect(() => {
    const refreshAfterGalleryChange = () => reload();
    window.addEventListener("gallery-collage-updated", refreshAfterGalleryChange);
    return () => {
      window.removeEventListener(
        "gallery-collage-updated",
        refreshAfterGalleryChange,
      );
    };
  }, [reload]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void Promise.resolve()
      .then(() => {
        if (!active) return [];
        setLoading(true);
        setError("");
        return fetchAll<NewsRecord>("/api/content/news", false);
      })
      .then((records) => {
        if (!active) return;
        const photos = records
          .flatMap((record) =>
            (record.galleries || []).map((photo) => ({
              ...photo,
              newsId: record.news_id,
              fallbackCaption: record.title,
            })),
          )
          .sort(
            (first, second) =>
              (first.collage_order ?? Number.MAX_SAFE_INTEGER) -
              (second.collage_order ?? Number.MAX_SAFE_INTEGER),
          );
        const selected = selection
          ? [...new Set(selection.split(","))].flatMap((id) => photos.filter((photo) => String(photo.gallery_id) === id))
          : photos;
        const capacity = collageSlotAspects.length;
        const placed = new Map<number, (typeof photos)[number]>();
        const unplaced: typeof photos = [];
        for (const photo of selected) {
          const position = photo.collage_order;
          if (!selection && typeof position === "number" && Number.isInteger(position) &&
              position >= 1 && position <= capacity && !placed.has(position)) {
            placed.set(position, photo);
          } else {
            unplaced.push(photo);
          }
        }
        for (let position = 1, index = 0; position <= capacity && index < unplaced.length; position++) {
          if (!placed.has(position)) placed.set(position, unplaced[index++]);
        }
        setSlots(
          Array.from(placed, ([position, photo]) => ({
            id: position - 1,
            image: mediaUrl(photo.image_url),
            aspect: collageSlotAspects[position - 1],
            backendId: photo.gallery_id,
            newsId: photo.newsId,
            isCover: photo.is_cover,
            caption: photo.caption || photo.fallbackCaption,
            collageOrder: position,
          })).sort((first, second) => first.collageOrder - second.collageOrder),
        );
      })
      .catch((error: Error) => {
        if (active) setError(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [enabled, revision, selection]);
  function updateSlot(next: CollageSlot) {
    setSlots((current) =>
      current.map((slot) => slot.backendId === next.backendId ? { ...slot, image: next.image } : slot),
    );
  }
  function replaceSlots(next: CollageSlot[]) {
    setSlots(next);
  }
  return { slots, loading, error, reload, updateSlot, replaceSlots };
}
