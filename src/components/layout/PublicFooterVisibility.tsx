"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function PublicFooterVisibility({ children }: { children: ReactNode }) {
  return usePathname() === "/tanya-ai" ? null : children;
}
