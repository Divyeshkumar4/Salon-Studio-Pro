# MEMORY — The Project Brain (every AI reads this FIRST, appends LAST)

> **Purpose**: The founder works through multiple AI assistants. This file is how
> those AIs share one memory. **READ AT SESSION START. APPEND AT SESSION END.**
> Format defined in [SESSION-TEMPLATE.md](SESSION-TEMPLATE.md). Never delete
> history — append only. If this file and a chat's context disagree, THIS FILE WINS
> (chats forget; files don't).

---

## 🚀 NEXT SESSION STARTS HERE

**ROADMAP v2 · Phase 1 — "Trust & Craft"** is the active phase (ADR-0008). Before
writing any code, read (in order):
1. [ROADMAP Phase 1](../../docs/ROADMAP.md) — epics + exit criteria.
2. [EDGE-CASES.md "Known defects — Phase 1 burn-down"](EDGE-CASES.md) — the exact
   P0/P1 list with file:line pointers. **Start with the two P0s** (two-tab sync
   listener; login hydration overwrite + quarantine restore UI).
3. [ADR-0007](../../docs/adr/0007-design-system-v2-linear.md) +
   [DESIGN-SYSTEM.md v2](../../docs/DESIGN-SYSTEM.md) (Graphite/Paper, Linear).
4. Bug→test-first law (ROADMAP Quality track): every fix merges with a
   failing-test-first reproduction.

⚠️ **Supabase schema changes remain risky actions** — Phase 2 (tenancy) needs
founder approval first; Phase 1 touches NO schema. The founder's salon
(Shiv Unisex) data is production data — never test migrations against it.

**Guardrails while working**: `npm test` → `npm run build` → `npm run test:budget`
(+ `npm run test:ui` for components) before ANY "done". Design changes: v2 tokens
only (rule 03); the CI hardcoded-hex guard arrives with Epic 2.

---

## CURRENT STATE (update every session)

- **Phase**: ROADMAP **v2 Phase 1 — Trust & Craft** active (2026-10-24,
  ADR-0008). Phase 0 complete; old Phase 1 (tenancy) is now Phase 2.
- **App health**: gates were green as of session 3/4 (math 32 suites/307 asserts ·
  fuzz 4,041 · guards 23 · vitest 3 · build · budget) — BUT the 2026-10-24 audit
  found 2 P0 data-loss defects + P1 money bugs (see EDGE-CASES burn-down). Code
  unchanged since audit; gates presumed still green, re-run before next "done".
- **Strategy**: locked in [VISION.md](../../VISION.md) + market playbook refresh
  in [ROADMAP v2](../../docs/ROADMAP.md) (2026-10 research: category-of-one
  profit positioning, India ₹999–1,999 flat, US $19–29 + Profit tier). ADRs
  0001–0008 accepted.
- **Design**: **v2 "Graphite/Paper"** (Linear-derived, indigo #5e6ad2, ink money
  numbers, two-mode semantics) — founder-picked 2026-10-24 after two comparison
  rounds; supersedes Atelier Obsidian (FC-17, ADR-0007). NOT yet implemented in
  code — index.css still holds v1 tokens; migration is Phase 1 Epic 2
  (alias → purge ~494 hex → light rebuild → per-tab polish).
- **Git**: sessions 1–5 ALL pushed to GitHub `origin/main` through `cce3651`
  (2026-10-24: governance v2 commit `067e24c` + hygiene `cce3651`). CI
  (verify-math.yml) runs test → test:ui → build → budget on every push.
- **Repo hygiene**: `.env` ignored, `dist/` ignored, `.zcode/` ignored;
  `.mimosa/` untracked (scan artifacts — harmless, leave).

## OPEN ITEMS (numbered — AI picks up, does not re-derive)

1. **Phase 1 Epic 1 — data-trust repairs** (the two P0s first; full list in
   EDGE-CASES burn-down). Test-first law applies.
2. **Phase 1 Epic 2 — Design System v2 implementation** (alias pass in
   index.css can land day one; purge + light rebuild follow per DESIGN-SYSTEM §8).
3. **Phase 1 Epic 3 — UX debt** (Fix-All preview+undo, service-modal staging,
   visible list caps, Escape-everywhere, storage-full one-click).
4. **Phase 1 Epic 4 — backend hygiene** (dataAccess seam migration, outbox
   drain + payload, server `updated_at`).
5. **Phase 2 (tenancy) design work** may proceed on paper during Phase 1
   reviews — schema unchanged until founder approves.
6. **Deferred infra**: telemetry → Phase 4; PWA service worker → Phase 4.
7. **Market intel to keep alive**: Fresha free-tier collapse (early 2025),
   Mangomint $120/loc model (Aug 2026) — recheck pricing quarterly at phase
   reviews.

---

## SESSION LOG (newest first — append your entry at the TOP of this list)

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
