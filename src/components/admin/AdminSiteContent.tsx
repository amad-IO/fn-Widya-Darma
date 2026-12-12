"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent } from "react";
import { adminApi } from "@/lib/admin-api";
import { uploadPhoto } from "@/lib/gallery-api";
import { cmsMediaUrl, type CmsContent, type CmsField, type CmsValue } from "@/lib/site-content";
import { siteContentGroups } from "@/lib/site-content-registry";
import type { SpmbInfo } from "@/types/spmb";

const inputClass = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900";
const moveButton = "rounded-md border border-slate-200 px-2 py-1 text-xs font-medium disabled:opacity-40";
export type ContentChoice = { value: string; label: string };

const previewRoutes: Record<string, string> = {
  beranda: "/",
  profil: "/profil",
  guru: "/guru",
  spmb: "/spmb",
  publikasi: "/publikasi",
  "tanya-ai": "/tanya-ai",
  kontak: "/kontak",
  "visi-misi": "/visi-misi",
  "struktur-organisasi": "/struktur-organisasi",
  ekstrakurikuler: "/ekstrakurikuler",
  berita: "/berita",
  kegiatan: "/kegiatan",
  galeri: "/galeri",
};

function routeForGroup(id: string) {
  if (id.startsWith("seo-")) return previewRoutes[id.slice(4)] ?? "/";
  if (id.startsWith("spmb-")) return "/spmb";
  if (id.startsWith("publikasi-")) return "/publikasi";
  if (id === "school-contact") return "/kontak";
  if (id === "school-profile") return "/profil";
  if (id === "teacher-directory") return "/guru";
  if (id === "admin-brand") return "/admin/login";
  if (id.startsWith("halaman-")) return previewRoutes[id.slice(8)] ?? "/";
  return previewRoutes[id] ?? "/";
}

function existingAdmissionDraft() {
  try {
    const value = localStorage.getItem("widya_darma_spmb_data");
    const draft = value ? JSON.parse(value) as Partial<SpmbInfo> : null;
    return draft && typeof draft.academicYear === "string" ? draft : null;
  } catch {
    return null;
  }
}

function emptyValue(sample: CmsValue): CmsValue {
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") {
    return Object.fromEntries(Object.entries(sample).map(([key, value]) => [key, emptyValue(value)]));
  }
  if (typeof sample === "number") return 0;
  if (typeof sample === "boolean") return false;
  return "";
}

function propertyLabel(name: string) {
  return name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_-]/g, " ")
    .replace(/^./, (first) => first.toUpperCase());
}

function MediaField({ value, onChange, file }: {
  value: string;
  onChange: (value: string) => void;
  file?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    setUploading(true);
    setError("");
    try {
      if (file) {
        const body = new FormData();
        body.append("file", selected);
        const response = await adminApi<{ path: string }>("/documents", { method: "POST", body });
        onChange(response.path);
      } else {
        onChange(await uploadPhoto(selected, "site-content"));
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unggah gagal.");
    } finally {
      setUploading(false);
    }
  }

  const preview = cmsMediaUrl(value);
  return (
    <div className="space-y-2">
      <input value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} placeholder={file ? "Alamat PDF" : "Alamat gambar"} />
      <label className="inline-flex cursor-pointer items-center rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium">
        {uploading ? "Mengunggah…" : file ? "Unggah PDF" : "Unggah gambar"}
        <input type="file" accept={file ? "application/pdf,.pdf" : "image/jpeg,image/png,image/webp,image/gif"} onChange={upload} disabled={uploading} className="sr-only" />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {preview && !file && (
        <Image src={preview} alt="Pratinjau aset" width={192} height={112} unoptimized className="h-28 w-auto max-w-full rounded-lg border border-slate-200 object-contain" />
      )}
      {preview && file && <a href={preview} target="_blank" rel="noreferrer" className="ml-3 text-sm text-primary underline">Buka dokumen</a>}
    </div>
  );
}

function ValueInput({ value, template, onChange, type, label, choices }: {
  value: CmsValue;
  template: CmsValue;
  onChange: (value: CmsValue) => void;
  type?: CmsField["type"];
  label?: string;
  choices?: ContentChoice[];
}) {
  if (type === "file" || type === "image") {
    return <MediaField file={type === "file"} value={typeof value === "string" ? value : ""} onChange={onChange} />;
  }

  if (Array.isArray(value)) {
    const sample = Array.isArray(template) ? template[0] : undefined;
    function move(index: number, offset: number) {
      const next = [...(value as CmsValue[])];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      onChange(next);
    }
    return (
      <div className="mt-2 space-y-3">
        {value.map((item, index) => (
          <div className="rounded-lg border border-slate-200 p-3" key={index}>
            <div className="mb-2 flex items-center justify-between gap-2 text-xs">
              <span>Entri {index + 1}</span>
              <div className="flex gap-1">
                <button type="button" className={moveButton} disabled={index === 0} onClick={() => move(index, -1)}>Naik</button>
                <button type="button" className={moveButton} disabled={index === value.length - 1} onClick={() => move(index, 1)}>Turun</button>
                <button type="button" className={`${moveButton} text-red-700`} onClick={() => onChange(value.filter((_, position) => position !== index))}>Hapus</button>
              </div>
            </div>
            {choices ? (
              <select
                aria-label={`Pilihan ${index + 1}`}
                className={inputClass}
                value={String(item)}
                onChange={(event) => onChange(value.map((entry, position) => position === index ? event.target.value : entry))}
              >
                <option value="">Pilih entri</option>
                {!choices.some((choice) => choice.value === String(item)) && item && <option value={String(item)}>{String(item)} (entri tidak tersedia)</option>}
                {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
              </select>
            ) : (
              <ValueInput value={item} template={sample ?? item} label={`Entri ${index + 1}`} onChange={(newItem) => onChange(value.map((entry, position) => position === index ? newItem : entry))} />
            )}
          </div>
        ))}
        <button type="button" className="rounded-md border border-blue-200 px-3 py-1.5 text-sm font-semibold text-primary" onClick={() => onChange([...value, emptyValue(sample ?? value[0] ?? "")])}>Tambah entri</button>
      </div>
    );
  }

  if (value && typeof value === "object") {
    const schema = template && typeof template === "object" && !Array.isArray(template) ? template : value;
    const entries = { ...schema, ...value };
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(entries).map(([key, entry]) => (
          <div key={key}>
            <div className="text-xs font-medium text-slate-600">{propertyLabel(key)}</div>
            <ValueInput value={entry} template={schema[key] ?? entry} label={propertyLabel(key)}
              type={typeof entry === "string" && /^(?:image|photo|src|iconImage|imageUrl)$/i.test(key) ? "image" : undefined}
              onChange={(newValue) => onChange({ ...entries, [key]: newValue })} />
          </div>
        ))}
      </div>
    );
  }

  if (typeof value === "boolean" || type === "boolean") {
    return <input type="checkbox" aria-label={label} checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} className="mt-2 size-4" />;
  }
  if (typeof value === "number" || type === "number") {
    return <input type="number" aria-label={label} value={typeof value === "number" ? value : ""} onChange={(event) => onChange(event.target.value === "" ? null : Number(event.target.value))} className={inputClass} />;
  }
  const text = typeof value === "string" ? value : "";
  return type === "textarea" || (!type && text.length > 75)
    ? <textarea aria-label={label} value={text} rows={3} onChange={(event) => onChange(event.target.value)} className={inputClass} />
    : <input aria-label={label} value={text} onChange={(event) => onChange(event.target.value)} className={inputClass} />;
}

export default function AdminSiteContent({ prefixes, choices, canImportAdmission = false }: {
  prefixes?: string[];
  choices?: Record<string, ContentChoice[]>;
  canImportAdmission?: boolean;
}) {
  const groups = prefixes
    ? siteContentGroups.filter((group) => prefixes.some((prefix) => group.id.startsWith(prefix)))
    : siteContentGroups;
  const [selected, setSelected] = useState("");
  const group = groups.find((item) => item.id === selected) ?? groups[0];
  const [saved, setSaved] = useState<CmsContent | null>(null);
  const [pending, setPending] = useState<CmsContent>({});
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [localAdmission, setLocalAdmission] = useState<Partial<SpmbInfo> | null>(null);
  const [preview, setPreview] = useState<"desktop" | "mobile" | null>(null);
  const [previewRevision, setPreviewRevision] = useState(0);
  const isDirty = Object.keys(pending).length > 0;

  useEffect(() => {
    let active = true;
    adminApi<CmsContent>("/site-content")
      .then((data) => {
        if (active) {
          setSaved(data);
          if (canImportAdmission) setLocalAdmission(existingAdmissionDraft());
        }
      })
      .catch((failure: Error) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [refresh, canImportAdmission]);

  async function save() {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const entries = Object.fromEntries(Object.entries(pending).map(([key, value]) => [
        key,
        choices?.[key] && Array.isArray(value) ? Array.from(new Set(value.map(String).filter(Boolean))) : value,
      ]));
      const data = await adminApi<CmsContent>("/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      });
      setSaved(data);
      setPending({});
      setPreviewRevision((current) => current + 1);
      setMessage("Perubahan tersimpan dan sudah tersedia untuk halaman publik.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Konten gagal disimpan.");
    } finally {
      setSaving(false);
    }
  }

  function update(key: string, value: CmsValue) {
    setPending((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  async function importAdmission() {
    if (!localAdmission) return;
    setSaving(true);
    setError("");
    try {
      const draft: CmsContent = {};
      const values = {
        "spmb.period.year": localAdmission.academicYear,
        "spmb.period.status": localAdmission.status === "Buka" ? "Pendaftaran Dibuka" : localAdmission.status,
        "spmb.hero.prefix": localAdmission.headline,
        "spmb.hero.suffix": localAdmission.headline ? "" : undefined,
        "spmb.hero.accent": localAdmission.headline ? "" : undefined,
        "spmb.workflow.intro": localAdmission.subheadline,
        "spmb.help.whatsapp": localAdmission.contactPhone,
        "spmb.help.email": localAdmission.contactEmail,
        "spmb.fees.registration": localAdmission.registrationFee,
      };
      for (const [key, value] of Object.entries(values)) {
        if (typeof value === "string") draft[key] = value;
      }
      if (Array.isArray(localAdmission.waves)) {
        draft["spmb.schedule.rows"] = localAdmission.waves.map((wave) => ({
          gelombang: wave.name, date: wave.period, status: wave.status,
          quota: wave.quota || "", discount: wave.discount || "",
        }));
      }
      if (Array.isArray(localAdmission.requirements)) draft["spmb.requirements.items"] = localAdmission.requirements;
      if (Array.isArray(localAdmission.steps)) draft["spmb.workflow.steps"] = localAdmission.steps.map((step) => ({
        title: step.title, desc: step.description,
      }));
      if (Array.isArray(localAdmission.faq)) draft["spmb.faq.items"] = localAdmission.faq.map((item) => ({
        question: item.question, answer: item.answer,
      }));
      const brochure = localAdmission.brochureUrl;
      if (typeof brochure === "string" && /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(brochure)) {
        draft["spmb.documents.brochure"] = await uploadPhoto(await (await fetch(brochure)).blob(), "site-content");
      } else if (typeof brochure === "string" && brochure) {
        draft["spmb.documents.brochure"] = brochure;
      }
      const registeredKeys = new Set(groups.flatMap((group) => group.fields.map((field) => field.key)));
      setPending((current) => ({
        ...Object.fromEntries(Object.entries(draft).filter(([key]) => registeredKeys.has(key))),
        ...current,
      }));
      setMessage("Draf lama disalin ke editor. Periksa isinya sebelum menyimpan ke website.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Draf lama gagal disalin.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-bold">Editor konten website</h2>
        <p className="mt-1 text-sm text-slate-600">Pilih bagian, ubah isinya, lalu simpan agar perubahan tampil di website.</p>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
      {saved && localAdmission && (
        <button type="button" disabled={saving} className={moveButton} onClick={() => void importAdmission()}>Salin draf SPMB dari browser ini</button>
      )}
      {!saved ? (
        error
          ? <button type="button" className={moveButton} onClick={() => { setError(""); setRefresh((count) => count + 1); }}>Muat ulang</button>
          : <p role="status" className="text-sm text-slate-600">Memuat konten…</p>
      ) : group && (
        <>
          <label className="block text-sm font-semibold">
            Bagian website
            <select value={group.id} onChange={(event) => setSelected(event.target.value)} className={inputClass}>
              {groups.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <fieldset disabled={saving} className="space-y-4">
            {group.fields.map((field) => {
              const value = (field.key in pending ? pending[field.key] : saved[field.key]) ?? field.defaultValue;
              return (
                <div key={field.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{field.label}</p>
                    <button type="button" className="shrink-0 text-xs text-primary underline" onClick={() => update(field.key, null)}>Pakai bawaan</button>
                  </div>
                  {field.help && <p className="my-1 text-xs text-slate-600">{field.help}</p>}
                  <ValueInput key={field.key} value={value} template={field.defaultValue} label={field.label} type={field.type} choices={choices?.[field.key]} onChange={(next) => update(field.key, next)} />
                  {typeof value === "string" && (field.type === "text" || field.type === "textarea") && (
                    <p className="mt-1 text-xs text-slate-500">{value.trim() ? value.trim().split(/\s+/).length : 0} kata, {value.length} karakter</p>
                  )}
                </div>
              );
            })}
          </fieldset>
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-slate-200 bg-white py-3">
            <button type="button" disabled={saving || !isDirty} onClick={() => void save()} className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white disabled:opacity-50">
              {saving ? "Menyimpan…" : "Simpan perubahan"}
            </button>
            {isDirty && <button type="button" disabled={saving} onClick={() => { setPending({}); setError(""); }} className="text-sm text-slate-600">Buang perubahan</button>}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={preview === "desktop"} onClick={() => setPreview(preview === "desktop" ? null : "desktop")} className={moveButton}>Lihat hasil simpan (desktop)</button>
            <button type="button" aria-pressed={preview === "mobile"} onClick={() => setPreview(preview === "mobile" ? null : "mobile")} className={moveButton}>Lihat hasil simpan (ponsel)</button>
          </div>
          {preview && (
            <iframe
              key={previewRevision}
              title="Pratinjau konten yang tersimpan"
              src={routeForGroup(group.id)}
              className={`h-[620px] w-full rounded-xl border border-slate-200 ${preview === "mobile" ? "mx-auto max-w-[390px]" : ""}`}
              loading="lazy"
            />
          )}
        </>
      )}
    </section>
  );
}
