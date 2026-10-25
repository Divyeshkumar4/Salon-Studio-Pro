# T-110 · Collision-proof IDs and honest month keys (local-time, IST-safe)

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #8a) · DEPENDS: — · SIZE: S
> Founding source: EDGE-CASES "Known defects" P2/P3; ROADMAP Phase 1 Epic 1.8

## Why (plain language — the salon owner's stake)
Two bugs that quietly corrupt records: (1) records created in the same
millisecond get the SAME ID (two clients added fast → one overwrites the other);
(2) reports group by UTC months, so bills from 12:00–5:30 AM IST on the 1st land
in the PREVIOUS month's numbers — the owner's "March total" silently hides
early-morning bills.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/salesAnalytics.js` — `uniqueBillId()` (randomUUID-based, the GOOD
  pattern) + `todayKey` (local-date key, the GOOD pattern).
- `src/utils/opsExtended.js:~116` — `log-…` IDs via `Date.now().toString(36)`
  (collidable); audit also lists `client-`, `cm-`, `gc-`, `cp-` prefixes
  (grep all of `src/` for `` `client-` ``/`` `cm-` ``/`` `gc-` ``/`` `cp-` ``
  template IDs).
- `src/components/GrowTeamTab.jsx` — month bucketing via
  `toISOString().slice(0,7)` (UTC — wrong 00:00–05:30 IST on the 1st).

## Rules you must NOT break
- `uniqueBillId`/`todayKey` contracts unchanged (used across DailyBusinessTab /
  GrowTeamTab — don't rename, extend).
- Old IDs must keep working: no migration/rewrite of existing records; only NEW
  records use the collision-proof generator.
- Never weaken tests; no new packages (`crypto.randomUUID` + fallback already
  exist as the pattern to copy).

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) property — generate 10,000 IDs with the new
   generator inside a forced same-millisecond simulation (frozen clock) → zero
   collisions; (b) month-key — a sale timestamped 2026-03-01T00:30 IST
   (= 2026-02-28T19:00 UTC) buckets to `2026-03` (today's UTC slice buckets it
   to 2026-02 — that's the failure you must SEE first).
2. Add/reuse a local month-key helper in `salesAnalytics.js` (e.g.
   `monthKey(date)` built on `todayKey`'s local-date logic); replace every
   `toISOString().slice(0,7)` bucketing in GrowTeamTab (grep to find all).
3. Replace colliding `Date.now()`-suffix ID builders with the `uniqueBillId`
   pattern (shared generator taking a prefix — e.g. `uniqueId('client')`);
   keep old ID formats readable (same prefix style).

### Decision default
Default: prefix + randomUUID-slice pattern (copy `uniqueBillId` exactly).
Month boundaries follow the DEVICE's local timezone (IST in practice).

## Prove it (definition of done — paste receipts)
1. Tests (a)+(b) failing-first → passing (paste).
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:ui` → green (GrowTeam touched).
5. Browser smoke: set system clock to 00:15 on the 1st → add a bill → it
   appears in the NEW month's totals; add two clients in rapid succession →
   both persist after reload (distinct IDs in DevTools state).

## Stop conditions (never improvise past these)
- Fixing month keys changes a frozen analytics assertion → report (meaning
  change = deliberate, not silent).
- The `client-`/`cm-`/`gc-`/`cp-` sites are more entangled than a prefix swap
  (they encode lookup logic) → do the clean subset, report the rest.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `fix(data): collision-proof IDs + local month keys [T-110]` → board
  DONE → MEMORY → EDGE-CASES.
