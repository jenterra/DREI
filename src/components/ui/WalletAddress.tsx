import React, { useState, useCallback } from 'react';
import { CheckIcon, CopyIcon } from 'lucide-react';
import { formatAddress, copyAddressToClipboard } from '../../utils/wallet';

type WalletAddressProps = {
  address: string;
  className?: string;
  showFullOnCopy?: boolean;
};

export function WalletAddress({ address, className = '' }: WalletAddressProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    const success = await copyAddressToClipboard(address);
    if (!success) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [address]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? 'Copied!' : `Copy ${address}`}
      className={`
        inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-mono
        transition-colors cursor-pointer
        ${copied ? 'bg-green-900/40 text-green-300 border border-green-700' : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white border border-transparent'}
        ${className}
      `}
    >
      {copied ? (
        <>
          <CheckIcon size={14} />
          <span>Copied!</span>
        </>
      ) : (
        <>
          <span>{formatAddress(address)}</span>
          <CopyIcon size={14} className="opacity-60" />
        </>
      )}
    </button>
  );
}
