# Keystone

A calm daily workspace for one person: tasks, a kanban board, a calendar, notes, habits with streaks, goals, a focus timer and analytics in one place.
It is a Next.js 14 app with Supabase for sign in, data and realtime sync. It can install as a PWA.

## Status (2026-12-26)

Parked. The Supabase project is paused, so sign in and data do not work until it is restored. This matches `PROJECT_CONTEXT.md`; the Supabase dashboard was not checked in this pass.
A Netlify site named keystone-daily was last deployed by hand on 2026-07-24 (per `PROJECT_CONTEXT.md`; Netlify was not checked in this pass). To deploy from git, follow [Deploy](#deploy).
CI (`.github/workflows/ci.yml`) has 4 completed runs, all with conclusion `success` (from the GitHub API `GET /repos/shreyas-tech7/keystone/actions/runs` on 2026-12-26): 3 `pull_request` runs on 2026-12-02 and 1 `push` run on `master` on 2026-12-05 (commit `d7903f6`).

## Quick Start

Prerequisites: Node.js 20 or later (CI uses Node 20 in `.github/workflows/ci.yml`) and npm.

1. `npm ci`
2. `cp .env.example .env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from the Supabase project (Project Settings, API).
3. `npm run dev`, then open http://localhost:3000

With the Supabase project paused, the app starts but sign in and data do not work.

## Test

As of 2026-12-26, `npm test` passes 4 test files and 41 tests.

- Unit tests: `npm test` (Vitest).
- Lint and types: `npm run lint` and `npm run typecheck`.
- Build: `npm run build`.
- E2E: `npx playwright install --with-deps chromium`, then `npm run test:e2e`. E2E also needs the browser system libraries; the e2e step is non-blocking in CI.

## Deploy

`netlify.toml` builds with `npm run build` and the Netlify Next.js plugin.
The live site came from a manual upload. To deploy from git, link the repo to the Netlify site and set the env vars there.

## Environment variables

Names only. See `.env.example`.

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `ANALYZE` (optional, bundle analyzer)
- `PROJECT_ID` (optional, type generation)

## Folder map

- `app/`: routes. `(app)` holds the signed-in pages.
- `components/`: UI by feature.
- `lib/store/`: Zustand stores that read and write Supabase.
- `lib/supabase/`: clients and the session middleware helper.
- `e2e/`: Playwright tests.
- `public/`: icons, manifest, service worker.
- `DESIGN.md`: the design system.
- `AGENTS.md`, `CLAUDE.md`, `PROJECT_CONTEXT.md`, `DECISIONS.md`, `RUNBOOK.md`: rules, context, decisions and ops steps.

## Known issues

- The SQL schema and RLS policies are not in this repo. The stores read every row they can see, so data safety depends on RLS in the paused project.
- Next.js 14 has advisories that only an upgrade to 16 fixes.
- The e2e "authenticated users" test clicks a button but asserts nothing.
- E2E in CI reported "4 failed, 2 passed" on 2026-12-02 (run on commit `0bf4616`, as recorded in `PROJECT_CONTEXT.md`). The "Sign in" locator matches more than one element in strict mode, and a signed-in test times out. The e2e step is `continue-on-error`, so it does not block CI.
