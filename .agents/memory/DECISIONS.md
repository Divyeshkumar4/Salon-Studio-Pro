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
| D-14 | 2026-11-26 | Phase 2 architecture choices locked ("Go with recommended" `1A, 2A, 3A, 4A`): (1A) start Phase 2 planning & sync gate in parallel with founder real-Android check, (2A) staff email invites via Supabase Auth, (3A) hybrid bill numbering (`OFF-xxxx` offline upgraded to server `INV-NNNN` on sync), (4A) role-split privacy schema (`salon_team_state` vs `salon_private_economics`) + `T-601`–`T-611` task decomposition | Protects Example Studio live data, prevents junior staff from reading secret costs, preserves P0 offline billing + GST invoice sequence without SMS gateway cost | docs/adr/0011-phase2-tenancy-cost-split-sync-v2.md, supabase/phase2-tenancy.sql, docs/TASK-BOARD.md |

| D-15 | 2026-12-12 | Publish an independent, reviewed snapshot in Salon-Studio-Pro-Public. Keep Vercel on private main. | Avoid exposing development history and real starter identities. Existing workspaces retain saved labels. | Session 25, private PR 1, .agents/export-public.mjs |

| D-16 | 2026-12-12 | Offer an optional practice checkout with temporary state and sample appointments. | Show how a real visit works while keeping all bills, stock and reports in the regular workspace unchanged. | Session 26, private PR 2, public PR 1 |
