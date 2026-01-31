# Quai Explorer

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase)](https://supabase.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

**Real-time Quai Network block explorer with wallet analytics, anomaly detection, and wallet comparison tools.**

> Block exploration meets on-chain intelligence. Live blocks, wallet risk scoring, counterparty analysis, and multi-wallet comparison — all in one dashboard.

[**Live Demo**](https://your-app.vercel.app) _(deploy your own to view)_

---

## Key Features

- **Live Blocks Feed** — Real-time block updates with 5-second polling, cached fallback on API failures, degraded mode banner when stale
- **Wallet Analytics** — Transaction history, counterparty network mapping, concentration risk scoring, churn analysis
- **Compare Mode** — Side-by-side wallet comparison with overlap score, shared counterparties, and verdict generation
- **Anomaly Alerts** — Detect dormant wallets, unusual activity spikes, and concentration risks
- **Demo Mode** — One-click data sync for presentations, timeboxed background indexing, progress dashboard
- **Graceful Degradation** — Cached data fallback when Quaiscan is slow or unavailable

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │   Blocks    │  │   Wallet    │  │   Compare   │  │   Status    │    │
│  │   Feed      │  │  Analytics  │  │    Mode     │  │  Dashboard  │    │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘    │
│         │                │                │                │            │
│         └────────────────┴────────────────┴────────────────┘            │
│                                   │                                      │
│                          Supabase Client (anon key)                     │
└──────────────────────────────────┬──────────────────────────────────────┘
                                   │
┌──────────────────────────────────┴──────────────────────────────────────┐
│                           API ROUTES (Server)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │ /api/sync/  │  │ /api/sync/  │  │ /api/sync/  │  │  /api/      │    │
│  │   head      │  │   blocks    │  │   address   │  │  compare    │    │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘    │
│         │                │                │                │            │
│         └────────────────┴────────────────┴────────────────┘            │
│                                   │                                      │
│                     ┌─────────────┴─────────────┐                        │
│                     │                           │                        │
│              Quaiscan API             Supabase (service role)           │
│              (read-only)              (write access)                    │
└─────────────────────┬───────────────────────────┬───────────────────────┘
                      │                           │
┌─────────────────────┴───────────────────────────┴───────────────────────┐
│                           SUPABASE DATABASE                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                      │
│  │ sync_state  │  │   blocks    │  │ address_txs │                      │
│  │  (jobs)     │  │  (headers)  │  │   (txs)     │                      │
│  └─────────────┘  └─────────────┘  └─────────────┘                      │
│                                                                          │
│  RPC Functions: get_counterparty_stats, get_flow_totals,                │
│                 get_compare_extras                                       │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16, React 18, TypeScript, Tailwind CSS |
| Backend | Next.js API Routes (serverless) |
| Database | Supabase (PostgreSQL + RLS + RPC functions) |
| Data Source | Quaiscan API (Quai Network explorer) |
| Deployment | Vercel (recommended) |

---

## Quickstart (Local)

```bash
# 1. Clone the repository
git clone https://github.com/your-username/quai-explorer.git
cd quai-explorer

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env.local
# Edit .env.local with your Supabase keys (see below)

# 4. Set up database
# Run migrations in Supabase SQL Editor (see supabase/README.md)

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment Variables

Create `.env.local` with:

```env
# Supabase (required) - get from supabase.com/dashboard
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Quaiscan API
QUAISCAN_BASE_URL=https://quaiscan.io
```

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/quai-explorer.git
git push -u origin main
```

### 2. Import to Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `QUAISCAN_BASE_URL`
4. Deploy

### 3. Set up Supabase

1. Create project at [supabase.com](https://supabase.com)
2. Go to SQL Editor
3. Run migrations in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_counterparty_analytics.sql`
   - `supabase/migrations/003_compare_extras.sql`

See [supabase/README.md](./supabase/README.md) for detailed setup.

---

## Judge Demo Script

Follow this exact click path during your presentation:

| Step | Action | What to Show |
|------|--------|--------------|
| 1 | **Status → Run Demo** | Click "Run Demo" button. Watch progress bar fill. Shows: sync in action, ~15 seconds. |
| 2 | **Blocks → Enable Live Mode** | Toggle "Live Mode" ON. Watch new blocks appear every 5 seconds. Real-time updates! |
| 3 | **Click any Block** | Click a block number. Show: timestamp, miner address, gas metrics, raw JSON. |
| 4 | **Click Miner Address** | Navigate to wallet analytics. Show: transaction list, counterparty panel. |
| 5 | **Wallet → Anomaly Alerts** | Scroll to alerts section. Show: dormant wallet warnings, concentration risk. |
| 6 | **Compare Mode** | Enter two addresses, click Compare. Show: side-by-side stats, overlap score, verdict. |
| 7 | **Status Dashboard** | Return to Status. Show: health indicator, indexed counts, cached blocks preview. |

**Demo Wallet:** `0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0`

---

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check with env validation |
| `/api/sync/head` | GET | Sync head block number |
| `/api/sync/blocks` | GET | Sync latest blocks (limit param) |
| `/api/sync/address` | GET | Sync transactions for address |
| `/api/compare` | GET | Compare two wallets |
| `/api/blocks/latest` | GET | Get latest blocks from cache |
| `/api/blocks/cached` | GET | Get cached blocks for UI |

---

## Project Structure

```
app/
├── api/                    # Server API routes
│   ├── health/             # Health check endpoint
│   ├── sync/               # Data sync endpoints
│   ├── blocks/             # Block queries
│   └── compare/            # Wallet comparison
├── (dashboard)/            # Dashboard pages
│   ├── blocks/             # Blocks feed
│   ├── wallet/[address]/   # Wallet analytics
│   ├── compare/            # Compare mode
│   ├── status/             # System status
│   └── demo/               # Demo script
components/                 # React components
lib/
├── db/                     # Supabase client + types
├── quaiscan/               # Quaiscan API client
└── utils.ts                # Helpers
supabase/
└── migrations/             # SQL migrations
```

---

## Troubleshooting

### "SUPABASE_SERVICE_ROLE_KEY is not set"
- Add the service role key to `.env.local`
- In Vercel: Project Settings → Environment Variables

### "No transactions found" / Empty wallet
- The address may have no on-chain activity
- Try the demo wallet: `0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0`
- Run "Sync Address" from Status page first

### Quaiscan timeout / slow responses
- Quaiscan API can be slow during high network activity
- The app shows cached data with a "Degraded Mode" banner
- Wait and retry, or reduce the sync limit

### Build fails on Vercel
- Check all environment variables are set
- Run `npm run build` locally to debug
- Check for TypeScript errors with `npm run lint`

### Blocks not updating in Live Mode
- Verify Supabase connection (check browser console)
- Check that sync has run at least once (Status → Run Demo)

---

## Security

- **Client-side:** Only uses `NEXT_PUBLIC_*` variables (anon key)
- **Server-side:** Service role key is never exposed to browser
- **RLS Enabled:** Database has row-level security — anon can read, only service role can write
- **No secrets in repo:** All credentials via environment variables

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

---

## License

[MIT](./LICENSE)

---

Built with Next.js, Supabase, and Quaiscan API.
