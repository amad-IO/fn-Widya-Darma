import { z } from "zod";

export const questionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Tulis pertanyaan terlebih dahulu.")
    .max(2000, "Pertanyaan maksimal 2.000 karakter."),
});

export type QuestionValues = z.infer<typeof questionSchema>;

export const chatPrompts = [
  { label: "Alamat sekolah", question: "Di mana alamat sekolah?" },
  { label: "Visi dan misi", question: "Apa visi dan misi sekolah?" },
  { label: "Fasilitas", question: "Apa saja fasilitas sekolah?" },
];

const completions = [
  ...chatPrompts.map(({ question }) => question),
  "Alamat sekolah di mana?",
  "Lokasi sekolah di mana?",
  "Visi dan misi sekolah?",
  "Visi misi sekolah?",
  "Misi sekolah apa saja?",
  "Fasilitas apa saja di sekolah?",
  "Fasilitas sekolah apa saja?",
  "Apa fasilitas sekolah?",
];

export function suggestQuestion(value: string) {
  const prefix = value.toLowerCase();
  if (/^visi(?:msi|misi) ?$/.test(prefix)) {
    return { question: "Visi dan misi sekolah?", suffix: "" };
  }
  if (prefix.trim().length < 2 || /^apa ?$/.test(prefix)) return null;
  const match = completions.find((question) => question.toLowerCase().startsWith(prefix));
  if (!match || match.length === value.length) return null;
  const suffix = match.slice(value.length);
  return { question: value + suffix, suffix };
}
