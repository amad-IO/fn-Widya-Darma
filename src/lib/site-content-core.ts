import { leadership, schoolContact } from "@/lib/school";
import { cmsLink, cmsMediaUrl, cmsValue, type CmsContent, type CmsField, type CmsGroup } from "@/lib/site-content";
import { photoDescription } from "@/lib/photo-description";

type FieldType = CmsField["type"];

function field(
  key: string,
  label: string,
  defaultValue: CmsField["defaultValue"],
  type: FieldType = "text",
  help?: string,
): CmsField {
  return { key, label, defaultValue, type, help };
}

function imageFields(
  key: string,
  label: string,
  src: string,
  alt?: string,
  position = "50% 50%",
): CmsField[] {
  return [
    field(`${key}.src`, label, src, "image"),
    ...(alt === undefined ? [] : [field(`${key}.alt`, `Alt — ${label}`, alt)]),
    field(`${key}.position`, `Fokus — ${label}`, position, "text", "Persentase dari kiri dan atas. Contoh 50% 40%."),
  ];
}

const cards = [
  {
    id: "profil",
    label: "Profil sekolah",
    title: "Kenali lebih dekat SMA Widya Darma",
    emphasis: "",
    description: "Profil, visi, dan misi",
    image: "/images/28.webp",
    alt: "Siswa berbaris di halaman SMA Widya Darma",
  },
  {
    id: "spmb",
    label: "Informasi SPMB",
    title: "Penerimaan murid baru {tahun}",
    emphasis: "murid baru",
    description: "Jadwal, syarat, dan alur",
    image: "/images/01.webp",
    alt: "Foto gedung dan fasilitas sekolah",
  },
  {
    id: "galeri",
    label: "Publikasi & galeri",
    title: "Cerita, karya, dan prestasi siswa",
    emphasis: "prestasi siswa",
    description: "Dokumentasi kegiatan",
    image: "/images/49.webp",
    alt: "Siswa SMA Widya Darma tampil membawa bendera dalam kegiatan sekolah",
  },
];

const focus = [
  {
    label: "Akademik",
    title: "Kurikulum Merdeka",
    description: "Pembelajaran aktif yang membantu siswa mengembangkan potensi dan minatnya.",
  },
  {
    label: "Karakter",
    title: "Pembinaan Minat, Bakat & Etika",
    description: "Pengembangan karakter melalui bimbingan konseling, kepemimpinan OSIS, dan kegiatan ekstrakurikuler.",
  },
  {
    label: "Fasilitas",
    title: "Lingkungan Belajar Nyaman & Modern",
    description: "Ruang kelas, perpustakaan, laboratorium sains, dan sarana olahraga mendukung kegiatan belajar siswa.",
  },
];

const mission = [
  {
    title: "Pembelajaran aktif",
    description: "Menyelenggarakan proses pembelajaran yang aktif, efektif dan efisien, serta menyenangkan.",
  },
  {
    title: "Pembentukan karakter",
    description: "Menanamkan nilai tanggung jawab, disiplin, jujur dan religius.",
  },
  {
    title: "Bimbingan dan pendampingan",
    description: "Melaksanakan bimbingan dan pendampingan secara efektif dan efisien.",
  },
  {
    title: "Pengembangan potensi siswa",
    description: "Membantu siswa untuk mengenali potensi dirinya sehingga dapat berkembang secara optimal.",
  },
];

const schoolFacilities = [
  "Ruang kelas ber-AC dan Wi-Fi gratis",
  "LCD proyektor di setiap kelas",
  "Lapangan olahraga",
  "Laboratorium komputer dan IPA",
  "Poliklinik",
  "Perpustakaan",
  "Masjid Baitul Qohar",
];

export const coreFooterLinks = [
  { id: "home", href: "/", label: "Beranda" },
  { id: "profile", href: "/profil", label: "Profil Sekolah" },
  { id: "teachers", href: "/guru", label: "Profil Guru" },
  { id: "admission", href: "/spmb", label: "Informasi SPMB" },
  { id: "gallery", href: "/publikasi", label: "Galeri Kegiatan" },
  { id: "chat", href: "/tanya-ai", label: "Tanya AI" },
];

const contactLabels = [
  field("contact.labelAddress", "Label alamat", "Alamat"),
  field("contact.labelEmail", "Label email", "Email"),
  field("contact.labelWhatsApp", "Label nomor WhatsApp", "WhatsApp"),
];

const defaultHomeHeroHeading = {
  line1: "Selamat datang di",
  line2: "",
  accent: "SMA Widya Darma",
};
const defaultHomeHeroDescription = [
  "Kenali SMA Widya Darma Surabaya, tempat siswa belajar, berkarya, dan mengembangkan potensi.",
  "Temukan profil sekolah, informasi pendaftaran, dan kegiatan siswa.",
];

export const coreContentGroups: CmsGroup[] = [
  {
    id: "school-identity",
    label: "Identitas, logo, dan statistik sekolah",
    fields: [
      field("school.name", "Nama lengkap sekolah", "SMA Widya Darma Surabaya"),
      field("school.shortName", "Nama singkat sekolah", "SMA Widya Darma"),
      field("school.accreditation", "Akreditasi", "B"),
      field("school.teachers", "Jumlah guru", 20, "number"),
      field("school.students", "Jumlah siswa", 140, "number"),
      field("school.curriculum", "Kurikulum", "Kurikulum Merdeka"),
      field("school.statsPeriod", "Periode statistik", "", "text", "Opsional. Contoh Tahun Ajaran 2026/2027."),
      field("school.labelAccreditation", "Label akreditasi", "Akreditasi"),
      field("school.labelTeachers", "Label jumlah guru", "Jumlah Guru"),
      field("school.labelStudents", "Label jumlah siswa", "Jumlah Siswa"),
      field("school.motto", "Motto", "EPIC (Excellent Personal in Character)"),
      field("school.logoFooter", "Logo footer", "/images/logo.webp", "image"),
      field("school.logoAdmin", "Logo admin", "/images/logo.webp", "image"),
      field("school.favicon", "Ikon tab browser", "", "image", "Kosong menggunakan ikon aplikasi bawaan."),
    ],
  },
  {
    id: "home-hero",
    label: "Beranda — pembuka",
    fields: [
      field("home.hero.title", "Judul utama", `${defaultHomeHeroHeading.line1}\n${defaultHomeHeroHeading.accent}`, "textarea"),
      field("home.hero.highlight", "Frasa sorotan", defaultHomeHeroHeading.accent),
      field("home.hero.description", "Deskripsi pembuka", defaultHomeHeroDescription.join("\n"), "textarea", "Tekan Enter untuk pindah baris di desktop."),
      ...imageFields("home.hero.photo", "Foto latar beranda", "/images/14.webp"),
    ],
  },
  ...cards.map((card): CmsGroup => {
    const key = `home.cards.${card.id}`;
    return {
      id: `home-card-${card.id}`,
      label: `Beranda — kartu ${card.label}`,
      fields: [
        field(`${key}.label`, "Label kartu", card.label, "text", "Target 12–18 karakter."),
        field(`${key}.title`, "Judul kartu", card.title, "text", card.id === "spmb"
          ? "Target 32–42 karakter. Gunakan {tahun}, {status}, atau {gelombang} untuk data SPMB."
          : "Target 32–42 karakter."),
        ...(card.id === "profil" ? [] : [field(`${key}.emphasis`, "Frasa tebal", card.emphasis, "text", "Salin bagian dari judul yang akan ditebalkan.")]),
        field(`${key}.description`, "Teks pendamping", card.description, "text", card.id === "spmb"
          ? "Target 18–28 karakter. Gunakan {tahun}, {status}, atau {gelombang} untuk data SPMB."
          : "Target 18–28 karakter."),
        ...imageFields(`${key}.photo`, "Foto kartu 3:4", card.image, card.alt),
      ],
    };
  }),
  {
    id: "school-intro",
    label: "Sekilas Sekolah — Beranda dan Profil",
    fields: [
      field("intro.title", "Judul Sekilas Sekolah", "Membangun generasi unggul melalui"),
      field("intro.accent", "Frasa aksen", "pendidikan berkualitas."),
      field("home.intro.paragraph1", "Paragraf 1 di Beranda", "SMA Widya Darma Surabaya mendampingi siswa mengembangkan kemampuan akademik, minat, dan bakat.", "textarea"),
      field("home.intro.paragraph2", "Paragraf 2 di Beranda", "Pembelajaran dan kegiatan sekolah memberi ruang bagi siswa untuk berlatih bekerja sama dan bertanggung jawab.", "textarea"),
      field("profile.intro.history", "Paragraf sejarah di Profil", "SMA Widya Darma didirikan untuk menyediakan pendidikan menengah yang dapat diakses masyarakat.", "textarea"),
      field("profile.intro.progress", "Paragraf perkembangan di Profil", "Sekolah mengembangkan pembelajaran aktif dan memberi ruang bagi siswa untuk menekuni minat melalui kegiatan ekstrakurikuler.", "textarea"),
      field("profile.intro.present", "Paragraf kondisi sekarang di Profil", "Kegiatan belajar didukung oleh ruang kelas, perpustakaan, laboratorium sains, dan sarana olahraga.", "textarea"),
      field("profile.facilities", "Daftar fasilitas", schoolFacilities, "json"),
      ...imageFields("home.intro.photo", "Foto kampus di Beranda", "/images/14.webp", "Lingkungan SMA Widya Darma"),
      field("home.intro.badge", "Label atas foto", "", "text", "Opsional. Kosongkan untuk menyembunyikan label."),
      field("home.intro.captionLabel", "Label bawah foto", "Suasana Belajar"),
      field("home.intro.caption", "Kalimat bawah foto", "Lingkungan kondusif yang mendukung tumbuh kembang akademik dan karakter siswa."),
      ...focus.flatMap((item, index) => [
        field(`intro.pillars.${index + 1}.label`, `Topik ${index + 1} — label`, item.label),
        field(`intro.pillars.${index + 1}.title`, `Topik ${index + 1} — judul`, item.title),
        field(`intro.pillars.${index + 1}.description`, `Topik ${index + 1} — deskripsi`, item.description, "textarea"),
      ]),
    ],
  },
  {
    id: "staff-preview",
    label: "Pratinjau guru — Beranda dan Profil",
    fields: [
      field("staff.label", "Label bagian", "Profil Guru"),
      field("staff.title", "Judul baris pertama", "Pendidik berdedikasi, membimbing"),
      field("staff.accent", "Judul baris aksen", "generasi berprestasi"),
      field("staff.description", "Kalimat pengantar", "{jumlah} guru dalam keluarga {sekolah}.", "text", "Gunakan {jumlah} dan {sekolah} untuk mengisi data otomatis."),
      field("staff.button", "Teks tombol", "Lihat semua guru"),
      field("staff.buttonHref", "Tujuan tombol pratinjau guru", "/guru", "url"),
      field("home.staff.featured", "Urutan guru unggulan Beranda", [], "json", "Daftar ID guru sesuai urutan, contoh [2, 4]. Kosong memakai urutan direktori."),
      field("profile.staff.featured", "Urutan guru unggulan Profil", [], "json", "Daftar ID guru sesuai urutan, contoh [2, 4]. Kosong memakai urutan direktori."),
    ],
  },
  {
    id: "principal",
    label: "Kepala sekolah dan sambutan",
    fields: [
      field("school.principal.label", "Label sambutan", "Sambutan Kepala Sekolah"),
      field("school.principal.title", "Judul sambutan", "Selamat datang di Website"),
      field("school.principal.accent", "Aksen judul sambutan", "SMA Widya Darma Surabaya."),
      field("school.principal.paragraphs", "Isi sambutan", "Sebagai kepala sekolah, saya berkomitmen untuk membangun lingkungan pendidikan yang aman, nyaman, inspiratif, dan berkualitas. Bersama seluruh warga sekolah, kami terus berupaya mengembangkan potensi peserta didik agar unggul dalam kepribadian dan optimal dalam intelektual, serta mampu meraih masa depan yang gemilang.\n\nMari bersinergi dan melangkah bersama untuk mewujudkan pendidikan yang bermutu dan berkarakter.", "textarea", "Pisahkan paragraf dengan satu baris kosong."),
      field("school.principal.name", "Nama dan gelar kepala sekolah", ""),
      field("school.principal.role", "Jabatan kepala sekolah", "Kepala Sekolah SMA Widya Darma Surabaya"),
      ...imageFields("school.principal.photo", "Foto kepala sekolah 4:5", leadership[0].image, "Foto kepala sekolah SMA Widya Darma", "50% 0%"),
    ],
  },
  {
    id: "home-publications",
    label: "Beranda — pratinjau publikasi",
    fields: [
      field("home.publications.label", "Label bagian", "Publikasi & Galeri"),
      field("home.publications.title", "Judul bagian pertama", "Momen belajar, berkarya,"),
      field("home.publications.accent", "Judul bagian aksen", "dan berprestasi"),
      field("home.publications.description", "Deskripsi", "Berita, jurnal, karya, prestasi, dan kegiatan ekstrakurikuler SMA Widya Darma."),
      field("home.publications.button", "Teks tombol", "Lihat semua publikasi"),
      field("home.publications.buttonHref", "Tujuan tombol", "/publikasi", "url"),
      field("home.publications.featured", "Urutan publikasi unggulan", [], "json", 'Daftar slug publikasi, contoh ["lomba-sains", "pentas-seni"]. Kosong memakai publikasi terbaru.'),
    ],
  },
  {
    id: "school-profile",
    label: "Pembuka Profil Sekolah",
    fields: [
      field("profile.hero.label", "Label pembuka", "PROFIL"),
      field("profile.hero.title", "Judul pembuka", "", "text", "Kosong memakai nama singkat sekolah."),
      ...imageFields("profile.hero.photo", "Foto kampus", "/images/01.webp", "Foto kampus SMA Widya Darma"),
      field("profile.hero.paragraph1", "Paragraf perkenalan 1", "SMA Widya Darma adalah sekolah menengah atas di Ketintang, Surabaya. Sekolah mendampingi siswa mengembangkan kemampuan akademik, karakter, dan minat melalui pembelajaran di kelas dan kegiatan di luar kelas.", "textarea"),
      field("profile.hero.paragraph2", "Paragraf perkenalan 2", "Siswa dapat mengembangkan bakat dan belajar bekerja sama melalui kegiatan seperti Pramuka, olahraga, tari, dan musik.", "textarea"),
    ],
  },
  {
    id: "school-profile-vision",
    label: "Visi Sekolah",
    fields: [
      field("profile.vision.heading", "Judul bagian visi dan misi", "Visi & Misi"),
      field("profile.vision.label", "Label visi", "Visi Sekolah"),
      field("profile.vision.quote", "Kutipan visi resmi", "Unggul dalam kepribadian optimal dalam intelektual", "textarea"),
      field("profile.vision.description", "Penjelasan visi", "Visi ini menjadi arah pembelajaran, pembinaan karakter, dan pengembangan minat siswa di sekolah.", "textarea"),
      ...imageFields("profile.vision.photo1", "Foto visi 1", "/images/32.webp", "Siswa SMA Widya Darma", "35% 20%"),
      ...imageFields("profile.vision.photo2", "Foto visi 2", "/images/14.webp", "Kampus SMA Widya Darma", "50% 65%"),
      ...imageFields("profile.vision.photo3", "Foto visi 3", "/images/31.webp", "Kelas SMA Widya Darma", "30% 25%"),
    ],
  },
  {
    id: "school-profile-mission",
    label: "Misi Sekolah",
    fields: [
      field("profile.mission.label", "Label misi", "Misi Sekolah"),
      field("profile.mission.heading", "Judul pengantar misi", "Pembelajaran, pengembangan potensi, dan pembentukan karakter."),
      field("profile.mission.points", "Poin misi", mission, "json", "Isi judul (title) dan penjelasan (description) setiap poin. Urutan mengikuti daftar."),
      ...imageFields("profile.mission.photo1", "Foto misi 1", "/images/33.webp", "Perpustakaan SMA Widya Darma", "50% 25%"),
      ...imageFields("profile.mission.photo2", "Foto misi 2", "/images/34.webp", "Aktivitas siswa SMA Widya Darma", "70% 25%"),
      ...imageFields("profile.mission.photo3", "Foto misi 3", "/images/41.webp", "Fasilitas belajar SMA Widya Darma", "65% 35%"),
    ],
  },
  {
    id: "teacher-directory",
    label: "Pembuka Profil Guru",
    fields: [
      ...imageFields("teachers.hero.photo", "Foto latar direktori", "/images/50.webp", "Pendidik dan tenaga kependidikan SMA Widya Darma", "50% 0%"),
      field("teachers.hero.label", "Label pembuka", "Direktori Guru"),
      field("teachers.hero.line1", "Judul baris pertama", "Pendidik berdedikasi,"),
      field("teachers.hero.line2", "Judul baris kedua", "membimbing"),
      field("teachers.hero.accent", "Judul baris aksen", "generasi berprestasi"),
      field("teachers.hero.description", "Pengantar", "Mengenal {jumlah} guru {sekolah}.", "text", "Gunakan {jumlah} dan {sekolah} untuk mengisi data otomatis."),
      field("teachers.breadcrumbHome", "Label awal breadcrumb", "Beranda"),
      field("teachers.breadcrumbPage", "Label halaman pada breadcrumb", "Profil Guru"),
    ],
  },
  {
    id: "teacher-directory-list",
    label: "Daftar Guru",
    fields: [
      field("teachers.directory.heading", "Judul daftar", "Daftar Nama Guru"),
      field("teachers.directory.count", "Keterangan jumlah", "Jumlah: {jumlah} guru", "text", "Gunakan {jumlah} untuk mengisi jumlah otomatis."),
      field("teachers.directory.code", "Label kode pada kartu", "Kode guru"),
      field("teachers.fallbackPhoto", "Foto pengganti jika profil belum punya foto", "/images/staff-placeholder.svg", "image"),
    ],
  },
  {
    id: "school-contact",
    label: "Kontak sekolah dan media sosial",
    fields: [
      field("contact.address", "Alamat sekolah", schoolContact.address, "textarea"),
      field("contact.email", "Email sekolah", schoolContact.email),
      field("contact.whatsapp", "Nomor WhatsApp", schoolContact.whatsappDisplay, "text", "Simpan nomor lokal atau internasional. Tautan wa.me dibuat otomatis."),
      field("contact.whatsappLabel", "Teks tombol WhatsApp", "Tanya melalui WhatsApp"),
      field("contact.whatsappFloatingLabel", "Teks tombol WhatsApp mengambang", "WhatsApp"),
      field("contact.socials", "Daftar media sosial", schoolContact.socialMedia, "json", "Isi nama platform (label), nama akun (account), dan URL HTTPS (url). Urutan mengikuti daftar."),
      ...contactLabels,
      field("contact.pageTitle", "Judul halaman Kontak", "Kontak Sekolah"),
      field("contact.infoTitle", "Judul kartu alamat dan kontak", "Alamat & Kontak"),
      field("contact.socialTitle", "Judul kartu media sosial", "Media Sosial"),
    ],
  },
  {
    id: "footer",
    label: "Footer",
    fields: [
      field("footer.description", "Ringkasan sekolah", "Mewujudkan generasi berkarakter unggul, berwawasan luas, dan siap menghadapi tantangan masa depan melalui pendidikan berkualitas.", "textarea"),
      field("footer.navigationLabel", "Judul kolom navigasi", "Navigasi"),
      ...coreFooterLinks.map((item) => field(`footer.links.${item.id}`, `Label tautan ${item.label}`, item.label)),
      ...coreFooterLinks.map((item) => field(`footer.links.${item.id}.href`, `Tujuan tautan ${item.label}`, item.href, "url")),
      field("footer.contactTitle", "Judul kolom kontak", "Kontak Sekolah"),
      field("footer.helpTitle", "Judul pusat layanan", "Pusat Layanan"),
      field("footer.helpText", "Keterangan pusat layanan", "Butuh konsultasi atau informasi pendaftaran siswa baru? Hubungi kami langsung melalui WhatsApp.", "textarea"),
      field("footer.socialLabel", "Label daftar sosial untuk pembaca layar", "Media sosial sekolah"),
      field("footer.copyright", "Teks hak cipta", "© 2026 {sekolah}. All rights reserved.", "text", "Gunakan {sekolah} untuk nama singkat sekolah."),
    ],
  },
];

const defaults = new Map(coreContentGroups.flatMap((group) => group.fields.map((item) => [item.key, item.defaultValue] as const)));

export function coreText(content: CmsContent, key: string) {
  const fallback = defaults.get(key);
  return cmsValue(content, key, typeof fallback === "string" ? fallback : "");
}

export function getHomeHeroHeading(content: CmsContent) {
  const line1 = cmsValue(content, "home.hero.line1", defaultHomeHeroHeading.line1);
  const line2 = cmsValue(content, "home.hero.line2", defaultHomeHeroHeading.line2);
  const accent = cmsValue(content, "home.hero.accent", defaultHomeHeroHeading.accent);
  const previousTitle = [line1, [line2, accent].filter(Boolean).join(" ")].filter(Boolean).join("\n");
  return {
    title: cmsValue(content, "home.hero.title", previousTitle),
    highlight: cmsValue(content, "home.hero.highlight", accent),
  };
}

export function getHomeHeroDescription(content: CmsContent) {
  const previousDescription = defaultHomeHeroDescription
    .map((line, index) => cmsValue(content, `home.hero.description${index + 1}`, line))
    .filter(Boolean)
    .join("\n");
  return cmsValue(content, "home.hero.description", previousDescription);
}

export function coreNumber(content: CmsContent, key: string) {
  const fallback = defaults.get(key);
  return cmsValue(content, key, typeof fallback === "number" ? fallback : 0);
}

export function coreList(content: CmsContent, key: string) {
  const fallback = defaults.get(key);
  const value = cmsValue(content, key, Array.isArray(fallback) ? fallback : []);
  return Array.isArray(value) ? value : [];
}

export function coreMediaPath(content: CmsContent, key: string) {
  return cmsMediaUrl(coreText(content, key));
}

export function coreLink(content: CmsContent, key: string) {
  return cmsLink(coreText(content, key), String(defaults.get(key) ?? ""));
}

export function coreImage(content: CmsContent, key: string) {
  const position = coreText(content, `${key}.position`);
  const sourceKey = `${key}.src`;
  const fallback = String(defaults.get(sourceKey) ?? "");
  const src = coreMediaPath(content, sourceKey) || fallback;
  return {
    src,
    alt: photoDescription(content, sourceKey, src, fallback, String(defaults.get(`${key}.alt`) ?? "")),
    position: /^\d{1,3}% \d{1,3}%$/.test(position) ? position : String(defaults.get(`${key}.position`) ?? "50% 50%"),
  };
}

export function coreUnoptimized(src: string) {
  return src.startsWith("/api/media?") || /^https?:\/\//i.test(src);
}

export function coreTemplate(content: CmsContent, key: string, values: Record<string, string | number>) {
  return coreText(content, key).replace(/\{([a-z]+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

export function getPrincipal(content: CmsContent) {
  return {
    label: coreText(content, "school.principal.label"),
    title: coreText(content, "school.principal.title"),
    accent: coreText(content, "school.principal.accent"),
    paragraphs: coreText(content, "school.principal.paragraphs").split(/\n\s*\n/).filter((text) => text.trim()),
    name: coreText(content, "school.principal.name"),
    role: coreText(content, "school.principal.role"),
    image: coreImage(content, "school.principal.photo"),
  };
}

export function getMissionPoints(content: CmsContent) {
  return coreList(content, "profile.mission.points").flatMap((item) =>
    item && typeof item === "object" && !Array.isArray(item) &&
      typeof item.title === "string" && typeof item.description === "string"
      ? [{ title: item.title, description: item.description }]
      : [],
  );
}

export function siteContact(content: CmsContent) {
  const input = coreText(content, "contact.whatsapp").trim();
  const digits = input.replace(/\D/g, "");
  const countryNumber = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const valid = /^62\d{8,13}$/.test(countryNumber);
  const socialMedia = coreList(content, "contact.socials").flatMap((item) =>
    item && typeof item === "object" && !Array.isArray(item) &&
      typeof item.label === "string" && typeof item.account === "string" &&
      typeof item.url === "string" && /^https?:\/\//i.test(cmsLink(item.url))
      ? [{ label: item.label, account: item.account, url: cmsLink(item.url) }]
      : [],
  );
  return {
    address: coreText(content, "contact.address"),
    email: coreText(content, "contact.email"),
    whatsappDisplay: valid ? input : schoolContact.whatsappDisplay,
    whatsappUrl: valid ? `https://wa.me/${countryNumber}` : schoolContact.whatsappUrl,
    whatsappLabel: coreText(content, "contact.whatsappLabel"),
    whatsappFloatingLabel: coreText(content, "contact.whatsappFloatingLabel"),
    socialMedia,
  };
}
