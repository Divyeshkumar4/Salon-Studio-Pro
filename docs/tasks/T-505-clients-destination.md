# T-505 · Clients destination — CRM, client 360, prepaid & loyalty with SOLD ledgers

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: L
> Founding source: AUDIT-2026-10-25-UIUX (NAV-2, POS-8, MON-5) + REDESIGN-IA-V2 §3.4

## Why (plain language — the salon owner's stake)
Retention tools sell plans but hide the half that matters after the sale:
WHO holds WHAT balance and WHEN it expires. Today a sold package shows "₹0
outstanding liability" next to an active plan, and the client list has no
client 360 at the point of sale. Clients get one home that answers "who owes
me a visit, who holds my money."

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/GrowTeamTab.jsx` — sub-tabs Memberships (plan cards + enroll form), Prepaid Packages (plans + `Total outstanding liability ₹0` row), Gift Cards, Coupons & Loyalty, Follow-ups & Dues (₹0 AR, tomorrow's chairs, win-back).
- `src/components/DailyBusinessTab.jsx` Client CRM section — search + lapsed-threshold only (POS-8).
- `src/App.jsx:1215–1329` — enrollment/membership/gift/coupon/purchase/package handlers with `Date.now()` ids (T-110's sweep; do not add new ones).
- Known laws: void force-revives expired cards (T-111 family); prepaid double-count (T-108/109).

## Rules you must NOT break
- NO accounting engine changes (T-108/109 own liability math; this card renders their outputs when they land, and renders honest "engine pending" states until then — never fake numbers).
- Coupon/membership redemption rules unchanged; redemption ENTRY from the bill flow is additive UI calling existing handlers.
- v2 tokens; `.nums-tabular`; icon+word status; caps surfaced with showing-N-of-M (gifts 20–30 cap known).

## Recipe (follow in order; do not improvise)
1. Failing-first tests (Prove it #1).
2. Clients home = client list (search name/phone; columns: visits, lifetime value, last visit, lapsed chip, balances) — merges POS CRM + Grow client records (same store).
3. Client 360 drawer (click a client): history (bills), balances (memberships/packages/gift cards), notes; reachable from POS client picker (POS-8).
4. Prepaid & loyalty sections move from Grow: each plan family gains a SOLD ledger (holder, balance, expiry, status icon+word) + redemption actions; one LIABILITY SUMMARY card (total owed to clients) — wired to T-109's line when it exists.
5. Follow-ups & Dues moves here intact (dues, tomorrow's chairs, win-back).
6. GrowTeamTab loses its client-facing sections (Team sections → T-506; P&L/Day Close/Stock already move in T-502/T-504); retire the tab per T-501 redirect map.

### Decision default
Default: expired = 90-day grace visibility (status "Expired", non-redeemable) pending T-111's void fix. Escalate only if founder wants instant hide.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: Vitest — client list renders seeded clients with LTV; enrolling a member then opening Client 360 shows the balance; SOLD ledger row appears with expiry; liability card sums ledgers (or honest pending state).
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill: enroll → 360 → ledger → follow-up entry visible; 0 console errors; light+dark screenshots for T-510.

## Stop conditions (never improvise past these)
- Balance math must change to look right → STOP (T-108/109 own it).
- Client record shape conflicts between POS CRM and Grow enrollment → STOP, snapshot both shapes to MEMORY, founder decides merge.
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(clients): CRM + client 360 + sold-ledger retention home [T-505]` → board DONE → MEMORY → EDGE-CASES.
