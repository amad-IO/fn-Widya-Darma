"use client";

import { useRouter } from "next/navigation";

export default function TeacherNotice({ failed }: { failed: boolean }) {
  const router = useRouter();
  return (
    <span role="status" className="block text-center">
      {failed ? "Data guru belum dapat dimuat." : "Belum ada profil guru yang tersedia."}
      {failed && (
        <button type="button" className="ml-2 underline" onClick={() => router.refresh()}>
          Coba lagi
        </button>
      )}
    </span>
  );
}
