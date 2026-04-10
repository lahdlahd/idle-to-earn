import { NextResponse } from "next/server";
import { getTools } from "@lifi/sdk";

import type { RiskLevel, YieldStrategy } from "@/lib/types";

function buildStrategy(idleUsd: number, risk: RiskLevel, rank: number): YieldStrategy {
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
    subtitle: rank === 0 ? "Aave + LI.FI smart routing" : "Secondary route",
    apy,
    estimatedMonthlyUsd: Number(((idleUsd * apy) / 100 / 12).toFixed(2)),
    riskLevel: risk,
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const idleUsd = Number(searchParams.get("idleUsd") ?? "0");
  const risk = (searchParams.get("risk") as RiskLevel) ?? "safe";

  const normalizedRisk: RiskLevel = ["safe", "balanced", "degenerate"].includes(risk)
    ? risk
    : "safe";

  const strategy = buildStrategy(idleUsd, normalizedRisk, 0);
  const alternatives = [buildStrategy(idleUsd, normalizedRisk, 1), buildStrategy(idleUsd, normalizedRisk, 2)];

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

  return NextResponse.json({ strategy, alternatives, routeEngine });
}
