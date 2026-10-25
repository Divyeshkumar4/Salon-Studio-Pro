# T-207 · Shared print template + token-sourced confetti (the colors refactors can't see)

> PRIORITY: P2 · EPIC: E2 (step 4 of §8 — the invisible-literals step) · DEPENDS: T-201 · SIZE: M
> Founding source: EDGE-CASES "New landmines": confetti palettes (App.jsx) and
> `window.open` print-document HTML strings are INVISIBLE to token refactors.

## Why (plain language — the salon owner's stake)
Two places hide colors from the design system: the printed rate cards (built as
HTML strings in `window.open`) and the celebration confetti (hardcoded
palettes). A theme change never reaches them — the owner prints a gold-accented
card after the app went indigo. This card moves both to shared modules that
READ the live tokens, so print and celebration always match the brand.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx` — `canvas-confetti` calls with inline palette arrays (grep
  `confetti(`).
- Print documents: `window.open` + HTML-string builders in components (grep
  `window.open` in `src/components/`) — rate cards / exports.
- `src/index.css` `@media print` + `.no-print` — the CSS-side print law that
  must survive (guard-adjacent; rule 03 §9).
- `src/utils/pricingCalculations.js` — NOT touched (math only).

## Rules you must NOT break
- `.no-print` behavior on screens unchanged; printed output CONTENT unchanged —
  only its color source changes (neutral print palette per DESIGN-SYSTEM §6:
  "print documents use their own fixed neutral palette from a shared template
  module").
- Confetti stays `canvas-confetti` (no new animation packages); motion law
  (restraint, `prefers-reduced-motion`) respected — confetti only fires on the
  existing celebratory moments.
- No inline HTML-string palettes left behind (that's the point).

## Recipe (follow in order; do not improvise)
1. Create `src/utils/printTemplate.js` (name may follow repo conventions):
   one exported builder that wraps print content in the shared neutral
   document skeleton (fonts, spacing, table styles, print tokens — a FIXED
   print palette defined ONCE here; print is paper-medium, not screen-theme).
2. Create `src/design/tokens.js` (JS mirror of the live CSS tokens — read via
   `getComputedStyle` at runtime or export the canonical hex constants ONCE and
   have index.css documented as its twin; choose ONE source and say which in
   the commit): export `brandRamp`, `semanticColors`, `confettiPalette()`.
3. Failing-first guards: extend test-guards with a check that (a)
   `printTemplate.js` exists and no `window.open` call site builds its own
   `<style>`/color strings (grep-based, allowlist-free), (b) App.jsx confetti
   calls source colors from `tokens.js` (no hex arrays inline).
4. Migrate all `window.open` print builders to the template; migrate confetti
   palettes to `confettiPalette()`.

### Decision default
Default: tokens.js holds the canonical constants and a comment in index.css
points to it (one source, two consumers: CSS + JS). Print palette is
intentionally NEUTRAL (black on white + brand accent for the logo strip only).

## Prove it (definition of done — paste receipts)
1. New guard checks failing-first → passing (paste).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget` →
   green (paste — new module is tiny but verify). 5. `npm run test:ui` → green.
6. Browser smoke: print-preview a rate card (Ctrl+P → correct neutral styling,
   `.no-print` elements absent); trigger the Fix-All success confetti → colors
   are indigo/semantic, not gold; DevTools offline → print still works.

## Stop conditions
- A print builder contains non-trivial layout logic per screen → migrate the
  PALETTE only in that case, note the layout refactor as a future card.
- Print output must change beyond colors (founder-visible layout shifts) →
  STOP, report with screenshots.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(design): shared print template + token confetti [T-207]` →
  board DONE (unblocks T-206's clean baseline) → MEMORY → EDGE-CASES.
