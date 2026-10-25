# T-509 · Pattern library — one kit for buttons, confirms, money, empty states

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: M
> Founding source: AUDIT-2026-10-25-UIUX (TRU-4, DES-3, DES-6, DASH-4, DASH-6 + REDESIGN-IA-V2 §4)

## Why (plain language — the salon owner's stake)
Today the app has THREE different confirmation styles (styled modal, native
browser popup, double-tap), money numbers without the ledger-style digits the
design law requires, and 10px micro-labels that even a machine misreads.
One shared kit = every screen behaves the same, and future screens are cheap.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/modals/ConfirmDeleteModal.jsx` + `src/components/ConfirmDeleteButton.jsx` — styled confirm (pattern 1).
- `src/components/modals/MenuPresetsModal.jsx:71,278` — native `window.confirm` ×2 (pattern 2).
- `src/components/DailyBusinessTab.jsx:865–866` — double-tap finalize (pattern 3, KEEP for money-finalize only).
- `.nums-tabular` in `src/index.css` — defined, ZERO component adoption (26 files use `font-mono`; DES-3).
- `text-[10px]`/`text-[11px]` micro-labels across components (DASH-4); fused-legend chip bug (DASH-6).

## Rules you must NOT break
- Do NOT bulk-reformat the codebase (EDGE-CASES: no cosmetic mass-renames) — build the kit, adopt it in Epic-5 screens as they rebuild; only the three confirm patterns migrate NOW.
- Frozen test suites untouched; assertions updated deliberately in-commit if component markup changes (never weakened).
- v2 tokens only; 44px targets; icon+word status; `.focus-ring` on all interactives.

## Recipe (follow in order; do not improvise)
1. Failing-first tests (Prove it #1).
2. Create `src/components/kit/` — Button (primary/secondary/ghost/danger), Input (visible label, inline validation, ₹ prefix), MoneyText (ink + `.nums-tabular` + Indian grouping), StatusBadge (icon+word), EmptyState (value line + one CTA), ConfirmSystem (confirm/destructive/type-to-confirm + undo-toast slot).
3. Replace the two `window.confirm` call sites (MenuPresetsModal) with ConfirmSystem.
4. Add kit tests (Vitest): Button variants render + focus-ring; MoneyText tabular class; ConfirmSystem flows.
5. Document adoption law in `docs/DESIGN-SYSTEM.md` §kit (one paragraph + import example) so T-502+ cards use it by default.
6. Fix the fused-legend chip (word-spacing/tracking) wherever the class combo exists (search `tracking` + legend chips).

### Decision default
Default: type-to-confirm ONLY for wholesale destruction (clear menu, factory reset); single deletes keep one-tap styled confirm; finalize keeps double-tap. Escalate only if founder wants type-to-confirm everywhere.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: guard test — `src/components/kit/` exists with the six members; `grep window.confirm src/components` returns 0 interactive uses; kit Vitest green (seen failing first).
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green (new kit tests counted).
6. Browser smoke: MenuPresets delete now opens the styled confirm; Esc closes; focus returns to trigger; 0 console errors.

## Stop conditions (never improvise past these)
- Kit refactor breaks a frozen suite assertion → STOP, snapshot to MEMORY, deliberate-update decision — never weaken.
- Scope creep into untouched screens → STOP (adoption happens in destination cards).
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(kit): shared pattern library + one confirm system [T-509]` → board DONE → MEMORY → EDGE-CASES.
