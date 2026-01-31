"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface FetchBlockButtonProps {
  blockNumber: number;
}

export function FetchBlockButton({ blockNumber }: FetchBlockButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleFetch() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/blocks/fetch?number=${blockNumber}`);
      const data = await res.json();

      if (data.ok) {
        router.refresh();
      } else {
        setError(data.error || "Failed to fetch block");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="text-center">
      <button
        onClick={handleFetch}
        disabled={loading}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Fetching..." : "Fetch Block"}
      </button>
      {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
    </div>
  );
}
