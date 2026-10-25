# ADR-0010: App Redesign — Information Architecture v2 (Five Destinations)

- **Status**: Accepted (founder-mandated) — 2026-10-25
- **Founder approval**: explicit — session 8 request ("complete redesign of
  every part… whole navigation… every tab, every box, every button… nothing
  should be missed"), consistent with ROADMAP change control (ADR + founder
  sign-off + ROADMAP/VISION cross-links in the same commit).
- **Supersedes**: none (extends ADR-0007 design v2 and ADR-0008 roadmap v2;
  re-sequencing only, no phase removed).
- **Evidence**: [AUDIT-2026-10-25-UIUX.md](../AUDIT-2026-10-25-UIUX.md) ·
  Blueprint: [REDESIGN-IA-V2.md](../REDESIGN-IA-V2.md)

## Context

The 2026-10-25 full-app audit (live walkthrough of all 10 tabs, 23 sub-views,
13 modals, 3 device classes × 2 themes, plus code sweeps) found the app
structurally hard to navigate regardless of visual skin:

1. **Four+ naming schemes** for the same destinations across five navigation
   surfaces (NAV-1) — the root of the founder's "scrambled" experience.
2. **Category errors**: Monthly P&L and Day Close filed inside "Client
   Retention & Team"; Day Close duplicated; stock edited in three places
   (NAV-2…NAV-5).
3. **Landing tab tells no money story** (DASH-1) — the "profit-first OS"
   opens with catalog health and an expense.
4. The **service editor is a 2,060-line endless form** with no live profit
   preview (SVC-1/2); pricing tools half-wired (SVC-4…SVC-8).
5. Sequencing hazard: the already-carded design-v2 "per-tab polish"
   (T-208 ×10) would polish screens this redesign restructures — paying
   twice for every screen.

## Decision

1. **Adopt IA v2**: replace the 10-tab navigation with **five destinations —
   Today / Menu / Money / Clients / Team** — mapped 1:1 to the VISION §5
   pillars, plus one Account utility menu. One name per destination across
   ALL surfaces (sidebar, bottom bar, palette, breadcrumb, H1). Full map and
   per-screen specs are law in [REDESIGN-IA-V2.md](../REDESIGN-IA-V2.md).
2. **Execute as Phase 1 Epic 5**, cards **T-501…T-510** (board): shell →
   five destination rebuilds → staged service editor → pattern library →
   device/theme QA gate. Data-trust P0/P1 cards (T-103…T-113) remain ahead
   of or interleaved with it — trust before beauty.
3. **Re-sequence Epic 2 to avoid double work**: T-201 (token alias) stays
   immediate; T-202/203/204 (hex purge) become the *residue sweep* after
   each destination rebuild (rebuilds purge their own screens); **T-205
   (light rebuild) and T-208 (per-tab polish) execute against the NEW
   screens only**. T-302/303 (service editor split) are absorbed by T-508
   (staged editor) and retired on its DONE.
4. **Bug register as acceptance**: the audit register's P1 structural items
   are closed by the destination cards; MON-1 (component math drift) gets
   its own card **T-512** (route all billing math through
   `pricingCalculations.js`); the register is the completion checklist for
   Epic 5 exit.
5. **No scope additions**: no new product features, no schema changes, no
   new dependencies ride this ADR.

## Consequences

- **Founder gets** an app whose home answers "what did I make today," five
  rooms instead of ten tabs and a drawer, one vocabulary everywhere, and a
  service editor that shows profit while you type.
- **Migration cost**: ~2–3 weeks of focused card work; old tab routes
  redirect for one release; no data migration at all (same blob).
- **Risk & mitigation**: big-bang feel → each card ships a complete
  destination behind the new shell (app stays usable every release); guard
  suites G1–G7 + budgets run per card; every destination card requires the
  T-510 device/theme screenshot proof.
- **Phase 2 unchanged**: roles/tenancy designs now target five destinations.
