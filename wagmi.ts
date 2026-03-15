import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { hardhat, sepolia, mainnet } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'MICROIN',
  projectId: '04309ed1007e13d0cc903d4045f2d564', // Use this public ID
  chains: [hardhat, sepolia, mainnet], // ✅ hardhat MUST be first
  ssr: false,
});