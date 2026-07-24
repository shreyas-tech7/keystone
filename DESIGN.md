# Keystone — Design System

> Written before the UI. This is the contract the interface is built against.
> The name: a *keystone* is the wedge at the top of an arch that locks every other
> stone in place. Keystone is the one place your day holds together.

## Concept

A calm, structured daily workspace — not a marketing page. The interface should feel
like a well-made paper planner: quiet surfaces, generous spacing, one warm accent that
does all the expressive work. You open it every morning; nothing should shout.

**Layout concept — "The Ledger."** A fixed left rail (brand + navigation + account),
a focused main column with a comfortable reading measure, and a light top bar carrying
the section title, a quick-add, and the ⌘K hint. Content breathes; structure is legible
at a glance.

**Signature element — the habit streak.** Effort concentrates here: a GitHub-style
contribution grid + a streak ring rendered in the amber→evergreen scale, with a small,
satisfying check-off interaction (disabled under `prefers-reduced-motion`). The "Today"
dashboard is the second focal point. Everything else stays deliberately quiet.

## Color

Deliberately **not** Tailwind slate-and-blue, and deliberately **not** the three
AI-default looks (cream + serif + terracotta; near-black + neon; hairline newspaper).
The anchor is a deep **evergreen** primary with a single warm **amber** accent, on a
cool oat-neutral paper — warm enough to be inviting, cool enough to avoid "cream."

### Named palette (6)

| Token       | Light            | Dark             | Role |
|-------------|------------------|------------------|------|
| `paper`     | `#F4F6F2`        | `#121613`        | app background (cool oat / deep charcoal-green) |
| `surface`   | `#FFFFFF`        | `#1A201C`        | cards, panels, inputs |
| `ink`       | `#1B2420`        | `#E8EDE8`        | primary text (warm near-black / soft) |
| `evergreen` | `#1F6B5C`        | `#3E9E8A`        | primary: actions, active nav, focus, brand, "done" |
| `amber`     | `#D9982B`        | `#E9B24A`        | accent: streaks, highlights, "in-progress" (used sparingly) |
| `sage`      | `#DCE4DD`        | `#2A322D`        | borders, muted surfaces, dividers |

Derived text tone `muted` = ink at ~60% (secondary text, placeholders).

### Functional colors

- **Priority** — low `#5B8A80` (calm teal), medium `#D9982B` (amber), high `#C2543C` (clay-rust).
- **Status** — todo = sage/muted, in-progress = amber, done = evergreen.
- **Feedback** — success = evergreen, danger = `#C2543C`, focus ring = evergreen.

All colors are exposed as CSS variables in `:root` / `.dark` and mapped to named Tailwind
utilities (`bg-paper`, `text-ink`, `text-evergreen`, `ring-evergreen`, …). No raw hex in
components.

## Typography

Deliberate pairing chosen for daily legibility with a little structural character:

- **Display / headings — Space Grotesk.** Geometric, faintly technical; gives the brand
  and section headers spine without being loud. (`--font-display`)
- **Body / UI — Inter.** The workhorse; chosen precisely because it stays comfortable at
  small sizes read every day. (`--font-body`)
- **Numeric / mono — JetBrains Mono.** Tabular figures for streak counts, timers, metrics.
  (`--font-mono`)

Loaded via `next/font/google` (self-hosted at build, no layout shift).

Scale: display uses tight tracking; body 15–16px base, 1.6 line-height for long text
(notes/markdown). Numbers that update live (timer, streak) use mono tabular figures so
they don't jitter.

## Motion & shape

- Radius: `--radius` = 12px cards, 8px controls, full for pills/avatars.
- Shadows: soft, low-contrast (`0 1px 2px`, `0 4px 16px` on raised menus). No heavy drops.
- Motion: 150–200ms ease for hovers/checks; a single celebratory streak pulse on habit
  check-off. **All motion is wrapped so `prefers-reduced-motion: reduce` disables it.**

## Quality floor (non-negotiable)

- Responsive from 360px mobile → desktop; the left rail collapses to a bottom/hamburger nav on mobile.
- Visible keyboard focus on every interactive element (`:focus-visible` evergreen ring).
- Real empty states ("Add your first task"), skeleton loading states, and error messages
  that say what happened and what to do next — never a blank box or a bare "Error."
