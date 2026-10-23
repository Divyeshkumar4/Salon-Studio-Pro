# Rule 01 — Architecture & Scale Invariants

Enforces [docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md). Violations fail review
and (where automated) the guard suite / budget gate.

## Data access
1. **Persistence imports**: UI code imports persistence ONLY from
   `src/services/dataAccess.js` (ADR-0006). Never import `utils/storage.js`,
   `utils/supabaseStorage.js`, or `utils/phase2Sync.js` directly in components/App.
   (Legacy imports exist; do not add new ones. Migrate opportunistically.)
2. **Write-ahead local**: any state mutation persists locally before any network
   operation. Cloud sync is debounced, dirty-checked, and idempotent.
3. **Never persist partial imports**: corrupt backups reject with a named error
   (existing contract in `parseBackupFile`).

## Rendering & loading
4. **Tabs are lazy**: every top-level tab component loads via `React.lazy` +
   `Suspense` (ADR-0005). Guard suite asserts this — a static tab import fails CI.
5. **New components >2,000 lines** must be code-split and stay under the lazy-chunk
   budget (`npm run test:budget`).
6. **Root error boundary required**: never remove the boundary in `main.jsx`;
   crash UX = safe fallback + backup download, never a white screen.

## Performance discipline (India market = low-end Android)
7. Initial JS (entry + vendor) ≤380KB gz; any lazy chunk ≤180KB gz; enforced in CI.
8. Keystroke handlers debounce (≥300ms) or compute <10ms; heavier work goes to
   `useMemo` or a web worker.
9. Lists >200 rows paginate or virtualize (ServicesTab already paginates;
   DailyBusiness lists follow when data grows).
10. No blocking network calls in render paths; every fetch has timeout, retry with
    backoff, and an offline-queued fallback (P0/P1/P2 tiers per ARCHITECTURE §1).

## Sync & multi-tenancy (Phases 1–3)
11. Sync ops are idempotent (safe replay), deterministic on conflicts, and carry
    `op_id` dedupe keys; server timestamps decide merge order, never client clocks.
12. Every operational row carries `salon_id`; RLS via membership function in BOTH
    `USING` and `WITH CHECK`; cost fields are role-protected and tested by
    role-escape tests.
13. Per-tenant quotas/rate limits are respected by the client (429 → backoff, not
    hammering). A tenant anomaly throttles + alerts; it never silently bans.

## Schema
14. `schemaVersion` bumps accompany any persisted-shape change; migrations are
    additive-only + idempotent; `mergeWithDefaultSalonData` stays defensive for
    schemas older than current (never crash on missing fields).
15. Collection caps (`MAX_ARRAY_LENGTHS`) updated together with `arr()` merge and
    the backup import contract tests (per supabase-defaults-part2).
