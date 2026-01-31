"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

interface AutoSyncToggleProps {
  intervalMs?: number;
}

export function AutoSyncToggle({ intervalMs = 15000 }: AutoSyncToggleProps) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const syncingRef = useRef(false);

  const syncHead = useCallback(async () => {
    // Prevent overlapping syncs
    if (syncingRef.current) return;

    syncingRef.current = true;
    setSyncing(true);
    setLastResult(null);

    try {
      const res = await fetch("/api/sync/head", {
        signal: AbortSignal.timeout(30000),
      });
      const data = await res.json();

      if (data.ok) {
        setLastSync(new Date());
        setLastResult(
          `Block ${data.headBlock?.toLocaleString() ?? "N/A"}`
        );
        router.refresh();
      } else {
        setLastResult(`Error: ${data.error || "Unknown"}`);
      }
    } catch (error) {
      setLastResult(
        `Error: ${error instanceof Error ? error.message : "Failed"}`
      );
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
  }, [router]);

  useEffect(() => {
    if (!enabled) return;

    // Sync immediately when enabled
    syncHead();

    // Set up interval
    const interval = setInterval(syncHead, intervalMs);

    return () => clearInterval(interval);
  }, [enabled, intervalMs, syncHead]);

  return (
    <div className="bg-white border rounded-lg p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Auto-Sync</h2>
          <p className="text-sm text-gray-500">
            Sync head block every {intervalMs / 1000}s
          </p>
        </div>

        {/* Toggle Switch */}
        <button
          onClick={() => setEnabled(!enabled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
            enabled ? "bg-green-500" : "bg-gray-300"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              enabled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      {/* Status */}
      {enabled && (
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center gap-2">
            {syncing ? (
              <>
                <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                <span className="text-sm text-blue-600">Syncing...</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm text-green-600">Auto-sync active</span>
              </>
            )}
          </div>

          {lastSync && (
            <div className="text-xs text-gray-500 mt-2">
              Last sync: {lastSync.toLocaleTimeString()}
              {lastResult && (
                <span className="ml-2 text-gray-400">({lastResult})</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
