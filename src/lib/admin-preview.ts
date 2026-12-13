import type { AdminIconName } from "@/components/admin/AdminIcon";
import { teachers } from "./school";

export type AdminSection =
  "dashboard" | "guru" | "spmb" | "galeri" | "basis-pengetahuan" | "pengumuman";
export type PublicationStatus = "Terbit" | "Draf" | "Dalam tinjauan";
export const adminNavigation: {
  id: AdminSection;
  label: string;
  icon: AdminIconName;
  caption: string;
}[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "dashboard",
    caption: "Ringkasan pengelolaan website sekolah.",
  },
  {
    id: "guru",
    label: "Data Guru",
    icon: "people",
    caption: "Direktori profil tenaga pendidik sekolah.",
  },
  {
    id: "spmb",
    label: "Informasi SPMB",
    icon: "calendar",
    caption: "Jadwal, persyaratan, dan alur penerimaan siswa baru.",
  },
  {
    id: "galeri",
    label: "Galeri Kegiatan",
    icon: "gallery",
    caption: "Dokumentasi foto dan artikel kegiatan sekolah.",
  },
  {
    id: "basis-pengetahuan",
    label: "Basis Pengetahuan AI",
    icon: "ai",
    caption: "Kelola materi resmi yang digunakan Tanya AI.",
  },
  {
    id: "pengumuman",
    label: "Pengumuman",
    icon: "article",
    caption: "Kelola pengumuman yang muncul saat pengunjung membuka website.",
  },
];

export const previewStaff = teachers.map((person) => ({
  ...person,
  subject: "Mata pelajaran belum dicantumkan.",
}));
