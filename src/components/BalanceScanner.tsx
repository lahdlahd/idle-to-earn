"use client";

import { useEarnStore } from "@/store/earn-store";

import { useBalances } from "@/hooks/useBalances";
import { useYieldStrategy } from "@/hooks/useYieldStrategy";

const riskOptions = [
  { id: "safe", label: "Safe" },
  { id: "balanced", label: "Balanced" },
  { id: "degenerate", label: "Degenerate" },
] as const;

export function BalanceScanner() {
  const { isConnected, idleUsd, primaryIdleBalance } = useBalances();
  const riskLevel = useEarnStore((state) => state.riskLevel);
  const setRiskLevel = useEarnStore((state) => state.setRiskLevel);
  const strategyQuery = useYieldStrategy({
    idleUsd,
    riskLevel,
    enabled: isConnected && idleUsd > 0,
    preferredSymbol: primaryIdleBalance?.symbol,
  });

  const apy = strategyQuery.data?.strategy.apy ?? 0;

  return (
    <section className="rounded-3xl border border-white/60 bg-white/80 p-6 shadow-sm backdrop-blur-md">
      <p className="text-xs uppercase tracking-[0.22em] text-cyan-700">Idle scan</p>
      {isConnected ? (
        <>
          <h2 className="mt-3 text-3xl font-semibold text-slate-900">
            You have ${idleUsd.toFixed(2)} sitting idle.
          </h2>
          <p className="mt-2 text-slate-600">
            Start earning about {apy.toFixed(1)}% APY with one tap.
          </p>
        </>
      ) : (
        <>
          <h2 className="mt-3 text-3xl font-semibold text-slate-900">Connect to scan balances.</h2>
          <p className="mt-2 text-slate-600">We will instantly detect idle money and suggest the best route.</p>
        </>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {riskOptions.map((option) => {
          const active = option.id === riskLevel;
          return (
            <button
              key={option.id}
              onClick={() => setRiskLevel(option.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700 hover:bg-slate-300"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
