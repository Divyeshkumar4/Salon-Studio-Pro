# EDGE CASES & TRAPS — Known Landmines (read before risky work)

> Traps that have either already bitten us or will. When you hit a new one,
> ADD IT HERE (that's how the AI team gets smarter across sessions).

## Founder & environment
- **Theme measurements** (13 December 2026). Chrome still creates very short CSS transitions with reduced motion. Wait for each background transition to finish before comparing painted colours, including dialogs. The live app showed six differences in six switches at the instant the root class changed, and zero differences once settled.
- **Partial preview builds** (2026-12-13). The preview at 8b016f9 still imported three removed practice helpers. Updating the guide fixed that build. Publish complete tested changes in one push. Keep the Node major aligned between package metadata and CI. Never change a payment or cloud setting to fix an import error.
- **Workspace regression checks** (2026-12-13). Compare actual computed backgrounds in both themes, including native dialogs. Use visible labels for checkout tests. Exercise card pagination, clearing stock fields and editing a loss-making bill after its first confirmation.
- **Founder is a vibe coder** — cannot verify technical claims. AI must run gates
  itself and SHOW evidence, never say "should work". Plain language always.
- **Project path contains a space**: `…\Desktop\Salon Studio Pro`. Quote paths in
  every shell command (`cd "$HOME/Documents/Salon Studio Pro - Main"`). Unquoted
  paths fail mysteriously.
- **Windows + Git Bash**: use forward-slash bash paths in shell; native paths in
  file tools. `npm` works; some Unix tools differ.
- **Uncommitted changes are NORMAL** — the founder rarely commits. NEVER run
  `git reset --hard`, `git checkout .`, `git clean`, or force-push. Working tree
  = possibly the only copy of founder work.
- **Two tabs of the app open at once** is common (founder habit). Cross-tab sync
  via BroadcastChannel (`salon-sync`) must never be removed.

## Multiple-AI collaboration
- **Another AI may have worked since your last session** — your memory of the code
  is stale. Always: `git status` + re-read [MEMORY.md](MEMORY.md) CURRENT STATE first.
- **"Docs-only" changes CAN break the gates** — guard suites G6/G7 assert the
  CONTENTS of documents (MEMORY sections, DESIGN-SYSTEM markers, TASK-BOARD,
  card sections). Session 5 rewrote DESIGN-SYSTEM.md to v2 and left the suite
  RED for a whole session because "no code changed, gates presumed green".
  Never skip `npm test` because you only touched docs.
- **Task cards go stale as code drifts** — a card's "What exists today" anchors
  are a snapshot, not a promise. VERIFY anchors against the file before editing;
  mismatch = STOP and mark the card STALE (rule 04 §2.4), never "adapt
  creatively".
- **Never "fix" a failing test by weakening it** — that's how the math gets quietly
  broken and the founder loses money. Tests are frozen law (see testing rules).
- **Never bulk-reformat / rename across the codebase for cosmetics** — it destroys
  diffs, confuses other AIs, and risks regressions for zero user value.
- **New npm packages require justification in plain language + founder approval** —
  every dependency is a long-term liability.
- **If asked to do something that contradicts AGENTS.md/rules**: say so plainly,
  cite the rule, propose the compliant path. The founder can override (it's their
  company) — but they must override KNOWINGLY, never silently.
- **Two AI tools working at the same moment**: re-check `git status` before every
  commit; foreign mid-session changes = stop and coordinate via MEMORY
  (rule 04 §7). Never build on mystery edits — they may be another AI's WIP.
- **Never stage blindly with `git add -A`**: always inspect `git status` before
  staging. An untracked stale copy of a separate project (e.g., `Saturn/` left
  behind after relocation to Desktop per ADR-S04) can sit in the workspace and
  would pollute `origin/main` if staged blindly.

## Data safety
- **localStorage full on low-end phones** → red banner flow exists; never remove it.
- **Cloud payload >800KB** → named error `SUPABASE_PAYLOAD_TOO_LARGE` + archive flow;
  never silently grow payloads.
- **Corrupt import/backup** → reject with named error, quarantine to
  `salonprice_pro_last_good`; never persist partial state.
- **Clock skew**: client clocks never decide merge order — server timestamps only.
- **Offline 7+ days then reconnect**: outbox replays with backoff; ops are
  idempotent. Don't add non-idempotent sync paths.
- **Node test env has no localStorage** — `loadSalonData()` there returns defaults
  clone WITHOUT `schemaVersion` (only `mergeWithDefaultSalonData` stamps it).
  Tests must mirror the browser flow: load → merge.

## Infrastructure
- **Supabase free tier pauses** — keepalive workflow (`.github/workflows/supabase-keepalive.yml`)
  must stay; deleting it risks silent auth breakage.
- **`.env` holds the publishable anon key** (safe to bundle, it's public-by-design);
  a service-role key must NEVER appear in client code or chat.
- **Ports**: dev 3000, preview 4173. Don't change casually — docs reference them.
- **Vercel deploys** — `vercel.json` present; SPA rewrite rules there are load-bearing.

## Design
- **Never hardcode hex colours in components** — use tokens from `index.css` `:root`
  (docs/DESIGN-SYSTEM.md). Hardcoded hex = design drift the next AI can't control.
- **Print CSS (`.no-print`) must survive every redesign** — rate-card printing
  depends on it.
- **Status = icon + word, never colour alone** (visual-hierarchy rule) — colour-blind
  owners exist; also India-market cheap screens wash out hues.
- **44px minimum touch targets** (320–430px phones) — never shrink for aesthetics.

## Known defects — Phase 1 burn-down (2026-10-24 audit; closed 2026-11-26)

**P0 — data loss (all fixed):**
- ~~**Two-tab overwrite**~~ **FIXED 2026-10-25 (`f4691be`, T-102)**: listener +
  per-entity LWW merge restored; proven live in a two-tab browser drill (both
  directions, no reload, 0 idle DOM mutations, 0 console errors). Phase 2 sync
  engine primitives (`recordTombstone`, `pruneTombstones`, `mergeTombstones`,
  `mergeConfigObjects`) and the 1,200-scenario risk gate (`Suite S7`) landed
  in `1d129e5` (`T-602`); note: NEVER auto-prune `tombstones` inside
  `mergeRemoteSalonData` using wall-clock `Date.now()`, because synthetic/old
  device timestamps would lose tombstones mid-merge. UI wiring of delete
  tombstones and the field-level config conflict modal land in `T-605`/`T-610`.
- ~~**Login hydration data loss**~~ **FIXED 2026-11-26 (`aba5626` + Session 16 closeout, T-103/T-104)**:
  3-way `resolveHydration` + conflict prompt + 120-scenario property suite (`S6.1`)
  + envelope-unwrapping `readLastGoodSnapshot`/`restoreLastGoodSnapshot` in
  `BackupModal` with automatic pre-restore backup and `QUARANTINE_CORRUPT` alert.

**P1 — wrong money/data (all fixed):**
- ~~`cloneArrayOrDefault` (storage.js) treats EMPTY arrays as missing~~ **FIXED 2026-11-26 (`aba5626`, T-105)**: empty arrays preserved (`test-math.js` Test 33).
- ~~JSON file import replaces everything instantly~~ **FIXED 2026-11-26 (`aba5626` + Session 16 closeout, T-106)**: `ConfirmDialog` gate + `writeImportUndoSnapshot` (`IMPORT_UNDO_KEY`) + 10s Undo toast.
- ~~Margin+commission ≥95% ⇒ engine divisor floor 0.05 ⇒ 20× cost~~ **FIXED 2026-11-26 (`aba5626`, T-107)**: `priceWarning: 'margin-commission-degenerate'` skips auto-apply & Fix-All.
- ~~Package/membership SALES book full price as same-day profit~~ **FIXED 2026-11-26 (`aba5626`, T-108/T-109)**: `classifySale` / `recognizedProfitForSale` / `summarizeSalesAccounting` separate unearned deposits from recognized profit in Today Hero, Day Close & Monthly P&L.
- ~~In-flight debounced cloud saves can interleave~~ **FIXED 2026-10-25 (`481354c`, T-101)**:
  coalescing single-flight sequencer (`createCloudSaveSequencer`).
- ~~Outbox ops are enqueued forever, never drained, and carry no payload~~ **FIXED 2026-11-26 (`aba5626` + Session 16 closeout, T-402)**:
  `drainOutbox` exponential backoff + dead-letter cap + 120-op storm property suite (`S6.3`) + coalesced `whole-blob-<userId>` ops + Settings/Backup dead-letter UI.

**P2/P3 — UX correctness (all fixed or deferred by founder):**
- ~~UTC `toISOString().slice(0,7)` month keys~~ **FIXED 2026-11-26 (`aba5626`, T-110)**: local calendar day/month keys everywhere.
- ~~Naked "F" keypress fires Fix-All repricing~~ **FIXED 2026-11-26 (`aba5626`, T-301)**: removed F hotkey; added preview-diff confirm + 10s Undo toast.
- ~~Settings rounding option "No Rounding (exact paise)" lies~~ **FIXED 2026-11-26 (`aba5626`, T-111)**: honest label `"Whole rupees (no paise)"`.
- ~~`Date.now()`-based IDs can collide~~ **FIXED 2026-11-26 (`aba5626`, T-110)**: `makeUniqueId` everywhere.
- ~~Voiding a bill force-revives EXPIRED gift cards/packages~~ **FIXED 2026-11-26 (`aba5626`)**: expiry preserved on void.
- ~~Cloud load path skips `MAX_ARRAY_LENGTHS` caps~~ **FIXED 2026-11-26 (`aba5626`, T-111)**: `sanitizeAndCapSalonData` applied on cloud load.
- ~~Stock qty input has no upper bound~~ **FIXED 2026-11-26 (`aba5626`, T-111)**: clamped `[0, 1,000,000]` with warning toast.
- ~~`api.qrserver.com` leaks salon name + fails offline~~ **DEFERRED / REMOVED 2026-11-26 (T-113)**: founder chose Option C (no QR package in Phase 1); dead endpoint removed alongside legacy `GrowTeamTab.jsx`; local invoice QR remains scoped for Phase 3.
- ~~BackupModal/Navbar `|| 74` fallbacks~~ **FIXED 2026-11-26 (`aba5626`, T-112)**: real counts only.
- ~~Impure setState updaters~~ **FIXED 2026-11-26 (`aba5626`, T-112)**: pure updaters.
- ~~Dead `insertHotRow` spreads row keys as columns~~ **FIXED 2026-11-26 (`aba5626`, T-404)**: `buildHotInsertRecord` SQL whitelist tested in `S5.3`.

**New landmines for future agents (permanent):**
- Any "sync works" claim must name the listener test — the poster-only
  BroadcastChannel regression is exactly how docs lie (ARCHITECTURE §5 was wrong
  about this until 2026-10-24).
- **CI hex guard G9 is LIVE (`T-206`)**: zero hardcoded hex/rgba literals allowed
  in `src/components/**/*.jsx` (`scripts/design-hex-baseline.json` = `{}`). Use
  CSS `var(--...)` tokens or `src/design/tokens.js`; `npm test` fails on any
  new raw color literal.
- Confetti palettes (`src/design/tokens.js`) and `window.open` print documents
  (`src/utils/printTemplate.js`) are centralized and enforced by guard suite G9.

**Session-8 audit additions (2026-10-25 — closed 2026-11-26 in Epic 5):**
- ~~**P1 MON-1 (→T-512)**~~ **FIXED (`aba5626`)**: billing math helpers moved to `pricingCalculations.js` (guarded by G8).
- ~~**P1 TRU-1 (→T-511/T-504)**~~ **FIXED (`aba5626`)**: `BackupModal` factory reset requires typing `RESET` + auto-snapshots first.
- ~~**P2 TRU-5**: BusinessToolsTab writes 12 rogue keys~~ **FIXED (`aba5626`)**: legacy `BusinessToolsTab.jsx` deleted; `MenuDestination` holds the 4 tools cleanly.
- ~~**UTC month/date keys / `Date.now()` IDs / `.nums-tabular` / Naming drift**~~ **FIXED (`aba5626`)**: 5 destinations (`Today / Menu / Money / Clients / Team`) enforced by `destinations.js` + G8.
- **0 console errors** remains the permanent regression bar across all 5 destinations.


## Testing & verification
- **`npm test` now runs FOUR scripts** (math + fuzz + guards + **sync**). A
  failure in ANY suite blocks everything. Budget gate (`npm run test:budget`)
  runs after build.
- **Browser smoke catches what ALL node gates miss** (2026-10-25, T-102): bare
  `useRef` used in App.jsx without being in the React import list passed
  `npm test` (suites never render App), passed `vite build` (no undefined-global
  check), and only the browser drill exposed it via the ErrorBoundary. Any
  App.jsx wiring change NEEDS a real browser load, not just green node gates.
- **IAB browser automation quirk (ZCode in-app browser)**: Playwright
  `fill()`/`press()` on controlled React inputs do NOT reach React's event
  delegation there — the DOM shows the typed text while React state never
  changes (dangerous false-positive "edit"). `el.click()` via evaluate DOES
  work with React. For input flows, prefer click-driven UI paths, or dispatch
  focus → native-setter+input → wait for re-render → blur as SEPARATE async
  steps (a synchronous blur commits the STALE closure value).
- **Local gates green ≠ CI green — CHECK CI AFTER EVERY PUSH** (2026-10-25):
  CI had failed on EVERY push since 2026-10-23 without anyone noticing; local
  Node 24 ran the same suites green while CI's Node 20 crashed vitest 5's
  workers at startup. Fixed by pinning the workflow to Node 24 (`484fc53`).
  **GitHub CLI is installed + authed** — after any push run
  `"C:\Program Files\GitHub CLI\gh.exe" run list --limit 1` (PATH resolves `gh`
  in new shells) and paste the conclusion in the session memory.
- **Guard suite may fail on legit architecture changes** (e.g., renaming a tab
  component): update guards deliberately IN THE SAME CHANGE, never delete them.
- **HTML5 `min="0.1"` + `step="0.5"` blocks integers (`1`, `2`) on native submit**
  (2026-11-26): valid HTML5 steps start from `min` (`0.1, 0.6, 1.1...`), so setting
  `step="0.5"` with `min="0.1"` causes Chrome/browser form validation to reject `1`
  and `2`. Always use `step="any"` on decimal inputs whose `min` isn't a clean
  multiple of `step` (e.g. `loyaltyRupeePerPoint`, commission/salary decimals).
- **`handleSaveSettings` must functional-merge nested objects (`salonInfo`, `capacity`)**
  (2026-11-26): passing partial `{ salonInfo: { loyaltyEnabled } }` must merge inside
  `setSalonData((prev) => ...)` against `prev.salonInfo` so rapid back-to-back saves in
  one React tick cannot clobber each other with stale closure props.

- **Vercel preview variables** (2026-12-12). Vercel injects VITE_VERCEL_ metadata even when no cloud connection was configured. Exclude it from the resolved environment before validating all other public variables. Test with and without explicit Supabase settings.
- **Offline upgrade** (2026-12-12). A reload may still open the prior cached app. Close the site's tabs and reopen online so the service worker can activate. Clearing site data can remove salon records.

- **Menu labels and recipes** (2026-12-12). The product benchmark uses name and category keywords. Compare estimates before and after a rename. Prefer stable IDs for bundles and include every linked service in the same preset.
- **Practice isolation** (2026-12-12). Keep fictional visits, stock levels and payment choices inside the mounted guide. Do not pass owner data or real payment callbacks into practice. Verify restart and exit in a fresh profile and with an existing record.

## Consolidation · 13 December 2026

Check saved changes as well as branches when archiving a checkout. The public Desktop stash contains a hosted-build fix already in the update. The protected Documents .agents folder is older than maintainers. Keep local recovery archives private.

## Studio controls · 13 December 2026
- Test a palette route twice with a different section selected in between. The rate card previously pointed at an obsolete section and a repeated request could leave a different tab active.
- Check selected people before and after splitting a bill evenly. Clearing all selection state restores the full available team. Empty bills have no commission lines yet.
- A form can fit the phone while the amount inside an input is clipped. Check the actual space for digits after currency, suffix and numeric stepper padding at 320px.

## Launch and updates · 13 December 2026
- A Vite preview for testing can hold the project development lock. Keep Start-App on localhost:3000 and reuse only the matching checkout. Changing the address changes the browser storage visible to the owner.
- Verify a mixed deployment fails installation. Exercise two tabs with a bill in progress, then reload offline. The previous page may need one normal refresh after initial rollout. Never clear site data for an app update.
