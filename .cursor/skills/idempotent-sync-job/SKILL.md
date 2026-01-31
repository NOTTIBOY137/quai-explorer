---
name: idempotent-sync-job
description: Implements an idempotent sync job that fetches head block, fetches block range, upserts to Supabase, and updates sync_state. Use when implementing the ingestion worker; includes timeouts, retry backoff, and logging.
---

# Idempotent Sync Job

Implement an idempotent sync job with a clear entrypoint and env-based config.

## Required behavior

1. **Fetch head block**
   - Get current chain/API head (e.g. latest block number)
   - Use timeout and bounded retries with backoff

2. **Fetch block range**
   - Determine range from stored `sync_state` (e.g. last synced block + 1 → head)
   - Fetch data for that range (pages/chunks if needed)
   - Timeout and retry per request; no infinite retries

3. **Upsert into Supabase**
   - Upsert fetched records into the target table(s)
   - Idempotent: re-running for the same range should be safe (e.g. `ON CONFLICT DO UPDATE`)

4. **Update sync_state**
   - After successful upsert, update `sync_state` with the new last synced position (e.g. block number or cursor)
   - Only advance state after data is committed

## Implementation requirements

- **Timeouts**: Every external call (RPC, API, DB) must have a timeout
- **Retries**: Bounded retries with backoff (e.g. exponential); document max attempts
- **Logging**: Structured logs at start, per range, on success, and on failure (with error details)
- **Entrypoint**: Single clear entrypoint (e.g. `main()` or `run_sync()`) that can be invoked by cron or CLI
- **Env vars**: Document all env vars (e.g. `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RPC_URL`, `SYNC_BATCH_SIZE`)

## Output

- Full code for the sync job (or the relevant module) with the above behavior
- Brief comment or README snippet listing env vars and how to run (e.g. `python -m app.sync` or `npx ts-node src/sync.ts`)

Do not add unnecessary services; keep the job runnable as a single process.
