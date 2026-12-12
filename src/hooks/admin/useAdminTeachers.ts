"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
import { fetchAll } from "@/lib/gallery-api";
import type { Teacher, TeacherCategory, TeacherStatus } from "@/types/teacher";

type TeacherRecord = {
  teacher_id: number | string;
  name: string;
  code?: string | null;
  role?: string | null;
  category?: string | null;
  subject?: string | null;
  nip?: string | null;
  nuptk?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  image?: string | null;
  expertise?: string[] | null;
  education?: string[] | null;
  bio?: string | null;
  status?: string | null;
  sort_order?: number | null;
};

const DEFAULT_IMAGE = "/images/staff-placeholder.svg";

function backendImageUrl(image?: string | null) {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image;
  if (!image.startsWith("/storage/")) return image;

  return `/api/media?path=${encodeURIComponent(image)}`;
}

function asTeacher(record: TeacherRecord, fallbackImage?: string): Teacher {
  return {
    id: String(record.teacher_id),
    name: record.name,
    code: record.code || undefined,
    role: record.role || "Guru Mata Pelajaran",
    category: (record.category || "Lainnya") as TeacherCategory,
    subject: record.subject || "-",
    nip: record.nip || undefined,
    nuptk: record.nuptk || undefined,
    email: record.email || "-",
    phone: record.phone || undefined,
    address: record.address || undefined,
    image: backendImageUrl(record.image) || fallbackImage || DEFAULT_IMAGE,
    expertise: record.expertise || undefined,
    education: record.education || undefined,
    bio: record.bio || undefined,
    status: (record.status || "Guru Tetap") as TeacherStatus,
    order: record.sort_order ?? undefined,
  };
}

function generatedEmail(teacher: Teacher) {
  const slug = teacher.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "")
    .slice(0, 42);
  return `${slug || "guru"}.${Date.now()}@widyadarma.sch.id`;
}

function teacherPayload(teacher: Teacher, imagePath: string | undefined, isUpdate: boolean) {
  const email = teacher.email && teacher.email !== "-" ? teacher.email : undefined;
  return {
    name: teacher.name,
    email: email ?? (isUpdate ? undefined : generatedEmail(teacher)),
    code: teacher.code || null,
    subject: teacher.subject || null,
    bio: teacher.bio || null,
    role: teacher.role,
    category: teacher.category,
    status: teacher.status,
    sort_order: teacher.order ?? 1,
    education: teacher.education ?? [],
    image: imagePath,
  };
}

async function uploadTeacherImage(imageFile: File) {
  const formData = new FormData();
  formData.set("folder", "teachers");
  formData.set("image", imageFile);
  const result = await adminApi<{ image_url?: string; path?: string }>("/upload", {
    method: "POST",
    body: formData,
  });
  const path = result.image_url || result.path;
  if (!path) throw new Error("Server tidak mengembalikan alamat gambar.");
  return path;
}

export function useAdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refreshTeachers = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const records = await fetchAll<TeacherRecord>("/api/admin/teachers");
      setTeachers(records.map((teacher) => asTeacher(teacher)));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Data guru gagal dimuat.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshTeachers();
  }, [refreshTeachers]);

  const saveTeacher = useCallback(
    async (teacher: Teacher, imageFile?: File) => {
      const isUpdate = !teacher.id.startsWith("guru-");
      const imagePath = imageFile ? await uploadTeacherImage(imageFile) : undefined;
      const response = await adminApi<TeacherRecord>(
        isUpdate ? `/teachers/${teacher.id}` : "/teachers",
        {
          method: isUpdate ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(teacherPayload(teacher, imagePath, isUpdate)),
        },
      );
      const savedTeacher = asTeacher(
        response,
        imagePath ? backendImageUrl(imagePath) : teacher.image,
      );
      setTeachers((current) =>
        isUpdate
          ? current.map((item) => (item.id === savedTeacher.id ? savedTeacher : item))
          : [savedTeacher, ...current],
      );
      return savedTeacher;
    },
    [],
  );

  const removeTeacher = useCallback(async (id: string) => {
    await adminApi<null>(`/teachers/${id}`, { method: "DELETE" });
    setTeachers((current) => current.filter((teacher) => teacher.id !== id));
  }, []);

  return { teachers, isLoading, error, refreshTeachers, saveTeacher, removeTeacher };
}
