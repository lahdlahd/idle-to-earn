import { NextResponse } from "next/server";

import { requireAdminApiKey } from "@/lib/auth";
import { checkDatabaseHealth, getRecentLedgerEvents } from "@/lib/db";

export async function GET(request: Request) {
  const authResult = requireAdminApiKey(request);
  if (!authResult.ok) {
    return authResult.response;
  }

  const db = await checkDatabaseHealth();
  const events = await getRecentLedgerEvents(undefined, 20);

  const fallbackCount = events.filter((event) => event.eventType === "route-fallback").length;

  const alerts: Array<{ level: "info" | "warn" | "error"; message: string }> = [];
  if (!db.ok) {
    alerts.push({ level: "error", message: "Database health check failed." });
  }
  if (fallbackCount >= 5) {
    alerts.push({ level: "warn", message: "High fallback routing rate detected." });
  }
  if (alerts.length === 0) {
    alerts.push({ level: "info", message: "System healthy. No active alerts." });
  }

  return NextResponse.json({ ok: true, alerts, fallbackCount });
}
