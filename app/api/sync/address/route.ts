/**
 * GET /api/sync/address — fetches tx list for target wallet and upserts to Supabase
 * Query params: ?address=0x... (optional, defaults to SYNC_TARGET_ADDRESS)
 */

import { NextRequest, NextResponse } from "next/server";
import { getTxList } from "@/lib/quaiscan";
import type { QuaiscanTx } from "@/lib/quaiscan";
import { getServiceClient } from "@/lib/db";
import type { AddressTx } from "@/lib/db";
import { acquireSyncLock, releaseSyncLock } from "@/lib/sync-lock";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Convert Quaiscan tx to DB tx */
function toDbTx(tx: QuaiscanTx): Omit<AddressTx, "created_at"> {
  return {
    hash: tx.hash,
    block_number: parseInt(tx.blockNumber, 10),
    block_hash: tx.blockHash,
    timestamp: new Date(parseInt(tx.timeStamp, 10) * 1000).toISOString(),
    from_address: tx.from.toLowerCase(),
    to_address: tx.to ? tx.to.toLowerCase() : null,
    value: tx.value,
    gas: tx.gas,
    gas_price: tx.gasPrice,
    gas_used: tx.gasUsed,
    nonce: tx.nonce,
    input: tx.input,
    is_error: tx.isError === "1",
    contract_address: tx.contractAddress || null,
    raw_data: tx as unknown as Record<string, unknown>,
  };
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  let lockKey = "";
  let lockAcquired = false;

  try {
    // Get address from query param or env
    const { searchParams } = new URL(request.url);
    const address =
      searchParams.get("address") || process.env.SYNC_TARGET_ADDRESS;

    if (!address) {
      return NextResponse.json(
        {
          ok: false,
          status: "error",
          error: "No address provided. Set SYNC_TARGET_ADDRESS or pass ?address=",
        },
        { status: 400 }
      );
    }

    // Try to acquire lock for this specific address
    lockKey = `address:${address.toLowerCase()}`;
    lockAcquired = await acquireSyncLock(lockKey, "address-sync");
    if (!lockAcquired) {
      return NextResponse.json({
        ok: false,
        error: "sync_in_progress",
        message: `Address sync already running for ${address}`,
        durationMs: Date.now() - startTime,
      });
    }

    console.log(`[sync/address] Starting sync for ${address}...`);

    // Fetch transactions from Quaiscan
    const txs = await getTxList(address, "desc");
    console.log(`[sync/address] Fetched ${txs.length} transactions`);

    if (txs.length === 0) {
      return NextResponse.json({
        status: "ok",
        address,
        message: "No transactions found",
        inserted: 0,
        elapsed_ms: Date.now() - startTime,
      });
    }

    // Convert to DB format
    const dbTxs = txs.map(toDbTx);

    // Upsert to Supabase (use type assertion for untyped client)
    const db = getServiceClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (db as any)
      .from("address_txs")
      .upsert(dbTxs, { onConflict: "hash", ignoreDuplicates: false })
      .select("hash");

    if (error) {
      console.error("[sync/address] Supabase error:", error);
      return NextResponse.json(
        {
          status: "error",
          error: error.message,
          elapsed_ms: Date.now() - startTime,
        },
        { status: 500 }
      );
    }

    // Update sync_state
    const latestTx = txs[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).from("sync_state").upsert(
      {
        id: `address:${address.toLowerCase()}`,
        last_block_number: parseInt(latestTx.blockNumber, 10),
        last_synced_at: new Date().toISOString(),
        metadata: {
          txs_synced: data?.length ?? 0,
          latest_hash: latestTx.hash,
          address: address.toLowerCase(),
        },
      },
      { onConflict: "id" }
    );

    console.log(
      `[sync/address] Synced ${data?.length ?? 0} txs in ${Date.now() - startTime}ms`
    );

    // Release lock
    await releaseSyncLock(lockKey);

    return NextResponse.json({
      ok: true,
      status: "ok",
      address,
      syncedCount: data?.length ?? 0,
      latestBlock: parseInt(latestTx.blockNumber, 10),
      durationMs: Date.now() - startTime,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[sync/address] Error:", message);

    // Release lock on error
    if (lockAcquired && lockKey) {
      await releaseSyncLock(lockKey);
    }

    return NextResponse.json(
      {
        ok: false,
        status: "error",
        error: message,
        elapsed_ms: Date.now() - startTime,
      },
      { status: 500 }
    );
  }
}
