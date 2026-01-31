---
name: ui-page-from-data-contract
description: Builds a page UI from DB schema fields: server component fetch, table component, optional chart, with loading states and pagination. Use when table/API fields are known and a page is needed.
---

# UI Page From Data Contract

Given the DB schema (or API response) fields, build the page UI. No guessing on field names—use only the provided contract.

## Required pieces

1. **Server component fetch**
   - Fetch data in a server component (e.g. Next.js App Router)
   - Use the exact table/API fields from the contract
   - Handle errors and empty state; timeouts if calling external API

2. **Table component**
   - Display the list/table of records
   - Columns match the provided fields; format dates/numbers as appropriate for display
   - No invented columns

3. **Chart component (optional)**
   - Add only if the spec or user asks for a chart
   - Use the provided fields for axes/series; document which field is used for what

4. **Loading states**
   - Skeleton or spinner while data is loading
   - No layout shift if possible (reserve space or use min-height)

5. **Pagination**
   - If the dataset can be large, add pagination (or “load more”)
   - Use cursor or offset based on what the API/DB supports; document which

## Constraints

- Types/interfaces must reflect the data contract (same field names and types)
- No hardcoded mock data in production path; use real fetch
- Keep the page simple and readable; avoid unnecessary abstraction

## Output

- Server component (or page) that fetches and passes data
- Table (and optional chart) component(s)
- Loading UI and pagination as specified above
