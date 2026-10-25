# T-112 · Kill the "All 74 services" lie and StrictMode double side-effects

> PRIORITY: P2 · EPIC: E1 (data-trust repairs, audit item #8c) · DEPENDS: — · SIZE: S
> Founding source: EDGE-CASES "Known defects" P2/P3; ROADMAP Phase 1 Epic 1.8

## Why (plain language — the salon owner's stake)
On an EMPTY menu the backup/sync status proudly says "All 74 services synced" —
the factory fallback number, not the owner's real (zero) count. It's a small
lie that erodes trust exactly when the owner cleared their menu on purpose.
Separately, a React strictness quirk double-fires some counters/toasts in
development — confusing and occasionally duplicating notifications.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `|| 74` fallback expressions in `src/components/modals/BackupModal.jsx` and
  `src/components/Navbar.jsx` (grep `74` — the audit names both files).
- Impure setState updaters: toast/counter side effects INSIDE state-updater
  functions (grep App.jsx updaters calling toast/setCount-like effects; audit:
  "toasts/counters inside updaters duplicate in StrictMode dev double-invoke").

## Rules you must NOT break
- Do not break the REAL fallback purpose: count must come from actual state
  (`salonData.services.length`) — if state is genuinely unavailable show
  "count unknown", never 74.
- Purity fix must not change behavior in production (StrictMode double-invoke
  only manifests in dev) — pure refactor + tests.
- No reformatting of untouched code (clean-diffs hygiene).

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) vitest — BackupModal/Navbar with EMPTY services
   array renders "0 services" (or "count unknown"), never 74; (b) vitest —
   updater purity: invoke the updater function twice with same args (StrictMode
   simulation) → side-effect count does NOT double.
2. Replace `|| 74` with the real length (or explicit unknown state).
3. Move side effects out of updaters: effects fire in event handlers /
  useEffect, updaters stay pure `(prev) => next`.

### Decision default
Default copy: empty menu shows "0 services". No other copy redesign.

## Prove it (definition of done — paste receipts)
1. Tests failing-first → passing (paste).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:ui` green.
5. Browser smoke (dev mode): clear menu → backup/sync line says 0; toast fires
   exactly once per action.

## Stop conditions
- The `74`s are load-bearing somewhere unexpected (used as ID/flag) → report.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `fix(ui): real service counts + pure updaters [T-112]` → board DONE →
  MEMORY → EDGE-CASES.
