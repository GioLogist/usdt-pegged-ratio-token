import '../styles/globals.css';
import { WagmiConfig, createConfig, http } from 'wagmi';
import { sepolia, mainnet } from 'wagmi/chains';
import { injected } from 'wagmi/connectors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || 11155111);
const targetChain = chainId === mainnet.id ? mainnet : sepolia;

const config = createConfig({
  chains: [targetChain],
  connectors: [injected({ chains: [targetChain] })],
  transports: {
    [targetChain.id]: http(),
  },
});

const queryClient = new QueryClient();

export default function MyApp({ Component, pageProps }) {
  return (
    <WagmiConfig config={config}>
      <QueryClientProvider client={queryClient}>
        <Component {...pageProps} />
      </QueryClientProvider>
    </WagmiConfig>
  );
}
