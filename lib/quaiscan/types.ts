/**
 * Types for Quaiscan API responses — derived from actual API responses.
 * DO NOT modify without re-validating against live API.
 */

// ============ Account Module ============

/** Response wrapper for account module endpoints */
export interface AccountApiResponse<T> {
  message: string; // "OK" on success
  status: string;  // "1" on success, "0" on error
  result: T;
}

/** Single transaction from txlist endpoint */
export interface QuaiscanTx {
  blockHash: string;
  blockNumber: string;
  confirmations: string;
  contractAddress: string;
  cumulativeGasUsed: string;
  from: string;
  gas: string;
  gasPrice: string;
  gasUsed: string;
  hash: string;
  input: string;
  isError: string;       // "0" = success, "1" = error
  nonce: string;
  timeStamp: string;     // Unix timestamp as string
  to: string;
  transactionIndex: string;
  txreceipt_status: string; // "1" = success
  value: string;         // Wei as string
}

/** Balance response (result is balance in wei as string) */
export type BalanceResponse = AccountApiResponse<string>;

/** TX list response */
export type TxListResponse = AccountApiResponse<QuaiscanTx[]>;

// ============ V2 API ============

/** Stats from /api/v2/stats */
export interface QuaiscanStats {
  average_block_time: number;
  coin_price: string | null;
  coin_price_change_percentage: number | null;
  gas_price_updated_at: string;
  gas_prices: {
    average: number | null;
    fast: number | null;
    slow: number | null;
  };
  gas_used_today: string;
  market_cap: string;
  network_utilization_percentage: number;
  total_addresses: string;
  total_blocks: string;
  total_gas_used: string;
  total_transactions: string;
  transactions_today: string;
  tvl: string | null;
}

/** Miner info in block */
export interface BlockMiner {
  currency: string;
  ens_domain_name: string | null;
  hash: string;
  implementation_name: string | null;
  is_contract: boolean;
  is_verified: boolean | null;
  name: string | null;
}

/** Work order header in block */
export interface WoHeader {
  difficulty: number;
  hash: string;
  location: string;
  mixHash: string;
  nonce: number;
  number: number;
  parentHash: string;
  primaryCoinbase: string;
  timestamp: string;
}

/** Single block from /api/v2/blocks */
export interface QuaiscanBlock {
  hash: string;
  timestamp: string;
  type: string;
  difficulty: string;
  gas_limit: string;
  gas_used: string;
  gas_used_percentage: number;
  base_fee_per_gas: string;
  burnt_fees: string;
  burnt_fees_percentage: number | null;
  priority_fee: number;
  tx_fees: string;
  size: number;
  miner: BlockMiner;
  parent_hash: string;
  wo_header: WoHeader;
  total_entropy: string;
  efficiency_score: string;
}

/** Blocks list response */
export interface BlocksListResponse {
  items: QuaiscanBlock[];
  next_page_params?: {
    block_number: number;
    items_count: number;
  } | null;
}
