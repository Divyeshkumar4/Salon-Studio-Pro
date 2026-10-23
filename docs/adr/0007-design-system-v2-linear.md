# ADR-0007: Design System v2 — Linear-derived "Graphite/Paper"

- **Status**: accepted (supersedes the visual identity in FC-10/FC-16 and docs/DESIGN-SYSTEM.md v1)
- **Date**: 2026-10-24
- **Deciders**: Founder (explicit pick after two visual comparison rounds), AI engineering pod
- **Phase (ROADMAP)**: Phase 1 — Trust & Craft (Epic 2)

## Context
The founder explicitly rejected the v1 identity ("Atelier Obsidian" gold-on-dark,
"Alabaster" light) and round-1 replacements (emerald / terracotta / navy / marigold
families) as "not matching the vision of UI & UX feel like top 5 apps in the world."
Research findings that shaped the decision:

1. **Top-5 apps (Linear, Stripe, iOS, Vercel) share a DNA, not a hue**: quiet neutral
   chrome, money/data numbers in ink (not brand color), hairline borders, soft
   shadows, and ONE restrained accent reserved for actions/active states.
2. **Semantic colors are a separate fixed family** (green/amber/red), never the brand
   accent, always re-tuned per light/dark mode (verified against each app's
   published tokens — iOS exact, Linear dark exact, Stripe green/red exact).
3. **Salon competitors** cluster in generic blue (Fresha, GlossGenius, Zenoti) and
   bright teal (Booksy) with dated execution — a Linear-grade system is top-5 in
   feel AND category-distinctive.
4. **Maintainability crisis in v1**: ~494 hardcoded hex literals across 29 JSX files
   (5 distinct dark surfaces that are not tokens) + 412 `html.light` CSS overrides,
   several targeting arbitrary-class substrings. v1 is unmaintainable by design-law
   (tokens-only) and cannot survive a palette swap without a purge.

## Decision
Adopt **Design System v2, "Graphite" (dark, default) / "Paper" (light)**, a faithful
translation of Linear's color system: graphite-black canvas `#08090A`, layered
surfaces `#0F1011/#16171A/#1F2023`, hairline borders, ink-first data (money numbers
in text-primary, never brand), and indigo `#5E6AD2` as the single brand accent for
actions/active states only. Full two-mode semantic family (success/warning/danger/
info) shipped as tokens per mode (dark: `#4CB782/#F2C94C/#EB5757`; light:
`#2E9E68/#A77E0C/#D64545`), verified AA on their surfaces, always icon+word.
Typography moves to Inter (Linear's family; tabular figures for money). Dark remains
the default (founder's pick; continuity with today), light fully supported via the
existing toggle; default may flip per design-partner daylight feedback with a
one-token change. v2 is implemented in Phase 1 Epic 2 as a token swap + full purge
of hardcoded literals + rebuild of the light mode as a true dual-token system (no
`html.light` substring overrides). Old tokens alias to new values during migration
so no screen breaks mid-rollout.

## Consequences
Positive: founder-aligned identity; top-5 look-and-feel with category
distinctiveness; restores the tokens-only law's enforceability; light mode becomes
first-class (412-rule override layer dies); semantic family finally means the same
thing in both modes.

Negative / costs: a large one-time migration (~494 literals in 29 files, all 10
tabs + 13 modals); risk of visual regressions during swap; confetti palettes and
`window.open` print-document HTML strings are invisible to CSS token refactors and
must be updated separately; brand-hue change affects marketing materials.

Mitigations: additive alias tokens (old name → new value) so nothing breaks
mid-swap; per-tab migration with visual QA screenshots in the release notes (design
track law); guard test extended to fail on NEW hardcoded hex in JSX; print strings
migrated to a shared template module during the purge.

## Alternatives considered
- Round-1 families (Emerald "Counting House", Ledger & Linen, Indigo Bureau,
  Marigold Morning) — rejected by founder: not top-5 feel.
- Stripe / iOS / Vercel systems (round 2) — credible; founder chose Linear.
- Keep v1, fix drift only — rejected: founder dislikes it; unmaintainable drift.

## Links
docs/DESIGN-SYSTEM.md (v2) · .agents/rules/03-design-system.md ·
founder-choices FC-17 · ROADMAP Phase 1 Epic 2 · EDGE-CASES.md Design section.
