# Velo — Crypto Dashboard

A production-grade cryptocurrency tracker built with **Next.js 15**, **TypeScript**, **TanStack Query**, **Axios**, **Tailwind CSS**, and **shadCN UI**.

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Data Fetching | TanStack Query v5 + Axios |
| Styling | Tailwind CSS v3 |
| Components | shadCN UI (Radix primitives) |
| Charts | Recharts |
| Icons | Lucide React |
| API | CoinGecko (public, no key needed) |

## Features

- **Live Market Data** — 12 top coins, auto-refreshes every 60 seconds
- **Sparklines** — 7-day mini price charts inline in the table
- **Sortable Table** — sort by rank, price, market cap, volume, or % change
- **Search** — filter coins by name or symbol
- **Watchlist** — star coins, persisted to `localStorage`
- **Portfolio Tracker** — set holdings per coin, see live P&L and 24h changes
- **Coin Detail Modal** — interactive area chart (1D/7D/1M/3M/1Y), full stats
- **Error Handling** — rate limit detection, network error messages, retry logic
- **Loading Skeletons** — smooth skeleton UI while data loads

## Project Structure

```
velo-crypto/
├── app/
│   ├── globals.css          # Tailwind + CSS variables (shadCN theme)
│   ├── layout.tsx           # Root layout with DM Sans font + Providers
│   ├── page.tsx             # Main dashboard page (orchestrator)
│   └── providers.tsx        # TanStack QueryClientProvider
├── components/
│   ├── ui/                  # shadCN primitives
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── input.tsx
│   │   ├── skeleton.tsx
│   │   └── tabs.tsx
│   ├── dashboard/           # Feature components
│   │   ├── CoinDetailDialog.tsx
│   │   ├── CoinTable.tsx
│   │   ├── ErrorAlert.tsx
│   │   ├── PortfolioTab.tsx
│   │   ├── PriceChange.tsx
│   │   ├── Sparkline.tsx
│   │   └── StatsRow.tsx
│   └── layout/
│       └── Navbar.tsx
├── hooks/
│   ├── useCrypto.ts         # TanStack Query hooks (useMarkets, useCoinChart)
│   ├── usePortfolio.ts      # Portfolio state + localStorage persistence
│   └── useWatchlist.ts      # Watchlist state + localStorage persistence
├── services/
│   └── coinGecko.ts         # Axios API client + service functions
├── types/
│   └── index.ts             # All TypeScript types
└── lib/
    └── utils.ts             # cn(), formatters, portfolio calculators
```

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open http://localhost:3000
```

No environment variables needed — uses CoinGecko's free public API.

> **Note:** CoinGecko's free tier has a rate limit of ~30 requests/minute. If you see a rate limit error, wait 30 seconds and refresh.

## Key Architectural Decisions

- **TanStack Query** handles all server state: caching, background refetching, retry logic, and loading/error states — no `useEffect` for data fetching.
- **Axios** is used as the HTTP client with interceptors for consistent error transformation.
- **shadCN pattern**: UI components are owned in `/components/ui` — they're copied, not imported from a package, so fully customisable.
- **Strict TypeScript** throughout — all API responses, props, and state are typed.
- **localStorage** is accessed only client-side via `useEffect` to avoid hydration mismatches.
