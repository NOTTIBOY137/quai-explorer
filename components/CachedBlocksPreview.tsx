import { supabase } from "@/lib/db";
import { formatNumber, timeAgo, truncateAddress } from "@/lib/utils";
import Link from "next/link";

interface CachedBlock {
  hash: string;
  number: number;
  timestamp: string;
  miner_address: string | null;
}

async function getCachedBlocks(limit: number = 5): Promise<CachedBlock[]> {
  const { data, error } = await supabase
    .from("blocks")
    .select("hash, number, timestamp, miner_address")
    .order("number", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching cached blocks:", error);
    return [];
  }

  return data ?? [];
}

export async function CachedBlocksPreview() {
  const blocks = await getCachedBlocks(5);

  if (blocks.length === 0) {
    return (
      <div className="bg-white border rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-500 mb-3">
          Latest Blocks (cached)
        </h3>
        <p className="text-sm text-gray-400">No blocks indexed yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-500">
          Latest Blocks (cached)
        </h3>
        <Link
          href="/dashboard/blocks"
          className="text-xs text-blue-600 hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="space-y-2">
        {blocks.map((block) => (
          <div
            key={block.hash}
            className="flex items-center justify-between text-sm py-1 border-b last:border-0"
          >
            <Link
              href={`/dashboard/block/${block.number}`}
              className="text-blue-600 hover:underline font-medium"
            >
              #{formatNumber(block.number)}
            </Link>
            <span className="text-gray-400 text-xs">
              {timeAgo(block.timestamp)}
            </span>
            {block.miner_address && (
              <Link
                href={`/dashboard/wallet/${block.miner_address}`}
                className="text-gray-500 hover:text-gray-700 font-mono text-xs"
              >
                {truncateAddress(block.miner_address, 4)}
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
