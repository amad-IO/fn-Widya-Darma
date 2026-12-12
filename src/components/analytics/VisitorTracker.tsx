"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const visitorIdStorageKey = "wd_visitor_id";

function getVisitorId() {
  const existing = window.localStorage.getItem(visitorIdStorageKey);
  if (existing) return existing;

  const visitorId =
    typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

  window.localStorage.setItem(visitorIdStorageKey, visitorId);
  return visitorId;
}

/** Records public-page views without collecting personally identifiable data. */
export default function VisitorTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const payload = JSON.stringify({
      page_path: pathname || "/",
      visitor_id: getVisitorId(),
    });

    void fetch("/api/visits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Analytics must never interrupt a visitor when the backend is offline.
    });
  }, [pathname]);

  return null;
}
