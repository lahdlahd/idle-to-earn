"use client";

import { useQuery } from "@tanstack/react-query";

import type { RiskLevel, YieldStrategy } from "@/lib/types";

type YieldApiResponse = {
  strategy: YieldStrategy;
  alternatives: YieldStrategy[];
};

export function useYieldStrategy({
  idleUsd,
  riskLevel,
  enabled,
}: {
  idleUsd: number;
  riskLevel: RiskLevel;
  enabled: boolean;
}) {
  return useQuery({
    queryKey: ["yield-strategy", idleUsd, riskLevel],
    queryFn: async () => {
      const params = new URLSearchParams({
        idleUsd: String(idleUsd),
        risk: riskLevel,
      });

      const response = await fetch(`/api/yield?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Could not load earning strategy.");
      }

      return (await response.json()) as YieldApiResponse;
    },
    enabled,
  });
}
