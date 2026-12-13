# T-601 · Phase 2 kickoff: ADR-0011, additive SQL/RLS schema on paper, and task decomposition

> PRIORITY: P0 · EPIC: Phase 2 E1 (tenancy foundation) · DEPENDS: — · SIZE: S
> Founding source: ROADMAP Phase 2 Epic 1–5; TASK-BOARD Phase 2 kickoff; ADR-0011

## Why (plain language — the salon owner's stake)
Phase 1 stored everything for one salon in one cloud row (`user_salons`). Adding staff logins without designing privacy boundaries and offline bill numbering on paper first would leak your private rent, product costs, and staff salaries to junior staff or risk breaking Example Studio Salon's live data.

## What exists today (anchors)
- `docs/ROADMAP.md` — Phase 2 epics and exit criteria ("One Salon, Whole Team").
- `docs/ARCHITECTURE.md` §4 — target tenancy rules (`salons`, `salon_members`, secret cost fields, additive backfill).
- `supabase/phase2-hot-tables.sql` — Phase 4 delta-sync HOT tables (`user_id` only; parked per `T-404`).

## Rules you must NOT break
- Do NOT execute SQL against live Supabase without a backup + staging dry-run + explicit release sign-off.
- Keep `user_salons` untouched as an additive fallback until 100% of active owners migrate cleanly.
- Every new table must enable RLS with both `USING` and `WITH CHECK` clauses (`rule 00`).

## Recipe (follow in order; do not improvise)
1. Lock founder-approved decisions in `docs/adr/0011-phase2-tenancy-cost-split-sync-v2.md` (email invites, `OFF-xxxx` → `INV-NNNN` bill numbers, role-safe cost split, parallel Phase 1 phone sign-off).
2. Draft additive SQL migration and RLS policies on paper in `supabase/phase2-tenancy.sql`.
3. Decompose Phase 2 into executable task cards `T-601` through `T-611` using `docs/tasks/_TEMPLATE.md`.
4. Update `docs/TASK-BOARD.md`, `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `DECISIONS.md`, and `MEMORY.md`.

### Decision default
Default: follow `ADR-0011` (`1A, 2A, 3A, 4A`) approved by founder on `2026-11-26`.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first / structural check: Guard `G7` passes with all 11 Phase 2 card IDs (`T-601`…`T-611`) resolving cleanly on `TASK-BOARD.md`.
2. `npm test` → exit 0, paste verdict lines.
3. `npm run test:ui` → exit 0, paste summary.
4. `npm run build` → clean, paste `built in` line.
5. `npm run test:budget` → green, paste budget table.

## Stop conditions (never improvise past these)
- Guard `G6` or `G7` fails on missing card sections or dangling board IDs → fix before finishing.
- Any attempt to run unverified SQL against production → STOP immediately.

## Finish line (rule 04 §3)
- Commit `docs(phase2): lock ADR-0011, draft tenancy SQL, and decompose T-601..T-611 [T-601]` → board DONE → MEMORY entry.
