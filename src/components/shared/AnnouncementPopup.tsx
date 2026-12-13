"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const seenKey = "widya-darma:announcement-seen";
let shownInDocument = false;

export default function AnnouncementPopup({ image, description, link }: {
  image: string;
  description: string;
  link: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element || shownInDocument) return;
    try {
      if (sessionStorage.getItem(seenKey)) return;
    } catch {
      // The in-memory flag covers navigation when storage is unavailable.
    }
    if (!element.open) element.showModal();
    shownInDocument = true;
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      // The dialog can still be dismissed without storage.
    }
  }, []);

  function close() {
    dialog.current?.close();
  }

  const picture = (
    <Image src={image} alt={description || "Pengumuman SMA Widya Darma"} width={720} height={720}
      unoptimized className="mx-auto max-h-[75dvh] w-auto max-w-full rounded-xl object-contain" />
  );

  return (
    <dialog ref={dialog} aria-label="Pengumuman SMA Widya Darma"
      className="m-auto max-h-[92dvh] w-max max-w-[min(92vw,720px)] rounded-2xl bg-white p-3 shadow-2xl backdrop:bg-slate-950/60">
      <div className="mb-2 flex justify-end">
        <button type="button" aria-label="Tutup pengumuman" onClick={close}
          className="rounded-full border border-slate-200 p-2 text-primary hover:bg-slate-50">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {link ? <a href={link} onClick={close} className="block">{picture}</a> : picture}
    </dialog>
  );
}
