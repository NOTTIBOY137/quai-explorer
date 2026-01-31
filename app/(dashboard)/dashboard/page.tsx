import { supabase } from "@/lib/db";
import type { SyncState } from "@/lib/db";
import { SyncButton } from "@/components/SyncButton";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function getStats() {
  const [blocksResult, txsResult, syncResult] = await Promise.all([
    supabase.from("blocks").select("*", { count: "exact", head: true }),
    supabase.from("address_txs").select("*", { count: "exact", head: true }),
    supabase.from("sync_state").select("*").eq("id", "head").single(),
  ]);

  // Type assertion for sync_state data
  const syncData = syncResult.data as SyncState | null;

  return {
    blocksCount: blocksResult.count ?? 0,
    txsCount: txsResult.count ?? 0,
    headBlock: syncData?.last_block_number ?? null,
    lastSynced: syncData?.last_synced_at ?? null,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <SyncButton endpoint="/api/sync/head" label="Sync Head" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm text-gray-500 mb-1">Head Block</div>
          <div className="text-2xl font-semibold">
            {stats.headBlock ? formatNumber(stats.headBlock) : "—"}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm text-gray-500 mb-1">Synced Blocks</div>
          <div className="text-2xl font-semibold">
            {formatNumber(stats.blocksCount)}
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6">
          <div className="text-sm text-gray-500 mb-1">Synced Transactions</div>
          <div className="text-2xl font-semibold">
            {formatNumber(stats.txsCount)}
          </div>
        </div>
      </div>

      {/* Quick Links */}
      <div className="bg-white border rounded-lg p-6">
        <h2 className="font-semibold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/dashboard/blocks"
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
          >
            View Blocks
          </Link>
          <Link
            href={`/dashboard/wallet/${process.env.SYNC_TARGET_ADDRESS || "0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0"}`}
            className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
          >
            View Target Wallet
          </Link>
        </div>
      </div>

      {/* Last Synced */}
      {stats.lastSynced && (
        <p className="mt-4 text-sm text-gray-500">
          Last synced: {new Date(stats.lastSynced).toLocaleString()}
        </p>
      )}
    </main>
  );
}
