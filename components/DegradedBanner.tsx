"use client";

import { useState, useEffect } from "react";

interface DegradedBannerProps {
  headSyncedAt: string | null;
  className?: string;
}

const STALE_THRESHOLD_MS = 3 * 60 * 1000; // 3 minutes

export function DegradedBanner({ headSyncedAt, className = "" }: DegradedBannerProps) {
  const [isDegraded, setIsDegraded] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!headSyncedAt) {
      setIsDegraded(true);
      return;
    }

    const syncTime = new Date(headSyncedAt).getTime();
    const now = Date.now();
    const isStale = now - syncTime > STALE_THRESHOLD_MS;
    setIsDegraded(isStale);
  }, [headSyncedAt]);

  // Don't show if not degraded or dismissed
  if (!isDegraded || dismissed) {
    return null;
  }

  return (
    <div
      className={`bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg flex items-center justify-between ${className}`}
    >
      <div className="flex items-center gap-2">
        <svg
          className="w-5 h-5 text-yellow-500 flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <span className="text-sm font-medium">
          Degraded mode: showing cached data; live sync delayed
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-yellow-600 hover:text-yellow-800 p-1"
        title="Dismiss"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}

interface SyncStateSelect {
  last_synced_at: string | null;
}

/**
 * Server component version that fetches sync state.
 */
export async function getDegradedStatus(): Promise<{
  isDegraded: boolean;
  headSyncedAt: string | null;
}> {
  // This is called from server components
  // Import dynamically to avoid issues
  const { supabase } = await import("@/lib/db");

  try {
    const { data } = await supabase
      .from("sync_state")
      .select("last_synced_at")
      .eq("id", "head")
      .single();

    // Type assertion for sync state
    const typedData = data as SyncStateSelect | null;
    const headSyncedAt = typedData?.last_synced_at ?? null;

    if (!headSyncedAt) {
      return { isDegraded: true, headSyncedAt: null };
    }

    const syncTime = new Date(headSyncedAt).getTime();
    const now = Date.now();
    const isDegraded = now - syncTime > STALE_THRESHOLD_MS;

    return { isDegraded, headSyncedAt };
  } catch {
    return { isDegraded: true, headSyncedAt: null };
  }
}
