# T-609 · Per-role dashboards: Stylist Today/Scorecard & Receptionist front-desk views

> PRIORITY: P2 · EPIC: Phase 2 E5 (per-role dashboards) · DEPENDS: T-605, T-607, T-608 · SIZE: L
> Founding source: ROADMAP Phase 2 Epic 5 ("stylist sees their day + productivity; owner sees money"); REDESIGN-IA-V2 §3.1/§3.5

## Why (plain language — the salon owner's stake)
Opening the same owner finance dashboard for a stylist or front-desk receptionist creates clutter and confusion. When a stylist opens the app, they want to see their own bookings today, their personal service revenue/commission score, and their attendance days. When a receptionist opens it, they want fast 3-tap POS billing and client check-ins.

## What exists today (anchors — VERIFY EACH before editing)
- `src/components/destinations/TodayDestination.jsx` — Day cockpit, New Bill POS, Appointments, Reports, Day Close.
- `src/components/destinations/TeamDestination.jsx` — Staff scorecards (`getStaffLeaderboard`), Attendance & Payouts (`attendanceSummary`, `commissionDueFor`).
- `supabase/phase2-tenancy.sql` — `get_my_stylist_summary(p_salon_id, p_month)` RPC.
- `src/components/kit/` — `MoneyText`, `StatusBadge`, `EmptyState`, `Button`.

## Rules you must NOT break
- Stylist view MUST NEVER display salon rent, other stylists' earnings/salaries, or service profit margins (`ADR-0011`).
- Keep `TodayDestination` and `TeamDestination` lazy-loaded and under `180KB` gz (`ADR-0005`).
- All tokens from `src/index.css` (`var(--...)`), `.nums-tabular` on all rupee/count columns, `44px` touch targets, icon+word status (`rule 03`, `G9` zero-hex).
- Follow `DESIGN-SYSTEM.md` One-Hero rule: one clear primary metric per screen in `--text-primary` ink.

## Recipe (follow in order; do not improvise)
1. Write failing-first Vitest component tests in `src/components/__tests__/UiKitAndDestinations.test.jsx`:
   - `stylist` role logged into `TodayDestination` sees ONLY their assigned appointments & daily service count/revenue (no salon profit hero or break-even bar, no voiding others' bills).
   - `stylist` role in `TeamDestination` sees ONLY their own scorecard, commission earned, and attendance days (populated via `get_my_stylist_summary` / filtered `staff_id`) — zero other staff cards, zero base salary leaks if `viewSalaries` is false.
   - `receptionist` role opens directly onto `Today` → `New Bill` + `Appointments` + tender-only `Day Close` (hiding salon retained-profit figures).
2. Add pure `buildStylistDayView(salonData, staffId)` and `filterAppointmentsForRole(...)` helpers in `src/utils/salesAnalytics.js` (zero JSX math).
3. Update `TodayDestination.jsx` and `TeamDestination.jsx` to render role-tailored hero & panels cleanly using existing `kit/*` components.
4. Wire `getMyStylistSummary` via `src/services/dataAccess.js` when signed in as a `stylist`.

### Decision default
Default: if a `stylist` account is not yet linked to a `staff_id` by the owner, display a calm `EmptyState` ("Ask your salon owner to link your account to your stylist profile in Team").

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first Vitest tests for `stylist` and `receptionist` views → passing.
2. `npm test` → exit 0 (`G9` hex guard green).
3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.

## Stop conditions (never improvise past these)
- Stylist renders another stylist's revenue/salary or salon profit → STOP immediately.
- New chunk approaches 180KB gz → split sub-panel cleanly.

## Finish line (rule 04 §3)
- Commit `feat(roles): stylist personal scorecard/day view and receptionist desk view [T-609]` → board DONE → MEMORY entry.
