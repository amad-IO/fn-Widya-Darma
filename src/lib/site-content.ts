export type CmsValue =
  | string
  | number
  | boolean
  | null
  | CmsValue[]
  | { [key: string]: CmsValue };

export type CmsContent = Record<string, CmsValue>;

export const spmbContentKeys = [
  "spmb.period.year",
  "spmb.period.status",
  "spmb.period.wave",
  "spmb.hero.customTitle",
  "spmb.hero.inlineImage",
  "spmb.hero.inlineAfterWord",
  "spmb.hero.subtitle",
  "spmb.help.whatsapp",
  "spmb.help.email",
  "spmb.documents.label",
  "spmb.documents.title",
  "spmb.documents.intro",
  "spmb.documents.items",
  "spmb.documents.brochure",
  "spmb.documents.url",
  "spmb.documents.brochureName",
  "spmb.documents.brochureDate",
  "spmb.schedule.rows",
  "spmb.requirements.items",
  "spmb.workflow.steps",
] as const;

export type CmsField = {
  key: string;
  label: string;
  type: "text" | "textarea" | "number" | "boolean" | "image" | "url" | "file" | "json";
  defaultValue: CmsValue;
  help?: string;
};

export type CmsGroup = {
  id: string;
  label: string;
  fields: CmsField[];
};

function sameFormat(value: CmsValue, template: unknown): boolean {
  if (Array.isArray(template)) {
    return Array.isArray(value) &&
      (template.length === 0 || value.every((item) => sameFormat(item, template[0])));
  }
  if (template === null) return true;
  if (typeof template === "object") {
    return value !== null && typeof value === "object" && !Array.isArray(value) &&
      Object.entries(template).every(([key, sample]) =>
        key in value && sameFormat(value[key], sample));
  }
  return typeof value === typeof template;
}

export function cmsValue<T>(content: CmsContent, key: string, fallback: T): T {
  const saved = content[key];
  return saved != null && sameFormat(saved, fallback) ? saved as T : fallback;
}

export function cmsLink(value: string, fallback = "") {
  const url = value.trim();
  if (/^[\/\x23](?![\/\\])/.test(url) && !/[\\\u0000-\u0020]/.test(url)) {
    return url;
  }

  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? url : fallback;
  } catch {
    return fallback;
  }
}

export function cmsMediaUrl(value: string) {
  const safe = cmsLink(value);
  if (/^\/storage\/[\w/-]+\.webp$/.test(safe)) {
    return `/api/media?path=${encodeURIComponent(safe)}`;
  }
  if (/^\/documents\/[\w-]+\.pdf$/.test(safe)) {
    return `/api/documents/${safe.split("/").at(-1)}`;
  }
  return safe.startsWith("#") ? "" : safe;
}
