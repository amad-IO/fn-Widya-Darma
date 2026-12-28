import { z } from "zod";

export const questionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Tulis pertanyaan terlebih dahulu.")
    .max(2000, "Pertanyaan maksimal 2.000 karakter."),
});

export type QuestionValues = z.infer<typeof questionSchema>;

const chatPrompts = [
  { topic: "Alamat sekolah", question: "Di mana alamat sekolah?", keywords: ["lokasi", "dimana"] },
  { topic: "Visi dan misi", question: "Apa visi dan misi sekolah?", keywords: ["visimisi", "visimsi"] },
  { topic: "Fasilitas", question: "Apa saja fasilitas sekolah?", keywords: ["sarana", "prasarana"] },
];

export function suggestQuestions(value: string) {
  if (value.includes("\n")) return [];
  const query = value.trim().toLowerCase();
  if (!query) return chatPrompts;
  const terms = query.split(/[\s-]+/);
  return chatPrompts.filter(({ question, keywords }) => {
    const text = question.toLowerCase();
    if (text === query) return false;
    const words = [...text.slice(0, -1).split(" "), ...keywords];
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  });
}
