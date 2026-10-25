# T-402 · Outbox drain — replay queued operations with backoff, payload, and dedupe

> PRIORITY: P1 · EPIC: E4 (backend hygiene) · DEPENDS: T-101 · SIZE: L
> Founding source: ROADMAP Phase 1 Epic 4; EDGE-CASES P1: "outbox ops are
> enqueued forever, never drained, carry no payload; unbounded growth toward
> localStorage quota."

## Why (plain language — the salon owner's stake)
When the app is offline, failed saves stack up in a waiting queue (the
"outbox") — but nothing ever processes that queue: it grows forever until the
phone's storage chokes. This card teaches the queue to drain itself safely
when the connection returns, so a week offline heals in minutes.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/phase2Sync.js` — `enqueueOp`, `loadOutbox`, `persistOutbox`,
  `backoffForAttempt` (guard G1 pins: key `salon_outbox_v1`,
  `OUTBOX_MAX_RETRIES 5`, backoff ladder [1,2,4,8,16]s).
- Enqueue sites: App.jsx cloud-save error path (~line 360) enqueues an op with
  NO payload (just table+updatedAt marker).
- No drain loop exists anywhere (grep for a consumer of `loadOutbox`).

## Rules you must NOT break
- Ops idempotent, deterministic; `op_id` dedupe; server timestamps decide
  order (rule 01 #11) — replaying twice must be harmless.
- The outbox NEVER silently deletes undelivered ops except: delivered (acked)
  or dead (> `OUTBOX_MAX_RETRIES` → dead-letter with a visible warning in
  Settings, never silent loss).
- Write-ahead local persists before any network attempt.
- Guard G1's pinned constants unchanged (the ladder IS the contract).
- Offline 7-day drill law: ops replay with backoff, idempotently
  (EDGE-CASES data-safety section).

## Recipe (follow in order; do not improvise)
1. Failing-first property tests in `src/utils/test-sync.js`: simulated offline
   storm (≥100 ops enqueued across entity types) → network returns → drain
   with injected failures/backoffs → all delivered exactly once (dedupe assert),
   dead-letter after 5 failures, outbox returns to 0 growth; replay-everything-
   twice = same end state (idempotency).
2. Implement `drainOutbox` in phase2Sync.js: on `online` event + interval +
   after each successful save: process ops oldest-first, per-op backoff via
   `backoffForAttempt`, attach the CURRENT payload snapshot for whole-blob ops,
   ack (`op_id` log) then remove; dead-letter list + Settings warning surface.
3. Wire: App.jsx online/offline listeners → drain; post-drain broadcast on
   `salon-sync` so other tabs converge (T-102's listener).

### Decision default
Default: whole-blob ops carry the full latest payload (not per-entity deltas —
that's Phase 4 hot-tables); last-op-wins dedupe for repeated whole-blob saves
(coalesce: one queued whole-blob op suffices — mark superseded).

## Prove it (definition of done — paste receipts)
1. Property suite green (paste counts — this feeds the Phase 1 exit criterion
   ≥200 combined scenarios with T-102/T-103).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget`
   → green. 5. `npm run test:ui` → green (Settings dead-letter warning renders).
6. Browser smoke drill (TESTING.md §5 "offline 7 days" rehearsal): DevTools
   offline → make edits (queue grows — inspect DevTools storage) → online →
   queue drains with visible status → cloud copy current → outbox empty.

## Stop conditions
- T-101 not DONE (sequencing must exist first — drain writes through it).
- Drain would need schema changes or server functions that don't exist →
  report (design conversation, not improvisation).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(sync): outbox drain — backoff, payload, dedupe, dead-letter
  [T-402]` → board DONE → MEMORY → EDGE-CASES (burn-down: outbox line FIXED).
