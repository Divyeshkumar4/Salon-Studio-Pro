# Release Runbook

**Cadence**: weekly train, Thursday. Hotfix path: same gates, abbreviated notes.

## Pre-flight (all mandatory, in order)
1. `npm test` — math + property + guard suites, 100% green, 0 exceptions.
2. `npm run build` — clean Vite build (prebuild re-runs both suites).
3. `npm run test:budget` — bundle budgets green.
4. Manual protocol from [TESTING.md §5](TESTING.md#5-manual-test-protocol-pre-release-every-train):
   offline drill, backup drill, crash drill, slow-device drill.
5. Migration check: if `schemaVersion` changed or a Supabase migration ships —
   dry-run against staging AND salon-zero (Example Studio) first; rollback script written.

## Ship
6. Tag `vX.Y.Z`, push, deploy (Vercel). Staged rollout: 10% → 50% → 100% when
   error signature count is flat for 30 minutes (once telemetry is live — until
   then, deploy behind off-by-default flags for risky surface).
7. Release notes: what changed, which ROADMAP phase/epic it serves, drill results,
   known issues. User-facing copy in plain language (owner, not engineer).

## Post-flight
8. 24-hour watch: sync error mentions, support tickets, budget/alert dashboards
   (once live). Any data-loss signal = instant rollback + incident writeup.
9. Update [ROADMAP.md](ROADMAP.md) exit-criteria checkboxes touched by this release.

## Hotfix law
A hotfix that touches pricing math or sync persistence requires the same suites
green — no "it's just one line" exceptions. One line is exactly how outages happen.
