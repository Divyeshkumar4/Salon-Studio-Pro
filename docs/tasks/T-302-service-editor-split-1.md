# T-302 · Split the 2,060-line service editor, stage 1 — Identity · Timing · Pricing

> PRIORITY: P2 · EPIC: E3 (UX flow debt) · DEPENDS: — · SIZE: L
> Founding source: ROADMAP Phase 1 Epic 3 "service editor surgery"; ADR-0005 pattern

## Why (plain language — the salon owner's stake)
The service editor is a 2,060-line mega-file — slow to load on cheap phones,
easy for AIs to break, and it opens modals INSIDE modals. Stage 1 splits it
into clear staged sections (Identity → Timing → Pricing) so editing feels like
steps, not a wall. (Recipe + Matrix follow in T-303.)

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/components/modals/AddEditServiceModal.jsx` — 2,060 lines, monolithic,
  modal-in-modal usage inside.
- ServicesTab + App.jsx wire its open/save callbacks (verify prop contract).
- Budget law: modals can lazy-load inside the Services tab chunk (ADR-0005).

## Rules you must NOT break
- ZERO behavior change: same fields, same validations, same save payload —
  this is structure surgery, not redesign (receipt = unchanged test:ui + a
  manual edit journey identical to before).
- Props contract to parent unchanged (same callbacks, same data shapes).
- No new packages; React 19 idioms; every new component file focused (<500
  lines each target).
- T-203 (if landed) already tokenized this file — do not regress hex (T-206
  guard may be live).

## Recipe (follow in order; do not improvise)
1. Before: vitest baseline — if the modal lacks component tests, write
   characterization tests FIRST (render with a fixture service; assert key
   fields + save payload shape). These are the safety net for the split.
2. Extract staged sections: `IdentityFields`, `TimingFields`, `PricingFields`
   (folder `src/components/modals/serviceEditor/`): pure presentational
   components receiving value + onChange props; ALL state stays in the parent.
3. Parent becomes a staged controller (visible stage, next/back); stage 1 keeps
   all existing fields reachable (no feature loss — verify against the
   characterization tests).
4. Kill modal-in-modal where the split makes it unnecessary (inline expansion
   instead) — only within Identity/Timing/Pricing scope.

### Decision default
Default: stages are visual steps (all data in one draft object), NOT wizard
gates (no forced per-stage validation blocking); save validates as today.

## Prove it (definition of done — paste receipts)
1. Characterization + new tests green (paste vitest summary).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget` →
   green (Services chunk row — paste). 5. `npm run test:ui` → green.
6. Browser smoke: edit an existing service end-to-end (every field you can
   reach before must be reachable + save identical); add a new service; both
   on mobile width.

## Stop conditions
- The file's structure doesn't match anchors (already refactored?) → staleness.
- A section is so entangled it can't extract without behavior change → do the
  extractable subset, report the rest for T-303 re-planning.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(services): staged service editor — Identity/Timing/Pricing
  [T-302]` → board DONE (T-303 READY) → MEMORY → EDGE-CASES.
