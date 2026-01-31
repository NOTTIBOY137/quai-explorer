"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface SyncButtonProps {
  endpoint: string;
  label?: string;
  onSuccess?: (data: SyncResult) => void;
  showCount?: boolean;
}

interface SyncResult {
  ok?: boolean;
  status?: string;
  durationMs?: number;
  elapsed_ms?: number;
  syncedCount?: number;
  inserted?: number;
  headBlock?: number;
  error?: string;
}

export function SyncButton({
  endpoint,
  label = "Sync Now",
  onSuccess,
  showCount = true,
}: SyncButtonProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const router = useRouter();

  async function handleSync() {
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch(endpoint);
      const data: SyncResult = await res.json();

      // Handle both old and new response formats
      const isOk = data.ok === true || data.status === "ok";
      const duration = data.durationMs ?? data.elapsed_ms ?? 0;
      const count = data.syncedCount ?? data.inserted ?? 0;

      if (isOk) {
        let msg = `Synced in ${duration}ms`;
        if (showCount && count > 0) {
          msg = `Synced ${count} in ${duration}ms`;
        }
        setResult(msg);
        onSuccess?.(data);
        // Auto-refresh page to show new data
        router.refresh();
      } else if (data.error === "sync_in_progress") {
        // Friendly message for lock contention
        setResult("Sync already running...");
      } else {
        setResult("Error: " + (data.error ?? "Unknown error"));
      }
    } catch (error) {
      setResult("Failed: " + (error instanceof Error ? error.message : "Unknown"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <button
        onClick={handleSync}
        disabled={loading}
        className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? "Syncing..." : label}
      </button>
      {result && (
        <span className="text-sm text-gray-600">{result}</span>
      )}
    </div>
  );
}
