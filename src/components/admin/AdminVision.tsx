"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";

const key = "profile.vision.quote";

export default function AdminVision() {
  const [original, setOriginal] = useState("");
  const [vision, setVision] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    adminApi<Record<string, string>>("/site-content?include_profile=1", { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!data[key]) throw new Error();
        setOriginal(data[key]);
        setVision(data[key]);
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage("Visi belum dapat dimuat. Muat ulang halaman.");
      });
    return () => controller.abort();
  }, []);

  async function save() {
    setSaving(true);
    try {
      const result = await adminApi<Record<string, string>>("/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries: { [key]: vision.trim() } }),
      });
      setOriginal(result[key]);
      setVision(result[key]);
      setMessage("Visi diperbarui untuk profil sekolah dan Tanya AI.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menyimpan visi.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <label htmlFor="vision" className="text-sm font-semibold">Visi sekolah</label>
      <textarea id="vision" maxLength={500} rows={3} value={vision} disabled={!original || saving}
        onChange={(event) => { setVision(event.target.value); setMessage(""); }}
        className="my-3 block w-full rounded-xl border border-slate-300 p-3 text-sm" />
      <button type="button" disabled={saving || !vision.trim() || vision.trim() === original}
        onClick={save} className="rounded-xl bg-primary px-4 py-2 text-sm text-white disabled:opacity-50">
        {saving ? "Menyimpan…" : "Simpan visi"}
      </button>
      <p role="status" className="mt-2 text-sm">{message}</p>
    </section>
  );
}
