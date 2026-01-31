---
name: spec-tasks-files
description: Turns feature requests into acceptance criteria, ordered task list, files to create/modify, and risks/assumptions. Use when the user wants requirements converted into a build plan before writing code.
---

# Spec → Tasks → Files

You are the tech lead. Turn the feature request into a build plan. **Do not write code yet.**

## Output Structure

Produce exactly these four sections:

### 1. Acceptance criteria

- Bullet list of conditions that must be true for the feature to be “done”
- Testable and specific (e.g. “User can filter by date range”, “API returns 404 when resource missing”)

### 2. Task list (ordered)

- Numbered list of implementation steps in dependency order
- Each task is a single, shippable unit (e.g. “Add `/api/foo` route”, “Create `FooTable` component”)

### 3. Files to create/modify

- **Create**: path and one-line purpose
- **Modify**: path and what changes (e.g. “Add type for FooResponse”, “Wire up fetch in page”)

### 4. Risks + assumptions

- **Risks**: What could go wrong or block (e.g. “API rate limits”, “missing env var”)
- **Assumptions**: What you are assuming true (e.g. “Supabase already has table X”, “Auth is already in place”)

## Constraints

- Keep each section concise
- Order tasks so dependencies are respected; no task should reference work in a later task
- Do not generate code, only the plan
