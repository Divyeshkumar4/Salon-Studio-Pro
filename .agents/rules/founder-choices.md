# Founder Choices Memory (Immutable Without Approval)

Source files: defaultSalonData.js, menuPresets.js, pricingCalculations.js.

| ID | Choice | Value | Source |
|----|--------|-------|--------|
| FC-01 | Salon | Sample Salon / Hair, colour and beauty | defaultSalonData.js:6-8 |
| FC-02 | Lead stylist | Lead Stylist staff-1 35000 10pct 10h x26d 75pct | defaultSalonData.js:53-63 |
| FC-03 | Target margin | 35, nullish ?? not OR (0 is valid promo) | defaultSalonData.js:20, pricingCalculations.js:655 |
| FC-04 | Model margin | margin formula Price=Base/(1-(M+C)) | defaultSalonData.js:18, pricingCalculations.js:661 |
| FC-05 | Rounding | nearest-10 | defaultSalonData.js:17, pricingCalculations.js:457 |
| FC-06 | GST | off false / 0pct / inclusive true (OPT-IN) | defaultSalonData.js:14-16 |
| FC-07 | Capacity | 4 hair +2 wash +1 room, 26d x10h, 65pct | defaultSalonData.js:25-32 |
| FC-08 | Catalog | 74 STARTER_SERVICES (docs saying 88 are STALE) | menuPresets.js:4, test-math.js:213 |
| FC-09 | Workspace | Unified pro only, Today default, Fix-All-Loss kept | App.jsx:46-51,71 |
| FC-10 | Theme | Dark luxury "Atelier Obsidian" (canvas #07080c), GOLD brand accent #e5b842 (rose = loss semantics only, D-06 correction), Alabaster light mode; print no-print | index.css :root, docs/DESIGN-SYSTEM.md |

## Pricing glossary
- Base Cost = What it costs you (products + stylist time + rent share).
- Target Margin = Profit you keep. Breakeven = Bills to pay rent.
- TDABC = Per-minute chair cost. Hands-on = stylist working, duration = chair blocked.

## Strategic lock (2026-10-23 — immutable without founder sign-off + ADR)
| ID | Choice | Value | Source |
|----|--------|-------|--------|
| FC-11 | Company strategy | Full management suite, fast — TDABC profit engine as the soul; every module feeds the profit engine | ADR-0002, VISION.md §4 |
| FC-12 | Markets | India + US dual-track, ONE codebase (market flags); India ships first; US public entry gated at ROADMAP Phase 4 | ADR-0003, VISION.md §7 |
| FC-13 | Architecture | Evolve Supabase offline-first along the capacity ladder (T1→T5); no big-bang backend rewrite; delta sync before scale tiers | ADR-0001, ADR-0004, docs/ARCHITECTURE.md §8 |
| FC-14 | Destination | ~120k paying salons, ~$100M+ ARR (SaaS+payments) by 2030 → $1B+ company | VISION.md §9 |
| FC-15 | Founder operating model | Founder sets product direction. AI assistants verify changes, explain results in plain language and update the session record. | rule 02, MEMORY.md |
| FC-16 | Design system | "Atelier Obsidian"/"Alabaster" is canonical — tokens only (no hardcoded hex), gold accent, icon+word status, 44px targets, tabular money figures | docs/DESIGN-SYSTEM.md, rule 03 |
| FC-17 | Design system v2 (2026-10-24) | **Supersedes FC-10/FC-16 visual identity** (founder explicitly rejected v1 + 4 round-1 candidates): v2 "Graphite/Paper", Linear-derived — dark #08090a default, indigo brand #5e6ad2, ink money numbers, two-mode semantic family; dark default, light first-class | ADR-0007, docs/DESIGN-SYSTEM.md v2, rule 03 |
| FC-18 | Roadmap v2 (2026-10-24) | Trust-before-team restructure: new Phase 1 "Trust & Craft" (P0/P1 bug eradication from 2026-10-24 audit + DS v2 migration) inserted before team features; old phases 1–5 renumbered to 2–6 (US entry now Phase 5, per FC-12's updated mapping) | ADR-0008, docs/ROADMAP.md v2 |
| FC-19 | Executable task system (2026-10-25) | Founder asked that the roadmap be followable by low-capability models (e.g. Gemini Flash-class) and the AI framework be edge-case-proof. Locked design: two-layer execution — ROADMAP stays strategy; the ACTIVE phase decomposes into task cards (docs/tasks/, one card = one AI session, self-contained recipe + proof + stop conditions) tracked on docs/TASK-BOARD.md; rule 04 governs execution (pre-flight, staleness law, two-strikes stop, evidence receipts, one-card commits); docs/PLAYBOOKS.md holds founder emergency runbooks; guard suite G7 protects it all in CI. Founder's whole interface = "do the next task from the task board" / "follow playbook N" | ADR-0009, rule 04, docs/TASK-BOARD.md, FC-15 |

The owner approved sample identity labels for new workspaces and public examples on 12 December 2026. Existing records, costs, service IDs and commission assumptions stay unchanged.

## Edge matrix (required behavior)
- price 0/neg -> eco valid, health loss, never crash.
- margin 95 -> divisor floor 0.05. margin 100/120 -> clamped, finite.
- handsOn > duration -> clamp to duration. handsOn neg -> 0.
- duration 0 -> overhead 0, finite. GST flip mid-session -> recompute gross-up.
- discount 100 -> profit neg, volume Infinity shown as --.
- empty staff -> blended fallback 150/hr. 0 stations -> billable max(1).
- 5000 services -> paginate/virtualize, memoized analytics.
- corrupt backup -> reject named error, never persist partial.
- double Fix-All -> idempotent, 2nd run fixedCount 0 toast already protected.
