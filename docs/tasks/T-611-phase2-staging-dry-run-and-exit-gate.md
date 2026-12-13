# T-611 · Phase 2 staging dry-run, role-escape E2E & release verification gate

> PRIORITY: **P0** · EPIC: Phase 2 Exit Criteria · DEPENDS: T-604, T-606, T-607, T-608, T-609, T-610 · SIZE: M
> Founding source: ROADMAP Phase 2 Exit Criteria & Guardrails ("migration dry-run on salon-zero first; Supabase Pro tier before public team invites")

## Why (plain language — the salon owner's stake)
Before Phase 2 goes live for Example Studio Salon or any pilot salon, we prove end-to-end — on a staging clone, never on live production first — that old single-owner data migrates with zero lost bills, a Stylist token gets zero secret cost rows from Postgres, a bill created on Device A appears on Device B in under 5 seconds, and every screen looks sharp on phones and desktops in both Graphite Dark and Paper Light modes.

## What exists today (anchors — VERIFY EACH before editing)
- `supabase/phase2-tenancy.sql` — additive schema + RLS policies + `migrate_user_salon_to_team()`.
- `docs/RELEASE.md` & `docs/TESTING.md` §5 — pre-release drills (offline, backup, crash, slow device, two-tab, wrong-file import).
- `perf/k6/sync-load.js` — load check scaffold.
- `docs/ROADMAP.md` — Phase 2 exit criteria checklist.

## Rules you must NOT break
- ALWAYS export a fresh JSON backup of Example Studio Salon BEFORE running any migration dry-run (`PLAYBOOKS.md`, `RELEASE.md`).
- Never test destructive migrations against live production `user_salons`; keep `user_salons` intact for instant rollback.
- Public team invites require Supabase Pro tier confirmation before flip (`ROADMAP.md` guardrail).

## Recipe (follow in order; do not improvise)
1. **Staging dry-run**: apply `supabase/phase2-tenancy.sql` on a non-production staging project loaded with a copy of `user_salons` (matching Example Studio schema), run `migrate_user_salon_to_team()`, and verify 100% bill/service/client/package parity + instant rollback path (`user_salons` intact).
2. **Live role-escape probe**: sign into staging as `stylist` and `receptionist` tokens; query `salon_private_economics` directly via PostgREST and assert `0 rows` returned + `get_my_stylist_summary` returns only that stylist's own rows.
3. **Live <5s Realtime & offline-bill drill**: Device A offline creates `OFF-xxxx` bill → reconnects → upgrades cleanly to `INV-NNNN` → Device B receives update in **<5s** with `0` console errors.
4. **Device/Theme QA matrix**: verify all 4 roles (`owner`, `manager`, `receptionist`, `stylist`) across `390×844`, `768×1024`, `1280×720` × Dark Graphite & Light Paper (`0` console errors, `0` horizontal overflow).
5. **Release drills**: run `TESTING.md` §5 manual drills + all CI gates and record Phase 2 exit evidence in `ROADMAP.md` & `MEMORY.md`.

### Decision default
Default: enable team invites first for Example Studio + pilot salons only after Supabase Pro confirmation and green staging dry-run; keep legacy `user_salons` read fallback active for at least 1 release cycle.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Role-escape verification receipt (`0` rows returned from `salon_private_economics` for `stylist` and `receptionist`).
2. `npm test` → exit 0 (incl. ≥1,000-scenario sync suite).
3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.
6. Staging dry-run, <5s Realtime proof, and multi-role browser matrix logged with exact timings/counts.

## Stop conditions (never improvise past these)
- Any cost/salary field readable by `stylist` or `receptionist` in staging → STOP, block Phase 2 launch until fixed.
- Any entity dropped or duplicated during `migrate_user_salon_to_team()` dry-run → STOP, fix migration before touching prod.

## Finish line (rule 04 §3)
- Commit `chore(phase2): staging dry-run, role-escape proof & Phase 2 release readiness [T-611]` → update `ROADMAP.md`, `TASK-BOARD.md`, and `MEMORY.md`.
