/**
 * k6 load test — sync read path against a Supabase project (your own).
 * Part of the L4 load layer (docs/TESTING.md). Mirrors the Phase 3 SLO:
 * p95 < 300ms, error rate < 0.1% at 100x projected traffic (ARCHITECTURE §8, §9).
 *
 * Run (never against a project you don't own):
 *   k6 run -e BASE_URL=https://xyz.supabase.co -e ANON_KEY=eyJ... \
 *        -e SALON_COUNT=10000 perf/k6/sync-load.js
 *
 * Safety: read-only (GET health + select on user_salons without auth → RLS returns
 * empty set, which still exercises auth, routing, and PostgREST). The billing
 * write-path test (staging only) ships with Phase 2.
 */
import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://127.0.0.1:3000';
const ANON_KEY = __ENV.ANON_KEY || '';
const SALON_COUNT = parseInt(__ENV.SALON_COUNT || '1000', 10);

// Steady-state model (ARCHITECTURE §8): each salon ≈ 200 sync ops/day, shift-weighted
// peak factor 5. Requests/s at the target salon count:
const opsPerSecond = (SALON_COUNT * 200 * 5) / 86400;
const VUS = Math.max(5, Math.ceil(opsPerSecond / 2)); // ~2 rps per VU

export const options = {
  scenarios: {
    steady_state: {
      executor: 'ramping-vus',
      startVUs: 1,
      stages: [
        { duration: '30s', target: VUS },
        { duration: '3m', target: VUS },
        { duration: '30s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.001'],
    http_req_duration: ['p(95)<300'],
  },
};

const params = ANON_KEY
  ? { headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` } }
  : {};

export default function () {
  const health = http.get(`${BASE_URL}/auth/v1/health`, params);
  check(health, { 'health 200': (r) => r.status === 200 });

  // RLS-gated read: unauthenticated select returns [] but exercises the full
  // auth → PostgREST → Postgres path.
  const sync = http.get(`${BASE_URL}/rest/v1/user_salons?select=user_id,updated_at&limit=1`, params);
  check(sync, {
    'sync read 200/401/403': (r) => [200, 401, 403].includes(r.status),
    'sync p95 < 300ms': (r) => r.timings.duration < 300,
  });
  sleep(1);
}
