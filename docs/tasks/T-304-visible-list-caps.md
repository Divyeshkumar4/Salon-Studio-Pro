# T-304 · Visible caps — "Showing N of M · Load more" everywhere lists truncate

> PRIORITY: P2 · EPIC: E3 (UX flow debt) · DEPENDS: — · SIZE: M
> Founding source: ROADMAP Phase 1 Epic 3 "visible caps"; audit P2/P3

## Why (plain language — the salon owner's stake)
Long lists (stock items, ledger entries, gift cards, clients grid) silently
show only the first N — the owner thinks records are MISSING when they're just
cut off. Every cut-off list must SAY so and offer "Load more".

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Silent truncations per audit: stock ~60, ledger ~30, gift cards ~20–30
  (locate `.slice(0,` caps in ProductsTab, DailyBusinessTab/ledger views,
  GrowTeamTab gift-card views).
- Clients grid: no pagination (GrowTeamTab or DailyBusinessTab clients view).
- Reference pattern: ServicesTab already paginates (rule 01 #9 cites it).

## Rules you must NOT break
- Caps stay (they're performance protection on low-end phones) — this card
  makes them HONEST, not removed. 44px Load-more button, tokens, focus-ring.
- Lists >200 rows paginate or virtualize (rule 01 #9).
- No behavior/data changes — display layer only.

## Recipe (follow in order; do not improvise)
1. Failing-first vitest: for each list — with M > cap items, render shows
   "Showing {cap} of {M}" + Load more; click → next page appended; all loaded
   → message disappears. Clients grid: paginate at 24/page (grid-friendly).
2. Build one tiny shared component (e.g. `LoadMoreFooter` with total/shown/
   onLoadMore) — reuse in every site (no copy-paste variants).
3. Apply to every truncation site found in step 1's survey (grep `.slice(0,`
   across components; LIST all sites in the receipt — including any the audit
   missed).

### Decision default
Default page size = existing cap value (no cap changes); clients grid 24/page.
"Load more" (button) not infinite-scroll (works offline, predictable).

## Prove it (definition of done — paste receipts)
1. Vitest suite green (paste; enumerate covered lists).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:ui` green.
5. `npm run test:budget` → green.
6. Browser smoke: seed >cap stock/ledger/gifts/clients (DevTools state edit) →
   counters true, Load more works, search+cap interplay sane (search resets
   paging).

## Stop conditions
- A truncation is load-bearing for performance in a way Load-more breaks
  (measure!) → report with numbers, propose virtualization as separate card.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(ux): visible caps + Load more across lists [T-304]` → board
  DONE → MEMORY (site list) → EDGE-CASES.
