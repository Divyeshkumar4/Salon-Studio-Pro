# T-108 · Prepaid accounting engine — package/membership sales are not same-day profit

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #6a) · DEPENDS: — · SIZE: L
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.6

## Why (plain language — the salon owner's stake)
Today, selling a ₹5,000 prepaid package books ₹5,000 as profit TODAY, and every
redemption then books full service profit AGAIN — so Day Close and monthly P&L
tell the owner they earned money they haven't. Correct accounting: the ₹5,000 is
a promise (liability); real profit is recognized only as services are delivered.
Wrong profit numbers = wrong prices = the whole product's soul is lying.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/components/GrowTeamTab.jsx:~123, ~310` — selling a membership/package
  creates a sale row with `items[0].serviceId = 'membership-<id>'` or
  `'package-<id>'` and `profit = full price` (same-day full profit).
- `src/utils/salesAnalytics.js` — sale aggregation home (`todayKey`, `sumSales`,
  `getSalesList`); profit currently sums every sale's `profit` field.
- `src/utils/opsExtended.js` — tracks memberships/packages/gift cards INCLUDING
  outstanding balances (redemptions/validity) — the redemption truth source.
- `src/utils/pricingCalculations.js` — the only home for money math (law).

## Rules you must NOT break
- ALL new accounting math lives in `pricingCalculations.js` (or
  salesAnalytics/opsExtended for pure aggregation — but NO math in components).
- New numbered math suite in the same change; existing suites stay green
  unchanged (their fixtures use plain service sales — verify).
- No schema change: work with existing sale rows + opsExtended records
  (schemaVersion bump = STOP and report).
- History stays honest: don't rewrite old sale rows; classification happens at
  read/report time.

## Recipe (follow in order; do not improvise)
1. Failing-first: NEW math suite (#34): `classifySale` →
   `prepaid_funding|prepaid_redemption|service_sale|gift_card` from row shape
   (`serviceId` prefixes `membership-`/`package-`/`gift-` — verify exact
   prefixes in code first); `recognizedProfitForSale(sale)` → 0 for funding
   rows, computed profit for delivered services; outstanding liability =
   sold − redeemed reconciles against opsExtended balances for ≥20 randomized
   scenarios (sell, partially redeem, expire, void).
2. Implement pure functions in `pricingCalculations.js`; extend property fuzz
   (classification total + liability ≥ 0 + reconciliation invariants).
3. NO report/UI wiring in this card — that is T-109 (keep blast radius small;
   the functions land unused-but-tested, consumers next).

### Decision default
Default accounting model: funding = liability (no revenue, no profit at sale);
redemption of a package service = recognize that service's real profit at bill
time; expiry = liability releases with NO profit event; gift card sale behaves
the same (liability until redeemed). Consult founder ONLY if you discover a
legal/regulatory nuance (you won't — this is management accounting, not tax).

## Prove it (definition of done — paste receipts)
1. Suite #34 failing-first → passing; fuzz extension green (paste counts).
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:ui` → green (no component change expected — run to be sure).

## Stop conditions (never improvise past these)
- Redemption data needed for reconciliation doesn't exist in opsExtended →
  STOP, report what's missing (changes the design).
- Any existing suite's expected profit numbers shift because fixtures contain
  prepaid rows → report (deliberate fixture fix with explanation, not silent).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(pricing): prepaid liability classification engine [T-108]` →
  board DONE (T-109 becomes READY) → MEMORY → EDGE-CASES.
