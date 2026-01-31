"use client";

import { useState } from "react";
import Link from "next/link";

interface DemoStep {
  id: string;
  title: string;
  description: string;
  link?: string;
  linkText?: string;
}

const DEMO_STEPS: DemoStep[] = [
  {
    id: "status",
    title: "1. Open Status → Run Demo",
    description: "Click 'Run Demo' to populate the database with live blockchain data. Takes ~15 seconds.",
    link: "/dashboard/status",
    linkText: "Go to Status →",
  },
  {
    id: "blocks",
    title: "2. Open Blocks → Enable Live Mode",
    description: "Toggle 'Live Mode' to show real-time block updates every 5 seconds. Watch new blocks appear!",
    link: "/dashboard/blocks",
    linkText: "Go to Blocks →",
  },
  {
    id: "block-detail",
    title: "3. Click any Block → See Details",
    description: "Click a block number to view full details: timestamp, miner, gas used, size, and raw JSON.",
    link: "/dashboard/blocks",
    linkText: "Go to Blocks →",
  },
  {
    id: "miner",
    title: "4. Click Miner → Wallet Analytics",
    description: "From block details, click the miner address to see their wallet analytics and transaction history.",
  },
  {
    id: "alerts",
    title: "5. Show the Alerts Section",
    description: "Wallet pages display anomaly alerts: dormant wallet warnings, unusual activity spikes.",
    link: "/dashboard/wallet/0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0",
    linkText: "Demo Wallet →",
  },
];

export default function DemoScriptPage() {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  function toggleCheck(id: string) {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  const completedCount = checked.size;
  const totalCount = DEMO_STEPS.length;
  const allComplete = completedCount === totalCount;

  return (
    <main className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold mb-2">Demo Script</h1>
      <p className="text-gray-600 mb-6">
        Follow these steps during your presentation. Check off each step as you go.
      </p>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-gray-500">Progress</span>
          <span className={allComplete ? "text-green-600 font-medium" : "text-gray-600"}>
            {completedCount} / {totalCount}
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              allComplete ? "bg-green-500" : "bg-blue-500"
            }`}
            style={{ width: `${(completedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-4">
        {DEMO_STEPS.map((step) => {
          const isChecked = checked.has(step.id);
          return (
            <div
              key={step.id}
              className={`border rounded-lg p-4 transition-colors ${
                isChecked ? "bg-green-50 border-green-200" : "bg-white"
              }`}
            >
              <div className="flex gap-3">
                {/* Checkbox */}
                <button
                  onClick={() => toggleCheck(step.id)}
                  className={`flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${
                    isChecked
                      ? "bg-green-500 border-green-500"
                      : "border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {isChecked && (
                    <svg
                      className="w-4 h-4 text-white"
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
                  )}
                </button>

                {/* Content */}
                <div className="flex-1">
                  <h3
                    className={`font-semibold ${
                      isChecked ? "text-green-700" : "text-gray-900"
                    }`}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                  {step.link && (
                    <Link
                      href={step.link}
                      className="inline-block mt-2 text-sm text-blue-600 hover:underline"
                    >
                      {step.linkText}
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* All Complete Message */}
      {allComplete && (
        <div className="mt-6 p-4 bg-green-100 border border-green-200 rounded-lg text-green-800">
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="font-semibold">Demo Complete!</span>
          </div>
          <p className="text-sm mt-1">
            Great job! You&apos;ve shown all the key features.
          </p>
        </div>
      )}

      {/* Quick Links */}
      <div className="mt-8 pt-6 border-t">
        <h2 className="font-semibold mb-3">Quick Links</h2>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/status"
            className="px-3 py-1.5 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Status
          </Link>
          <Link
            href="/dashboard/blocks"
            className="px-3 py-1.5 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Blocks
          </Link>
          <Link
            href="/dashboard/wallet/0x002624Fa55DFf0ca53aF9166B4d44c16a294C4e0"
            className="px-3 py-1.5 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Demo Wallet
          </Link>
          <Link
            href="/dashboard/architecture"
            className="px-3 py-1.5 bg-gray-100 rounded text-sm hover:bg-gray-200"
          >
            Architecture
          </Link>
        </div>
      </div>
    </main>
  );
}
