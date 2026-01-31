/**
 * GET /api/sync/head — reads head block number and updates sync_state
 */

import { NextResponse } from "next/server";
import { getBlockNumber } from "@/lib/quaiscan";
import { getServiceClient } from "@/lib/db";
import { acquireSyncLock, releaseSyncLock } from "@/lib/sync-lock";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET() {
  const startTime = Date.now();
  const lockKey = "head";
  let lockAcquired = false;

  try {
    // Try to acquire lock
    lockAcquired = await acquireSyncLock(lockKey, "head-sync");
    if (!lockAcquired) {
      return NextResponse.json({
        ok: false,
        error: "sync_in_progress",
        message: "Head sync already running",
        durationMs: Date.now() - startTime,
      });
    }

    console.log("[sync/head] Starting head sync...");

    // Fetch current head block number from Quaiscan
    const headBlockNumber = await getBlockNumber();
    console.log(`[sync/head] Head block number: ${headBlockNumber}`);

    // Update sync_state in Supabase (use type assertion for untyped client)
    const db = getServiceClient();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (db as any)
      .from("sync_state")
      .upsert(
        {
          id: "head",
          last_block_number: headBlockNumber,
          last_synced_at: new Date().toISOString(),
          metadata: { source: "quaiscan_v2_stats" },
        },
        { onConflict: "id" }
      )
      .select()
      .single();

    if (error) {
      console.error("[sync/head] Supabase error:", error);
      return NextResponse.json(
        {
          status: "error",
          error: error.message,
          elapsed_ms: Date.now() - startTime,
        },
        { status: 500 }
      );
    }

    console.log(`[sync/head] Sync complete in ${Date.now() - startTime}ms`);

    // Release lock
    await releaseSyncLock(lockKey);

    return NextResponse.json({
      ok: true,
      status: "ok",
      headBlock: headBlockNumber,
      syncedAt: data?.last_synced_at,
      durationMs: Date.now() - startTime,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[sync/head] Error:", message);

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
