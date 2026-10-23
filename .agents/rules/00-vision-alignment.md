# Rule 00 — Vision Alignment (read this before any non-trivial change)

Every change serves [VISION.md](../../VISION.md) via [docs/ROADMAP.md](../../docs/ROADMAP.md).
If you cannot name the pillar + phase a change serves, stop and ask.

## Priority order (resolve every conflict with this ladder)
1. **User data safety** — never lose, corrupt, or silently overwrite salon data.
2. **Math integrity** — the pricing engine is never wrong; tests prove it.
3. **Offline reliability (P0)** — the app works with zero network, always.
4. **Sync correctness (P1)** — eventual replication without corruption.
5. **Clarity of UX** — one hero answer per screen, plain-language finance.
6. **Feature velocity** — speed is welcome only below all of the above.
A PR that trades a higher rung for a lower one is rejected, founder included.

## The five product pillars (feature → pillar mapping is mandatory)
Win the Day · Know Your Profit · Grow Clients · Grow Team · Trust the System
([VISION §5](../../VISION.md#5-product-pillars-every-feature-maps-to-exactly-one)).
A feature feeding none of them (or not feeding the profit engine per
[VISION §4](../../VISION.md#4-strategy-full-suite-intelligent-soul)) does not ship.

## Decision protocol
- Architectural bet → ADR first ([docs/adr/](../../docs/adr/), template inside).
- Roadmap/phase change → ADR + founder sign-off + ROADMAP.md update in same commit.
- Market divergence (IN vs US behavior) → ADR (per ADR-0003).
- New Supabase table → RLS (USING + WITH CHECK) + RLS contract test in same PR.

## Document map (source of truth per topic)
| Topic | Source |
|---|---|
| Strategy, markets, moats, ARR model | VISION.md |
| Phases, epics, exit criteria | docs/ROADMAP.md |
| Scale, tenancy, sync, capacity ladder, SLOs | docs/ARCHITECTURE.md |
| Test gates and suites | docs/TESTING.md + .agents/rules/testing-verification.md |
| Release process | docs/RELEASE.md |
| Domain math law | .agents/rules/salon-domain-math.md |
| Founder decisions (immutable) | .agents/rules/founder-choices.md |
