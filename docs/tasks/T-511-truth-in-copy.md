# T-511 · Truth-in-copy pass — the app stops saying things that aren't true

> PRIORITY: P2 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: — · SIZE: S
> Founding source: AUDIT-2026-10-25-UIUX (TRU-2, TRU-3, POS-3, MON-4, MON-6) + founder truth law

## Why (plain language — the salon owner's stake)
The app tells users things that aren't true: restore "with zero data loss"
(it replaces everything), cloud sync is "encrypted" (overstated), a vendor
name "Supabase" appears in owner UI, users are told to "process bills
sequentially" (a workaround masquerading as protocol), a zero-activity month
reads like a ₹1.9 lakh loss, and ₹0 payout cards offer payroll slips. Trust
is the product; copy must be true.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/modals/BackupModal.jsx` — "restore your entire salon catalog … with zero data loss"; "encrypted cloud sync".
- `src/components/modals/AuthModal.jsx:207` — rendered `Supabase` brand text.
- `src/components/DailyBusinessTab.jsx:665` — "Multi-Device Protocol: …" paragraph.
- `src/components/GrowTeamTab.jsx` Monthly P&L — `NET OPERATING CASH FLOW ₹-1,90,400` with no zero-activity framing.
- Team Duty & Payouts — `Total Payout: ₹0` ×5 + enabled `Print Payroll Slip`.
- NOTE: T-106/T-103 make import/login SAFER; this card makes the WORDS true regardless (labels match current behavior).

## Rules you must NOT break
- Copy changes only — NO behavior changes in this card (guards live in T-103/104/106/504).
- If T-103/106 already shipped, word the copy to their NEW behavior (check board before writing text).
- Plain language law (founder profile): every technical term gets a one-line meaning; no new jargon.

## Recipe (follow in order; do not improvise)
1. Failing-first guard (Prove it #1).
2. BackupModal: "zero data loss" → truthful line ("Restoring replaces your current catalog with the file's contents" + snapshot note per T-106 state); "encrypted" → "private cloud sync (TLS)" or equivalent true claim.
3. AuthModal:207 — delete the Supabase brand render (keep code comments as-is).
4. DailyBusinessTab:665 — replace protocol paragraph with the truth-pill pointer text ("This device syncs automatically — the status pill above shows the live state.").
5. P&L zero-activity framing chip; payout zero-state line + slip button disabled-with-reason (if T-506 hasn't landed, patch in place — same strings carry over).
6. Sweep for sibling overclaims: `grep -rn "zero data loss\|encrypted\|guaranteed" src/components`.

### Decision default
Default: understated-but-true phrasing everywhere; marketing energy goes into what IS true (offline-first, auto-save, 4,041-check math). Escalate only if founder wants specific marketing language.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first guard: assert the five anchor strings are ABSENT from built components and replacements present (test-guards G-suite addition).
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green (strings can shift chunks marginally).
5. Browser smoke: each of the five surfaces shows the new copy in dark+light; 0 console errors.

## Stop conditions (never improvise past these)
- A copy fix would promise behavior not yet shipped → STOP, word it to CURRENT truth instead.
- Anchor mismatch (another card moved the line) / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `fix(copy): truth-in-copy pass (5 surfaces) [T-511]` → board DONE → MEMORY → EDGE-CASES.
