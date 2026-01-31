"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";

interface StepResult {
  name: string;
  status: "pending" | "running" | "success" | "error" | "background";
  message?: string;
  duration?: number;
}

const DEMO_WALLET = "0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0";
const FAST_BLOCK_LIMIT = 10;
const MAX_BLOCKS_STEP_MS = 8000; // Max 8 seconds for blocks step

export function DemoRunner() {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);
  const [steps, setSteps] = useState<StepResult[]>([]);
  const [totalDuration, setTotalDuration] = useState<number | null>(null);
  const [backgroundSyncing, setBackgroundSyncing] = useState(false);
  const blocksAbortRef = useRef<AbortController | null>(null);

  const updateStep = useCallback(
    (index: number, update: Partial<StepResult>) => {
      setSteps((prev) =>
        prev.map((step, i) => (i === index ? { ...step, ...update } : step))
      );
    },
    []
  );

  // Background sync for blocks (fire-and-forget)
  function continueBlocksSyncInBackground() {
    setBackgroundSyncing(true);

    fetch("/api/sync/blocks?limit=50", {
      signal: AbortSignal.timeout(120000),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("[Demo] Background blocks sync complete:", data);
        setBackgroundSyncing(false);
        router.refresh();
      })
      .catch((err) => {
        console.error("[Demo] Background blocks sync error:", err);
        setBackgroundSyncing(false);
      });
  }

  // Timeboxed blocks sync with Promise.race
  async function syncBlocksWithTimeout(): Promise<{
    completed: boolean;
    data?: { ok: boolean; syncedCount?: number; error?: string };
    duration: number;
  }> {
    const startTime = Date.now();
    const controller = new AbortController();
    blocksAbortRef.current = controller;

    // Create timeout promise
    const timeoutPromise = new Promise<"timeout">((resolve) => {
      setTimeout(() => resolve("timeout"), MAX_BLOCKS_STEP_MS);
    });

    // Create fetch promise
    const fetchPromise = fetch(`/api/sync/blocks?limit=${FAST_BLOCK_LIMIT}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        return { ok: res.ok, data };
      })
      .catch((err) => {
        // Don't throw on abort - just return error
        if (err.name === "AbortError") {
          return { ok: false, data: { ok: false, error: "Request aborted" } };
        }
        return { ok: false, data: { ok: false, error: err.message } };
      });

    // Race between fetch and timeout
    const result = await Promise.race([fetchPromise, timeoutPromise]);
    const duration = Date.now() - startTime;

    if (result === "timeout") {
      // Timeout - let request continue in background, don't abort
      console.log("[Demo] Blocks sync timed out, continuing in background...");
      return { completed: false, duration };
    }

    // Fetch completed within timeout
    return {
      completed: true,
      data: result.data,
      duration,
    };
  }

  async function runDemo() {
    setIsRunning(true);
    setTotalDuration(null);
    setBackgroundSyncing(false);
    const startTime = Date.now();

    // Initialize steps
    const initialSteps: StepResult[] = [
      { name: "Syncing head", status: "pending" },
      { name: "Syncing blocks", status: "pending" },
      { name: "Syncing wallet", status: "pending" },
    ];
    setSteps(initialSteps);

    let blocksTimedOut = false;

    try {
      // Step 1: Sync Head
      updateStep(0, { status: "running" });
      const headStart = Date.now();
      const headRes = await fetch("/api/sync/head", {
        signal: AbortSignal.timeout(15000),
      });
      const headData = await headRes.json();
      const headDuration = Date.now() - headStart;

      // Handle "sync in progress" gracefully
      if (headData.error === "sync_in_progress") {
        updateStep(0, {
          status: "success",
          message: "Sync already running, using cached data",
          duration: headDuration,
        });
      } else if (!headRes.ok || !headData.ok) {
        updateStep(0, {
          status: "error",
          message: headData.error || "Failed to sync head",
          duration: headDuration,
        });
        throw new Error("Head sync failed");
      } else {
        updateStep(0, {
          status: "success",
          message: `Head block: ${headData.headBlock?.toLocaleString() ?? "N/A"}`,
          duration: headDuration,
        });
      }

      // Step 2: Sync Blocks (TIMEBOXED - max 8s)
      updateStep(1, { status: "running" });
      const blocksResult = await syncBlocksWithTimeout();

      if (blocksResult.completed) {
        // Completed within timeout
        if (blocksResult.data?.error === "sync_in_progress") {
          updateStep(1, {
            status: "success",
            message: "Sync already running, blocks available",
            duration: blocksResult.duration,
          });
        } else if (!blocksResult.data?.ok) {
          // Non-fatal error - show warning but continue
          updateStep(1, {
            status: "success",
            message: "Using cached blocks; sync continues in background",
            duration: blocksResult.duration,
          });
          blocksTimedOut = true;
        } else {
          updateStep(1, {
            status: "success",
            message: `${blocksResult.data.syncedCount ?? 0} blocks synced`,
            duration: blocksResult.duration,
          });
        }
      } else {
        // Timed out - mark as background and continue
        blocksTimedOut = true;
        updateStep(1, {
          status: "background",
          message: "Continuing in background; dashboard already usable",
          duration: blocksResult.duration,
        });
      }

      // Step 3: Sync Wallet
      updateStep(2, { status: "running" });
      const walletStart = Date.now();
      const walletRes = await fetch(
        `/api/sync/address?address=${DEMO_WALLET}`,
        { signal: AbortSignal.timeout(30000) }
      );
      const walletData = await walletRes.json();
      const walletDuration = Date.now() - walletStart;

      if (walletData.error === "sync_in_progress") {
        updateStep(2, {
          status: "success",
          message: "Sync already running, using cached data",
          duration: walletDuration,
        });
      } else if (!walletRes.ok || !walletData.ok) {
        // Non-fatal - show warning but don't fail demo
        updateStep(2, {
          status: "success",
          message: "Using cached wallet data",
          duration: walletDuration,
        });
      } else {
        updateStep(2, {
          status: "success",
          message: `${walletData.syncedCount ?? 0} transactions synced`,
          duration: walletDuration,
        });
      }

      // All core steps done
      const demoDuration = Date.now() - startTime;
      setTotalDuration(demoDuration);

      // Kick off background sync if blocks timed out or for additional data
      if (blocksTimedOut) {
        continueBlocksSyncInBackground();
      }

      router.refresh();
    } catch (error) {
      console.error("Demo failed:", error);
      setTotalDuration(Date.now() - startTime);
    } finally {
      setIsRunning(false);
      blocksAbortRef.current = null;
    }
  }

  const allDone = steps.length > 0 && steps.every((s) => 
    s.status === "success" || s.status === "background"
  );
  const hasError = steps.some((s) => s.status === "error");

  return (
    <div className="bg-white border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold">Demo Mode</h2>
          <p className="text-sm text-gray-500">
            Fast one-click setup (~10s)
          </p>
        </div>
        <button
          onClick={runDemo}
          disabled={isRunning}
          className={`px-4 py-2 rounded font-medium transition-colors ${
            isRunning
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-purple-600 text-white hover:bg-purple-700"
          }`}
        >
          {isRunning ? "Running..." : "Run Demo"}
        </button>
      </div>

      {/* Progress Steps */}
      {steps.length > 0 && (
        <div className="space-y-3 mt-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`flex items-center gap-3 p-3 rounded ${
                step.status === "background" ? "bg-blue-50" : "bg-gray-50"
              }`}
            >
              {/* Status Icon */}
              <div className="flex-shrink-0">
                {step.status === "pending" && (
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                )}
                {step.status === "running" && (
                  <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                )}
                {step.status === "success" && (
                  <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                )}
                {step.status === "background" && (
                  <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full border border-white border-t-transparent animate-spin" />
                  </div>
                )}
                {step.status === "error" && (
                  <div className="w-5 h-5 rounded-full bg-red-500 flex items-center justify-center">
                    <svg
                      className="w-3 h-3 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* Step Info */}
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm">{step.name}</div>
                {step.message && (
                  <div
                    className={`text-xs mt-0.5 ${
                      step.status === "error"
                        ? "text-red-600"
                        : step.status === "background"
                        ? "text-blue-600"
                        : "text-gray-500"
                    }`}
                  >
                    {step.message}
                  </div>
                )}
              </div>

              {/* Duration */}
              {step.duration !== undefined && (
                <div className="text-xs text-gray-400">
                  {(step.duration / 1000).toFixed(1)}s
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Background Sync Indicator */}
      {backgroundSyncing && (
        <div className="mt-3 p-2 rounded bg-blue-50 text-blue-700 text-xs flex items-center gap-2">
          <div className="w-3 h-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
          Syncing additional blocks in background...
        </div>
      )}

      {/* Total Duration */}
      {totalDuration !== null && (
        <div
          className={`mt-4 p-3 rounded text-sm font-medium ${
            allDone && !hasError
              ? "bg-green-50 text-green-700"
              : hasError
              ? "bg-red-50 text-red-700"
              : "bg-gray-50 text-gray-700"
          }`}
        >
          {allDone && !hasError ? (
            <>
              ✅ Demo ready in {(totalDuration / 1000).toFixed(1)}s — Dashboard usable!
            </>
          ) : hasError ? (
            <>❌ Demo failed after {(totalDuration / 1000).toFixed(1)}s</>
          ) : (
            <>Completed in {(totalDuration / 1000).toFixed(1)}s</>
          )}
        </div>
      )}

      {/* Demo Links */}
      {allDone && !hasError && (
        <div className="mt-4 pt-4 border-t">
          <p className="text-sm text-gray-500 mb-2">Demo ready! Next steps:</p>
          <div className="flex flex-wrap gap-2">
            <a
              href="/dashboard/blocks"
              className="inline-block px-3 py-1.5 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm"
            >
              View Blocks →
            </a>
            <a
              href={`/dashboard/wallet/${DEMO_WALLET}`}
              className="inline-block px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
            >
              Wallet Analytics →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
