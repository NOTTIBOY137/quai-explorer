export default function ClassicHero() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      {/* Device frame */}
      <div className="rounded-[34px] bg-white/90 shadow-[0_30px_80px_rgba(0,0,0,0.18)] ring-1 ring-black/5 overflow-hidden">
        {/* Top nav */}
        <div className="flex items-center justify-between px-8 py-5">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-blue-600/10 ring-1 ring-blue-600/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <span className="font-semibold tracking-tight">Quai Explorer</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-700">
            <a className="hover:opacity-80 transition-opacity" href="/dashboard">Dashboard</a>
            <a className="hover:opacity-80 transition-opacity" href="/dashboard/blocks">Blocks</a>
            <a className="hover:opacity-80 transition-opacity" href="/dashboard/compare">Compare</a>
            <div className="flex items-center gap-3">
              <a className="hover:opacity-80 transition-opacity" href="/dashboard/architecture">Docs</a>
              <a
                className="rounded-full bg-[color:var(--brand)] px-4 py-2 text-white shadow-sm hover:opacity-90 transition-opacity ring-4 ring-[color:var(--ring)]"
                href="/dashboard/status"
              >
                Run Demo
              </a>
            </div>
          </div>
        </div>

        {/* Hero */}
        <div className="grid gap-8 px-8 pb-10 pt-2 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-200">
              Indexed analytics + live monitoring
            </div>

            <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight md:text-5xl">
              Collect on-chain intelligence for your Quai ecosystem
            </h1>

            <p className="mt-4 max-w-md text-[15px] leading-6 text-[color:var(--muted)]">
              Real-time blocks, wallet analytics, anomaly alerts, and side-by-side comparison.
              Built on Quaiscan + Supabase indexing for speed and reliability.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="rounded-full bg-[color:var(--brand)] px-5 py-2.5 text-white shadow-sm hover:opacity-90 transition-opacity ring-4 ring-[color:var(--ring)]"
                href="/dashboard/status"
              >
                Run Demo
              </a>
              <a
                className="rounded-full bg-white px-5 py-2.5 text-gray-800 ring-1 ring-black/10 hover:bg-gray-50 transition-colors"
                href="/dashboard/demo"
              >
                Judge Script
              </a>
            </div>

            {/* Quick stats */}
            <div className="mt-8 flex gap-6">
              <div>
                <div className="text-2xl font-bold tracking-tight">91</div>
                <div className="text-xs text-[color:var(--muted)]">Blocks Indexed</div>
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight">50+</div>
                <div className="text-xs text-[color:var(--muted)]">Transactions</div>
              </div>
              <div>
                <div className="text-2xl font-bold tracking-tight">&lt;3s</div>
                <div className="text-xs text-[color:var(--muted)]">Sync Time</div>
              </div>
            </div>
          </div>

          {/* Right illustration */}
          <div className="relative">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-3xl bg-blue-500/10 blur-xl" />
            <div className="absolute -left-4 bottom-8 h-16 w-16 rounded-2xl bg-purple-500/10 blur-lg" />
            <div className="rounded-3xl border bg-gradient-to-br from-blue-50 to-white p-6 shadow-sm relative">
              {/* Mini dashboard preview */}
              <div className="rounded-2xl bg-white ring-1 ring-black/5 p-4 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-gray-500">Latest Block</span>
                  <span className="text-xs text-green-600 font-medium">Live</span>
                </div>
                <div className="text-2xl font-bold tracking-tight text-gray-900">#8,234,567</div>
                <div className="mt-2 flex gap-2">
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">12 txs</span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">2s ago</span>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="h-16 rounded-2xl bg-gradient-to-br from-green-50 to-green-100 ring-1 ring-green-200/50 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-green-700">+12%</span>
                  <span className="text-[10px] text-green-600">Volume</span>
                </div>
                <div className="h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100 ring-1 ring-blue-200/50 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-blue-700">847</span>
                  <span className="text-[10px] text-blue-600">Active</span>
                </div>
                <div className="h-16 rounded-2xl bg-gradient-to-br from-purple-50 to-purple-100 ring-1 ring-purple-200/50 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-purple-700">99.9%</span>
                  <span className="text-[10px] text-purple-600">Uptime</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features carousel */}
        <div className="border-t bg-white px-8 py-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-tight">Features</h2>
            <div className="text-xs text-gray-500">Explore the dashboard</div>
          </div>

          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {[
              { title: "Block Explorer", desc: "Real-time block monitoring", icon: "cube", color: "blue" },
              { title: "Wallet Analytics", desc: "Deep transaction analysis", icon: "wallet", color: "purple" },
              { title: "Compare Mode", desc: "Side-by-side comparison", icon: "compare", color: "green" },
              { title: "Anomaly Alerts", desc: "AI-powered detection", icon: "alert", color: "orange" },
              { title: "Counterparty", desc: "Network visualization", icon: "network", color: "pink" },
              { title: "Export Reports", desc: "JSON wallet reports", icon: "download", color: "cyan" },
            ].map((feature, i) => (
              <div key={i} className="min-w-[220px] rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
                <div className={`h-28 rounded-xl bg-gradient-to-br ${
                  feature.color === "blue" ? "from-blue-100 to-blue-200" :
                  feature.color === "purple" ? "from-purple-100 to-purple-200" :
                  feature.color === "green" ? "from-green-100 to-green-200" :
                  feature.color === "orange" ? "from-orange-100 to-orange-200" :
                  feature.color === "pink" ? "from-pink-100 to-pink-200" :
                  "from-cyan-100 to-cyan-200"
                } flex items-center justify-center`}>
                  <FeatureIcon type={feature.icon} />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold">{feature.title}</div>
                    <div className="text-xs text-gray-500">{feature.desc}</div>
                  </div>
                  <a
                    href={
                      feature.icon === "cube" ? "/dashboard/blocks" :
                      feature.icon === "wallet" ? "/dashboard" :
                      feature.icon === "compare" ? "/dashboard/compare" :
                      feature.icon === "alert" ? "/dashboard" :
                      feature.icon === "network" ? "/dashboard" :
                      "/dashboard/status"
                    }
                    className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-600/20 hover:bg-blue-600/20 transition-colors"
                  >
                    View
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-sm text-white/80">
        Built for Quai Network Hackathon 2025
      </div>
    </section>
  );
}

function FeatureIcon({ type }: { type: string }) {
  const iconClass = "w-10 h-10 text-gray-600";
  
  switch (type) {
    case "cube":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      );
    case "wallet":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      );
    case "compare":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      );
    case "alert":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      );
    case "network":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      );
    case "download":
      return (
        <svg className={iconClass} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
      );
    default:
      return null;
  }
}
