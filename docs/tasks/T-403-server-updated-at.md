# T-403 · `updated_at` from the server clock, not the laptop's watch

> PRIORITY: P1 · EPIC: E4 (backend hygiene) · DEPENDS: T-101 · SIZE: M
> Founding source: ROADMAP Phase 1 Epic 4 ("server-side updated_at"); EDGE-CASES
> "Clock skew: client clocks never decide merge order — server timestamps only."

## Why (plain language — the salon owner's stake)
"Which copy is newer?" is currently judged using the device's clock — but
phones drift, timezones confuse, and a wrong clock silently decides whose work
wins. The cloud database's own clock must be the single referee, so freshness
is never a matter of which device believes what time it is.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/supabaseStorage.js` — `saveCloudSalonData` writes the record
  (with a client-provided `updatedAt`/`updated_at` — verify field name) into
  `user_salons.salon_data`/columns; `loadCloudSalonData` reads
  `cloudRecord.updatedAt`.
- `src/App.jsx` hydration + T-103's three-way compare consume these stamps.
- The `user_salons` table schema (Supabase) — check whether a DB-side default
  (`now()`) exists for the updated_at column (supabase/ folder SQL if present).
- Client stamps like `new Date().toISOString()` in App.jsx sync paths
  (~lines 360-361).

## Rules you must NOT break
- **Schema changes are risky actions**: if the table needs an ALTER (add
  trigger/default for `updated_at`), that is a founder-approved migration —
  present it plainly first (PLAYBOOKS §10 pattern). Phase 1 rule: prefer a
  solution with NO schema change if the platform offers one (e.g.
  post-write SELECT of the server-generated value, or an RPC).
- Client clocks never decide merge order (rule 01 #11) — after this card,
  merge decisions use server values only; client stamps may remain for
  display/diagnostics.
- Never weaken tests; seam law; no packages.

## Recipe (follow in order; do not improvise)
1. Survey (no edits): exact column names + whether updated_at has a DB default
   or trigger. Decide path: (a) DB already stamps server-side → read it back;
   (b) no default → use a read-back (`select updated_at` after write) or an
   idempotent RPC; (c) needs ALTER → STOP and present the migration to the
   founder in plain language.
2. Failing-first tests in `test-sync.js`: skewed-clock scenarios — client clock
   1h ahead/behind writes, then compare: merge decisions use the SERVER stamp
   (simulate server clock in the harness); the old client-stamp path fails it.
3. Implement: `saveCloudSalonData` returns/loads the server stamp; App.jsx
   compare paths (hydration, T-103's resolver, T-102's merge) consume server
   stamps only.

### Decision default
Default: read-back of server value after write (one extra select, only on
save) — simplest, zero schema risk. Founder gate only if an ALTER is truly
unavoidable.

## Prove it (definition of done — paste receipts)
1. Skew property tests failing-first → passing (paste).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget` green.
5. Browser smoke: two browser profiles with DevTools clock skew if possible
   (else simulate via state edit): edit on A, edit on B → newer-by-content-
   behavior wins per server stamps; cloud record's updated_at matches server
   time (Supabase Studio check), not device time.

## Stop conditions
- Path (c) reached (schema ALTER needed) → STOP → plain-language proposal to
  founder (that's a designed gate, not a failure).
- T-101 not DONE. Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(sync): server-clock updated_at as merge referee [T-403]` →
  board DONE → MEMORY (record which path was chosen + why) → EDGE-CASES.
