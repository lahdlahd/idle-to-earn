"use client";

import { useQuery } from "@tanstack/react-query";

type HistoryEvent = {
  id: number;
  eventType: string;
  amountUsd: number;
  createdAt: string;
};

type YieldSnapshot = {
  totalEarnedUsd: number;
  dailyEarnedUsd: number;
  apy: number;
  createdAt: string;
};

type HistoryResponse = {
  ok: boolean;
  events: HistoryEvent[];
  snapshots: YieldSnapshot[];
};

export function usePortfolioHistory(walletAddress?: string, enabled = false) {
  return useQuery({
    queryKey: ["portfolio-history", walletAddress],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (walletAddress) {
        params.set("wallet", walletAddress);
      }

      const response = await fetch(`/api/history?${params.toString()}`);
      if (!response.ok) {
        throw new Error("History unavailable");
      }

      return (await response.json()) as HistoryResponse;
    },
    enabled,
    staleTime: 30_000,
  });
}
