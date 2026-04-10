"use client";

import { BalanceScanner } from "@/components/BalanceScanner";
import { Dashboard } from "@/components/Dashboard";
import { EarnButton } from "@/components/EarnButton";
import { WalletConnect } from "@/components/WalletConnect";
import { useBalances } from "@/hooks/useBalances";
import { useYieldStrategy } from "@/hooks/useYieldStrategy";
import { useEarnStore } from "@/store/earn-store";

export function HomeClient() {
  const { isConnected, idleUsd, primaryIdleBalance } = useBalances();
  const riskLevel = useEarnStore((state) => state.riskLevel);

  const strategyQuery = useYieldStrategy({
    idleUsd,
    riskLevel,
    enabled: isConnected && idleUsd > 0,
    preferredSymbol: primaryIdleBalance?.symbol,
  });

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 lg:px-12">
      <section className="relative overflow-hidden rounded-[2rem] border border-white/60 bg-white/70 p-7 shadow-sm backdrop-blur-xl sm:p-10">
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-r from-cyan-300/35 via-emerald-200/35 to-blue-200/35" />
        <div className="relative">
          <p className="text-xs uppercase tracking-[0.26em] text-cyan-800">Idle to Earn</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight text-slate-900 sm:text-5xl">
            Your money should not sit still.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-slate-700">
            We find idle cash, route it in the background, and help it grow automatically.
          </p>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <WalletConnect />
        <BalanceScanner />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <EarnButton
          idleUsd={idleUsd}
          isConnected={isConnected}
          strategy={strategyQuery.data?.strategy}
          primaryIdleBalance={primaryIdleBalance}
        />
        <Dashboard />
      </div>
    </main>
  );
}
