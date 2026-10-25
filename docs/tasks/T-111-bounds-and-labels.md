# T-111 · Input bounds and honest labels (stock quantity, cloud caps, "No Rounding")

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #8b) · DEPENDS: — · SIZE: S
> Founding source: EDGE-CASES "Known defects" P2/P3; ROADMAP Phase 1 Epic 1.8

## Why (plain language — the salon owner's stake)
Three small lies the app tells: a stock quantity of 1,000,000,000,000 is
accepted (a typo wrecks inventory value); data loaded from the cloud skips the
size-safety caps that file imports enforce (a fat cloud copy can bloat/crash
the app); and the rounding option labelled "No Rounding (exact paise)" actually
rounds to whole rupees — the label promises something the button doesn't do.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- Stock qty input: `src/components/modals/AddEditProductModal.jsx` +
  `src/components/ProductsTab.jsx` (no upper bound; `Number(val) || 0` only).
- `MAX_ARRAY_LENGTHS` caps enforced in the file-import path (`parseBackupFile`)
  but NOT on the cloud-load path (`supabaseStorage` load → App hydrate).
- Rounding: `src/utils/pricingCalculations.js:~457` — `case 'none':` performs
  `Math.round` (label lies). **Read test-math.js Test 16 FIRST** — it asserts
  all 5 rounding strategies including 'none'; its expectations are frozen.
- FC-05: the founder's chosen DEFAULT is nearest-10 — the default never changes
  in this card.

## Rules you must NOT break
- Frozen math law: Test 16's assertions keep their meaning. The fix here is the
  LABEL (UI), not the math — see decision default. If you believe the math
  should change instead, STOP and report (that's a founder product decision +
  possible mini-ADR).
- Caps reuse the existing `MAX_ARRAY_LENGTHS` contract (same limits as import —
  one list, no forked constants).
- v2 tokens for any new UI states (rule 03).

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) node — cloud-load path applies the same caps as
   import (feed an over-long array through the load/merge path → capped,
   named warning, not silent); (b) node — qty sanitation helper rejects/clamps
   >1,000,000 with a named reason; (c) vitest — qty input shows the boundary
   message; Settings option text matches actual behavior.
2. Cloud caps: apply the import-path cap/sanitize helper in the cloud load
   route (via the seam — single shared function, not a copy).
3. Qty bound: clamp at a sane maximum (1,000,000) with a visible inline message
   ("Stock can't be more than 10,00,000 — check for typos").
4. Rounding label: rename the 'none' option's LABEL to tell the truth
   ("Whole rupees (no paise)") — zero math change. Note in the commit: TRUE
   exact-paise rounding would be a math change = founder decision (flag as a
   question in MEMORY OPEN ITEMS, don't build it).

### Decision default
Default: relabel, don't re-math (honest label, frozen engine). Default qty cap
1,000,000. Cloud caps identical to import caps.

## Prove it (definition of done — paste receipts)
1. Tests (a)(b)(c) failing-first → passing (paste).
2. `npm test` → exit 0 (Test 16 untouched and green — paste its line).
3. `npm run build` → clean. 4. `npm run test:ui` → green.
5. Browser smoke: type 1e12 stock qty → clamped + message; Settings shows the
   honest label; simulated over-cap cloud payload loads capped with warning.

## Stop conditions (never improvise past these)
- Test 16 actually asserts the LABEL string somewhere (unlikely) → report.
- Cloud-load path doesn't route through a seam-reachable function → report.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `fix(data): stock bounds + cloud caps + honest rounding label [T-111]`
  → board DONE → MEMORY (incl. the exact-paise founder question) → EDGE-CASES.
