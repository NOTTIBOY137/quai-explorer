/**
 * GET /api/compare — Compare two wallets side-by-side
 * Query params:
 *   - a: wallet address A (required)
 *   - b: wallet address B (required)
 *   - days: time window (0 = all time, 7, 30, etc.) default 30
 *   - limit: top counterparties to return (default 5)
 */

import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/db";

export const dynamic = "force-dynamic";

// ============ Types ============

interface CounterpartyStat {
  direction: "inbound" | "outbound";
  counterparty: string;
  tx_count: number;
  total_value: string;
  first_tx: string;
  last_tx: string;
}

interface FlowTotals {
  total_inbound_count: number;
  total_outbound_count: number;
  total_inbound_value: string;
  total_outbound_value: string;
  unique_senders: number;
  unique_receivers: number;
}

interface CompareExtras {
  a_unique_senders: number;
  a_unique_receivers: number;
  b_unique_senders: number;
  b_unique_receivers: number;
  shared_counterparties: number;
}

interface WalletSummary {
  address: string;
  flowTotals: FlowTotals | null;
  topOutbound: CounterpartyStat[];
  topInbound: CounterpartyStat[];
  concentrationPercent: number;
  concentrationRisk: "distributed" | "moderate" | "high" | "extreme";
  churnRatio: number;
  churnLabel: "low" | "medium" | "high";
  hasData: boolean;
}

// ============ Helpers ============

function getConcentrationRisk(percent: number): "distributed" | "moderate" | "high" | "extreme" {
  if (percent > 80) return "extreme";
  if (percent > 50) return "high";
  if (percent >= 25) return "moderate";
  return "distributed";
}

function getChurnLabel(ratio: number): "low" | "medium" | "high" {
  if (ratio >= 0.7) return "high";
  if (ratio >= 0.3) return "medium";
  return "low";
}

async function fetchWalletData(
  address: string,
  days: number,
  limit: number
): Promise<WalletSummary> {
  const addrLower = address.toLowerCase();

  // Fetch flow totals (use type assertion for untyped rpc)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: flowData, error: flowError } = await (supabase as any).rpc("get_flow_totals", {
    p_address: addrLower,
    p_days: days,
  });

  if (flowError) {
    console.error(`Error fetching flow totals for ${address}:`, flowError);
  }

  // Fetch counterparty stats
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: statsData, error: statsError } = await (supabase as any).rpc("get_counterparty_stats", {
    p_address: addrLower,
    p_days: days,
    p_limit: limit,
  });

  if (statsError) {
    console.error(`Error fetching counterparty stats for ${address}:`, statsError);
  }

  // Parse flow totals
  const flowTotals: FlowTotals | null = flowData?.[0]
    ? {
        total_inbound_count: Number(flowData[0].total_inbound_count ?? 0),
        total_outbound_count: Number(flowData[0].total_outbound_count ?? 0),
        total_inbound_value: String(flowData[0].total_inbound_value ?? "0"),
        total_outbound_value: String(flowData[0].total_outbound_value ?? "0"),
        unique_senders: Number(flowData[0].unique_senders ?? 0),
        unique_receivers: Number(flowData[0].unique_receivers ?? 0),
      }
    : null;

  // Parse stats
  const stats: CounterpartyStat[] = (statsData ?? []).map((row: Record<string, unknown>) => ({
    direction: row.direction as "inbound" | "outbound",
    counterparty: row.counterparty as string,
    tx_count: Number(row.tx_count ?? 0),
    total_value: String(row.total_value ?? "0"),
    first_tx: row.first_tx as string,
    last_tx: row.last_tx as string,
  }));

  const topOutbound = stats.filter((s) => s.direction === "outbound");
  const topInbound = stats.filter((s) => s.direction === "inbound");

  // Calculate concentration (top outbound / total outbound)
  const topOutboundCount = topOutbound.length > 0 ? topOutbound[0].tx_count : 0;
  const totalOutbound = flowTotals?.total_outbound_count ?? 0;
  const concentrationPercent = totalOutbound > 0 
    ? Math.round((topOutboundCount / totalOutbound) * 100) 
    : 0;

  // Calculate churn (unique counterparties / total tx count)
  const uniqueCounterparties = (flowTotals?.unique_senders ?? 0) + (flowTotals?.unique_receivers ?? 0);
  const totalTxCount = (flowTotals?.total_inbound_count ?? 0) + (flowTotals?.total_outbound_count ?? 0);
  const churnRatio = totalTxCount > 0 ? uniqueCounterparties / totalTxCount : 0;

  const hasData = flowTotals !== null && 
    (flowTotals.total_inbound_count > 0 || flowTotals.total_outbound_count > 0);

  return {
    address: addrLower,
    flowTotals,
    topOutbound,
    topInbound,
    concentrationPercent,
    concentrationRisk: getConcentrationRisk(concentrationPercent),
    churnRatio: Math.round(churnRatio * 100) / 100,
    churnLabel: getChurnLabel(churnRatio),
    hasData,
  };
}

// ============ Route Handler ============

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const addressA = searchParams.get("a");
  const addressB = searchParams.get("b");
  const daysParam = searchParams.get("days");
  const limitParam = searchParams.get("limit");

  const days = daysParam ? parseInt(daysParam, 10) : 30;
  const limit = limitParam ? Math.min(parseInt(limitParam, 10), 10) : 5;

  // Validate required params
  if (!addressA || !addressB) {
    return NextResponse.json(
      { ok: false, error: "Missing required parameters: a and b (wallet addresses)" },
      { status: 400 }
    );
  }

  try {
    // Fetch data for both wallets in parallel
    const [walletA, walletB] = await Promise.all([
      fetchWalletData(addressA, days, limit),
      fetchWalletData(addressB, days, limit),
    ]);

    // Fetch compare extras (shared counterparties)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: extrasData, error: extrasError } = await (supabase as any).rpc("get_compare_extras", {
      p_address_a: addressA.toLowerCase(),
      p_address_b: addressB.toLowerCase(),
      p_days: days,
    });

    if (extrasError) {
      console.error("Error fetching compare extras:", extrasError);
    }

    const extras: CompareExtras = extrasData?.[0]
      ? {
          a_unique_senders: Number(extrasData[0].a_unique_senders ?? 0),
          a_unique_receivers: Number(extrasData[0].a_unique_receivers ?? 0),
          b_unique_senders: Number(extrasData[0].b_unique_senders ?? 0),
          b_unique_receivers: Number(extrasData[0].b_unique_receivers ?? 0),
          shared_counterparties: Number(extrasData[0].shared_counterparties ?? 0),
        }
      : {
          a_unique_senders: 0,
          a_unique_receivers: 0,
          b_unique_senders: 0,
          b_unique_receivers: 0,
          shared_counterparties: 0,
        };

    // Calculate overlap score: shared / union
    // Union = A counterparties + B counterparties - shared
    const aCounterparties = extras.a_unique_senders + extras.a_unique_receivers;
    const bCounterparties = extras.b_unique_senders + extras.b_unique_receivers;
    const unionCount = aCounterparties + bCounterparties - extras.shared_counterparties;
    const overlapScore = unionCount > 0 
      ? Math.round((extras.shared_counterparties / unionCount) * 100) 
      : 0;

    // Generate verdict
    const verdict = generateVerdict(walletA, walletB, overlapScore);

    return NextResponse.json({
      ok: true,
      days,
      limit,
      walletA,
      walletB,
      overlap: {
        sharedCounterparties: extras.shared_counterparties,
        overlapScore,
        aCounterparties,
        bCounterparties,
      },
      verdict,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Error in compare fetch:", error);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}

function generateVerdict(a: WalletSummary, b: WalletSummary, overlapScore: number): string {
  const parts: string[] = [];

  // Data availability check
  if (!a.hasData && !b.hasData) {
    return "Both wallets have no transaction data in this time window.";
  }
  if (!a.hasData) {
    return `Wallet A has no data. Wallet B shows ${b.concentrationRisk} concentration and ${b.churnLabel} churn.`;
  }
  if (!b.hasData) {
    return `Wallet B has no data. Wallet A shows ${a.concentrationRisk} concentration and ${a.churnLabel} churn.`;
  }

  // Concentration comparison
  if (a.concentrationPercent > b.concentrationPercent + 20) {
    parts.push("A has significantly higher outbound concentration than B");
  } else if (b.concentrationPercent > a.concentrationPercent + 20) {
    parts.push("B has significantly higher outbound concentration than A");
  } else {
    parts.push("Both wallets have similar concentration levels");
  }

  // Churn comparison
  if (a.churnRatio > b.churnRatio + 0.2) {
    parts.push("A transacts with more unique counterparties");
  } else if (b.churnRatio > a.churnRatio + 0.2) {
    parts.push("B transacts with more unique counterparties");
  }

  // Overlap note
  if (overlapScore > 50) {
    parts.push(`high network overlap (${overlapScore}%)`);
  } else if (overlapScore > 20) {
    parts.push(`moderate network overlap (${overlapScore}%)`);
  } else if (overlapScore > 0) {
    parts.push(`low network overlap (${overlapScore}%)`);
  } else {
    parts.push("no shared counterparties");
  }

  return parts.join("; ") + ".";
}
