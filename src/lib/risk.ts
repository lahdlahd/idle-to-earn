export const DEFAULT_MAX_EXPOSURE_USD = 1500;
export const DEFAULT_SLIPPAGE_BPS = 50;

export type RiskGuardResult = {
  approvedAmountUsd: number;
  wasCapped: boolean;
  reason?: string;
};

export function applyMaxExposure(amountUsd: number, maxExposureUsd = DEFAULT_MAX_EXPOSURE_USD): RiskGuardResult {
  if (amountUsd <= maxExposureUsd) {
    return { approvedAmountUsd: amountUsd, wasCapped: false };
  }

  return {
    approvedAmountUsd: maxExposureUsd,
    wasCapped: true,
    reason: `Request capped to max exposure of ${maxExposureUsd} USD`,
  };
}

export function sanitizeSlippageBps(input: number | undefined, ceilingBps = DEFAULT_SLIPPAGE_BPS) {
  const value = Number.isFinite(input) ? Math.max(1, Math.floor(input as number)) : ceilingBps;
  return Math.min(value, ceilingBps);
}

export function bpsToPercent(bps: number) {
  return bps / 10_000;
}
