# ADR-0008: Roadmap v2 — insert "Trust & Craft" before team features

- **Status**: accepted (supersedes ROADMAP.md v1 phase layout; phases 1–5 renumbered to 2–6)
- **Date**: 2026-10-24
- **Deciders**: Founder (requested the audit-and-replan session), AI engineering pod
- **Phase (ROADMAP)**: all

## Context
The 2026-10-24 expert audit (code audit + QA bug hunt + market research + design
research) found, among other things:

1. **Two P0 data-loss defects** in the persistence layer: (a) the `salon-sync`
   BroadcastChannel posts but no tab listens — two open tabs silently overwrite each
   other's work (a documented founder habit); (b) login hydration can replace newer
   offline local data with older cloud data, and the quarantine copy has no restore
   path.
2. **P1 money bugs**: "Clear menu" resurrects factory demo data on reload; margin+
   commission ≥95% silently produces 20× cost prices through Fix-All; prepaid
   package sales double-count profit (sale-day full profit + redemption profit).
3. **Design System v1 rejected by founder** (ADR-0007) with a large migration
   required (~494 hardcoded hex, 412 light-mode overrides).
4. **Market window**: Fresha ended its free tier (early 2025) and add-on
   nickel-and-diming is the top complaint across Mangomint/GlossGenius/Vagaro
   reviews; nobody in the category shows true per-service profit. The window favors
   a flat, all-inclusive suite with a profit soul — but only on a foundation that
   deserves trust.

Constitutional non-negotiable #2 ("user data is never lost") is currently
aspirational, not factual. Building multi-user tenancy (old Phase 1) on a sync
layer that can silently lose a day of bills would compound the risk across every
user a salon adds.

## Decision
Restructure the roadmap to insert **Phase 1 — "Trust & Craft"** (data-trust repairs,
Design System v2 rollout, UX debt, backend hygiene) before team features. Old
phases shift: One Salon Whole Team → 2, Win the Day → 3, Scale Path → 4, Grow → 5,
Network & Money → 6. All cross-doc phase references updated in the same commit
(VISION, ARCHITECTURE, TESTING, founder-choices FC-18 note). Suite scope of phases
3+ enriched with market-research priorities (calendar-first, GST invoice via
WhatsApp, UPI collection, WhatsApp reminders, booking link, onboarding wizard) and
AI feasibility ranking (on-device no-show scoring, profit-aware suggestions,
demand forecasting — cloud AI receptionist deferred).

## Consequences
Positive: trust defects fixed before multi-user amplifies them; design debt retired
while the codebase is still ~30K lines; suite phases inherit a clean token system;
pricing/packaging assumptions refreshed with 2025-26 benchmarks.

Negative / costs: team features (roles, multi-user) start ~6–8 weeks later than
v1 plan; two-phase worth of work lands before revenue features.

Mitigations: Phase 1 epics are scoped to weeks, each independently shippable;
tenancy schema design (ADR-0001/0004 groundwork, hot-tables SQL) can proceed in
parallel as design-only work during Phase 1 reviews; the design partner (Example
Studio) dogfoods every Phase 1 slice so value ships continuously.

## Alternatives considered
- Fold fixes into old Phase 1 as an epic — rejected: Phase 1 was already the
  riskiest engine change in company history (sync v2); hiding P0 repairs inside it
  starves both.
- Hotfix only the two P0s, keep v1 plan — rejected: leaves P1 money bugs + rejected
  design system + 494-literal drift; the founder asked for the honest expert plan.

## Links
docs/ROADMAP.md (v2) · ADR-0007 · .agents/memory/EDGE-CASES.md (new traps) ·
MEMORY.md session 5.
