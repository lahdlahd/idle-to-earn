"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { erc20Abi, formatEther, formatUnits } from "viem";
import { useAccount, useBalance, useReadContract } from "wagmi";

import { USDC_BY_CHAIN } from "@/lib/tokens";
import type { BalanceItem } from "@/lib/types";

const FALLBACK_PRICES = {
  ethereum: 3200,
  "usd-coin": 1,
};

export function useBalances() {
  const { address, chainId, isConnected } = useAccount();
  const selectedChainId = chainId ?? 1;
  const usdcAddress = USDC_BY_CHAIN[selectedChainId];

  const { data: nativeBalance, isLoading } = useBalance({
    address,
    query: {
      enabled: Boolean(address),
    },
  });

  const { data: usdcBalanceRaw, isLoading: isUsdcLoading } = useReadContract({
    address: usdcAddress as `0x${string}`,
    abi: erc20Abi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address && usdcAddress),
    },
  });

  const { data: prices } = useQuery({
    queryKey: ["token-prices", "ethereum", "usd-coin"],
    queryFn: async () => {
      const response = await fetch(
        "https://api.coingecko.com/api/v3/simple/price?ids=ethereum,usd-coin&vs_currencies=usd",
      );
      if (!response.ok) {
        throw new Error("Price source unavailable");
      }
      const payload = (await response.json()) as {
        ethereum?: { usd?: number };
        "usd-coin"?: { usd?: number };
      };

      return {
        ethereum: payload.ethereum?.usd ?? FALLBACK_PRICES.ethereum,
        usdCoin: payload["usd-coin"]?.usd ?? FALLBACK_PRICES["usd-coin"],
      };
    },
    staleTime: 120_000,
    retry: 1,
  });

  const ethPrice = prices?.ethereum ?? FALLBACK_PRICES.ethereum;
  const usdcPrice = prices?.usdCoin ?? FALLBACK_PRICES["usd-coin"];

  const balances = useMemo<BalanceItem[]>(() => {
    if (!isConnected) {
      return [];
    }

    const ethAmount = nativeBalance ? Number(formatEther(nativeBalance.value)) : 0;
    const ethUsd = Number((ethAmount * ethPrice).toFixed(2));
    const usdcAmount = usdcBalanceRaw ? Number(formatUnits(usdcBalanceRaw, 6)) : 0;
    const usdcUsd = Number((usdcAmount * usdcPrice).toFixed(2));

    return [
      {
        symbol: nativeBalance?.symbol ?? "ETH",
        label: "Wallet balance",
        amount: Number(ethAmount.toFixed(6)),
        amountUsd: ethUsd,
        idleEligible: ethUsd >= 20,
        chainId: selectedChainId,
        decimals: 18,
        tokenAddress: "native",
        rawAmount: nativeBalance?.value?.toString() ?? "0",
      },
      {
        symbol: "USDC",
        label: "Stable balance",
        amount: Number(usdcAmount.toFixed(2)),
        amountUsd: usdcUsd,
        idleEligible: usdcUsd >= 20,
        chainId: selectedChainId,
        decimals: 6,
        tokenAddress: usdcAddress,
        rawAmount: usdcBalanceRaw?.toString() ?? "0",
      },
    ].filter((item) => item.amount > 0);
  }, [ethPrice, isConnected, nativeBalance, selectedChainId, usdcAddress, usdcBalanceRaw, usdcPrice]);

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

  const primaryIdleBalance = useMemo(
    () =>
      [...balances]
        .filter((item) => item.idleEligible)
        .sort((a, b) => b.amountUsd - a.amountUsd)[0],
    [balances],
  );

  return {
    balances,
    idleUsd,
    totalUsd,
    primaryIdleBalance,
    isConnected,
    isLoading: isLoading || isUsdcLoading,
  };
}
