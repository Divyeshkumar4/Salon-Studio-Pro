# T-605 · Role-scoped dataAccess seam, schema v4, and price-only engine degradation

> PRIORITY: **P0** · EPIC: Phase 2 E1/E2 (tenancy & math safety) · DEPENDS: T-603 · SIZE: L
> Founding source: ROADMAP Phase 2 Epic 1–2; ARCHITECTURE §4; ADR-0011

## Why (plain language — the salon owner's stake)
When a Stylist or Receptionist signs in, their browser will NOT receive your salon's expenses, product costs, or base salaries. Without updating our math helper and persistence seam first, the app would treat missing costs as `₹0 cost` and falsely show `100% profit` — or crash on missing arrays. This card teaches the app to run cleanly in "price-only mode" when costs are hidden.

## What exists today (anchors — VERIFY EACH before editing)
- `src/utils/storage.js:5,86-148` — `SALON_DATA_SCHEMA_VERSION = 3`, `mergeWithDefaultSalonData` (fills missing `expenses`/`products`/`staff` with starter Example Studio defaults if non-array!).
- `src/utils/test-guards.js:57-58` — pins `SALON_DATA_SCHEMA_VERSION` = `3`.
- `src/utils/pricingCalculations.js` — `calculateServiceEconomics`, `calculateSalonAnalytics` (assumes cost inputs exist).
- `src/services/dataAccess.js` — single persistence seam.

## Rules you must NOT break
- Updating `SALON_DATA_SCHEMA_VERSION` (3 → 4) requires deliberately updating `test-guards.js` `G1` in the SAME change (`EDGE-CASES.md`), while preserving migration from v1/v2/v3 backups!
- NEVER silently overwrite an authenticated `stylist`/`receptionist` local state with starter Example Studio `expenses`/`products` defaults (`mergeWithDefaultSalonData` must respect `roleContext` / `costsRedacted: true`!).
- Do NOT change any math assertion in the 32 frozen suites in `test-math.js` for normal owner mode.
- No UI component imports `storage.js`/`supabaseStorage.js`/`phase2Sync.js` directly (`G8`).

## Recipe (follow in order; do not improvise)
1. Write failing-first tests:
   - `test-math.js` (Test 34): when `salonData.costsRedacted === true` (stylist/receptionist session), `calculateServiceEconomics` returns `costsRedacted: true`, `baseCost: null`, `currentNetProfit: null`, `currentNetMarginPercent: null`, `healthStatus: 'redacted'` — never `₹0 cost` or `100% margin` — and `pricingCalculations` never throws.
   - `test-sync.js`: `mergeWithDefaultSalonData` upgrades v3 payloads cleanly to v4 (`tombstones: {}`, optional `salonMeta`) and never injects default `expenses`/`products`/`staff.monthlyBaseSalary` when `costsRedacted: true`.
2. Bump `SALON_DATA_SCHEMA_VERSION` to `4` in `storage.js` + update `test-guards.js` `G1` check intentionally in the same edit; add `tombstones: {}` defensive merge.
3. Add `costsRedacted` guard to `calculateServiceEconomics` / `calculateSalonAnalytics` in `pricingCalculations.js` (zero effect when `costsRedacted` is falsy).
4. Add `loadTeamSalonContext`, `saveTeamSalonState`, `saveOwnerPrivateEconomics`, and `migrateOwnerBlobIfNeeded` inside `supabaseStorage.js` and expose via `src/services/dataAccess.js` (keeping single-user `user_salons` fallback operational when team tables aren't enabled yet).

### Decision default
Default: keep a feature flag / membership lookup (`isTeamSalonEnabled`) so solo/unmigrated accounts fall back seamlessly to `user_salons` until Phase 2 migration runs.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first Test 34 (`test-math.js`) + `test-sync.js` v3→v4 migration test seen failing → passing.
2. `npm test` → exit 0 (33+ suites + fuzz 4,441+ + G1–G9 + sync).
3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Any of the 32 existing math suites changes values → STOP immediately (regression in owner math).
- `mergeWithDefaultSalonData` drops legacy v1–v3 backup compatibility → STOP.

## Finish line (rule 04 §3)
- Commit `feat(engine): schema v4, role-scoped dataAccess & price-only cost guard [T-605]` → board DONE → MEMORY entry.
