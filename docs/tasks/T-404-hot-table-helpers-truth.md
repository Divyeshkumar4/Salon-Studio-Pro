# T-404 · Fix or formally park the dead hot-table helpers (`insertHotRow` column bug)

> PRIORITY: P2 · EPIC: E4 (backend hygiene) · DEPENDS: — · SIZE: S
> Founding source: ROADMAP Phase 1 Epic 4 ("wire or formally deprecate the dead
> Phase-2 hot-table helpers"); EDGE-CASES landmine: "Dead `insertHotRow` spreads
> row keys as columns (id/created_at collision landmine when hot tables are
> wired in Phase 4)."

## Why (plain language — the salon owner's stake)
Leftover future-feature code sits unused in the app — and it has a bug baked
in (it would write wrong columns if ever switched on). Unused-but-broken code
is a trap for the next AI (or Phase 4 us). This card makes it SAFE: either fix
the bug and mark it ready, or clearly quarantine it so nobody trips on it.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/supabaseStorage.js` (or phase2Sync) — `insertHotRow`,
  `fetchHotPage`, `splitConfigFromHot`, `isPhase2HotTablesOn`,
  `HOT_TABLE_NAMES` (6 tables) — exported via the seam, pinned by guard G1,
  called by NOBODY (verify with grep).
- The bug: `insertHotRow` spreads the whole row object as columns (extra keys
  like `id`/`created_at` collide with table columns).
- `supabase/phase2-hot-tables.sql` — the schema these helpers would target
  (Phase 4 wiring).

## Rules you must NOT break
- Guard G1 pins the helper export names — they STAY exported (this card fixes
  internals or documents, it does not delete the API).
- No behavior change to anything live (nothing calls them).
- Phase discipline: do NOT wire hot tables now (that's Phase 4) — this is
  safety hygiene only.

## Recipe (follow in order; do not improvise)
1. Failing-first unit test (node): `insertHotRow` builds an insert payload with
   ONLY the whitelisted columns for the target table (id/created_at not
   spread) — see it fail on the spread behavior.
2. Fix: explicit column whitelist per table (the 6 `HOT_TABLE_NAMES` have
   known schemas in `supabase/phase2-hot-tables.sql` — derive from there).
3. Mark status: JSDoc header on the helpers module: "Phase 4 wiring — API
   stable, schema-synced <date>, not called by app code by design."
4. One-line note in ARCHITECTURE.md §hot-tables section (if it exists — find
   the right section): helpers fixed+parked, wiring = Phase 4.

### Decision default
Default: FIX + park (don't delete — guard pins the API and Phase 4 wants it).
Deletion would need a guard change = report instead.

## Prove it (definition of done — paste receipts)
1. Unit test failing-first → passing (paste).
2. `npm test` → exit 0 (guard G1 export pins still green — paste).
3. `npm run build` → clean.
4. Grep: still zero call sites in app code (paste the count — that's by design).

## Stop conditions
- The SQL schema file is missing/ambiguous about columns → park WITHOUT the
  fix (doc-header only) and report the gap.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `fix(sync): hot-table helpers column whitelist + parked-for-Phase-4
  [T-404]` → board DONE → MEMORY → EDGE-CASES (mark landmine FIXED).
