# T-401 · Finish the data-access seam migration — App.jsx imports persistence only via dataAccess

> PRIORITY: P1 · EPIC: E4 (backend hygiene) · DEPENDS: — · SIZE: S
> Founding source: ROADMAP Phase 1 Epic 4; ADR-0006; audit: App.jsx still
> imports storage/supabase directly.

## Why (plain language — the salon owner's stake)
All saving/loading is supposed to flow through ONE doorway (the "seam") so
that when the cloud/sync engine changes, there's exactly one place to update
and test. App.jsx still uses two side doors. Closing them means every future
sync fix (T-101…T-103, T-402) is guaranteed to cover everything.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx:~4` — `import { loadSalonData, saveSalonData,
  mergeWithDefaultSalonData } from './utils/storage'`.
- `src/App.jsx:~42` — `import { loadCloudSalonData, saveCloudSalonData } from
  './utils/supabaseStorage'`.
- `src/services/dataAccess.js` — the seam already re-exports ALL of these
  (guard G1 asserts the export list — verify nothing App needs is missing).
- Guard G1 already forbids NEW direct imports; App.jsx is legacy-allowed.

## Rules you must NOT break
- Pure import-swap + call-site adjustments: ZERO behavior change (same
  functions underneath — the seam re-exports the very same implementations).
- Don't migrate OTHER files in this card (grep first: if components also import
  storage directly, list them for a follow-up; App.jsx is the target).
- Never weaken guard G1 (it will now actually protect something real).

## Recipe (follow in order; do not improvise)
1. Grep the whole `src/` for direct `from '../utils/storage'` /
   `'./utils/storage'` / `supabaseStorage` / `phase2Sync` imports outside
   dataAccess.js → record the full list (expected: App.jsx + ErrorBoundary is
   already compliant per guard G3 — verify).
2. Swap App.jsx's two imports to the seam (add missing re-exports to
   dataAccess.js ONLY if genuinely absent — with the same names).
3. Extend test-guards G1: assert App.jsx source contains NO direct
   `'./utils/storage'` / `'./utils/supabaseStorage'` import (failing-first:
   add the check, see it fail on current App.jsx, then do step 2).

### Decision default
Default: re-export, don't move implementations. The seam stays a thin facade
(ADR-0006 wording).

## Prove it (definition of done — paste receipts)
1. New G1 check failing-first → passing (paste both outputs).
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:budget` → green. 5. `npm run test:ui` → green.
6. Browser smoke: full persistence journey — load, edit, auto-save, sign in,
   cloud sync, sign out, offline edit, back online (the drill in TESTING.md §5).

## Stop conditions
- The seam is missing an export App needs AND adding it changes the seam's
  shape materially → report (small design question, not a silent decision).
- Other components also import directly beyond App.jsx → migrate App.jsx only,
  report the list for a follow-up card (blast radius).
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `refactor(data): App.jsx persistence via the seam only [T-401]` →
  board DONE → MEMORY → EDGE-CASES.
