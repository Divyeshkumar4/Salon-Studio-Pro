# T-603 · Phase 2 SQL contract tests, additive user_salons migration & role-escape guards

> PRIORITY: **P0** · EPIC: Phase 2 E1/E2 (tenancy & cost secrecy) · DEPENDS: T-601 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 1–2; ARCHITECTURE §4; ADR-0011

## Why (plain language — the salon owner's stake)
Every staff member's browser communicates with Supabase using the same public app key. Safety comes 100% from Postgres database locks (RLS). Before we wire any team login into the app, we build automated contract tests proving a Stylist or Receptionist token can NEVER read your rent, product purchase costs, margins, or other stylists' salaries — and proving Example Studio's existing data migrates cleanly without deleting the original backup table.

## What exists today (anchors — VERIFY EACH before editing)
- `supabase/phase2-tenancy.sql` — draft tables (`salons`, `salon_members`, `salon_invites`, `salon_team_state`, `salon_private_economics`, `salon_bill_allocations`), RLS policies, and RPCs (`allocate_salon_bill_no`, `get_my_stylist_summary`, `accept_salon_invite`, `migrate_user_salon_to_team`).
- `src/utils/supabaseStorage.js` — `SUPABASE_TABLE_SETUP_SQL`, `loadCloudSalonData`, `saveCloudSalonData` (`user_salons`).
- `src/utils/test-math.js` (Test 32) — SQL contract string checks for `user_salons` and `phase2-hot-tables.sql`.

## Rules you must NOT break
- Never modify `user_salons` or existing Test 32 assertions in `test-math.js`.
- Never execute SQL migrations against live production in CI/Node tests — keep tests deterministic and offline-safe (`testing-verification.md`).
- Both `USING` and `WITH CHECK` must be verified on every write policy (`rule 00`).
- Pure helper functions that split full `salonData` into `{ teamPayload, privatePayload }` must strip 100% of secret cost fields from `teamPayload`.

## Recipe (follow in order; do not improvise)
1. Write failing-first contract & redaction tests in `src/utils/test-sync.js` (or dedicated `Suite S8`):
   - Assert `supabase/phase2-tenancy.sql` enables RLS on all 6 tables, enforces `USING` + `WITH CHECK`, restricts `salon_private_economics` SELECT/INSERT/UPDATE to `('owner', 'manager')` only, and keeps `user_salons` non-destructive.
   - Assert pure splitter `partitionSalonPayloadForTeam(salonData)` produces a `teamPayload` containing **zero** occurrences of `expenses`, `monthlyBaseSalary`, `packCost`, `costPerUnit`, `wastagePercent`, `materials`, `targetMarginPercent`, `baseCost`, `profit`, `costBreakdown`, `purchases`, `activityLog`, while preserving menu prices, durations, appointments, clients, and prepaid balances.
   - Simulate role-escape attempts (`stylist` / `receptionist` calling owner-only selectors/payload builders) and assert access denial / empty redaction.
2. Implement `partitionSalonPayloadForTeam(salonData)` and `recombineOwnerSalonData(teamPayload, privatePayload)` in `src/utils/phase2Sync.js` (or `src/utils/roleSplit.js`) and export through `src/services/dataAccess.js`.
3. Add a plain-language SQL migration checklist & staging dry-run verifier helper (verified against `defaultSalonData`) without touching live DB.

### Decision default
Default: secret-field blacklist + strict field allowlist on `teamPayload` (allowlist wins on nested objects like `services` and `staff` so future cost fields can never accidentally leak into `salon_team_state`).

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first tests written in `test-sync.js` → failing before helper exists → passing after implementation.
2. `npm test` → exit 0 (paste verdict lines).
3. `npm run test:ui` → exit 0.
4. `npm run build` → clean.
5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Any leakage of `monthlyBaseSalary`, `packCost`, `expenses`, or `profit` into `teamPayload` → STOP and tighten allowlist.
- Anchors mismatch or 2 failed attempts → `BLOCKED`.

## Finish line (rule 04 §3)
- Commit `feat(security): Phase 2 RLS contract tests & cost-split payload guard [T-603]` → board DONE → MEMORY entry.
