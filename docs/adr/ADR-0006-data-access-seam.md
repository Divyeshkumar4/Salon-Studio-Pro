# ADR-0006: Single data-access seam — `src/services/dataAccess.js`

- **Status**: accepted
- **Date**: 2026-10-23
- **Deciders**: Engineering
- **Phase**: 0, enables 1–5

## Context
UI code (`App.jsx` and components) imported persistence directly from
`utils/storage.js` / `utils/supabaseStorage.js` / `utils/phase2Sync.js`. Phase 1–3
will swap the persistence substrate (tenancy, delta sync, quotas, API layer).
Direct imports would mean touching every screen for each substrate change.

## Decision
`src/services/dataAccess.js` is the ONLY sanctioned import surface for persistence
in UI code. Phase 0 ships it as a complete, deliberate re-export of the current
implementations (zero behavior change); future substrate work (delta sync client,
API client, cache, quota logic) lands inside the seam. Guard suite asserts the
seam exports the full sanctioned API. Legacy imports migrate opportunistically;
new code must use the seam (rule in `.agents/rules/01-architecture-scale.md`).

## Consequences
Positive: backend evolution becomes invisible to feature code; one place to add
caching, metrics, quotas; testable boundary.
Negative: temporary indirection; two import styles coexist during migration.
Mitigations: migration tracked in ROADMAP Phase 1 exit criteria; guard suite
prevents new direct imports in changed files.

## Alternatives considered
- Big-bang rewrite of all imports now — rejected: churn without user value;
- Do nothing — rejected: every future phase pays the tax instead.

## Links
ADR-0001, ADR-0004, [ARCHITECTURE §3](../ARCHITECTURE.md#3-client-architecture), `src/services/dataAccess.js`.
