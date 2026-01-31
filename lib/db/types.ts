/**
 * Database types matching Supabase schema.
 */

export interface SyncState {
  id: string;
  last_block_number: number | null;
  last_synced_at: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Block {
  hash: string;
  number: number;
  timestamp: string;
  parent_hash: string | null;
  miner_address: string | null;
  difficulty: string | null;
  gas_limit: string | null;
  gas_used: string | null;
  base_fee_per_gas: string | null;
  size: number | null;
  tx_count: number;
  raw_data: Record<string, unknown> | null;
  created_at: string;
}

export interface AddressTx {
  hash: string;
  block_number: number;
  block_hash: string | null;
  timestamp: string;
  from_address: string;
  to_address: string | null;
  value: string;
  gas: string | null;
  gas_price: string | null;
  gas_used: string | null;
  nonce: string | null;
  input: string | null;
  is_error: boolean;
  contract_address: string | null;
  raw_data: Record<string, unknown> | null;
  created_at: string;
}

// RPC function return types
export interface CounterpartyStatRow {
  direction: string;
  counterparty: string;
  tx_count: number;
  total_value: string;
  first_tx: string;
  last_tx: string;
}

export interface FlowTotalsRow {
  total_inbound_count: number;
  total_outbound_count: number;
  total_inbound_value: string;
  total_outbound_value: string;
  unique_senders: number;
  unique_receivers: number;
}

export interface CompareExtrasRow {
  a_unique_senders: number;
  a_unique_receivers: number;
  b_unique_senders: number;
  b_unique_receivers: number;
  shared_counterparties: number;
}

export interface Database {
  public: {
    Tables: {
      sync_state: {
        Row: SyncState;
        Insert: Omit<SyncState, "created_at" | "updated_at"> & {
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Omit<SyncState, "id">>;
      };
      blocks: {
        Row: Block;
        Insert: Omit<Block, "created_at"> & { created_at?: string };
        Update: Partial<Omit<Block, "hash">>;
      };
      address_txs: {
        Row: AddressTx;
        Insert: Omit<AddressTx, "created_at"> & { created_at?: string };
        Update: Partial<Omit<AddressTx, "hash">>;
      };
    };
    Functions: {
      get_counterparty_stats: {
        Args: { p_address: string; p_days: number; p_limit: number };
        Returns: CounterpartyStatRow[];
      };
      get_flow_totals: {
        Args: { p_address: string; p_days: number };
        Returns: FlowTotalsRow[];
      };
      get_compare_extras: {
        Args: { p_address_a: string; p_address_b: string; p_days: number };
        Returns: CompareExtrasRow[];
      };
    };
  };
}
