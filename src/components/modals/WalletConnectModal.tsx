import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XIcon, WalletIcon, ExternalLinkIcon, AlertCircleIcon } from 'lucide-react';
import { useWallet } from '../../context/WalletContext';
import { isMetaMaskInstalled, METAMASK_DOWNLOAD_URL } from '../../utils/wallet';

type WalletConnectModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function WalletConnectModal({ isOpen, onClose }: WalletConnectModalProps) {
  const { connectWallet, isConnecting } = useWallet();
  const [error, setError] = useState<string | null>(null);

  const hasMetaMask = isMetaMaskInstalled();

  const handleMetaMaskConnect = async () => {
    setError(null);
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

  const handleClose = () => {
    setError(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-md bg-gray-800/90 backdrop-blur rounded-xl border border-gray-700 shadow-xl p-6"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-white">Connect Wallet</h3>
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
                      Install the MetaMask browser extension to connect your wallet.
                    </p>
                    <a
                      href={METAMASK_DOWNLOAD_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-3 text-sm font-medium text-amber-300 hover:text-amber-200 transition-colors"
                    >
                      Install MetaMask
                      <ExternalLinkIcon size={14} />
                    </a>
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
                    <span className="text-indigo-400">
                      {isConnecting ? '...' : 'Connect →'}
                    </span>
                  </motion.button>
                ) : (
                  <a
                    href={METAMASK_DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-indigo-600 hover:bg-indigo-500 w-full p-4 rounded-lg flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center">
                      <img
                        src="https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg"
                        alt="MetaMask"
                        className="w-8 h-8 mr-3"
                      />
                      <div>
                        <span className="text-white font-medium block">Get MetaMask</span>
                        <span className="text-indigo-200 text-sm">Free browser extension</span>
                      </div>
                    </div>
                    <ExternalLinkIcon size={20} className="text-indigo-200" />
                  </a>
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
        </>
      )}
    </AnimatePresence>
  );
}
