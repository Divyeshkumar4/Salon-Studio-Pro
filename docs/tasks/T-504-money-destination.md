# T-504 · Money destination — P&L home, expenses, ONE stock ledger

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: M
> Founding source: AUDIT-2026-10-25-UIUX (NAV-4, NAV-5, MON-4, MON-5, TRU-1) + REDESIGN-IA-V2 §3.3

## Why (plain language — the salon owner's stake)
The monthly P&L — the single most important owner report — is buried two
levels deep inside a tab called "Client Retention". Stock is edited in three
different rooms, so three edits are needed to keep one truth. And the factory
reset button sits next to backup with no arming. Money gets one honest home.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/GrowTeamTab.jsx:334` — `plMonth` + Monthly P&L sub-tab (collections/retained/purchases/net −₹1,90,400 zero-framing, MON-4; prepaid liability rows exist, MON-5).
- `src/components/ProductsTab.jsx` — products + stock qty/reorder (room 1).
- GrowTeamTab "Stock Orders" — purchase entry + receipts (room 2).
- DailyBusinessTab "Dispensary Stock" — inline qty/reorder (room 3).
- `src/components/modals/BackupModal.jsx` — "Reset to Master Catalog (Example Studio Salon Factory Preset)" unguarded (TRU-1); "zero data loss"/"encrypted" copy (TRU-2, T-511 partner).
- `src/components/ExpensesTab.jsx` — KPI trio + table (keep bones).

## Rules you must NOT break
- T-108/T-109 (prepaid liability engine/reports) land FIRST or in parallel — this card only PRESENTS their output; no new accounting math here (invariant #3).
- Reset/restore flows: T-106 (import guard) and T-104 (quarantine restore) semantics untouched; this card ARMS the factory reset (type-to-confirm + auto-snapshot before wipe).
- UTC month keys: use `todayKey`-style local keys for the month selector (T-110 partner — don't add new `toISOString().slice(0,7)`).
- v2 tokens; `.nums-tabular`; icon+word status.

## Recipe (follow in order; do not improvise)
1. Failing-first tests (Prove it #1).
2. Money home = Monthly P&L (move from GrowTeam verbatim first): add zero-activity framing chip ("fixed commitments only — no bills logged yet", MON-4); CSV export + print stay.
3. Expenses section: move ExpensesTab in; plain-language pass on jargon ("allocation" → "how we spread rent across services") + "changes future pricing only" note on edit.
4. ONE stock ledger: Products + Stock Orders + Dispensary merge into Money→Stock — products table (qty, reorder, low-stock badge feeding Money nav badge), purchases enter here AND update stock; delete the other two surfaces (redirect per T-501 map).
5. Arm the factory reset (TRU-1): type-to-confirm + auto-snapshot to quarantine + post-reset restore path visible; align copy truth with T-511.

### Decision default
Default: Money nav badge = low-stock count (not unsynced). Escalate only if founder prefers silence.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: Vitest — P&L renders as Money home with framing chip on empty month; stock qty edited once in Money reflects in POS bill product availability; factory reset requires typed confirmation + snapshot key exists after.
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill: month selector local-date correct at 00:30 IST sim (clock skew note); one stock edit visible everywhere; reset flow refuses without typing; 0 console errors.

## Stop conditions (never improvise past these)
- Prepaid liability math disagreements → STOP, that's T-108/109 territory.
- Any data migration beyond UI-state → STOP, founder approval (risky action law).
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(money): P&L home + one stock ledger + armed reset [T-504]` → board DONE → MEMORY → EDGE-CASES.
