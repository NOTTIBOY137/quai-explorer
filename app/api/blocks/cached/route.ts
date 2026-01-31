/**
 * GET /api/blocks/cached — returns cached blocks from Supabase (instant, no external calls)
 * Query params:
 *   - limit: number of blocks (default: 10, max: 50)
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/db";

export const dynamic = "force-dynamic";

interface SyncStateSelect {
  last_synced_at: string | null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limitParam = searchParams.get("limit");
  const limit = Math.min(limitParam ? parseInt(limitParam, 10) : 10, 50);

  try {
    const { data: blocks, error } = await supabase
      .from("blocks")
      .select("hash, number, timestamp, miner_address, gas_used, size")
      .order("number", { ascending: false })
      .limit(limit);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    // Get sync state for freshness info
    const { data: syncState } = await supabase
      .from("sync_state")
      .select("last_synced_at")
      .eq("id", "blocks")
      .single();

    // Type assertion for sync state
    const typedSyncState = syncState as SyncStateSelect | null;

    return NextResponse.json({
      ok: true,
      blocks: blocks ?? [],
      count: blocks?.length ?? 0,
      lastSyncedAt: typedSyncState?.last_synced_at ?? null,
      fetchedAt: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
