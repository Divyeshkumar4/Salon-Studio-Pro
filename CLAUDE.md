# CLAUDE.md — Pointer File (do not duplicate rules here)

> **Read [AGENTS.md](./AGENTS.md) FIRST — it is the single source of truth.**

## Mandatory boot sequence (every session)
1. [AGENTS.md](./AGENTS.md) — founder profile (vibe coder, plain language, AI
   carries all verification) + mission + invariants.
2. [`.agents/memory/MEMORY.md`](./.agents/memory/MEMORY.md) — current state, open
   items, session log. Your chat memory of this project is stale by default.
3. `git status` — uncommitted changes are founder work; never destroy.
4. [`.agents/memory/EDGE-CASES.md`](./.agents/memory/EDGE-CASES.md) before risky work.
5. [VISION.md](./VISION.md) + active phase in [docs/ROADMAP.md](./docs/ROADMAP.md).
6. Work intake: no specific task → top READY card on [docs/TASK-BOARD.md](./docs/TASK-BOARD.md)
   (rule 04, one card = one session). Emergency → [docs/PLAYBOOKS.md](./docs/PLAYBOOKS.md).

## The non-negotiables (full detail in AGENTS.md)
- Gates before "done": `npm test` → `npm run build` → `npm run test:budget`
  (+ `npm run test:ui` for components). Show evidence, never "should work".
- Math only in `src/utils/pricingCalculations.js`; persistence only via
  `src/services/dataAccess.js`; design tokens only (no hardcoded hex).
- Never weaken tests; never destructive git; never break offline (P0).
- Session end: append entry to MEMORY.md ([template](./.agents/memory/SESSION-TEMPLATE.md)).

This file intentionally contains no rules of its own — duplication drifts.
