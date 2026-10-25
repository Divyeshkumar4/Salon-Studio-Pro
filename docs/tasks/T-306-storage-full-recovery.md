# T-306 · Storage-full red banner gets a one-click "free space" flow

> PRIORITY: P2 · EPIC: E3 (UX flow debt) · DEPENDS: — · SIZE: M
> Founding source: ROADMAP Phase 1 Epic 3 "storage-full recovery"; EDGE-CASES
> "localStorage full on low-end phones → red banner flow exists; never remove it"

## Why (plain language — the salon owner's stake)
When phone storage fills up, the app shows a red warning — and then leaves the
owner stranded. This card adds the rescue: one click from the banner itself
archives old bills safely (keeping a downloadable copy) and frees space, with
everything shown in plain words BEFORE anything is touched.

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- The red storage-full banner (grep `QuotaExceeded` / storage-full banner in
  App.jsx / storage.js save path).
- `src/utils/phase2Sync.js` — `archiveCandidates` helper EXISTS (exported via
  the seam, guard G1 pins it) — survey what it selects (old bills?).
- `src/utils/storage.js` — save path that catches quota errors.
- No archive/restore flow is wired to the banner today.

## Rules you must NOT break
- **Archived ≠ deleted**: archived bills move to a separate archive key AND a
  downloadable file is offered FIRST; the archive must be re-importable.
- The red banner itself stays forever (EDGE-CASES law — it's the tripwire).
- Auto-save never silently archives — only the owner clicks.
- Persistence via the seam; no packages; tokens for new UI.

## Recipe (follow in order; do not improvise)
1. Failing-first tests: (a) node — archive round-trip: select candidates (bills
   older than threshold) → export snapshot → move to archive key → main payload
   shrinks (assert byte-size drop) → restore re-imports identical data;
   (b) vitest — banner button opens the flow; flow shows what will be archived
   (counts + date range + reclaimed-estimate); confirm is two-tap; cancel safe.
2. Implement: `archiveOldBills` + `restoreArchive` in the storage/phase2Sync
   layer (reusing `archiveCandidates`), exported via the seam.
3. UI: banner → "Free up space" → preview modal → "Download copy" (mandatory
   first step) → confirm → archive → banner clears; a Settings entry lists the
   archive (count, date, restore button).

### Decision default
Default threshold: bills older than 12 months are candidates; owner sees and
confirms the exact list; archive kept until the owner deletes it explicitly.

## Prove it (definition of done — paste receipts)
1. Tests (a)+(b) failing-first → passing (paste).
2. `npm test` → exit 0. 3. `npm run build` → clean. 4. `npm run test:ui` green.
5. Browser smoke drill (TESTING.md §5 style): fill localStorage near quota
   (DevTools: CDP or seed large state) → banner → flow → download offered →
   archive → banner clears → app still saves fine → restore brings bills back.

## Stop conditions
- `archiveCandidates` semantics don't fit (wrong shape) → adapt INSIDE the
  helper deliberately + guard G1 still green; if the guard must change → report.
- Real quota simulation is impossible in this environment → do state-level
   simulation + document the manual drill for RELEASE.md runbook.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `feat(storage): one-click free-space from quota banner [T-306]` →
  board DONE → MEMORY (note the manual drill addition to RELEASE.md runbook) →
  EDGE-CASES.
