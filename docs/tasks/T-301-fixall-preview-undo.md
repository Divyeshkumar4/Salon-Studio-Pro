# T-301 · Fix-All gets a preview + confirm + undo (and the naked "F" key dies)

> PRIORITY: P1 · EPIC: E3 (UX flow debt) · DEPENDS: — · SIZE: M
> Founding source: EDGE-CASES P2/P3 ("naked F keypress fires Fix-All"); ROADMAP Phase 1 Epic 3

## Why (plain language — the salon owner's stake)
One accidental keypress ("F") silently reprices EVERY losing service — no
preview, no confirm, no undo. Bulk price changes are the most financially
powerful action in the app; they must show what will change, ask, and be
undoable for 10 seconds.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/components/SmartPriceApply.jsx` — the 1-Click Loss Fixer (FC-09: must be
  KEPT — this card makes it safe, not smaller).
- Global "F" hotkey handler in App.jsx (grep `key === 'f'` / `'KeyF'`) firing
  Fix-All without confirm.
- Toast system (`src/components/Toast.jsx`) — canonical for the undo toast.
- T-107 (if landed) already makes Fix-All skip degenerate-margin services.

## Rules you must NOT break
- The 1-Click Loss Fixer stays one-click-ish: preview → confirm must be FAST
  (max two clicks total), not a maze (FC-09 + unified-workspace law).
- Double Fix-All idempotency edge law stays (2nd run: fixedCount 0 toast).
- Math untouched: preview uses existing engine outputs only. Never weaken tests.
- v2 tokens/44px/focus-ring on new UI.

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) vitest — pressing "F" does NOTHING (handler gone or
   gated behind confirm); Fix-All button opens a PREVIEW modal listing each
   service old→new price + count + expected profit impact; Apply button applies
   EXACTLY the previewed set; (b) vitest — after apply, a toast with UNDO (10s)
   restores the pre-apply snapshot (state equality assertion).
2. Implement: preview modal (virtualize/paginate if >50 rows — list-cap law);
   pre-apply snapshot in memory (this is in-session undo, not persistence);
   undo restores + toast confirms; remove the naked F handler entirely
   (command palette keeps any intentional path).
3. Keep apply path through existing onSave handlers (no new persistence route).

### Decision default
Default: F hotkey REMOVED (not remapped) — the palette + button are enough;
if the founder wants a hotkey back, it's a one-line follow-up. Undo window
10s, snapshot discarded after.

## Prove it (definition of done — paste receipts)
1. Tests (a)+(b) failing-first → passing (paste).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:ui` green.
5. `npm run test:budget` green (SmartPriceApply touched).
6. Browser smoke: press F randomly → nothing; Fix-All → preview (counts match
   reality) → Apply → prices change → UNDO within 10s → exact previous prices;
   double-run → "nothing to fix" toast (idempotency preserved).

## Stop conditions
- Preview needs engine outputs that don't exist (e.g. per-service delta) and
  adding them would touch `pricingCalculations.js` frozen suites → report
  (STOP: math change = deliberate law).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(ux): Fix-All preview + confirm + 10s undo; F hotkey removed
  [T-301]` → board DONE → MEMORY → EDGE-CASES (mark F-key trap FIXED).
