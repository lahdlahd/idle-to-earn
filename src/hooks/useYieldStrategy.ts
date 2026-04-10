"use client";

import { useQuery } from "@tanstack/react-query";

import type { RiskLevel, YieldStrategy } from "@/lib/types";

type YieldApiResponse = {
  strategy: YieldStrategy;
  alternatives: YieldStrategy[];
  routeEngine?: string;
  strategySource?: "live" | "fallback";
};

export function useYieldStrategy({
  idleUsd,
  riskLevel,
  enabled,
  preferredSymbol,
}: {
  idleUsd: number;
  riskLevel: RiskLevel;
  enabled: boolean;
  preferredSymbol?: string;
}) {
  return useQuery({
    queryKey: ["yield-strategy", idleUsd, riskLevel, preferredSymbol],
    queryFn: async () => {
      const params = new URLSearchParams({
        idleUsd: String(idleUsd),
        risk: riskLevel,
      });
      if (preferredSymbol) {
        params.set("symbol", preferredSymbol);
      }

      const response = await fetch(`/api/yield?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Could not load earning strategy.");
      }

      return (await response.json()) as YieldApiResponse;
    },
    enabled,
  });
}
