import React, {
  useState,
  createContext,
  useContext,
  useEffect,
  useMemo
} from 'react';
import { useAccount, useConnect, useDisconnect } from 'wagmi';
import { metaMask } from 'wagmi/connectors';

type WalletContextType = {
  isConnected: boolean;
  address: string | null;
  isAdmin: boolean;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
};

const WalletContext = createContext<WalletContextType | undefined>(undefined);

function getAdminAddresses(): string[] {
  const raw = import.meta.env.VITE_ADMIN_ADDRESSES ?? '';
  return raw
    .split(',')
    .map(addr => addr.trim().toLowerCase())
    .filter(Boolean);
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const { address, isConnected } = useAccount();
  const { connectAsync, isPending: isConnecting } = useConnect();
  const { disconnect } = useDisconnect();
  const [isAdmin, setIsAdmin] = useState(false);

  const metaMaskConnector = useMemo(() => metaMask(), []);

  useEffect(() => {
    if (!address) {
      setIsAdmin(false);
      return;
    }
    const adminAddresses = getAdminAddresses();
    setIsAdmin(adminAddresses.includes(address.toLowerCase()));
  }, [address]);

  const connectWallet = async () => {
    await connectAsync({ connector: metaMaskConnector });
  };

  const disconnectWallet = () => {
    disconnect();
  };

  return (
    <WalletContext.Provider
      value={{
        isConnected,
        address: address ?? null,
        isAdmin,
        isConnecting,
        connectWallet,
        disconnectWallet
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
