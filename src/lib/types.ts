export type RiskLevel = "safe" | "balanced" | "degenerate";

export type BalanceItem = {
  symbol: string;
  label: string;
  amount: number;
  amountUsd: number;
  idleEligible: boolean;
};

export type YieldStrategy = {
  id: string;
  label: string;
  subtitle: string;
  apy: number;
  estimatedMonthlyUsd: number;
  riskLevel: RiskLevel;
};

export type EarnRouteResponse = {
  ok: boolean;
  txId: string;
  steps: string[];
  message: string;
};

export type WithdrawRouteResponse = {
  ok: boolean;
  requestId: string;
  etaMinutes: number;
  message: string;
};
