"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("App error boundary caught:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm uppercase tracking-[0.2em] text-rose-600">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">We hit a temporary issue.</h1>
      <p className="mt-3 text-slate-600">Please retry. Your funds are not moved automatically without your wallet approval.</p>
      <button
        onClick={() => reset()}
        className="mt-6 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
      >
        Try again
      </button>
    </main>
  );
}
