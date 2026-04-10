"use client";

import { useMutation } from "@tanstack/react-query";

import type { YieldStrategy, EarnRouteResponse, WithdrawRouteResponse } from "@/lib/types";
import { useEarnStore } from "@/store/earn-store";

type EarnButtonProps = {
  strategy?: YieldStrategy;
  idleUsd: number;
  isConnected: boolean;
};

export function EarnButton({ strategy, idleUsd, isConnected }: EarnButtonProps) {
  const setActiveStrategyLabel = useEarnStore((state) => state.setActiveStrategyLabel);
  const addEarnings = useEarnStore((state) => state.addEarnings);
  const setLastMessage = useEarnStore((state) => state.setLastMessage);
  const autoEarn = useEarnStore((state) => state.autoEarn);
  const setAutoEarn = useEarnStore((state) => state.setAutoEarn);

  const earnMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/earn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountUsd: idleUsd,
          strategyId: strategy?.id,
        }),
      });

      if (!response.ok) {
        throw new Error("Could not start earning right now.");
      }

      return (await response.json()) as EarnRouteResponse;
    },
    onSuccess: (result) => {
      if (strategy?.label) {
        setActiveStrategyLabel(strategy.label);
      }
      addEarnings(2);
      setLastMessage(result.message);
    },
    onError: (error) => {
      setLastMessage(error instanceof Error ? error.message : "Something went wrong.");
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountUsd: idleUsd }),
      });

      if (!response.ok) {
        throw new Error("Could not process withdraw right now.");
      }

      return (await response.json()) as WithdrawRouteResponse;
    },
    onSuccess: (result) => {
      setActiveStrategyLabel(null);
      setLastMessage(result.message);
    },
    onError: (error) => {
      setLastMessage(error instanceof Error ? error.message : "Something went wrong.");
    },
  });

  const canEarn = isConnected && idleUsd > 0 && !earnMutation.isPending;

  return (
    <section className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-sm backdrop-blur-md">
      <p className="text-xs uppercase tracking-[0.22em] text-emerald-700">One-click actions</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button
          disabled={!canEarn}
          onClick={() => earnMutation.mutate()}
          className="w-full rounded-2xl bg-emerald-500 px-6 py-4 text-base font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {earnMutation.isPending ? "Starting..." : "Start Earning"}
        </button>
        <button
          disabled={!isConnected || withdrawMutation.isPending}
          onClick={() => withdrawMutation.mutate()}
          className="w-full rounded-2xl border border-slate-300 bg-white px-6 py-4 text-base font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {withdrawMutation.isPending ? "Withdrawing..." : "Withdraw"}
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between rounded-2xl bg-slate-100 p-3">
        <div>
          <p className="text-sm font-medium text-slate-800">Auto-earn</p>
          <p className="text-xs text-slate-500">Automatically restart earning when idle cash is detected.</p>
        </div>
        <button
          onClick={() => setAutoEarn(!autoEarn)}
          className={`rounded-full px-4 py-2 text-sm font-semibold ${
            autoEarn ? "bg-slate-900 text-white" : "bg-white text-slate-700"
          }`}
        >
          {autoEarn ? "On" : "Off"}
        </button>
      </div>
    </section>
  );
}
