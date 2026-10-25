# T-503 · Menu destination — services table v2, pricing tools, share

> PRIORITY: P1 · EPIC: E5 App Redesign (ADR-0010) · DEPENDS: T-501 · SIZE: L
> Founding source: AUDIT-2026-10-25-UIUX (SVC-3…SVC-7, SVC-9, NAV-6, DASH-3) + REDESIGN-IA-V2 §3.2

## Why (plain language — the salon owner's stake)
The menu is where money is made or lost, yet loss-makers are shown as colored
chips you must learn, the combos show what the CLIENT saves but never what the
SALON keeps, and the pricing tools are scattered across two tabs. One room for
pricing = owners finally steer prices weekly.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-25)
- `src/components/ServicesTab.jsx` — card list + health filter chips (All/Healthy(47)/Narrow(16)/Below Cost(11)/Needs Review) + `Showing 74 of 74`; NO sort-by-margin; row actions Inspect/Edit/Delete; inline price input.
- `src/components/ServicesTab.jsx:919–928` — Clear Menu button; `:1534+` its confirmation modal (KEEP guard).
- `src/components/BusinessToolsTab.jsx` — 4 sub-tools (Discount Erosion Simulator, Hair Length & Density, Combo Package Builder, Monthly Target Planner) + writes 12 `salonprice_tools_*` localStorage keys (TRU-5).
- `src/components/MenuCardTab.jsx` — rate card live preview (best-in-class; keep pattern) + `api.qrserver.com` QR (T-113's item).
- `src/components/FormulasTab.jsx` (1,466 lines) — standalone math-proof tab (NAV-6).

## Rules you must NOT break
- Fix-All stays guarded per T-301 (preview-diff + undo); this card adds ROW-level safe-price with inline preview + undo toast — engine calls only.
- Hair-length matrix gets ONE home: Menu→Tools global matrix + per-service inline reference (single source of truth, SVC-4).
- Migrate `salonprice_tools_*` keys into the salon data blob through the dataAccess seam (TRU-5) — no new ad-hoc localStorage keys.
- v2 tokens; `.nums-tabular` money; icon+word status; virtualize/paginate >100 rows; budgets green.

## Recipe (follow in order; do not improvise)
1. Failing-first tests (Prove it #1).
2. Services home: TABLE default view — columns Service · Category · Duration · Cost · Price · Margin ₹/% · Status; sortable by margin (loss-first default when below-cost > 0); cards view optional; row "Set safe price" inline preview + undo; keep existing filters + showing-N-of-M.
3. Absorb catalog-health widget from old Overview (DASH-3 de-triplification) as the Menu summary strip.
4. Tools section: move BusinessTools' 4 sub-tools here; combo builder gains SALON-profit column (combined cost vs combo price via engine); simulator neutral empty state; target planner wires to real bills for progress; state migration per TRU-5.
5. Share section: rate card (MenuCardTab) moves here; QR stays local-generation pending T-113 (do not worsen the endpoint).
6. Formulas tab dissolves: per-service "Why this price" opens ServiceDetail proof (existing modal); add Menu→"How pricing works" short page reusing FormulasTab's intro content; delete the tab route (redirect per T-501 map).

### Decision default
Default: below-cost count = 0 → default sort = category order. Escalate only if founder wants a different default.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first (Vitest + guard): table renders sortable columns from seeded data; "Set safe price" applies engine price + undo restores; combo builder shows salon profit ≥ engine computation; `salonprice_tools_*` keys absent after migration (blob holds state); no `api.qrserver.com` NEW usages.
2. `npm test` exit 0 (paste). 3. `npm run build` (paste). 4. `npm run test:budget` green. 5. `npm run test:ui` green.
6. Browser drill: sort by loss → top row = biggest loser → row-level safe price + undo; Tools→Combos shows profit per combo; 0 console errors.

## Stop conditions (never improvise past these)
- Engine lacks a helper needed for combo/margin display → STOP, route via T-512.
- Formulas content too entangled to split in one session → ship Menu first, formulas redirect second session (split card on board, note in MEMORY).
- Anchor mismatch / 2 failures / context <30%.

## Finish line (rule 04 §3)
- Commit `feat(menu): services table v2 + pricing tools + share [T-503]` → board DONE → MEMORY → EDGE-CASES.
