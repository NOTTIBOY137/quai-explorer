"use client";

import { motion } from "framer-motion";

interface StepProps {
  number: number;
  title: string;
  description: string;
  isLast?: boolean;
  delay?: number;
}

function Step({ number, title, description, isLast = false, delay = 0 }: StepProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      className="relative flex-1"
    >
      <div className="flex flex-col items-center text-center">
        {/* Step number */}
        <div className="relative mb-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-white/10 to-white/[0.02] border border-white/10 flex items-center justify-center">
            <span className="text-lg font-bold text-white/70">{number}</span>
          </div>
          {/* Connecting line */}
          {!isLast && (
            <div className="hidden lg:block absolute top-1/2 left-full w-full h-px bg-gradient-to-r from-white/20 to-transparent -translate-y-1/2" />
          )}
        </div>

        {/* Content */}
        <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
        <p className="text-sm text-white/40 leading-relaxed max-w-[180px]">{description}</p>
      </div>
    </motion.div>
  );
}

export default function HowItWorks() {
  const steps = [
    {
      title: "Quaiscan API",
      description: "Real-time blockchain data from official source",
    },
    {
      title: "Sync Routes",
      description: "API endpoints with timeouts and retry logic",
    },
    {
      title: "Supabase Index",
      description: "PostgreSQL storage with RPC functions",
    },
    {
      title: "Analytics UI",
      description: "React dashboard with live updates",
    },
  ];

  return (
    <section className="relative px-6 py-24">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
            How it works
          </h2>
          <p className="text-white/40">
            Simple architecture, reliable data pipeline
          </p>
        </motion.div>

        {/* Steps */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-4">
          {steps.map((step, idx) => (
            <Step
              key={step.title}
              number={idx + 1}
              {...step}
              isLast={idx === steps.length - 1}
              delay={idx * 0.1}
            />
          ))}
        </div>

        {/* Diagram visual */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 rounded-2xl border border-white/[0.06] bg-white/[0.02] backdrop-blur-sm p-6 lg:p-8"
        >
          <div className="flex flex-wrap justify-center items-center gap-4 lg:gap-6 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              <span>quaiscan.io</span>
            </div>

            <svg className="w-5 h-5 text-white/20 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>

            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>/api/sync/*</span>
            </div>

            <svg className="w-5 h-5 text-white/20 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>

            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
              <span>Supabase</span>
            </div>

            <svg className="w-5 h-5 text-white/20 hidden sm:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>

            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>Dashboard</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
