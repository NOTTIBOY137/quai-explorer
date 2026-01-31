"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { formatNumber, timeAgo, truncateAddress } from "@/lib/utils";

interface Block {
  hash: string;
  number: number;
  timestamp: string;
  miner_address: string | null;
  gas_used: string | null;
  size: number | null;
}

interface LiveBlocksWidgetProps {
  initialBlocks: Block[];
}

export function LiveBlocksWidget({ initialBlocks }: LiveBlocksWidgetProps) {
  const [blocks, setBlocks] = useState<Block[]>(initialBlocks);
  const [liveMode, setLiveMode] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [newBlockToast, setNewBlockToast] = useState<number | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const previousHeadRef = useRef<number | null>(initialBlocks[0]?.number ?? null);

  const fetchLatestBlocks = useCallback(async () => {
    if (isPolling) return;
    setIsPolling(true);

    try {
      const res = await fetch("/api/blocks/latest");
      const data = await res.json();

      if (data.ok && data.blocks) {
        const newBlocks = data.blocks as Block[];
        setBlocks(newBlocks);
        setLastUpdate(new Date());

        // Check for new head block
        const newHead = newBlocks[0]?.number;
        if (newHead && previousHeadRef.current && newHead > previousHeadRef.current) {
          setNewBlockToast(newHead);
          // Clear toast after 3 seconds
          setTimeout(() => setNewBlockToast(null), 3000);
        }
        previousHeadRef.current = newHead ?? null;
      }
    } catch (error) {
      console.error("Live poll failed:", error);
    } finally {
      setIsPolling(false);
    }
  }, [isPolling]);

  // Polling effect
  useEffect(() => {
    if (!liveMode) return;

    // Initial fetch
    fetchLatestBlocks();

    // Poll every 5 seconds
    const interval = setInterval(fetchLatestBlocks, 5000);

    return () => clearInterval(interval);
  }, [liveMode, fetchLatestBlocks]);

  // Update previousHeadRef when initialBlocks changes (after manual sync)
  useEffect(() => {
    if (initialBlocks[0]?.number) {
      previousHeadRef.current = initialBlocks[0].number;
      setBlocks(initialBlocks);
    }
  }, [initialBlocks]);

  return (
    <div>
      {/* Live Mode Toggle */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={liveMode}
              onChange={(e) => setLiveMode(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium">Live Mode</span>
          </label>
          {liveMode && (
            <span className="flex items-center gap-1.5 text-xs text-green-600">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
              </span>
              Live
              {lastUpdate && (
                <span className="text-gray-400 ml-1">
                  • Updated {timeAgo(lastUpdate)}
                </span>
              )}
            </span>
          )}
        </div>
        {isPolling && (
          <span className="text-xs text-gray-400">Refreshing...</span>
        )}
      </div>

      {/* New Block Toast */}
      {newBlockToast && (
        <div className="mb-4 px-4 py-2 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2">
          <span className="font-medium">New block:</span>
          <span className="font-mono">{formatNumber(newBlockToast)}</span>
        </div>
      )}

      {/* Blocks Table */}
      {blocks.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          <p className="mb-4">No blocks indexed yet.</p>
          <p className="text-sm">Click &quot;Sync Blocks&quot; to fetch latest blocks from Quaiscan.</p>
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-medium">Block</th>
                <th className="text-left p-4 font-medium">Age</th>
                <th className="text-left p-4 font-medium">Miner</th>
                <th className="text-right p-4 font-medium">Gas Used</th>
                <th className="text-right p-4 font-medium">Size</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {blocks.map((block) => (
                <tr key={block.hash} className="hover:bg-gray-50">
                  <td className="p-4">
                    <Link
                      href={`/dashboard/block/${block.number}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      {formatNumber(block.number)}
                    </Link>
                  </td>
                  <td className="p-4 text-gray-600">
                    {timeAgo(block.timestamp)}
                  </td>
                  <td className="p-4">
                    {block.miner_address ? (
                      <Link
                        href={`/dashboard/wallet/${block.miner_address}`}
                        className="text-blue-600 hover:underline font-mono text-xs"
                      >
                        {truncateAddress(block.miner_address)}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="p-4 text-right text-gray-600">
                    {block.gas_used ? formatNumber(block.gas_used) : "—"}
                  </td>
                  <td className="p-4 text-right text-gray-600">
                    {block.size ? `${formatNumber(block.size)} B` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
