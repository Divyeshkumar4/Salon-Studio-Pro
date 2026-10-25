# T-109 · Wire prepaid truth into Day Close and P&L (stop double-counting profit)

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #6b) · DEPENDS: T-108 · SIZE: M
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.6

## Why (plain language — the salon owner's stake)
After T-108 builds the honest accounting engine, the screens the owner actually
reads (Day Close, monthly P&L) must USE it: package sales show as "prepaid sold
(liability)" on their own line, and profit counts only delivered work. This is
the card that makes the owner's nightly number TRUE.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/salesAnalytics.js` — `sumSales`/`getSalesList` aggregate every
  sale's `profit` naively (includes prepaid funding rows).
- Day Close + attendance/purchases/P&L views: `src/components/GrowTeamTab.jsx`
  and `src/components/DailyBusinessTab.jsx` (locate the day-summary + monthly
  P&L render blocks; month keys via `todayKey` per T-110 if already landed).
- `src/utils/pricingCalculations.js` — T-108's `classifySale` /
  `recognizedProfitForSale` (this card's engine — verify they exist).
- OverviewTab executive dashboard reads the same aggregates (check whether its
  numbers shift; if yes, include it — say so in the commit).

## Rules you must NOT break
- Math stays in the utils layer; components only render (code-style rule 1).
- Existing math suites stay green — their fixtures don't contain prepaid rows
  (T-108 verified); if a UI test asserted old (wrong) totals, fix it
  deliberately with a comment, never silently.
- Design law (rule 03): new line = token styles, `.nums-tabular` money columns,
  icon+word status; one hero answer per screen stays intact.
- Plain-language law: every accounting term gets a one-line plain meaning
  beside it (ux-dual-mode rule).

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) node — day/month aggregates with a mixed fixture
   (service bills + package sale + redemption) return: revenue split into
   `service revenue` / `prepaid sold (liability)`, profit = recognized only
   (redemption counted once, funding counted zero); (b) vitest — Day Close
   renders the separate "Prepaid sold" line + plain-language tooltip; monthly
   P&L shows "Prepaid liability outstanding" line.
2. Extend `salesAnalytics.js` aggregation to use T-108 classification (single
   place — both tabs consume the same functions; do NOT fork logic per tab).
3. Wire the render: Day Close summary, monthly P&L, (Overview if affected).
   Keep the "outstanding prepaid balance" visible — it already exists as data;
   connect it (ROADMAP: "it already tracks outstanding balances — wire them
   together").

### Decision default
Default presentation: profit line = recognized profit (the honest number,
labelled "Profit (delivered services)"); prepaid sold shown BELOW revenue as
its own neutral line with a one-line explainer ("money received for future
visits — not profit yet"). Do not hide prepaid activity; transparency is the
product.

## Prove it (definition of done — paste receipts)
1. Tests (a)+(b) failing-first → passing (paste).
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:ui` → green. 5. `npm run test:budget` → green (tab code touched).
6. Browser smoke drill: sell ₹5,000 package → Day Close shows it as prepaid
   liability, profit unchanged → redeem a service from it → that service's
   profit appears exactly once; monthly P&L reconciles (sell 3, redeem 2 ⇒
   liability = 1 remaining).

## Stop conditions (never improvise past these)
- T-108 functions absent or renamed (staleness law).
- Honest numbers would break an existing UI test's frozen expectation → fix
  deliberately with explanation in the commit; if it's a MATH suite assertion
  → STOP, report.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(reports): prepaid liability accounting in Day Close + P&L
  [T-109]` → board DONE → MEMORY → EDGE-CASES (burn-down: double-count FIXED).
