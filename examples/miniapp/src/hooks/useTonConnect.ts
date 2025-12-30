import { useTonConnectUI, useTonAddress } from '@tonconnect/ui-react';
import { TolkFlowSDK } from 'tolk-flow';
import { useMemo } from 'react';

export function useTonConnect() {
  const [tonConnectUI] = useTonConnectUI();
  const userAddress = useTonAddress();

  const sdk = useMemo(() => {
    return new TolkFlowSDK({
      network: (import.meta.env.VITE_NETWORK as 'mainnet' | 'testnet') || 'testnet',
      subscriptionVaultAddress: import.meta.env.VITE_SUBSCRIPTION_VAULT_ADDRESS,
      referralRegistryAddress: import.meta.env.VITE_REFERRAL_REGISTRY_ADDRESS,
    });
  }, []);

  return { 
    tonConnectUI, 
    sdk,
    userAddress,
    isConnected: !!userAddress
  };
}
