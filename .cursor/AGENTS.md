# Subagents (delegate by rule)

Use one subagent per task so each does its job well.

| Subagent | When to use | Invoke with |
|----------|-------------|-------------|
| **A: API Scout** | Validate Quaiscan endpoints, curl, response shapes | `@subagent-api-scout` or Rules → "Subagent A: API Scout" |
| **B: DB Architect** | Schema, migrations, RLS for blocks/txs/sync_state | `@subagent-db-architect` or Rules → "Subagent B: DB Architect" |
| **C: Sync Engineer** | Ingestion, cron, idempotent sync jobs | `@subagent-sync-engineer` or Rules → "Subagent C: Sync Engineer" |
| **D: UI Builder** | Dashboard pages, tables, charts, filters | `@subagent-ui-builder` or Rules → "Subagent D: UI Builder" |

- **API Scout** never writes app code; only curl + field maps.
- **DB Architect** no UI; only SQL + RLS.
- **Sync Engineer** no UI; no schema changes without DB Architect.
- **UI Builder** only calls internal API routes or server queries; no backend/schema/sync logic.
