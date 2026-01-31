import Link from "next/link";

export default function ArchitecturePage() {
  return (
    <main className="p-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-2">Architecture</h1>
      <p className="text-gray-600 mb-8">
        How the Quai Explorer works under the hood
      </p>

      {/* Architecture Diagram */}
      <div className="bg-white border rounded-lg p-6 mb-8">
        <h2 className="font-semibold mb-6 text-center text-gray-500 text-sm uppercase tracking-wide">
          System Architecture
        </h2>

        {/* Layers */}
        <div className="space-y-4">
          {/* Layer 1: External APIs */}
          <div className="relative">
            <div className="bg-gradient-to-r from-orange-100 to-amber-100 border-2 border-orange-300 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-orange-800">Quaiscan APIs</div>
                  <div className="text-sm text-orange-600 mt-1">
                    REST API + v2 Blocks Endpoint
                  </div>
                </div>
                <div className="text-orange-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            {/* Arrow Down */}
            <div className="flex justify-center my-2">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>

          {/* Layer 2: Sync Layer */}
          <div className="relative">
            <div className="bg-gradient-to-r from-blue-100 to-indigo-100 border-2 border-blue-300 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-blue-800">Sync Layer</div>
                  <div className="text-sm text-blue-600 mt-1">
                    Next.js API Routes + Idempotent Upserts
                  </div>
                </div>
                <div className="text-blue-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </div>
              </div>
              <div className="mt-3 flex gap-2 flex-wrap">
                <span className="text-xs bg-blue-200 text-blue-700 px-2 py-0.5 rounded">/api/sync/head</span>
                <span className="text-xs bg-blue-200 text-blue-700 px-2 py-0.5 rounded">/api/sync/blocks</span>
                <span className="text-xs bg-blue-200 text-blue-700 px-2 py-0.5 rounded">/api/sync/address</span>
              </div>
            </div>
            {/* Arrow Down */}
            <div className="flex justify-center my-2">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>

          {/* Layer 3: Database */}
          <div className="relative">
            <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-2 border-green-300 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-green-800">Supabase</div>
                  <div className="text-sm text-green-600 mt-1">
                    PostgreSQL + Indexed Tables
                  </div>
                </div>
                <div className="text-green-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
                  </svg>
                </div>
              </div>
              <div className="mt-3 flex gap-2 flex-wrap">
                <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded">blocks</span>
                <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded">address_txs</span>
                <span className="text-xs bg-green-200 text-green-700 px-2 py-0.5 rounded">sync_state</span>
              </div>
            </div>
            {/* Arrow Down */}
            <div className="flex justify-center my-2">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
              </svg>
            </div>
          </div>

          {/* Layer 4: Dashboard UI */}
          <div>
            <div className="bg-gradient-to-r from-purple-100 to-pink-100 border-2 border-purple-300 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-purple-800">Dashboard UI</div>
                  <div className="text-sm text-purple-600 mt-1">
                    Next.js Server Components + Client Polling
                  </div>
                </div>
                <div className="text-purple-400">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
              </div>
              <div className="mt-3 flex gap-2 flex-wrap">
                <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded">Blocks Explorer</span>
                <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded">Wallet Analytics</span>
                <span className="text-xs bg-purple-200 text-purple-700 px-2 py-0.5 rounded">Live Mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Key Features */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          }
          title="Indexed Data"
          description="Blocks and transactions are indexed in Supabase for sub-second UI queries."
          color="blue"
        />
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          }
          title="Live Mode"
          description="Live mode polls Supabase directly—no external API calls during real-time updates."
          color="green"
        />
        <FeatureCard
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
          title="Anomaly Detection"
          description="Server-side analysis detects dormant wallets and unusual activity spikes."
          color="red"
        />
      </div>

      {/* Tech Stack */}
      <div className="bg-gray-50 border rounded-lg p-6">
        <h2 className="font-semibold mb-4">Tech Stack</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <TechItem name="Next.js 14" desc="App Router" />
          <TechItem name="TypeScript" desc="Type Safety" />
          <TechItem name="Supabase" desc="PostgreSQL" />
          <TechItem name="Tailwind CSS" desc="Styling" />
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-8 pt-6 border-t">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/demo"
            className="px-3 py-1.5 bg-purple-100 text-purple-700 rounded text-sm hover:bg-purple-200"
          >
            ← Demo Script
          </Link>
          <Link
            href="/dashboard/status"
            className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
          >
            Status
          </Link>
        </div>
      </div>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  color,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  color: "blue" | "green" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 border-blue-200 text-blue-600",
    green: "bg-green-50 border-green-200 text-green-600",
    red: "bg-red-50 border-red-200 text-red-600",
  };

  return (
    <div className={`border rounded-lg p-4 ${colors[color]}`}>
      <div className="mb-2">{icon}</div>
      <div className="font-semibold text-gray-800">{title}</div>
      <div className="text-sm text-gray-600 mt-1">{description}</div>
    </div>
  );
}

function TechItem({ name, desc }: { name: string; desc: string }) {
  return (
    <div className="bg-white rounded p-3 border">
      <div className="font-medium text-gray-800">{name}</div>
      <div className="text-xs text-gray-500">{desc}</div>
    </div>
  );
}
