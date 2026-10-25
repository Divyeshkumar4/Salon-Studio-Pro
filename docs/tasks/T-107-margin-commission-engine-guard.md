# T-107 · Engine guard: margin+commission ≥95% must never silently price at 20× cost

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #5) · DEPENDS: — · SIZE: M
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.5

## Why (plain language — the salon owner's stake)
If margin + commission reaches 95% or more (bad data, a typo, or an imported
file), the price formula divides by a tiny leftover sliver and "recommends" a
price ~20× the real cost — and the Fix-All button would apply that absurd price
to the whole menu without the owner noticing. The engine must refuse, loudly.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/pricingCalculations.js:~655-661` — margin formula
  `Price = Base/(1−(M%+C%)/100)` with a divisor floor of 0.05 (FC-03/FC-04:
  `??` nullish — 0 is a VALID promo value, don't "fix" that).
- `src/components/QuickPriceEstimator.jsx` — already FLAGS the ≥95% case in the
  UI (reuse its wording/pattern).
- `src/components/SmartPriceApply.jsx` — Fix-All applies "safe prices"; today it
  would apply the 20× recommendation.
- test-math.js Test 15 (extreme boundaries) + founder-choices edge matrix:
  "margin 95 → divisor floor 0.05, margin 100/120 → clamped, finite" — READ
  THESE FIRST; they are frozen law.

## Rules you must NOT break
- **Frozen-math law**: the engine must NEVER throw, never return NaN/Infinity
  (Test 15, property fuzz assert finiteness — they stay green). Changing what an
  existing assertion MEANS requires an ADR (testing rule 5) — if your fix needs
  that, STOP and report instead.
- UI input clamps stay (they are the first line of defense); this card adds the
  ENGINE-level guard so imported/bypassing data is covered too.
- New behavior = NEW numbered math suite in the same change (testing law).

## Recipe (follow in order; do not improvise)
1. Read Test 15 + the property fuzz's margin cases. Design the guard so finiteness
   assertions keep passing: at M+C ≥95% the engine still computes a finite
   number but marks the result invalid — e.g. adds a flag on the returned
   economics object (`priceWarning: 'margin-commission-degenerate'` or similar)
   and the loss-fixer/recommendation consumers SKIP flagged services.
2. Failing-first: NEW math suite (#33) — for M+C in {95, 99, 100, 120, −10}:
   finite outputs, warning flag present ≥95, absent <95; Fix-All simulation
   skips flagged services (loss count does NOT drop via absurd prices); extend
   property fuzz inputs to include the flag invariant.
3. Implement the flag in `pricingCalculations.js` (single place — no copies in
   components), thread consumers: SmartPriceApply skips + shows "N services
   skipped: margin+commission ≥95% — fix the inputs first"; QuickPriceEstimator
   reuses the same flag.

### Decision default
Default: ≥95% ⇒ flagged-and-skipped everywhere (never auto-applied), UI keeps
its clamps, exactly-95 behaves like 99 (flagged). Do NOT silently clamp the
margin itself — the owner must fix the input knowingly.

## Prove it (definition of done — paste receipts)
1. New suite #33 failing-first (assert on old behavior first, then implement)
   → passing; property fuzz extended and green.
2. `npm test` → exit 0 (paste verdicts incl. suite count bump). 3. `npm run
   build` → clean. 4. `npm run test:ui` → green (skip-toast renders).
5. Browser smoke: set a service to margin 96% (DevTools state edit or import a
   crafted JSON) → Fix-All skips it with the plain-language notice; QuickPrice
   estimator shows the same warning; no 20× price anywhere.

## Stop conditions (never improvise past these)
- Any existing assertion must change MEANING → STOP → report (mini-ADR needed).
- The flag would require touching component-level math (law: math lives only in
  the engine) → STOP.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `fix(pricing): degenerate margin+commission flagged + skipped [T-107]`
  → board DONE → MEMORY → EDGE-CASES burn-down line marked FIXED.
