"use client";

interface DailyActivity {
  date: string;
  count: number;
  inCount: number;
  outCount: number;
}

interface ActivityChartProps {
  data: DailyActivity[];
}

export function ActivityChart({ data }: ActivityChartProps) {
  if (data.length === 0) {
    return (
      <div className="text-center text-gray-400 py-8">
        No activity data
      </div>
    );
  }

  const maxCount = Math.max(...data.map((d) => d.count), 1);

  return (
    <div className="space-y-2">
      <div className="flex items-end gap-1 h-32">
        {data.map((day) => {
          const height = (day.count / maxCount) * 100;
          const inHeight = (day.inCount / maxCount) * 100;
          
          return (
            <div
              key={day.date}
              className="flex-1 flex flex-col items-center gap-1"
              title={`${day.date}: ${day.count} txs (${day.inCount} in, ${day.outCount} out)`}
            >
              <div
                className="w-full rounded-t relative overflow-hidden"
                style={{ height: `${Math.max(height, 4)}%` }}
              >
                {/* Out portion (red) */}
                <div
                  className="absolute bottom-0 left-0 right-0 bg-red-400"
                  style={{ height: `${(day.outCount / (day.count || 1)) * 100}%` }}
                />
                {/* In portion (green) */}
                <div
                  className="absolute top-0 left-0 right-0 bg-green-400"
                  style={{ height: `${inHeight}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-between text-xs text-gray-400">
        <span>{data[0]?.date}</span>
        <span>{data[data.length - 1]?.date}</span>
      </div>
      <div className="flex justify-center gap-4 text-xs">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-green-400 rounded" /> In
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-red-400 rounded" /> Out
        </span>
      </div>
    </div>
  );
}
