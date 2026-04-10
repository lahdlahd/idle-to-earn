import { describe, expect, it } from "vitest";

import { applyMaxExposure, bpsToPercent, sanitizeSlippageBps } from "./risk";

describe("risk controls", () => {
  it("caps exposure above configured maximum", () => {
    const result = applyMaxExposure(3000, 1000);
    expect(result.wasCapped).toBe(true);
    expect(result.approvedAmountUsd).toBe(1000);
  });

  it("keeps exposure when under limit", () => {
    const result = applyMaxExposure(400, 1000);
    expect(result.wasCapped).toBe(false);
    expect(result.approvedAmountUsd).toBe(400);
  });

  it("sanitizes slippage bps safely", () => {
    expect(sanitizeSlippageBps(500, 50)).toBe(50);
    expect(sanitizeSlippageBps(0, 50)).toBe(1);
  });

  it("converts bps to percentage", () => {
    expect(bpsToPercent(50)).toBe(0.005);
  });
});
