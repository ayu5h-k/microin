import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, sepolia, base } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'MICROIN Platform',
  // This is a public demo ID. Replace with your own for production.
  projectId: '04309ed1007e13d0cc903d4045f2d564', 
  chains: [mainnet, sepolia, base],
  ssr: false, 
});