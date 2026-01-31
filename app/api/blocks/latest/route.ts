/**
 * GET /api/blocks/latest — returns latest blocks from Supabase (no Quaiscan call)
 * Used for live polling mode - must be fast
 */

import { NextResponse } from "next/server";
import { supabase } from "@/lib/db";

export const dynamic = "force-dynamic";

interface BlockSelect {
  hash: string;
  number: number;
  timestamp: string;
  miner_address: string | null;
  gas_used: string | null;
  size: number | null;
}

export async function GET() {
  try {
    const { data: blocks, error } = await supabase
      .from("blocks")
      .select("hash, number, timestamp, miner_address, gas_used, size")
      .order("number", { ascending: false })
      .limit(20);

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    // Type assertion for blocks data
    const typedBlocks = blocks as BlockSelect[] | null;

    // Get the head block number for comparison
    const headBlock = typedBlocks?.[0]?.number ?? null;

    return NextResponse.json({
      ok: true,
      blocks: typedBlocks ?? [],
      headBlock,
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
