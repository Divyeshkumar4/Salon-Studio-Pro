# T-606 · Same-salon Supabase Realtime sync (<5s across devices, offline-safe)

> PRIORITY: P1 · EPIC: Phase 2 E4 (realtime multi-device) · DEPENDS: T-602, T-605 · SIZE: M
> Founding source: ROADMAP Phase 2 Epic 4 & Exit Criterion #4 ("bill created on device A visible on device B <5s"); ARCHITECTURE §1 P2 tier

## Why (plain language — the salon owner's stake)
Today, if your receptionist creates a bill on the front-desk tablet, your phone only sees it after signing out/in or refreshing. Realtime sync pushes new bills, bookings, and menu updates to every logged-in team device in the same salon within 5 seconds — and falls back calmly if WiFi drops.

## What exists today (anchors — VERIFY EACH before editing)
- `src/utils/supabaseClient.js` — initialized `supabase` client (`realtime` built into `@supabase/supabase-js`).
- `src/App.jsx:452-508` — cross-tab `BroadcastChannel(SYNC_CHANNEL)` listener feeding `mergeRemoteSalonData`.
- `src/services/dataAccess.js` — persistence & sync seam.
- `supabase/phase2-tenancy.sql` — `salon_team_state` and `salon_private_economics` keyed by `salon_id`.

## Rules you must NOT break
- Realtime is **P2 Enhanced** (`ARCHITECTURE.md` §1): if WebSocket drops or Supabase is unreachable, P0 local billing & P1 outbox MUST keep working with zero errors or UI freezes.
- Filter subscriptions strictly by `salon_id=eq.<activeSalonId>`; unsubscribe cleanly on sign-out, salon switch, or unmount (no zombie sockets).
- Echo guard: never re-upload or re-broadcast a state change that just arrived from Realtime (no infinite sync loops!).
- Never bypass `dataAccess.js` by importing `supabase` realtime directly in UI components (`rule 01`).

## Recipe (follow in order; do not improvise)
1. Write failing-first tests in `src/utils/test-sync.js`:
   - Mock realtime channel event stream: incoming remote `salon_team_state` payload merges via `mergeRemoteSalonData` (tombstone-aware), ignores identical/own-origin echo (`updatedByDeviceId === DEVICE_ID`), and triggers zero outbound write loops.
   - Verify teardown unsubscribes channel on sign-out / disconnect without throwing offline.
2. Implement `subscribeToSalonRealtime({ salonId, role, deviceId, onRemotePatch, onStatus })` inside `src/utils/supabaseStorage.js` (or `phase2Sync.js` helper + `supabaseStorage` adapter) and export via `src/services/dataAccess.js`.
3. Wire subscription lifecycle in `src/App.jsx` inside a clean `useEffect` gated by active `salonId` and `isSupabaseConfigured`, reusing the echo-guard ref pattern used for BroadcastChannel (`lastReceivedSyncStrRef`).
4. Surface live connection pill state cleanly in `Navbar` / `AuthModal` (`Live sync` / `Saved locally — offline`).

### Decision default
Default: broadcast/subscribe at `salon_team_state` (and `salon_private_economics` ONLY when role is `owner` or `manager`); debounce burst updates at 250ms so <5s SLA holds easily without UI jank.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first realtime echo/merge/teardown tests in `test-sync.js` → passing.
2. `npm test` → exit 0. 3. `npm run test:ui` → exit 0. 4. `npm run build` → clean. 5. `npm run test:budget` → green.
6. Two-browser-profile smoke drill: create bill on Device A → visible on Device B within 5s with 0 console errors and 0 write-back loops.

## Stop conditions (never improvise past these)
- Subscription triggers re-save loop on remote apply → STOP, fix echo guard before proceeding.
- Initial bundle size exceeds budget (`380KB` gz) → keep realtime inside async/lazy seam if needed.

## Finish line (rule 04 §3)
- Commit `feat(realtime): same-salon live sync with echo guard & offline fallback [T-606]` → board DONE → MEMORY entry.
