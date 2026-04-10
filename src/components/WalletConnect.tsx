"use client";

import { useAccount, useConnect, useDisconnect } from "wagmi";

function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function WalletConnect() {
  const { address, isConnected } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected && address) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-white/60 bg-white/70 p-4 backdrop-blur-md">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Connected</p>
          <p className="text-sm font-semibold text-slate-900">{shortAddress(address)}</p>
        </div>
        <button
          onClick={() => disconnect()}
          className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Disconnect
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-white/60 bg-white/70 p-4 backdrop-blur-md">
      <p className="text-sm text-slate-700">Connect your wallet to detect money sitting idle.</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {connectors.map((connector) => (
          <button
            key={connector.uid}
            onClick={() => connect({ connector })}
            className="rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
            disabled={!connector.ready || isPending}
          >
            {isPending ? "Connecting..." : `Continue with ${connector.name}`}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        Tip: add NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID for WalletConnect QR support.
      </p>
    </div>
  );
}
