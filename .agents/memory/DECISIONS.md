# DECISIONS — Quick Ledger

> Everyday decisions worth remembering (architecture-scale bets get an
> [ADR](../../docs/adr/) instead). Append-only. If a decision reverses an earlier
> row, add a new row saying so — never edit history.

| ID | Date | Decision | Why | Where |
|----|------|----------|-----|-------|
| D-01 | 2026-10-23 | Strategy locked: full suite with TDABC soul, India+US dual-market, Supabase evolution | Founder choice after options review | VISION.md, ADR-0002/3/4, founder-choices FC-11…14 |
| D-02 | 2026-10-23 | Governance doc set (VISION/ROADMAP/ARCHITECTURE/TESTING/RELEASE + rules 00/01 + ADRs) created as source of truth | Founder can't verify technically; docs carry the load | docs/, .agents/rules/ |
| D-03 | 2026-10-23 | Tabs code-split via React.lazy; budgets enforced in CI (initial ≤380KB gz) | India low-end Android market = performance is strategy | ADR-0005, scripts/check-bundle-budget.js |
| D-04 | 2026-10-23 | Data-access seam `src/services/dataAccess.js` is the only sanctioned persistence import | Future backend swaps never touch feature code | ADR-0006, rule 01 |
| D-05 | 2026-10-23 | Product name in docs = **Salon Studio Pro** (older docs said "SalonPrice Pro" — stale) | Repo/product name is canonical | MEMORY.md session 1 |
| D-06 | 2026-10-23 | FC-10 corrected: brand accent is **gold #e5b842** (rose is loss-semantics only) — old FC-10 said "rose accent", code says gold | Code truth wins over stale docs | founder-choices.md, index.css :root |
| D-07 | 2026-10-23 | Satellite AI files (CLAUDE/GEMINI/.cursorrules/copilot) = thin pointers to AGENTS.md | Kills drift; one source of truth for all AI tools | those files |
| D-08 | 2026-10-23 | Design tokens added additively (utilities, not rewrites) — `.focus-ring`, `.nums-tabular` classes; no global focus override | Zero visual breakage during design rollout | index.css, docs/DESIGN-SYSTEM.md |
| D-09 | 2026-10-23 | Memory vault `.agents/memory/` adopted; every AI session must read + append | Founder uses multiple AI tools; chats forget, files don't | rule 02 |
| D-10 | 2026-10-23 | Repo cleaned for future work: dead `tailwind.config.js` deleted (Tailwind v4 CSS-first, zero refs), `autoprefixer`/`postcss` uninstalled, `.zcode/` ignored, `start-app.bat` made first-run-safe | Dead config misleads future AIs; launcher showed "can't connect" on first run | session 3, MEMORY.md |
| D-11 | 2026-10-23 | Phase 0 declared COMPLETE; telemetry + PWA service-worker consciously deferred to Phases 2–3 | They are infrastructure that belongs with those phases, not blockers | ROADMAP Phase 0 status note |
| D-12 | 2026-11-26 | `T-113` founder decision: **Option C** (no local QR package added in Phase 1); dead `api.qrserver.com` endpoint removed alongside legacy `GrowTeamTab.jsx` | Founder chose Option C explicitly; keeps zero new packages while eliminating the legacy third-party leak | TASK-BOARD, T-113, MEMORY session 16 |
| D-13 | 2026-11-26 | Stale untracked `Saturn/` folder removed from `Salon Studio Pro` workspace | Founder approved cleanup; standalone `Desktop/Saturn` and `Desktop/saturn-app` remain intact per `ADR-S04` | git working tree, MEMORY session 16 |
