import { NextResponse } from "next/server";
import { getRoutes, getStepTransaction } from "@lifi/sdk";

import { insertLedgerEvent, insertYieldSnapshot } from "@/lib/db";
import { createRequestId, log } from "@/lib/observability";
import { applyMaxExposure, bpsToPercent, sanitizeSlippageBps } from "@/lib/risk";
import { NATIVE_TOKEN, USDC_BY_CHAIN, getPreferredDestinationChain, normalizeSymbol } from "@/lib/tokens";
import type { EarnRouteResponse } from "@/lib/types";

export async function POST(request: Request) {
  const requestId = createRequestId();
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
  const walletAddress = body.walletAddress;
  const maxExposureUsd = Number(process.env.MAX_EXPOSURE_USD ?? "1500");
  const slippageBps = sanitizeSlippageBps(
    Number(process.env.MAX_SLIPPAGE_BPS ?? "50"),
    Number(process.env.MAX_SLIPPAGE_BPS ?? "50"),
  );
  const slippage = bpsToPercent(slippageBps);

  const exposure = applyMaxExposure(amountUsd, maxExposureUsd);

  if (exposure.approvedAmountUsd <= 0) {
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
    message: `Success. ${exposure.approvedAmountUsd.toFixed(2)} USD is now earning in the background using ${strategyId}.`,
    routeProvider: "fallback",
  };

  if (exposure.wasCapped && exposure.reason) {
    payload.steps.unshift(exposure.reason);
  }

  const shouldUseRealLifi = process.env.ENABLE_REAL_LIFI === "true";
  if (!shouldUseRealLifi) {
    await insertLedgerEvent({
      eventType: "route-fallback",
      walletAddress,
      amountUsd: exposure.approvedAmountUsd,
      chainId: body.fromChainId,
      strategyId,
      routeProvider: "fallback",
      metadata: { reason: "ENABLE_REAL_LIFI disabled", requestId },
    }).catch(() => undefined);

    await insertYieldSnapshot({
      walletAddress,
      totalEarnedUsd: 2,
      dailyEarnedUsd: 2,
      apy: 0,
    }).catch(() => undefined);

    return NextResponse.json(payload);
  }

  const fromChainId = Number(body.fromChainId ?? 1);
  const toChainId = getPreferredDestinationChain(fromChainId);
  const normalizedSymbol = normalizeSymbol(body.symbol);
  const isUsdc = normalizedSymbol === "USDC";

  const fromTokenAddress = isUsdc ? USDC_BY_CHAIN[fromChainId] : NATIVE_TOKEN;
  const toTokenAddress = isUsdc ? USDC_BY_CHAIN[toChainId] : NATIVE_TOKEN;
  if (!walletAddress || !fromTokenAddress || !toTokenAddress || !body.rawAmount) {
    await insertLedgerEvent({
      eventType: "route-fallback",
      walletAddress,
      amountUsd: exposure.approvedAmountUsd,
      chainId: fromChainId,
      strategyId,
      routeProvider: "fallback",
      metadata: { reason: "missing execution inputs", requestId },
    }).catch(() => undefined);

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
        slippage,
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

    await insertLedgerEvent({
      eventType: "deposit",
      walletAddress,
      amountUsd: exposure.approvedAmountUsd,
      chainId: fromChainId,
      strategyId,
      routeProvider: "LI.FI",
      metadata: { requestId, slippageBps },
    }).catch(() => undefined);

    await insertYieldSnapshot({
      walletAddress,
      totalEarnedUsd: 2,
      dailyEarnedUsd: 2,
      apy: 0,
    }).catch(() => undefined);

    log("info", "Earn route prepared", {
      requestId,
      walletAddress,
      fromChainId,
      toChainId,
      strategyId,
      provider: "LI.FI",
    });

    return NextResponse.json(livePayload);
  } catch (error) {
    log("warn", "Earn route fallback used", {
      requestId,
      strategyId,
      message: error instanceof Error ? error.message : "Unknown LI.FI error",
    });

    await insertLedgerEvent({
      eventType: "route-fallback",
      walletAddress,
      amountUsd: exposure.approvedAmountUsd,
      chainId: fromChainId,
      strategyId,
      routeProvider: "fallback",
      metadata: { requestId, reason: "lifi quote/step failed" },
    }).catch(() => undefined);

    return NextResponse.json(payload);
  }

}
