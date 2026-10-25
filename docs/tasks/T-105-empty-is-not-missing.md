# T-105 · Empty is not missing — stop "Clear menu" from resurrecting the demo salon

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #3) · DEPENDS: — · SIZE: S
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.3

## Why (plain language — the salon owner's stake)
If the owner clears their service menu (or deletes all staff / products /
expenses) and reloads, the app thinks "empty means the data is missing" and
refills 74 demo services (and demo staff — silently changing labor-cost math).
An owner who cleared their menu sees a stranger's salon come back to life.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/storage.js:~25` — `cloneArrayOrDefault(sourceArr, defaultArr)`:
  treats ANY empty array as missing and returns the DEFAULT array clone.
- `src/utils/storage.js:~87–90` — used for `expenses`, `staff`, `products`,
  `services` inside the merge path.
- `src/data/defaultSalonData.js` — the 74-service factory catalog (FC-08).

## Rules you must NOT break
- `mergeWithDefaultSalonData` must stay defensive: genuinely missing/undefined/
  wrong-type fields still fall back to defaults; never crash on old schemas
  (rule 01 #14). Only the EMPTY-ARRAY case changes.
- The 74 default services still ship to brand-new users (first run unchanged —
  verify onboarding isn't broken by this).
- No schemaVersion bump needed (shape unchanged) — if you find yourself bumping
  it, STOP and reconsider.
- Never weaken tests; guard G1 asserts merge restores 74 services for `{}` —
  that must still pass (empty OBJECT ≠ empty ARRAY).

## Recipe (follow in order; do not improvise)
1. Failing-first test (extend test-guards G-suite or test-sync): merge a payload
   with `services: []` (and each other array) → stays EMPTY after merge, AND a
   second merge round-trip keeps it empty (simulates save → reload → merge).
   Also: `{}` input still restores all 74 (guards the new-user path).
2. Change `cloneArrayOrDefault` semantics: `Array.isArray(sourceArr)` → clone
   AS-IS (empty stays empty); only non-array/undefined falls back to defaults.
3. Grep every `cloneArrayOrDefault` caller for other empty-means-default
   assumptions; list what you find in the commit message.

### Decision default
Default: no confirmation dialog on empty arrays (the owner already chose to
clear). Onboarding demo-data choice is Phase 3's wizard (T-301 series) — do not
build it here.

## Prove it (definition of done — paste receipts)
1. Failing-first test seen failing → passing (paste).
2. `npm test` → exit 0 (paste verdicts — math suite 8/5-style merge tests must
   stay green; if an existing assertion encodes the OLD empty-resurrect
   behavior, that is a meaning change → STOP, report for a mini-ADR).
3. `npm run build` → clean.
4. Browser smoke: clear the whole menu → reload → still empty, empty-state UI
   shows (if it doesn't, note it — Phase 3 handles empty states); brand-new
   profile → 74 demo services still preload; delete all staff → reload → staff
   stays empty; Overview numbers render (blended fallback per edge matrix).

## Stop conditions (never improvise past these)
- An existing frozen test asserts empty-array→defaults resurrection → STOP,
  report (needs deliberate assertion change + founder note).
- Merging `{}` no longer restores defaults (regression) → revert approach.

## Finish line (rule 04 §3)
- Commit `fix(data): empty arrays survive merge — empty ≠ missing [T-105]` →
  board DONE → MEMORY entry → traps → EDGE-CASES.
