"use client";

import AdminSectionTitle from "./AdminSectionTitle";

import { useEffect, useId, useState } from "react";
import { Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { announcementKey, getAnnouncement } from "@/lib/announcement";
import { cmsLink, cmsMediaUrl, type CmsContent } from "@/lib/site-content";
import AdminPhotoField from "./AdminPhotoField";

export default function AdminAnnouncement() {
  const formId = useId();
  const [draft, setDraft] = useState<ReturnType<typeof getAnnouncement>>();
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingCrop, setPendingCrop] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi<CmsContent>("/site-content")
      .then((content) => { if (active) setDraft(getAnnouncement(content)); })
      .catch((failure: Error) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, []);

  async function save() {
    if (!draft || uploading || saving || pendingCrop) return;
    setError("");
    setSaved(false);
    const link = cmsLink(draft.link);
    if (draft.link.trim() && (!link || !/^(?:https?:\/\/|\/(?!\/))/i.test(link))) {
      setError("Masukkan tautan HTTP, HTTPS, atau halaman website seperti /spmb.");
      return;
    }
    if (draft.enabled && !draft.image) {
      setError("Unggah gambar sebelum mengaktifkan pengumuman.");
      return;
    }
    setSaving(true);
    try {
      const content = await adminApi<CmsContent>("/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: { [announcementKey]: { ...draft, link } } }),
      });
      setDraft(getAnnouncement(content));
      setSaved(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Pengumuman gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  function edit(patch: Partial<ReturnType<typeof getAnnouncement>>) {
    setDraft((current) => current && { ...current, ...patch });
    setSaved(false);
  }

  return (
    <section className="space-y-5">
      <AdminSectionTitle>Pengumuman</AdminSectionTitle>
      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        {draft && (
          <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              role="switch"
              aria-label="Tampilkan pengumuman"
              aria-checked={draft.enabled}
              disabled={saving || uploading}
              onClick={() => edit({ enabled: !draft.enabled })}
              className="group inline-flex min-h-10 items-center gap-2 rounded-lg px-1 text-sm font-semibold text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50"
            >
              <span aria-hidden="true">{draft.enabled ? "Aktif" : "Nonaktif"}</span>
              <span aria-hidden="true" className="relative h-6 w-11 rounded-full bg-slate-400 transition-colors group-aria-checked:bg-primary motion-reduce:transition-none">
                <span className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform group-aria-checked:translate-x-5 motion-reduce:transition-none" />
              </span>
            </button>
            <button type="submit" form={formId} disabled={saving || uploading || pendingCrop}
              className="min-h-10 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition enabled:hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50">
              {saving ? "Menyimpan…" : "Simpan perubahan"}
            </button>
          </div>
        )}
        {!draft && !error && <p role="status">Memuat pengumuman…</p>}
        {draft && (
          <>
            <div>
              <h3 className="text-sm font-semibold">Gambar pengumuman</h3>
              <AdminPhotoField
                src={cmsMediaUrl(draft.image)}
                folder="announcements"
                onApply={(image) => edit({ image })}
                onBusyChange={setUploading} onCropPendingChange={setPendingCrop}
                disabled={saving}
                dropZone
              >
                {draft.image && (
                  <button
                    type="button"
                    disabled={saving || uploading || pendingCrop}
                    onClick={() => {
                      edit({ image: "", enabled: false });
                      setError("");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 disabled:opacity-50"
                  >
                    <Trash2 aria-hidden="true" size={16} /> Hapus gambar
                  </button>
                )}
              </AdminPhotoField>
            </div>
            <form id={formId} onSubmit={(event) => { event.preventDefault(); void save(); }}>
              <fieldset disabled={saving || uploading} className="grid gap-4">
                <label className="text-sm font-semibold">
                  Deskripsi gambar
                  <input value={draft.description} onChange={(event) => edit({ description: event.target.value })}
                    maxLength={300} placeholder="Ringkasan pengumuman untuk pembaca layar"
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" />
                </label>
                <label className="text-sm font-semibold">
                  Tautan (opsional)
                  <input value={draft.link} onChange={(event) => edit({ link: event.target.value })}
                    maxLength={2048} placeholder="/spmb"
                    className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 font-normal" />
                </label>
              </fieldset>
            </form>
          </>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {saved && <p role="status" className="text-sm text-emerald-700">Pengumuman tersimpan.</p>}
      </div>
    </section>
  );
}
