"use client";
import { WagmiProvider, createConfig, http } from "wagmi";
import { mainnet, polygon } from "wagmi/chains";
import { ConnectKitProvider, getDefaultConfig } from "connectkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LangProvider from "./components/Common/modules/LangProvider";
import {
  ETHEREUM_RPC,
  POLYGON_RPC,
  WALLET_CONNECT_PROJECT_ID,
} from "./lib/constants";

const queryClient = new QueryClient();

export const config = createConfig(
  getDefaultConfig({
    appName: "MONA Restore",
    appDescription: "MONA restore.",
    walletConnectProjectId: WALLET_CONNECT_PROJECT_ID,
    enableAaveAccount: false,
    coinbaseWalletPreference: { options: "all", telemetry: false },
    chains: [polygon, mainnet],
    transports: {
      [polygon.id]: http(POLYGON_RPC),
      [mainnet.id]: http(ETHEREUM_RPC),
    },
    ssr: true,
  })
);

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider
          customTheme={{
            "--ck-font-family": '"Nerd Semi", ui-monospace, monospace',
          }}
        >
          <LangProvider>
            <div className="flex relative w-full min-h-screen flex-col bg-midWhite text-offBlack font-nerd">
              {children}
            </div>
          </LangProvider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
