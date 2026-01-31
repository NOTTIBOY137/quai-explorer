---
name: supabase-sql-rls
description: Generates Supabase SQL migrations for required tables, indexes, and minimal RLS (public read for dashboard, service-role write for sync). Use when schema or RLS policies are needed.
---

# Supabase SQL + RLS

Generate Supabase SQL for schema and Row Level Security. Return **two artifacts**: `schema.sql` and `policies.sql`.

## schema.sql

- **Tables**: `CREATE TABLE` for all required tables with columns, types, and constraints
- **Indexes**: Indexes for foreign keys, common filters, and sort columns used by the app
- **No RLS in this file**; keep DDL only

Use consistent naming: `snake_case` for tables/columns, explicit `NOT NULL` / `DEFAULT` where appropriate.

## policies.sql

Minimal RLS:

- **Dashboard / app reads**: `public` (or `authenticated`) can **SELECT** on tables used by the dashboard
- **Sync jobs**: `service_role` can **INSERT / UPDATE / DELETE** on tables written by sync jobs (or use a dedicated role if the project uses one)

Pattern:

- Enable RLS on each table: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- One or more policies per table: name clearly (e.g. `"Allow public read for dashboard"`, `"Allow service role full access for sync"`)
- Use `USING` / `WITH CHECK` as needed; for service-role writes, a policy that allows all for `current_setting('role') = 'service_role'` (or equivalent) is typical

## Output

- **schema.sql**: Tables + indexes only
- **policies.sql**: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` and `CREATE POLICY` statements

No application code; SQL only.
