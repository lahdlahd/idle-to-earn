export type RiskLevel = "safe" | "balanced" | "degenerate";

export type BalanceItem = {
  symbol: string;
  label: string;
  amount: number;
  amountUsd: number;
  idleEligible: boolean;
  chainId?: number;
  decimals?: number;
  tokenAddress?: string;
  rawAmount?: string;
};

export type YieldStrategy = {
  id: string;
  label: string;
  subtitle: string;
  apy: number;
  estimatedMonthlyUsd: number;
  riskLevel: RiskLevel;
  source?: string;
  protocol?: string;
  chain?: string;
};

export type EarnExecutionRequest = {
  chainId: number;
  to: string;
  data?: string;
  value: string;
};

export type EarnRouteResponse = {
  ok: boolean;
  txId: string;
  steps: string[];
  message: string;
  execution?: EarnExecutionRequest;
  routeProvider?: string;
};

export type WithdrawRouteResponse = {
  ok: boolean;
  requestId: string;
  etaMinutes: number;
  message: string;
};
