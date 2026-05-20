# DeFi Real Estate

A decentralized real estate platform built with React, Vite, and Web3 technologies.

## Features

- Browse and explore real estate properties
- Connect wallet using RainbowKit
- Built with modern React and Vite
- Styled with Tailwind CSS
- Web3 integration with Wagmi and Viem

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development servers (frontend + API):
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploy to Vercel

This project deploys as a **static Vite frontend**. The Express API (`npm run server`) is for local development only unless you host it separately.

1. Push the repo to GitHub and import it in [Vercel](https://vercel.com).
2. Vercel will detect Vite automatically (`build`: `npm run build`, `output`: `dist`).
3. Optional environment variables in the Vercel dashboard:
   - `VITE_ENABLE_TESTNETS` — set to `true` to enable Sepolia
   - `VITE_ADMIN_ADDRESSES` — comma-separated admin wallet addresses
   - `VITE_WALLETCONNECT_PROJECT_ID` — WalletConnect Cloud project ID (if using WalletConnect later)

## Available Scripts

- `npm run dev` - Start frontend and API in parallel
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Tech Stack

- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **Web3**: Wagmi, Viem, RainbowKit
- **Routing**: React Router DOM
- **Animations**: Framer Motion
- **Icons**: Lucide React

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── context/       # React context providers
├── utils/         # Utility functions and types
└── styles/        # Global styles
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request