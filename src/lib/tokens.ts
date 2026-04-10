export const NATIVE_TOKEN = "0x0000000000000000000000000000000000000000";

export const USDC_BY_CHAIN: Record<number, string> = {
  1: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
  8453: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
};

export function getPreferredDestinationChain(fromChainId: number) {
  return fromChainId === 1 ? 8453 : 1;
}

export function normalizeSymbol(symbol?: string) {
  return (symbol ?? "").toUpperCase();
}
