"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="relative px-6 py-16 border-t border-white/[0.04]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          {/* Logo & tagline */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500/20 to-violet-500/20 border border-white/10 flex items-center justify-center">
                <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span className="font-semibold text-white">Quai Explorer</span>
            </Link>
            <p className="text-sm text-white/30">
              Built for Quai Network Hackathon 2025
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-6 text-sm text-white/40">
            <Link href="/dashboard" className="hover:text-white/70 transition-colors">
              Dashboard
            </Link>
            <Link href="/dashboard/blocks" className="hover:text-white/70 transition-colors">
              Blocks
            </Link>
            <Link href="/dashboard/compare" className="hover:text-white/70 transition-colors">
              Compare
            </Link>
            <Link href="/dashboard/architecture" className="hover:text-white/70 transition-colors">
              Architecture
            </Link>
            <a 
              href="https://quaiscan.io" 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-white/70 transition-colors flex items-center gap-1"
            >
              Quaiscan
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/[0.04] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/20">
          <p>&copy; {new Date().getFullYear()} Quai Explorer. Open source.</p>
          <p className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500/50 animate-pulse" />
            All systems operational
          </p>
        </div>
      </div>
    </motion.footer>
  );
}
