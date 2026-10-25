# T-506 · Team destination — productivity-per-rupee scorecards, attendance, payouts

> PRIORITY: P2 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: M
> Founding source: AUDIT-2026-10-25-UIUX (MON-6 + Staff tab 6/10 verdict) + REDESIGN-IA-V2 §3.5

## Why (plain language — the salon owner's stake)
The staff tab shows what each stylist COSTS but never what they EARN per
rupee — the killer question "who is my most profitable stylist?" goes
unanswered. Attendance and payouts sit in another tab entirely. Team gets one
scorecard home.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/StaffTab.jsx` + `src/components/modals/AddEditStaffModal.jsx` — staff CRUD, pay structures (keep editor; becomes Team→Staff).
- `src/components/GrowTeamTab.jsx` "Team Duty & Payouts" — attendance toggles (Present/Half/Absent/Paid Leave ×5), `Total Payout: ₹0` cards, Print Payroll Slip (MON-6 zero-state).
- `src/components/modals/AddEditStaffModal.jsx` — commission model fields (verify tiers/flat labels understandable; plain-language pass).

## Rules you must NOT break
- Payout computation via engine/opsExtended only — display card, no new math (invariant #3; T-512 law).
- Attendance month selector: local month keys (T-110 law — GrowTeamTab:173/198 anchors being fixed there; don't reintroduce).
- Stylist-cost changes must NOT rewrite historical bills (verify separation remains).
- v2 tokens; `.nums-tabular`; icon+word status.

## Recipe (follow in order; do not improvise)
1. Failing-first test (Prove it #1).
2. Team home = staff cards with revenue, retained profit, utilization %, attendance % (from existing analytics; if a metric lacks an engine helper → render "—" with tooltip, do NOT hand-roll).
3. Move Team Duty & Payouts here: attendance month grid (one tap per day), payouts with commission breakdown; zero-state explains ("mark attendance to see payouts", MON-6); Print Payroll Slip stays (disabled at ₹0 with reason).
4. Plain-language pass on pay-structure editor labels (salary vs commission tier wording).
5. Retire remaining GrowTeam sections per T-501 redirect map (this card completes the Grow split: Clients→T-505, Money/DayClose→T-502/T-504, Team→here).

### Decision default
Default: sort staff cards by retained profit desc. Escalate only if founder wants seniority sort.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: Vitest — seeded bills + attendance render per-stylist profit/utilization; zero-state copy when no attendance; slip button disabled at ₹0.
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill: mark a day present → payout card updates; historical bill unchanged after staff-rate edit; 0 console errors; light+dark screenshots for T-510.

## Stop conditions (never improvise past these)
- Utilization/profit metric needs new math → STOP, route to engine card first.
- Attendance data shape unclear → STOP, snapshot to MEMORY.
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(team): productivity scorecards + attendance + payouts home [T-506]` → board DONE → MEMORY → EDGE-CASES.
