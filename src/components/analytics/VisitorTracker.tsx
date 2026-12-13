"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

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

function visitorId() {
  try {
    return getVisitorId();
  } catch {
    return undefined;
  }
}

/** Records public-page views without collecting personally identifiable data. */
export default function VisitorTracker() {
  const pathname = usePathname();
  const lastTrackedPath = useRef<string | null>(null);

  useEffect(() => {
    const pagePath = pathname || "/";
    if (lastTrackedPath.current === pagePath) return;
    lastTrackedPath.current = pagePath;
    const payload = JSON.stringify({
      page_path: pagePath,
      visitor_id: visitorId(),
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
