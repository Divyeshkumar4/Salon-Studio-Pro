# MEMORY — The Project Brain (every AI reads this FIRST, appends LAST)

> **Purpose**: The founder works through multiple AI assistants. This file is how
> those AIs share one memory. **READ AT SESSION START. APPEND AT SESSION END.**
> Format defined in [SESSION-TEMPLATE.md](SESSION-TEMPLATE.md). Never delete
> history — append only. If this file and a chat's context disagree, THIS FILE WINS
> (chats forget; files don't).

---

## 🚀 NEXT SESSION STARTS HERE

**Phase 1 — "One Salon, Whole Team"** is the active roadmap phase. Before writing
any code, read (in order):
1. [ROADMAP Phase 1](../../docs/ROADMAP.md) — goal, epics, exit criteria.
2. [ARCHITECTURE §4 (tenancy) + §5 (sync invariants)](../../docs/ARCHITECTURE.md).
3. [ADR-0001 + ADR-0004](../../docs/adr/) and `supabase/phase2-hot-tables.sql`.
4. `.agents/rules/01-architecture-scale.md` §Sync & multi-tenancy.

**First epic**: tenancy model — `salons` + `salon_members (role)` tables, every
row gets `salon_id`, RLS v2 via membership function (USING + WITH CHECK), idempotent
additive migration from today's single-row `user_salons`. **Start with the sync
conflict property suite (1,000+ scenarios) BEFORE any team UI ships** — it is the
phase's risk gate.

⚠️ **Supabase schema changes = risky actions**: explain the migration to the
founder in plain language and get explicit approval before touching the live
database (rule 02 §2). Dry-run on paper first; the founder's salon (Shiv Unisex)
data is production data.

**Guardrails while working**: `npm test` → `npm run build` → `npm run test:budget`
(+ `npm run test:ui` for components) before ANY "done". New tables ship with RLS
contract tests in the same PR. Design changes use tokens only (rule 03).

---

## CURRENT STATE (update every session)

- **Phase**: ROADMAP **Phase 1** active — Phase 0 "Bedrock" COMPLETE (2026-10-23).
- **App health**: ✅ All gates green as of 2026-10-23 session 3 (math 32 suites/307
  asserts · fuzz 4,041 · guards 23 · vitest 3 · build clean · budgets pass).
- **Strategy**: locked in [VISION.md](../../VISION.md) — full suite with TDABC soul,
  India+US dual-market, Supabase offline-first evolution. ADRs 0001–0006 accepted.
- **Design**: **Atelier Obsidian** (dark) / Alabaster (light) canonical — tokens in
  `src/index.css` `:root`, law in [docs/DESIGN-SYSTEM.md](../../docs/DESIGN-SYSTEM.md).
  Token Phase A done; Phase B (component normalization) rides with Phase 1.
- **Git**: ✅ ALL founding work **pushed to GitHub `origin/main`** (session 4,
  2026-10-23, up to commit `c40357b` + memory updates). Repo:
  github.com/Divyeshkumar4/Salon-Studio-Pro (private). CI (verify-math.yml) runs
  on every push: test → test:ui → build → budget — all green locally on these
  exact commits; founder can see run results in the repo's Actions tab.
- **Repo hygiene**: clean — `.env` ignored (only `.env.example` tracked), `dist/`
  ignored, `.zcode/` ignored, dead `tailwind.config.js` + unused postcss deps
  removed (Tailwind v4 is CSS-first via `@theme` in index.css).

## OPEN ITEMS (numbered — AI picks up, does not re-derive)

1. **Phase 1 kickoff** — see NEXT SESSION block above (tenancy + roles + conflict
   property suite). Supabase schema work needs founder approval first.
2. **Design Phase B** (ride with Phase 1): normalize buttons/inputs/badges/tables
   onto tokens across tabs — zero visual breakage, gates green.
3. **Seam migration**: legacy direct imports of `utils/storage.js` &
   `utils/phase2Sync.js` inside App.jsx/components → `src/services/dataAccess.js`
   (opportunistic — when a file is touched anyway).
4. **Big modals** (AddEditServiceModal 2,060 lines etc.) still statically imported —
   lazy-load following the tabs pattern (ADR-0005) when next touched.
5. **Deferred infra** (from Phase 0, by design): client telemetry hooks → Phase 3;
   PWA service-worker app-shell → Phase 2/3.
6. **Light mode**: token infrastructure exists; full audit pass pending (Design C).

---

## SESSION LOG (newest first — append your entry at the TOP of this list)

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
