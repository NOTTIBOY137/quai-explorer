-- Quai Explorer Schema
-- Tables: blocks, address_txs, sync_state
-- Run this in Supabase SQL Editor or via CLI

-- ============ sync_state ============
-- Tracks sync progress for different sync jobs

CREATE TABLE IF NOT EXISTS sync_state (
  id TEXT PRIMARY KEY,           -- e.g., "head", "blocks", "address:0x..."
  last_block_number BIGINT,
  last_synced_at TIMESTAMPTZ DEFAULT NOW(),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============ blocks ============
-- Stores block headers/summaries

CREATE TABLE IF NOT EXISTS blocks (
  hash TEXT PRIMARY KEY,
  number BIGINT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL,
  parent_hash TEXT,
  miner_address TEXT,
  difficulty TEXT,
  gas_limit TEXT,
  gas_used TEXT,
  base_fee_per_gas TEXT,
  size INTEGER,
  tx_count INTEGER DEFAULT 0,
  raw_data JSONB,                 -- Full API response for reference
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_blocks_number ON blocks(number DESC);
CREATE INDEX IF NOT EXISTS idx_blocks_timestamp ON blocks(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_blocks_miner ON blocks(miner_address);

-- ============ address_txs ============
-- Stores transactions for tracked addresses

CREATE TABLE IF NOT EXISTS address_txs (
  hash TEXT PRIMARY KEY,
  block_number BIGINT NOT NULL,
  block_hash TEXT,
  timestamp TIMESTAMPTZ NOT NULL,
  from_address TEXT NOT NULL,
  to_address TEXT,
  value TEXT NOT NULL,           -- Wei as string (avoid overflow)
  gas TEXT,
  gas_price TEXT,
  gas_used TEXT,
  nonce TEXT,
  input TEXT,
  is_error BOOLEAN DEFAULT FALSE,
  contract_address TEXT,
  raw_data JSONB,                -- Full API response for reference
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_address_txs_block ON address_txs(block_number DESC);
CREATE INDEX IF NOT EXISTS idx_address_txs_from ON address_txs(from_address);
CREATE INDEX IF NOT EXISTS idx_address_txs_to ON address_txs(to_address);
CREATE INDEX IF NOT EXISTS idx_address_txs_timestamp ON address_txs(timestamp DESC);

-- ============ RLS Policies ============
-- Public read for dashboard, service-role write for sync

ALTER TABLE sync_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE address_txs ENABLE ROW LEVEL SECURITY;

-- Public read access (anon key can read)
CREATE POLICY "Public read sync_state" ON sync_state FOR SELECT USING (true);
CREATE POLICY "Public read blocks" ON blocks FOR SELECT USING (true);
CREATE POLICY "Public read address_txs" ON address_txs FOR SELECT USING (true);

-- Service role write access (for sync jobs)
CREATE POLICY "Service write sync_state" ON sync_state FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service write blocks" ON blocks FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "Service write address_txs" ON address_txs FOR ALL
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- ============ Updated At Trigger ============

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sync_state_updated_at
  BEFORE UPDATE ON sync_state
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
