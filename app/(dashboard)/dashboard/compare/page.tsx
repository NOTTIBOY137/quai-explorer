"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { truncateAddress, formatQuaiCompact } from "@/lib/utils";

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

interface OverlapData {
  sharedCounterparties: number;
  overlapScore: number;
  aCounterparties: number;
  bCounterparties: number;
}

interface CompareResult {
  ok: boolean;
  days: number;
  walletA: WalletSummary;
  walletB: WalletSummary;
  overlap: OverlapData;
  verdict: string;
  error?: string;
}

type TimeWindow = 7 | 30 | 0;

// ============ Default Address ============

const DEFAULT_ADDRESS_A = "0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0";

// ============ Component ============

export default function ComparePage() {
  const [addressA, setAddressA] = useState(DEFAULT_ADDRESS_A);
  const [addressB, setAddressB] = useState("");
  const [selectedWindow, setSelectedWindow] = useState<TimeWindow>(30);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompareResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [effectiveDays, setEffectiveDays] = useState<TimeWindow | null>(null);
  const [fallbackUsed, setFallbackUsed] = useState(false);

  const fetchCompare = useCallback(async (days: TimeWindow, isFallback = false) => {
    if (!addressA.trim() || !addressB.trim()) {
      setError("Please enter both wallet addresses");
      return;
    }

    setLoading(true);
    setError(null);
    if (!isFallback) {
      setFallbackUsed(false);
    }

    try {
      const res = await fetch(
        `/api/compare?a=${encodeURIComponent(addressA)}&b=${encodeURIComponent(addressB)}&days=${days}&limit=5`
      );
      const data = await res.json();

      if (!data.ok) {
        setError(data.error || "Failed to compare wallets");
        setLoading(false);
        return;
      }

      // Check if both wallets have no data - try fallback to ALL
      if (!data.walletA.hasData && !data.walletB.hasData && days !== 0 && !isFallback) {
        setFallbackUsed(true);
        setEffectiveDays(0);
        await fetchCompare(0, true);
        return;
      }

      setResult(data);
      setEffectiveDays(days);
      if (isFallback) {
        setFallbackUsed(true);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Network error";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [addressA, addressB]);

  const handleCompare = () => {
    fetchCompare(selectedWindow);
  };

  return (
    <main className="p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Compare Wallets</h1>
        <p className="text-gray-500 text-sm mt-1">
          Side-by-side comparison of two wallet addresses
        </p>
      </div>

      {/* Input Section */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {/* Address A */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Wallet A
            </label>
            <input
              type="text"
              value={addressA}
              onChange={(e) => setAddressA(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Address B */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Wallet B
            </label>
            <input
              type="text"
              value={addressB}
              onChange={(e) => setAddressB(e.target.value)}
              placeholder="0x..."
              className="w-full px-3 py-2 border rounded-lg text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Time Window Selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Time window:</span>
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
          </div>

          {/* Compare Button */}
          <button
            onClick={handleCompare}
            disabled={loading || !addressA.trim() || !addressB.trim()}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${
              loading || !addressA.trim() || !addressB.trim()
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Comparing...
              </span>
            ) : (
              "Compare"
            )}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Fallback Badge */}
      {fallbackUsed && result && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-sm mb-6">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          No activity in last {selectedWindow} days — showing all-time data
        </div>
      )}

      {/* Empty State */}
      {!loading && !result && !error && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center">
          <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
          <p className="text-gray-500">
            Enter two wallet addresses and click Compare to see side-by-side analytics
          </p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Verdict Banner */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <div>
                <span className="text-sm font-semibold text-blue-800">Verdict: </span>
                <span className="text-sm text-blue-700">{result.verdict}</span>
              </div>
            </div>
          </div>

          {/* Side-by-side Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WalletCard wallet={result.walletA} label="Wallet A" color="blue" />
            <WalletCard wallet={result.walletB} label="Wallet B" color="purple" />
          </div>

          {/* Overlap Section */}
          <OverlapCard overlap={result.overlap} />

          {/* Top Outbound Tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <TopOutboundTable
              items={result.walletA.topOutbound}
              totalCount={result.walletA.flowTotals?.total_outbound_count ?? 0}
              label="Wallet A"
              color="blue"
            />
            <TopOutboundTable
              items={result.walletB.topOutbound}
              totalCount={result.walletB.flowTotals?.total_outbound_count ?? 0}
              label="Wallet B"
              color="purple"
            />
          </div>
        </div>
      )}
    </main>
  );
}

// ============ Sub-Components ============

function WalletCard({ wallet, label, color }: { wallet: WalletSummary; label: string; color: "blue" | "purple" }) {
  const borderColor = color === "blue" ? "border-t-blue-500" : "border-t-purple-500";
  const headerBg = color === "blue" ? "bg-blue-50" : "bg-purple-50";
  const headerText = color === "blue" ? "text-blue-700" : "text-purple-700";

  if (!wallet.hasData) {
    return (
      <div className={`bg-white border rounded-lg overflow-hidden border-t-4 ${borderColor}`}>
        <div className={`px-4 py-3 ${headerBg}`}>
          <span className={`text-sm font-semibold ${headerText}`}>{label}</span>
          <Link
            href={`/dashboard/wallet/${wallet.address}`}
            className="text-xs font-mono ml-2 hover:underline"
          >
            {truncateAddress(wallet.address, 6)}
          </Link>
        </div>
        <div className="p-6 text-center text-gray-400">
          No transaction data available
        </div>
      </div>
    );
  }

  const flow = wallet.flowTotals!;
  // Handle potential scientific notation by parsing as float first
  const inValue = BigInt(Math.floor(parseFloat(flow.total_inbound_value) || 0));
  const outValue = BigInt(Math.floor(parseFloat(flow.total_outbound_value) || 0));
  const netFlow = inValue - outValue;

  return (
    <div className={`bg-white border rounded-lg overflow-hidden border-t-4 ${borderColor}`}>
      <div className={`px-4 py-3 ${headerBg} flex items-center justify-between`}>
        <div>
          <span className={`text-sm font-semibold ${headerText}`}>{label}</span>
          <Link
            href={`/dashboard/wallet/${wallet.address}`}
            className="text-xs font-mono ml-2 hover:underline"
          >
            {truncateAddress(wallet.address, 6)}
          </Link>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Transaction Counts */}
        <div className="grid grid-cols-3 gap-2">
          <MetricBox label="Inbound" value={flow.total_inbound_count.toString()} color="green" />
          <MetricBox label="Outbound" value={flow.total_outbound_count.toString()} color="orange" />
          <MetricBox
            label="Net Flow"
            value={formatQuaiCompact(netFlow.toString())}
            color={netFlow >= 0n ? "green" : "red"}
          />
        </div>

        {/* Unique Counterparties */}
        <div className="grid grid-cols-2 gap-2">
          <MetricBox label="Unique Senders" value={flow.unique_senders.toString()} color="gray" />
          <MetricBox label="Unique Receivers" value={flow.unique_receivers.toString()} color="gray" />
        </div>

        {/* Risk Metrics */}
        <div className="grid grid-cols-2 gap-2">
          <RiskBox
            label="Concentration"
            value={`${wallet.concentrationPercent}%`}
            risk={wallet.concentrationRisk}
          />
          <RiskBox
            label="Churn"
            value={`${Math.round(wallet.churnRatio * 100)}%`}
            risk={wallet.churnLabel === "high" ? "high" : wallet.churnLabel === "medium" ? "moderate" : "low"}
          />
        </div>
      </div>
    </div>
  );
}

function MetricBox({ label, value, color }: { label: string; value: string; color: string }) {
  const colorMap: Record<string, string> = {
    green: "text-green-600",
    orange: "text-orange-600",
    red: "text-red-600",
    gray: "text-gray-700",
  };

  return (
    <div className="bg-gray-50 rounded-lg p-2 text-center">
      <div className="text-xs text-gray-500">{label}</div>
      <div className={`text-sm font-semibold ${colorMap[color] || "text-gray-700"}`}>{value}</div>
    </div>
  );
}

function RiskBox({ label, value, risk }: { label: string; value: string; risk: string }) {
  const riskColors: Record<string, string> = {
    distributed: "bg-green-100 text-green-700",
    low: "bg-green-100 text-green-700",
    moderate: "bg-yellow-100 text-yellow-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-orange-100 text-orange-700",
    extreme: "bg-red-100 text-red-700",
  };

  return (
    <div className={`rounded-lg p-2 text-center ${riskColors[risk] || "bg-gray-100 text-gray-700"}`}>
      <div className="text-xs opacity-75">{label}</div>
      <div className="text-sm font-semibold">{value}</div>
      <div className="text-xs font-medium uppercase">{risk}</div>
    </div>
  );
}

function OverlapCard({ overlap }: { overlap: OverlapData }) {
  const scoreColor =
    overlap.overlapScore > 50
      ? "text-red-600"
      : overlap.overlapScore > 20
      ? "text-yellow-600"
      : "text-green-600";

  return (
    <div className="bg-white border rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4">Network Overlap</h3>
      <div className="grid grid-cols-3 gap-6 text-center">
        <div>
          <div className="text-3xl font-bold text-gray-700">{overlap.aCounterparties}</div>
          <div className="text-sm text-gray-500">A Counterparties</div>
        </div>
        <div>
          <div className={`text-3xl font-bold ${scoreColor}`}>{overlap.sharedCounterparties}</div>
          <div className="text-sm text-gray-500">Shared</div>
          <div className={`text-sm font-semibold ${scoreColor}`}>
            {overlap.overlapScore}% overlap
          </div>
        </div>
        <div>
          <div className="text-3xl font-bold text-gray-700">{overlap.bCounterparties}</div>
          <div className="text-sm text-gray-500">B Counterparties</div>
        </div>
      </div>

      {/* Visual overlap indicator */}
      <div className="mt-4 h-4 bg-gray-100 rounded-full overflow-hidden flex">
        <div
          className="bg-blue-400 h-full"
          style={{ width: `${Math.max(50 - overlap.overlapScore / 2, 10)}%` }}
        />
        <div
          className="bg-purple-500 h-full"
          style={{ width: `${overlap.overlapScore}%` }}
        />
        <div
          className="bg-purple-400 h-full flex-1"
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>A only</span>
        <span>Shared</span>
        <span>B only</span>
      </div>
    </div>
  );
}

function TopOutboundTable({
  items,
  totalCount,
  label,
  color,
}: {
  items: CounterpartyStat[];
  totalCount: number;
  label: string;
  color: "blue" | "purple";
}) {
  const barColor = color === "blue" ? "bg-blue-500" : "bg-purple-500";
  const headerColor = color === "blue" ? "text-blue-700" : "text-purple-700";

  if (items.length === 0) {
    return (
      <div className="bg-white border rounded-lg p-4">
        <h3 className={`font-semibold mb-3 ${headerColor}`}>{label} — Top Outbound Receivers</h3>
        <p className="text-sm text-gray-400">No outbound transactions</p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4">
      <h3 className={`font-semibold mb-3 ${headerColor}`}>{label} — Top Outbound Receivers</h3>
      <div className="space-y-2">
        {items.slice(0, 5).map((item, idx) => {
          const pct = totalCount > 0 ? Math.round((item.tx_count / totalCount) * 100) : 0;
          return (
            <div key={item.counterparty} className="flex items-center gap-3">
              <span className="w-5 text-center text-xs font-medium text-gray-400">#{idx + 1}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <Link
                    href={`/dashboard/wallet/${item.counterparty}`}
                    className="text-xs font-mono text-blue-600 hover:underline truncate"
                  >
                    {truncateAddress(item.counterparty, 6)}
                  </Link>
                  <span className="text-xs text-gray-500">{item.tx_count} tx ({pct}%)</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${barColor}`}
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-500 w-16 text-right">
                {formatQuaiCompact(item.total_value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
