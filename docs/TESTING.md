# Testing strategy

> Use [Verification](VERIFICATION.md) for the current commands. Historical suite sizes below describe earlier versions.

> Companion to [ARCHITECTURE.md](ARCHITECTURE.md). The core law: **nothing ships
> unless every gate is green.** Gates run in CI on every PR
> ([.github/workflows/verify-math.yml](../.github/workflows/verify-math.yml)).

---

## 1. The pyramid

| Layer | What | Tooling | Runs | Status |
|---|---|---|---|---|
| **L0 Math invariants** | Domain math: TDABC, margins, GST, rounding, all 74 services | `src/utils/test-math.js` (32 suites) | `npm test`, prebuild, CI | **Live** |
| **L0b Property/fuzz** | Randomized inputs × engine: finite, safe, invariant-holding | `src/utils/test-properties.js` (4,041 checks) | `npm test`, prebuild, CI | **Live** |
| **L1 Guard suite** | Governance + architecture contracts: data-access seam, code-splitting, budgets config | `src/utils/test-guards.js` | `npm test`, prebuild, CI | **Live (Phase 0)** |
| **L1.5 Bundle budget** | Built artifact size vs budget (initial ≤380KB gz, lazy chunk ≤180KB gz) | `scripts/check-bundle-budget.js` | `npm run test:budget` (after build), CI | **Live (Phase 0)** |
| **L2 Component** | React components render, roles, fallbacks (error boundary first) | Vitest + Testing Library (`npm run test:ui`) | CI | Scaffold Phase 0, mandatory Phase 1 |
| **L3 E2E journeys** | Critical paths: set up salon → book → bill → sync → restore backup | Playwright | Release train | Scaffold Phase 3 (booking/billing core) |
| **L4 Load** | Sync/booking/billing at 100× projected traffic per capacity tier | k6 (`perf/`) | Phase gates + release | Scaffold Phase 0 (`perf/k6/`) |
| **L5 Chaos/DR** | Offline drills, quota-full, corrupt import, sync outage replay | Scripts + staging | Phase 4+, quarterly | Planned |

---

## 2. Non-negotiable rules

1. **Math changes** (`src/utils/pricingCalculations.js`): a new numbered suite in
   `test-math.js` ships in the same PR, plus extended property coverage if a new
   function is added. The 32 existing suites are frozen — changing an assertion's
   *meaning* requires an ADR.
2. **Sync/persistence changes** (`storage.js`, `phase2Sync.js`, `supabaseStorage.js`,
   `services/dataAccess.js`): extend `test-guards.js` (or the Phase 2 conflict
   property suite) in the same PR.
3. **New Supabase table**: RLS policy + RLS contract test in the same PR.
   `USING` and `WITH CHECK` both, no exceptions.
4. **New tab/component >2,000 lines**: must be code-split (lazy) and covered by the
   budget guard — the guard suite asserts App.jsx keeps tabs lazy.
5. **Every PR**: `npm test` → `npm run build` → `npm run test:budget` locally or CI.
   Red = not mergeable, no human overrides, founder included.

---

## 3. What the suites protect (cheat-sheet)

- `test-math.js` — the money math can never silently change (margin inversion,
  GST modes, hair-length matrices, loss-fixer, all-74-service invariant engine…).
- `test-properties.js` — no input, however hostile (NaN, ±∞, 1e12, negatives),
  crashes the engine or produces non-finite prices.
- `test-guards.js` — the architecture itself: seam exports complete, tabs stay
  lazy, budgets stay defined, legacy imports don't creep back — **plus the AI
  operating system stays intact** (memory vault exists, AGENTS.md keeps the
  founder profile + boot sequence, satellite AI files stay thin pointers, design
  tokens survive in index.css).
- `check-bundle-budget.js` — users on ₹10,000 Android phones (our India market)
  never wait on a bloated bundle; performance is a feature of the market strategy.

---

## 4. Fuzz philosophy (why 4,041 random checks matter)

Deterministic tests prove the cases we imagined. Property tests prove the classes
of cases we couldn't. Every pure function in the pricing engine is subject to:
- finiteness (never NaN/∞ out),
- non-negativity where domain demands (price, cost, minutes),
- clamping (hands-on minutes ≤ chair minutes),
- no-throw under arbitrary shapes (nulls, holes, garbage).

**Phase 1 extends this rigor to persistence bugs, Phase 2 to the sync engine**:
randomized concurrent edits,
partitions of op orderings, clock skew — the merge function becomes as protected
as the margin formula. Data safety deserves equal mathematical proof.
(ROADMAP v2 Quality track also adds: bug→test-first law, role-escape tests,
visual QA screenshots, hardcoded-hex CI guard.)

---

## 5. Manual test protocol (pre-release, every train)

1. `npm test && npm run build && npm run test:budget` — all green.
2. Offline drill: DevTools → offline → create bill, edit price → data survives,
   status shows queued → back online → syncs.
3. Backup drill: export → wipe localStorage → import → byte-identical salon state.
4. Crash drill: seeded error boundary throw → safe screen → backup downloads.
5. Slow device drill: CPU 4× throttle + slow 3G → first tab interactive fast,
   no long-task jank on keystrokes.
6. Two-tab drill (from Phase 1 on): edit in tab A → tab B reflects it; no
   silent overwrite when both edited different things.
7. Wrong-file import drill (from Phase 1 on): import asks for confirmation,
   snapshots current state, and can undo.

Results logged in the release notes (see [RELEASE.md](RELEASE.md)).
