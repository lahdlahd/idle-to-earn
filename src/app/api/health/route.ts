import { NextResponse } from "next/server";
import { getTools } from "@lifi/sdk";

import { checkDatabaseHealth } from "@/lib/db";

export async function GET() {
  const db = await checkDatabaseHealth();

  let lifi = { ok: false, message: "LI.FI check skipped" };
  if (process.env.ENABLE_REAL_LIFI === "true") {
    try {
      const tools = await getTools();
      lifi = {
        ok: true,
        message: `LI.FI reachable (${tools.bridges.length + tools.exchanges.length} tools)`,
      };
    } catch (error) {
      lifi = {
        ok: false,
        message: error instanceof Error ? error.message : "LI.FI unavailable",
      };
    }
  }

  const overall = db.ok && (process.env.ENABLE_REAL_LIFI !== "true" || lifi.ok) ? "ok" : "degraded";

  return NextResponse.json({
    status: overall,
    checks: {
      database: db,
      lifi,
    },
  });
}
