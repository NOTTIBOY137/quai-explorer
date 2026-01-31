/**
 * GET /api/counterparty — fetches counterparty analytics for a wallet
 * Query params:
 *   - address: wallet address (required)
 *   - days: time window (0 = all time, 7, 30, etc.)
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const address = searchParams.get("address");
  const daysParam = searchParams.get("days");
  const days = daysParam ? parseInt(daysParam, 10) : 30;

  if (!address) {
    return NextResponse.json(
      { ok: false, error: "Missing address parameter" },
      { status: 400 }
    );
  }

  try {
    const addrLower = address.toLowerCase();

    // Fetch counterparty stats via RPC (use type assertion for untyped rpc)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: statsData, error: statsError } = await (supabase as any).rpc(
      "get_counterparty_stats",
      {
        p_address: addrLower,
        p_days: days,
        p_limit: 10,
      }
    );

    if (statsError) {
      console.error("Error fetching counterparty stats:", statsError);
    }

    // Fetch flow totals via RPC
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: flowData, error: flowError } = await (supabase as any).rpc(
      "get_flow_totals",
      {
        p_address: addrLower,
        p_days: days,
      }
    );

    if (flowError) {
      console.error("Error fetching flow totals:", flowError);
    }

    // Parse stats
    const stats = (statsData ?? []).map((row: Record<string, unknown>) => ({
      direction: row.direction as "inbound" | "outbound",
      counterparty: row.counterparty as string,
      tx_count: Number(row.tx_count ?? 0),
      total_value: String(row.total_value ?? "0"),
      first_tx: row.first_tx as string,
      last_tx: row.last_tx as string,
    }));

    // Parse flow totals
    const flowTotals = flowData?.[0]
      ? {
          total_inbound_count: Number(flowData[0].total_inbound_count ?? 0),
          total_outbound_count: Number(flowData[0].total_outbound_count ?? 0),
          total_inbound_value: String(flowData[0].total_inbound_value ?? "0"),
          total_outbound_value: String(flowData[0].total_outbound_value ?? "0"),
          unique_senders: Number(flowData[0].unique_senders ?? 0),
          unique_receivers: Number(flowData[0].unique_receivers ?? 0),
        }
      : null;

    return NextResponse.json({
      ok: true,
      address: addrLower,
      days,
      stats,
      flowTotals,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in counterparty fetch:", error);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
