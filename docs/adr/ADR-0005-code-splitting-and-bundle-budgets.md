# ADR-0005: Code-split every tab + enforce bundle budgets in CI

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Engineering
- **Phase**: 0

## Context
All 10 tabs (some >1,500 lines) were statically imported → one monolithic bundle
on first paint. Primary India market runs ₹10K-class Android phones; bundle weight
is a market strategy, not aesthetics. As the suite grows (Phase 2+), an un-split
bundle becomes unrecoverable without heroics.

## Decision
1. Tab components load via `React.lazy` + `Suspense` (skeleton fallback).
2. Budgets enforced post-build by `scripts/check-bundle-budget.js`
   (`npm run test:budget`): initial JS (entry + vendor) ≤380KB gz, any lazy
   chunk ≤180KB gz, total dist JS ≤900KB gz.
3. The guard suite (`src/utils/test-guards.js`) fails CI if App.jsx regresses to
   static tab imports.

## Consequences
Positive: first paint stays fast forever; tab chunks cache independently; suite
growth can't silently tax every user.
Negative: first-visit tab switch pays a fetch (mitigated: small chunks, CDN,
`animate-fade-up` skeleton keeps it feeling instant); Suspense boundary care.
Mitigations: budgets reviewed each phase; manual slow-device drill in
[TESTING §5](../TESTING.md#5-manual-test-protocol-pre-release-every-train).

## Alternatives considered
- Warn-only limits — rejected: warnings rot; India market can't afford politeness.

## Links
ADR-0006, `src/App.jsx`, `scripts/check-bundle-budget.js`, `vite.config.js`.
