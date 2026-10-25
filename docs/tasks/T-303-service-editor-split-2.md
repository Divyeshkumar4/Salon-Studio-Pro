# T-303 · Split the service editor, stage 2 — Recipe + Matrix stages, lazy-load the editor

> PRIORITY: P2 · EPIC: E3 (UX flow debt) · DEPENDS: T-302 · SIZE: M
> Founding source: ROADMAP Phase 1 Epic 3; ADR-0005 (code-splitting pattern)

## Why (plain language — the salon owner's stake)
Finish the surgery: the consumable-recipe and hair-length-matrix sections
become their own stages, and the whole editor loads only when opened — the
services list opens faster on cheap phones, and every piece of the editor is
small enough for any AI to work on safely.

## What exists today (anchors — VERIFY EACH before editing)
- `src/components/modals/serviceEditor/` — T-302's staged sections (verify).
- Recipe/Matrix logic still inside the (now smaller) AddEditServiceModal or its
  twin modals: `HairLengthMatrixModal.jsx` (679 lines), recipe/consumables
  section (locate within the editor).
- ADR-0005 lazy pattern + `TabLoadFallback` skeleton (DESIGN-SYSTEM §6).

## Rules you must NOT break
- Same as T-302: zero behavior change; characterization tests are the net.
- Lazy chunk ≤180KB gz (budget gate); skeleton on load (no layout jump).
- No new packages; tokens only.

## Recipe (follow in order; do not improvise)
1. Extend characterization tests to cover recipe + matrix save payloads.
2. Extract `RecipeFields` + `MatrixFields` stages (same presentational pattern
   as T-302; matrix keeps its data-shape contract exactly — it feeds the
   engine's multiplier math).
3. Make AddEditServiceModal lazy-load from ServicesTab (`React.lazy` +
   Suspense + skeleton), mirroring the tab-splitting pattern.
4. Confirm the editor's total split: no file >800 lines in the editor folder.

### Decision default
Default: stages order = Identity → Timing → Pricing → Recipe → Matrix (founder
can reorder later; order is a one-line config in the controller).

## Prove it (definition of done — paste receipts)
1. Tests green (paste summary — characterization suite + additions).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget` →
   green — paste the Services/editor chunk rows before vs after (the point of
   the card: services list chunk SHRINKS). 5. `npm run test:ui` → green.
6. Browser smoke: full edit journey incl. recipe quantities + length matrix
   save/load; network throttle: editor opens with skeleton, no jank; add new
   service with recipe.

## Stop conditions
- T-302 not DONE (dependency).
- Matrix data shape would change (feeds frozen math — STOP if unavoidable).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(services): Recipe+Matrix stages, lazy editor [T-303]` →
  board DONE → MEMORY (before/after chunk sizes) → EDGE-CASES.
