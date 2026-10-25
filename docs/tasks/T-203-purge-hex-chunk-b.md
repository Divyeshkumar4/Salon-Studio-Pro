# T-203 · Purge hardcoded colors, chunk B — services cluster (the pricing screens)

> PRIORITY: P1 · EPIC: E2 (step 2 of §8) · DEPENDS: T-201 · SIZE: M
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2; audit top offenders: AddEditServiceModal 56, FormulasTab 31

## Why (plain language — the salon owner's stake)
The service/pricing screens are where the owner decides what to charge — they
must look intentional and stay consistent with the new design. This chunk has
the two biggest offenders (the 2,060-line service editor alone holds ~56 raw
color codes).

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Chunk B files: `ServicesTab.jsx`, `modals/AddEditServiceModal.jsx` (~56 hex),
  `modals/ServiceDetailModal.jsx`, `modals/HairLengthMatrixModal.jsx`,
  `modals/MenuPresetsModal.jsx`, `MenuCardTab.jsx`, `FormulasTab.jsx` (~31),
  `QuickPriceEstimator.jsx`, `SmartPriceApply.jsx`, `InlinePriceInput.jsx`.
- Baseline count command: see T-202 (filtered to these files).
- Health-status colors here are SEMANTIC (healthy/narrow/loss) — DESIGN-SYSTEM
  §3 mapping: success/warning/danger tokens + icon+word, never color alone.

## Rules you must NOT break
- Same as T-202 (tokens only, 1:1 translation, no redesign, no reformatting,
  chunk discipline — don't touch A/C files).
- **Status = icon + word** — if a status is color-only today, fixing that IS in
  scope for this chunk (visual-hierarchy law) — note each such fix.
- Money figures use ink `--text-primary` + `.nums-tabular` where touched.
- Confetti palettes / print-document HTML strings inside these files: DO NOT
  handle here — they are T-207's shared-module job. Leave them, count them,
  note them.

## Recipe (follow in order; do not improvise)
1. Before-count grep for chunk B files.
2. File-by-file token translation (same method as T-202 §2).
3. After-count = 0 (excluding T-207-deferred string literals — list them
   explicitly in the receipt).
4. Before/after screenshots (dark) of: services list, service editor (each
   stage), formulas, menu card preview, quick price estimator.

### Decision default
Same nearest-token mapping default as T-202. Chart-ish visuals inside these
screens use `--chart-1…5` only.

## Prove it (definition of done — paste receipts)
1. Grep counts before/after (paste numbers + the deferred T-207 list).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:budget` →
   green. 5. `npm run test:ui` → green.
6. Browser smoke: full service add→edit→price journey in dark mode; health
   badges show icon+word; screenshot set captured.

## Stop conditions
- Same as T-202 (unmappable meaning → defer with a note; T-201 missing → stop).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(design): purge hardcoded hex — services cluster [T-203]` →
  board DONE → MEMORY → EDGE-CASES.
