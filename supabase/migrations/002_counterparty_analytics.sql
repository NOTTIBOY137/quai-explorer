-- Counterparty Analytics Migration
-- Adds RPC functions and optimized indexes for counterparty analysis

-- ============ Indexes for Counterparty Queries ============
-- These indexes optimize counterparty lookups by address + time

CREATE INDEX IF NOT EXISTS idx_address_txs_from_lower_ts 
  ON address_txs (lower(from_address), timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_address_txs_to_lower_ts 
  ON address_txs (lower(to_address), timestamp DESC);

-- ============ RPC: get_counterparty_stats ============
-- Returns top counterparties (senders/receivers) for an address
-- p_address: wallet address to analyze
-- p_days: lookback period (0 = all time)
-- p_limit: max results per direction

CREATE OR REPLACE FUNCTION get_counterparty_stats(
  p_address TEXT,
  p_days INTEGER DEFAULT 30,
  p_limit INTEGER DEFAULT 10
)
RETURNS TABLE (
  direction TEXT,
  counterparty TEXT,
  tx_count BIGINT,
  total_value NUMERIC,
  first_tx TIMESTAMPTZ,
  last_tx TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_addr TEXT := lower(p_address);
  v_cutoff TIMESTAMPTZ;
BEGIN
  -- Calculate cutoff timestamp (NULL means all time)
  IF p_days > 0 THEN
    v_cutoff := NOW() - (p_days || ' days')::INTERVAL;
  ELSE
    v_cutoff := '1970-01-01'::TIMESTAMPTZ;
  END IF;

  -- Return inbound (senders TO this address)
  RETURN QUERY
  SELECT 
    'inbound'::TEXT AS direction,
    lower(t.from_address) AS counterparty,
    COUNT(*)::BIGINT AS tx_count,
    COALESCE(SUM(
      CASE 
        WHEN t.value ~ '^[0-9]+$' THEN t.value::NUMERIC
        ELSE 0
      END
    ), 0) AS total_value,
    MIN(t.timestamp) AS first_tx,
    MAX(t.timestamp) AS last_tx
  FROM address_txs t
  WHERE lower(t.to_address) = v_addr
    AND t.timestamp >= v_cutoff
    AND lower(t.from_address) != v_addr  -- Exclude self-transfers
  GROUP BY lower(t.from_address)
  ORDER BY tx_count DESC, total_value DESC
  LIMIT p_limit;

  -- Return outbound (receivers FROM this address)
  RETURN QUERY
  SELECT 
    'outbound'::TEXT AS direction,
    lower(t.to_address) AS counterparty,
    COUNT(*)::BIGINT AS tx_count,
    COALESCE(SUM(
      CASE 
        WHEN t.value ~ '^[0-9]+$' THEN t.value::NUMERIC
        ELSE 0
      END
    ), 0) AS total_value,
    MIN(t.timestamp) AS first_tx,
    MAX(t.timestamp) AS last_tx
  FROM address_txs t
  WHERE lower(t.from_address) = v_addr
    AND t.timestamp >= v_cutoff
    AND t.to_address IS NOT NULL
    AND lower(t.to_address) != v_addr  -- Exclude self-transfers
  GROUP BY lower(t.to_address)
  ORDER BY tx_count DESC, total_value DESC
  LIMIT p_limit;
END;
$$;

-- ============ RPC: get_flow_totals ============
-- Returns aggregate flow totals for an address
-- p_address: wallet address to analyze
-- p_days: lookback period (0 = all time)

CREATE OR REPLACE FUNCTION get_flow_totals(
  p_address TEXT,
  p_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  total_inbound_count BIGINT,
  total_outbound_count BIGINT,
  total_inbound_value NUMERIC,
  total_outbound_value NUMERIC,
  unique_senders BIGINT,
  unique_receivers BIGINT
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_addr TEXT := lower(p_address);
  v_cutoff TIMESTAMPTZ;
  v_inbound_count BIGINT;
  v_outbound_count BIGINT;
  v_inbound_value NUMERIC;
  v_outbound_value NUMERIC;
  v_unique_senders BIGINT;
  v_unique_receivers BIGINT;
BEGIN
  -- Calculate cutoff timestamp
  IF p_days > 0 THEN
    v_cutoff := NOW() - (p_days || ' days')::INTERVAL;
  ELSE
    v_cutoff := '1970-01-01'::TIMESTAMPTZ;
  END IF;

  -- Get inbound stats
  SELECT 
    COUNT(*),
    COALESCE(SUM(
      CASE 
        WHEN t.value ~ '^[0-9]+$' THEN t.value::NUMERIC
        ELSE 0
      END
    ), 0),
    COUNT(DISTINCT lower(t.from_address))
  INTO v_inbound_count, v_inbound_value, v_unique_senders
  FROM address_txs t
  WHERE lower(t.to_address) = v_addr
    AND t.timestamp >= v_cutoff
    AND lower(t.from_address) != v_addr;

  -- Get outbound stats
  SELECT 
    COUNT(*),
    COALESCE(SUM(
      CASE 
        WHEN t.value ~ '^[0-9]+$' THEN t.value::NUMERIC
        ELSE 0
      END
    ), 0),
    COUNT(DISTINCT lower(t.to_address))
  INTO v_outbound_count, v_outbound_value, v_unique_receivers
  FROM address_txs t
  WHERE lower(t.from_address) = v_addr
    AND t.timestamp >= v_cutoff
    AND t.to_address IS NOT NULL
    AND lower(t.to_address) != v_addr;

  RETURN QUERY SELECT
    COALESCE(v_inbound_count, 0),
    COALESCE(v_outbound_count, 0),
    COALESCE(v_inbound_value, 0),
    COALESCE(v_outbound_value, 0),
    COALESCE(v_unique_senders, 0),
    COALESCE(v_unique_receivers, 0);
END;
$$;

-- Grant execute to anon/authenticated for public dashboard access
GRANT EXECUTE ON FUNCTION get_counterparty_stats(TEXT, INTEGER, INTEGER) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_flow_totals(TEXT, INTEGER) TO anon, authenticated;
