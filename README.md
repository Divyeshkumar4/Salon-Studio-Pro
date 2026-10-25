# Salon Studio Pro — Start Here

**The profit-first operating system for salons.** Built for Shiv Unisex Salon
(Lead Stylist: Paresh Sharma) and every salon after it — TDABC pricing intelligence,
daily billing, clients, team, and cloud sync that works even offline.

---

## 👋 Founder quickstart (you don't need to be technical)

This project is built and maintained by your **AI engineering team**. You talk,
they build, the tests protect you. Three things to know:

1. **Your data is always safe.** Everything saves automatically to this device,
   syncs to the cloud when you're signed in, and you can download a full backup
   any time (top-right Backup button). Even if the app crashes, a recovery screen
   lets you export your data.
2. **The AI never says "done" without proof.** Rules in `AGENTS.md` force every AI
   assistant to run the full test suite (`npm test`), the build, and the
   performance budget before finishing — and to remember what happened in
   `.agents/memory/MEMORY.md`, so the next AI (in any tool) picks up where the
   last one stopped. Nothing gets forgotten.
3. **Starting a chat with any AI tool?** Paste this — it works for ANY model,
   big or small:

   > Read AGENTS.md and .agents/memory/MEMORY.md first, follow rule 02 (AI
   > session protocol) and rule 04 (task execution), then help me with: [your
   > request]. Run all verification gates, paste the proof, update the task
   > board + memory, and commit.

   No specific request? Just say: **"Do the next task from docs/TASK-BOARD.md."**
   The board holds ready-made, step-by-step work orders (ADR-0009) — any AI can
   pick one up and finish it safely with proof.

4. **Something looks broken or lost?** Open
   [docs/PLAYBOOKS.md](docs/PLAYBOOKS.md) — plain-language emergency guides
   ("my data is gone", "the app won't open", "an AI says tests are failing")
   with the exact sentence to paste into any AI tool.

### Running the app
- **On your computer**: double-click `start-app.bat`, or run `npm run dev` and open
  http://localhost:3000
- **Your salon data lives in the browser** — don't clear browser data without
  exporting a backup first.

### Ground rules that protect you (details in AGENTS.md)
- Never let an AI "make the tests pass" by changing the tests.
- Never let an AI run destructive git commands (`reset --hard`, force push).
- Ask for plain language any time: "explain that like I'm a salon owner."

---

## 🤖 For AI assistants (30-second orientation)

You MUST read [AGENTS.md](AGENTS.md) (founder profile + invariants) and
[.agents/memory/MEMORY.md](.agents/memory/MEMORY.md) (current state + session log)
before working. Gates before done: `npm test` → `npm run build` →
`npm run test:budget` (+ `npm run test:ui` for components). Session ends with a
memory entry (rule 02). Key docs: [VISION](VISION.md) · [ROADMAP](docs/ROADMAP.md)
· [ARCHITECTURE](docs/ARCHITECTURE.md) · [DESIGN-SYSTEM](docs/DESIGN-SYSTEM.md)
· [TESTING](docs/TESTING.md) · [RELEASE](docs/RELEASE.md) · ADRs in [docs/adr/](docs/adr/).

## 🚀 Commands

```bash
npm run dev           # Development server → http://localhost:3000
npm test              # Math (32 suites) + property fuzz (4,041) + guard suites
npm run build         # Production build (re-runs all suites first)
npm run preview       # Preview the production build → http://localhost:4173
npm run test:budget   # Bundle performance budgets (after build)
npm run test:ui       # Component tests (Vitest)
```

## 🌟 What the app does

- **TDABC pricing engine** (`src/utils/pricingCalculations.js`): true per-service
  cost = products + stylist hands-on time + chair-overhead share, then
  Price = BaseCost ÷ (1 − Margin% − Commission%) — protected by 32 test suites,
  4,041 fuzz checks, and a guard suite. Preloaded with the official 74-service
  Shiv Unisex Salon menu.
- **Daily operations**: billing/POS, clients, appointments, memberships,
  gift cards, attendance, purchases (DailyBusinessTab, GrowTeamTab).
- **Profit telemetry**: Executive Dashboard, breakeven, utilization, 1-Click
  Loss Fixer, price suggestions, combo/CVP planners.
- **Offline-first reliability**: localStorage primary copy + Supabase cloud sync
  with outbox, retries, quarantine, and cross-tab sync. The app keeps working
  with zero network (that's a locked architectural promise).
- **Design system**: v2 "Graphite/Paper" (Linear-derived, ADR-0007) — indigo
  accent, ink money numbers, token-driven, dark default + first-class light mode
  (docs/DESIGN-SYSTEM.md).

## 📁 Where things live

```
AGENTS.md              # AI team rulebook (start here)
VISION.md              # Company vision & strategy
docs/                  # ROADMAP, TASK-BOARD, PLAYBOOKS, ARCHITECTURE, TESTING,
                       # RELEASE, DESIGN-SYSTEM, adr/, tasks/ (work-order cards)
.agents/rules/         # Enforced engineering law (00–04 + domain rules)
.agents/memory/        # AI shared memory: MEMORY, DECISIONS, EDGE-CASES
src/utils/pricingCalculations.js  # The TDABC math engine (crown jewel)
src/services/dataAccess.js        # The only sanctioned persistence import
src/components/        # Tabs + modals (lazy-loaded, error-boundaried)
scripts/check-bundle-budget.js    # Performance budget gate
perf/k6/               # Load tests (scale-to-millions evidence)
```
