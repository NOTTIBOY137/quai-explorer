/**
 * Simple sync lock using Supabase sync_state table.
 * Prevents overlapping sync operations.
 */

import { getServiceClient } from "@/lib/db";
import type { SyncState } from "@/lib/db";

const LOCK_TTL_MS = 30000; // 30 seconds

interface LockInfo {
  locked: boolean;
  lockedAt?: string;
  lockedBy?: string;
}

/**
 * Try to acquire a sync lock.
 * Returns true if lock acquired, false if already locked.
 */
export async function acquireSyncLock(
  lockKey: string,
  owner: string = "sync"
): Promise<boolean> {
  const db = getServiceClient();
  const lockId = `lock_${lockKey}`;
  const now = new Date();

  try {
    // Check if lock exists and is still valid (use type assertion)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: existing } = await (db as any)
      .from("sync_state")
      .select("*")
      .eq("id", lockId)
      .single();

    // Type assertion for sync state
    const typedExisting = existing as SyncState | null;

    if (typedExisting?.metadata) {
      const metadata = typedExisting.metadata as { lockedAt?: string };
      if (metadata.lockedAt) {
        const lockedAt = new Date(metadata.lockedAt);
        const elapsed = now.getTime() - lockedAt.getTime();

        // Lock still valid
        if (elapsed < LOCK_TTL_MS) {
          console.log(`[sync-lock] Lock ${lockKey} is held (${elapsed}ms old)`);
          return false;
        }
        // Lock expired, can be taken
        console.log(`[sync-lock] Lock ${lockKey} expired, acquiring...`);
      }
    }

    // Acquire or update lock
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (db as any).from("sync_state").upsert(
      {
        id: lockId,
        last_block_number: 0,
        last_synced_at: now.toISOString(),
        metadata: {
          lockedAt: now.toISOString(),
          lockedBy: owner,
        },
      },
      { onConflict: "id" }
    );

    if (error) {
      console.error(`[sync-lock] Failed to acquire lock ${lockKey}:`, error);
      return false;
    }

    console.log(`[sync-lock] Acquired lock ${lockKey}`);
    return true;
  } catch (error) {
    console.error(`[sync-lock] Error acquiring lock ${lockKey}:`, error);
    return false;
  }
}

/**
 * Release a sync lock.
 */
export async function releaseSyncLock(lockKey: string): Promise<void> {
  const db = getServiceClient();
  const lockId = `lock_${lockKey}`;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (db as any).from("sync_state").upsert(
      {
        id: lockId,
        last_block_number: 0,
        last_synced_at: new Date().toISOString(),
        metadata: {
          lockedAt: null,
          lockedBy: null,
        },
      },
      { onConflict: "id" }
    );
    console.log(`[sync-lock] Released lock ${lockKey}`);
  } catch (error) {
    console.error(`[sync-lock] Error releasing lock ${lockKey}:`, error);
  }
}

/**
 * Check if a sync lock is currently held.
 */
export async function isSyncLocked(lockKey: string): Promise<LockInfo> {
  const db = getServiceClient();
  const lockId = `lock_${lockKey}`;
  const now = new Date();

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data } = await (db as any)
      .from("sync_state")
      .select("*")
      .eq("id", lockId)
      .single();

    // Type assertion for sync state
    const typedData = data as SyncState | null;

    if (!typedData?.metadata) {
      return { locked: false };
    }

    const metadata = typedData.metadata as { lockedAt?: string; lockedBy?: string };
    if (!metadata.lockedAt) {
      return { locked: false };
    }

    const lockedAt = new Date(metadata.lockedAt);
    const elapsed = now.getTime() - lockedAt.getTime();

    if (elapsed >= LOCK_TTL_MS) {
      return { locked: false };
    }

    return {
      locked: true,
      lockedAt: metadata.lockedAt,
      lockedBy: metadata.lockedBy,
    };
  } catch {
    return { locked: false };
  }
}
