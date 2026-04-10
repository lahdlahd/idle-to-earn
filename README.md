# Idle -> Earn

Idle -> Earn is a DeFi Mullet app: clean fintech UX in front, powerful DeFi routing in the background.

The user feeling is simple:

"My money just grows automatically."

## Problem

Most people keep funds sitting idle in wallets or app balances because DeFi feels too technical.

## Solution

Idle -> Earn detects idle balances and starts yield generation in one click.

- No protocol dashboards
- No bridge/swap complexity
- No crypto jargon-heavy flow

## Tech Stack

- Next.js (App Router) + TypeScript
- TailwindCSS
- wagmi + viem for wallet + on-chain reads
- LI.FI SDK for cross-chain routing integration path
- PostgreSQL (`pg`) for event + yield persistence
- React Query for async server state
- Zustand for local app state

## How It Works

1. User connects wallet.
2. App scans balances and detects idle funds.
3. App fetches best strategy from `/api/yield`.
4. User taps "Start Earning" once.
5. Backend route (`/api/earn`) applies safety controls and prepares LI.FI execution when enabled.
6. Dashboard updates with balances and earnings.
7. User can tap "Withdraw" anytime.

## Core Modules

- WalletConnect component: `src/components/WalletConnect.tsx`
- BalanceScanner component: `src/components/BalanceScanner.tsx`
- EarnButton component: `src/components/EarnButton.tsx`
- Dashboard component: `src/components/Dashboard.tsx`
- Hook: `src/hooks/useBalances.ts`
- Hook: `src/hooks/useYieldStrategy.ts`
- Yield API: `src/app/api/yield/route.ts`
- Earn API: `src/app/api/earn/route.ts`
- Withdraw API: `src/app/api/withdraw/route.ts`
- Health API: `src/app/api/health/route.ts`
- Alerts API (admin): `src/app/api/alerts/route.ts`
- History API: `src/app/api/history/route.ts`

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

Copy `.env.example` into `.env.local` and configure:

```bash
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=
ENABLE_REAL_LIFI=false
DATABASE_URL=
MAX_EXPOSURE_USD=1500
MAX_SLIPPAGE_BPS=50
ADMIN_API_KEY=
```

- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` enables WalletConnect QR connector.
- `ENABLE_REAL_LIFI=true` enables live LI.FI tool lookup in the yield API.
- `DATABASE_URL` stores deposit/withdraw/earning events and yield snapshots.
- `MAX_EXPOSURE_USD` caps per-request deployable capital.
- `MAX_SLIPPAGE_BPS` enforces slippage ceiling for LI.FI route requests.
- `ADMIN_API_KEY` protects the `/api/alerts` endpoint.

## Safety + Production Controls

- Slippage ceiling and max exposure caps in earn route
- Route fallback logging and health checks
- Error boundary at app level (`src/app/error.tsx`)
- Structured server logs for key actions
- Database-backed event history for dashboard analytics
- Basic test coverage (`npm run test`, `npm run test:coverage`)

## Demo Script (30 seconds)

1. Connect wallet.
2. Show "You have $X sitting idle".
3. Click "Start Earning".
4. Explain that routing and protocol actions happen behind the scenes.
5. Show live dashboard updates and one-click withdraw.

## Bonus Features Included

- Auto-earn toggle
- Risk selector: Safe / Balanced / Degenerate
- Notification-style earnings message (for demo clarity)

## Future Upgrades

- Real protocol adapter (Aave / Morpho / Yearn)
- Live APY data aggregator
- Real transaction orchestration with signed user operations
