/**
 * GET /api/sync/blocks — fetches latest blocks and upserts to Supabase
 * Query params:
 *   - limit: number of blocks to sync (default: 50)
 */

import { NextRequest, NextResponse } from "next/server";
import { getBlocks } from "@/lib/quaiscan";
import type { QuaiscanBlock } from "@/lib/quaiscan";
import { getServiceClient } from "@/lib/db";
import type { Block } from "@/lib/db";
import { acquireSyncLock, releaseSyncLock } from "@/lib/sync-lock";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Convert Quaiscan block to DB block */
function toDbBlock(block: QuaiscanBlock): Omit<Block, "created_at"> {
  return {
    hash: block.hash,
    number: block.wo_header.number,
    timestamp: block.timestamp,
    parent_hash: block.parent_hash,
    miner_address: block.miner.hash,
    difficulty: block.difficulty,
    gas_limit: block.gas_limit,
    gas_used: block.gas_used,
    base_fee_per_gas: block.base_fee_per_gas,
    size: block.size,
    tx_count: 0, // Not directly in block response
    raw_data: block as unknown as Record<string, unknown>,
  };
}

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const lockKey = "blocks";
  let lockAcquired = false;
  
  // Parse limit from query params (default: 50)
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 50) : 50;

  try {
    // Try to acquire lock
    lockAcquired = await acquireSyncLock(lockKey, "blocks-sync");
    if (!lockAcquired) {
      return NextResponse.json({
        ok: false,
        error: "sync_in_progress",
        message: "Blocks sync already running",
        durationMs: Date.now() - startTime,
      });
    }

    console.log(`[sync/blocks] Starting blocks sync (limit: ${limit})...`);

    // Fetch latest blocks from Quaiscan
    const blocksResponse = await getBlocks();
    // Apply limit
    const blocks = blocksResponse.items.slice(0, limit);

    console.log(`[sync/blocks] Fetched ${blocks.length} blocks`);

    if (blocks.length === 0) {
      return NextResponse.json({
        status: "ok",
        message: "No blocks to sync",
        inserted: 0,
        elapsed_ms: Date.now() - startTime,
      });
    }

    // Convert to DB format
    const dbBlocks = blocks.map(toDbBlock);

    // Upsert to Supabase (use type assertion for untyped client)
    const db = getServiceClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (db as any)
      .from("blocks")
      .upsert(dbBlocks, { onConflict: "hash", ignoreDuplicates: false })
      .select("hash");

    if (error) {
      console.error("[sync/blocks] Supabase error:", error);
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
    const latestBlock = blocks[0];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).from("sync_state").upsert(
      {
        id: "blocks",
        last_block_number: latestBlock.wo_header.number,
        last_synced_at: new Date().toISOString(),
        metadata: {
          blocks_synced: data?.length ?? 0,
          latest_hash: latestBlock.hash,
        },
      },
      { onConflict: "id" }
    );

    console.log(
      `[sync/blocks] Synced ${data?.length ?? 0} blocks in ${Date.now() - startTime}ms`
    );

    // Release lock
    await releaseSyncLock(lockKey);

    return NextResponse.json({
      ok: true,
      status: "ok",
      syncedCount: data?.length ?? 0,
      latestBlock: latestBlock.wo_header.number,
      durationMs: Date.now() - startTime,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[sync/blocks] Error:", message);

    // Release lock on error
    if (lockAcquired) {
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
