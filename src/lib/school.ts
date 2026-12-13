import { imageAsset } from "./media";

export const profileLinks = [
  { label: "Profil sekolah", href: "/profil" },
  { label: "Profil guru", href: "/guru" },
];

export const publicationCategories = [
  "Berita",
  "Jurnal",
  "Karya",
  "Prestasi",
  "Ekstrakurikuler",
  "Jurnal Karya",
  "Galeri Kegiatan",
] as const;
export type PublicationCategory = (typeof publicationCategories)[number];
export type Publication = {
  slug: string;
  category: PublicationCategory;
  title: string;
  excerpt: string;
  image: string;
  coverImage?: string;
  coverPosition?: string;
  photos?: { src: string; alt: string }[];
  authorName?: string;
  activityDate?: string;
  article?: string[];
};
export type Staff = {
  id: string;
  code?: string | number;
  name: string;
  role: string;
  image: string;
  badge?: string;
  department?: string;
  alumni?: string;
  experience?: string;
};

const teacherNames = [
  "Suharni, S.Pd.",
  "Drs. Sumarno, S.E., M.M.",
  "Tri Hastutik, S.Pd.",
  "Tri Indarwati, S.Pd.",
  "Naning Tri Rahayu, S.E., M.Ak.",
  "Moya Arfiana, S.Pd.",
  "Sharvina Yudatika, S.Pd.",
  "Anisa Nur Vitria, S.Pd.",
  "Dwi Nona Ayu Kharisma, S.Pd.",
  "Ernasari, S.Pd.",
  "Aldika Perdani, S.Pd.",
  "Vahemas Aditya P. Putra, S.Si., M.Pd.",
  "Dwi Savitri Vidyawati, S.Si.",
  "M. Husni Hamdani, S.Hum., M.Pd.",
  "Aji Restu Septian Arwanto, S.Pd.",
  "Redy Dwi Kristiyanto, S.Sosio.",
  "Lilik Aisyah, S.Pd.",
  "Aprilia Dyah Wulandari, S.Pd.",
  "Dina Adelia Waluyo, S.Pd.",
  "Better Boy Nainggolan, S.Pd.K.",
];

export const teachers: Staff[] = teacherNames.map((name, index) => ({
  id: `guru-${index + 1}`,
  code: index + 1,
  name,
  role: "Guru",
  image: "/images/staff-placeholder.svg",
}));

export const leadership: Staff[] = [
  {
    id: "kepala",
    name: "Kepala Sekolah",
    role: "Pimpinan sekolah",
    image: imageAsset(2),
  },
  {
    id: "kurikulum",
    name: "",
    role: "Wakil kepala sekolah · Kurikulum",
    image: "/images/staff-placeholder.svg",
  },
  {
    id: "kesiswaan",
    name: "",
    role: "Wakil kepala sekolah · Kesiswaan",
    image: "/images/staff-placeholder.svg",
  },
  {
    id: "sarana",
    name: "",
    role: "Wakil kepala sekolah · Sarana dan prasarana",
    image: "/images/staff-placeholder.svg",
  },
];

const configuredNumber = process.env.NEXT_PUBLIC_SCHOOL_WHATSAPP?.replace(
  /\D/g,
  "",
);
const whatsappNumber =
  configuredNumber && /^62\d{8,13}$/.test(configuredNumber)
    ? configuredNumber
    : "6285921095353";

export const schoolContact = {
  address: "Jl. Ketintang No. 147-151, Surabaya",
  email: "smawdsby@gmail.com",
  whatsappDisplay:
    whatsappNumber === "6285921095353" ? "085921095353" : `+${whatsappNumber}`,
  whatsappUrl: `https://wa.me/${whatsappNumber}`,
  socialMedia: [
    {
      label: "TikTok",
      account: "smadya.official",
      url: "https://www.tiktok.com/@smadyaofficial?_r=1&_t=ZS-9B5QiKiteBs",
    },
    {
      label: "Instagram",
      account: "smadya_official",
      url: "https://www.instagram.com/smadya_official?dlrf=b3l6MTVvdmJveGYw",
    },
    {
      label: "YouTube",
      account: "SMA WIDYA DARMA SURABAYA",
      url: "https://youtube.com/@smadyajaya?si=1nzEfnm1IHo61q1W",
    },
  ],
};
