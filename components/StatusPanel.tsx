"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface StatusPanelProps {
  headBlock: number | null;
  blocksCount: number;
  txsCount: number;
}

interface SyncResult {
  ok?: boolean;
  status?: string;
  durationMs?: number;
  syncedCount?: number;
  headBlock?: number;
  error?: string;
}

export function StatusPanel({ headBlock, blocksCount, txsCount }: StatusPanelProps) {
  const router = useRouter();

  return (
    <div className="bg-white border rounded-lg p-6">
      <h2 className="font-semibold mb-4">Sync Controls</h2>
      <div className="space-y-4">
        <SyncRow
          label="Sync Head"
          description="Fetch current head block number from Quaiscan"
          endpoint="/api/sync/head"
          onSuccess={() => router.refresh()}
        />
        <SyncRow
          label="Sync Blocks"
          description="Fetch latest 50 blocks from Quaiscan"
          endpoint="/api/sync/blocks"
          onSuccess={() => router.refresh()}
        />
        <SyncRow
          label="Sync Wallet"
          description="Fetch transactions for reference wallet"
          endpoint={`/api/sync/address?address=${process.env.NEXT_PUBLIC_SYNC_TARGET_ADDRESS || "0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0"}`}
          onSuccess={() => router.refresh()}
        />
      </div>
    </div>
  );
}

function SyncRow({
  label,
  description,
  endpoint,
  onSuccess,
}: {
  label: string;
  description: string;
  endpoint: string;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  async function handleSync() {
    setLoading(true);
    setResult(null);
    setIsError(false);

    try {
      const res = await fetch(endpoint);
      const data: SyncResult = await res.json();

      const isOk = data.ok === true || data.status === "ok";
      const duration = data.durationMs ?? 0;
      const count = data.syncedCount ?? 0;
      const head = data.headBlock;

      if (isOk) {
        let msg = `Done in ${duration}ms`;
        if (count > 0) {
          msg = `Synced ${count} items in ${duration}ms`;
        } else if (head) {
          msg = `Head block: ${head.toLocaleString()} (${duration}ms)`;
        }
        setResult(msg);
        setIsError(false);
        onSuccess();
      } else {
        setResult(data.error ?? "Unknown error");
        setIsError(true);
      }
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Failed");
      setIsError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center justify-between py-3 border-b last:border-b-0">
      <div>
        <div className="font-medium">{label}</div>
        <div className="text-sm text-gray-500">{description}</div>
        {result && (
          <div
            className={`text-sm mt-1 ${
              isError ? "text-red-600" : "text-green-600"
            }`}
          >
            {result}
          </div>
        )}
      </div>
      <button
        onClick={handleSync}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
      >
        {loading ? "Running..." : "Run"}
      </button>
    </div>
  );
}
