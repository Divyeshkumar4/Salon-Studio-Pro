# T-512 · Route ALL billing math through the engine — kill component drift

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: — · SIZE: M
> Founding source: AUDIT-2026-10-25-UIUX (MON-1) — violates AGENTS invariant #3

## Why (plain language — the salon owner's stake)
The pricing engine is the company's crown jewel, tested by 4,041 automated
checks — but parts of the bill screen quietly re-do the math by hand
(discounts, tax back-out, commission splits). Hand math drifts; drifted math
charges wrong money. One source of truth: every rupee the UI shows comes from
the engine.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/DailyBusinessTab.jsx:348` — `Math.round(billSubtotal * (1 - effDiscount / 100))` (discount apply).
- `src/components/DailyBusinessTab.jsx:384` — `net = billTotal / (1 + taxRate / 100)` (inclusive-tax back-out).
- `src/components/DailyBusinessTab.jsx:397` — `commSum += net * share * (commissionPercent / 100)` (commission split).
- ~240 `Math.*` sites across components total (audit sweep) — the three above are the money-critical core; sweep registers the rest by priority.
- `src/utils/pricingCalculations.js` — the sanctioned engine (2,226 lines, 32 suites).

## Rules you must NOT break
- Test-first law: every extracted helper gets a failing-first test pinning CURRENT engine-visible behavior (bug-for-bug first; genuine discrepancies become their own register row + founder note, NOT silent fixes).
- Engine exports are ADDITIVE (new pure helpers); existing suites untouched.
- No UI redesign here — pure seam extraction; T-502's rebuild then calls the helpers.
- If engine and component DISAGREE on a computed value → STOP that site; log the pair to MEMORY/register (potential real bug; founder informed) — do not pick a winner silently.

## Recipe (follow in order; do not improvise)
1. For each anchor site: write the failing-first test (component value === engine-helper value for seeded inputs; see it fail for the right reason — helper missing).
2. Add pure helpers to `pricingCalculations.js` (e.g. `applyBillDiscount`, `backOutInclusiveTax`, `splitStylistCommission`) implementing exactly the engine's semantics.
3. Replace the three component sites with engine calls; rerun; parity test green.
4. Sweep the remaining money-critical `Math.*` sites from the audit register (prioritized list); same loop per site; non-money sites (layout percentages etc.) are OUT of scope — leave them.
5. Property-test: extend `test-properties.js` with randomized discount/tax/commission triples asserting component-path === engine-path (if component path is now engine path, assert engine + a render-level smoke).

### Decision default
Default: parity-first (behavior unchanged this card); discrepancies logged, fixed only in a follow-up with founder visibility. Escalate only if a discrepancy is a live wrong-money bug (then it's P0-law, immediate).

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first tests: the three new engine helpers + parity asserts (seen failing → passing).
2. `npm test` exit 0 — math/fuzz suites must still pass UNTOUCHED (paste verdicts; any math-suite change = STOP).
3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill: finalize a bill with 10% discount + GST settings + 2-stylist split; every shown number traces to engine helpers (spot-check via console helper or test double); total unchanged vs pre-change run on the same seed.

## Stop conditions (never improvise past these)
- Engine/component value mismatch → STOP that site (discrepancy log; founder note).
- Frozen suite would need editing → STOP (never weaken).
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `refactor(engine): billing math seam — components call engine only [T-512]` → board DONE → MEMORY → EDGE-CASES.
