# Performance & Load Testing (L4)

Strategy: [docs/TESTING.md §1](../docs/TESTING.md) · SLOs: [docs/ARCHITECTURE §9](../docs/ARCHITECTURE.md)

## Scripts

| Script | Path | What it proves |
|---|---|---|
| Sync read path | `k6/sync-load.js` | Auth+PostgREST path holds p95 <300ms, errors <0.1% at N-salon steady state |

Phase 2 adds: booking/billing write path (staging only). Phase 3 adds: delta-sync
fan-out, reminder queue, chaos drills (offline replay, quota-full).

## Run (k6 >= 0.45, https://k6.io)

```bash
# Tier simulation: T2 (5k salons)
k6 run -e BASE_URL=https://YOURPROJECT.supabase.co -e ANON_KEY=YOUR_PUBLISHABLE_KEY \
      -e SALON_COUNT=5000 perf/k6/sync-load.js

# Tier simulation: T3 (50k salons) — expect graduation planning per ARCHITECTURE §8
k6 run -e ... -e SALON_COUNT=50000 perf/k6/sync-load.js
```

Rules:
1. Only against projects you own. Never third-party endpoints.
2. Each capacity-ladder graduation (ADR-0004) requires a passing run at 100×
   *projected* traffic, archived with the ADR.
3. Thresholds mirror the SLOs — a red threshold is a failed gate, not a warning.
