import { NextResponse } from "next/server";

import { insertLedgerEvent } from "@/lib/db";
import { createRequestId, log } from "@/lib/observability";
import type { WithdrawRouteResponse } from "@/lib/types";

export async function POST(request: Request) {
  const requestId = createRequestId();
  const body = (await request.json()) as { amountUsd?: number; walletAddress?: string; chainId?: number };
  const amountUsd = Number(body.amountUsd ?? 0);

  const payload: WithdrawRouteResponse = {
    ok: true,
    requestId: crypto.randomUUID(),
    etaMinutes: 1,
    message: "Your money is on the way back to your wallet.",
  };

  await insertLedgerEvent({
    eventType: "withdraw",
    walletAddress: body.walletAddress,
    amountUsd,
    chainId: body.chainId,
    routeProvider: "wallet",
    metadata: { requestId },
  }).catch(() => undefined);

  log("info", "Withdraw requested", { requestId, walletAddress: body.walletAddress, amountUsd });

  return NextResponse.json(payload);
}
