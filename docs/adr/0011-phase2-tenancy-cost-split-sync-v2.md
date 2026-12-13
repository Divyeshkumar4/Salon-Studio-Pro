# ADR-0011: Phase 2 Tenancy, Cost-Split Privacy Boundary, Email Invites, and Bill Numbering

- **Status**: accepted (founder approved "Go with recommended" — `1A, 2A, 3A, 4A`)
- **Date**: 2026-11-26
- **Deciders**: Founder, AI engineering pod
- **Phase (ROADMAP)**: Phase 2 — One Salon, Whole Team

## Context

Phase 1 ("Trust & Craft") is closed cleanly (`40 DONE`, `2 SUPERSEDED`, `1 DEFERRED`). Preparing Phase 2 ("One Salon, Whole Team") revealed four architectural requirements where choosing wrong would either break offline P0 guarantees, expose owner profit/salary secrets to junior staff, or cause invoice number collisions:

1. **Single-blob privacy leak**: Today `user_salons.salon_data` stores everything in one JSONB document (menu prices alongside rent, product purchase prices, margins, and staff base salaries). Sending that blob to a `stylist` or `receptionist` client fails `ROADMAP.md` & `ARCHITECTURE.md` §4 role-escape tests.
2. **Offline bill collisions (`invoiceSeq`)**: Today `App.jsx` increments a local `invoiceSeq` counter (`INV-0001`). Two devices billing offline concurrently will generate identical invoice numbers.
3. **Team onboarding friction**: Target India salons run lean on WhatsApp/smartphones; paying for and configuring SMS OTP providers before pilot validation adds avoidable cost and setup delay.
4. **Sync v2 safety before team UI**: Phase 1 `mergeRemoteSalonData` has no deletion tombstones and replaces config objects (`salonInfo`/`capacity`) whole-sale (`EDGE-CASES.md`).

## Decision

1. **Multi-user schema & additive migration (`supabase/phase2-tenancy.sql`)**:
   - Introduce `public.salons`, `public.salon_members` (`owner | manager | receptionist | stylist`), and `public.salon_invites`.
   - Preserve `public.user_salons` untouched as an additive fallback; auto-migrate an existing owner on first Phase 2 sign-in via an idempotent migration RPC (`migrate_user_salon_to_team`), after dry-run verification against a Example Studio backup copy.
2. **Role-safe data split (secret-cost isolation at Postgres RLS boundary)**:
   - Split cloud state into `public.salon_team_state` (shared non-secret floor ops: menu prices/durations, appointments, clients, prepaid balances, non-cost sales lines, attendance, tombstones) and `public.salon_private_economics` (`owner`/`manager` ONLY via RLS `USING` + `WITH CHECK`: expenses, product `packCost`/`costPerUnit`, purchases, service chemical recipes/margins, staff `monthlyBaseSalary`, sale profit/cost breakdowns, `activityLog`).
   - Provide `get_my_stylist_summary()` `SECURITY DEFINER` RPC so a `stylist` reads only their own bill count, revenue, commission, and attendance — zero other staff pay and zero salon costs.
   - Client UI and `pricingCalculations.js` degrade cleanly in `price-only` mode when costs are redacted (never showing fake `₹0 cost = 100% profit`).
3. **Email invite onboarding**:
   - Owners invite staff via email (`salon_invites`) and assign a role (`manager`, `receptionist`, `stylist`), using Supabase Auth email/password or magic link (zero SMS provider cost).
4. **Hybrid server + offline provisional bill numbering**:
   - Online bills request an atomic, idempotent server sequence via `allocate_salon_bill_no(p_salon_id, p_client_bill_id)` (`INV-0042`).
   - Offline bills keep P0 offline reliability using a device-scoped provisional tag (`OFF-<device>-<seq>`), and automatically upgrade to the next authoritative sequential `INV-NNNN` once reconnected and synced.
5. **Sync v2 Risk Gate first & parallel Phase 1 phone check**:
   - Decompose Phase 2 into cards `T-601`–`T-611` (`docs/TASK-BOARD.md`). Execute `T-602` (deletion tombstones + ≥1,000-scenario conflict property suite) **before** any team UI ships, while the founder completes the remaining manual Phase 1 real-Android daylight/night check in parallel.

## Consequences

- **Positive**: Stylists and receptionists physically receive zero cost/margin/salary fields from Postgres; offline billing never blocks (P0 preserved) and GST invoice numbers remain unique and sequential; existing Example Studio data stays non-destructively backed by `user_salons`.
- **Negative / costs**: Requires syncing two cloud surfaces (`salon_team_state` + `salon_private_economics`) for owners/managers and reconciling provisional `OFF-xxxx` tags on reconnect; public team invites remain gated on upgrading to Supabase Pro (`ROADMAP.md`).
- **Mitigations**: All complexity stays behind `src/services/dataAccess.js` (ADR-0006); `test-sync.js` (≥1,000 scenarios) and role-escape contract tests gate all UI work; `supabase/phase2-tenancy.sql` remains unexecuted on paper until staging dry-run passes.

## Alternatives considered

- **Send `user_salons` blob to staff and hide fields in React**: Rejected — any staff member could inspect network responses or localStorage to read rent, salaries, and product costs; violates `ARCHITECTURE.md` §4 role-escape tests.
- **Phone OTP login for staff**: Rejected for Phase 2 pilot — requires external SMS gateway billing and DLT registration in India; email invite works immediately with Supabase Auth.
- **Permanent device-prefixed bill numbers (`D1-0042`)**: Rejected as default — splits the salon's GST invoice sequence across registers instead of one clean `INV-NNNN` series.

## Links

- [ROADMAP.md Phase 2](../ROADMAP.md#phase-2--one-salon-whole-team-weeks-1318)
- [ARCHITECTURE.md §4 Multi-tenancy](../ARCHITECTURE.md#4-multi-tenancy-model-phase-2)
- [supabase/phase2-tenancy.sql](../../supabase/phase2-tenancy.sql)
- [TASK-BOARD.md Phase 2 (`T-601`…`T-611`)](../TASK-BOARD.md)
- [DECISIONS.md `D-14`](../../.agents/memory/DECISIONS.md)
