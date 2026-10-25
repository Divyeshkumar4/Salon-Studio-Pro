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
- **App health**: ALL gates green THIS session (2026-10-25, session 7): math 32
  suites/307 asserts · fuzz 4,041/4,041 · guards 27/27 · **NEW sync suite
  24/24** (S1 sequencing + S2 wiring + S3 merge law + S4 listener wiring; wired
  into `npm test` + `prebuild`) · build 1.22s · budget PASS (entry 100/200KB,
  initial 225/380KB gz, 11 lazy chunks max 16.2KB) · vitest 3/3 · **two-tab
  browser drill passed live** (both directions, no reload, 0 idle DOM mutations,
  0 console errors). Remaining audit defects: cards T-103…T-113.
- **Strategy**: locked in [VISION.md](../../VISION.md) + market playbook in
  [ROADMAP v2](../../docs/ROADMAP.md) (category-of-one profit positioning,
  India ₹999–1,999 flat, US $19–29 + Profit tier). ADRs 0001–0009 accepted.
- **Design**: **v2 "Graphite/Paper"** (Linear-derived, indigo #5e6ad2, ink
  money numbers — FC-17, ADR-0007). NOT yet in code: index.css still v1 tokens;
  migration = cards T-201…T-208 (alias pass is day-one safe).
- **Git**: sessions 1–7 ALL pushed to GitHub `origin/main` through `ed0f0f3`
  (2026-10-25 founder push request: T-101 `481354c`/`b44d7ef` + T-102
  `f4691be`/`ed0f0f3` + this memory note). CI (verify-math.yml) runs test →
  test:ui → build → budget on every push.
- **Repo hygiene**: `.env` ignored, `dist/` ignored, `.zcode/` ignored;
  `.mimosa/` untracked (scan artifacts — harmless, leave).

## OPEN ITEMS (numbered — AI picks up, does not re-derive)

1. **Execute Phase 1 via the TASK-BOARD** (rule 04): NEXT UP #1 = **T-103 (P0
   login hydration, unblocked by T-101)**, then T-104 → T-105 → … (full queue +
   statuses on the board). Bug list with file:line anchors: EDGE-CASES burn-down
   (cards reference it; T-101/T-102 items marked FIXED there).
2. **Founder approval wanted (anytime)**: T-113 local-QR A/B/C choice.
3. **Founder product question queued (via T-111)**: true "exact paise" rounding
   vs honest relabel — default is relabel.
4. **Phase 2 (tenancy) design work** on paper only during Phase 1 — schema
   unchanged until founder approves.
5. **Deferred infra**: telemetry → Phase 4; PWA service worker → Phase 4.
6. **Market intel to keep alive**: Fresha free-tier collapse (early 2025),
   Mangomint $120/loc model (Aug 2026) — recheck quarterly at phase reviews.
7. **Phase 1 close-out will include**: decompose Phase 2 into cards (its first
   task, per ADR-0009 lifecycle law).

---

## SESSION LOG (newest first — append your entry at the TOP of this list)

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
