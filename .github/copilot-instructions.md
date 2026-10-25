# GitHub Copilot Instructions — Pointer File

Read AGENTS.md at the repository root FIRST — it is the single source of truth
(founder profile, mission, boot sequence, invariants, verification gates).

Quick essentials (detail in AGENTS.md):
- Founder is a vibe coder: plain language, AI carries 100% of verification.
- Boot: AGENTS.md → .agents/memory/MEMORY.md → git status → EDGE-CASES.md → VISION/ROADMAP
  → docs/TASK-BOARD.md (work intake, rule 04; emergencies: docs/PLAYBOOKS.md).
- Gates before "done": npm test → npm run build → npm run test:budget (+ test:ui).
- Math only in src/utils/pricingCalculations.js; persistence only via
  src/services/dataAccess.js; design tokens only (no hardcoded hex).
- Never weaken tests; never destructive git; never break offline (P0).
- End every session by appending to .agents/memory/MEMORY.md.

This file intentionally contains no rules of its own — duplication drifts.
