"use client";

import { motion } from "framer-motion";
import Link from "next/link";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  href: string;
  gradient: string;
  delay?: number;
}

function FeatureCard({ title, description, icon, href, gradient, delay = 0 }: FeatureCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay }}
    >
      <Link href={href} className="group block h-full">
        <div className="relative h-full rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-8 overflow-hidden transition-all duration-500 hover:bg-white/[0.04] hover:border-white/10 hover:shadow-2xl hover:shadow-black/20">
          {/* Gradient glow on hover */}
          <div 
            className={`absolute top-0 right-0 w-64 h-64 opacity-0 group-hover:opacity-20 transition-opacity duration-500 blur-3xl ${gradient}`}
          />
          
          {/* Icon */}
          <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} p-[1px] mb-6`}>
            <div className="w-full h-full rounded-2xl bg-[#0a0a0f] flex items-center justify-center text-white">
              {icon}
            </div>
          </div>

          {/* Content */}
          <h3 className="relative text-xl font-semibold text-white mb-3 tracking-tight">
            {title}
          </h3>
          <p className="relative text-white/50 leading-relaxed mb-6">
            {description}
          </p>

          {/* Link arrow */}
          <div className="relative flex items-center gap-2 text-sm font-medium text-white/40 group-hover:text-white/70 transition-colors">
            <span>Explore</span>
            <svg 
              className="w-4 h-4 transition-transform group-hover:translate-x-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function FeatureGrid() {
  const features = [
    {
      title: "Live Blocks + Cached Fallback",
      description: "Real-time block monitoring with intelligent caching. When Quaiscan is slow, our Supabase-backed cache keeps you moving.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
      href: "/dashboard/blocks",
      gradient: "from-blue-500/50 to-cyan-500/50",
    },
    {
      title: "Wallet Analytics + Anomaly Alerts",
      description: "Deep transaction analysis, counterparty mapping, concentration risk scoring, and AI-powered anomaly detection.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
        </svg>
      ),
      href: "/dashboard",
      gradient: "from-violet-500/50 to-purple-500/50",
    },
    {
      title: "Compare Mode + Overlap Scoring",
      description: "Side-by-side wallet comparison with shared counterparty analysis, overlap scoring, and behavioral verdicts.",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
        </svg>
      ),
      href: "/dashboard/compare",
      gradient: "from-emerald-500/50 to-teal-500/50",
    },
  ];

  return (
    <section className="relative px-6 py-24">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-4">
            Everything you need for on-chain analysis
          </h2>
          <p className="text-lg text-white/40 max-w-2xl mx-auto">
            Purpose-built tools for Quai Network exploration, indexed for speed and designed for clarity.
          </p>
        </motion.div>

        {/* Feature cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <FeatureCard
              key={feature.title}
              {...feature}
              delay={idx * 0.1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
