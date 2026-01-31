/**
 * Anomaly detection utilities for wallet analysis.
 * These functions run on the server to compute alerts.
 */

export interface AnomalyAlert {
  id: string;
  type: "danger" | "warning" | "info";
  title: string;
  message: string;
}

export interface TxForAnalysis {
  timestamp: string | null;
  from_address: string;
  to_address: string | null;
}

/**
 * Compute anomaly alerts based on transaction patterns.
 */
export function computeAnomalies(
  txs: TxForAnalysis[],
  walletAddress: string
): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];
  const addrLower = walletAddress.toLowerCase();
  const now = Date.now();

  // Filter transactions with valid timestamps
  const validTxs = txs.filter((tx) => tx.timestamp);

  if (validTxs.length === 0) {
    return alerts;
  }

  // ============ Outgoing Spike Alert ============
  const oneHourAgo = now - 60 * 60 * 1000;
  const twentyFourHoursAgo = now - 24 * 60 * 60 * 1000;

  // Count outgoing in last hour
  const outgoingLastHour = validTxs.filter((tx) => {
    const txTime = new Date(tx.timestamp!).getTime();
    const isOutgoing = tx.from_address?.toLowerCase() === addrLower;
    return isOutgoing && txTime >= oneHourAgo;
  }).length;

  // Count outgoing in previous 24 hours (excluding last hour)
  const outgoingPrev24h = validTxs.filter((tx) => {
    const txTime = new Date(tx.timestamp!).getTime();
    const isOutgoing = tx.from_address?.toLowerCase() === addrLower;
    return isOutgoing && txTime >= twentyFourHoursAgo && txTime < oneHourAgo;
  }).length;

  // Calculate hourly baseline (24h avg)
  const hourlyBaseline = outgoingPrev24h / 24;

  // Spike alert: last hour > 3x baseline AND at least 3 outgoing txs
  if (outgoingLastHour >= 3 && hourlyBaseline > 0 && outgoingLastHour > hourlyBaseline * 3) {
    alerts.push({
      id: "outgoing-spike",
      type: "danger",
      title: "Unusual Outgoing Activity",
      message: `${outgoingLastHour} outgoing txs in the last hour (baseline ~${hourlyBaseline.toFixed(1)}/hr)`,
    });
  }

  // ============ Dormant Wallet Alert ============
  // Find most recent transaction timestamp
  const mostRecentTx = validTxs.reduce((latest, tx) => {
    const txTime = new Date(tx.timestamp!).getTime();
    return txTime > latest ? txTime : latest;
  }, 0);

  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const daysSinceLastTx = (now - mostRecentTx) / (24 * 60 * 60 * 1000);

  if (mostRecentTx > 0 && now - mostRecentTx > thirtyDaysMs) {
    alerts.push({
      id: "dormant-wallet",
      type: "warning",
      title: "Dormant Wallet",
      message: `No activity in ${Math.floor(daysSinceLastTx)} days`,
    });
  }

  return alerts;
}
