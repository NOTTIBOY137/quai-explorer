import { supabase } from "@/lib/db";
import type { SyncState } from "@/lib/db";
import { StatusPanel } from "@/components/StatusPanel";
import { DemoRunner } from "@/components/DemoRunner";
import { AutoSyncToggle } from "@/components/AutoSyncToggle";
import { CachedBlocksPreview } from "@/components/CachedBlocksPreview";
import { DegradedBanner } from "@/components/DegradedBanner";
import { formatNumber, timeAgo } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface SyncStateRow {
  id: string;
  last_block_number: number | null;
  last_synced_at: string | null;
  metadata: Record<string, unknown> | null;
}

async function getSystemStatus() {
  // Get sync states
  const { data: syncStates } = await supabase
    .from("sync_state")
    .select("*");

  // Type assertion for sync_state data
  const typedSyncStates = syncStates as SyncState[] | null;

  const headSync = typedSyncStates?.find((s) => s.id === "head");
  const blocksSync = typedSyncStates?.find((s) => s.id === "blocks");

  // Get counts
  const { count: blocksCount } = await supabase
    .from("blocks")
    .select("*", { count: "exact", head: true });

  const { count: txsCount } = await supabase
    .from("address_txs")
    .select("*", { count: "exact", head: true });

  // Determine health
  const lastSyncTime = headSync?.last_synced_at
    ? new Date(headSync.last_synced_at)
    : null;
  const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
  const isHealthy = lastSyncTime && lastSyncTime > twoMinutesAgo;

  return {
    headBlock: headSync?.last_block_number ?? null,
    headSyncedAt: headSync?.last_synced_at ?? null,
    blocksSyncedAt: blocksSync?.last_synced_at ?? null,
    blocksCount: blocksCount ?? 0,
    txsCount: txsCount ?? 0,
    isHealthy,
  };
}

export default async function StatusPage() {
  const status = await getSystemStatus();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-6">System Status</h1>

      {/* Degraded Mode Banner (3+ minutes stale) */}
      <DegradedBanner headSyncedAt={status.headSyncedAt} className="mb-4" />

      {/* Health Banner */}
      <div
        className={`mb-6 p-4 rounded-lg border ${
          status.isHealthy
            ? "bg-green-50 border-green-200"
            : "bg-yellow-50 border-yellow-200"
        }`}
      >
        <div className="flex items-center gap-2">
          <span
            className={`w-3 h-3 rounded-full ${
              status.isHealthy ? "bg-green-500" : "bg-yellow-500"
            }`}
          />
          <span
            className={`font-semibold ${
              status.isHealthy ? "text-green-700" : "text-yellow-700"
            }`}
          >
            Health: {status.isHealthy ? "OK" : "Degraded"}
          </span>
          {!status.isHealthy && (
            <span className="text-yellow-600 text-sm">
              — Last sync is older than 2 minutes
            </span>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Head Block"
          value={status.headBlock ? formatNumber(status.headBlock) : "—"}
        />
        <StatCard
          label="Last Head Sync"
          value={status.headSyncedAt ? timeAgo(status.headSyncedAt) : "Never"}
          subtext={
            status.headSyncedAt
              ? new Date(status.headSyncedAt).toLocaleString()
              : undefined
          }
        />
        <StatCard
          label="Blocks Indexed"
          value={formatNumber(status.blocksCount)}
        />
        <StatCard
          label="Transactions Indexed"
          value={formatNumber(status.txsCount)}
        />
      </div>

      {/* Demo Mode Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <DemoRunner />
        <div className="space-y-6">
          <AutoSyncToggle />
          <CachedBlocksPreview />
        </div>
      </div>

      {/* Sync Panel */}
      <StatusPanel
        headBlock={status.headBlock}
        blocksCount={status.blocksCount}
        txsCount={status.txsCount}
      />
    </main>
  );
}

function StatCard({
  label,
  value,
  subtext,
}: {
  label: string;
  value: string;
  subtext?: string;
}) {
  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
      {subtext && <div className="text-xs text-gray-400 mt-1">{subtext}</div>}
    </div>
  );
}
