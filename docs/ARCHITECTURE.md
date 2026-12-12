# Architecture and capacity planning

> This document includes future designs. See [current data flow](DATA-FLOW.md) for the implemented owner workflow.

> Companion to [VISION.md](../VISION.md) and [ROADMAP.md](ROADMAP.md).
> Founder decision (ADR-0004): **evolve the Supabase offline-first architecture** —
> no big-bang backend rewrite. We graduate infrastructure along a capacity ladder,
> gated by measured load, never by optimism.

---

## 1. What "never break" actually means (the honesty clause)

No system on earth has zero downtime. Ours commits to something stronger and
achievable — a **degradation contract**:

| Tier | Promise | When everything else is on fire |
|---|---|---|
| **P0 — Local** | The app opens, the day runs, data saves locally. **Always.** | CDN down, API down, DNS down — the salon still bills customers |
| **P1 — Sync** | Changes replicate to cloud with retries/backoff, eventually. | Outbox queues indefinitely; no user data loss, no merge corruption |
| **P2 — Enhanced** | Cross-device realtime, analytics, reminders, benchmarks. | Degrade to cached/queued with visible-but-calm status |

**Design law**: every feature is assigned a tier at design time (ADR). A feature that
would break P0 when a dependency fails is rejected or redesigned. Offline-first is
not a fallback — it is the primary architecture; the network is an optimization.

---

## 2. System shape (target, Phase 4)

```
┌────────────────────────── CDN (Vercel/Cloudflare edge) ─────────────────────────┐
│  Static SPA (code-split tabs, hashed assets, immutable cache) — 99.99%+ avail.  │
└──────────────┬─────────────────────────────────────────────────┬────────────────┘
               │ SPA runtime                                       │ booking page (public)
┌──────────────▼──────────────┐                       ┌───────────▼──────────────┐
│  Client sync engine         │                       │  Edge functions          │
│  - outbox (persisted)       │                       │  - reminders (WhatsApp/  │
│  - delta pull via cursor    │◄─────────────────────►│    SMS/email) via queue  │
│  - backoff 1s→16s, idem keys│        REST/RLS       │  - webhooks (payments)   │
└──────────────┬──────────────┘                       └───────────┬──────────────┘
┌──────────────▼──────────────────────────────────────────────────▼──────────────┐
│  Postgres (Supabase → dedicated at T3)                                          │
│  - tenant rows: salon_id + RLS (membership fn, USING + WITH CHECK)              │
│  - cold config: user_salons jsonb (today's model, graduated per-tenant)         │
│  - hot rows: user_sales / user_appointments / user_clients / ... (schema exists)│
│  - pgbouncer pooling · read replicas for analytics · partitioning by month      │
│  - queue tables for async workers (reminders, rollups, reports)                 │
└──────────────┬──────────────────────────────────────────────────────────────────┘
┌──────────────▼──────────────────────────────────────────────────────────────────┐
│  Async workers (Phase 4+): reminders, nightly rollups, benchmark aggregation,  │
│  report generation. NEVER in the request path.                                  │
└─────────────────────────────────────────────────────────────────────────────────┘
```

**Rules**
- Client reads/writes go direct to Postgres via Supabase client **only where RLS
  fully protects the operation**. Anything cross-table, third-party, or privileged
  goes through an edge function. `service_role` never ships in client code
  ([security rules](../.agents/rules/security-data-safety.md)).
- Analytics never run OLAP queries in a user-facing request path — rollups are
  materialized nightly (Phase 4) and cached.

---

## 3. Client architecture

- **React 19 SPA, no router (tab state), Tailwind v4.** Tab components are
  code-split (`React.lazy`); the biggest modals follow the same pattern. Budgets
  enforced by `npm run test:budget` (see [TESTING](TESTING.md)).
- **Error boundary at root**: a render crash shows a safe fallback offering reload
  and a JSON backup download. Data survives UI failure by design.
- **State discipline**: salon data is the single source of truth held in one
  state object; derived analytics via `useMemo`; mutations flow through
  `App.jsx` handlers → persistence seam.
- **Data-access seam** (`src/services/dataAccess.js`, ADR-0006): the ONLY module
  UI code may import for persistence. It today re-exports the local + cloud
  implementations; it is where the future API client, cache, and quota logic
  live, so swapping backends never touches feature code.
- **Compute discipline**: pricing math is pure functions (Node-testable —
  this is why we have 4,041 property assertions without a browser). Any new
  computation >10ms per keystroke belongs in a web worker or debounce +
  memo path (rule in [architecture rules](../.agents/rules/01-architecture-scale.md)).
- **Phase 4 additions**: service worker for app-shell precache (PWA install),
  IndexedDB mirror of the outbox when localStorage quota is stressed.

---

## 4. Multi-tenancy model (Phase 2)

```sql
users            (Supabase auth)
salons           id, name, settings(jsonb), market('IN'|'US'), created_at
salon_members    user_id, salon_id, role('owner'|'manager'|'stylist'|'receptionist')
-- every operational row carries salon_id + created_by + updated_at
```

- **RLS pattern**: `EXISTS (SELECT 1 FROM salon_members m WHERE m.salon_id = <table>.salon_id AND m.user_id = auth.uid())` — in both `USING` and `WITH CHECK`. Role
  restrictions additionally enforced in column policies/views (e.g. stylists read
  price but not cost via a security-barrier view).
- **Cost fields are secret data**: they get their own policy, tested by an explicit
  role-escape test suite (a stylist token attempting cost reads must receive zero
  rows — asserted in CI against staging).
- **Migration from today's model**: `user_salons.user_id → salon_members(owner) →
  rows stamped with salon_id` runs as an idempotent, additive backfill; the
  legacy read path stays until 100% migrated, then one release removes it.

---

## 5. Sync protocol (evolution, not revolution)

**Today (honest, post 2026-10-24 audit)**: full-state jsonb upsert per user,
debounced 2s, dirty-check by string compare; 800KB payload guard
(`SUPABASE_PAYLOAD_TOO_LARGE`) triggers archival prompts. **Known defects
being repaired in ROADMAP Phase 1**: the outbox enqueues ops but nothing drains
them (and ops carry no payload); the `salon-sync` BroadcastChannel posts but no
tab listens (two tabs overwrite each other); `unionById` exists but is unwired;
login hydration can replace newer local data with older cloud data; `updated_at`
is client-clock-set. See EDGE-CASES.md "Known defects" + ROADMAP Phase 1 Epic 1/4.

**Phase 2 (teams)**: per-entity merge — same LWW-per-entity semantics, but the
conflict surface is tested by a property suite (1,000+ randomized concurrent-edit
scenarios) before any team invite ships.

**Phase 4 (delta)**: entity-level op log — client sends changed entities with
`(salon_id, entity, entity_id, updated_at, device_id, op_id)`; server idempotent
upsert keyed on `op_id`; client pulls deltas via monotonic cursor. Payload per
sync drops from O(state) to O(changes) — this is the change that makes 100k+
salons cheap.

**Invariants (enforced by tests, never by hope)**
1. A persisted local write is never lost, even across app death (write-ahead
   local persist before any network op).
2. Sync is idempotent — replaying the same op twice yields identical state.
3. Conflict resolution is deterministic — same inputs, same result, on every node.
4. Corrupt cloud payloads quarantine; they never overwrite local good state.
5. Clock skew tolerance: server timestamps are authoritative for merge order;
   client clocks never decide a merge.

---

## 6. Degradation matrix (what the user sees when X fails)

| Failure | User experience | Data risk |
|---|---|---|
| CDN/asset outage | Cached app (Phase 4 SW) or previously loaded tab keeps working | None |
| Sync API down | "Syncing paused — will retry" status; everything works locally | None (outbox) |
| Sync API slow | Debounce lengthens; UI never blocks on network | None |
| Auth outage | Logged-in session persists; new logins blocked with calm error | None |
| Reminder worker down | Reminders delayed, never lost (queue) | None |
| Quota exceeded (tenant) | Gentle nudge to archive/Growth tier; local ops unaffected | None |
| Corrupt import/backup | Quarantine + safe fallback to defaults; one-click restore last-good | Guarded |

---

## 7. Security architecture

- RLS on every table, both clauses, no exceptions; new table ⇒ new RLS contract
  test in the same PR.
- Keys: publishable anon key only in client; secrets only in CI/edge env
  ([security rules](../.agents/rules/security-data-safety.md) + CI secret scan).
- Input: `jsonParseSecure` + prototype-pollution sanitization on every parse
  boundary; import caps (20MB, per-collection array limits) — already in place,
  extended as entities grow.
- Rate limits: per-tenant + per-key on edge functions and sync endpoints (Phase 4),
  with client-respecting 429 contracts.
- Compliance path: India DPDP alignment now; SOC 2-lite checklist public at US
  launch (Phase 5); payments scope stays on Stripe/Razorpay rails (we never
  touch raw card data).

---

## 8. Capacity ladder

Load model assumption: 1 salon ≈ 4 users ≈ 200 sync ops/day peak-shift-weighted;
100k salons ≈ 231 ops/s average, ~1,200 ops/s peak — single-primary Postgres with
pooling handles this; delta sync (§5) cuts it 5–10× further. Ladder:

| Tier | Scale | Infrastructure | Graduation trigger (measured, not guessed) |
|---|---|---|---|
| **T1 Pilot** (now) | ≤500 salons | Supabase free→Pro, single jsonb row/salon | Team features OR >100 active salons |
| **T2 Launch** | ≤5K salons | Supabase Pro + pooler; HOT tables on; edge functions | Sustained >50 writes/s OR p95 sync >300ms |
| **T3 Growth** | ≤50K salons | Dedicated Postgres (Supabase enterprise/self-host), 2 read replicas, monthly partitions, queue workers, k6 at 100× | Sustained >600 writes/s OR replica lag >5s |
| **T4 National** | ≤250K salons (~1M users) | Regional clusters (US + India), cross-region failover, 2–3K writes/s, nightly rollups at scale | Any region >60% write headroom |
| **T5 Global** | Millions of users | Cell-based: independent cells of ≤50K salons, per-cell Postgres, shared nothing; blast radius = one cell | T4 sustained >70% |

**Law**: each graduation is its own ADR + load-test evidence + one-click rollback
plan. We never graduate "because growth feels close" and never stay on a tier
after its trigger fires twice in 30 days.

---

## 9. Observability & SLOs (Phase 4)

- **SLOs**: app-shell availability 99.99% (CDN) · sync availability 99.9% ·
  p95 sync <300ms · cold TTI <2s on throttled 3G · data-loss incidents: zero,
  budget = zero (this SLO has no error budget).
- Error budgets gate releases: burn the budget → feature freeze, reliability sprint.
- Client telemetry: anonymous, flag-gated, PII-free (counts, timings, error
  signatures). Salon data never leaves without explicit sync/backup consent.
- Per-tenant anomaly caps protect the fleet from a single buggy client
  (throttle + alert, never silent ban).

---

## 10. Decision records

Every deviation from this document requires an ADR in [docs/adr/](adr/) —
template and index there. Current accepted ADRs: 0001–0011 (`ADR-0011` covers
Phase 2 tenancy, cost-split privacy boundary, email invites, and bill numbering
on [`supabase/phase2-tenancy.sql`](../supabase/phase2-tenancy.sql)).
