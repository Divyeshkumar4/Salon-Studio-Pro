# T-204 · Purge hardcoded colors, chunk C — operations cluster (daily money screens)

> PRIORITY: P1 · EPIC: E2 (step 2 of §8) · DEPENDS: T-201 · SIZE: M
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2; audit offender: GrowTeamTab ~51

## Why (plain language — the salon owner's stake)
Daily business, team, products, and expenses screens — where the day's money
story gets told — still carry the old look's raw color codes. This chunk makes
the operational heart of the app fully token-driven, completing the purge so
the CI guard (T-206) can lock the door behind us.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Chunk C files: `DailyBusinessTab.jsx`, `GrowTeamTab.jsx` (~51 hex),
  `BusinessToolsTab.jsx`, `ExpensesTab.jsx`, `StaffTab.jsx`, `ProductsTab.jsx`,
  `modals/AddEditProductModal.jsx`, remaining `mobile/` components.
- Baseline count command: see T-202 (filtered to these files).
- `api.qrserver.com` may still appear in DailyBusinessTab if T-113 is not done —
  NOT this card's problem; don't fix QR here (stay in scope).

## Rules you must NOT break
- Same laws as T-202/T-203 (tokens only, 1:1, no redesign, no reformatting,
  chunk discipline).
- Money/KPI figures: ink + `.nums-tabular` where touched; one hero answer per
  screen preserved (visual-hierarchy).
- WhatsApp-link builders and share-message strings with emojis/colors — leave
  string content untouched (only styling literals change).

## Recipe (follow in order; do not improvise)
1. Before-count grep for chunk C files.
2. File-by-file token translation.
3. After-count = 0 for chunk C (paste numbers).
4. Before/after screenshots (dark): day view, billing, clients, attendance,
   products, expenses.

### Decision default
Same as T-202. Day-close summary + P&L surfaces follow T-109's added prepaid
lines — don't restyle them beyond token translation.

## Prove it (definition of done — paste receipts)
1. Grep counts before/after (paste). 2. `npm test` → exit 0. 3. `npm run build`
   → clean. 4. `npm run test:budget` → green. 5. `npm run test:ui` → green.
6. Browser smoke: create a bill, run Day Close, open GrowTeam views — all
   token-consistent, status icon+word, money in ink.

## Stop conditions
- Same as T-202. Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(design): purge hardcoded hex — operations cluster [T-204]`
  → board DONE → MEMORY → EDGE-CASES (mark the ~494 audit number closed when
  A+B+C+T-207 all land).
