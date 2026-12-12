import { coreContentGroups } from "@/lib/site-content-core";
import { publicContentGroups } from "@/lib/site-content-public";
import type { CmsGroup } from "@/lib/site-content";

const pageTitles = {
  beranda: "Beranda",
  profil: "Profil Sekolah",
  guru: "Profil Guru",
  spmb: "SPMB",
  publikasi: "Galeri Kegiatan",
  "tanya-ai": "Tanya AI",
  kontak: "Kontak sekolah",
  "visi-misi": "Visi & Misi",
  "struktur-organisasi": "Struktur organisasi sekolah",
  ekstrakurikuler: "Ekstrakurikuler",
  berita: "Berita",
  kegiatan: "Kegiatan",
  galeri: "Galeri Foto",
};

const settingsGroups: CmsGroup[] = [
  {
    id: "seo-global",
    label: "Judul tab dan deskripsi bawaan",
    fields: [
      {
        key: "seo.default.description",
        label: "Deskripsi website bawaan",
        type: "textarea",
        defaultValue: "Website resmi SMA Widya Darma Surabaya.",
      },
      {
        key: "seo.default.suffix",
        label: "Nama sekolah setelah tanda hubung di tab",
        type: "text",
        defaultValue: "SMA Widya Darma",
      },
    ],
  },
  ...Object.entries(pageTitles).map(([id, title]): CmsGroup => ({
    id: `seo-${id}`,
    label: `Judul tab dan deskripsi: ${title}`,
    fields: [
      { key: `seo.${id}.title`, label: "Judul tab", type: "text", defaultValue: title },
      { key: `seo.${id}.description`, label: "Deskripsi halaman", type: "textarea", defaultValue: "" },
      { key: `seo.${id}.image`, label: "Gambar saat halaman dibagikan", type: "image", defaultValue: "" },
    ],
  })),
  {
    id: "admin-brand",
    label: "Identitas layar admin",
    fields: [
      { key: "admin.login.image", label: "Foto latar login", type: "image", defaultValue: "/images/01.webp" },
      { key: "admin.login.imageAlt", label: "Keterangan foto latar", type: "text", defaultValue: "Lingkungan SMA Widya Darma" },
      { key: "admin.login.label", label: "Label di atas nama sekolah", type: "text", defaultValue: "Administrator" },
      { key: "admin.login.footer", label: "Catatan di bawah halaman login", type: "text", defaultValue: "© 2026 SMA Widya Darma · Akses khusus pengelola resmi" },
    ],
  },
];

export const siteContentGroups = [...coreContentGroups, ...publicContentGroups, ...settingsGroups];
