# ADR-0004: Evolve Supabase along a capacity ladder — no big-bang backend rewrite

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Founder
- **Phase**: 1–5

## Context
The destination (VISION §9) implies ~250k+ salons / ~1M+ users. Options: rewrite
on custom microservices now; go serverless/edge-native; or graduate the existing
Supabase/postgres architecture tier by tier. Today: single jsonb row per user,
RLS, outbox sync, 800KB guard — working and battle-tested.

## Decision
Graduate along the [capacity ladder](../ARCHITECTURE.md#8-capacity-ladder)
(T1 Supabase free/Pro → T3 dedicated Postgres + replicas + partitions → T5
cell-based). Each graduation is its own ADR with load-test evidence (k6 at 100×)
and a rollback plan. Delta sync (per-entity op log) is the key load-reducer that
makes T3–T5 affordable.

## Consequences
Positive: months of product velocity instead of infrastructure winter; offline-first
client makes graduation transparent to users; every step revenue-gated.
Negative: Supabase dependency & cost curve; ladder discipline required — staying
past a trigger is an outage waiting.
Mitigations: triggers are measured twice-in-30-days = mandatory graduation;
Postgres standard schema keeps exit cost low (no proprietary lock beyond effort).

## Alternatives considered
- Custom Node/Go microservices + K8s now — rejected: months of zero product value,
  no DevOps capability yet.
- Full edge/serverless re-platform — rejected: high migration risk vs unclear
  benefit at current scale.

## Links
ADR-0001, [ARCHITECTURE §2, §5, §8](../ARCHITECTURE.md), `supabase/phase2-hot-tables.sql`.
