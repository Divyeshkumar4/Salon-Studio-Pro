# T-102 · Restore two-tab sync so two open tabs never overwrite each other

> PRIORITY: **P0** · EPIC: E1 (data-trust repairs, audit item #1 — fix FIRST) · DEPENDS: — · SIZE: L
> Founding source: EDGE-CASES "Known defects" P0; ROADMAP Phase 1 Epic 1.1

## Why (plain language — the salon owner's stake)
The founder habitually keeps two tabs of the app open. Today the tabs don't
listen to each other, so both keep saving their own copy and the last tab to
save silently erases the other tab's work — this can destroy a day of bills.
This is one of the two worst known bugs (P0).

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx:~361` — the app POSTS a message on `BroadcastChannel(SYNC_CHANNEL)`
  on cloud errors, but **no tab ever LISTENS** (`onmessage` handler absent).
- No `window.addEventListener('storage', …)` fallback anywhere in App.jsx.
- `src/utils/phase2Sync.js` — `SYNC_CHANNEL`/`LAST_GOOD_KEY` constants live here;
  `unionById` exists but is dead code (never called).
- `src/services/dataAccess.js` re-exports the sync API (guard G1 pins it).

## Rules you must NOT break
- Cross-tab sync via BroadcastChannel `salon-sync` must never be removed
  (EDGE-CASES "Two tabs of the app open at once is common").
- Persistence only via the dataAccess seam in UI code; server/client clock law:
  client clocks never decide merge order (rule 01 #11).
- Never weaken tests; no new packages; write-ahead local persists first.

## Recipe (follow in order; do not improvise)
1. Failing-first property tests in `src/utils/test-sync.js` (suite exists from
   T-101; if missing → STOP, staleness law): a pure merge function under test —
   two tabs editing DIFFERENT entities converge (no loss); same entity →
   last-write-wins by edit stamp; own-tab messages are ignored (echo guard).
   ≥100 randomized scenarios (entity partitions, orderings, interleavings).
2. Implement the merge as a pure, exported function (e.g. `mergeRemoteSalonData`)
   in `phase2Sync.js` using `unionById`-style per-entity LWW (wire or adapt
   `unionById`; delete it only if you replace it — say which in the commit).
3. In App.jsx: subscribe on mount — `BroadcastChannel(SYNC_CHANNEL).onmessage`
   + `storage` event fallback (private-mode browsers lack BroadcastChannel) →
   merge incoming payload → setState + local persist; ignore messages whose
   `tabId` is our own; teardown on unmount. Debounce re-broadcast to avoid loops.
4. Keep whole-blob local save behavior unchanged (out of scope: delta sync).

### Decision default
Default: per-entity LWW keyed by entity `id` + edit stamp, whole-blob transport.
No CRDTs, no OT — Phase 2 conflict UX handles true races.

## Prove it (definition of done — paste receipts)
1. Failing-first property suite ≥100 scenarios green in `npm test` output.
2. `npm test` → exit 0 (paste verdicts: math, fuzz, guards, sync).
3. `npm run build` → clean. 4. `npm run test:budget` → green (lazy chunks intact).
5. `npm run test:ui` → green (App-level wiring: add a vitest if practical).
6. Browser smoke (the real drill): two tabs open → edit service A in tab 1,
   add a bill in tab 2 → both tabs show BOTH changes after each save; no
   infinite refresh loop; DevTools console clean.

## Stop conditions (never improvise past these)
- T-101's suite/anchors missing (staleness law — do not rebuild from scratch).
- Merge needs schema changes or touching `pricingCalculations.js` → STOP.
- Loop/echo cannot be eliminated in two genuine attempts → BLOCKED + report.

## Finish line (rule 04 §3)
- Commit `fix(sync): two-tab listener + per-entity LWW merge [T-102]` → board
  DONE → MEMORY entry → traps (there will be some — record them) → EDGE-CASES.
