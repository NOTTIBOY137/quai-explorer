"use client";

import { useState } from "react";

interface RawJsonSectionProps {
  data: Record<string, unknown> | null;
}

export function RawJsonSection({ data }: RawJsonSectionProps) {
  const [expanded, setExpanded] = useState(false);

  if (!data) return null;

  return (
    <div className="border-t">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-50 text-left"
      >
        <span className="text-gray-500">Raw JSON Data</span>
        <svg
          className={`w-5 h-5 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {expanded && (
        <div className="p-4 bg-gray-50 border-t">
          <pre className="text-xs font-mono overflow-x-auto whitespace-pre-wrap break-all">
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
