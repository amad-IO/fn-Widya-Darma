import type { NextRequest } from "next/server";
import { proxyBackendRequest } from "@/lib/backend-proxy";

export function GET(request: NextRequest) {
  return proxyBackendRequest(request, "/health");
}
