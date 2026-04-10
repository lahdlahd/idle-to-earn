import { create } from "zustand";

import type { RiskLevel } from "@/lib/types";

type EarnStore = {
  autoEarn: boolean;
  riskLevel: RiskLevel;
  activeStrategyLabel: string | null;
  totalEarnedUsd: number;
  earnedTodayUsd: number;
  lastMessage: string | null;
  setAutoEarn: (enabled: boolean) => void;
  setRiskLevel: (level: RiskLevel) => void;
  setActiveStrategyLabel: (label: string | null) => void;
  addEarnings: (amountUsd: number) => void;
  setLastMessage: (message: string | null) => void;
};

export const useEarnStore = create<EarnStore>((set) => ({
  autoEarn: false,
  riskLevel: "safe",
  activeStrategyLabel: null,
  totalEarnedUsd: 0,
  earnedTodayUsd: 0,
  lastMessage: null,
  setAutoEarn: (enabled) => set({ autoEarn: enabled }),
  setRiskLevel: (level) => set({ riskLevel: level }),
  setActiveStrategyLabel: (label) => set({ activeStrategyLabel: label }),
  addEarnings: (amountUsd) =>
    set((state) => ({
      totalEarnedUsd: Number((state.totalEarnedUsd + amountUsd).toFixed(2)),
      earnedTodayUsd: Number((state.earnedTodayUsd + amountUsd).toFixed(2)),
    })),
  setLastMessage: (message) => set({ lastMessage: message }),
}));
