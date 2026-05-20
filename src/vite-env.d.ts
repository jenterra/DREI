/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_TESTNETS: string
  readonly VITE_ADMIN_ADDRESSES?: string
  readonly VITE_WALLETCONNECT_PROJECT_ID?: string
}

interface Window {
  ethereum?: {
    isMetaMask?: boolean
    providers?: Array<{
      isMetaMask?: boolean
      request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
    }>
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  }
  addEventListener(
    type: 'eip6963:announceProvider',
    listener: (event: CustomEvent) => void,
    options?: boolean | AddEventListenerOptions
  ): void
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
