import { NextResponse } from "next/server";

export function requireAdminApiKey(request: Request) {
  const configuredKey = process.env.ADMIN_API_KEY;
  if (!configuredKey) {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, message: "ADMIN_API_KEY is not configured." }, { status: 500 }),
    } as const;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (token !== configuredKey) {
    return {
      ok: false,
      response: NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 }),
    } as const;
  }

  return { ok: true } as const;
}
