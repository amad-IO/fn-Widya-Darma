import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/backend-proxy";

export async function GET(
  _request: Request,
  context: { params: Promise<{ file: string }> },
) {
  const { file } = await context.params;
  if (!/^[a-f0-9-]{36}\.pdf$/i.test(file)) {
    return new NextResponse("Dokumen tidak ditemukan.", { status: 404 });
  }

  try {
    const response = await fetch(new URL(`/documents/${file}`, backendUrl("")), {
      cache: "no-store",
    });
    if (!response.ok || !response.headers.get("content-type")?.startsWith("application/pdf")) {
      return new NextResponse("Dokumen tidak dapat dibuka.", { status: response.ok ? 502 : response.status });
    }
    return new NextResponse(response.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${file}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse("Penyimpanan dokumen tidak dapat dihubungi.", { status: 503 });
  }
}
