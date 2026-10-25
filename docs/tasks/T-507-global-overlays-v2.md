# T-507 · Global overlays v2 — Quick Quote overlay, palette v2, shortcuts re-doc

> PRIORITY: P2 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: S
> Founding source: AUDIT-2026-10-25-UIUX (SVC-8, NAV-1 palette names, DES-5 mobile toolbar) + REDESIGN-IA-V2 §2.3/§3.6

## Why (plain language — the salon owner's stake)
Quick Quote works but dead-ends — a quote the client accepts must become a
bill in one tap. The command palette still speaks the old ten-tab vocabulary
after T-501 renames the app. And the phone toolbar carries duplicate buttons.
Small card, big daily-use payoff.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/QuickPriceEstimator.jsx` (462 lines) — works; no quote→bill handoff (SVC-8).
- `src/components/CommandPalette.jsx` (526 lines) — reads App.jsx palette lists (App.jsx:1546–1582: tabs + commands incl. Fix-All entry).
- `src/components/Navbar.jsx` — toolbar: Sync, Quick Quote, Rate Card, theme, shortcuts, Settings (mobile shows duplicates, DES-5).
- `src/App.jsx:1600–1683` — shortcut map + typing/modal guards (KEEP guards).

## Rules you must NOT break
- Quote→bill calls the EXISTING bill flow/handlers (no second pricing path; T-512 law).
- Fix-All stays out of the palette until T-301's preview+undo ships (dangerous action law).
- Number shortcuts now 1–5 = destinations (from T-501's module); document freed keys 6–0 as unassigned.
- v2 tokens; overlay = sheet on mobile (KNOWN-21 overlay law), drawer on desktop; Esc closes; focus trap.

## Recipe (follow in order; do not improvise)
1. Failing-first test (Prove it #1).
2. Quick Quote → overlay component (not page-push on mobile): add "Convert to bill" — prefills Today's cart via existing handler, opens Today→Bill.
3. Palette v2: destinations + commands from T-501's module; actions keep ids; remove Fix-All entry until T-301.
4. Toolbar de-duplication: exactly one of each action (Quick Quote, palette trigger, sync pill, account menu); Rate Card entry becomes Menu→Share link.
5. Re-document shortcuts in ShortcutsModal (1–5 destinations, Q quote, ⌘K, ?; F-key removed pending T-301).

### Decision default
Default: quote conversion opens Today→Bill with cart prefilled but NOT finalized (owner confirms). Escalate only if founder wants instant finalize.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first: Vitest — quote overlay "Convert to bill" produces a Today cart with the quoted service/length/stylist; palette lists exactly the five destination names; Fix-All absent from palette.
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill (390px): Q opens sheet → quote → convert → Today shows cart; toolbar has no duplicate buttons; 0 console errors.

## Stop conditions (never improvise past these)
- Bill-flow handler can't accept prefill → STOP, propose handler extension in MEMORY (no duplicate pricing path).
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(overlays): quote→bill + palette v2 + toolbar dedupe [T-507]` → board DONE → MEMORY → EDGE-CASES.
