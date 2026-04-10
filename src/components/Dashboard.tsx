"use client";

import { useMemo } from "react";
import { useAccount } from "wagmi";

import { useBalances } from "@/hooks/useBalances";
import { usePortfolioHistory } from "@/hooks/usePortfolioHistory";
import { useEarnStore } from "@/store/earn-store";

function currency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export function Dashboard() {
  const { address } = useAccount();
  const { balances, totalUsd, isConnected } = useBalances();
  const totalEarnedUsd = useEarnStore((state) => state.totalEarnedUsd);
  const earnedTodayUsd = useEarnStore((state) => state.earnedTodayUsd);
  const activeStrategyLabel = useEarnStore((state) => state.activeStrategyLabel);
  const lastMessage = useEarnStore((state) => state.lastMessage);
  const historyQuery = usePortfolioHistory(address, Boolean(address));

  const history = useMemo(
    () =>
      historyQuery.data?.snapshots
        ?.slice(0, 7)
        .reverse()
        .map((snapshot) => Math.max(snapshot.dailyEarnedUsd, 0.1)) ?? [0.6, 1.2, 1.5, 1.8, 2.0, 2.4, 2.9],
    [historyQuery.data?.snapshots],
  );

  const recentEvents = historyQuery.data?.events?.slice(0, 5) ?? [];

  return (
    <section className="space-y-4 rounded-3xl border border-white/60 bg-white/80 p-6 shadow-sm backdrop-blur-md">
      <p className="text-xs uppercase tracking-[0.22em] text-sky-700">Your dashboard</p>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-2xl bg-slate-100 p-4">
          <p className="text-sm text-slate-500">Total balance</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {isConnected ? currency(totalUsd) : "$0.00"}
          </p>
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <p className="text-sm text-slate-500">Yield earned</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{currency(totalEarnedUsd)}</p>
        </div>
        <div className="rounded-2xl bg-slate-100 p-4">
          <p className="text-sm text-slate-500">Earned today</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{currency(earnedTodayUsd)}</p>
        </div>
      </div>

      <div className="rounded-2xl bg-slate-100 p-4">
        <p className="text-sm text-slate-500">Active strategy</p>
        <p className="mt-1 text-lg font-semibold text-slate-900">
          {activeStrategyLabel ?? "No strategy active yet"}
        </p>
      </div>

      <div className="rounded-2xl bg-slate-100 p-4">
        <p className="text-sm text-slate-500">Earnings trend</p>
        <div className="mt-3 flex h-20 items-end gap-2">
          {history.map((value, index) => (
            <div
              key={index}
              className="w-full rounded-t-md bg-gradient-to-t from-cyan-500 to-emerald-400"
              style={{ height: `${value * 20}%` }}
              aria-label={`Day ${index + 1} earned ${value}`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-100 p-4">
        <p className="text-sm text-slate-500">Detected balances</p>
        <div className="mt-2 space-y-2">
          {balances.length === 0 ? (
            <p className="text-sm text-slate-600">Connect your wallet to see balances.</p>
          ) : (
            balances.map((balance) => (
              <div key={balance.symbol} className="flex items-center justify-between text-sm">
                <p className="text-slate-700">
                  {balance.label} ({balance.symbol})
                </p>
                <p className="font-medium text-slate-900">{currency(balance.amountUsd)}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-100 p-4">
        <p className="text-sm text-slate-500">Recent activity</p>
        <div className="mt-2 space-y-2">
          {recentEvents.length === 0 ? (
            <p className="text-sm text-slate-600">No recorded activity yet.</p>
          ) : (
            recentEvents.map((event) => (
              <div key={event.id} className="flex items-center justify-between text-sm">
                <p className="capitalize text-slate-700">{event.eventType.replace("-", " ")}</p>
                <p className="font-medium text-slate-900">{currency(event.amountUsd)}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {lastMessage ? <p className="text-sm text-emerald-700">{lastMessage}</p> : null}
    </section>
  );
}
