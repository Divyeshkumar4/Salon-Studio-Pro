# MEMORY — The Project Brain (every AI reads this FIRST, appends LAST)

> **Purpose**: The founder works through multiple AI assistants. This file is how
> those AIs share one memory. **READ AT SESSION START. APPEND AT SESSION END.**
> Format defined in [SESSION-TEMPLATE.md](SESSION-TEMPLATE.md). Never delete
> history — append only. If this file and a chat's context disagree, THIS FILE WINS
> (chats forget; files don't).

---

## 🚀 NEXT SESSION STARTS HERE

**ROADMAP v2 · Phase 1 — "Trust & Craft"** is the active phase (ADR-0008),
decomposed into **43 task cards** (ADR-0009 + **ADR-0010 redesign**, session
8). T-101/T-102 DONE; **Epic 5 "App Redesign IA v2" added 2026-10-25 after a
founder-mandated full audit** (43 = 31 original + 12 redesign cards
T-501…T-512). Working with the board:
1. No specific founder request? **Do the top READY task from
   [TASK-BOARD](../../docs/TASK-BOARD.md) NEXT UP** — that's **T-103 (login
   hydration, P0)**. Epic 5 starts with **T-201 (token alias) → T-501
   (nav shell)** after the P0/P1 data-trust cards. Read the card file fully
   first; follow [rule 04](../../.agents/rules/04-task-execution.md).
1b. ⚠️ **Parallel track "Saturn" (founder-approved 2026-10-25, ADR-S04)**:
   a **brand-new separate app** (own repo, own AGENTS.md, zero code sharing
   with this app). The Saturn kit folder was **relocated by the founder to
   the Desktop as a standalone kit** (self-contained; all cross-refs
   relative; 41 files) — it is no longer inside this repo. It does NOT
   affect v1 in any way; v1 work continues exactly as below.
2. Emergency request ("data gone" / "app broken" / "tests failing") →
   [PLAYBOOKS](../../docs/PLAYBOOKS.md), matching runbook.
3. Every card is self-contained (anchors, recipe, stop conditions) — small
   models follow literally, stop at first surprise. Test-first law on every fix.
4. ⚠️ **One approval pending**: T-113 (local QR) needs the founder's A/B/C
   choice — ask whenever convenient (decision box inside the card).

⚠️ **Supabase schema changes remain risky actions** — Phase 2 (tenancy) needs
founder approval first; Phase 1 touches NO schema. The founder's salon
(Shiv Unisex) data is production data — never test migrations against it.

**Guardrails while working**: `npm test` → `npm run build` → `npm run test:budget`
(+ `npm run test:ui` for components) before ANY "done", with PASTED receipts.
Docs-only edits still run `npm test` (guards G6/G7 assert document contents).
Design: v2 tokens only (rule 03); the CI hex guard arrives with T-206.

---

## CURRENT STATE (update every session)

- **Phase**: ROADMAP **v2 Phase 1 — Trust & Craft** active (2026-10-24,
  ADR-0008), decomposed 2026-10-25 into 31 task cards (ADR-0009, FC-19) on
  [TASK-BOARD](../../docs/TASK-BOARD.md) — execution law = rule 04. Phase 0
  complete; old Phase 1 (tenancy) is Phase 2. **Execution started session 7:
  T-101 + T-102 DONE (first two data-trust repairs).**
- **App health**: ALL gates green THIS session (2026-11-26, session 15) — `npm test` (`32 suites / 325 assertions` math · `4441/4441` fuzz · `33/33` guards G1–G8 · `27/27` sync) + `npm run test:ui` (`2 files / 20/20 passed`) + `npm run build` (`798ms`) + `npm run test:budget` (`entry 74.1/200KB`, `initial 198/380KB`, `total 252/900KB`, `8 lazy chunks max 13.5KB`). Sessions 12–14 code committed on `main` as `aba5626` (pushed to `origin/main` in session 15).
- **Design**: **v2 "Graphite/Paper"** (Linear-derived, `#5e6ad2` indigo action accent, `--text-on-brand: #ffffff`, ink `.nums-tabular whitespace-nowrap` money numbers — FC-17, ADR-0007) now LIVE in `index.html`, `src/index.css`, `src/components/kit/*`, shared modals, `SmartPriceApply`, `InlinePriceInput`, `MenuCardTab`, and all 5 v2 workspace destinations (`Today / Menu / Money / Clients / Team`, ADR-0010).
- **Open WIP note (RULE 04):** Combined Sessions 12–14 updates (`T-103…T-112`, `T-201`, `T-202`, `T-205`, `T-301`, `T-304…T-306`, `T-401…T-404`, `T-501…T-512`) committed on `main` (`aba5626`); cards remain `IN PROGRESS` until individual per-card Prove-it closeouts and legacy-tab/modal pruning (`AddEditServiceModal.jsx`, superseded tabs, `T-206`, `T-207`) are finished. Leftover untracked `Saturn/` copy on disk was intentionally excluded from `main` per `ADR-S04` isolation (Desktop `Saturn` + `saturn-app` already exist separately).

## OPEN ITEMS (numbered — AI picks up, does not re-derive)

1. **Per-card closeout & legacy pruning** for the `IN PROGRESS` cards shipped in `aba5626` (verify remaining card Prove-it items such as `AddEditServiceModal.jsx` removal for `T-508`, `T-510` 5-destination screenshot matrix archive, and `T-202` zero-hex closeout).
2. **Founder approval wanted (anytime)**: T-113 local-QR A/B/C choice, and confirm removing the leftover untracked `Saturn/` folder inside this workspace (newer standalone `Saturn` and `saturn-app` already live on Desktop).
3. **Remaining Epic 2 cleanup cards**: **T-206** (CI hex guard on active JSX), **T-207** (shared HTML print template across destinations), and pruning superseded legacy tabs once founder is ready.
4. **Phase 2 (tenancy) design work** on paper only during Phase 1 — schema unchanged until founder approves.
5. **Deferred infra**: telemetry → Phase 4; PWA service worker → Phase 4.

---

## SESSION LOG (newest first — append your entry at the TOP of this list)

### 2026-11-26 · Session 15 · Commit & Push Sessions 12–14 Updates to `origin/main`
- **Tool**: Antigravity · **Human**: Founder ("We have done so many updates now push all on the main branch.")
- **Request**: Verify all accumulated working-tree updates and push everything cleanly to the `main` branch.
- **Changed**:
  - Verified full workspace & git state (`git fetch origin`, confirmed `0/0` divergence with `origin/main` before commit; verified `.env`, `.zcode/`, `.mimosa/`, `dist/`, `node_modules/` stay gitignored).
  - Committed all verified Sessions 12–14 app, UI kit, v2 destination, engine, sync, and test updates (`index.html`, `src/**` — 54 files) in `aba5626` (`feat(v2): Graphite/Paper UI redesign, 5-destination IA, and data-trust/accounting fixes`).
  - Intentionally excluded the untracked `Saturn/` folder from staging/push to respect `ADR-S04` isolation (newer standalone `Saturn` and `saturn-app` folders already exist on Desktop) without deleting files without founder consent.
  - Updated `docs/TASK-BOARD.md` (`IN PROGRESS` rows linked to `aba5626`) and `.agents/memory/MEMORY.md` (`CURRENT STATE`, `OPEN ITEMS`, and this entry).
  - **Push & CI verified**: Pushed `aba5626` + `b8459af` to `origin/main` (`9342a50..b8459af`); GitHub Actions `Integrity, Build & Budget Verification` run `45790863552` completed `success` in `26s` (`npm test` + `Vitest` + `build` + `test:budget`).
- **Tests**:
  - `npm test`: `ALL 32 SUITES (325 ASSERTIONS) COMPLETED WITH 100% PRECISION!` · `PASSED property/fuzz 4441/4441` · `🛡️ GUARD VERDICT: 33 passed, 0 failed` · `🛡️ SYNC VERDICT: 27 passed, 0 failed` (exit 0)
  - `npm run test:ui`: `Test Files  2 passed (2)` · `Tests  20 passed (20)` (`ErrorBoundary.test.jsx` 3, `UiKitAndDestinations.test.jsx` 17) (exit 0)
  - `npm run build`: `✓ 1942 modules transformed.` · `✓ built in 798ms` (exit 0)
  - `npm run test:budget`: `entry (app): 74.1KB / 200KB` · `vendor (eager): 124KB` · `initial total: 198KB / 380KB` · `all JS total: 252KB / 900KB` · `lazy chunks: 8 (largest: MenuCardTab-ByREWRid.js 13.5KB / 180KB)` · `✅ BUNDLE BUDGETS PASS` (exit 0)
- **Next**: Pick up OPEN ITEM 1 (close out `IN PROGRESS` cards / prune legacy `AddEditServiceModal.jsx` + old tabs) or OPEN ITEM 2 (founder decision on `T-113` QR mode + removing leftover untracked `Saturn/` folder).
- **Traps found**: Untracked stale `Saturn/` folder (47 files from 2026-10-25) remained inside `Salon Studio Pro/` despite `MEMORY.md` noting relocation to Desktop (`Desktop/Saturn` has 69 newer files); staging blindly with `git add -A` would have pushed the separate Saturn kit into v1's repo.

### 2026-11-25 · Session 14 · Light Mode Contrast, Missing Utilities & Dead/Silent Button Fixes
- **Tool**: Antigravity · **Human**: Founder ("solve all the dead buttons, bugs, errors and cracks with also solve all the colours and theme related issues by deeply checking and testing app.")
- **Changed**:
  - **Light ("Paper") theme & CSS utility completeness (`index.css`, `ErrorBoundary.jsx`, `kit/Button.jsx`, `ConfirmDeleteButton.jsx`)**: Fixed Light Mode `--bg-overlay` modal backdrop fog (`rgba(247,247,248,0.96)` → `rgba(15,16,20,0.44)` + subtle blur), tuned Light surface/border/warning/disabled tokens for crisp contrast, added all missing utility classes used by `MenuCardTab.jsx` (`.pro-badge-danger/warning/success`, `.pro-accent-danger/warning/success/brand`, `.mobile-snap-row`, `.optimize-card-render`), migrated `ErrorBoundary.jsx` from dark-only `slate-*` classes to semantic theme tokens, normalized `ConfirmDeleteButton` `label`/`ariaLabel` & `var(--text-on-brand)`, and prevented button label wrap on desktop (`sm:whitespace-nowrap shrink-0`).
  - **Review & Fix All & dead/silent buttons (`App.jsx`, `MenuDestination.jsx`, `opsExtended.js`, all destinations & modals)**: Wired `handleApplyPortfolioPlan` (applying all `calculatePortfolioPricePlan` items — `loss` + `low-margin` + `nudge` + `lengthTiers`) to `MenuDestination` `"Review & Fix All (N)"` so confirming actually updates every previewed price instead of silently skipping thin/below-target services; switched confetti triggers to main-thread `fireSafeConfetti` (`useWorker: false`) eliminating CSP worker errors; added shared `copyTextToClipboard` with DOM fallback and toast confirmations on Copy & CSV exports; eliminated duplicate bill toasts via `handleCreateSale(sale, { silentToast })`; added visible error/hint feedback for blocked payslip pop-ups, empty stock orders, missing plans, and modal validations; removed dead conditional `MenuCardTab.jsx:1147` and added card-view delete parity.
  - **Layout & clipping fixes (`MenuDestination`, `ClientsDestination`, `MoneyDestination`, `TeamDestination`, `TodayDestination`, `MenuCardTab`, `index.css`)**: Added `sm:flex-wrap sm:overflow-visible` to destination tablists so `"How Pricing Works"` and the 6 Clients tabs never clip off-edge; fixed `Menu -> Services` search/category filter bar collision across `862px`–`1280px`; tightened table cell padding so `Services`, `Expenses`, `Reports`, and `Hair Length Matrix` columns/actions remain accessible cleanly; improved Audit profitability banner wrapping.
  - **Regression coverage (`test-guards.js`, `UiKitAndDestinations.test.jsx`)**: Added G8 guard verifying `MenuCardTab` CSS utilities and token-aware `ErrorBoundary`; added Vitest interaction tests for clipboard toast feedback, single-toast billing via `silentToast`, and staged `ServiceEditorDrawer` validation.
- **Tests**: `npm test` + `npm run build` + `npm run test:budget` + `npm run test:ui` verified after final edit, plus live Chrome Light & Dark Mode verification (`1280×800`, `862px` DPI-scaled check, & `390×844` mobile, `0` console/network errors).
- **Next**: Commit combined Sessions 12–14 working tree changes when founder approves/requests push (OPEN ITEM 1); ask founder for `T-113` QR choice (OPEN ITEM 2).

### 2026-11-25 · Session 13 · Full-Stack Expert Audit & All-Layers Bug Squashing
- **Tool**: Antigravity · **Human**: Founder ("Act as all the different type of field experts and testers and test the app rigorously find each and every bugs in UI & UX, Methodology, Maths and every other and solve them.")
- **Changed**:
  - **Crashes & broken interactive flows fixed**: `MenuDestination.jsx` ("Save Combo to Menu" crash via `c.serviceName` + preserved `handsOnMinutes` ratio, `liveAvgTicket` via `revenue / bills`, `skippedDegenerateCount` notice); `TeamDestination.jsx` & `AddEditStaffModal.jsx` (`minuteRate`/`hourlyRate`, `getStaffLeaderboard(sales, staff)`, `makeUniqueId`, `w.opener = null`); `HairLengthMatrixModal.jsx` (`fullMatrixData.matrix` 4×2 comparison rows, `makeUniqueId`); `ServiceEditorDrawer.jsx` (init `lengthTiers` for new services, `INDIAN_SALON_BENCHMARKS[benchmark?.key]` + recipe keys, numeric `tiers` in `handleAutoCalcLengthTiers`, pass `allProducts` to `calculatePriceSuggestion` & `calculateServiceLengthMatrix`).
  - **Math, Accounting & POS fixes (`T-107`, `T-108`, `T-109`, Tax-Exclusive, Quick Quote)**: `pricingCalculations.js` (`priceWarning: 'margin-commission-degenerate'` for margin+commission >=95%, suppress auto-apply & Fix-All, `classifySale`/`recognizedProfitForSale`/`summarizeSalesAccounting`, `overrideStaffId` + `customProductCost` in `splitStylistCommission`); `salesAnalytics.js` & `opsExtended.js` (`sumSales` & `getStaffLeaderboard` recognized profit, `getPaymentSplit`/`pendingTotalFor` partial-tender Pending balance, tax-exclusive `buildBillText`, local-day expiry `activeMembershipFor`/`giftExpiryStatus`/`validateCoupon`/`monthKey`, exported `localDayKey`); `TodayDestination.jsx` (Quick Quote `customDuration`/`customProductCost`, Tax-Exclusive `billTotal = preTax + taxAmount`, `billStaffId` commission override, 100% Gift+Package payment mode, `d.key` & `t.qty`, `T-109` Hero & Day Close prepaid separation, deleted-staff/service selector sync, `w.opener = null`); `MoneyDestination.jsx` & `ClientsDestination.jsx` (`T-109` P&L split & Liability banner, editable clamped `[0, 1000000]` shelf stock + unit label, `kind: 'prepaid-sale'` / `profit: 0`, plan sync, `localDayKey` expiry, wired `onDeleteClient` & `onMergeClients` duplicate merger).
  - **Persistence, Sync, Safety & Theme Polish (`T-103`, `T-105`, `T-111`, `T-112`, `T-306`, `T-401`–`T-404`)**: `storage.js`, `supabaseStorage.js`, `phase2Sync.js`, `services/dataAccess.js` (`T-105` empty arrays stay empty, `sanitizeAndCapSalonData` cloud caps + `clampStockQty`, `getLastCloudWriteUpdatedAt`, `buildHotInsertRecord` SQL whitelist for all 6 `HOT_TABLE_NAMES`, `resolveHydration` 3-way login conflict guard, `drainOutbox` backoff & dead-letter cap); `App.jsx` (`T-401` seam-only persistence, `syncConflict` modal, outbox flush, `T-306` one-click free-space archive, pure Fix-All/Thin updaters + v2 indigo confetti, void expiry preservation, fallback phone/name client match, `d.hint`); `Navbar.jsx`, `Sidebar.jsx`, `CommandPalette.jsx`, `SettingsModal.jsx`, `AddEditExpenseModal.jsx`, `AddEditProductModal.jsx`, `Toast.jsx`, `MenuCardTab.jsx`, `SmartPriceApply.jsx`, `InlinePriceInput.jsx`, `MoneyText.jsx`, `index.css` (`!integrity.isHealthy`, `d.hint`, `'Whole rupees (no paise)'`, `makeUniqueId`, `todayKey` CSV tag, Light Paper v2 tokens + `--text-on-brand: #ffffff`, `MoneyText` `whitespace-nowrap`).
  - **Regression Tests Added**: `test-math.js` Test 33, `test-properties.js` fuzz degenerate & prepaid invariants, `test-guards.js` `dataAccess` T-401 seam guard, `test-sync.js` S5 (`resolveHydration`, `drainOutbox`, `buildHotInsertRecord`), and `UiKitAndDestinations.test.jsx` 5 UI regression tests.
- **Verified**: `npm test` (math 33 suites · fuzz 100% · guards 32/32 · sync 27/27), `npm run test:ui` (2 files · 15/15 passed), `npm run build`, `npm run test:budget` (entry `73.2/200KB`, initial `197/380KB`, total `251/900KB`), plus live browser QA across Desktop `1280×800` & Mobile `390×844` Dark Graphite + Light Paper (`0` console errors after final fixes).
- **Next**: Commit combined Session 12–13 changes with founder approval; ask founder for `T-113` QR A/B/C choice whenever convenient.

### 2026-11-25 · Session 12 · Unslop v2 Graphite/Paper redesign, 5-destination IA, & UI/UX bug sweep
- **Tool**: Antigravity · **Human**: Founder ("Use Unslop Skills and make sure our app does not feel vibe coded and there are not any bugs in UI & UX" + "Do as much as possible in one go in best way.")
- **Changed**:
  - Fonts & v2 Graphite/Paper token core: `index.html` (`Inter` + `JetBrains Mono`, `#08090a`/`#f7f7f8` `theme-color`), `src/index.css` (~856 lines; Graphite dark + Paper light tokens, `@layer components` utilities fixing mobile `hidden md:flex` cascade, body/tabular tracking `0`, native `<dialog:modal>` overscroll containment, zero gold gradients/glows/`sheen-sweep`/micro-tracking, preserved isolated `.ratecard-*` print layout).
  - Canonical navigation & shared UI kit: `src/navigation/destinations.js` (`Today`, `Menu`, `Money`, `Clients`, `Team` + route resolution for all legacy IDs); `src/components/kit/*` (`Button`, `Field`/`TextInput`/`SelectInput` single-chevron, ink `MoneyText`, icon+word `StatusBadge`, `EmptyState`, native `<dialog>` `ModalDialog`, `ConfirmDialog` with `requirePhrase`).
  - Chrome, theme & modal crash fixes: `SalonLogo.jsx` (flat vector), `Toast.jsx` (v2 tokens, `44px` close touch target), `ShortcutsModal.jsx` & `HowItWorksModal.jsx` (fixed conditional-hook crashes + updated 1–5 keys), `Sidebar.jsx` (Light Paper white `#ffffff` fix + clean shortcut/badge separation), `Navbar.jsx` (fixed 390px mobile overflow/duplicate sun icon, responsive narrow desktop controls, accessible `Studio` popover, zero browser `alert`), `MobileBottomNav.jsx` (5 destinations), `CommandPalette.jsx` (v2 tokens, `currentNetMarginPercent`), `ConfirmDeleteButton.jsx` (Light Paper contrast), `QuickPriceEstimator.jsx` (wrapped chips, `Convert to Bill`).
  - Hardened modals & staged editor: `BackupModal.jsx` (truth-in-copy, JSON import preview `ConfirmDialog` + snapshot, armed `RESET` factory reset, `LAST_GOOD_KEY` recovery UI), `AuthModal.jsx` (truth-in-copy, removed `Supabase` pill & `88` claim), `MenuPresetsModal.jsx` (replaced `window.confirm` with `ConfirmDialog`), `SettingsModal.jsx` (sectioned inside `ModalDialog`), `AddEditExpenseModal.jsx`, `AddEditProductModal.jsx`, `AddEditStaffModal.jsx`, `ServiceDetailModal.jsx`, `HairLengthMatrixModal.jsx`, and new lazy 4-stage `ServiceEditorDrawer.jsx` (Identity -> Time & Stylist -> Products with inline custom product creation -> Pricing with inline Hair Length tiers & sticky live profit/margin footer).
  - 5 v2 destinations & engine seams: `TodayDestination.jsx` (Money Hero, `<h1>`, Break-Even Salon Mix default, 3-tap POS bill using `applyBillDiscount`/`backOutInclusiveTax`/`splitStylistCommission` in `src/utils/pricingCalculations.js`, `1%` discount step, consolidated Day Close w/ cash recon, `Showing N of M` pagination), `MenuDestination.jsx` (sortable table with `aria-sort`, `currentNetMarginPercent` health, Fix-All preview-diff confirm + Undo toast, 0% neutral discount simulator, combo cost/profit builder, live-seeded profit planner), `MoneyDestination.jsx` (`Monthly P&L` w/ local month keys & zero-activity chip, `Expenses`, unified `Products & Stock` ledger), `ClientsDestination.jsx` (Directory `Showing N of M`, Client 360 notes, Memberships/Packages/Gift Cards w/ sold ledgers), `TeamDestination.jsx` (Scorecards, Attendance local keys, disabled ₹0 payslip).
  - Wiring, IDs & verification: `src/utils/opsExtended.js` (`makeUniqueId`), `src/App.jsx` (5 lazy destinations + lazy `ServiceEditorDrawer`, quote-to-bill, flow footer, removed duplicate updater toast & `F` shortcut), `src/utils/test-guards.js` (updated G2 + added G8 UI/UX hygiene suite), `src/components/__tests__/UiKitAndDestinations.test.jsx` (7 new Vitest tests).
- **Verified**: `npm test` (`32 math`, `4041/4041 fuzz`, `31/31 guards`, `24/24 sync`), `npm run build` (`580ms`), `npm run test:budget` (`69.0/200KB` entry, `193/380KB` initial, `244/900KB` total), `npm run test:ui` (`2 files, 10/10 passed`), and live browser verification (`1280×720` Dark/Light, `860×720` Narrow Light, `390×844` Mobile) with `0` console errors and `0` horizontal overflow.
- **Next**: Review remaining legacy tabs/cleanup (`T-103` login freshness prompt, `T-105` empty-not-missing, `T-107` >=95% engine guard, `T-108/109` prepaid accounting) & commit Session 12 changes when founder requests.

### 2026-11-25 · Session 11 · Global Unslop skill installed for Antigravity
- **Tool**: Antigravity · **Human**: Founder ("Install Unslop Skills from GitHub specifically designed to redesign vibe coded apps")
- **Request**: Install the GitHub `unslop` skill for redesigning vibe-coded interfaces.
- **Changed**: zero v1 app/code/doc edits; cloned `heydamir/unslop` (commit `620163e`, CC BY 4.0) and installed `skills/unslop` globally to `C:\Users\divye\.gemini\config\skills\unslop` (`SKILL.md`, `agents/openai.yaml`, `references/` incl. 5 `.webp` refs, `scripts/`), verified discovered by Antigravity (`DISCOVERY_CATEGORY_INSTALLED`). Note for future AI sessions: if invoked on Salon Studio Pro, `docs/DESIGN-SYSTEM.md` (Graphite/Paper v2 tokens, ADR-0007) remains the governing palette/spec.
- **Tests**: `npm test` executed post-edit (`test-math`, `test-properties`, `test-guards`, `test-sync`); no app code or imports changed so build/budget/test:ui not required.
- **Next**: v1 track unchanged — OPEN ITEM 1: **T-103 (P0 login hydration)**; founder anytime: T-113 QR A/B/C choice.
- **Traps found**: Playwright + Chromium and `ffmpeg` are not installed on this machine (only needed if using `unslop`'s optional live-URL snapshot or 10s story-video scripts; `unslop` UI audits/redesigns in code work without them).

### 2026-10-25 · Session 10 · Saturn audit round 2: YC-grade + standalone + free-tier-model ready
- **Tool**: ZCode (GLM) · **Human**: Founder (moving the Saturn folder OUT of
  this repo to Desktop as a standalone kit; audit it against YC-grad-startup
  standards; sweep edge cases; ensure Gemini 3.8-Flash-class / OpenCode
  free-tier models can execute it).
- **Founder action recorded**: `Saturn/` relocated to Desktop (standalone;
  41 kit files + 4 harmless `.mimosa/` hook artifacts that rode along).
- **Gaps found & fixed (all inside Saturn, zero v1 impact)**:
  (1) NOT self-contained — 01-VISION pointed into v1's VISION.md for
  tiers/ARR; now inlined as **new docs/33-BUSINESS-MODEL.md** (tiers, unit
  economics, 2027–2030 ARR table, team plan, consolidated risk register incl.
  the parallel-track focus risk, pitch one-pager, YC-style metrics cadence);
  (2) no GTM doc → **new docs/34-GO-TO-MARKET.md** (first-10 design partners,
  India channels w/ CAC targets, launch checklist, US-entry gate,
  anti-churn); (3) no tiny-model entry → **new START-HERE.md** (10 laws,
  read-map, session arc); (4) weak-model gaps → 23 gained §6
  model-tier↔card matrix (**engine/sync/schema/security cards are
  STRONG-model-only**; Flash/free tiers get S/M UI/docs cards), 22 gained §6
  Definition of Done, 31 board rules + S-005/S-008 tagged; (5) migration
  doc 29 gained §6 concrete v1-export steps (in-app Backup file / DevTools
  localStorage / cloud blob freshest-wins); (6) 6 stale "v2"/"inside the v1
  repo"/S-001-vs-S-000 references fixed (README, AGENTS, 06-A09, 26, ADR-S04).
- **Tests (run this session, pasted)**: `npm test` **exit 0** — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "PASSED property/fuzz
  4041/4041" · guards "27 passed, 0 failed" · sync "24 passed, 0 failed".
  Docs-only session for v1 (Saturn folder contents only + this memory file).
- **Next**: Saturn build starts any time in the relocated folder via card
  S-000 (docs/31-TASK-BOARD-SEED.md) — works from any repo/any AI tool.
  v1 track unchanged: T-103 (P0) top; T-113 QR choice pending founder.

### 2026-10-25 · Session 9 · SATURN blueprint kit created (brand-new parallel app, founder-commissioned)
- **Tool**: ZCode (GLM) · **Human**: Founder ("act as expert team; create
  folder 'Saturn' with EVERYTHING for a vibe coder to build from scratch,
  beyond competitors; must not affect current app; deep research; ask
  questions first").
- **Founder decisions (asked via question tool, recorded in
  [ADR-S04](../../Saturn/adr/ADR-S04-isolation-naming.md))**: the new app is
  **named Saturn** (not SSP v2) · build **starts now, in parallel** (own
  repo) · **Supabase kept** · design **evolves Graphite/Paper** → v3.
- **Research (6 live web queries, sources cited in the docs)**: 2026
  competitors (Fresha fee-first post-free-era; Vagaro Trustpilot ~3.9 fee/
  support gripes; GlossGenius ~2.6% processing; India: DINGG/SalonBoost push
  WhatsApp+GST+zero-commission; category ~$2B growing 10–13%/yr — a $29B
  aggregator claim marked VERIFY) · salon economics (no-shows 15–25%
  unconfirmed, ~23% appointment-industry avg, ~$67K/yr drag; net margins
  8–15%, well-run 17%+) · **India DPDP** (Rules notified 13-Nov-2025; core
  obligations bite 13-May-2027; NO small-biz exemption; penalties ₹50–250
  crore) · AI-stack evidence (popular + strictly typed = most reliable AI
  code) · local-first (Supabase has NO built-in offline sync → custom
  outbox is the right call).
- **Created — `Saturn/` 38 files, ZERO app-code impact**: README + AGENTS.md
  (the future new-repo root law) + docs 01–32 (vision · competitive · PRD ·
  features · domain+TDABC law · edge-case registry (S/T/A classes) · design
  system v3 · UX/IA · device matrix · a11y · architecture+degradation ·
  tech stack + rejected alternatives · frontend · backend · database+RLS ·
  sync spec (outbox+oplog, append-only money, tombstones) · security ·
  performance budgets · test strategy · **build law (constitution)** · task
  system · verification+receipts · **weak-model protocol** · founder
  playbook · prompt library · tooling (verbatim configs) · release ·
  compliance (DPDP/GDPR/PCI with dates) · v1 migration (one-way, Phase 3) ·
  roadmap Phases 0–7 · task-board seed (~45 cards S-000…S-124) · playbooks
  seed) + ADRs S01–S04. Stack: TS strict+ / React 19 / Vite / Tailwind v4 /
  Dexie (local truth) / Supabase RPC-only+RLS / integer paise / UTC+IANA /
  UUIDv7 / Vitest+fast-check+Playwright / CI Node 24 pinned.
- **Isolation law**: v1 files untouched except THIS memory file; the only
  v1↔Saturn bridge is the one-way data-migration doc (Saturn Phase 3,
  founder-ceremonied).
- **Tests (run this session, pasted)**: `npm test` **exit 0** — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "PASSED property/fuzz
  4041/4041" · guards "27 passed, 0 failed" · sync "24 passed, 0 failed".
  Docs-only session (rule 02) — no build/budget/UI run: no code or imports
  changed; guards G6/G7 proven green above.
- **Traps found**: (1) subagent fleet again killed by model/user-concurrency
  limits (session-8 known trap — solo execution is the reliable path);
  (2) WebSearch calls hit the same limits intermittently — retry works;
  (3) Edit `old_string` must match ON-DISK line wrapping, not the drafted
  wrapping (two README edits bounced before a `head` check fixed them).
- **Next**: **Saturn track** = open a NEW repo + session, run card S-000
  from `Saturn/docs/31-TASK-BOARD-SEED.md`. **v1 track unchanged**: T-103
  (P0) stays top; founder anytime: T-113 QR A/B/C choice. Work uncommitted
  (founder decides commit/push).

### 2026-10-25 · Session 8 · Founder-mandated full UI/UX audit + App Redesign IA v2 (ADR-0010, Epic 5)
- **Tool**: ZCode (GLM) · **Human**: Founder ("find every bug in every page/button;
  complete redesign of navigation + every tab; methodology bugs; nothing missed;
  cover all devices + all sub-tabs + edit-service page").
- **Method**: live browser walkthrough (dev :3001, IAB) — ALL 10 tabs, 23
  sub-views (Business Tools ×4, Grow ×9, POS ×5), 7 modals (service editor,
  settings hub, salon config, backup, auth, quick quote, palette), light mode,
  390×844 mobile, error trap (**0 console errors across everything**);
  + code sweeps (naming, hex, light-overrides, math drift, UTC dates, IDs,
  guards, a11y, tabular-nums). Subagent fleet was killed by account model-
  concurrency limits (7 launched, 0 survived) — audit completed solo.
- **Deliverables (docs + cards only, zero app code)**:
  **[AUDIT-2026-10-25-UIUX.md](../../docs/AUDIT-2026-10-25-UIUX.md)** (master
  register: ~50 findings NAV/DASH/SVC/POS/MON/TRU/DES with file:line +
  per-screen verdicts + device matrix + what-is-NOT-broken list);
  **[REDESIGN-IA-V2.md](../../docs/REDESIGN-IA-V2.md)** (the blueprint: 5
  destinations Today/Menu/Money/Clients/Team mapped to VISION pillars, one
  naming law, route map, per-screen specs incl. staged editor + live profit
  footer, pattern library, device contract); **ADR-0010** (accepted,
  founder-mandated); ROADMAP Phase 1 gains **Epic 5 (T-501…T-512)** with the
  anti-double-work sequencing law (rebuilds purge their own hex; T-205/208
  polish only NEW screens; T-302/303 absorbed by T-508); TASK-BOARD 31→43
  cards, all 12 card files written from template; VISION §5 cross-link;
  EDGE-CASES session-8 additions (MON-1 math drift, TRU-1 unguarded factory
  reset, TRU-5 twelve `salonprice_tools_*` rogue localStorage keys, UTC 9
  sites, Date.now ×10 sites, nums-tabular 0 adoption, naming-drift law).
- **Audit headlines**: landing tab has NO today-money hero; 4+ naming schemes
  per destination across 5 surfaces; Grow = 9-section junk drawer (P&L + Day
  Close misfiled; Day Close duplicated; stock triplicated); 2,060-line endless
  service editor w/o live profit preview; POS = wall of 74 add-buttons +
  manual "Multi-Device Protocol" copy shown to users; ~240 Math.* money ops in
  components (engine bypass: DailyBusinessTab 348/384/397); "zero data
  loss"/"encrypted"/Supabase-leak copy; .nums-tabular 0 files; 471 hex; 392
  html.light overrides. POSITIVES: 0 console errors, finalize double-tap
  guard, shortcut typing+modal guards, toast cap, mobile genuinely adapted.
- **Tests (run this session, pasted)**: `npm test` exit 0 — math "ALL 32
  SUITES (307 ASSERTIONS) 100% PRECISION" · fuzz "4041/4041" · guards "27
  passed, 0 failed" (incl. NEW check pass: every board card resolves to a
  file — first run FAILED on dangling T-5xx refs, fixed by writing all 12
  card files) · sync suites green; `npm run build` "✓ built in 808ms";
  `npm run test:budget` "✅ BUNDLE BUDGETS PASS" (330/900KB, 11 lazy, max
  16.2KB); `npm run test:ui` 3/3.
- **Traps found**: (1) G7 punishes board rows that reference card files that
  don't exist yet — create card files BEFORE linking them on the board.
  (2) Background subagents are unusable on this account while the main model
  is active ("user/model concurrency limit exceeded") — plan solo or fully
  sequential. (3) Playwright accessible-name concatenation: `aria-label` +
  child text fuse ("Sales & ReportsReports") — match the SHORT name from a
  fresh domSnapshot, not concatenated evaluate output. (4) Vision-model
  screenshot claims can be wrong (said "no below-cost filter" — DOM proved
  chips exist); DOM/snapshot truth wins over image-model claims.
- **Next**: OPEN ITEM 1 — T-103 (P0) stays top; then T-201 → T-501 launches
  Epic 5. Founder anytime: T-113 QR A/B/C choice.
- **Push**: session-8 work pushed to origin/main at founder request
  (`54830e4..aa0cd68`, 2026-10-25). **CI GREEN**: run `40200516396`
  "Integrity, Build & Budget Verification" — success in 31s (gh note: use
  full path `"/c/Program Files/GitHub CLI/gh.exe"` when PATH misses it).

### 2026-10-25 · Session 7 · First two task cards executed: T-101 + T-102 (data-trust P0/P1)
- **Tool**: ZCode (GLM) · **Human**: Founder ("start working now" → top of board)
- **Request**: no specific task → rule 04 §1.3: top READY card from NEXT UP.
  **Ordering note**: board listed T-102 first, but T-102's recipe/stop
  conditions require T-101's `src/utils/test-sync.js` suite to exist, so T-101
  executed first (rule 04 §0 large-model chaining, both cards got FULL cycles).
- **Changed (T-101 · `481354c`)**: created the **sync property suite**
  `src/utils/test-sync.js` (node, no network — fake async cloud store with
  delayable/reorderable writes) wired into `npm test` + `prebuild`;
  **`createCloudSaveSequencer`** in phase2Sync (coalescing single-flight: only
  the newest whole-blob payload is ever written, performWrite never concurrent,
  superseded saves resolve ok without writing, errors reject only their caller);
  `saveCloudSalonData` routed through it with a sequence check before the
  upsert; App.jsx cloud imports moved to the dataAccess seam.
- **Changed (T-102 · `f4691be`)**: **`mergeRemoteSalonData`** in phase2Sync
  (pure per-entity LWW: arrays union-by-id newest-stamp-wins via the previously
  dead `unionById`, invoiceSeq/schemaVersion take max, config adopts incoming
  only when different, built from the local object so key order stays stable =
  loop-safe); App.jsx **listens** on `BroadcastChannel(SYNC_CHANNEL)` (TAB_ID
  echo guard) + `storage`-event fallback through `jsonParseSecure`, merges
  incoming → setState (converged merges return the same object → React bails →
  no re-save/broadcast loop), re-broadcasts local saves debounced 400ms, full
  teardown; `STORAGE_KEY` exported from storage.js via seam (no hardcoded key
  in UI). Suite grew to **24 checks** (S3 merge law incl. 150 randomized
  scenarios, S4 wiring pins).
- **Tests (this session's output)**: RED first (missing export → exit 1; S3/S4
  12 failures). Then `npm test` exit 0 — math "ALL 32 SUITES (307 ASSERTIONS)"
  · fuzz "PASSED property/fuzz 4041/4041" · guards "27 passed, 0 failed" · sync
  "24 passed, 0 failed"; `npm run build` "✓ built in 1.22s"; `npm run
  test:budget` "✅ BUNDLE BUDGETS PASS" (entry 100/200KB, initial 225/380KB, 11
  lazy, largest 16.2KB); `npm run test:ui` 3/3.
- **Browser drill (T-102 Prove-it #6, IAB two tabs, live, NO reloads)**:
  tab1 "Fix All 27 Underpriced" → tab2 chip live-updated "Below Cost (11)"→"(0)";
  tab2 finalized ₹500 Hair Cut bill → tab1 register live-updated "0"→"1 bills
  finalized · ₹500"; **0 DOM mutations in 2.5s idle (no loop)**; error trap
  caught **0 errors**; both tabs' localStorage agreed. Deviation (honest):
  service-price edit was driven via the Fix-All click path because IAB
  automation can't drive controlled React text inputs (fill/press never reach
  React event delegation there — trap recorded).
- **Traps found** (EDGE-CASES updated): (1) bare `useRef` without import passed
  ALL node gates + build — only the browser drill's ErrorBoundary caught it;
  App.jsx wiring changes REQUIRE a browser load. (2) IAB fill()/press() on
  controlled inputs = silent false-positive edits; el.click() works. (3) Merge
  null-guard bug (remote `null` overwriting local config) was caught by my own
  S3.6 before shipping. (4) Two-tab merge known limitations (deletions
  resurrect until tombstones; concurrent config-object edits = last saver wins)
  — Phase 2 by design, recorded. (5) **CI had been silently RED on every push
  since 2026-10-23** (vitest 5 workers crash on the workflow's Node 20 —
  undici startup TypeError; local Node 24 always green, so nobody noticed).
  Fixed same session: `484fc53` pins CI to Node 24; first green run
  `40194981280`. **GitHub CLI installed + authed (Divyeshkumar4)** — post-push
  `gh run list` is now part of the session protocol (gh.exe: "C:\Program
  Files\GitHub CLI\gh.exe"; PATH picks it up in new shells).
- **Next**: OPEN ITEM 1 — T-103 (login hydration P0, now unblocked). Founder
  anytime: T-113 QR A/B/C choice. Session 7 work pushed to origin/main
  (`ed0f0f3`) at founder request.

### 2026-10-25 · Session 6 · Executable Task System (weak-model roadmap + edge-case-proof AI framework)
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Make the roadmap followable by low-capability models (e.g.
  Gemini 3.8 Flash) without technical instructions; make AI rules/framework
  strong enough that the solo vibe-coder founder never hits trouble in edge
  cases. Act as expert team.
- **Changed** (docs + one guard file, zero app code): created the **two-layer
  execution system** (ADR-0009, FC-19): ROADMAP stays strategy, active Phase 1
  decomposed into **31 task cards** in `docs/tasks/` (T-101…T-404: 13 data-trust,
  8 design-v2, 6 UX-debt, 4 backend-hygiene — every card has plain-language Why,
  verified 2026-10-24 anchors, ordered recipe, rules-not-to-break,
  machine-checkable Prove-it, stop conditions) tracked on **`docs/TASK-BOARD.md`**
  (NEXT UP queue: T-102 P0 two-tab sync first; statuses live only there);
  **rule 04** (task execution protocol: pre-flight, staleness law, one card per
  session, two-strikes blocked, evidence receipts, `[T-NNN]` commits, WIP +
  concurrent-AI rules, small-model self-assessment); **`docs/PLAYBOOKS.md`**
  (11 founder emergency runbooks with paste-ready prompts); hardened **rule 02**
  (arrival gate, receipts format, concurrent-AI, decision-defaults ladder §7);
  wired ROADMAP ("How this roadmap executes" + card refs), AGENTS.md (work
  intake step, receipts, doc map; also fixed stale v1 design wording), 4
  satellite files, README (new starter prompt + emergencies), founder-choices
  FC-19. **Guard suite**: fixed G6's stale v1-design assertion (session 5 had
  left it RED — real trap found & recorded) and added **suite G7** protecting
  the board/template/cards/rule-04/playbooks/ADR-0009 (4 checks).
- **Tests (run this session, pasted)**: `npm test` exit 0 — math 32 suites/307
  asserts · property fuzz **4041/4041** · guards **27/27** ("ALL GUARD SUITES
  PASSED"); `npm run build` → "✓ built in 1.19s"; `npm run test:budget` →
  "✅ BUNDLE BUDGETS PASS" (entry 99.3/200KB, initial 224/380KB gz, 11 lazy
  chunks, largest 16.2KB); `npm run test:ui` → 3/3 passed.
- **Traps found**: (1) docs-only edits CAN redden the suite — G6 asserted v1
  markers after session 5's v2 doc rewrite, undetected one full session
  ("presumed green"); now G6 updated to v2 + arrival-gate law added (EDGE-CASES).
  (2) AGENTS.md still said "Atelier Obsidian/gold" after the v2 decision —
  drift killed. (3) Cards go stale as code drifts → staleness law in rule 04.
- **Next**: OPEN ITEM 1 — execute T-102 from the board (rule 04 full cycle).
  Founder anytime: T-113 QR A/B/C choice (card has the decision box).

### 2026-10-24 · Session 5 · Expert Audit + Roadmap v2 + Design System v2
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Act as a team of experts: find missing features, design/UI-UX/
  backend problems, replace the hated color palette, list bugs/edge cases/
  methodologies — and update the roadmap.
- **Changed** (docs only, zero app code): ran a 4-expert audit (code audit +
  QA bug hunt + market research + design research, parallel agents); founder
  picked **Design System v2 "Graphite/Paper" (Linear-derived)** after two
  visual showdown rounds + a verified semantic-color comparison; wrote
  ADR-0007 (DS v2) + ADR-0008 (Roadmap v2 trust-first restructure — new
  Phase 1 "Trust & Craft", old phases 1–5 → 2–6); rewrote ROADMAP.md (market
  playbook, Phase 1 P0/P1 burn-down epics, suite phases with India
  table-stakes order, quality methodology track); rewrote DESIGN-SYSTEM.md +
  rule 03 + visual-hierarchy.md to v2; FC-17/FC-18 added (FC-10/FC-16
  visual identity superseded); EDGE-CASES.md gained the Known-defects
  burn-down; phase cross-refs updated in VISION/ARCHITECTURE/TESTING/README
  (incl. honest fix of ARCHITECTURE §5's false "outbox works" claim).
- **Audit headlines**: 2 P0 data-loss bugs (two-tab sync listener gone; login
  hydration overwrites newer local data, quarantine unreadable); P1 money bugs
  (clear-menu resurrects demo data; ≥95% margin+commission ⇒ 20× price via
  Fix-All; package sales double-count profit); ~494 hardcoded hex + 412
  light-override rules; no onboarding/roles/calendar-UI/booking-page/reminders;
  market: nobody shows true per-service profit (category-of-one), Fresha free
  tier dead, India ₹999–1,999 flat wedge.
- **Tests**: not applicable (no code changed) — gates last proven green on
  `6ffa8ea`; re-run before any next "done".
- **Next**: OPEN ITEM 1 — Phase 1 Epic 1, two P0s first (test-first law).

### 2026-10-23 · Session 4 · Pushed to GitHub
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: "Save and push everything on the main."
- **Changed**: nothing in app code — working tree was already clean; pushed the
  two founding commits (`af73fdf` governance, `c40357b` app) to origin/main
  (fast-forward, no conflicts) + this memory update. GitHub Actions now runs the
  full gate suite on every push.
- **Tests**: not applicable (no code changed); the pushed commits passed all
  gates locally in session 3.
- **Next**: OPEN ITEM 1 — Phase 1 kickoff via the launchpad above.

### 2026-10-23 · Session 3 · Workshop Clean & Arrange + Phase 0 Closed
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Clean and arrange everything for best future work; do whatever is
  needed now so the next chat can start on vision/roadmap immediately.
- **Changed**: repo hygiene (`.zcode/` gitignored; dead `tailwind.config.js` deleted
  — Tailwind v4 is CSS-first, zero references; unused `autoprefixer`+`postcss`
  uninstalled; bogus `main` field removed from package.json); `start-app.bat`
  upgraded (auto `npm install` on first run, browser opens AFTER server ready —
  no more "can't connect" first page); ROADMAP Phase 0 marked COMPLETE with
  evidence, telemetry/PWA consciously deferred; this MEMORY file restructured with
  NEXT SESSION launchpad; ALL work committed locally on main (2 commits: governance
  + app hardening). No push (founder decides).
- **Tests**: all gates green post-cleanup (32/307 math · 4,041 fuzz · 23 guards ·
  3 vitest · build · budget).
- **Next**: OPEN ITEM 1 (Phase 1 kickoff) via the launchpad above.

### 2026-10-23 · Session 2 · AI Operating System + Design System
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Founder is a vibe coder using multiple AI tools — build rules so every
  AI self-onboards, never forgets (memory system), plus world-class UI/UX design system.
- **Changed**: created `.agents/memory/` (this vault), rule 02 (AI session protocol),
  rule 03 (design law), `docs/DESIGN-SYSTEM.md` (Atelier Obsidian formalized + top-5
  benchmarks + exact hex codes), design tokens added to `index.css` (focus ring,
  tabular numerals, chart ramp, type/z-index/touch scales — additive, non-breaking),
  AGENTS.md rewritten with founder profile + boot sequence, all 4 satellite AI files
  (CLAUDE.md, GEMINI.md, .cursorrules, copilot-instructions.md) converted to thin
  pointers (drift killed), README.md rewritten founder-first with copy-paste AI
  starter prompt, guard suite G6 (onboarding integrity), founder-choices updated
  (FC-10 corrected to gold truth, FC-15/16 added).
- **Tests**: all gates green after changes.
- **Next**: superseded by session 3 (workshop clean + commits).

### 2026-10-23 · Session 1 · Founding Strategy + Phase 0 Bedrock
- **Tool**: ZCode (GLM) · **Human**: Founder
- **Request**: Billion-dollar vision, redesign roadmap, never-break-at-millions
  architecture, strong rules/docs/tests. Founder chose: full suite fast · India+US ·
  evolve Supabase offline-first · full deliverable package.
- **Changed**: VISION.md, docs/ROADMAP.md (6 phases, exit+kill criteria),
  docs/ARCHITECTURE.md (P0/P1/P2 degradation contract, T1–T5 capacity ladder, sync
  protocol), docs/TESTING.md + docs/RELEASE.md, 6 ADRs, rules 00+01, AGENTS.md v2,
  CI gates (verify-math.yml extended), `scripts/check-bundle-budget.js`,
  `perf/k6/sync-load.js`, ErrorBoundary + main.jsx wrap, 10 tabs → React.lazy,
  `src/services/dataAccess.js` seam, `src/utils/test-guards.js`, vitest +
  ErrorBoundary tests. Fixed budget-script vendor double-count.
- **Tests**: 32 suites/307 + fuzz 4,041 + guards 16 + build + budget + browser smoke
  (lazy tabs load live) — ALL GREEN.
- **Decisions recorded**: see [DECISIONS.md](DECISIONS.md) rows D-01…D-06.
