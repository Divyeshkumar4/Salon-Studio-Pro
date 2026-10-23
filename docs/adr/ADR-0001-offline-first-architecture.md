# ADR-0001: Offline-first is the primary architecture, not a fallback

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Founder
- **Phase**: All

## Context
Salons operate through power cuts, patchy 4G, and peak-hour rush (India) and
demanding Friday rushes (US). Cloud-first suites die at the front desk exactly when
they're needed. The product already persists to localStorage first and syncs to
Supabase second.

## Decision
Every feature must work with the network fully unavailable. Local state is the
primary copy; cloud is a replica. Features are tiered P0/P1/P2 per the
[degradation contract](../ARCHITECTURE.md#1-what-never-break-actually-means-the-honesty-clause);
a feature that breaks P0 when a dependency fails is rejected.

## Consequences
Positive: reliability is a market moat (VISION §8); CDN/API outages never stop a
salon's day; natural fit for Indian market reality.
Negative: sync complexity (conflicts, outbox, quarantine) must be funded forever;
some features (real-time multi-device) are P2 and delayed.
Mitigations: sync engine gets property-based testing rigor (Phase 1); outbox
already exists with retries/backoff/quarantine.

## Alternatives considered
- Cloud-first with offline cache — rejected: cache-first designs always leak
  assumptions (blocking network calls) under failure; our P0 promise would be a lie.

## Links
ADR-0004 (backend evolution), [ARCHITECTURE §5](../ARCHITECTURE.md#5-sync-protocol-evolution-not-revolution), `src/utils/phase2Sync.js`.
