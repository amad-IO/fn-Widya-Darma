"use client";

import { useSearchParams } from "next/navigation";
import { Pencil } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ShowcaseCard } from "@/components/sections/ShowcaseSection";
import HeroHeadingText from "@/components/shared/HeroHeadingText";
import AdminSaveActions from "./AdminSaveActions";
import AdminPhotoField, { type PhotoFrame } from "./AdminPhotoField";
import { adminApi } from "@/lib/admin-api";
import { updateAdminLocation } from "@/lib/admin-location";
import { uploadPhoto } from "@/lib/gallery-api";
import { cmsMediaUrl, type CmsContent, type CmsField, type CmsGroup, type CmsValue } from "@/lib/site-content";
import { siteContentGroups } from "@/lib/site-content-registry";
import { getHomeHeroDescription, getHomeHeroHeading } from "@/lib/site-content-core";
import { collageSlotAspects } from "@/lib/collage-settings";
import { photoDescriptionKey } from "@/lib/photo-description";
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

const contentAreas = [
  { id: "home", label: "Beranda", sections: /^(home-|school-intro$|staff-preview$|principal$|seo-beranda$)/ },
  { id: "profile", label: "Profil Sekolah", sections: /^(school-profile(?:-|$)|school-intro$|staff-preview$|seo-profil$)/ },
  { id: "teachers", label: "Profil Guru", sections: /^(teacher-directory(?:-|$)|seo-guru$)/ },
  { id: "spmb", label: "SPMB", sections: /^(spmb-|seo-spmb$)/ },
  { id: "publications", label: "Galeri Kegiatan", sections: /^(publikasi-|seo-publikasi$)/ },
  { id: "chat", label: "Tanya AI", sections: /^(tanya-ai|seo-tanya-ai)$/ },
  { id: "shared", label: "Identitas & Kontak", sections: /^(school-identity|school-contact|footer|seo-kontak|seo-global|admin-brand)$/ },
  { id: "additional", label: "Halaman Lain", sections: /^(halaman-|seo-(visi-misi|struktur-organisasi|ekstrakurikuler|berita|kegiatan|galeri)$)/ },
] as const;

export type ContentArea = (typeof contentAreas)[number]["id"];

const sectionLabels: Record<string, string> = {
  "home-hero": "Pembuka Beranda",
  "home-card-profil": "Kartu kiri · Profil Sekolah",
  "home-card-spmb": "Kartu tengah · Informasi SPMB",
  "home-card-galeri": "Kartu kanan · Publikasi & Galeri",
  "school-intro": "Sekilas Sekolah",
  "staff-preview": "Pratinjau Guru",
  principal: "Sambutan Kepala Sekolah",
  "home-publications": "Pratinjau Publikasi",
};

const homeCardGroups = siteContentGroups.filter((group) => group.id.startsWith("home-card-"));
const homeCardsGroup = {
  id: "home-cards",
  label: "Kartu Beranda",
  fields: homeCardGroups.flatMap((group) => group.fields),
};
const editorGroups = siteContentGroups.flatMap((group) =>
  group === homeCardGroups[0] ? [homeCardsGroup] : homeCardGroups.includes(group) ? [] : [group],
);

type CardMove = {
  cardId: string;
  from: string | null;
  to: string | null;
  origin?: { x: number; y: number };
  animations: Animation[];
};

function HomeCardPreview({ card, content, active, editorId, disabled, hidden, onEdit }: {
  card: CmsGroup;
  content: CmsContent;
  active: boolean;
  editorId: string;
  disabled: boolean;
  hidden: boolean;
  onEdit: () => void;
}) {
  return (
    <div
      data-home-card={card.id}
      className={"group/card-preview mx-auto w-full max-w-56 transition-opacity duration-150 motion-reduce:transition-none " + (hidden ? "opacity-0" : "opacity-100")}
    >
      <ShowcaseCard
        id={card.id.slice("home-card-".length)}
        content={content}
        photoAction={
          <button
            type="button"
            disabled={disabled}
            aria-label={"Edit " + labelForSection(card.id, card.label)}
            aria-expanded={active}
            aria-controls={active ? editorId + "-card" : undefined}
            onClick={onEdit}
            className={"group/card-edit absolute inset-0 grid cursor-pointer place-items-center rounded-xl group-hover/card-preview:bg-slate-950/20 focus-visible:bg-slate-950/20 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary " + (active ? "ring-2 ring-inset ring-primary" : "")}
          >
            <span className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold text-primary shadow-sm group-hover/card-preview:opacity-100 group-focus-visible/card-edit:opacity-100 [@media(hover:hover)]:opacity-0">
              <Pencil aria-hidden="true" size={16} />
              Edit
            </span>
          </button>
        }
      />
    </div>
  );
}

function labelForSection(id: string, label: string) {
  if (sectionLabels[id]) return sectionLabels[id];
  if (id.startsWith("spmb-") || id.startsWith("publikasi-") || id.startsWith("halaman-")) {
    return label.split(" · ").at(-1) ?? label;
  }
  return label;
}

function routeForGroup(id: string, areaId?: string) {
  if (id.startsWith("seo-")) return previewRoutes[id.slice(4)] ?? "/";
  if (id.startsWith("spmb-")) return "/spmb";
  if (id.startsWith("publikasi-")) return "/publikasi";
  if (id === "school-contact") return "/kontak";
  if (id.startsWith("school-profile")) return "/profil";
  if (id.startsWith("teacher-directory")) return "/guru";
  if (areaId === "profile") return "/profil";
  if (id === "admin-brand") return "/admin/login";
  if (id === "halaman-visi-cta") return "/visi-misi";
  if (id === "halaman-bagan") return "/struktur-organisasi";
  if (id === "halaman-ekskul-kartu") return "/ekstrakurikuler";
  if (id === "halaman-galeri-foto") return "/galeri";
  if (id === "halaman-404") return "/halaman-tidak-ditemukan";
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

const photoFrames: Partial<Record<string, PhotoFrame>> = {
  "home.hero.photo.src": [16, 9],
  "home.intro.photo.src": [4, 3],
  "school.principal.photo.src": [4, 5],
  "profile.hero.photo.src": [16, 9],
  "teachers.hero.photo.src": [16, 9],
  "teachers.fallbackPhoto": [4, 4.2],
  "spmb.hero.inlineImage": [38, 17],
  "spmb.hero.ticketImage": [4, 3],
  "spmb.fees.image": [4, 3],
  "publikasi.hero.image": [16, 9],
  "chat.hero.image": [16, 9],
  "admin.login.image": [16, 9],
  "struktur-organisasi.deputies": [4, 5],
  "ekstrakurikuler.activities": [7, 5],
};

function frameForPhoto(key: string): PhotoFrame | undefined {
  if (/^home\.cards\.[^.]+\.photo\.src$/.test(key)) return [3, 4];
  if (/^profile\.(vision|mission)\.photo[123]\.src$/.test(key)) return key.endsWith("2.src") ? [52, 92] : [11, 20];
  if (/^seo\..+\.image$/.test(key)) return [1200, 630];
  return photoFrames[key];
}

function imagePosition(value: CmsValue | undefined) {
  return typeof value === "string" && /^\d{1,3}% \d{1,3}%$/.test(value) ? value : "50% 50%";
}

function DocumentField({ value, label, onChange }: { value: string; label?: string; onChange: (value: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const preview = cmsMediaUrl(value);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    event.target.value = "";
    if (!selected) return;
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.append("file", selected);
      const response = await adminApi<{ path: string }>("/documents", { method: "POST", body });
      onChange(response.path);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Unggah gagal.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-3">
        <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-primary focus-within:ring-2 focus-within:ring-primary/30">
          {uploading ? "Mengunggah…" : "Unggah PDF"}
          <input type="file" accept="application/pdf,.pdf" onChange={upload} disabled={uploading} className="sr-only" />
        </label>
        {preview && <a href={preview} target="_blank" rel="noreferrer">Buka dokumen</a>}
      </div>
      <AssetLink value={value} label={label} onChange={onChange} pdf />
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}

function AssetLink({ value, onChange, label, pdf }: { value: string; onChange: (value: string) => void; label?: string; pdf?: boolean }) {
  return (
    <details>
      <summary className="w-fit cursor-pointer text-xs text-slate-600">Gunakan tautan</summary>
      <input aria-label={label ? "Tautan " + label : "Tautan aset"} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} placeholder={pdf ? "Alamat PDF" : "Alamat gambar"} />
    </details>
  );
}

function ValueInput({ value, template, onChange, type, label, choices, photoFrame, photoPosition, onPhotoApply, onPhotoBusyChange }: {
  value: CmsValue;
  template: CmsValue;
  onChange: (value: CmsValue) => void;
  type?: CmsField["type"];
  label?: string;
  choices?: ContentChoice[];
  photoFrame?: PhotoFrame;
  photoPosition?: string;
  onPhotoApply?: (path: string) => void;
  onPhotoBusyChange?: (busy: boolean) => void;
}) {
  if (type === "file" || type === "image") {
    const asset = typeof value === "string" ? value : "";
    if (type === "file") return <DocumentField value={asset} onChange={onChange} label={label} />;
    return (
      <AdminPhotoField src={cmsMediaUrl(asset)} onApply={onPhotoApply ?? onChange} frame={photoFrame} position={photoPosition} onBusyChange={onPhotoBusyChange}>
        <AssetLink value={asset} onChange={onChange} label={label} />
      </AdminPhotoField>
    );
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
              <ValueInput value={item} template={sample ?? item} label={`Entri ${index + 1}`} photoFrame={photoFrame} onPhotoBusyChange={onPhotoBusyChange} onChange={(newItem) => onChange(value.map((entry, position) => position === index ? newItem : entry))} />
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
    const imageKey = Object.keys(entries).find((key) => typeof entries[key] === "string" && /^(?:image|photo|src|iconImage|imageUrl)$/i.test(key));
    const slotAspect = collageSlotAspects[Number(entries.slot) - 1];
    const frame: PhotoFrame | undefined = slotAspect ? [slotAspect * 10, 10] : photoFrame;
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(entries).filter(([key]) => !imageKey || (key !== "position" && key !== "alt")).map(([key, entry]) => (
          <div key={key}>
            <div className="text-xs font-medium text-slate-600">{propertyLabel(key)}</div>
            <ValueInput value={entry} template={schema[key] ?? entry} label={propertyLabel(key)}
              type={typeof entry === "string" && /^(?:image|photo|src|iconImage|imageUrl)$/i.test(key) ? "image" : undefined}
              photoFrame={frame}
              onPhotoBusyChange={onPhotoBusyChange}
              photoPosition={key === imageKey && "position" in entries ? imagePosition(entries.position) : undefined}
              onPhotoApply={key === imageKey ? (path) => onChange({
                ...entries, [key]: path,
                ...("position" in entries && { position: "50% 50%" }),
                ...("alt" in entries && { alt: "" }),
              }) : undefined}
              onChange={(newValue) => onChange({
                ...entries, [key]: newValue,
                ...(key === imageKey && "alt" in entries && { alt: "" }),
              })} />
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

export default function AdminSiteContent({ areaIds, choices, canImportAdmission = false, knowledgeBase }: {
  areaIds: readonly ContentArea[];
  choices?: Record<string, ContentChoice[]>;
  canImportAdmission?: boolean;
  knowledgeBase?: ReactNode;
}) {
  const areas = contentAreas
    .filter((area) => areaIds.includes(area.id))
    .map((area) => ({ ...area, groups: editorGroups.filter((group) => area.sections.test(group.id)) }))
    .filter((area) => area.groups.length > 0);
  const editorId = useId();
  const searchParams = useSearchParams();
  const selectedArea = searchParams.get("area");
  const selected = searchParams.get("bagian");
  const editingCard = searchParams.get("kartu");
  const area = areas.find((item) => item.id === selectedArea) ?? areas[0];
  const defaultGroup = area?.id === "profile" ? area.groups.find((item) => item.id === "school-profile") : area?.groups[0];
  const group = area?.groups.find((item) => item.id === selected) ?? defaultGroup;
  const isHomeCards = group === homeCardsGroup;
  const activeHomeCard = isHomeCards
    ? homeCardGroups.find((item) => item.id === editingCard)
    : undefined;
  const formGroup = isHomeCards ? activeHomeCard : group;
  const automaticDescriptions = new Set(formGroup?.fields
    .filter((field) => field.type === "image")
    .map((field) => photoDescriptionKey(field.key)));
  const previewRoute = group ? routeForGroup(group.id, area?.id) : "/";
  const [saved, setSaved] = useState<CmsContent | null>(null);
  const [pending, setPending] = useState<CmsContent>({});
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [cardMove, setCardMove] = useState<CardMove | null>(null);
  const cardMoveRef = useRef<CardMove | null>(null);
  const cardWorkspace = useRef<HTMLDivElement>(null);
  const [refresh, setRefresh] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [localAdmission, setLocalAdmission] = useState<Partial<SpmbInfo> | null>(null);
  const [preview, setPreview] = useState<"desktop" | "mobile" | null>(null);
  const [previewRevision, setPreviewRevision] = useState(0);
  const pendingCount = Object.keys(pending).length;
  const cardContent = isHomeCards ? { ...saved, ...pending } : null;
  const heroHeading = formGroup?.id === "home-hero"
    ? getHomeHeroHeading({ ...saved, ...pending })
    : null;

  useEffect(() => {
    const refreshContent = () => setRefresh((current) => current + 1);
    window.addEventListener("website-content-updated", refreshContent);
    return () => window.removeEventListener("website-content-updated", refreshContent);
  }, []);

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

  useLayoutEffect(() => {
    const move = cardMoveRef.current;
    if (!move) return;

    function finish() {
      if (cardMoveRef.current !== move) return;
      move?.animations.forEach((animation) => animation.cancel());
      cardMoveRef.current = null;
      setCardMove(null);
    }

    if (!isHomeCards || (editingCard !== move.from && (editingCard !== move.to || !move.origin))) {
      finish();
      return;
    }
    if (!move.origin || editingCard !== move.to) return;

    const card = Array.from(cardWorkspace.current?.querySelectorAll<HTMLElement>("[data-home-card]") ?? [])
      .find((item) => item.dataset.homeCard === move.cardId);
    if (!card) {
      finish();
      return;
    }

    const target = card.getBoundingClientRect();
    const dx = move.origin.x - target.x;
    const dy = move.origin.y - target.y;
    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
      finish();
      return;
    }

    const slide = card.animate(
      [{ transform: "translate(" + dx + "px, " + dy + "px)" }, { transform: "translate(0, 0)" }],
      { duration: 210, easing: "cubic-bezier(0.22, 0.65, 0.35, 1)", fill: "both" },
    );
    move.animations.push(slide);
    void slide.finished.then(finish, finish);
  }, [editingCard, isHomeCards]);

  async function changeEditingCard(nextCard: string | null) {
    if (cardMoveRef.current || photoBusy) return;
    const workspace = cardWorkspace.current;
    const cardId = editingCard ?? nextCard;
    if (!workspace || !cardId || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      updateAdminLocation({ kartu: nextCard });
      return;
    }

    const cards = Array.from(workspace.querySelectorAll<HTMLElement>("[data-home-card]"));
    const selectedIndex = cards.findIndex((card) => card.dataset.homeCard === cardId);
    const selectedCard = cards[selectedIndex];
    if (!selectedCard) {
      updateAdminLocation({ kartu: nextCard });
      return;
    }

    const move: CardMove = { cardId, from: editingCard, to: nextCard, animations: [] };
    cardMoveRef.current = move;
    setCardMove(move);
    const form = workspace.querySelector("fieldset");
    if (nextCard) {
      cards.forEach((card, index) => {
        if (card === selectedCard) return;
        const direction = index < selectedIndex ? -1 : 1;
        move.animations.push(card.animate([
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translate(" + direction * 64 + "px, 36px) rotate(" + direction * 8 + "deg) scale(0.94)" },
        ], { duration: 165, easing: "ease-out", fill: "forwards" }));
      });
    } else if (form) {
      move.animations.push(form.animate([
        { opacity: getComputedStyle(form).opacity, transform: getComputedStyle(form).transform },
        { opacity: 0, transform: "translateX(16px)" },
      ], { duration: 120, easing: "ease-out", fill: "forwards" }));
    }
    await Promise.allSettled(move.animations.map((animation) => animation.finished));
    if (cardMoveRef.current !== move || !selectedCard.isConnected) return;

    const { x, y } = selectedCard.getBoundingClientRect();
    move.origin = { x, y };
    updateAdminLocation({ kartu: nextCard });
  }

  async function save() {
    if (photoBusy || saving) return;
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
      if ("spmb.documents.brochure" in draft) draft["spmb.documents.brochureAlt"] = null;
      const registeredKeys = new Set(areas.flatMap((area) => area.groups.flatMap((group) => group.fields.map((field) => field.key))));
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
    <section className="space-y-4 lg:flex lg:h-full lg:min-h-0 lg:flex-col lg:gap-4 lg:space-y-0">
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">Editor konten website</h2>
        {saved && group && (
          <a href={previewRoute} target="_blank" rel="noreferrer" className="text-sm font-semibold text-primary hover:underline">Buka halaman ↗</a>
        )}
      </header>
      <div className="space-y-4 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-4 lg:space-y-0">
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        {message && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
        {saved && localAdmission && (
          <button type="button" disabled={saving || photoBusy} className={moveButton} onClick={() => void importAdmission()}>Salin draf SPMB dari browser ini</button>
        )}
        {!saved ? (
          error
            ? <button type="button" className={moveButton} onClick={() => { setError(""); setRefresh((count) => count + 1); }}>Muat ulang</button>
            : <p role="status" className="text-sm text-slate-600">Memuat konten…</p>
        ) : area && group && (
          <>
            {areas.length > 1 && (
              <nav aria-label="Halaman website" className="flex shrink-0 flex-wrap gap-2 border-b border-slate-200 pb-4">
                {areas.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={area.id === item.id}
                    onClick={() => {
                      if (area.id === item.id) return;
                      updateAdminLocation({ area: item.id, bagian: null, kartu: null });
                    }}
                    className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 ${area.id === item.id ? "bg-primary text-white" : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-primary"}`}
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            )}
            <div className="grid items-start gap-5 lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(12rem,15rem)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] lg:items-stretch">
              <aside className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-2 lg:flex lg:max-h-full lg:flex-col lg:self-start">
                <nav aria-label={`Bagian ${area.label}`} className="lg:min-h-0 lg:overflow-y-auto">
                  <h3 className="px-2 py-1 text-xs font-semibold text-slate-600">Bagian {area.label}</h3>
                  <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
                    {area.groups.map((item) => {
                      const active = group.id === item.id;
                      const changed = item.fields.some((field) => field.key in pending);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-current={active ? "true" : undefined}
                          aria-controls={editorId}
                          disabled={photoBusy}
                          onClick={() => {
                            if (group.id !== item.id) updateAdminLocation({ bagian: item.id, kartu: null });
                          }}
                          className={`flex min-h-10 items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-sm leading-snug focus-visible:ring-2 focus-visible:ring-primary/40 ${active ? "border-blue-200 bg-white font-semibold text-primary shadow-sm" : "border-transparent text-slate-700 hover:bg-white"}`}
                        >
                          <span>{labelForSection(item.id, item.label)}</span>
                          {changed && <span aria-label="Perubahan belum disimpan" className="size-2 shrink-0 rounded-full bg-amber-500" />}
                        </button>
                      );
                    })}
                  </div>
                </nav>
                <AdminSaveActions
                  pendingCount={pendingCount}
                  isSaving={saving}
                  disabled={photoBusy}
                  onSave={() => void save()}
                  onDiscard={() => {
                    setPending({});
                    setError("");
                  }}
                />
              </aside>
              <div className="min-w-0 lg:flex lg:min-h-0 lg:flex-col">
                <header className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 lg:pr-2">
                  <h3 id={`${editorId}-section-title`} className="text-base font-bold text-slate-900">{labelForSection(group.id, group.label)}</h3>
                  {activeHomeCard && (
                    <button type="button" disabled={photoBusy || !!cardMove} onClick={() => void changeEditingCard(null)} className={moveButton}>
                      Kembali ke tiga kartu
                    </button>
                  )}
                  {!isHomeCards && (
                    <button type="button" aria-pressed={preview !== null} onClick={() => setPreview(preview ? null : "desktop")} className={moveButton}>
                      {preview ? "Tutup pratinjau" : "Pratinjau hasil simpan"}
                    </button>
                  )}
                </header>
                <div
                  key={group.id}
                  ref={isHomeCards ? cardWorkspace : undefined}
                  id={editorId}
                  role="region"
                  aria-labelledby={`${editorId}-section-title`}
                  tabIndex={0}
                  className={`relative min-w-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-width:none] lg:[&::-webkit-scrollbar]:hidden ${activeHomeCard ? "grid content-start items-start gap-4 overflow-x-clip pb-2 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]" : ""}`}
                >
                  {preview && !isHomeCards && (
                    <div className="mb-4 rounded-xl border border-slate-200 bg-slate-100 p-2">
                      <div aria-label="Ukuran pratinjau" className="mb-2 flex gap-2">
                        <button type="button" aria-pressed={preview === "desktop"} onClick={() => setPreview("desktop")} className={`${moveButton} bg-white aria-pressed:border-primary aria-pressed:text-primary`}>Lebar penuh</button>
                        <button type="button" aria-pressed={preview === "mobile"} onClick={() => setPreview("mobile")} className={`${moveButton} bg-white aria-pressed:border-primary aria-pressed:text-primary`}>Ponsel</button>
                      </div>
                      <iframe
                        key={previewRevision}
                        title="Pratinjau konten yang tersimpan"
                        src={previewRoute}
                        className={`mx-auto block h-[520px] w-full rounded-lg border border-slate-200 bg-white ${preview === "mobile" ? "max-w-[390px]" : ""}`}
                      />
                    </div>
                  )}
                  {cardContent && (
                    <div
                      role="group"
                      aria-label={activeHomeCard ? "Pratinjau kartu yang sedang diedit" : "Pratinjau tiga kartu Beranda"}
                      className={activeHomeCard ? "relative z-10 min-w-0 sm:sticky sm:top-0" : "relative mb-4 grid auto-cols-[min(75%,14rem)] grid-flow-col items-start gap-4 overflow-x-auto pb-2 sm:auto-cols-auto sm:grid-cols-3"}
                    >
                      {homeCardGroups.filter((card) => !activeHomeCard || activeHomeCard === card).map((card) => (
                        <HomeCardPreview
                          key={card.id}
                          card={card}
                          content={cardContent}
                          active={activeHomeCard === card}
                          editorId={editorId}
                          disabled={photoBusy || !!cardMove}
                          hidden={cardMove?.to === null && card.id !== cardMove.cardId}
                          onEdit={() => void changeEditingCard(activeHomeCard === card ? null : card.id)}
                        />
                      ))}
                    </div>
                  )}
                  {formGroup && !cardMove?.to && (
                    <fieldset
                      key={formGroup.id}
                      id={isHomeCards ? `${editorId}-card` : undefined}
                      aria-label={labelForSection(formGroup.id, formGroup.label)}
                      disabled={saving || photoBusy}
                      className={"min-w-0 space-y-3 " + (isHomeCards ? "motion-safe:animate-[admin-card-editor-in_210ms_ease-out_both]" : "")}
                    >
                      {isHomeCards && <legend className="mb-2 text-sm font-bold text-slate-900">{labelForSection(formGroup.id, formGroup.label)}</legend>}
                      {heroHeading && (
                        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">
                          <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                            <div className="min-w-0">
                              <div className="flex items-baseline justify-between gap-2">
                                <label htmlFor={`${editorId}-hero-title`} className="text-sm font-semibold">Judul utama</label>
                                <button
                                  type="button"
                                  className="shrink-0 text-xs text-primary underline"
                                  onClick={() => {
                                    const defaults = getHomeHeroHeading({});
                                    update("home.hero.title", defaults.title);
                                    update("home.hero.highlight", defaults.highlight);
                                  }}
                                >
                                  Pakai bawaan
                                </button>
                              </div>
                              <textarea
                                id={`${editorId}-hero-title`}
                                aria-describedby={`${editorId}-hero-title-help`}
                                rows={2}
                                value={heroHeading.title}
                                onChange={(event) => update("home.hero.title", event.target.value)}
                                className={`${inputClass} block`}
                              />
                              <p id={`${editorId}-hero-title-help`} className="mt-1 text-xs text-slate-600">Tekan Enter untuk pindah baris di desktop.</p>
                            </div>
                            <div className="min-w-0">
                              <label htmlFor={`${editorId}-hero-highlight`} className="block text-sm font-semibold">Frasa biru dalam kotak kaca</label>
                              <input
                                id={`${editorId}-hero-highlight`}
                                aria-describedby={`${editorId}-hero-highlight-help`}
                                value={heroHeading.highlight}
                                onChange={(event) => update("home.hero.highlight", event.target.value)}
                                placeholder="Salin frasa dari judul"
                                className={inputClass}
                              />
                              <p id={`${editorId}-hero-highlight-help`} className="mt-1 text-xs text-slate-600">
                                {heroHeading.highlight.trim() && !heroHeading.title.includes(heroHeading.highlight.trim())
                                  ? "Frasa ini belum ada di judul. Salin kata yang ingin disorot."
                                  : "Kosongkan isian jika judul tidak memerlukan sorotan."}
                              </p>
                            </div>
                          </div>
                          <div className="rounded-lg bg-linear-to-br from-blue-100 to-white p-4 text-center">
                            <p className="mb-2 text-xs font-medium text-slate-600">Pratinjau judul</p>
                            <p className="text-xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">
                              <HeroHeadingText {...heroHeading} />
                            </p>
                          </div>
                        </div>
                      )}
                      {formGroup.fields.filter(({ key }) => key !== "home.hero.title" && key !== "home.hero.highlight"
                        && !automaticDescriptions.has(key)
                        && !(key.endsWith(".position") && formGroup.fields.some((candidate) => candidate.type === "image" && candidate.key.replace(/\.(src|image)$/, ".position") === key))).map((field) => {
                        const isHeroDescription = field.key === "home.hero.description";
                        const value = isHeroDescription
                          ? getHomeHeroDescription({ ...saved, ...pending })
                          : (field.key in pending ? pending[field.key] : saved[field.key]) ?? field.defaultValue;
                        const positionKey = field.key.replace(/\.(src|image)$/, ".position");
                        const positionField = field.type === "image" && formGroup.fields.find((candidate) => candidate.key === positionKey && candidate.key !== field.key);
                        const photoPosition = positionField
                          ? imagePosition((positionKey in pending ? pending[positionKey] : saved[positionKey]) ?? positionField.defaultValue)
                          : undefined;
                        const descriptionKey = field.type === "image" ? photoDescriptionKey(field.key) : undefined;
                        const hasDescription = descriptionKey && formGroup.fields.some((candidate) => candidate.key === descriptionKey);
                        function changeValue(next: CmsValue) {
                          update(field.key, next);
                          if (descriptionKey && hasDescription) update(descriptionKey, null);
                        }
                        return (
                          <div key={field.key} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold">{field.label}</p>
                              <button type="button" className="shrink-0 text-xs text-primary underline" onClick={() => {
                                changeValue(isHeroDescription ? field.defaultValue : null);
                                if (positionField) update(positionKey, null);
                              }}>Pakai bawaan</button>
                            </div>
                            {field.help && <p className="my-1 text-xs text-slate-600">{field.help}</p>}
                            <ValueInput key={field.key} value={value} template={field.defaultValue} label={field.label} type={field.type} choices={choices?.[field.key]} onChange={changeValue}
                              photoFrame={frameForPhoto(field.key)} photoPosition={photoPosition}
                              onPhotoBusyChange={setPhotoBusy}
                              onPhotoApply={positionField ? (path) => { changeValue(path); update(positionKey, "50% 50%"); } : undefined} />
                            {typeof value === "string" && (field.type === "text" || field.type === "textarea") && (
                              <p className="mt-1 text-xs text-slate-500">{value.trim() ? value.trim().split(/\s+/).length : 0} kata, {value.length} karakter</p>
                            )}
                          </div>
                        );
                      })}
                    </fieldset>
                  )}
                  {area.id === "chat" && <div className="mt-4">{knowledgeBase}</div>}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
