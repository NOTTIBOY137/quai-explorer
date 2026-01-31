import { supabase } from "@/lib/db";
import { getBalance } from "@/lib/quaiscan";
import type { AddressTx } from "@/lib/db";
import { SyncButton } from "@/components/SyncButton";
import { ActivityChart } from "@/components/ActivityChart";
import { AnomalyAlerts } from "@/components/AnomalyAlerts";
import { computeAnomalies } from "@/lib/anomalies";
import {
  CounterpartyPanel,
  type CounterpartyStat,
  type FlowTotals,
} from "@/components/CounterpartyPanel";
import {
  formatQuai,
  formatQuaiCompact,
  formatNumber,
  timeAgo,
  truncateAddress,
  safeBigInt,
  toDateKey,
} from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ address: string }>;
}

// ============ Data Types ============

interface WalletStats {
  txCount: number;
  inVolume: bigint;
  outVolume: bigint;
  netFlow: bigint;
  lastActive: string | null;
}

interface DailyActivity {
  date: string;
  count: number;
  inCount: number;
  outCount: number;
}

// ============ Data Fetching ============

async function getWalletData(address: string) {
  const addrLower = address.toLowerCase();

  // Fetch balance from Quaiscan (live) - handle errors gracefully
  let balance: string | null = null;
  let balanceError = false;
  try {
    balance = await getBalance(address);
  } catch (error) {
    console.error("Error fetching balance:", error);
    balanceError = true;
  }

  // Fetch transactions from Supabase
  const { data: txs, error } = await supabase
    .from("address_txs")
    .select("*")
    .or(`from_address.eq.${addrLower},to_address.eq.${addrLower}`)
    .order("timestamp", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching txs:", error);
  }

  const transactions: AddressTx[] = txs ?? [];

  // Compute stats
  const stats = computeStats(transactions, addrLower);

  // Compute daily activity for chart
  const dailyActivity = computeDailyActivity(transactions, addrLower);

  // Compute anomaly alerts
  const anomalies = computeAnomalies(transactions, address);

  // Fetch counterparty analytics via RPC
  const counterpartyData = await getCounterpartyData(addrLower);

  return {
    balance,
    balanceError,
    transactions,
    stats,
    dailyActivity,
    anomalies,
    counterpartyStats: counterpartyData.stats,
    flowTotals: counterpartyData.flowTotals,
  };
}

async function getCounterpartyData(address: string): Promise<{
  stats: CounterpartyStat[];
  flowTotals: FlowTotals | null;
}> {
  // Default 30 days; panel will fallback to ALL if no data
  const COUNTERPARTY_DAYS = 30;
  const COUNTERPARTY_LIMIT = 10;

  try {
    // Fetch counterparty stats via RPC (use type assertion for untyped rpc)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: statsData, error: statsError } = await (supabase as any).rpc(
      "get_counterparty_stats",
      {
        p_address: address,
        p_days: COUNTERPARTY_DAYS,
        p_limit: COUNTERPARTY_LIMIT,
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
        p_address: address,
        p_days: COUNTERPARTY_DAYS,
      }
    );

    if (flowError) {
      console.error("Error fetching flow totals:", flowError);
    }

    // Parse and return data
    const stats: CounterpartyStat[] = (statsData ?? []).map((row: Record<string, unknown>) => ({
      direction: row.direction as "inbound" | "outbound",
      counterparty: row.counterparty as string,
      tx_count: Number(row.tx_count ?? 0),
      total_value: String(row.total_value ?? "0"),
      first_tx: row.first_tx as string,
      last_tx: row.last_tx as string,
    }));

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

    return { stats, flowTotals };
  } catch (error) {
    console.error("Error in counterparty data fetch:", error);
    return { stats: [], flowTotals: null };
  }
}

function computeStats(txs: AddressTx[], addrLower: string): WalletStats {
  let inVolume = 0n;
  let outVolume = 0n;
  let lastActive: string | null = null;

  for (const tx of txs) {
    const value = safeBigInt(tx.value);
    const isIncoming = tx.to_address?.toLowerCase() === addrLower;
    const isOutgoing = tx.from_address?.toLowerCase() === addrLower;

    if (isIncoming) {
      inVolume += value;
    }
    if (isOutgoing) {
      outVolume += value;
    }

    // Track most recent tx
    if (!lastActive && tx.timestamp) {
      lastActive = tx.timestamp;
    }
  }

  return {
    txCount: txs.length,
    inVolume,
    outVolume,
    netFlow: inVolume - outVolume,
    lastActive,
  };
}

function computeDailyActivity(txs: AddressTx[], addrLower: string): DailyActivity[] {
  const buckets: Record<string, DailyActivity> = {};

  for (const tx of txs) {
    if (!tx.timestamp) continue;

    const dateKey = toDateKey(tx.timestamp);
    if (!buckets[dateKey]) {
      buckets[dateKey] = { date: dateKey, count: 0, inCount: 0, outCount: 0 };
    }

    buckets[dateKey].count++;

    const isIncoming = tx.to_address?.toLowerCase() === addrLower;
    const isOutgoing = tx.from_address?.toLowerCase() === addrLower;

    if (isIncoming) buckets[dateKey].inCount++;
    if (isOutgoing) buckets[dateKey].outCount++;
  }

  // Sort by date ascending
  return Object.values(buckets).sort((a, b) => a.date.localeCompare(b.date));
}

// ============ Component ============

export default async function WalletPage({ params }: Props) {
  const { address } = await params;
  const {
    balance,
    balanceError,
    transactions,
    stats,
    dailyActivity,
    anomalies,
    counterpartyStats,
    flowTotals,
  } = await getWalletData(address);

  const addrLower = address.toLowerCase();

  return (
    <main className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Wallet Analytics</h1>
          <p className="font-mono text-sm text-gray-600 mt-1">{address}</p>
        </div>
        <SyncButton
          endpoint={`/api/sync/address?address=${address}`}
          label="Sync Wallet"
        />
      </div>

      {/* Anomaly Alerts */}
      <AnomalyAlerts alerts={anomalies} />

      {/* Balance Card */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <div className="text-sm text-gray-500 mb-1">Balance</div>
        {balanceError || balance === null ? (
          <div className="text-xl text-gray-400">Balance not indexed yet</div>
        ) : (
          <div className="text-3xl font-semibold">
            {formatQuai(balance)}{" "}
            <span className="text-lg text-gray-500">QUAI</span>
          </div>
        )}
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <KpiCard label="Tx Count (last 50)" value={formatNumber(stats.txCount)} />
        <KpiCard
          label="In Volume"
          value={formatQuaiCompact(stats.inVolume.toString()) + " QUAI"}
          className="text-green-600"
        />
        <KpiCard
          label="Out Volume"
          value={formatQuaiCompact(stats.outVolume.toString()) + " QUAI"}
          className="text-red-600"
        />
        <KpiCard
          label="Net Flow"
          value={
            (stats.netFlow >= 0n ? "+" : "") +
            formatQuaiCompact(stats.netFlow.toString()) +
            " QUAI"
          }
          className={stats.netFlow >= 0n ? "text-green-600" : "text-red-600"}
        />
        <KpiCard
          label="Last Active"
          value={stats.lastActive ? timeAgo(stats.lastActive) : "Never"}
        />
      </div>

      {/* Activity Chart */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <h2 className="font-semibold mb-4">Daily Activity</h2>
        <ActivityChart data={dailyActivity} />
      </div>

      {/* Counterparty Analysis */}
      <div className="mb-6">
        <CounterpartyPanel
          address={address}
          initialStats={counterpartyStats}
          initialFlowTotals={flowTotals}
          initialDays={30}
          anomalies={anomalies}
        />
      </div>

      {/* Transactions Table */}
      <h2 className="text-lg font-semibold mb-4">
        Transactions ({transactions.length})
      </h2>

      {transactions.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          <p className="mb-4">No transactions synced yet.</p>
          <p className="text-sm">
            Click &quot;Sync Wallet&quot; to fetch transactions from Quaiscan.
          </p>
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-medium">Hash</th>
                <th className="text-left p-4 font-medium">Age</th>
                <th className="text-left p-4 font-medium">From</th>
                <th className="text-left p-4 font-medium">To</th>
                <th className="text-center p-4 font-medium">Direction</th>
                <th className="text-right p-4 font-medium">Value</th>
                <th className="text-right p-4 font-medium">Block</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {transactions.map((tx) => {
                const isIncoming = tx.to_address?.toLowerCase() === addrLower;
                const isOutgoing = tx.from_address?.toLowerCase() === addrLower;

                // Determine direction badge
                let direction: "IN" | "OUT" | "SELF" = "OUT";
                if (isIncoming && isOutgoing) {
                  direction = "SELF";
                } else if (isIncoming) {
                  direction = "IN";
                }

                return (
                  <tr key={tx.hash} className="hover:bg-gray-50">
                    <td className="p-4">
                      <Link
                        href={`/dashboard/tx/${tx.hash}`}
                        className="text-blue-600 hover:underline font-mono text-xs"
                      >
                        {truncateAddress(tx.hash, 8)}
                      </Link>
                    </td>
                    <td className="p-4 text-gray-600 whitespace-nowrap">
                      {timeAgo(tx.timestamp)}
                    </td>
                    <td className="p-4">
                      <Link
                        href={`/dashboard/wallet/${tx.from_address}`}
                        className={`font-mono text-xs hover:underline ${
                          isOutgoing ? "text-red-600 font-semibold" : "text-gray-600"
                        }`}
                      >
                        {truncateAddress(tx.from_address)}
                      </Link>
                    </td>
                    <td className="p-4">
                      {tx.to_address ? (
                        <Link
                          href={`/dashboard/wallet/${tx.to_address}`}
                          className={`font-mono text-xs hover:underline ${
                            isIncoming ? "text-green-600 font-semibold" : "text-gray-600"
                          }`}
                        >
                          {truncateAddress(tx.to_address)}
                        </Link>
                      ) : (
                        <span className="text-gray-400 text-xs">Contract Create</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <DirectionBadge direction={direction} />
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <span
                        className={
                          direction === "IN"
                            ? "text-green-600"
                            : direction === "OUT"
                            ? "text-red-600"
                            : "text-gray-600"
                        }
                      >
                        {direction === "IN" ? "+" : direction === "OUT" ? "-" : ""}
                        {formatQuai(tx.value)} QUAI
                      </span>
                    </td>
                    <td className="p-4 text-right text-gray-600">
                      {tx.block_number ? formatNumber(tx.block_number) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

// ============ Sub-components ============

function KpiCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className={`text-lg font-semibold ${className}`}>{value}</div>
    </div>
  );
}

function DirectionBadge({ direction }: { direction: "IN" | "OUT" | "SELF" }) {
  const styles = {
    IN: "bg-green-100 text-green-700",
    OUT: "bg-red-100 text-red-700",
    SELF: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${styles[direction]}`}
    >
      {direction}
    </span>
  );
}
