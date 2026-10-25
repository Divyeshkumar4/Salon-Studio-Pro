# T-305 · Consistency pass — Escape closes everything, one naming scheme, mobile overlay, 1% slider

> PRIORITY: P2 · EPIC: E3 (UX flow debt) · DEPENDS: — · SIZE: M
> Founding source: ROADMAP Phase 1 Epic 3 "consistency"

## Why (plain language — the salon owner's stake)
Small inconsistencies add up to feeling cheap: Esc closes SOME modals; the same
screen is called three different names in the sidebar/navbar/search/mobile;
Quick Quote pushes a whole page on mobile (jarring); the discount slider jumps
by 5s. None of these is a bug alone; together they're polish debt.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Escape handling: inconsistent per-modal `onKeyDown`/close behavior (survey
  all modals in `src/components/modals/` + `mobile/`).
- Naming: Sidebar.jsx vs Navbar.jsx vs CommandPalette.jsx vs MobileBottomNav.jsx
  label sets (grep the label strings; audit says they diverge).
- Quick Quote: page-push navigation on mobile (locate in App routing/nav).
- Discount slider: step prop ≠1 somewhere in pricing/discount UIs (grep
  `step=` in modals/components).

## Rules you must NOT break
- One naming scheme = ONE source list (a shared constant module), not four
  hand-maintained label sets that drift again.
- Escape law: Esc closes the TOPMOST overlay only, never the app view behind;
  never closes a destructive action without the existing confirm.
- Quick Quote overlay must still work offline and keep all features.
- Tokens/44px/focus-ring on anything touched; no behavior redesign.

## Recipe (follow in order; do not improvise)
1. Failing-first vitest: (a) render-with-open-modal × Escape → closes, focus
   returns to opener, layer below untouched; (b) naming module exists and all
   four nav surfaces render from it (assert same label for same route in all
   four); (c) slider `step` assertions (discount = 1).
2. Global Escape: one App-level keydown handler managing an overlay stack (or
   a shared `useEscapeStack` hook) — modals register; remove per-modal ad-hoc
   handlers.
3. `src/utils/navLabels.js` (or similar): canonical id→label map; rewire the
   four surfaces.
4. Quick Quote mobile → overlay/sheet (reuse existing mobile sheet pattern);
   desktop behavior unchanged.
5. Slider steps → 1%.

### Decision default
Default labels: the plain-English ones already in the Sidebar (founder sees
familiar words); conflicts resolved by the Sidebar's current text. Esc never
auto-answers a confirm dialog.

## Prove it (definition of done — paste receipts)
1. Vitest suite green (paste). 2. `npm test` → exit 0. 3. `npm run build` →
   clean. 4. `npm run test:ui` → green. 5. `npm run test:budget` → green.
6. Browser smoke: open 3 stacked overlays → Esc peels one at a time; same tab
   name identical in all 4 nav surfaces; Quick Quote on 390px = overlay;
   discount slider moves 1% per step; keyboard-only nav still works (focus
   rings visible).

## Stop conditions
- An overlay is not modal-stack-compatible (portal oddities) → do the rest,
  report that one as a follow-up card.
- Renaming a label would break user muscle memory documented in founder
  choices → ask the founder for that label only.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(ux): Esc stack + unified nav naming + mobile overlay + 1%
  slider [T-305]` → board DONE → MEMORY → EDGE-CASES.
