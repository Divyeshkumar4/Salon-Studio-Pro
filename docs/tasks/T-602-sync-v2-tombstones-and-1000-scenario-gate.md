# T-602 · Sync Engine v2 Risk Gate: deletion tombstones, config merge & 1,000-scenario fuzz

> PRIORITY: **P0** · EPIC: Phase 2 E3 (sync contract — ships BEFORE any team UI) · DEPENDS: T-601 · SIZE: L
> Founding source: ROADMAP Phase 2 Epic 3 ("1,000-scenario property suite is the phase's risk gate and ships BEFORE any team UI"); EDGE-CASES.md ("deletions resurrect until tombstones")

## Why (plain language — the salon owner's stake)
Right now, if two staff devices work offline and one deletes a wrong service or bill, the other device brings it back when syncing. And if two people edit salon settings at once, one overwrites the other silently. Before we let a whole team use the app together, we prove the sync brain handles 1,000 messy real-world team scenarios without losing or resurrecting anything.

## What exists today (anchors — VERIFY EACH before editing)
- `src/utils/phase2Sync.js` — `unionById`, `mergeRemoteSalonData`, `resolveHydration`, `drainOutbox` (no deletion tombstones yet; non-array objects do whole-object replacement).
- `src/utils/test-sync.js` — `Suite S1`–`S6` (32 checks, 150 two-tab + 120 login + 120 outbox storm scenarios).
- `src/services/dataAccess.js` — re-exports sync functions to `App.jsx` and tests.

## Rules you must NOT break
- Pure functions in `phase2Sync.js` only (no React imports, no network calls, no mutating inputs).
- Export new sync helpers through `src/services/dataAccess.js` (ADR-0006, guard `G1`/`G8`).
- Server/authoritative timestamps decide winner order — never trust client clock skew (`±24h` test must stay green).
- Never weaken any existing `S1`–`S6` assertion; no new npm packages.

## Recipe (follow in order; do not improvise)
1. Write failing-first tests in `src/utils/test-sync.js` (`Suite S7`):
   - Delete entity on Device A (`tombstones`) while Device B edits/re-saves offline → deletion wins when tombstone stamp > edit stamp, and newer re-creation wins if edit > tombstone.
   - Field-level timestamped merge (or explicit conflict detection) for `salonInfo` / `capacity` settings so editing phone on Device A and GST on Device B keeps BOTH changes instead of dropping one.
   - **Property suite**: ≥1,000 randomized multi-device scenarios (2–4 devices, offline 7-day outbox replay, concurrent creates/edits/deletes, clock skew, duplicate deliveries) asserting convergence, idempotency, and zero resurrected deletes.
2. Add pure tombstone registry helpers (`recordTombstone`, `pruneTombstones`, tombstone-aware `mergeRemoteSalonData`) in `src/utils/phase2Sync.js` and re-export via `src/services/dataAccess.js`.
3. Add pure `mergeConfigObjects` / conflict extractor helper returning `{ merged, conflicts }` so simultaneous edits to the *same* setting key flag a clean conflict rather than silent overwrite.
4. Keep `mergeRemoteSalonData(local, remote)` backward-compatible when `tombstones` is omitted (so existing `S3` tests stay 100% intact).

### Decision default
Default tombstone retention window = 90 days (prevents infinite payload growth while outlasting any offline tablet); when `tombstones` is absent, legacy `S3` union rules apply unchanged.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: new `Suite S7` in `src/utils/test-sync.js` fails before `phase2Sync.js` edits, then passes with **≥1,000** randomized conflict scenarios green.
2. `npm test` → exit 0, paste all verdict lines (including updated `SYNC VERDICT`).
3. `npm run test:ui` → exit 0.
4. `npm run build` → clean, paste `built in` line.
5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Any existing `S1`–`S6` test breaks or requires relaxing an assertion → STOP, keep backward compatibility.
- Anchor symbol missing in `phase2Sync.js` → staleness law (`rule 04 §2.4`).
- Context <30% or 2 genuine failures on convergence law → mark `BLOCKED`, write details to `MEMORY.md`.

## Finish line (rule 04 §3)
- Commit `feat(sync): deletion tombstones, config merge & 1000-scenario Phase 2 risk gate [T-602]` → board DONE → MEMORY entry.
