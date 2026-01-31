# Supabase Database Setup

This document explains how to set up the Supabase database for Quai Explorer.

## Quick Setup

1. **Create a Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create a new project
   - Note your project URL and API keys from Settings → API

2. **Run Migrations**
   - Go to SQL Editor in your Supabase dashboard
   - Run each migration file in order (001, 002, 003...)

## Required Tables

| Table | Purpose |
|-------|---------|
| `sync_state` | Tracks sync progress for different jobs (head block, blocks, addresses) |
| `blocks` | Stores block headers and metadata from Quai Network |
| `address_txs` | Stores transactions for tracked wallet addresses |

## Migration Files

Run these in order in the Supabase SQL Editor:

### 1. `001_initial_schema.sql`
Creates the core tables:
- `sync_state` - Sync job tracking
- `blocks` - Block storage with indexes
- `address_txs` - Transaction storage with indexes
- RLS policies for public read / service-role write

### 2. `002_counterparty_analytics.sql`
Adds wallet analytics functions:
- `get_counterparty_stats(address, days, limit)` - Top senders/receivers
- `get_flow_totals(address, days)` - Aggregate inbound/outbound totals
- Optimized indexes for counterparty queries

### 3. `003_compare_extras.sql`
Adds comparison mode functions:
- `get_compare_extras(address_a, address_b, days)` - Shared counterparties and unique connections

## Indexes

The schema creates these indexes for optimal query performance:

```sql
-- Blocks
idx_blocks_number      -- Fast block number lookups
idx_blocks_timestamp   -- Time-based queries
idx_blocks_miner       -- Miner analytics

-- Transactions
idx_address_txs_block      -- Block-based queries
idx_address_txs_from       -- Sender lookups
idx_address_txs_to         -- Receiver lookups
idx_address_txs_timestamp  -- Time-based queries
idx_address_txs_from_lower_ts  -- Counterparty queries (case-insensitive)
idx_address_txs_to_lower_ts    -- Counterparty queries (case-insensitive)
```

## RLS (Row Level Security)

All tables have RLS enabled with these policies:

| Access | Policy |
|--------|--------|
| **Read** | Public (anon key can read all data) |
| **Write** | Service role only (sync jobs use service key) |

This ensures:
- Dashboard can read data with the public anon key
- Only server-side sync jobs can write data
- No client can modify data directly

## RPC Functions

These PostgreSQL functions are called via Supabase RPC:

### `get_counterparty_stats(p_address, p_days, p_limit)`
Returns top counterparties (senders and receivers) for a wallet.

```typescript
const { data } = await supabase.rpc('get_counterparty_stats', {
  p_address: '0x...',
  p_days: 30,
  p_limit: 10
});
```

### `get_flow_totals(p_address, p_days)`
Returns aggregate flow statistics for a wallet.

```typescript
const { data } = await supabase.rpc('get_flow_totals', {
  p_address: '0x...',
  p_days: 30
});
```

### `get_compare_extras(p_address_a, p_address_b, p_days)`
Returns comparison data between two wallets including shared counterparties.

```typescript
const { data } = await supabase.rpc('get_compare_extras', {
  p_address_a: '0x...',
  p_address_b: '0x...',
  p_days: 30
});
```

## Troubleshooting

### "permission denied" errors
- Ensure RLS policies are created correctly
- Verify you're using the anon key for reads and service role for writes

### Missing function errors
- Run all migration files in order
- Check that GRANT statements executed successfully

### Slow queries
- Verify indexes were created
- Check query plans with `EXPLAIN ANALYZE`

## Manual SQL Commands

To check your setup:

```sql
-- Verify tables exist
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- Verify RLS is enabled
SELECT tablename, rowsecurity FROM pg_tables 
WHERE schemaname = 'public';

-- Check indexes
SELECT indexname, tablename FROM pg_indexes 
WHERE schemaname = 'public';

-- Check functions
SELECT routine_name FROM information_schema.routines 
WHERE routine_schema = 'public' AND routine_type = 'FUNCTION';
```
