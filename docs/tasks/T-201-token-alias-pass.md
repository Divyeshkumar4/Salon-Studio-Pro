# T-201 · Design v2 alias pass — re-point tokens, instant reskin, zero JSX changes

> PRIORITY: P1 · EPIC: E2 (Design System v2, step 1 of DESIGN-SYSTEM §8) · DEPENDS: — · SIZE: S
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2; DESIGN-SYSTEM.md §8.1

## Why (plain language — the salon owner's stake)
The founder rejected the old gold-on-black look and picked "Graphite/Paper"
(Linear-style, calm indigo accent). The fastest safe first step: the app's color
TOKENS (named variables in one CSS file) get re-pointed to the new palette —
the whole app re-skins instantly with ZERO risk of breaking any screen logic,
because no component is touched.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/index.css` `:root` — v1 tokens still live: `--brand: #e5b842` (gold,
  ~line 160), v1 surface/text/semantic tokens; `.light` block with v1 values;
  ~412 `html.light` substring-override rules (do NOT touch those in this card).
- `docs/DESIGN-SYSTEM.md` §1–2 — the exact v2 token values to install
  (Graphite dark defaults, Paper light, indigo `#5e6ad2`).
- Guard G6 asserts design tokens exist in index.css (focus ring, touch target,
  chart ramp, nums-tabular) — keep all those names alive.

## Rules you must NOT break
- **Token NAMES stay; only VALUES change** (components reference names). New v2
  token names from §1 may be ADDED (e.g. `--brand-hover`), never renamed away.
- The 412 `html.light` overrides are T-205's job — this card must not delete
  them (they'll look wrong-ish in light mode until T-205; that's expected and
  temporary — dark is the default mode).
- One PR-sized change: index.css only (+ DESIGN-SYSTEM notes if a value had to
  deviate — explain any deviation in the commit, don't do it silently).
- `prefers-reduced-motion`, `.focus-ring`, `.nums-tabular`, `--touch-target`,
  `--chart-1…5` all survive (guard-asserted).

## Recipe (follow in order; do not improvise)
1. Snapshot "before": screenshot every tab in dark + light (browser, 390px
   mobile width AND desktop) into `docs/releases/` (or temp folder noted in
   MEMORY) — the QA before/after law.
2. In `src/index.css` `:root`: set v1 token values to the v2 Graphite values
   per DESIGN-SYSTEM §1 (surfaces #08090a/#0f1011/#16171a/#1f2023, text
   #f7f8f8/#8a8f98/#62666d, borders, semantics #4cb782/#f2c94c/#eb5757,
   brand #5e6ad2 + add hover/deep/soft/text variants, focus ring indigo).
3. In the `.light` token block: apply §2 Paper values for the SAME names.
4. Grep index.css for remaining hardcoded `#e5b842` in rules (e.g. focus
   outlines ~lines 103/112, borders ~348) → re-point those selectors to
   `var(--…)` tokens (CSS file edits are allowed here; the hex-in-JSX purge is
   T-202…204).

### Decision default
Default: install §1/§2 values verbatim. Any contrast concern → note it in the
commit + MEMORY; do NOT invent different hex values (spec changes go through
DESIGN-SYSTEM.md edits, not code comments).

## Prove it (definition of done — paste receipts)
1. `npm test` → exit 0 (guard G6 token checks green — paste them).
2. `npm run build` → clean. 3. `npm run test:budget` → green.
4. `npm run test:ui` → green.
5. Browser smoke: every tab in dark mode (default) — no unstyled flashes, gold
   is GONE, indigo accents only; take after-screenshots; founder preview link
   (`npm run preview`) shared for a first look.

## Stop conditions
- Components reference token names that don't exist in index.css after the
  change (find them via build errors — fix by KEEPING the old name as an alias).
- Light mode looks broken beyond "temporary override weirdness" (e.g.
  unreadable text) → stop and reassess §2 values with the founder.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(design): v2 Graphite/Paper token alias pass [T-201]` → board
  DONE → MEMORY (with screenshot links) → EDGE-CASES if traps found.
