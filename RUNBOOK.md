# RUNBOOK.md

## Start locally

Prerequisites: Node.js 20 or later (CI uses Node 20 in `.github/workflows/ci.yml`) and npm.

1. `npm ci`
2. `cp .env.example .env.local` and fill in the two Supabase values.
3. `npm run dev`, then open http://localhost:3000

## Stop

Press Ctrl+C in the terminal.

## Deploy

The Netlify site keystone-daily was uploaded by hand. To deploy from git:
1. In Netlify, open the site, then Site configuration, Build and deploy, Link repository.
2. Pick this repo and the `master` branch. `netlify.toml` supplies the build command.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Netlify env vars.

## Roll back

In Netlify, open Deploys, pick the last good deploy and choose Publish deploy.
In git, revert the bad merge commit on `master` and push.

## Check health

- Open `/login`. The form should show.
- Sign in. The dashboard should load tasks and habits.
- In Supabase, check the project is Active, not Paused.

## Restore the paused database (owner step)

1. Open the Supabase dashboard and pick the keystone project.
2. Choose Restore project and wait.
3. Run the security advisor and confirm RLS is on for every table.

## Rotate a key (owner steps)

1. Rotate the anon key in Supabase, Project Settings, API.
2. Set the new `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Netlify and redeploy.

## Common errors

- "Couldn't load tasks": the Supabase project is paused or the env vars are wrong.
- Sign in sends you back to `/login?error=auth`: the code exchange failed. Check the Site URL in Supabase auth settings.
- E2E fails with "Executable doesn't exist": run `npx playwright install --with-deps chromium`.
