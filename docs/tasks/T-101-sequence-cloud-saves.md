# T-101 · Sequence cloud saves so an older save can never land after a newer one

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #7) · DEPENDS: — · SIZE: M
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.7

## Why (plain language — the salon owner's stake)
When the app saves to the cloud, an older save can arrive AFTER a newer one and
quietly erase recent bills from the cloud copy — a "slow letter arriving after a
fast one" problem. Fixing this is also the foundation for fixing the login
data-loss bug (T-103) and the outbox (T-402).

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx:~341` — debounced cloud-save effect calling `saveCloudSalonData`.
- `src/App.jsx:~285, ~1361, ~1387` — other `saveCloudSalonData` call sites.
- `src/utils/supabaseStorage.js` — `saveCloudSalonData` has no sequencing: two
  in-flight saves can resolve out of order (last writer wins at the server).
- `src/utils/phase2Sync.js` — sync helpers home (`isCloudNewer`, `unionById`…).

## Rules you must NOT break
- Persistence imports only via `src/services/dataAccess.js` in UI code (rule 01).
- No new npm packages. No schema changes. Never weaken a test (rule 02 §4).
- Local persist stays BEFORE any network op (write-ahead local law).

## Recipe (follow in order; do not improvise)
1. **Create the sync property-test suite** `src/utils/test-sync.js` (node, no
   browser): a tiny harness with a fake async cloud store whose writes can be
   delayed/reordered. Wire it into `package.json` `test` and `prebuild` chains
   (after test-guards). This suite is the home for ALL Phase 1 sync property
   tests (T-102, T-103, T-402 extend it).
2. Write the failing test: fire save(payload v1) then save(payload v2); make the
   v1 network write resolve LAST; assert the cloud ends with v2 (currently fails).
3. Implement single-flight sequencing in `supabaseStorage.js` (or a small helper
   re-exported through the seam): one in-flight save promise; newer payloads
   supersede queued ones; an older completing write can never overwrite a newer
   payload (sequence check before write). Keep the existing exported names.
4. Route all App.jsx call sites through the sequenced path (via the seam).

### Decision default
Default: coalescing single-flight where only the NEWEST payload is ever written.
Do not build version vectors — Phase 2 territory.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first test in `src/utils/test-sync.js` (interleaved saves, newest
   wins; ≥50 randomized orderings via the property harness).
2. `npm test` → exit 0, paste verdict lines (now includes the sync suite).
3. `npm run build` → clean, paste the "built in" line.
4. `npm run test:budget` → green (import graph barely changes; confirm).
5. Browser smoke: sign in, edit prices twice quickly, reload from another
   browser profile signed in to the same account → newest edit survives.

## Stop conditions (never improvise past these)
- Anchors don't match (another AI may have restructured App.jsx effects).
- Making the test pass requires touching `pricingCalculations.js` or weakening
  any existing assertion → STOP.
- Two genuine failed attempts at the sequencing step → BLOCKED + report.

## Finish line (rule 04 §3)
- Commit `fix(sync): single-flight cloud saves, newest payload wins [T-101]` →
  board DONE → MEMORY entry → traps → EDGE-CASES.md.
