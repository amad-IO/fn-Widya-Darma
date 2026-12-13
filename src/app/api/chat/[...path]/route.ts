import { NextRequest, NextResponse } from "next/server";
import { proxyBackendRequest } from "@/lib/backend-proxy";

async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const endpoint = path.join("/");
  const allowed = (request.method === "POST" && (endpoint === "session" || endpoint === "send"))
    || (request.method === "GET" && endpoint === "history")
    || (request.method === "DELETE" && endpoint === "session");

  if (!allowed) return NextResponse.json({ message: "Endpoint tidak tersedia." }, { status: 404 });
  return proxyBackendRequest(request, `/chat/${endpoint}`);
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
