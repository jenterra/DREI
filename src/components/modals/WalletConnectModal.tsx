import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, WalletIcon, ExternalLinkIcon, AlertCircleIcon } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { isMetaMaskInstalled, METAMASK_DOWNLOAD_URL } from '../../utils/wallet';

type WalletConnectModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function WalletConnectModal({ isOpen, onClose }: WalletConnectModalProps) {
  const {
    connectWallet,
    isConnecting,
    isMetaMaskInstalled: hasMetaMask,
    refreshMetaMaskDetection
  } = useWallet();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setError(null);
    refreshMetaMaskDetection();

    const interval = window.setInterval(refreshMetaMaskDetection, 400);
    return () => window.clearInterval(interval);
  }, [isOpen, refreshMetaMaskDetection]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleMetaMaskConnect = async () => {
    setError(null);
    refreshMetaMaskDetection();

    const installed = isMetaMaskInstalled();
    if (!installed) {
      setError('MetaMask is not installed. Use "Get MetaMask" below to install the extension.');
      return;
    }

    try {
      await connectWallet();
      onClose();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to connect wallet. Please try again.';
      if (message.toLowerCase().includes('rejected')) {
        setError('Connection request was rejected.');
      } else {
        setError(message);
      }
    }
  };

  const handleGetMetaMask = () => {
    window.open(METAMASK_DOWNLOAD_URL, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="wallet-connect-title"
            className="relative w-full max-w-md bg-gray-800/90 backdrop-blur rounded-xl border border-gray-700 shadow-xl p-6"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 id="wallet-connect-title" className="text-xl font-semibold text-white">
                Connect Wallet
              </h3>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Close"
              >
                <XIcon size={24} />
              </button>
            </div>

            {!hasMetaMask && (
              <div className="mb-4 p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 flex gap-3">
                <AlertCircleIcon className="text-amber-400 shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-amber-200 text-sm font-medium">MetaMask not detected</p>
                  <p className="text-amber-200/80 text-sm mt-1">
                    Install MetaMask, then return to this tab and click Connect Wallet again.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {hasMetaMask ? (
                <motion.button
                  whileHover={{ scale: isConnecting ? 1 : 1.02 }}
                  whileTap={{ scale: isConnecting ? 1 : 0.98 }}
                  onClick={handleMetaMaskConnect}
                  disabled={isConnecting}
                  className="bg-gray-700 hover:bg-gray-600 disabled:opacity-60 disabled:cursor-not-allowed w-full p-4 rounded-lg flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center">
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                      alt="MetaMask"
                      className="w-8 h-8 mr-3"
                    />
                    <div className="text-left">
                      <span className="text-white font-medium block">MetaMask</span>
                      <span className="text-gray-400 text-sm">
                        {isConnecting ? 'Connecting...' : 'Popular'}
                      </span>
                    </div>
                  </div>
                  <span className="text-indigo-400">{isConnecting ? '...' : 'Connect →'}</span>
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGetMetaMask}
                  className="bg-indigo-600 hover:bg-indigo-500 w-full p-4 rounded-lg flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center">
                    <img
                      src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                      alt="MetaMask"
                      className="w-8 h-8 mr-3"
                    />
                    <div className="text-left">
                      <span className="text-white font-medium block">Get MetaMask</span>
                      <span className="text-indigo-200 text-sm">Free browser extension</span>
                    </div>
                  </div>
                  <ExternalLinkIcon size={20} className="text-indigo-200" />
                </motion.button>
              )}

              <button
                type="button"
                disabled
                className="bg-gray-700/50 w-full p-4 rounded-lg flex items-center justify-between cursor-not-allowed opacity-60"
              >
                <div className="flex items-center">
                  <div className="w-8 h-8 mr-3 bg-blue-500 rounded-lg flex items-center justify-center">
                    <WalletIcon size={20} className="text-white" />
                  </div>
                  <div className="text-left">
                    <span className="text-white font-medium block">WalletConnect</span>
                    <span className="text-gray-400 text-sm">Coming soon</span>
                  </div>
                </div>
              </button>
            </div>

            <p className="mt-6 text-sm text-gray-400 text-center">
              By connecting your wallet, you agree to our Terms of Service and Privacy Policy
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
