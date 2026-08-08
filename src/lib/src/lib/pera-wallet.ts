import { PeraWalletConnect } from '@perawallet/connect';

let peraWallet: PeraWalletConnect | null = null;

export function getPeraWallet(): PeraWalletConnect | null {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!peraWallet) {
    peraWallet = new PeraWalletConnect({
      chainId: 416002, // Algorand TestNet
    });
  }

  return peraWallet;
}