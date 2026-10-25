# T-104 · Add "Recover saved copy" to Settings (read the quarantine that nothing reads)

> PRIORITY: **P0** · EPIC: E1 (data-trust repairs, audit item #2b) · DEPENDS: — · SIZE: M
> Founding source: EDGE-CASES "Known defects" P0; ROADMAP Phase 1 Epic 1.2

## Why (plain language — the salon owner's stake)
Whenever the app replaces local data (e.g. login hydration), it quietly saves the
previous copy as a safety net — but there is NO way to see or restore that
safety net from inside the app. It exists but is unreachable. This card builds
the door: Settings → "Recover saved copy".

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx:~273` — writes the quarantine: `localStorage.setItem(
  'salonprice_pro_last_good', JSON.stringify({ salonData }))` before hydrating.
- `src/utils/phase2Sync.js:~7` — `LAST_GOOD_KEY = 'salonprice_pro_last_good'`.
- Nothing in `src/` READS that key (grep to confirm) — no restore UI exists.
- `src/components/modals/SettingsModal.jsx` (~760 lines) — where the entry goes.
- `src/services/dataAccess.js` — the seam (UI must import persistence only here).

## Rules you must NOT break
- The quarantine WRITE stays exactly as is (do not move/rename the key — guard
  G1 pins `LAST_GOOD_KEY`).
- Restore must never lose current data: snapshot current state to the SAME
  quarantine mechanism (or dated backup key) BEFORE restoring — restoring is
  itself a replace operation.
- Corrupt quarantine payloads: reject with a named error, never persist partial
  (data-persistence law). Validate through `mergeWithDefaultSalonData`.
- Design: v2 tokens only (rule 03), 44px targets, `.focus-ring`, icon+word status.

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) node/vitest — reading a valid quarantine restores a
   merged, schema-stamped copy; corrupt payload → named error, current state
   untouched; (b) vitest — Settings shows the recover section only when a
   quarantine exists, with its date + service/bill counts; confirm-gated.
2. Add seam functions in `dataAccess.js` (e.g. `readLastGoodSnapshot`,
   `restoreLastGoodSnapshot`) that read → `jsonParseSecure` → validate →
   pre-restore snapshot → return the merged copy. UI calls only the seam.
3. SettingsModal → Data & backups area: "Recover saved copy" panel — shows
   snapshot date + counts, a one-line plain explanation, confirm button
   (two-tap pattern), success/failure toast, post-restore app reload of state.

### Decision default
Default: keep exactly ONE quarantine generation (no history browser) — matches
current write behavior. Multiple generations = future card if the founder asks.

## Prove it (definition of done — paste receipts)
1. Failing-first tests (a) and (b) above, seen failing → passing.
2. `npm test` → exit 0 (paste verdicts). 3. `npm run build` → clean.
4. `npm run test:ui` → green. 5. `npm run test:budget` → green (modal touched).
6. Browser smoke: force a quarantine (sign-in hydrate path or DevTools → set the
   key) → Settings shows the panel → restore → data swaps, pre-restore snapshot
   now recoverable in its place; corrupt the key manually → named error toast,
   nothing lost.

## Stop conditions (never improvise past these)
- Another AI already added a reader for the key (staleness law).
- Restore would require schema migration or touching frozen tests → STOP.
- Two genuine failed attempts → BLOCKED + report.

## Finish line (rule 04 §3)
- Commit `feat(settings): recover saved copy (quarantine restore) [T-104]` →
  board DONE → MEMORY entry → traps → EDGE-CASES (also cross-link PLAYBOOKS §1).
