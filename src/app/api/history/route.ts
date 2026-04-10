import { NextResponse } from "next/server";

import { getRecentLedgerEvents, getRecentYieldSnapshots } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const walletAddress = searchParams.get("wallet") ?? undefined;

  try {
    const [events, snapshots] = await Promise.all([
      getRecentLedgerEvents(walletAddress, 30),
      getRecentYieldSnapshots(walletAddress, 30),
    ]);

    return NextResponse.json({ ok: true, events, snapshots });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        events: [],
        snapshots: [],
        message: error instanceof Error ? error.message : "History unavailable",
      },
      { status: 500 },
    );
  }
}
