/**
 * Quaiscan API client — implements actual endpoints with timeouts and retries.
 * Based on verified API responses from truth-check.
 */

import type {
  BalanceResponse,
  TxListResponse,
  QuaiscanStats,
  BlocksListResponse,
  QuaiscanTx,
  QuaiscanBlock,
} from "./types";

const BASE_URL = process.env.QUAISCAN_BASE_URL || "https://quaiscan.io";
const DEFAULT_TIMEOUT_MS = 60000; // 60s for large responses
const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

/** Fetch with timeout */
async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timeoutId);
  }
}

/** Sleep helper */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Fetch with retry logic */
async function fetchWithRetry<T>(
  url: string,
  options: RequestInit = {},
  retries = MAX_RETRIES
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetchWithTimeout(url, options);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.error(
        `[quaiscan] Attempt ${attempt + 1}/${retries + 1} failed for ${url}:`,
        lastError.message
      );

      if (attempt < retries) {
        await sleep(RETRY_DELAY_MS * (attempt + 1)); // Exponential backoff
      }
    }
  }

  throw lastError ?? new Error("Unknown fetch error");
}

// ============ Account Module (v1 API) ============

/**
 * Get transaction list for an address.
 * @param address - Wallet address (0x...)
 * @param sort - Sort order: "asc" | "desc"
 * @param page - Page number (optional)
 * @param offset - Results per page (optional, max 10000)
 */
export async function getTxList(
  address: string,
  sort: "asc" | "desc" = "desc",
  page?: number,
  offset?: number
): Promise<QuaiscanTx[]> {
  const params = new URLSearchParams({
    module: "account",
    action: "txlist",
    address,
    sort,
  });

  if (page !== undefined) params.set("page", String(page));
  if (offset !== undefined) params.set("offset", String(offset));

  const url = `${BASE_URL}/api?${params}`;
  const data = await fetchWithRetry<TxListResponse>(url);

  if (data.status !== "1") {
    // status "0" might mean empty results or error
    if (data.message === "No transactions found") {
      return [];
    }
    throw new Error(`getTxList failed: ${data.message}`);
  }

  return data.result;
}

/**
 * Get balance for an address.
 * @param address - Wallet address (0x...)
 * @returns Balance in wei as string
 */
export async function getBalance(address: string): Promise<string> {
  const params = new URLSearchParams({
    module: "account",
    action: "balance",
    address,
  });

  const url = `${BASE_URL}/api?${params}`;
  const data = await fetchWithRetry<BalanceResponse>(url);

  if (data.status !== "1") {
    throw new Error(`getBalance failed: ${data.message}`);
  }

  return data.result;
}

// ============ V2 API ============

/**
 * Get network stats including total_blocks (head block number).
 */
export async function getStats(): Promise<QuaiscanStats> {
  const url = `${BASE_URL}/api/v2/stats`;
  return fetchWithRetry<QuaiscanStats>(url);
}

/**
 * Get latest block number from stats.
 */
export async function getBlockNumber(): Promise<number> {
  const stats = await getStats();
  return parseInt(stats.total_blocks, 10);
}

/**
 * Get blocks list.
 * @param blockNumber - Start from this block number (for pagination)
 * @param itemsCount - Items count for pagination
 */
export async function getBlocks(
  blockNumber?: number,
  itemsCount?: number
): Promise<BlocksListResponse> {
  const url = new URL(`${BASE_URL}/api/v2/blocks`);

  if (blockNumber !== undefined) {
    url.searchParams.set("block_number", String(blockNumber));
  }
  if (itemsCount !== undefined) {
    url.searchParams.set("items_count", String(itemsCount));
  }

  return fetchWithRetry<BlocksListResponse>(url.toString());
}

/**
 * Get a single block by number or hash.
 * Note: Uses the blocks list and filters — no direct single-block endpoint confirmed.
 */
export async function getBlock(
  numberOrHash: number | string
): Promise<QuaiscanBlock | null> {
  // If it's a hash, we need to fetch and filter
  // If it's a number, we can paginate to it
  const blocksResponse = await getBlocks();

  const block = blocksResponse.items.find((b) => {
    if (typeof numberOrHash === "number") {
      return b.wo_header.number === numberOrHash;
    }
    return b.hash === numberOrHash;
  });

  return block ?? null;
}

// ============ Exports ============

export * from "./types";
