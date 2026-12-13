import { gallery } from "@/lib/constants";
import { collageLayoutKey, collageSlotAspects, defaultCollageText } from "@/lib/collage-settings";
import { leadership } from "@/lib/school";
import { cmsLink, cmsMediaUrl, cmsValue, type CmsContent, type CmsField, type CmsGroup } from "@/lib/site-content";
import { photoDescription, photoDescriptionKey } from "@/lib/photo-description";

type TextDefinition = [key: string, label: string, value: string, type?: CmsField["type"]];

function fields(prefix: string, definitions: TextDefinition[]): CmsField[] {
  return definitions.map(([key, label, defaultValue, type]) => ({
    key: `${prefix}.${key}`,
    label,
    type: type ?? "text",
    defaultValue,
  }));
}

export const admissionDefaults = {
  ticket: [
    { label: "Penumpang", value: "Calon Siswa Baru" },
    { label: "Kelas", value: "X (Sepuluh)" },
    { label: "Dari", value: "SMP / MTs" },
    { label: "Tujuan", value: "SMA Widya Darma" },
  ],
  schedule: [
    { gelombang: "Gelombang 1", date: "01 Jan – 28 Feb 2026", status: "Selesai", quota: "", discount: "" },
    { gelombang: "Gelombang 2", date: "01 Mar – 30 Apr 2026", status: "Sedang Berjalan", quota: "", discount: "" },
    { gelombang: "Pengumuman", date: "15 Mei 2026", status: "Akan Datang", quota: "", discount: "" },
    { gelombang: "Daftar Ulang", date: "20 – 31 Mei 2026", status: "Akan Datang", quota: "", discount: "" },
  ],
  requirements: [
    "Lulusan SMP/MTs atau sederajat",
    "Berusia maksimal 21 tahun saat pendaftaran",
    "Nilai rata-rata rapor minimal 7.00",
    "Berkelakuan baik dan tidak sedang dalam masalah hukum",
    "Berbadan sehat jasmani dan rohani",
    "Mengisi formulir pendaftaran secara lengkap",
  ],
  documents: [
    "Fotokopi ijazah / surat keterangan lulus (dilegalisir)",
    "Fotokopi SKHUN / nilai ujian (dilegalisir)",
    "Fotokopi KK dan KTP orang tua / wali",
    "Fotokopi akta kelahiran",
    "Pas foto terbaru ukuran 3×4 (4 lembar, latar biru)",
    "Fotokopi rapor semester 1–5 (dilegalisir)",
    "Surat keterangan sehat dari dokter / puskesmas",
  ],
  steps: [
    { title: "Ambil Formulir", desc: "Datang ke kantor TU sekolah atau unduh formulir pendaftaran melalui tautan yang tersedia di halaman ini. Isi dengan lengkap dan benar." },
    { title: "Siapkan Dokumen", desc: "Lengkapi seluruh dokumen yang dipersyaratkan. Pastikan semua fotokopi telah dilegalisir dan pas foto sesuai ketentuan." },
    { title: "Serahkan Berkas", desc: "Kumpulkan berkas pendaftaran ke kantor TU SMA Widya Darma pada jam kerja (07.00–14.00 WIB). Anda akan menerima bukti penerimaan berkas." },
    { title: "Verifikasi & Seleksi", desc: "Panitia melakukan verifikasi kelengkapan berkas. Jika diperlukan, calon siswa akan dipanggil untuk mengikuti tes seleksi atau wawancara." },
    { title: "Pengumuman Hasil", desc: "Hasil seleksi diumumkan melalui papan pengumuman sekolah dan halaman resmi website. Calon siswa yang diterima wajib melakukan daftar ulang." },
    { title: "Daftar Ulang", desc: "Calon siswa yang dinyatakan diterima wajib melakukan daftar ulang sesuai jadwal yang ditentukan dengan membawa dokumen asli." },
  ],
  fees: [
    { label: "Uang Pangkal (sekali bayar)", value: "Rp X.XXX.XXX", note: "Dibayar saat daftar ulang" },
    { label: "SPP per Bulan", value: "Rp XXX.XXX", note: "Dibayar tiap bulan" },
    { label: "Uang Gedung", value: "Rp X.XXX.XXX", note: "Dibayar saat daftar ulang" },
    { label: "Seragam Sekolah", value: "Rp XXX.XXX", note: "Paket lengkap 3 seragam" },
    { label: "Buku & Modul", value: "Rp XXX.XXX", note: "Per tahun ajaran" },
    { label: "Kegiatan Ekskul", value: "Rp XXX.XXX", note: "Per semester" },
  ],
  faq: [{ question: "", answer: "" }],
};

export const collageOverrideDefaults = [{ slot: "", image: "", alt: "", position: "" }];

const admissionGroups: CmsGroup[] = [
  { id: "spmb-penerimaan", label: "SPMB · Pembuka dan tiket", fields: [
    ...fields("spmb", [
      ["breadcrumbs.home", "Breadcrumb Beranda", "Beranda"],
      ["breadcrumbs.page", "Breadcrumb halaman", "SPMB"],
      ["period.year", "Tahun ajaran", "2026/2027"],
      ["period.status", "Status penerimaan", "Pendaftaran Dibuka"],
      ["period.wave", "Gelombang", "Gel. 01"],
      ["hero.prefix", "Judul sebelum foto kecil", "Tiket menuju"],
      ["hero.suffix", "Judul setelah foto kecil", "masa depanmu"],
      ["hero.accent", "Frasa judul bergaris", "sudah dibuka."],
      ["hero.inlineImage", "Foto kecil di judul", "/images/34.webp", "image"],
      ["hero.inlinePosition", "Titik fokus foto kecil", "60% 30%"],
      ["hero.ticketImage", "Foto utama tiket", "/images/33.webp", "image"],
      ["hero.ticketAlt", "Keterangan foto tiket", "Guru dan siswa SMA Widya Darma belajar bersama di perpustakaan"],
      ["hero.ticketPosition", "Titik fokus foto tiket", "50% 30%"],
      ["ticket.label", "Label tiket", "Admission Pass"],
      ["ticket.yearLabel", "Label tahun ajaran", "Tahun Ajaran"],
      ["ticket.code", "Awalan kode tiket", "SMAWD-SPMB"],
      ["ticket.button", "Teks tombol tiket", "Lihat syarat & jadwal"],
      ["ticket.url", "Tujuan tombol tiket", "#jadwal-syarat", "url"],
    ]),
    { key: "spmb.ticket.details", label: "Rincian pada tiket", type: "json", defaultValue: admissionDefaults.ticket },
  ] },
  { id: "spmb-jadwal", label: "SPMB · Jadwal, syarat dan dokumen", fields: [
    ...fields("spmb", [
      ["schedule.section", "Judul bagian jadwal dan persyaratan", "Jadwal & persyaratan SPMB"],
      ["schedule.label", "Judul kartu jadwal", "Jadwal Penerimaan"],
      ["schedule.yearLabel", "Label tahun ajaran pada jadwal", "Tahun Ajaran"],
      ["schedule.intro", "Pengantar jadwal", "Lihat jadwal setiap gelombang, pengumuman, dan daftar ulang.", "textarea"],
      ["schedule.noteLabel", "Label catatan", "Catatan:"],
      ["schedule.note", "Catatan jadwal", "Konfirmasi jadwal terbaru kepada panitia SPMB sebelum datang ke sekolah.", "textarea"],
      ["requirements.label", "Judul kartu persyaratan", "Persyaratan Calon Siswa"],
      ["requirements.title", "Subjudul persyaratan", "Akademis & Non-Akademis"],
      ["requirements.intro", "Pengantar persyaratan", "Periksa syarat sesuai jalur yang dipilih sebelum mengisi formulir pendaftaran.", "textarea"],
      ["documents.label", "Judul kartu dokumen", "Dokumen Pendaftaran"],
      ["documents.title", "Subjudul dokumen", "Berkas yang Harus Disiapkan"],
      ["documents.intro", "Pengantar dokumen", "Siapkan berkas di bawah ini agar panitia dapat memeriksa data pendaftaran.", "textarea"],
      ["documents.button", "Teks tombol unduh", "Unduh Formulir Pendaftaran"],
      ["documents.url", "Formulir PDF atau tautan resmi", "", "file"],
      ["documents.brochure", "Gambar brosur (opsional)", "", "image"],
      ["documents.brochureAlt", "Keterangan gambar brosur", "Brosur pendaftaran"],
    ]),
    { key: "spmb.schedule.rows", label: "Tahapan dan gelombang penerimaan", type: "json", defaultValue: admissionDefaults.schedule },
    { key: "spmb.requirements.items", label: "Daftar persyaratan", type: "json", defaultValue: admissionDefaults.requirements },
    { key: "spmb.documents.items", label: "Daftar dokumen", type: "json", defaultValue: admissionDefaults.documents },
  ] },
  { id: "spmb-alur", label: "SPMB · Alur dan bantuan", fields: [
    ...fields("spmb", [
      ["workflow.label", "Label bagian alur", "Alur pendaftaran"],
      ["workflow.title", "Judul alur", "Enam langkah menuju kursi impianmu"],
      ["workflow.intro", "Pengantar alur", "Ikuti alur dari pengisian formulir dan pemeriksaan berkas hingga pengumuman dan daftar ulang.", "textarea"],
      ["workflow.stepLabel", "Label sebelum nomor langkah", "Langkah"],
      ["help.title", "Judul kotak bantuan", "Butuh bantuan?"],
      ["help.body", "Bantuan, jam layanan, dan petunjuk", "Hubungi kami melalui WhatsApp atau kunjungi langsung kantor TU pada jam kerja.", "textarea"],
      ["help.whatsapp", "Nomor WhatsApp panitia", ""],
      ["help.email", "Email panitia", ""],
      ["help.button", "Teks tombol WhatsApp bantuan", ""],
    ]),
    { key: "spmb.workflow.steps", label: "Langkah pendaftaran", type: "json", defaultValue: admissionDefaults.steps },
  ] },
  { id: "spmb-biaya", label: "SPMB · Biaya dan beasiswa", fields: [
    ...fields("spmb", [
      ["fees.label", "Label bagian biaya", "Biaya pendidikan"],
      ["fees.title", "Judul bagian biaya", "Investasi terbaik untuk masa depan"],
      ["fees.intro", "Pengantar biaya", "Lihat komponen biaya masuk. Untuk nominal dan ketentuan pembayaran terbaru, hubungi bagian tata usaha.", "textarea"],
      ["fees.image", "Foto bagian biaya", "/images/32.webp", "image"],
      ["fees.alt", "Keterangan gambar biaya", "Suasana kegiatan siswa SMA Widya Darma"],
      ["fees.position", "Titik fokus foto biaya", "50% 50%"],
      ["fees.photoNote", "Catatan pada foto", "* Biaya dapat berubah. Konfirmasi ke TU untuk info terkini."],
      ["fees.tableTitle", "Judul tabel biaya", "Rincian Biaya Masuk"],
      ["fees.tableNote", "Catatan di bawah tahun ajaran", "Estimasi, belum termasuk seragam opsional"],
      ["fees.registrationLabel", "Label biaya pendaftaran", "Biaya pendaftaran"],
      ["fees.registration", "Nominal biaya pendaftaran (opsional)", ""],
      ["scholarship.label", "Label beasiswa", "Program Beasiswa"],
      ["scholarship.title", "Judul beasiswa", "Tersedia keringanan biaya & beasiswa prestasi"],
      ["scholarship.body", "Penjelasan beasiswa", "Tanyakan kepada panitia SPMB tentang pilihan keringanan biaya, persyaratan, dan cara pengajuannya.", "textarea"],
      ["scholarship.button", "Teks tombol beasiswa", "Pelajari selengkapnya"],
      ["scholarship.url", "Tautan informasi beasiswa", "#alur-pendaftaran", "url"],
    ]),
    { key: "spmb.fees.items", label: "Daftar biaya pendidikan", type: "json", defaultValue: admissionDefaults.fees },
  ] },
  { id: "spmb-ajakan", label: "SPMB · Ajakan pendaftaran dan FAQ", fields: [
    ...fields("spmb", [
      ["cta.title", "Judul baris pertama", "Jangan lewatkan kesempatan"],
      ["cta.titleSecond", "Judul baris kedua", "bergabung bersama kami."],
      ["cta.body", "Deskripsi ajakan", "Periksa jadwal dan persyaratan, lalu siapkan dokumen untuk mendaftar di SMA Widya Darma.", "textarea"],
      ["cta.button", "Teks tombol daftar", "Daftar Sekarang"],
      ["cta.url", "Tujuan tombol daftar", "#jadwal-syarat", "url"],
      ["cta.whatsapp", "Teks tombol WhatsApp", ""],
      ["faq.title", "Judul FAQ", "Pertanyaan umum"],
    ]),
    { key: "spmb.faq.items", label: "Tampilkan pertanyaan umum", type: "json", defaultValue: admissionDefaults.faq,
      help: "Isi pertanyaan dan jawaban. Jika kosong, bagian FAQ tidak ditampilkan." },
  ] },
];

export const chatShortcuts = [
  { label: "Profil sekolah", href: "/profil" },
  { label: "Informasi SPMB", href: "/spmb" },
  { label: "Kontak sekolah", href: "/kontak" },
];

const publicationGroups: CmsGroup[] = [
  { id: "publikasi-pembuka", label: "Galeri Kegiatan · Pembuka", fields: fields("publikasi", [
    ["hero.image", "Foto pembuka", "/images/48.webp", "image"],
    ["hero.alt", "Keterangan foto pembuka", "Kegiatan SMA Widya Darma"],
    ["hero.position", "Titik fokus foto pembuka", "50% 50%"],
    ["hero.label", "Label kecil pembuka", "Cerita sekolah"],
    ["hero.title", "Judul pembuka", "Publikasi & Galeri"],
    ["hero.description", "Deskripsi pembuka", "Momen belajar, berkarya, dan berprestasi dari keluarga SMA Widya Darma. Lihat cerita dan kegiatan sekolah melalui dokumentasi kami.", "textarea"],
    ["hero.button", "Teks tombol pembuka", "Jelajahi galeri"],
    ["hero.url", "Tautan tombol pembuka", "#galeri", "url"],
  ]) },
  { id: "publikasi-kolase", label: "Galeri Kegiatan · Kolase", fields: [
    ...fields("publikasi.collage", [
      ["label", "Label kolase", defaultCollageText.label],
      ["title", "Judul kolase", defaultCollageText.title],
      ["accent", "Frasa aksen kolase", defaultCollageText.accent],
      ["description", "Deskripsi kolase", defaultCollageText.description, "textarea"],
    ]),
    {
      key: "publikasi.collage.photoIds",
      label: "Pilihan foto publikasi untuk kolase",
      type: "json",
      defaultValue: [],
      help: "Pilih hingga 14 foto. Kosongkan untuk memakai urutan foto galeri. Pilihan ini tidak mengubah sampul artikel.",
    },
    { key: "publikasi.collage.overrides", label: "Pengaturan foto per slot kolase", type: "json", defaultValue: collageOverrideDefaults,
      help: "Isi slot 1–14. Jika foto kosong, slot tetap memakai foto galeri. Perubahan ini hanya berlaku untuk kolase." },
  ] },
  { id: "publikasi-daftar", label: "Galeri Kegiatan · Daftar dan detail", fields: fields("publikasi", [
    ["list.all", "Label semua kategori", "Semua"],
    ["list.search", "Petunjuk pencarian artikel", "Cari artikel…"],
    ["list.loading", "Teks pemuatan", "Memuat publikasi…"],
    ["list.empty", "Teks daftar kosong", "Belum ada publikasi untuk kategori ini."],
    ["list.error", "Teks kesalahan", "Publikasi belum dapat dimuat."],
    ["list.retry", "Tombol coba lagi", "Coba lagi"],
    ["list.reset", "Tombol reset filter", "Reset pencarian"],
    ["category.Berita", "Label kategori Berita", "Berita"],
    ["category.Jurnal", "Label kategori Jurnal", "Jurnal"],
    ["category.Karya", "Label kategori Karya", "Karya"],
    ["category.Prestasi", "Label kategori Prestasi", "Prestasi"],
    ["category.Ekstrakurikuler", "Label kategori Ekstrakurikuler", "Ekstrakurikuler"],
    ["category.Jurnal_Karya", "Label kategori Jurnal Karya", "Jurnal Karya"],
    ["category.Galeri_Kegiatan", "Label kategori Galeri Kegiatan", "Galeri Kegiatan"],
    ["detail.errorTitle", "Judul gagal memuat detail", "Publikasi belum dapat dimuat"],
    ["detail.error", "Pesan gagal memuat detail", "Silakan coba kembali beberapa saat lagi."],
    ["detail.back", "Tautan kembali ke daftar", "Kembali ke galeri"],
    ["detail.author", "Label penulis", "Ditulis oleh"],
    ["detail.explore", "Teks jelajahi kegiatan lain", "Jelajahi kegiatan lainnya"],
    ["detail.photos", "Label foto kegiatan", "Foto kegiatan"],
    ["detail.previous", "Label foto sebelumnya", "Foto sebelumnya"],
    ["detail.next", "Label foto berikutnya", "Foto berikutnya"],
  ]) },
];

const chatGroups: CmsGroup[] = [
  { id: "tanya-ai", label: "Tanya AI", fields: [
    ...fields("chat", [
      ["hero.image", "Foto latar", "/images/31.webp", "image"],
      ["hero.position", "Titik fokus foto latar", "50% 50%"],
      ["hero.label", "Label sekolah", "SMA Widya Darma"],
      ["hero.title", "Judul pembuka", "Selamat datang."],
      ["hero.subtitle", "Lanjutan judul", "Apa yang ingin"],
      ["hero.accent", "Aksen judul", "kamu ketahui?"],
      ["hero.intro", "Deskripsi pembuka", "Ruang untuk bertanya dan mengenal sekolah lebih dekat.", "textarea"],
      ["conversation.title", "Judul percakapan", "Percakapan Tanya AI"],
      ["conversation.assistant", "Nama asisten", "Tanya AI"],
      ["conversation.pending", "Teks ketika menunggu jawaban", "Menyiapkan jawaban…"],
      ["conversation.error", "Pesan ketika layanan gagal", "Layanan AI belum dapat menjawab. Kamu bisa mencoba lagi atau membuka informasi sekolah berikut.", "textarea"],
      ["composer.label", "Label kolom pertanyaan", "Pertanyaan untuk AI"],
      ["composer.placeholder", "Petunjuk isi kolom", "Tulis pertanyaanmu tentang sekolah di sini..."],
      ["composer.topic", "Label topik", "Informasi sekolah"],
      ["composer.send", "Label tombol kirim", "Kirim pertanyaan"],
      ["composer.shortcut", "Teks setelah jalan pintas keyboard", "untuk kirim"],
      ["composer.note", "Catatan di bawah kolom", "Asisten informasi SMA Widya Darma.", "textarea"],
    ]),
    { key: "chat.shortcuts", label: "Tautan bantuan dalam percakapan", type: "json", defaultValue: chatShortcuts },
  ] },
];

export const extracurricularDefaults = [
  { title: "Pramuka Widya Darma", desc: "Melatih kemandirian, kepemimpinan, dan kepedulian terhadap lingkungan melalui kegiatan kepramukaan.", image: "/images/48.webp", alt: "", position: "50% 50%", button: "Tanya jadwal kegiatan", href: "/kontak" },
  { title: "Futsal & Bola Basket", desc: "Mengembangkan kebugaran, keterampilan bermain dalam tim, dan sportivitas.", image: "/images/39.webp", alt: "", position: "50% 50%", button: "Tanya jadwal kegiatan", href: "/kontak" },
  { title: "Seni Tari & Musik Modern", desc: "Wadah bagi siswa untuk berlatih tari, bernyanyi dalam paduan suara, dan bermain musik bersama.", image: "/images/40.webp", alt: "", position: "50% 50%", button: "Tanya jadwal kegiatan", href: "/kontak" },
];

export const deputyDefaults = leadership.slice(1).map(({ name, role, image }) => ({
  name, role, image, alt: "", position: "50% 0%",
}));

export const legacyGalleryDefaults = gallery.map(({ src, alt, category }) => ({
  image: src, alt, category, position: "50% 50%",
}));

const legacyPages = [
  { id: "visi-misi", label: "Visi & Misi", intro: "Kenali arah pendidikan dan pembinaan karakter di SMA Widya Darma." },
  { id: "struktur-organisasi", label: "Struktur Organisasi", intro: "Kenali jajaran pimpinan dan tenaga kependidikan SMA Widya Darma." },
  { id: "ekstrakurikuler", label: "Ekstrakurikuler", intro: "Temukan kegiatan untuk mengembangkan minat di bidang kepanduan, olahraga, dan seni." },
  { id: "berita", label: "Berita", intro: "Ikuti kabar dan informasi terbaru dari SMA Widya Darma." },
  { id: "kegiatan", label: "Kegiatan", intro: "Lihat cerita dan dokumentasi kegiatan siswa SMA Widya Darma." },
  { id: "galeri", label: "Galeri Foto", intro: "Cerita keseharian dan kegiatan siswa SMA Widya Darma dalam foto." },
];

const legacyGroups: CmsGroup[] = [
  ...legacyPages.map(({ id, label, intro }) => ({
    id: `halaman-${id}`,
    label: `Halaman tambahan · ${label}`,
    fields: fields(id, [
      ["header.label", "Label pembuka", label],
      ["header.title", "Judul pembuka", label === "Galeri Foto" ? "Momen belajar, berkarya, dan berprestasi" : label],
      ["header.intro", "Pengantar halaman", intro, "textarea"],
      ...(id === "berita" || id === "kegiatan"
        ? [["detail.back", "Teks kembali dari detail", `Kembali ke ${label.toLowerCase()}`] as TextDefinition]
        : []),
    ]),
  })),
  { id: "halaman-visi-cta", label: "Halaman tambahan · Ajakan Visi & Misi", fields: fields("visi-misi", [
    ["vision.label", "Label visi", "Visi Sekolah"],
    ["cta.label", "Label ajakan", "Kenali sekolah kami"],
    ["cta.title", "Judul ajakan", "Punya pertanyaan?"],
    ["cta.accent", "Aksen judul ajakan", "Hubungi kami."],
    ["cta.body", "Deskripsi ajakan", "Temukan informasi selengkapnya melalui kontak sekolah.", "textarea"],
    ["cta.button", "Teks tombol ajakan", "Kontak sekolah"],
    ["cta.href", "Tautan tombol ajakan", "/kontak", "url"],
  ]) },
  { id: "halaman-bagan", label: "Halaman tambahan · Bagan organisasi", fields: [
    ...fields("struktur-organisasi", [
      ["chart.label", "Judul bagan", "Bagan organisasi · Kepala sekolah dan wakil kepala sekolah"],
      ["chart.body", "Pengantar bagan", "Bagan ini menunjukkan pembagian peran kepala sekolah dan wakil kepala sekolah.", "textarea"],
      ["staff.title", "Judul tenaga kependidikan", "Guru & tenaga kependidikan"],
      ["staff.body", "Ringkasan tenaga kependidikan", "Lihat profil para guru yang mendampingi siswa di SMA Widya Darma.", "textarea"],
      ["staff.button", "Teks tombol profil guru", "Lihat profil guru"],
    ]),
    { key: "struktur-organisasi.deputies", label: "Wakil kepala sekolah", type: "json", defaultValue: deputyDefaults },
  ] },
  { id: "halaman-ekskul-kartu", label: "Halaman tambahan · Kartu ekstrakurikuler", fields: [
    { key: "ekstrakurikuler.activities", label: "Daftar kegiatan", type: "json", defaultValue: extracurricularDefaults },
    ...fields("ekstrakurikuler", [
      ["cta.label", "Label ajakan", "Informasi ekstrakurikuler"],
      ["cta.title", "Judul ajakan", "Ingin tahu lebih banyak?"],
      ["cta.accent", "Aksen judul ajakan", "Hubungi kami."],
      ["cta.body", "Deskripsi ajakan", "Tanyakan informasi kegiatan dan pendaftaran kepada sekolah.", "textarea"],
      ["cta.button", "Teks tombol ajakan", "Kontak sekolah"],
      ["cta.href", "Tautan tombol ajakan", "/kontak", "url"],
    ]),
  ] },
  { id: "halaman-404", label: "Halaman tambahan · 404", fields: fields("not-found", [
    ["label", "Label kesalahan", "404 / Halaman tidak ditemukan"],
    ["title", "Judul kesalahan", "Halaman tidak ditemukan."],
    ["body", "Penjelasan", "Halaman yang kamu cari mungkin telah dipindah atau dihapus.", "textarea"],
    ["button", "Teks tombol kembali", "Kembali ke beranda"],
    ["image", "Ilustrasi pengganti (opsional)", "", "image"],
    ["alt", "Keterangan ilustrasi", ""],
  ]) },
  { id: "halaman-galeri-foto", label: "Halaman tambahan · Foto dan filter", fields: [
    ...fields("galeri", [
      ["filters.all", "Label semua foto", "Semua foto"],
      ["filters.kegiatan", "Label kategori kegiatan sekolah", "Kegiatan sekolah"],
      ["filters.keseharian", "Label kategori keseharian siswa", "Keseharian siswa"],
      ["empty", "Pesan galeri kosong", "Belum ada foto dalam kategori ini."],
      ["expand", "Label memperbesar foto", "Perbesar"],
      ["close", "Label menutup foto", "Tutup foto"],
      ["previous", "Label foto sebelumnya", "Foto sebelumnya"],
      ["next", "Label foto berikutnya", "Foto berikutnya"],
    ]),
    { key: "galeri.photos", label: "Foto galeri dan urutannya", type: "json", defaultValue: legacyGalleryDefaults,
      help: "Isi kategori dengan kegiatan atau keseharian." },
  ] },
];

export const publicContentGroups = [...admissionGroups, ...publicationGroups, ...chatGroups, ...legacyGroups];

const defaultValues = new Map(
  publicContentGroups.flatMap((group) => group.fields.map((field) => [field.key, field.defaultValue] as const)),
);

export function publicText(content: CmsContent, key: string) {
  const defaultValue = defaultValues.get(key);
  return cmsValue(content, key, typeof defaultValue === "string" ? defaultValue : "");
}

export function publicImage(value: string, fallback = "") {
  return cmsMediaUrl(value) || fallback;
}

export function publicPhotoAlt(content: CmsContent, sourceKey: string) {
  const defaultSource = defaultValues.get(sourceKey);
  const fallback = typeof defaultSource === "string" ? defaultSource : "";
  const source = publicImage(publicText(content, sourceKey), fallback);
  const key = photoDescriptionKey(sourceKey);
  const defaultDescription = key ? defaultValues.get(key) : "";
  return photoDescription(content, sourceKey, source, fallback, typeof defaultDescription === "string" ? defaultDescription : "");
}

export function publicPosition(value: string, fallback = "50% 50%") {
  return /^\d{1,3}% \d{1,3}%$/.test(value) ? value : fallback;
}

export function publicList<T extends string | Record<string, string>>(
  content: CmsContent,
  key: string,
  fallback: T[],
) {
  const value = cmsValue(content, key, fallback);
  const sample = fallback[0];
  return value.every((entry) => {
    if (typeof sample === "string") return typeof entry === "string";
    if (!entry || typeof entry !== "object") return false;
    return Object.keys(sample).every((field) => typeof entry[field] === "string");
  }) ? value : fallback;
}

export function getPublicationCollage(content: CmsContent) {
  const text = (key: string) => publicText(content, `publikasi.collage.${key}`);
  const photoIds = cmsValue<string[]>(content, "publikasi.collage.photoIds", [])
    .filter((id) => typeof id === "string" && /^\d+$/.test(id));
  const savedLayout = cmsValue(content, collageLayoutKey, [""]).slice(0, collageSlotAspects.length);
  const photoLayout = Array.isArray(content[collageLayoutKey]) ? savedLayout : undefined;
  const photoOverrides = publicList(content, "publikasi.collage.overrides", collageOverrideDefaults)
    .flatMap(({ slot, image, alt, position }) => {
      const index = Number(slot);
      const src = publicImage(image);
      if (!Number.isInteger(index) || index < 1 || index > collageSlotAspects.length || !src) return [];
      return [{ slot: index, image: src, alt, position: publicPosition(position, "") }];
    });
  return {
    photoIds,
    photoLayout,
    photoOverrides,
    text: { label: text("label"), title: text("title"), accent: text("accent"), description: text("description") },
  };
}

export function publicCallToAction(content: CmsContent, page: string) {
  const t = (key: string) => publicText(content, `${page}.cta.${key}`);
  return {
    label: t("label"), title: t("title"), accent: t("accent"), body: t("body"),
    button: t("button"), href: cmsLink(t("href"), "/kontak"),
  };
}
