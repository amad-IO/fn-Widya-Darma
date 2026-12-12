import { NextRequest, NextResponse } from "next/server";
import { proxyAdminRequest } from "@/lib/backend-proxy";

async function handle(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const endpoint = path.join("/");
  const allowed = request.method === "POST"
    ? endpoint === "send"
    : /^history\/[A-Za-z0-9_-]{8,100}$/.test(endpoint);

  if (!allowed) return NextResponse.json({ message: "Endpoint tidak tersedia." }, { status: 404 });
  return proxyAdminRequest(request, `/chat/${endpoint}`);
}

export const GET = handle;
export const POST = handle;
