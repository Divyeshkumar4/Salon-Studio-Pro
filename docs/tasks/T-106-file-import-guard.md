# T-106 · Make file import as safe as cloud restore — confirm + auto-snapshot + undo

> PRIORITY: P1 · EPIC: E1 (data-trust repairs, audit item #4) · DEPENDS: — · SIZE: M
> Founding source: EDGE-CASES "Known defects" P1; ROADMAP Phase 1 Epic 1.4

## Why (plain language — the salon owner's stake)
Importing a backup file INSTANTLY replaces everything — no "are you sure?", no
automatic safety copy. Importing the wrong file (an old backup by mistake) wipes
today's salon with no way back. Cloud restore already has this protection; file
import doesn't. Same guard, same safety.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/utils/storage.js` — `parseBackupFile` (validates + named errors) and
  `exportToJsonFile`; both re-exported via the seam (guard G1).
- Backup UI: BackupModal component (`src/components/modals/` — locate; the
  Navbar backup button opens it) — has export; import fires immediately.
- Cloud restore path (App.jsx login hydration) — the reference UX that HAS the
  quarantine guard: study it and mirror the pattern.

## Rules you must NOT break
- `parseBackupFile` validation contract unchanged: corrupt files → named error,
  never persist partial (edge matrix law).
- Snapshot must be restorable OUTSIDE the app's normal state (if import
  corrupts state, the snapshot still exists in localStorage).
- No new packages; persistence via seam; v2 tokens in any new UI (rule 03).

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) node — import flow writes a pre-import snapshot
   under a dedicated key (e.g. `salonprice_pro_import_undo`, single generation)
   BEFORE replacing state; restore function round-trips it; (b) vitest — import
   click 1 arms ("This will REPLACE everything. A safety copy of today's data
   will be saved."), click 2 (confirm) executes; single click does nothing.
2. Add seam functions (e.g. `writeImportUndoSnapshot`, `restoreImportUndo`) in
   `dataAccess.js`; wire into the import handler.
3. UI: two-tap confirm + post-import toast "Imported N services, M bills.
   Wrong file? Undo (10s)" — undo restores the snapshot (keep the snapshot even
   after the toast expires; it's the same one-generation slot, overwritten only
   by the next import).

### Decision default
Default: ONE undo generation per import (not a history). Undo window toast 10s,
snapshot persists after the toast closes (recoverable via Settings — note for
T-104 synergy in the commit).

## Prove it (definition of done — paste receipts)
1. Failing-first tests (a)+(b) seen failing → passing (paste).
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:ui` → green. 5. `npm run test:budget` → green.
6. Browser smoke drill (TESTING.md §5.7): import a wrong/old file → confirm
   gate → snapshot written → Undo → exact previous state back (compare service
   + bill counts); import a corrupt file → named error, nothing replaced.

## Stop conditions (never improvise past these)
- The import path doesn't route through `parseBackupFile` (staleness — another
  AI changed it) → STOP, report.
- Confirm-gating requires redesigning BackupModal beyond adding a step → STOP,
  report scope.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(backup): import confirm + auto-snapshot + undo [T-106]` → board
  DONE → MEMORY → EDGE-CASES (update the "File import replaces everything"
  burn-down line as FIXED).
