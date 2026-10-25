# T-502 · Today destination — money-hero cockpit, 3-tap bill, ONE Day Close

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: L
> Founding source: AUDIT-2026-10-25-UIUX (DASH-1/2, POS-1…POS-5, POS-8, NAV-3) + REDESIGN-IA-V2 §3.1

## Why (plain language — the salon owner's stake)
Opening the app must answer "what did I make today?" in one glance — today it
answers with catalog trivia and an expense number. The front desk must bill a
walk-in in 3 taps — today it scans a wall of 74 add-buttons. And there must be
ONE end-of-day register close — today there are two.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/OverviewTab.jsx` — landing tab; ZERO today-money content (no `today` matches; catalog-health hero first).
- `src/components/DailyBusinessTab.jsx:665` — "Multi-Device Protocol" manual-sync copy shown to users (POS-3).
- `src/components/DailyBusinessTab.jsx` bill builder — flat per-service `Add X to bill` buttons for the whole catalog + search box; section buttons Bill/Reports/CRM/Appointments/Stock (custom, not tablist, NAV-10).
- `src/components/DailyBusinessTab.jsx:865–866` — finalize button (KEEP its saving-disable + negative-profit double-tap).
- GrowTeamTab "Day Close & Cash" section — SECOND day close (NAV-3).
- Dashboard break-even tier selector defaults `Mean ₹803` (DASH-2).

## Rules you must NOT break
- T-512 owns billing math routing — this card may move/split UI but must NOT hand-roll money math (invariant #3).
- T-103/T-104 (login hydration, quarantine UI) behavior untouched.
- Existing sync/status plumbing (BroadcastChannel, outbox) untouched — only its PRESENTATION changes (truth pill replaces protocol copy).
- Offline-first: every flow works with zero network (constitutional #3).
- v2 tokens only; `.nums-tabular` on every money number; icon+word status; 44px targets; one hero + one dominant CTA (`New Bill`).

## Recipe (follow in order; do not improvise)
1. Failing-first component test (Prove it #1).
2. Build `TodayCockpit` hero: today's collections + retained profit (from salesAnalytics via engine helpers) + break-even progress bar + real sync/offline pill; catalog-health widget MOVES OUT (to Menu, T-503).
3. Bill builder v2: search-first service picker (category chips + keyboard qty), cart as right rail (desktop) / bottom sheet (mobile); remove the flat add-button wall; `New Bill` = the one dominant CTA everywhere (kill the fork, POS-2); owner KPIs move to Today→Reports (POS-4).
4. Delete the "Multi-Device Protocol" paragraph; the sync pill in the hero tells the truth (POS-3).
5. Appointments: day timeline list (keep form); reserve layout slot for Phase-3 week strip.
6. Day Close: consolidate — Today→Day Close becomes the only one; GrowTeam's section is removed and its unique exports (reconciliation print, booking link) merge in (NAV-3).
7. Reports sub-view keeps ledger/trend/tender/leaderboard + "showing N of M" caps surfaced (T-304 law).

### Decision default
Default: Reports/CRM split — CRM list moves to Clients destination (T-505) except a phone-lookup field inside the bill flow. Escalate only if client 360 must stay in POS.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first test (Vitest): Today renders with money hero showing today's totals from a seeded store; bill flow adds a service via search + keyboard and finalizes with the EXISTING guards intact.
2. `npm test` → exit 0, paste verdicts. 3. `npm run build` → paste line. 4. `npm run test:budget` → green. 5. `npm run test:ui` → green.
6. Browser drill (offline toggle ON): create + finalize a walk-in bill in ≤3 meaningful taps; day close runs once and reports it; 0 console errors; hero numbers match the bill just finalized.

## Stop conditions (never improvise past these)
- Money math needed that the engine lacks → STOP (that's T-512 or an engine card, not this one).
- Grow Day-Close merge would drop a unique capability → STOP, list capability, founder picks.
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(today): money-hero cockpit + 3-tap POS + one day close [T-502]` → board DONE → MEMORY → EDGE-CASES.
