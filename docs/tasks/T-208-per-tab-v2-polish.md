# T-208 · Per-tab v2 polish pass — [TAB] (repeatable card: clone per instance)

> PRIORITY: P2 · EPIC: E2 (step 4 of §8 per-tab polish) · DEPENDS: T-205 · SIZE: S per instance
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2 + Quality track item 4
> This card is a PATTERN: run one instance per tab. Instances are tracked on
> the board as T-208·Overview, T-208·Services, … (10 tabs). One instance per
> session.

## Why (plain language — the salon owner's stake)
Tokens make colors right; polish makes the screen feel PROFESSIONAL — spacing
rhythm, one clear hero number, buttons that invite the right action, tidy
tables, empty states that guide instead of blank-wall. This is the "craft" in
Phase 1's name, delivered tab by tab with photographic proof.

## What exists today (anchors — VERIFY EACH before editing)
- The tab component: `src/components/[TAB]Tab.jsx` (+ its modals).
- `docs/DESIGN-SYSTEM.md` §4–6 — the standard being applied (typography scale,
  space/radius/motion, component standards) — REWRITE-FREE reference: polish
  aligns the tab to §6, it does not redesign it.
- Screenshot convention: before/after pairs in release notes (Quality track).

## Rules you must NOT break
- One hero answer, one anchor card, one dominant CTA per tab (AGENTS.md §4.7).
- v2 tokens only; no hex (T-206 guard is LIVE — it will fail you).
- 44px touch targets; `.focus-ring` on interactives; `.nums-tabular` money
  columns; status icon+word; `prefers-reduced-motion` respected.
- NO logic/behavior changes in this card — if you find a bug, note it as a new
  card/OPEN ITEM; do not fix-and-mix (blast radius discipline).
- Budget law: tab stays lazy; chunk ≤180KB gz.

## Recipe (per instance — follow in order)
1. BEFORE screenshots: dark + light, mobile 390px + desktop.
2. Audit the tab against DESIGN-SYSTEM §6 checklist: buttons (one primary,
   sizes, focus rings), cards (border/radius/shadow, one hero), inputs (labels,
   helper text), tables (header style, right-aligned tabular money, hover),
   modals (overlay/bottom-sheet), toasts, empty states (icon + line + ONE
   CTA), skeletons, charts (5-color ramp, direct labels).
3. Fix each gap at token/CSS-class level; list every change in the receipt.
4. AFTER screenshots, same four contexts.

### Decision default
Default: any §6 conflict resolves in §6's favor; anything §6 doesn't cover →
leave as-is and note it (do not invent new standards).

## Prove it (per instance)
1. `npm test` → exit 0 (guards incl. hex guard — paste verdicts).
2. `npm run build` → clean. 3. `npm run test:budget` → green (tab chunk row).
4. `npm run test:ui` → green if the tab has tests.
5. Browser smoke: full tab journey (open, primary action, empty state if
   reachable, light+dark) + before/after screenshot pairs.

## Stop conditions
- "Polish" requires changing behavior/logic → out of scope; new card proposal.
- The tab needs a LAYOUT redesign (not alignment) → STOP, present options to
  the founder with mockup screenshots.
- Two genuine failed attempts → BLOCKED.

## Finish line (per instance, rule 04 §3)
- Commit `polish(design): [TAB] v2 pass [T-208·[TAB]]` → board instance DONE →
  MEMORY (screenshot links) → EDGE-CASES if traps found.
