import { NextResponse } from "next/server";

import type { EarnRouteResponse } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as { amountUsd?: number; strategyId?: string };
  const amountUsd = Number(body.amountUsd ?? 0);
  const strategyId = body.strategyId ?? "strategy-safe-0";

  if (amountUsd <= 0) {
    return NextResponse.json({ ok: false, message: "No idle balance detected." }, { status: 400 });
  }

  const txId = crypto.randomUUID();

  const payload: EarnRouteResponse = {
    ok: true,
    txId,
    steps: [
      "Scanning best route",
      "Moving funds to the best chain if needed with LI.FI",
      "Converting to the best earning asset",
      "Depositing into selected yield strategy",
    ],
    message: `Success. ${amountUsd.toFixed(2)} USD is now earning in the background using ${strategyId}.`,
  };

  return NextResponse.json(payload);
}
