# T-205 · Rebuild light mode as a true dual-token system (delete the 412-rule override sheet)

> PRIORITY: P1 · EPIC: E2 (step 3 of DESIGN-SYSTEM §8) · DEPENDS: T-202, T-203, T-204 · SIZE: L
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2; audit: 412 `html.light` substring-override rules

## Why (plain language — the salon owner's stake)
Light mode today is a pile of 412 patch rules painted over the dark design —
fragile, inconsistent, and the reason light mode always looks second-class.
After the purge, light mode becomes ONE clean set of token values: flip the
theme, every screen follows. Daylight readability on cheap phone screens is a
real India-market requirement, so light must be genuinely first-class.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/index.css` — ~412 `html.light` (or `.light`) substring-override CSS rules
  layered over the dark base; plus the `.light` token block T-201 already
  re-pointed to Paper values.
- Theme switch lives in Settings (dark default per FC-17).
- DESIGN-SYSTEM §2 — the Paper token block (the ONLY thing light mode should
  need once overrides are gone).

## Rules you must NOT break
- Light mode is generated from the SAME token names as dark (§2 law): after
  this card, adding ANY new `html.light` substring-override rule is forbidden
  forever (rule 03 §10).
- Both modes WCAG AA (§7): body ≥4.5:1 — verify with browser devtools contrast
  checker on text+bg pairs, note the results.
- Guard-asserted tokens survive (G6). Print rules (`.no-print`) survive.
- This card runs ONLY after T-202/203/204 (components already token-driven) —
  otherwise deleting overrides breaks un-purged screens.

## Recipe (follow in order; do not improvise)
1. Failing-first check: a tiny node script or grep-based guard that counts
   `html.light` override rules (target: 0 beyond the single `.light` token
   block). Record the starting count (~412).
2. Delete the override sheet in index.css section by section (not one giant
   blind delete): after each section, visually verify the affected screens in
   LIGHT mode against the §2 tokens; fix by adjusting the TOKEN VALUE (never by
   re-adding an override).
3. Where a component still hardcodes dark-only assumptions (e.g. white text on
   var-less backgrounds) → fix the component to tokens (should be rare post-
   purge; if common, T-202..204 missed spots — fix and note them).
4. Screenshots of EVERY tab in light mode (release-note law: light+dark both
   photographed).

### Decision default
Default: any light-mode imperfection is fixed at the TOKEN level in §2's block.
If a token value itself must change to look right, update DESIGN-SYSTEM.md §2
in the same commit (spec and code move together).

## Prove it (definition of done — paste receipts)
1. Override-rule count = 0 (paste grep + number); `.light` block remains as the
   single light definition.
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget`
   → green (CSS shrank — paste numbers). 5. `npm run test:ui` → green.
6. Browser smoke: EVERY tab in light mode + dark mode; contrast checks noted
   for at least text-primary/secondary + the 4 semantics on card surfaces.
7. Founder sign-off step (ROADMAP exit criterion): share preview link for a
   look on a real phone in daylight AND at night — note founder verdict in
   MEMORY (this is a phase exit criterion rehearsal).

## Stop conditions
- T-202/203/204 not all DONE → stop (dependency).
- A screen is unfixable without an override (structural dark assumption) →
  fix the component; if it needs a redesign decision → STOP, report with
  screenshot.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(design): light mode = clean dual-token system [T-205]` → board
  DONE → MEMORY (screenshots + founder verdict) → EDGE-CASES.
