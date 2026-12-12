"use client";

import { useEffect, useState, type FormEvent } from "react";
import { adminApi } from "@/lib/admin-api";

type KnowledgeInput = {
  title: string;
  category: string;
  content: string;
  is_active: boolean;
};
type KnowledgeEntry = KnowledgeInput & { kb_id: number };
type KnowledgePage = { data: KnowledgeEntry[]; current_page: number; last_page: number };
const initial: KnowledgeInput = { title: "", category: "", content: "", is_active: true };
const fieldClass = "mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm";

export default function AdminKnowledgeBase() {
  const [entries, setEntries] = useState<KnowledgePage | null>(null);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [form, setForm] = useState<KnowledgeInput>(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [removing, setRemoving] = useState<KnowledgeEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    adminApi<KnowledgePage>(`/knowledge-bases?page=${page}`)
      .then((data) => { if (active) setEntries(data); })
      .catch((failure: Error) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [page, revision]);

  function resetForm() {
    setEditing(null);
    setForm(initial);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await adminApi<KnowledgeEntry>(editing === null ? "/knowledge-bases" : `/knowledge-bases/${editing}`, {
        method: editing === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      resetForm();
      if (editing === null) setPage(1);
      setRevision((current) => current + 1);
      setMessage("Materi Tanya AI tersimpan.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Materi gagal disimpan.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!removing) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await adminApi<null>(`/knowledge-bases/${removing.kb_id}`, { method: "DELETE" });
      if (editing === removing.kb_id) resetForm();
      setRemoving(null);
      if (entries?.data.length === 1 && page > 1) setPage(page - 1);
      setRevision((current) => current + 1);
      setMessage("Materi Tanya AI dihapus.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Materi gagal dihapus.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-bold">Basis pengetahuan Tanya AI</h2>
        <p className="text-sm text-slate-600">Tambahkan materi resmi dan pilih apakah materi dapat digunakan dalam jawaban.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      {entries && (
        <div className="space-y-2">
          {entries.data.length === 0 && <p className="text-sm text-slate-600">Belum ada materi.</p>}
          {entries.data.map((entry) => (
            <div key={entry.kb_id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3">
              <div>
                <p className="text-sm font-semibold">{entry.title}</p>
                <p className="text-xs text-slate-600">{entry.category} · {entry.is_active ? "Aktif" : "Nonaktif"}</p>
              </div>
              <div className="flex gap-2">
                <button disabled={busy} type="button" onClick={() => {
                  setEditing(entry.kb_id);
                  setForm({ title: entry.title, category: entry.category, content: entry.content, is_active: entry.is_active });
                }} className="text-sm font-semibold text-primary">Edit</button>
                <button disabled={busy} type="button" onClick={() => setRemoving(entry)} className="text-sm font-semibold text-red-700">Hapus</button>
              </div>
            </div>
          ))}
          {entries.last_page > 1 && (
            <div className="flex items-center gap-3 text-sm">
              <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="text-primary disabled:opacity-40">Sebelumnya</button>
              <span>{entries.current_page} / {entries.last_page}</span>
              <button type="button" disabled={page >= entries.last_page} onClick={() => setPage(page + 1)} className="text-primary disabled:opacity-40">Berikutnya</button>
            </div>
          )}
        </div>
      )}
      {removing && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
          <p>Hapus materi “{removing.title}”?</p>
          <div className="mt-2 flex gap-3">
            <button type="button" disabled={busy} onClick={() => void remove()} className="font-semibold text-red-800">Ya, hapus</button>
            <button type="button" disabled={busy} onClick={() => setRemoving(null)}>Batal</button>
          </div>
        </div>
      )}
      <form onSubmit={save}>
        <fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-bold">{editing === null ? "Tambah materi" : "Edit materi"}</legend>
          <label className="text-sm font-medium">Judul
            <input required maxLength={255} className={fieldClass} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </label>
          <label className="text-sm font-medium">Kategori
            <input required maxLength={100} className={fieldClass} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
          </label>
          <label className="text-sm font-medium sm:col-span-2">Isi materi
            <textarea required rows={4} className={fieldClass} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} />
          </label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Aktif</label>
          <div className="flex gap-3 sm:col-span-2">
            <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white">{busy ? "Menyimpan…" : "Simpan materi"}</button>
            {editing !== null && <button type="button" onClick={resetForm} className="text-sm">Batal edit</button>}
          </div>
        </fieldset>
      </form>
    </section>
  );
}
