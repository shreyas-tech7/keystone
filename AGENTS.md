# AGENTS.md

Every agent (Claude Code, Cowork, Codex, Hermes) reads this file before it does anything.
Confirm with this first line in your reply: "Read AGENTS.md (version <date>)."

AGENT-RULES START (version 2026-11-30)
These are stand-in rules. The agents-kit installer replaces everything between the
START and END lines with the current shared rules. Do not edit this block by hand.

1. Do not ask questions. If something is not clear, write your assumption and continue.
2. Do not stop until you have a deliverable result.
3. Use free tools and free tiers only. Do not spend money.
4. Skip any step that needs a key, a sign-in or a payment. List it under "Manual steps".
5. Never commit secrets. Keys go in .env (git ignored). List every key in .env.example.
6. Ask before you delete files, rewrite history or change anything you cannot undo.
7. Write the least code that works. Test each step before the next step.
8. Record each real choice (stack, service, data model) in DECISIONS.md.
9. Keep README.md and PROJECT_CONTEXT.md true when setup or commands change.
10. End with a plain recap: what works, what is left, Manual steps.
AGENT-RULES END

## Project notes

Put rules that are only for this project below this line. The installer keeps them.

- Read PROJECT_CONTEXT.md next, then DECISIONS.md and DESIGN.md.
- Do not rename the default branch. It is `master`.
- The client stores read and write Supabase tables with no `user_id` filter. They rely on RLS. Never turn RLS off on any table.
- Redirects after sign in go through `lib/safe-next.ts`.

### Commands

| Job | Command |
| --- | --- |
| Install | `npm ci` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` |
| Unit tests | `npm test` (Vitest) |
| E2E tests | `npx playwright install --with-deps chromium` then `npm run test:e2e` |
| Build | `npm run build` |
| Run | `npm run dev` then open http://localhost:3000 |

### Folder map

- `app/`: routes. `(app)` holds the signed-in pages (dashboard, tasks, board, calendar, notes, habits, goals, focus, analytics, settings). `login/` and `auth/callback/` handle sign in.
- `components/`: UI by feature, plus `shell/` and `ui/`.
- `lib/store/`: Zustand stores that talk to Supabase. `lib/supabase/`: clients and the session middleware helper.
- `lib/database.types.ts`: table types. The SQL schema is not in this repo.
- `e2e/`: Playwright tests. `*.test.ts` next to code: Vitest tests.
- `public/`: icons, manifest and service worker.
- `netlify.toml`: Netlify build settings.
