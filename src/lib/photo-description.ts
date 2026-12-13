import { cmsMediaUrl, cmsValue, type CmsContent } from "@/lib/site-content";

const descriptionKeys: Partial<Record<string, string>> = {
  "admin.login.image": "admin.login.imageAlt",
  "spmb.hero.ticketImage": "spmb.hero.ticketAlt",
  "spmb.documents.brochure": "spmb.documents.brochureAlt",
};

const photoDescriptions: Partial<Record<string, string>> = {
  "home.hero.photo.src": "Foto latar Beranda SMA Widya Darma",
  "home.cards.profil.photo.src": "Foto untuk Profil Sekolah SMA Widya Darma",
  "home.cards.spmb.photo.src": "Foto untuk informasi SPMB SMA Widya Darma",
  "home.cards.galeri.photo.src": "Foto untuk Galeri Kegiatan SMA Widya Darma",
  "home.intro.photo.src": "Foto pada bagian Sekilas SMA Widya Darma",
  "school.principal.photo.src": "Foto kepala sekolah SMA Widya Darma",
  "profile.hero.photo.src": "Foto pembuka Profil SMA Widya Darma",
  "teachers.hero.photo.src": "Foto pembuka Profil Guru SMA Widya Darma",
  "admin.login.image": "Foto latar halaman masuk admin SMA Widya Darma",
  "spmb.hero.ticketImage": "Foto pada bagian pembuka SPMB SMA Widya Darma",
  "spmb.documents.brochure": "Brosur pendaftaran SMA Widya Darma",
  "spmb.fees.image": "Foto pada bagian informasi biaya SPMB SMA Widya Darma",
  "publikasi.hero.image": "Foto pembuka Galeri Kegiatan SMA Widya Darma",
  "not-found.image": "Ilustrasi halaman tidak ditemukan",
};

export function photoDescriptionKey(sourceKey: string) {
  return descriptionKeys[sourceKey]
    ?? (/\.(src|image)$/.test(sourceKey) ? sourceKey.replace(/\.(src|image)$/, ".alt") : undefined);
}

export function photoDescription(
  content: CmsContent,
  sourceKey: string,
  source: string,
  defaultSource = "",
  defaultDescription = "",
) {
  const key = photoDescriptionKey(sourceKey);
  const saved = key ? cmsValue(content, key, "").trim() : "";
  if (saved) return saved;
  if (defaultDescription && source === cmsMediaUrl(defaultSource)) return defaultDescription;

  const profilePhoto = /^profile\.(vision|mission)\.photo([123])\.src$/.exec(sourceKey);
  if (profilePhoto) {
    const section = profilePhoto[1] === "vision" ? "visi" : "misi";
    return `Foto ${profilePhoto[2]} pada bagian ${section} SMA Widya Darma`;
  }
  return photoDescriptions[sourceKey] ?? "";
}
