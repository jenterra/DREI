export const METAMASK_DOWNLOAD_URL = 'https://metamask.io/download/';

const METAMASK_RDNS = 'io.metamask';

type Eip1193Provider = {
  isMetaMask?: boolean;
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
};

type Eip6963ProviderInfo = {
  rdns: string;
  name: string;
  uuid: string;
};

type Eip6963AnnounceEvent = CustomEvent<{
  info: Eip6963ProviderInfo;
  provider: Eip1193Provider;
}>;

let discoveredMetaMaskProvider: Eip1193Provider | null = null;
const availabilityListeners = new Set<(installed: boolean) => void>();

function isMetaMaskProvider(provider: Eip1193Provider): boolean {
  return Boolean(provider?.isMetaMask);
}

function isMetaMaskRdns(rdns: string): boolean {
  return rdns === METAMASK_RDNS;
}

function readFromWindowEthereum(): boolean {
  if (typeof window === 'undefined') return false;
  const ethereum = window.ethereum;
  if (!ethereum) return false;
  if (ethereum.isMetaMask) return true;
  const providers = ethereum.providers as Eip1193Provider[] | undefined;
  return Boolean(providers?.some(isMetaMaskProvider));
}

function ensureWindowEthereum(provider: Eip1193Provider): void {
  if (typeof window === 'undefined') return;
  if (!window.ethereum) {
    window.ethereum = provider as Window['ethereum'];
    return;
  }
  const ethereum = window.ethereum;
  if (ethereum.isMetaMask) return;
  const providers = ethereum.providers as Eip1193Provider[] | undefined;
  if (providers?.some(isMetaMaskProvider)) return;
  if (Array.isArray(providers)) {
    ethereum.providers = [...providers, provider];
  }
}

export function isMetaMaskInstalled(): boolean {
  if (discoveredMetaMaskProvider) return true;
  return readFromWindowEthereum();
}

function notifyAvailabilityListeners(): void {
  const installed = isMetaMaskInstalled();
  availabilityListeners.forEach(listener => listener(installed));
}

function registerMetaMaskProvider(provider: Eip1193Provider): void {
  discoveredMetaMaskProvider = provider;
  ensureWindowEthereum(provider);
  notifyAvailabilityListeners();
}

export function requestMetaMaskDetection(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event('eip6963:requestProvider'));
  if (isMetaMaskInstalled()) notifyAvailabilityListeners();
}

export function subscribeMetaMaskAvailability(
  listener: (installed: boolean) => void
): () => void {
  listener(isMetaMaskInstalled());
  availabilityListeners.add(listener);
  return () => availabilityListeners.delete(listener);
}

export function initMetaMaskDetection(): () => void {
  if (typeof window === 'undefined') return () => {};

  const onAnnounce = (event: Event) => {
    const detail = (event as Eip6963AnnounceEvent).detail;
    if (!detail?.provider) return;
    if (isMetaMaskRdns(detail.info?.rdns) || detail.info?.name === 'MetaMask') {
      registerMetaMaskProvider(detail.provider);
    }
  };

  const onVisibilityOrFocus = () => {
    requestMetaMaskDetection();
    notifyAvailabilityListeners();
  };

  const onEthereumInitialized = () => notifyAvailabilityListeners();

  window.addEventListener('eip6963:announceProvider', onAnnounce);
  window.addEventListener('ethereum#initialized', onEthereumInitialized);
  document.addEventListener('visibilitychange', onVisibilityOrFocus);
  window.addEventListener('focus', onVisibilityOrFocus);

  requestMetaMaskDetection();

  const interval = window.setInterval(() => {
    if (readFromWindowEthereum()) notifyAvailabilityListeners();
    else requestMetaMaskDetection();
  }, 800);

  return () => {
    window.removeEventListener('eip6963:announceProvider', onAnnounce);
    window.removeEventListener('ethereum#initialized', onEthereumInitialized);
    document.removeEventListener('visibilitychange', onVisibilityOrFocus);
    window.removeEventListener('focus', onVisibilityOrFocus);
    window.clearInterval(interval);
  };
}

export function formatAddress(address: string): string {
  if (address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export async function copyAddressToClipboard(address: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(address);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = address;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}
