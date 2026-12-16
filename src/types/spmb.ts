export interface SpmbWave {
  id: string;
  name: string; // e.g. "Gelombang 1"
  period: string; // e.g. "01 Oktober - 31 Desember 2026"
  status: "Aktif" | "Segera Dibuka" | "Ditutup";
  quota: string; // e.g. "120 Siswa"
}

export interface SpmbStep {
  step: number;
  title: string;
  description: string;
}

export interface SpmbFaq {
  question: string;
  answer: string;
}

export interface SpmbInfo {
  academicYear: string; // e.g. "2026/2027"
  status: "Buka" | "Segera Dibuka" | "Ditutup";
  headline: string;
  headlinePhoto: string;
  headlinePhotoAfter: number;
  subheadline: string;
  contactPhone: string; // e.g. "0812-3456-7890"
  contactEmail: string; // e.g. "spmb@widyadarma.sch.id"
  brochureUrl: string;
  registrationFormUrl: string;
  brochureFileName?: string;
  brochureUploadedAt?: string;
  waves: SpmbWave[];
  requirements: string[];
  documentsLabel: string;
  documentsTitle: string;
  documentsIntro: string;
  documents: string[];
  steps: SpmbStep[];
  faq?: SpmbFaq[];
}
