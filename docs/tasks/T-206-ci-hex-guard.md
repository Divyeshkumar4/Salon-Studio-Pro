# T-206 · CI guard: new hardcoded hex in components fails the build

> PRIORITY: P1 · EPIC: E2 (step 5 of DESIGN-SYSTEM §8) · DEPENDS: T-202, T-203, T-204, T-207 · SIZE: S
> Founding source: ADR-0007; ROADMAP Phase 1 Epic 2 + Quality track item 5

## Why (plain language — the salon owner's stake)
Humans forget; AI models drift. Once the color purge is done, a permanent
robotic check makes sure NO new raw color codes sneak back into screen files —
the design system stays clean forever without anyone having to remember.

## What exists today (anchors — VERIFY EACH before editing)
- `src/utils/test-guards.js` — the guard-suite home (suites G1–G7); add a new
  suite here following the existing `check()` pattern.
- Post-purge state: JSX files token-only, EXCEPT the T-207 deferred literals
  (confetti/print templates) which this guard must handle via a baseline.

## Rules you must NOT break
- Guard law: update guards deliberately IN THE SAME CHANGE; never delete to
  make things pass (EDGE-CASES testing section).
- The guard must FAIL on NEW hex/rgba in `src/components/**/*.jsx` but must not
  false-positive on: hex inside `window.open`/print templates if T-207 is not
  done (use an explicit allowlist file), grayscale values? NO — no exceptions
  beyond the allowlist; `transparent`/named colors are fine (not hex).
- Allowlist is a SNAPSHOT: shrinking it is always allowed; GROWING it requires
  a justification line in the commit message.

## Recipe (follow in order; do not improvise)
1. Generate the baseline: script (or one-time command) that lists every
   remaining hex/rgba literal per JSX file → write
   `scripts/design-hex-baseline.json` (file → count or exact literal list).
2. Failing-first: temporarily add a `#ff0000` to a JSX file, run guards → the
   new check FAILS (see it fail), then remove it.
3. Implement `check('No NEW hardcoded hex in components (design law)')` in a
   new guard suite (G8): walk `src/components/**/*.jsx`, extract hex/rgba
   literals, compare against baseline; any EXTRA literal → fail with file+line.
4. Document in the check's failure message: "fix = use var(--token); baseline
   changes need justification (rule 03)".

### Decision default
Default: exact-literal-count-per-file baseline (tighter than total count —
catches swaps, not just additions).

## Prove it (definition of done — paste receipts)
1. Demonstration receipt: the guard failing on a planted hex, then passing
   after removal (paste both outputs).
2. `npm test` → exit 0 with the new suite green (paste verdict).
3. `npm run build` → clean (prebuild runs guards — paste).

## Stop conditions
- T-202/203/204/207 not DONE → the baseline would grandfather the whole purge —
  stop until they land.
- Regex catches unavoidable non-color hex (e.g. `#` in URL fragments — exclude
  `href`/`url(...)` contexts explicitly) → refine; if genuinely ambiguous,
  report.
- Two genuine failed attempts → BLOCKED.

## Finish line (rule 04 §3)
- Commit `test(guards): CI hex-in-JSX guard + baseline [T-206]` → board DONE →
  MEMORY → EDGE-CASES (mark "the CI hex guard will fail you" note as LIVE).
