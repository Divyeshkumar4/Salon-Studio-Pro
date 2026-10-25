# T-103 · Stop login from erasing newer local work (freshness compare + conflict prompt)

> PRIORITY: **P0** · EPIC: E1 (data-trust repairs, audit item #2) · DEPENDS: T-101 · SIZE: L
> Founding source: EDGE-CASES "Known defects" P0; ROADMAP Phase 1 Epic 1.2

## Why (plain language — the salon owner's stake)
Signing in on a device where you worked OFFLINE can replace today's bills with
an older cloud copy — the app asks "which copy is newer?" using a number that is
always blank on a fresh page load, so the cloud wins even when it is older. A
day of work can vanish. Second-worst known bug (P0).

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/App.jsx:~263–285` — login hydration block: loads cloud record, compares
  `localStamp` (read from `lastSyncedCloudStrRef` — **null after fresh page
  load**) via `isCloudNewer(localStamp, cloudRecord.updatedAt)` → always true →
  hydrates cloud over local, quarantining local to `salonprice_pro_last_good`.
- `src/App.jsx:~285` — after hydrate it force-saves cloud.
- `src/utils/phase2Sync.js` — `isCloudNewer` exists (pure).
- `salonData.updatedAt` — maintained on saves (verify in storage.js / App save path).

## Rules you must NOT break
- Quarantine-before-hydrate MUST stay (it feeds T-104's restore UI).
- Server timestamps decide merge order, never client clocks (rule 01 #11).
- Never weaken tests; persistence via the seam; no schema changes; no packages.

## Recipe (follow in order; do not improvise)
1. Failing-first property tests in `src/utils/test-sync.js` (extend; ≥100 login
   scenarios): fresh device (no local) → hydrate; local edits since last sync +
   older cloud → KEEP LOCAL, schedule push; cloud newer than last-synced stamp
   with NO local divergence → hydrate; BOTH diverged → conflict outcome flagged.
2. Persist the last-synced cloud snapshot stamp in localStorage (e.g. key
   `salonprice_pro_last_cloud_sync`, written on every successful cloud save/read
   and after hydration) — this is the missing "what the cloud looked like last
   time I talked to it" baseline (three-way compare: local vs last-synced vs cloud).
3. Implement the compare as a pure exported function in `phase2Sync.js`
   (e.g. `resolveHydration(local, lastSyncedStamp, cloudStamp)` →
   `hydrate|keep-local|conflict`), route the App.jsx block through it.
4. Conflict UI: small modal (Reuse Toast/modal patterns) — "This device has
   changes that are not in the cloud, and the cloud has changes this device
   doesn't have." Buttons: **Keep this device's data** (default) / **Use cloud**
   / both explained in one plain line. Every path quarantines first (existing
   behavior).

### Decision default
Default on conflict = keep LOCAL (founder's newest work), cloud gets overwritten
by the next sequenced save (T-101). Never auto-merge on conflict.

## Prove it (definition of done — paste receipts)
1. Failing-first login property suite ≥100 scenarios green (with T-102's, the
   combined ≥200 Phase 1 exit criterion is met — say so in the receipt).
2. `npm test` → exit 0 (paste all verdict lines). 3. `npm run build` → clean.
4. `npm run test:ui` → green (conflict modal renders; default button keeps local).
5. Browser smoke drill: DevTools offline → add a bill → online → sign in →
   conflict prompt appears → "Keep this device's data" → bill survives AND cloud
   gets it after the next save (check via second profile or Supabase Studio).

## Stop conditions (never improvise past these)
- T-101 not DONE (dependency — sequencing must exist first).
- `salonData.updatedAt` turns out not to be maintained per edit → STOP, report
  (that changes the design; do not silently invent stamps).
- Anchors mismatch / two genuine failed attempts → BLOCKED + report.

## Finish line (rule 04 §3)
- Commit `fix(sync): 3-way login hydration compare + conflict prompt [T-103]` →
  board DONE → MEMORY entry → traps → EDGE-CASES.
