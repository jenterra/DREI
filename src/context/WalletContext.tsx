import React, {
  useState,
  createContext,
  useContext,
  useEffect,
  useCallback
} from 'react';
import { useAccount, useConnect, useDisconnect, useConfig, useConnectors } from 'wagmi';
import { disconnect } from '@wagmi/core';
import {
  initMetaMaskDetection,
  requestMetaMaskDetection,
  subscribeMetaMaskAvailability
} from '../utils/wallet';

type WalletContextType = {
  isConnected: boolean;
  address: string | null;
  isAdmin: boolean;
  isMetaMaskInstalled: boolean;
  isConnecting: boolean;
  isDisconnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => Promise<void>;
  refreshMetaMaskDetection: () => void;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

function getAdminAddresses(): string[] {
  const raw = import.meta.env.VITE_ADMIN_ADDRESSES ?? '';
  return raw
    .split(',')
    .map(addr => addr.trim().toLowerCase())
    .filter(Boolean);
}

function findMetaMaskConnector(connectors: readonly { id: string; name: string; type?: string }[]) {
  return connectors.find(
    c => c.id === 'metaMaskSDK' || c.id === 'metaMask' || c.type === 'metaMask' || c.name === 'MetaMask'
  );
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { address, status, connector: activeConnector } = useAccount();
  const connectors = useConnectors();
  const { connectAsync, isPending: isConnecting } = useConnect();
  const { disconnectAsync } = useDisconnect();
  const config = useConfig();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const [isMetaMaskInstalled, setIsMetaMaskInstalled] = useState(false);

  const isConnected = status === 'connected';

  useEffect(() => {
    const stopDetection = initMetaMaskDetection();
    const unsubscribe = subscribeMetaMaskAvailability(setIsMetaMaskInstalled);
    return () => {
      stopDetection();
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!address) {
      setIsAdmin(false);
      return;
    }
    const adminAddresses = getAdminAddresses();
    setIsAdmin(adminAddresses.includes(address.toLowerCase()));
  }, [address]);

  const refreshMetaMaskDetection = useCallback(() => {
    requestMetaMaskDetection();
  }, []);

  const connectWallet = useCallback(async () => {
    const metaMaskConnector = findMetaMaskConnector(connectors);
    if (!metaMaskConnector) {
      throw new Error('MetaMask connector is not available.');
    }
    await connectAsync({ connector: metaMaskConnector });
  }, [connectAsync, connectors]);

  const disconnectWallet = useCallback(async () => {
    if (isDisconnecting) return;
    setIsDisconnecting(true);
    try {
      await config.storage?.removeItem('recentConnectorId');

      if (activeConnector) {
        try {
          await disconnectAsync({ connector: activeConnector });
        } catch {
          // fall through to global disconnect
        }
      }

      await disconnect(config);

      if (config.state.status !== 'disconnected') {
        await disconnectAsync();
      }
    } finally {
      setIsDisconnecting(false);
    }
  }, [isDisconnecting, config, activeConnector, disconnectAsync]);

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        address: isConnected && address ? address : null,
        isAdmin,
        isMetaMaskInstalled,
        isConnecting,
        isDisconnecting,
        connectWallet,
        disconnectWallet,
        refreshMetaMaskDetection
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
