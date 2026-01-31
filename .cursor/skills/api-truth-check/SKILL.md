---
name: api-truth-check
description: Validates APIs by reading docs, generating curl commands, proposing response shapes, and listing what must be confirmed. Use when endpoints or response fields are unclear; do not guess.
---

# API Truth Check

Do not guess. Validate the API before coding.

## Steps

1. **Read provided docs pages**
   - Use the docs URLs or content the user provided
   - Extract endpoint paths, methods, headers, and documented response fields

2. **Generate curl commands**
   - One curl per endpoint (or per critical variant: e.g. with/without query params)
   - Include required headers (e.g. `Authorization`, `Content-Type`)
   - Use placeholders for base URL and secrets (e.g. `$BASE_URL`, `$API_KEY`)

3. **Propose expected response shape**
   - Minimal type/interface or JSON shape for the response
   - Mark fields as “documented” vs “assumed (verify with curl)”

4. **List what must be confirmed**
   - Bullet list of facts that must be checked by running the curl commands (e.g. “Paginated response uses `data` array”, “Error format is `{ error: string }`”)

## Return format

- **Code**: Only curl commands and minimal parsing examples (e.g. reading one field from JSON). No full application code.
- **Text**: Expected response shape and the confirmation checklist.

## Constraints

- Never invent endpoints or response fields; if docs are missing, say so and list “TBD” items
- Curl commands must be runnable (user fills in env or placeholders)
