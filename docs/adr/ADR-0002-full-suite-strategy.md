# ADR-0002: Build the full management suite, with the TDABC engine as its soul

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Founder (strategic lock, see founder-choices)
- **Phase**: 2, 4, 5

## Context
Two viable strategies: (a) deepen the pricing-intelligence wedge only, or
(b) complete the suite (booking, POS, CRM, staff, inventory) fast, using the
existing TDABC engine as the differentiator. The suite market is where the money
and retention are (Zenoti $1.5B, Fresha, Vagaro); a point tool gets commoditized
or acquired small. The app already contains day-operations seeds
(DailyBusinessTab, GrowTeamTab).

## Decision
Full suite, fast — governed by three rules (VISION §4): every module feeds the
profit engine or doesn't ship; suite packaging / intelligence soul; one codebase,
two markets. Pricing intelligence is never paywalled by math, only by scale.

## Consequences
Positive: bigger TAM, suite-grade retention and pricing power; existing day-ops
code is a head start.
Negative: breadth risk (five products in one), incumbents with more resources;
mitigated by phase gates with kill criteria (ROADMAP), design-partner loop, and
the feeds-the-brain rule that prevents feature sprawl.

## Alternatives considered
- Deep wedge only — lower risk, but ₹-lakhs ARR ceiling in India and trivial
  incumbent copy risk; doesn't reach the destination in VISION §9.

## Links
[VISION §4](../../VISION.md#4-strategy-full-suite-intelligent-soul), [ROADMAP Phase 2](../ROADMAP.md).
