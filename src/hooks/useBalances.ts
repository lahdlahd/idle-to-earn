"use client";

import { useMemo } from "react";
import { formatEther } from "viem";
import { useAccount, useBalance } from "wagmi";

import type { BalanceItem } from "@/lib/types";

const ETH_PRICE_USD = 3200;
const MOCK_USDC_BALANCE = 420;

export function useBalances() {
  const { address, isConnected } = useAccount();
  const { data: nativeBalance, isLoading } = useBalance({
    address,
    query: {
      enabled: Boolean(address),
    },
  });

  const balances = useMemo<BalanceItem[]>(() => {
    if (!isConnected) {
      return [];
    }

    const ethAmount = nativeBalance ? Number(formatEther(nativeBalance.value)) : 0;
    const ethUsd = Number((ethAmount * ETH_PRICE_USD).toFixed(2));

    return [
      {
        symbol: "USDC",
        label: "Cash balance",
        amount: MOCK_USDC_BALANCE,
        amountUsd: MOCK_USDC_BALANCE,
        idleEligible: MOCK_USDC_BALANCE >= 20,
      },
      {
        symbol: nativeBalance?.symbol ?? "ETH",
        label: "Wallet balance",
        amount: Number(ethAmount.toFixed(6)),
        amountUsd: ethUsd,
        idleEligible: ethUsd >= 20,
      },
    ];
  }, [isConnected, nativeBalance]);

  const idleUsd = useMemo(
    () =>
      Number(
        balances
          .filter((item) => item.idleEligible)
          .reduce((sum, item) => sum + item.amountUsd, 0)
          .toFixed(2),
      ),
    [balances],
  );

  const totalUsd = useMemo(
    () => Number(balances.reduce((sum, item) => sum + item.amountUsd, 0).toFixed(2)),
    [balances],
  );

  return {
    balances,
    idleUsd,
    totalUsd,
    isConnected,
    isLoading,
  };
}
