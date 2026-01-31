/**
 * GET /api/tx/fetch?hash=0x... — fetches a transaction from Quaiscan and upserts to Supabase
 * Note: Quaiscan v1 API doesn't have a direct tx lookup by hash.
 * This endpoint is a placeholder that returns not found.
 * In a production app, you'd need an RPC endpoint or different API.
 */

import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const hash = searchParams.get("hash");

  if (!hash) {
    return NextResponse.json(
      { ok: false, error: "Missing transaction hash parameter" },
      { status: 400 }
    );
  }

  // Note: Quaiscan v1 API doesn't expose a direct "get tx by hash" endpoint
  // Transactions are fetched via address txlist
  // For now, return a helpful message
  
  return NextResponse.json(
    { 
      ok: false, 
      error: "Transaction lookup by hash requires syncing the associated wallet first. Use the wallet page to sync transactions." 
    },
    { status: 404 }
  );
}
