# ADR-0003: Dual-market (India + US) on one codebase, US entry gated

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Founder
- **Phase**: all; US launch in Phase 4

## Context
India-only caps the company well below the destination (VISION §9 sensitivity);
US-only forfeits the founder's home-market advantage and design partner. Two
codebases double every cost. Market divergence (currency, GST vs sales tax,
WhatsApp vs SMS/email, UPI vs Stripe, price points) is real but localized.

## Decision
One codebase, market flags (`market: 'IN' | 'US'`), market-specific modules kept
behind flags; India ships first every phase; US public entry is gated on:
payments readiness, support hours, and compliance checklist (ROADMAP Phase 4).
Any permanent market divergence requires an ADR.

## Consequences
Positive: fastest path to both markets' economics; shared engine improvements
benefit both.
Negative: flag hygiene debt risk, dual-compliance work, risk of mediocre-both
instead of great-one early.
Mitigations: flags are data (`salon.settings.market`), not code forks; quarterly
flag review deletes dead flags; US gate is explicit, not vibes.

## Alternatives considered
- India-first-only, US later via new entity/codebase — rejected: rewrite cost,
  and US revenue is mathematically required for the destination.

## Links
[VISION §7, §9](../../VISION.md), [ROADMAP Phase 4](../ROADMAP.md).
