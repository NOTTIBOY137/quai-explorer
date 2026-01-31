"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { truncateAddress, formatQuaiCompact } from "@/lib/utils";

// ============ Types ============

export interface CounterpartyStat {
  direction: "inbound" | "outbound";
  counterparty: string;
  tx_count: number;
  total_value: string;
  first_tx: string;
  last_tx: string;
}

export interface FlowTotals {
  total_inbound_count: number;
  total_outbound_count: number;
  total_inbound_value: string;
  total_outbound_value: string;
  unique_senders: number;
  unique_receivers: number;
}

interface CounterpartyPanelProps {
  address: string;
  initialStats?: CounterpartyStat[];
  initialFlowTotals?: FlowTotals | null;
  initialDays?: number;
  anomalies?: Array<{ id: string; type: string; title: string; message: string }>;
}

type TimeWindow = 7 | 30 | 0; // 0 = ALL

// ============ Concentration Risk Helpers ============

interface ConcentrationRisk {
  level: "distributed" | "moderate" | "high" | "extreme";
  percent: number;
  color: string;
  interpretation: string;
}

function getConcentrationRisk(topCount: number, totalCount: number): ConcentrationRisk {
  if (totalCount === 0) {
    return {
      level: "distributed",
      percent: 0,
      color: "text-green-600 bg-green-50",
      interpretation: "No outbound activity to analyze.",
    };
  }

  const pct = Math.round((topCount / totalCount) * 100);

  if (pct > 80) {
    return {
      level: "extreme",
      percent: pct,
      color: "text-red-700 bg-red-50 border-red-200",
      interpretation: `Extreme concentration risk: ${pct}% of outbound transactions go to a single address. This wallet may be a funding source or have a single primary recipient.`,
    };
  }
  if (pct > 50) {
    return {
      level: "high",
      percent: pct,
      color: "text-orange-700 bg-orange-50 border-orange-200",
      interpretation: `High concentration: ${pct}% of outbound volume is directed to one counterparty. Consider monitoring for unusual patterns.`,
    };
  }
  if (pct >= 25) {
    return {
      level: "moderate",
      percent: pct,
      color: "text-yellow-700 bg-yellow-50 border-yellow-200",
      interpretation: `Moderate concentration: ${pct}% to top receiver. This is within normal range but worth noting.`,
    };
  }
  return {
    level: "distributed",
    percent: pct,
    color: "text-green-700 bg-green-50 border-green-200",
    interpretation: `Well distributed: No single counterparty exceeds 25% of transactions. This indicates diverse transaction patterns.`,
  };
}

// ============ Churn Metric ============

interface ChurnMetric {
  level: "low" | "medium" | "high";
  ratio: number;
  color: string;
  description: string;
}

function getChurnMetric(uniqueCounterparties: number, txCount: number): ChurnMetric {
  if (txCount === 0) {
    return {
      level: "low",
      ratio: 0,
      color: "text-gray-500",
      description: "No transactions",
    };
  }

  const ratio = uniqueCounterparties / txCount;

  if (ratio >= 0.7) {
    return {
      level: "high",
      ratio,
      color: "text-purple-600",
      description: "High churn — mostly unique counterparties",
    };
  }
  if (ratio >= 0.3) {
    return {
      level: "medium",
      ratio,
      color: "text-blue-600",
      description: "Medium churn — mix of repeat and new",
    };
  }
  return {
    level: "low",
    ratio,
    color: "text-green-600",
    description: "Low churn — repeat counterparties dominate",
  };
}

// ============ Main Component ============

export function CounterpartyPanel({
  address,
  initialStats = [],
  initialFlowTotals = null,
  initialDays = 30,
  anomalies = [],
}: CounterpartyPanelProps) {
  const [selectedWindow, setSelectedWindow] = useState<TimeWindow>(initialDays as TimeWindow);
  const [stats, setStats] = useState<CounterpartyStat[]>(initialStats);
  const [flowTotals, setFlowTotals] = useState<FlowTotals | null>(initialFlowTotals);
  const [loading, setLoading] = useState(false);
  const [effectiveDays, setEffectiveDays] = useState<TimeWindow>(initialDays as TimeWindow);
  const [fallbackUsed, setFallbackUsed] = useState(false);

  // Fetch data for a given time window
  const fetchData = useCallback(async (days: TimeWindow, useFallback = true) => {
    setLoading(true);
    // Only reset fallbackUsed if this is NOT a fallback fetch
    if (useFallback) {
      setFallbackUsed(false);
    }

    try {
      const res = await fetch(`/api/counterparty?address=${address}&days=${days}`);
      const data = await res.json();

      if (!data.ok) {
        console.error("Counterparty fetch error:", data.error);
        return;
      }

      const hasData =
        data.flowTotals &&
        (data.flowTotals.total_inbound_count > 0 || data.flowTotals.total_outbound_count > 0);

      // If no data in selected window and useFallback, try ALL
      if (!hasData && days !== 0 && useFallback) {
        setFallbackUsed(true);
        setEffectiveDays(0);
        await fetchData(0, false);
        return;
      }

      setStats(data.stats ?? []);
      setFlowTotals(data.flowTotals);
      setEffectiveDays(days);
    } catch (error) {
      console.error("Counterparty fetch failed:", error);
    } finally {
      setLoading(false);
    }
  }, [address]);

  // Track if initial fetch has been done
  const [hasMounted, setHasMounted] = useState(false);

  // Fetch on initial mount if no initial data
  useEffect(() => {
    if (hasMounted) return; // Only run once on mount
    
    const hasInitialData = initialFlowTotals && 
      (initialFlowTotals.total_inbound_count > 0 || initialFlowTotals.total_outbound_count > 0);
    
    if (!hasInitialData) {
      fetchData(selectedWindow);
    }
    setHasMounted(true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch when user changes the window selector (not on mount)
  const [prevWindow, setPrevWindow] = useState<TimeWindow>(selectedWindow);
  useEffect(() => {
    if (!hasMounted) return; // Don't run on mount
    if (selectedWindow === prevWindow) return; // No change
    
    setPrevWindow(selectedWindow);
    setFallbackUsed(false); // Reset fallback when user changes window
    fetchData(selectedWindow);
  }, [selectedWindow, hasMounted, prevWindow, fetchData]);

  // Split stats by direction
  const inbound = stats.filter((s) => s.direction === "inbound");
  const outbound = stats.filter((s) => s.direction === "outbound");

  // Calculate metrics
  const concentrationRisk = flowTotals && outbound.length > 0
    ? getConcentrationRisk(outbound[0].tx_count, flowTotals.total_outbound_count)
    : null;

  const totalUniqueCounterparties = flowTotals
    ? flowTotals.unique_senders + flowTotals.unique_receivers
    : 0;
  const totalTxCount = flowTotals
    ? flowTotals.total_inbound_count + flowTotals.total_outbound_count
    : 0;
  const churnMetric = getChurnMetric(totalUniqueCounterparties, totalTxCount);

  // Export handler
  function handleExport() {
    const report = {
      address,
      generatedAt: new Date().toISOString(),
      window: effectiveDays === 0 ? "all_time" : `${effectiveDays}_days`,
      windowFallback: fallbackUsed,
      totals: flowTotals,
      topInboundSenders: inbound.slice(0, 10),
      topOutboundReceivers: outbound.slice(0, 10),
      concentration: concentrationRisk
        ? {
            level: concentrationRisk.level,
            topOutboundPercent: concentrationRisk.percent,
            interpretation: concentrationRisk.interpretation,
          }
        : null,
      churn: {
        level: churnMetric.level,
        ratio: Math.round(churnMetric.ratio * 100) / 100,
        description: churnMetric.description,
      },
      anomalies: anomalies.map((a) => ({
        type: a.type,
        title: a.title,
        message: a.message,
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wallet-report-${address.slice(0, 10)}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // No data state
  const hasData = flowTotals && (flowTotals.total_inbound_count > 0 || flowTotals.total_outbound_count > 0);

  return (
    <div className="space-y-4">
      {/* Header with Window Selector */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-lg font-semibold">Counterparty Analysis</h2>
        <div className="flex items-center gap-2">
          {/* Time Window Selector */}
          <div className="flex rounded-lg border overflow-hidden text-sm">
            {([7, 30, 0] as TimeWindow[]).map((w) => (
              <button
                key={w}
                onClick={() => setSelectedWindow(w)}
                disabled={loading}
                className={`px-3 py-1.5 transition-colors ${
                  selectedWindow === w
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-600 hover:bg-gray-50"
                } ${loading ? "opacity-50" : ""}`}
              >
                {w === 0 ? "ALL" : `${w}D`}
              </button>
            ))}
          </div>

          {/* Export Button */}
          {hasData && (
            <button
              onClick={handleExport}
              className="px-3 py-1.5 text-sm border rounded-lg text-gray-600 hover:bg-gray-50 flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export JSON
            </button>
          )}
        </div>
      </div>

      {/* Fallback Badge */}
      {fallbackUsed && (
        <div className="flex items-center gap-2 px-3 py-2 rounded bg-blue-50 border border-blue-200 text-blue-700 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          No activity in last {selectedWindow} days — showing all-time data
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* No Data State */}
      {!loading && !hasData && (
        <div className="bg-white border rounded-lg p-6">
          <p className="text-sm text-gray-500">
            No transaction data available for counterparty analysis.
          </p>
        </div>
      )}

      {/* Data Display */}
      {!loading && hasData && flowTotals && (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <SummaryCard label="Unique Senders" value={flowTotals.unique_senders.toString()} color="green" />
            <SummaryCard label="Unique Receivers" value={flowTotals.unique_receivers.toString()} color="orange" />
            <SummaryCard label="Inbound Txs" value={flowTotals.total_inbound_count.toString()} color="green" />
            <SummaryCard label="Outbound Txs" value={flowTotals.total_outbound_count.toString()} color="orange" />
          </div>

          {/* Concentration Risk & Churn Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Concentration Risk Card */}
            {concentrationRisk && (
              <div className={`border rounded-lg p-4 ${concentrationRisk.color}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold">Concentration Risk</span>
                  <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${
                    concentrationRisk.level === "extreme" ? "bg-red-200 text-red-800" :
                    concentrationRisk.level === "high" ? "bg-orange-200 text-orange-800" :
                    concentrationRisk.level === "moderate" ? "bg-yellow-200 text-yellow-800" :
                    "bg-green-200 text-green-800"
                  }`}>
                    {concentrationRisk.level}
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{concentrationRisk.interpretation}</p>
              </div>
            )}

            {/* Churn Metric Card */}
            <div className="border rounded-lg p-4 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">Churn Rate</span>
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded bg-gray-200 ${churnMetric.color}`}>
                  {churnMetric.level}
                </span>
              </div>
              <p className="text-xs text-gray-600">{churnMetric.description}</p>
              <p className="text-xs text-gray-400 mt-1">
                Ratio: {Math.round(churnMetric.ratio * 100)}% unique per tx
              </p>
            </div>
          </div>

          {/* Counterparty Tables */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CounterpartyTable
              title="Top Inbound Senders"
              icon={<DownArrowIcon />}
              items={inbound}
              totalCount={flowTotals.total_inbound_count}
              emptyMessage="No inbound transactions"
            />
            <CounterpartyTable
              title="Top Outbound Receivers"
              icon={<UpArrowIcon />}
              items={outbound}
              totalCount={flowTotals.total_outbound_count}
              emptyMessage="No outbound transactions"
            />
          </div>
        </>
      )}
    </div>
  );
}

// ============ Sub-Components ============

function SummaryCard({ label, value, color }: { label: string; value: string; color: "green" | "orange" }) {
  const colorClasses = {
    green: "border-l-green-500",
    orange: "border-l-orange-500",
  };

  return (
    <div className={`bg-white border rounded-lg p-3 border-l-4 ${colorClasses[color]}`}>
      <div className="text-xs text-gray-500">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

function CounterpartyTable({
  title,
  icon,
  items,
  totalCount,
  emptyMessage,
}: {
  title: string;
  icon: React.ReactNode;
  items: CounterpartyStat[];
  totalCount: number;
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return (
      <div className="bg-white border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          {icon}
          <h3 className="font-semibold text-gray-700">{title}</h3>
        </div>
        <p className="text-sm text-gray-400">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <h3 className="font-semibold text-gray-700">{title}</h3>
        <span className="text-xs text-gray-400">({items.length} shown)</span>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => {
          const pct = totalCount > 0 ? Math.round((item.tx_count / totalCount) * 100) : 0;
          return (
            <div key={item.counterparty} className="flex items-center gap-3">
              <span className="w-6 text-center text-xs font-medium text-gray-400">#{idx + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <Link
                    href={`/dashboard/wallet/${item.counterparty}`}
                    className="text-sm font-mono text-blue-600 hover:underline truncate"
                  >
                    {truncateAddress(item.counterparty, 6)}
                  </Link>
                  <span className="text-xs text-gray-500">{item.tx_count} tx ({pct}%)</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${item.direction === "inbound" ? "bg-green-500" : "bg-orange-500"}`}
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-500 w-20 text-right">{formatQuaiCompact(item.total_value)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DownArrowIcon() {
  return (
    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
    </svg>
  );
}

function UpArrowIcon() {
  return (
    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  );
}
