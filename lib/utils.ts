/**
 * Utility functions
 */

/** Format wei to QUAI (18 decimals) */
export function formatQuai(wei: string | null | undefined, decimals = 4): string {
  if (!wei) return "0";
  try {
    const value = BigInt(wei);
    const divisor = BigInt(10 ** 18);
    const whole = value / divisor;
    const fraction = value % divisor;

    const fractionStr = fraction.toString().padStart(18, "0").slice(0, decimals);

    if (decimals === 0) return whole.toString();
    return `${whole}.${fractionStr}`;
  } catch {
    return "0";
  }
}

/** Truncate address for display */
export function truncateAddress(address: string | null | undefined, chars = 6): string {
  if (!address) return "—";
  if (address.length <= chars * 2 + 2) return address;
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
}

/** Short address alias */
export function shortAddress(address: string | null | undefined): string {
  return truncateAddress(address, 4);
}

/** Format timestamp to relative time */
export function timeAgo(date: Date | string | null | undefined): string {
  if (!date) return "—";
  try {
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffSec = Math.floor(diffMs / 1000);

    if (diffSec < 0) return "just now";
    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return `${Math.floor(diffSec / 86400)}d ago`;
  } catch {
    return "—";
  }
}

/** Format age alias */
export function formatAge(ts: Date | string | null | undefined): string {
  return timeAgo(ts);
}

/** Format number with commas */
export function formatNumber(num: number | string | null | undefined): string {
  if (num === null || num === undefined) return "0";
  return Number(num).toLocaleString();
}

/** Safely parse a value to BigInt, returns 0n on failure */
export function safeBigInt(value: string | number | null | undefined): bigint {
  if (value === null || value === undefined || value === "") return 0n;
  try {
    return BigInt(value);
  } catch {
    return 0n;
  }
}

/** Format a date to YYYY-MM-DD */
export function toDateKey(date: Date | string): string {
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

/** Format large QUAI amounts compactly (e.g., 1.2K, 3.4M) */
export function formatQuaiCompact(wei: string | null | undefined): string {
  if (!wei) return "0";
  try {
    const value = Number(BigInt(wei)) / 1e18;
    if (value >= 1e9) return (value / 1e9).toFixed(1) + "B";
    if (value >= 1e6) return (value / 1e6).toFixed(1) + "M";
    if (value >= 1e3) return (value / 1e3).toFixed(1) + "K";
    return value.toFixed(2);
  } catch {
    return "0";
  }
}
