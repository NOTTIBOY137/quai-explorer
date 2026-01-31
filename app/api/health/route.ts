/**
 * GET /api/health — Health check endpoint for monitoring and deployment verification
 * Returns: { ok: true, version, timestamp, checks }
 */

import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// Version from package.json (hardcoded to avoid import issues)
const VERSION = "0.1.0";

interface HealthCheck {
  name: string;
  status: "ok" | "error";
  message?: string;
}

export async function GET() {
  const checks: HealthCheck[] = [];

  // Check Supabase URL is configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  checks.push({
    name: "supabase_url",
    status: supabaseUrl ? "ok" : "error",
    message: supabaseUrl ? "Configured" : "Missing NEXT_PUBLIC_SUPABASE_URL",
  });

  // Check Supabase Anon Key is configured
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  checks.push({
    name: "supabase_anon_key",
    status: supabaseAnonKey ? "ok" : "error",
    message: supabaseAnonKey ? "Configured" : "Missing NEXT_PUBLIC_SUPABASE_ANON_KEY",
  });

  // Check Service Role Key is configured (server-only)
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  checks.push({
    name: "supabase_service_role",
    status: serviceRoleKey ? "ok" : "error",
    message: serviceRoleKey ? "Configured" : "Missing SUPABASE_SERVICE_ROLE_KEY",
  });

  // Check Quaiscan URL is configured
  const quaiscanUrl = process.env.QUAISCAN_BASE_URL;
  checks.push({
    name: "quaiscan_url",
    status: quaiscanUrl ? "ok" : "error",
    message: quaiscanUrl || "Using default: https://quaiscan.io",
  });

  // Overall status
  const allOk = checks.every((c) => c.status === "ok");

  return NextResponse.json(
    {
      ok: allOk,
      version: VERSION,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      checks,
    },
    { status: allOk ? 200 : 503 }
  );
}
