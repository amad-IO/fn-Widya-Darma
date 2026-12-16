import { admissionDefaults, publicImage, publicList, publicPosition, publicText } from "@/lib/site-content-public";
import { cmsLink, cmsValue, type CmsContent, type CmsValue, type spmbContentKeys } from "@/lib/site-content";
import type { SpmbInfo, SpmbWave } from "@/types/spmb";

const localDraftKey = "widya_darma_spmb_data";

export function admissionStatus(value: string): SpmbInfo["status"] {
  const status = value.trim().toLowerCase().replace(/[.!]+$/, "");
  if (["aktif", "buka", "dibuka", "sedang dibuka", "pendaftaran dibuka",
    "pendaftaran sedang dibuka", "sedang berjalan", "open"].includes(status)) return "Buka";
  return /segera|akan datang|belum dibuka/.test(status) ? "Segera Dibuka" : "Ditutup";
}

function waveStatus(status: string): SpmbWave["status"] {
  switch (admissionStatus(status)) {
    case "Buka": return "Aktif";
    case "Segera Dibuka": return "Segera Dibuka";
    default: return "Ditutup";
  }
}

export function spmbHeadlineLayout(headline: string, photoAfter: number, content: CmsContent = {}) {
  const prefix = publicText(content, "spmb.hero.prefix");
  const suffix = publicText(content, "spmb.hero.suffix");
  const words = (headline.trim() || (prefix + " " + suffix)).match(/\S+/g) ?? [];
  const defaultAfter = headline.trim() ? words.length : (prefix.match(/\S+/g)?.length ?? 0);
  const selectedAfter = Number.isInteger(photoAfter) && photoAfter > 0 && photoAfter <= words.length ? photoAfter : 0;
  const splitAt = selectedAfter || defaultAfter;

  return {
    words,
    selectedAfter,
    splitAt,
    before: words.slice(0, splitAt).join(" "),
    after: words.slice(splitAt).join(" "),
  };
}

export function spmbHeadlinePhoto(value: string, content: CmsContent = {}) {
  return {
    src: publicImage(value, publicText({}, "spmb.hero.inlineImage")),
    position: publicPosition(publicText(content, "spmb.hero.inlinePosition")),
  };
}

export function readSpmbInfo(content: CmsContent): SpmbInfo {
  const text = (key: string) => publicText(content, `spmb.${key}`);
  return {
    academicYear: text("period.year"),
    status: admissionStatus(text("period.status")),
    headline: cmsValue(content, "spmb.hero.customTitle", ""),
    headlinePhoto: cmsValue(content, "spmb.hero.inlineImage", ""),
    headlinePhotoAfter: cmsValue(content, "spmb.hero.inlineAfterWord", 0),
    subheadline: cmsValue(content, "spmb.hero.subtitle", ""),
    contactPhone: text("help.whatsapp"),
    contactEmail: text("help.email"),
    brochureUrl: text("documents.brochure"),
    registrationFormUrl: text("documents.url"),
    brochureFileName: cmsValue(content, "spmb.documents.brochureName", ""),
    brochureUploadedAt: cmsValue(content, "spmb.documents.brochureDate", ""),
    waves: publicList(content, "spmb.schedule.rows", admissionDefaults.schedule).map((row, index) => ({
      id: String(index + 1),
      name: row.gelombang,
      period: row.date,
      status: waveStatus(row.status),
      quota: row.quota,
    })),
    requirements: publicList(content, "spmb.requirements.items", admissionDefaults.requirements),
    documentsLabel: text("documents.label"),
    documentsTitle: text("documents.title"),
    documentsIntro: text("documents.intro"),
    documents: publicList(content, "spmb.documents.items", admissionDefaults.documents),
    steps: publicList(content, "spmb.workflow.steps", admissionDefaults.steps).map((row, index) => ({
      step: index + 1,
      title: row.title,
      description: row.desc,
    })),
  };
}

export function spmbEntries(info: SpmbInfo): Record<(typeof spmbContentKeys)[number], CmsValue> {
  const currentWave = info.waves.find((wave) => wave.status === "Aktif")
    ?? info.waves.find((wave) => wave.status === "Segera Dibuka");
  return {
    "spmb.period.year": info.academicYear.trim(),
    "spmb.period.status": info.status,
    "spmb.period.wave": currentWave?.name.trim() ?? "",
    "spmb.hero.customTitle": info.headline.trim(),
    "spmb.hero.inlineImage": cmsLink(info.headlinePhoto),
    "spmb.hero.inlineAfterWord": spmbHeadlineLayout(info.headline, info.headlinePhotoAfter).selectedAfter,
    "spmb.hero.subtitle": info.subheadline.trim(),
    "spmb.help.whatsapp": info.contactPhone.trim(),
    "spmb.help.email": info.contactEmail.trim(),
    "spmb.documents.brochure": cmsLink(info.brochureUrl),
    "spmb.documents.url": cmsLink(info.registrationFormUrl),
    "spmb.documents.brochureName": info.brochureFileName || "",
    "spmb.documents.brochureDate": info.brochureUploadedAt || "",
    "spmb.schedule.rows": info.waves
      .filter((wave) => wave.name.trim())
      .map((wave) => ({
        gelombang: wave.name.trim(), date: wave.period.trim(), status: wave.status,
        quota: wave.quota.trim(),
      })),
    "spmb.requirements.items": info.requirements.map((item) => item.trim()).filter(Boolean),
    "spmb.documents.label": info.documentsLabel.trim(),
    "spmb.documents.title": info.documentsTitle.trim(),
    "spmb.documents.intro": info.documentsIntro.trim(),
    "spmb.documents.items": info.documents.map((item) => item.trim()).filter(Boolean),
    "spmb.workflow.steps": info.steps
      .filter((step) => step.title.trim())
      .map((step) => ({ title: step.title.trim(), desc: step.description.trim() })),
  };
}

export function readLocalSpmbDraft(current: SpmbInfo): SpmbInfo | null {
  try {
    const raw = localStorage.getItem(localDraftKey);
    if (!raw) return null;
    const draft = JSON.parse(raw) as Partial<SpmbInfo>;
    if (typeof draft.academicYear !== "string" || !Array.isArray(draft.waves) ||
        !Array.isArray(draft.requirements) || !Array.isArray(draft.steps)) return null;
    const info = { ...current, ...draft, registrationFormUrl: current.registrationFormUrl };
    return JSON.stringify(spmbEntries(info)) === JSON.stringify(spmbEntries(current)) ? null : info;
  } catch {
    return null;
  }
}
