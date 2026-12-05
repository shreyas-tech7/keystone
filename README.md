# Keystone

A calm daily workspace in one app: tasks, a kanban board, a calendar, notes, habits with streaks, goals, a focus timer and analytics.
It is a Next.js 14 app with Supabase for sign in, data and realtime sync. It can install as a PWA.

## Status

Parked. The Supabase project is paused, so sign in and data do not work until it is restored.
A Netlify site named keystone-daily was uploaded by hand in July 2026. It is not linked to this repo.
GitHub Actions has never run on this repo.

## Run locally

1. `npm ci`
2. `cp .env.example .env.local` and fill in the Supabase URL and anon key.
3. `npm run dev`, then open http://localhost:3000

## Test

- Unit tests: `npm test` (Vitest).
- Lint and types: `npm run lint` and `npm run typecheck`.
- E2E: `npx playwright install --with-deps chromium`, then `npm run test:e2e`.

## Deploy

`netlify.toml` builds with `npm run build` and the Netlify Next.js plugin.
The live site was a manual upload. To deploy from git, link the repo to the Netlify site and set the env vars there.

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
- E2E in CI reports "4 failed, 2 passed". The "Sign in" locator matches more than one element in strict mode, and a signed-in test times out. This already happened on the first CI run (`0bf4616`). The e2e step is `continue-on-error`, so it does not block CI.
