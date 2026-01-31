/**
 * GET /api/blocks/fetch?number=123 — fetches a single block from Quaiscan and upserts to Supabase
 */

import { NextRequest, NextResponse } from "next/server";
import { getBlocks } from "@/lib/quaiscan";
import type { QuaiscanBlock } from "@/lib/quaiscan";
import { getServiceClient } from "@/lib/db";
import type { Block } from "@/lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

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
    tx_count: 0,
    raw_data: block as unknown as Record<string, unknown>,
  };
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const numberStr = searchParams.get("number");

  if (!numberStr) {
    return NextResponse.json(
      { ok: false, error: "Missing block number parameter" },
      { status: 400 }
    );
  }

  const blockNumber = parseInt(numberStr, 10);
  if (isNaN(blockNumber)) {
    return NextResponse.json(
      { ok: false, error: "Invalid block number" },
      { status: 400 }
    );
  }

  try {
    // Fetch blocks from Quaiscan (fetches latest batch)
    const blocksResponse = await getBlocks();
    
    // Find the specific block
    const block = blocksResponse.items.find(
      (b) => b.wo_header.number === blockNumber
    );

    if (!block) {
      return NextResponse.json(
        { ok: false, error: "Block not found in Quaiscan. It may be too old or not yet indexed." },
        { status: 404 }
      );
    }

    // Upsert to Supabase (use type assertion for untyped client)
    const db = getServiceClient();
    const dbBlock = toDbBlock(block);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (db as any)
      .from("blocks")
      .upsert(dbBlock, { onConflict: "hash" });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      block: {
        number: block.wo_header.number,
        hash: block.hash,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
