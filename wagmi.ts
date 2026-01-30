import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { mainnet, sepolia } from 'wagmi/chains';

export const chains = [mainnet, sepolia] as const;

export const config = getDefaultConfig({
  appName: 'MICROIN',
  // Get a free ID at https://cloud.walletconnect.com/
  projectId: '04309ed1007e13d0cc903d4045f2d564', 
  chains: chains,
  ssr: false,
});