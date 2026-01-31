-- ============================================================
-- Migration: 003_compare_extras.sql
-- Compare Mode: RPC function for side-by-side wallet comparison
-- ============================================================

-- Drop if exists for idempotency
DROP FUNCTION IF EXISTS get_compare_extras(TEXT, TEXT, INTEGER);

-- ============ RPC: get_compare_extras ============
-- Returns unique senders/receivers for both addresses and shared counterparties
CREATE OR REPLACE FUNCTION get_compare_extras(
  p_address_a TEXT,
  p_address_b TEXT,
  p_days INTEGER DEFAULT 30
)
RETURNS TABLE (
  a_unique_senders BIGINT,
  a_unique_receivers BIGINT,
  b_unique_senders BIGINT,
  b_unique_receivers BIGINT,
  shared_counterparties BIGINT
)
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_addr_a TEXT := lower(p_address_a);
  v_addr_b TEXT := lower(p_address_b);
  v_cutoff TIMESTAMPTZ;
  v_a_senders BIGINT;
  v_a_receivers BIGINT;
  v_b_senders BIGINT;
  v_b_receivers BIGINT;
  v_shared BIGINT;
BEGIN
  -- Calculate cutoff timestamp (p_days <= 0 means all-time)
  IF p_days > 0 THEN
    v_cutoff := NOW() - (p_days || ' days')::INTERVAL;
  ELSE
    v_cutoff := '1970-01-01'::TIMESTAMPTZ;
  END IF;

  -- A's unique senders (addresses that sent TO A)
  SELECT COUNT(DISTINCT lower(from_address))
  INTO v_a_senders
  FROM address_txs
  WHERE lower(to_address) = v_addr_a
    AND timestamp >= v_cutoff
    AND lower(from_address) != v_addr_a;

  -- A's unique receivers (addresses that received FROM A)
  SELECT COUNT(DISTINCT lower(to_address))
  INTO v_a_receivers
  FROM address_txs
  WHERE lower(from_address) = v_addr_a
    AND timestamp >= v_cutoff
    AND to_address IS NOT NULL
    AND lower(to_address) != v_addr_a;

  -- B's unique senders (addresses that sent TO B)
  SELECT COUNT(DISTINCT lower(from_address))
  INTO v_b_senders
  FROM address_txs
  WHERE lower(to_address) = v_addr_b
    AND timestamp >= v_cutoff
    AND lower(from_address) != v_addr_b;

  -- B's unique receivers (addresses that received FROM B)
  SELECT COUNT(DISTINCT lower(to_address))
  INTO v_b_receivers
  FROM address_txs
  WHERE lower(from_address) = v_addr_b
    AND timestamp >= v_cutoff
    AND to_address IS NOT NULL
    AND lower(to_address) != v_addr_b;

  -- Shared counterparties (addresses that interacted with BOTH A and B)
  -- A counterparty is any address that sent to or received from the wallet
  WITH a_counterparties AS (
    SELECT DISTINCT lower(from_address) AS addr
    FROM address_txs
    WHERE lower(to_address) = v_addr_a
      AND timestamp >= v_cutoff
      AND lower(from_address) != v_addr_a
    UNION
    SELECT DISTINCT lower(to_address) AS addr
    FROM address_txs
    WHERE lower(from_address) = v_addr_a
      AND timestamp >= v_cutoff
      AND to_address IS NOT NULL
      AND lower(to_address) != v_addr_a
  ),
  b_counterparties AS (
    SELECT DISTINCT lower(from_address) AS addr
    FROM address_txs
    WHERE lower(to_address) = v_addr_b
      AND timestamp >= v_cutoff
      AND lower(from_address) != v_addr_b
    UNION
    SELECT DISTINCT lower(to_address) AS addr
    FROM address_txs
    WHERE lower(from_address) = v_addr_b
      AND timestamp >= v_cutoff
      AND to_address IS NOT NULL
      AND lower(to_address) != v_addr_b
  )
  SELECT COUNT(*)
  INTO v_shared
  FROM a_counterparties a
  INNER JOIN b_counterparties b ON a.addr = b.addr;

  -- Return single row with all values
  RETURN QUERY SELECT
    COALESCE(v_a_senders, 0)::BIGINT,
    COALESCE(v_a_receivers, 0)::BIGINT,
    COALESCE(v_b_senders, 0)::BIGINT,
    COALESCE(v_b_receivers, 0)::BIGINT,
    COALESCE(v_shared, 0)::BIGINT;
END;
$$;

-- Grant execute to anon and authenticated roles
GRANT EXECUTE ON FUNCTION get_compare_extras(TEXT, TEXT, INTEGER) TO anon;
GRANT EXECUTE ON FUNCTION get_compare_extras(TEXT, TEXT, INTEGER) TO authenticated;

-- Add comment
COMMENT ON FUNCTION get_compare_extras IS 'Returns unique senders/receivers for two wallets and their shared counterparties count for comparison mode';
