"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/lib/admin-api";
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

type PaginatedTeachers = { data: TeacherRecord[] };

function backendImageUrl(image?: string | null) {
  if (!image) return undefined;
  if (/^https?:\/\//i.test(image) || image.startsWith("data:")) return image;
  if (!image.startsWith("/storage/")) return image;

  return `/api/media?path=${encodeURIComponent(image)}`;
}

function asTeacher(record: TeacherRecord): Teacher {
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
    image: backendImageUrl(record.image) ?? "",
    expertise: record.expertise || undefined,
    education: record.education || undefined,
    bio: record.bio || undefined,
    status: (record.status || "Guru Tetap") as TeacherStatus,
    order: record.sort_order || undefined,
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

function teacherFormData(teacher: Teacher, imagePath?: string, isUpdate = false) {
  const formData = new FormData();
  if (isUpdate) formData.set("_method", "PUT");

  formData.set("name", teacher.name);
  formData.set(
    "email",
    teacher.email && teacher.email !== "-" ? teacher.email : generatedEmail(teacher),
  );
  formData.set("code", teacher.code || "");
  formData.set("bio", teacher.bio || "");
  formData.set("role", teacher.role || "Guru Mata Pelajaran");
  formData.set("category", teacher.category || "Lainnya");
  formData.set("status", teacher.status || "Guru Tetap");
  formData.set("sort_order", String(teacher.order || 1));

  if (teacher.education?.length) {
    teacher.education.forEach((entry) => formData.append("education[]", entry));
  } else {
    formData.set("education", "");
  }
  if (imagePath) formData.set("image", imagePath);

  return formData;
}

export function useAdminTeachers() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadTeachers() {
      try {
        const response = await adminApi<PaginatedTeachers>("/teachers?per_page=100", { signal });
        if (!signal.aborted) setTeachers(response.data.map(asTeacher));
      } catch (reason) {
        if (!signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Data guru gagal dimuat.");
        }
      } finally {
        if (!signal.aborted) setIsLoading(false);
      }
    }

    void loadTeachers();
    return () => controller.abort();
  }, []);

  const saveTeacher = useCallback(
    async (teacher: Teacher, imagePath?: string) => {
      const isUpdate = !teacher.id.startsWith("guru-");
      const response = await adminApi<TeacherRecord>(
        isUpdate ? `/teachers/${teacher.id}` : "/teachers",
        {
          // Laravel menerima multipart update lewat POST + _method=PUT.
          method: "POST",
          body: teacherFormData(teacher, imagePath, isUpdate),
        },
      );
      const savedTeacher = asTeacher(response);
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

  return { teachers, isLoading, error, saveTeacher, removeTeacher };
}
