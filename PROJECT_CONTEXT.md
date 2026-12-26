# PROJECT_CONTEXT.md

## Purpose

A personal daily workspace: tasks, board, calendar, notes, habits, goals, focus timer and analytics in one place.

## Stack

- Next.js 14 App Router, React 18, TypeScript, Tailwind 3, Zustand.
- Supabase for auth, Postgres and realtime.
- Vitest and Testing Library for unit tests. Playwright for e2e.
- Netlify (manual upload, site keystone-daily).

## Where things live

- Pages: `app/(app)/`. Sign in: `app/login/`, `app/auth/callback/`.
- Data access: `lib/store/*.ts` through `lib/supabase/get-db.ts`.
- Table types: `lib/database.types.ts` (tasks, task_tags, tags, notes, habits, habit_logs, goals, focus_sessions).
- Design rules: `DESIGN.md`.

## Current state (2026-12-26)

- Parked. Supabase project PAUSED (per this file; the dashboard was not checked in this pass). Netlify site last deployed by hand 2026-07-24.
- CI (`.github/workflows/ci.yml`) has 4 completed runs, all `success`: 3 pull requests on 2026-12-02 and 1 push on `master` on 2026-12-05 (`d7903f6`).
- Lint, typecheck, build and unit tests pass (`npm test`: 4 files, 41 tests). E2E needs Playwright browsers and system libraries.
- Known issue: e2e in CI reported "4 failed, 2 passed" on 2026-12-02 (strict-mode "Sign in" locator matches more than one element, and a signed-in test times out), starting with the first CI run (`0bf4616`). The step is `continue-on-error`.
- The default branch is `master`. Keep it.

## Next work

1. Owner decides: restore Supabase and link Netlify to git, or keep parked.
2. Export the schema and RLS policies into `supabase/migrations/` so they live in git.
3. Upgrade Next.js 14 to 16.
