# T-202 · Purge hardcoded colors, chunk A — app chrome + shared modals

> PRIORITY: P1 · EPIC: E2 (Design System v2, step 2 of §8) · DEPENDS: T-201 · SIZE: M
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2; audit: ~494 hex literals in 29 JSX files

## Why (plain language — the salon owner's stake)
~494 raw color codes are written directly into screen files. They ignore the
design tokens, so every future theme change (like the one we just did) leaves
them stranded in the old look. Purging them = every screen obeys the one source
of color truth. Chunk A = the frame everyone sees on every screen (nav, toasts,
settings) so the improvement is immediately visible.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Hardcoded hex/rgba in JSX: count yours first — run
  `grep -rno '#[0-9a-fA-F]\{3,8\}' src/components --include=*.jsx | wc -l`
  (audit baseline: ~494 total across 29 files).
- Chunk A files (app chrome + shared): `App.jsx`, `Navbar.jsx`, `Sidebar.jsx`,
  `Toast.jsx`, `CommandPalette.jsx`, `MobileBottomNav.jsx` (in `mobile/`),
  `ErrorBoundary.jsx`, `SettingsModal.jsx` (~31), `AuthModal.jsx`,
  `ConfirmDeleteButton.jsx`, `SalonLogo.jsx`.
- Token reference: DESIGN-SYSTEM §1–2 (mapping is 1:1 — slate surfaces →
  `--bg-surface-*`, gold/rose accents → `--brand`/semantics, etc.).

## Rules you must NOT break
- Tokens ONLY in JSX (rule 03 §1): replace inline hex/rgba with `var(--…)` or
  Tailwind classes mapped to the custom scale. NO new hex.
- Do not restyle/redesign — this is a 1:1 translation pass; visual output in
  dark mode stays equivalent (colors may shift only where v2 intentionally
  changed them via T-201).
- Don't touch chunk B/C files (services cluster, operations cluster — next
  cards). Don't reformat untouched lines (clean diffs).
- 44px targets + `.focus-ring` on anything you touch that's interactive.

## Recipe (follow in order; do not improvise)
1. Record your chunk's before-count (grep above, filtered to chunk A files).
2. File by file: replace hex/rgba with token vars (indigo for actions only,
   semantics for status, ink for money — rule 03 §§2–3).
3. After-count = 0 for chunk A files (paste both numbers in the receipt).
4. Screenshots before/after each screen (dark default) for the release notes.

### Decision default
Default: nearest-token mapping (§1–2); when nothing fits, use the closest
semantic token and note it in the commit — do NOT create one-off hex.

## Prove it (definition of done — paste receipts)
1. Grep count for chunk A = 0 (paste command + number).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget`
   → green (paste chunk rows). 5. `npm run test:ui` → green.
6. Browser smoke: nav/toasts/palette/settings/auth in dark + light; screenshot
   set attached (before/after side-by-side).

## Stop conditions
- A file's colors encode MEANING you can't map (e.g. a chart with 12 series) →
  map what's clear, leave the rest, note it for T-207 (charts/print/confetti).
- T-201 not DONE (dependency).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(design): purge hardcoded hex — chrome + shared modals
  [T-202]` → board DONE → MEMORY (before/after counts) → EDGE-CASES.
