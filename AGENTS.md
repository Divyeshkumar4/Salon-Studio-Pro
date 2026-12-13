# Salon Studio Pro contributor instructions

## 0. Decisions and responsibilities

The founder decides product priorities, pricing assumptions and release scope. Explain changes in plain language, including their effect on the salon's records and day-to-day work. AI assistants are responsible for checking their changes, reproducing issues and supplying evidence. Do not delegate debugging or verification to the owner.

Read [the session protocol](.agents/rules/02-ai-session-protocol.md). Explain the impact and get explicit approval before any irreversible operation, migration, release, new dependency or change to an agreed business rule. Preserve uncommitted work and keep real salon data out of test fixtures.

## Release workflow

On the owner's PC, use Documents / Salon Studio Pro - Main. Check the Git root and remote before editing. Older copies are archives. If this path is missing, locate the existing private checkout before creating another folder. Keep the public snapshot separate. Do not publish file-by-file edits to a deployment branch. Stage each complete change, run `node .agents/check-release.mjs`, verify the other gates and push the tested changes together only when authorised. Check the final preview and production commit separately. Do not replay failed intermediate previews.

## 1. Before editing
1. This file (you are here).
2. [`.agents/memory/MEMORY.md`](./.agents/memory/MEMORY.md) — current state, open
   items, recent sessions. **Your memory of this project is stale by default.**
3. [`git status`] — uncommitted changes are founder work; never destroy them.
4. [`.agents/memory/EDGE-CASES.md`](./.agents/memory/EDGE-CASES.md) before risky work.
5. [VISION.md](./VISION.md) §4–5 and the active phase in [docs/ROADMAP.md](./docs/ROADMAP.md).
6. **Work intake**: founder gave no specific task → do the top READY task on
   [docs/TASK-BOARD.md](./docs/TASK-BOARD.md) — one card = one session, per
   [rule 04](./.agents/rules/04-task-execution.md). Emergency ("data gone", "app
   broken", "tests failing") → [docs/PLAYBOOKS.md](./docs/PLAYBOOKS.md).
7. Session end = gates green (pasted receipts) + **append entry to MEMORY.md**
   (rule 02 §3).

## 2. Quick Project Orientation
- Use the repository root as the working directory. Quote paths with spaces.
- **Framework**: React 19 + Vite 8 + Tailwind CSS v4, `lucide-react`, `canvas-confetti`
- **Persistence (offline-first)**: localStorage `salonprice_pro_data_v1` is the
  primary copy; Supabase (`user_salons` jsonb, RLS, 800KB guard) is the replica;
  outbox + quarantine + cross-tab sync in `src/utils/phase2Sync.js`. All persistence
  flows through the sanctioned seam `src/services/dataAccess.js` (ADR-0006).
- **Design**: interface themes **v2 "Graphite" (dark) / "Paper" (light)**,
  Linear-derived (ADR-0007, FC-17) — tokens in `src/index.css` `:root`, guidance in
  [docs/DESIGN-SYSTEM.md](./docs/DESIGN-SYSTEM.md) + [rule 03](./.agents/rules/03-design-system.md).
- **Verification**: `npm test` = math suites + generated cases + guard
  suites; `npm run test:budget` = bundle budgets; `npm run test:ui` = component tests.
- **Scale law**: [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — degradation
  contract P0/P1/P2 + capacity ladder T1–T5. Nothing breaks P0, ever.

## 3. Fast Commands Reference
```bash
npm test              # ALL suites: math + property fuzz + guards — exit 0 required
npm run build         # Production build (prebuild re-runs the suites)
npm run test:budget   # Bundle budgets vs dist/ (run after build)
npm run test:ui       # Component tests (Vitest)
npm run dev           # Dev server (port 3000)
npm run preview       # Preview production build (port 4173)
```

## 4. Strict Architectural Invariants

### 1. Vision Alignment
Every change maps to a [pillar + roadmap phase](./.agents/rules/00-vision-alignment.md).
Full-suite features must feed the TDABC profit engine (VISION §4).

### 2. Unified Professional Workspace
Single unified workspace; default view = Today;
plain-language explanations beside professional accounting terms; preserve the
1-Click Loss Fixer (`SmartPriceApply`). See [ux-dual-mode](./.agents/rules/ux-dual-mode.md).

### 3. TDABC Pricing Engine
All pricing/costing math lives exclusively in `src/utils/pricingCalculations.js`.
$$\text{Price} = \frac{\text{BaseCost}}{1 - (\text{Margin\%} + \text{Commission\%})}$$
Base Cost = Product + Labor + Overhead; overheads apply to full chair duration,
labor to hands-on minutes. See [salon-domain-math](./.agents/rules/salon-domain-math.md).

### 4. Data Safety & Persistence
Auto-save on every state change; local persist BEFORE any network op; defensive
merge via `mergeWithDefaultSalonData` (never crash on missing fields); corrupt
payloads quarantine (`salonprice_pro_last_good`), never overwrite good state;
74 starter services preload. See [data-persistence](./.agents/rules/data-persistence.md),
[supabase defaults](./.agents/rules/00-supabase-defaults.md) (+[part 2](./.agents/rules/00-supabase-defaults-part2.md)),
[security](./.agents/rules/security-data-safety.md).

### 5. Scale & Performance
- Offline-first is primary: features must work at P0 with zero network
  (degradation contract, [ARCHITECTURE §1](./docs/ARCHITECTURE.md)).
- Tabs load via `React.lazy` (code-split); root error boundary mandatory.
- Bundle budgets enforced in CI: initial ≤380KB gz, lazy chunk ≤180KB gz.
- Debounce keystroke handlers; paginate/virtualize big lists; no blocking network
  in render paths. Full law: [rule 01](./.agents/rules/01-architecture-scale.md).

### 6. Design System
Tokens only (no hardcoded hex); indigo brand accent for actions only (v2,
ADR-0007); money numbers in ink; icon+word status; 44px touch targets;
`.focus-ring` on new interactives; `.nums-tabular` for money columns.
Full law: [rule 03](./.agents/rules/03-design-system.md) + [docs/DESIGN-SYSTEM.md](./docs/DESIGN-SYSTEM.md).

### 7. Code Quality & Visual Hierarchy
React 19 functional components + hooks; print CSS (`.no-print`) maintained;
one hero answer, one anchor card, one dominant CTA per tab. See
[code-style-safety](./.agents/rules/code-style-safety.md), [visual-hierarchy](./.agents/rules/visual-hierarchy.md).

## 5. Verification Workflow for All Agents
Whenever any code, calculation, or data structure is modified:
1. `npm test` — 100% of suites green (math + fuzz + guards), exit code 0.
2. `npm run build` — clean Vite build (prebuild re-runs suites).
3. `npm run test:budget` — bundle budgets green (any change touching imports/build).
4. `npm run test:ui` — component tests (any component change).
5. **Paste receipts** — each gate's verdict lines go in your final message and
   MEMORY entry. "Green" without pasted output is not evidence (rule 02 §2).
6. Review against `.agents/rules/` (00–04 especially; task work = rule 04).
7. Architectural bets get an ADR in `docs/adr/` **before** code.
8. **Append your session to `.agents/memory/MEMORY.md`** (rule 02 §3) — no memory
   entry, no done. Task-card work also updates the board (rule 04 §3).
9. Docs-only changes still run `npm test` — guards G6/G7 assert document
   contents, so a "just docs" edit can redden the suite.

Release-time: add the manual drills (offline / backup / crash / slow-device) from
[docs/RELEASE.md](./docs/RELEASE.md).

## 6. Source distribution

Generate a review copy in a new directory with `node .agents/export-public.mjs <new-folder>`. Review its contents and rerun the documented tests there before publication. The public distribution uses [the README](README.md), [Contributing](CONTRIBUTING.md), [security guidance](SECURITY.md) and [current data flow](docs/DATA-FLOW.md). Keep session logs, internal planning, deployment administration and local settings in the development checkout. Run the workflow checks as part of every local test and build. Keep the complete application, database and browser checks in the distributed source.

## 7. Document Map
| Topic | Source |
|---|---|
| Strategy, markets, moats, ARR model | [VISION.md](./VISION.md) |
| Phases, epics, exit criteria | [docs/ROADMAP.md](./docs/ROADMAP.md) |
| **Work queue: what to build next, one card per session** | [docs/TASK-BOARD.md](./docs/TASK-BOARD.md) + [rule 04](./.agents/rules/04-task-execution.md) |
| **Founder emergencies ("data gone", "app broken")** | [docs/PLAYBOOKS.md](./docs/PLAYBOOKS.md) |
| Scale, tenancy, sync, capacity ladder, SLOs | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) |
| Design system + palette | [docs/DESIGN-SYSTEM.md](./docs/DESIGN-SYSTEM.md) |
| Test gates and suites | [docs/TESTING.md](./docs/TESTING.md) |
| Release process | [docs/RELEASE.md](./docs/RELEASE.md) |
| AI session protocol | [.agents/rules/02-ai-session-protocol.md](./.agents/rules/02-ai-session-protocol.md) |
| Task execution law (cards, receipts, stop conditions) | [.agents/rules/04-task-execution.md](./.agents/rules/04-task-execution.md) |
| Project memory (READ FIRST, APPEND LAST) | [.agents/memory/MEMORY.md](./.agents/memory/MEMORY.md) |
| Founder decisions (immutable) | [.agents/rules/founder-choices.md](./.agents/rules/founder-choices.md) |
