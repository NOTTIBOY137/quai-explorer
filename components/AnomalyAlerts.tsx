"use client";

import { useState } from "react";
import type { AnomalyAlert } from "@/lib/anomalies";

interface AnomalyAlertsProps {
  alerts: AnomalyAlert[];
}

export function AnomalyAlerts({ alerts: initialAlerts }: AnomalyAlertsProps) {
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  const visibleAlerts = initialAlerts.filter((a) => !dismissedIds.has(a.id));

  function dismissAlert(id: string) {
    setDismissedIds((prev) => new Set([...prev, id]));
  }

  if (visibleAlerts.length === 0 && initialAlerts.length === 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2">
          <svg
            className="w-5 h-5 text-green-500"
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
          <span className="text-green-700 font-medium">
            No anomalies detected
          </span>
        </div>
      </div>
    );
  }

  if (visibleAlerts.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
        <div className="flex items-center gap-2 text-gray-500">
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
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span className="font-medium">
            All alerts dismissed ({initialAlerts.length} total)
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 mb-6">
      {visibleAlerts.map((alert) => (
        <AlertBanner
          key={alert.id}
          alert={alert}
          onDismiss={() => dismissAlert(alert.id)}
        />
      ))}
    </div>
  );
}

function AlertBanner({
  alert,
  onDismiss,
}: {
  alert: AnomalyAlert;
  onDismiss: () => void;
}) {
  const styles = {
    danger: {
      bg: "bg-red-50 border-red-200",
      icon: "text-red-500",
      title: "text-red-700",
      message: "text-red-600",
    },
    warning: {
      bg: "bg-yellow-50 border-yellow-200",
      icon: "text-yellow-500",
      title: "text-yellow-700",
      message: "text-yellow-600",
    },
    info: {
      bg: "bg-blue-50 border-blue-200",
      icon: "text-blue-500",
      title: "text-blue-700",
      message: "text-blue-600",
    },
  };

  const style = styles[alert.type];

  return (
    <div className={`border rounded-lg p-4 ${style.bg}`}>
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          {alert.type === "danger" && (
            <svg
              className={`w-5 h-5 ${style.icon}`}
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
          )}
          {alert.type === "warning" && (
            <svg
              className={`w-5 h-5 ${style.icon}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
          {alert.type === "info" && (
            <svg
              className={`w-5 h-5 ${style.icon}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className={`font-semibold ${style.title}`}>{alert.title}</div>
          <div className={`text-sm mt-0.5 ${style.message}`}>
            {alert.message}
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          onClick={onDismiss}
          className="flex-shrink-0 p-1 rounded hover:bg-black/5 transition-colors"
          title="Dismiss alert"
        >
          <svg
            className="w-4 h-4 text-gray-400 hover:text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}

// Re-export types for convenience
export type { AnomalyAlert } from "@/lib/anomalies";
