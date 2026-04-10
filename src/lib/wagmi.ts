import { createConfig, http } from "wagmi";
import { mainnet, base } from "wagmi/chains";
import { injected, metaMask, walletConnect } from "wagmi/connectors";

const walletConnectProjectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID;

const connectors = walletConnectProjectId
  ? [
      metaMask(),
      injected(),
      walletConnect({ projectId: walletConnectProjectId, showQrModal: true }),
    ]
  : [metaMask(), injected()];

export const supportedChains = [mainnet, base] as const;

export const wagmiConfig = createConfig({
  ssr: true,
  chains: supportedChains,
  connectors,
  transports: {
    [mainnet.id]: http(),
    [base.id]: http(),
  },
});
