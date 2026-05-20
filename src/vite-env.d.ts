/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ENABLE_TESTNETS: string
  readonly VITE_ADMIN_ADDRESSES?: string
  readonly VITE_WALLETCONNECT_PROJECT_ID?: string
}

interface Window {
  ethereum?: {
    isMetaMask?: boolean
    request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  }
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
