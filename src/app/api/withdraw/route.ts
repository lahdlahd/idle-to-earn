import { NextResponse } from "next/server";

import type { WithdrawRouteResponse } from "@/lib/types";

export async function POST() {
  const payload: WithdrawRouteResponse = {
    ok: true,
    requestId: crypto.randomUUID(),
    etaMinutes: 1,
    message: "Your money is on the way back to your wallet.",
  };

  return NextResponse.json(payload);
}
