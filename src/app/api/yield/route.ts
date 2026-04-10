import { NextResponse } from "next/server";
import { getTools } from "@lifi/sdk";

import type { RiskLevel, YieldStrategy } from "@/lib/types";

type DefiLlamaPool = {
  pool: string;
  project: string;
  chain: string;
  symbol: string;
  apy?: number;
  tvlUsd?: number;
  stablecoin?: boolean;
};

function buildFallbackStrategy(idleUsd: number, risk: RiskLevel, rank: number): YieldStrategy {
  const baseApyMap: Record<RiskLevel, number> = {
    safe: 4.2,
    balanced: 7.4,
    degenerate: 12.8,
  };

  const adjustment = rank * 0.6;
  const apy = Number((baseApyMap[risk] - adjustment).toFixed(2));

  return {
    id: `strategy-${risk}-${rank}`,
    label: rank === 0 ? "Auto Yield Router" : `Alternative Route ${rank}`,
    subtitle: rank === 0 ? "Yield strategy fallback" : "Secondary fallback route",
    apy,
    estimatedMonthlyUsd: Number(((idleUsd * apy) / 100 / 12).toFixed(2)),
    riskLevel: risk,
    source: "Fallback",
    protocol: "Mock",
    chain: "Multi-chain",
  };
}

function toStrategy(pool: DefiLlamaPool, idleUsd: number, risk: RiskLevel, rank: number): YieldStrategy {
  const apy = Number((pool.apy ?? 0).toFixed(2));
  return {
    id: pool.pool,
    label: rank === 0 ? `${pool.project} Auto Route` : `${pool.project} Option ${rank}`,
    subtitle: `${pool.symbol} on ${pool.chain}`,
    apy,
    estimatedMonthlyUsd: Number(((idleUsd * apy) / 100 / 12).toFixed(2)),
    riskLevel: risk,
    source: "DefiLlama",
    protocol: pool.project,
    chain: pool.chain,
  };
}

function riskFilter(pool: DefiLlamaPool, risk: RiskLevel) {
  const apy = pool.apy ?? 0;
  const tvl = pool.tvlUsd ?? 0;

  if (risk === "safe") {
    return Boolean(pool.stablecoin) && apy > 0 && apy <= 15 && tvl >= 10_000_000;
  }

  if (risk === "balanced") {
    return apy > 0 && apy <= 35 && tvl >= 2_000_000;
  }

  return apy > 0 && apy <= 300 && tvl >= 200_000;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idleUsd = Number(searchParams.get("idleUsd") ?? "0");
  const risk = (searchParams.get("risk") as RiskLevel) ?? "safe";
  const preferredSymbol = (searchParams.get("symbol") ?? "USDC").toUpperCase();

  const normalizedRisk: RiskLevel = ["safe", "balanced", "degenerate"].includes(risk)
    ? risk
    : "safe";

  let strategy = buildFallbackStrategy(idleUsd, normalizedRisk, 0);
  let alternatives = [
    buildFallbackStrategy(idleUsd, normalizedRisk, 1),
    buildFallbackStrategy(idleUsd, normalizedRisk, 2),
  ];
  let strategySource = "fallback";

  try {
    const response = await fetch("https://yields.llama.fi/pools");
    if (response.ok) {
      const payload = (await response.json()) as { data?: DefiLlamaPool[] };
      const pools = (payload.data ?? [])
        .filter((pool) => pool.symbol?.toUpperCase().includes(preferredSymbol))
        .filter((pool) => riskFilter(pool, normalizedRisk))
        .sort((a, b) => {
          const aScore = (a.apy ?? 0) + Math.log10((a.tvlUsd ?? 1) + 1);
          const bScore = (b.apy ?? 0) + Math.log10((b.tvlUsd ?? 1) + 1);
          return bScore - aScore;
        });

      if (pools.length > 0) {
        strategy = toStrategy(pools[0], idleUsd, normalizedRisk, 0);
        alternatives = pools.slice(1, 3).map((pool, idx) => toStrategy(pool, idleUsd, normalizedRisk, idx + 1));
        while (alternatives.length < 2) {
          alternatives.push(buildFallbackStrategy(idleUsd, normalizedRisk, alternatives.length + 1));
        }
        strategySource = "live";
      }
    }
  } catch {
    strategySource = "fallback";
  }

  let routeEngine = "LI.FI mocked for hackathon demo";
  if (process.env.ENABLE_REAL_LIFI === "true") {
    try {
      const tools = await getTools();
      const totalTools = tools.exchanges.length + tools.bridges.length;
      routeEngine = `LI.FI live (${totalTools} routing tools online)`;
    } catch {
      routeEngine = "LI.FI live mode unavailable, fallback to mocked routing";
    }
  }

  return NextResponse.json({ strategy, alternatives, routeEngine, strategySource });
}
