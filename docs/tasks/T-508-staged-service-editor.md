# T-508 · Staged service editor with live profit preview (absorbs T-302/303)

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: L
> Founding source: AUDIT-2026-10-25-UIUX (SVC-1, SVC-2; 56 hex literals = top offender) + REDESIGN-IA-V2 §3.2 editor

## Why (plain language — the salon owner's stake)
Editing one service today means a 2,060-line endless form of 20+ fields with
no view of what the edit does to price and profit — the founder's named pain.
The editor becomes a 4-step staged drawer with a live profit footer: change
anything, see the new safe price instantly.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/modals/AddEditServiceModal.jsx` (2,060 lines) — one form: identity, gender, single/combo, duration chips, hands-on minutes, stylist tier, rate, target margin, TDABC calculator, recipe builder + quick presets, custom price override, `Force ₹400`, margin presets.
- `src/components/modals/HairLengthMatrixModal.jsx` (679) — per-service length matrix (modal-in-modal today).
- Engine: `src/utils/pricingCalculations.js` — all cost/price helpers this footer must call.
- KNOWN-19: this card SUPERSEDES T-302/T-303 (board flips them SUPERSEDED on DONE).

## Rules you must NOT break
- Pure UI restructure: the SAVE payload shape is UNCHANGED (same handlers in App.jsx); no schema/data migration.
- Live footer math = engine calls ONLY (invariant #3; T-512 law); never a local formula.
- Modal-in-modal dies: hair-length matrix renders INSIDE stage 4 (or an adjacent panel), never stacked.
- ≥95% margin+commission guard visibility: reuse QuickPriceEstimator's warning pattern (KNOWN-5; T-107 owns engine clamp).
- v2 tokens; `.nums-tabular`; Esc = stage-back then close (dirty-guard prompt if edited); focus trap; mobile full-screen sheet.

## Recipe (follow in order; do not improvise)
1. Failing-first tests (Prove it #1).
2. Scaffold `ServiceEditorDrawer` with 4 stages: ① Identity (name/category/description/gender/structure) ② Timing & people (chair mins, hands-on mins, stylist tier) ③ Cost (recipe builder + presets; product picker) ④ Price (margin slider w/ 1% steps, rounding rule, length matrix inline, override + honest warning).
3. Sticky live footer: cost → safe price → "margin at your price" recomputed via engine on every change (debounced keystroke law).
4. Wire existing save/edit props to the drawer; AddEditServiceModal.jsx is DELETED at the end of the card (no dual editors).
5. Purge its 56 hex literals (rebuild on v2 tokens — T-202 residue shrinks).
6. Update tests referencing the old modal (deliberately, same commit — never weaken assertions).

### Decision default
Default: stages free-navigate via stepper (no locking); validation per-stage with gate on save. Escalate only if founder wants forced linear.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: Vitest — drawer opens on "Edit <service>"; changing hands-on minutes updates footer safe price/margin (engine-spy assert); save payload deep-equals old modal's for identical input; no `[role="dialog"]` inside `[role="dialog"]`.
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green (drawer must be a lazy chunk ≤180KB gz). 5. `npm run test:ui` green.
6. Browser drill (390px + 1280px): edit duration → footer updates live → save → Services row shows new price; Esc mid-edit prompts; 0 console errors.

## Stop conditions (never improvise past these)
- Save payload cannot be kept identical → STOP (data risk), snapshot diff to MEMORY, founder decides.
- Engine lacks a needed live-recompute helper → STOP, route via T-512 first.
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(editor): staged service drawer + live profit footer [T-508]` → board DONE + flip T-302/303 SUPERSEDED → MEMORY → EDGE-CASES.
