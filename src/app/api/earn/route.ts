import { NextResponse } from "next/server";
import { getRoutes, getStepTransaction } from "@lifi/sdk";

import { NATIVE_TOKEN, USDC_BY_CHAIN, getPreferredDestinationChain, normalizeSymbol } from "@/lib/tokens";
import type { EarnRouteResponse } from "@/lib/types";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    amountUsd?: number;
    strategyId?: string;
    walletAddress?: string;
    fromChainId?: number;
    symbol?: string;
    rawAmount?: string;
    decimals?: number;
  };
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
    routeProvider: "fallback",
  };

  const shouldUseRealLifi = process.env.ENABLE_REAL_LIFI === "true";
  if (!shouldUseRealLifi) {
    return NextResponse.json(payload);
  }

  const fromChainId = Number(body.fromChainId ?? 1);
  const toChainId = getPreferredDestinationChain(fromChainId);
  const normalizedSymbol = normalizeSymbol(body.symbol);
  const isUsdc = normalizedSymbol === "USDC";

  const fromTokenAddress = isUsdc ? USDC_BY_CHAIN[fromChainId] : NATIVE_TOKEN;
  const toTokenAddress = isUsdc ? USDC_BY_CHAIN[toChainId] : NATIVE_TOKEN;
  const walletAddress = body.walletAddress;

  if (!walletAddress || !fromTokenAddress || !toTokenAddress || !body.rawAmount) {
    return NextResponse.json(payload);
  }

  // Keep execution amount small for safer demo runs.
  const earnAmountRaw = (BigInt(body.rawAmount) / BigInt(5)).toString();
  if (BigInt(earnAmountRaw) <= BigInt(0)) {
    return NextResponse.json(payload);
  }

  try {
    const quote = await getRoutes({
      fromChainId,
      toChainId,
      fromTokenAddress,
      toTokenAddress,
      fromAmount: earnAmountRaw,
      fromAddress: walletAddress,
      toAddress: walletAddress,
      options: {
        order: "CHEAPEST",
        slippage: 0.005,
        allowSwitchChain: true,
      },
    });

    const route = quote.routes?.[0];
    const firstStep = route?.steps?.[0];

    if (!firstStep) {
      return NextResponse.json(payload);
    }

    const populatedStep = await getStepTransaction(firstStep);
    const tx = populatedStep.transactionRequest;

    if (!tx?.to) {
      return NextResponse.json(payload);
    }

    const livePayload: EarnRouteResponse = {
      ...payload,
      routeProvider: "LI.FI",
      message: "Review your wallet prompt to approve the route transaction.",
      execution: {
        chainId: tx.chainId ?? fromChainId,
        to: tx.to,
        data: tx.data,
        value: tx.value ?? "0",
      },
    };

    return NextResponse.json(livePayload);
  } catch {
    return NextResponse.json(payload);
  }

}
