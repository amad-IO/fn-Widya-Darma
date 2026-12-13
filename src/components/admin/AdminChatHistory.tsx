"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";

type ChatHistory = {
  topics?: { topic: string; total: number }[];
  popular: { question: string; total: number }[];
  history: {
    data: { message_id: number; question: string; answer: string | null; created_at: string }[];
    current_page: number;
    last_page: number;
  };
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta",
});

const topicLabels: Record<string, string> = {
  spmb: "SPMB", profil: "Profil Sekolah", kontak: "Kontak Sekolah",
  visi_misi: "Visi & Misi", ekskul: "Ekstrakurikuler", program: "Program", berita: "Berita",
};

export default function AdminChatHistory() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ChatHistory>();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    adminApi<ChatHistory>(`/chat-history?page=${page}`)
      .then((result) => { if (active) setData(result); })
      .catch((failure: Error) => { if (active) setError(failure.message); });
    return () => { active = false; };
  }, [page]);

  function changePage(next: number) {
    setError("");
    setPage(next);
  }

  return (
    <section aria-label="Riwayat Tanya AI" className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      {data?.topics?.length ? (
        <div>
          <h2 className="text-lg font-bold">Topik yang sering ditanyakan</h2>
          <p className="text-sm text-slate-600">Berdasarkan topik jawaban dalam 30 hari terakhir.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {data.topics.map(({ topic, total }) => (
              <li key={topic} className="rounded-full bg-blue-50 px-3 py-1 text-sm text-primary">
                {topicLabels[topic] ?? topic.replaceAll("_", " ")} · {total}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div>
        <h2 className="text-lg font-bold">Pertanyaan yang berulang</h2>
        <p className="text-sm text-slate-600">Jumlah kemunculan dalam 30 hari terakhir.</p>
        {data?.popular.length ? (
          <ol className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {data.popular.map(({ question, total }) => (
              <li key={question} className="flex items-start justify-between gap-4 p-3 text-sm">
                <span className="min-w-0 break-words">{question}</span>
                <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-primary">{total} kali</span>
              </li>
            ))}
          </ol>
        ) : data && <p className="mt-3 text-sm text-slate-600">Belum ada pertanyaan dalam 30 hari terakhir.</p>}
      </div>
      <div className="space-y-3">
        <h2 className="text-lg font-bold">Pertanyaan dan jawaban</h2>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {!error && data?.history.current_page !== page && <p role="status" className="text-sm text-slate-600">Memuat riwayat…</p>}
        {data?.history.current_page === page && (
          <>
            {!data.history.data.length && <p className="text-sm text-slate-600">Belum ada riwayat.</p>}
            <ul className="space-y-2">
              {data.history.data.map((entry) => (
                <li key={entry.message_id}>
                  <details className="rounded-xl border border-slate-200 p-3">
                    <summary className="cursor-pointer break-words text-sm font-semibold">{entry.question}</summary>
                    <p className="mt-2 text-xs text-slate-500">{dateFormat.format(new Date(entry.created_at))}</p>
                    <p className="mt-2 whitespace-pre-wrap break-words text-sm">{entry.answer ?? "Belum ada jawaban."}</p>
                  </details>
                </li>
              ))}
            </ul>
            {data.history.last_page > 1 && (
              <nav aria-label="Halaman riwayat" className="flex items-center gap-3 text-sm">
                <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)} className="text-primary disabled:opacity-40">Sebelumnya</button>
                <span>{page} / {data.history.last_page}</span>
                <button type="button" disabled={page >= data.history.last_page} onClick={() => changePage(page + 1)} className="text-primary disabled:opacity-40">Berikutnya</button>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
}
