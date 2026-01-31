import { supabase } from "@/lib/db";
import { SyncButton } from "@/components/SyncButton";
import { LiveBlocksWidget } from "@/components/LiveBlocksWidget";

export const dynamic = "force-dynamic";

async function getBlocks() {
  const { data, error } = await supabase
    .from("blocks")
    .select("hash, number, timestamp, miner_address, gas_used, size")
    .order("number", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching blocks:", error);
    return [];
  }

  return data ?? [];
}

export default async function BlocksPage() {
  const blocks = await getBlocks();

  return (
    <main className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Blocks</h1>
        <SyncButton endpoint="/api/sync/blocks" label="Sync Blocks" showCount />
      </div>

      <LiveBlocksWidget initialBlocks={blocks} />
    </main>
  );
}
