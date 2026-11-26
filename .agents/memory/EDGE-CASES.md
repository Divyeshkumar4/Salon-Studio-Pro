# EDGE CASES & TRAPS — Known Landmines (read before risky work)

> Traps that have either already bitten us or will. When you hit a new one,
> ADD IT HERE (that's how the AI team gets smarter across sessions).

## Founder & environment
- **Founder is a vibe coder** — cannot verify technical claims. AI must run gates
  itself and SHOW evidence, never say "should work". Plain language always.
- **Project path contains a space**: `…\Desktop\Salon Studio Pro`. Quote paths in
  every shell command (`cd "/c/Users/divye/Desktop/Salon Studio Pro"`). Unquoted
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

## Known defects — Phase 1 burn-down (2026-10-24 audit; fix order = ROADMAP Phase 1 Epic 1)

**P0 — data loss (fix FIRST, test-first law applies):**
- ~~**Two-tab overwrite**~~ **FIXED 2026-10-25 (`f4691be`, T-102)**: listener +
  per-entity LWW merge restored; proven live in a two-tab browser drill (both
  directions, no reload, 0 idle DOM mutations, 0 console errors). Remaining
  known limitations (Phase 2 territory, by design per card T-102): an entity
  DELETED in one tab reappears if another tab still holds it (no tombstones);
  two tabs editing the same CONFIG object (salonInfo/capacity) concurrently →
  last saver wins the whole object.
- **Login hydration data loss**: fresh page load ⇒ local stamp compare is always
  null ⇒ cloud replaces newer local offline edits. Quarantine copy
  (`salonprice_pro_last_good`) is written but NOTHING ever reads it (no restore UI).
  Fix: real freshness compare + conflict prompt + Settings→Recover saved copy.

**P1 — wrong money/data:**
- `cloneArrayOrDefault` (storage.js) treats EMPTY arrays as missing ⇒ "Clear menu"
  reload resurrects 74 demo services; deleting all staff resurrects demo staff and
  silently changes blended labor rates. Empty ≠ missing.
- JSON file import replaces everything instantly — no confirm, no snapshot
  (cloud restore HAS the guard; file import doesn't).
- Margin+commission ≥95% ⇒ engine divisor floor 0.05 ⇒ 20× cost "safe price"
  silently applied by Fix-All; imported files bypass UI clamps entirely.
- Package/membership SALES book full price as same-day profit AND redemptions
  book full service profit ⇒ daily/monthly profit double-counted (Day Close, P&L).
- ~~In-flight debounced cloud saves can interleave — stale payload can land last
  and regress the cloud copy~~ **FIXED 2026-10-25 (`481354c`, T-101)**:
  coalescing single-flight sequencer (`createCloudSaveSequencer`) — only the
  newest payload is ever written; property suite pins 150 randomized
  interleavings (see `src/utils/test-sync.js` S1).
- Outbox ops are enqueued forever, never drained, and carry no payload; unbounded
  growth toward localStorage quota during long offline sessions.

**P2/P3 — UX correctness:**
- UTC `toISOString().slice(0,7)` month keys are wrong 00:00–05:30 IST on the 1st
  (GrowTeamTab attendance/purchases/P&L) — use `todayKey` from salesAnalytics.
- Naked "F" keypress fires Fix-All repricing of every loss service (no confirm,
  no undo).
- Settings rounding option "No Rounding (exact paise)" actually rounds to whole
  rupees (`case 'none': Math.round`) — label vs behavior mismatch (see FC-05).
- `Date.now()`-based IDs (`client-`, `cm-`, `gc-`, `cp-`) can collide same-ms —
  use `uniqueBillId` pattern (opsExtended).
- Voiding a bill force-revives EXPIRED gift cards/packages (`status:'active'`
  unconditionally, ignores `expiresISO`).
- Cloud load path skips the `MAX_ARRAY_LENGTHS` caps that file import enforces.
- Stock qty input has no upper bound (1e12 accepted).
- `api.qrserver.com` (Day Close booking QR) leaks the salon name + fails offline
  — generate QR locally.
- BackupModal/Navbar `|| 74` fallbacks show "All 74 services synced" on an empty
  menu.
- Impure setState updaters (toasts/counters inside updaters) duplicate in
  StrictMode dev double-invoke.
- Dead `insertHotRow` spreads row keys as columns (id/created_at collision
  landmine when hot tables are wired in Phase 4).

**New landmines for future agents (permanent):**
- Any "sync works" claim must name the listener test — the poster-only
  BroadcastChannel regression is exactly how docs lie (ARCHITECTURE §5 was wrong
  about this until 2026-10-24).
- ~494 hardcoded hex literals + 412 `html.light` substring-override rules are
  being purged in Phase 1 Epic 2 — do NOT add new ones; the CI hex guard will
  fail you.
- Confetti palettes (App.jsx) and `window.open` print-document HTML strings are
  INVISIBLE to token refactors — they must be handled in the shared print
  template migration.

**Session-8 audit additions (2026-10-25 — full register with file:line:
[docs/AUDIT-2026-10-25-UIUX.md](../../docs/AUDIT-2026-10-25-UIUX.md); fix
homes = Epic 5 cards T-501…T-512 per ADR-0010):**
- **P1 MON-1 (→T-512)**: ~240 `Math.*` money ops in components; discount/GST/
  commission RE-IMPLEMENTED in DailyBusinessTab (348/384/397) instead of the
  engine — violates invariant #3; any new billing math MUST call
  `pricingCalculations.js`, never hand-roll.
- **P1 TRU-1 (→T-511/T-504)**: BackupModal "Reset to Master Catalog" is a
  whole-catalog destructive replace sitting unguarded next to import/export —
  needs type-to-confirm + auto-snapshot before anything else touches Backup.
- **P2 TRU-5**: BusinessToolsTab writes 12 `salonprice_tools_*` localStorage
  keys OUTSIDE the data blob — device-local, never synced/backed up, bypasses
  the seam. Don't add more ad-hoc keys; migrate these into the blob or
  sessionStorage during T-503.
- **UTC month/date keys are in 9 sites, not 3** (extends the T-110 item):
  GrowTeamTab 173/198/334, MenuCardTab:399, salesAnalytics:12, opsExtended
  285/288 (+2 harmless filename/log). T-110's card must sweep ALL of them.
- **`Date.now()` IDs at 10 App.jsx sites** (client/mem/cm/gc/cpn/po/pack/cp)
  — T-110 sweep list captured in the register.
- **`.nums-tabular` law has ZERO adoption** (26 files use `font-mono`) —
  every new/rebuilt screen uses the class from T-509 onward.
- **Naming drift is systemic**: 4+ schemes for the same destination
  (Sidebar vs MobileBottomNav vs palette vs H1s) — any new surface must use
  the five IA-v2 names ONLY (ADR-0010), never invent another synonym.
- **0 console errors** across the full 2026-10-25 walkthrough — that's the
  bar; a redesign session that introduces one is a regression, not a wash.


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
