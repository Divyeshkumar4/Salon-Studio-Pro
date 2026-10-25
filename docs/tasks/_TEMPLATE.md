# Task Card Template — copy this file for every new card

> File name: `docs/tasks/T-<3-digit id>-<short-kebab-title>.md`
> (Epic 1 = T-1xx, Epic 2 = T-2xx, Epic 3 = T-3xx, Epic 4 = T-4xx.)
> STATUS lives ONLY on [TASK-BOARD.md](../TASK-BOARD.md) — never in the card.
> A card must be executable by a SMALL model in ONE session: every judgment call
> becomes either a written default or a STOP condition. Keep it under ~90 lines.

```markdown
# T-NNN · <imperative title: what will be true when done>

> PRIORITY: P0|P1|P2 · EPIC: E1|E2|E3|E4 (ROADMAP Phase 1) · DEPENDS: T-xxx|— · SIZE: S|M|L
> Founding source: <EDGE-CASES burn-down / ROADMAP epic n / ADR-xxxx>

## Why (plain language — the salon owner's stake)
<2–3 sentences in money/time/risk terms. No jargon; one-line meaning for any
technical term used.>

## What exists today (anchors — VERIFY EACH before editing; audit 2026-10-24)
- `src/path/File.ext:~line` — <what you will find, symbol names>.
If any anchor no longer matches the code: STOP → staleness law (rule 04 §2.4).

## Rules you must NOT break
- <specific prohibitions for this card: files off-limits, laws that apply
  (rule 01/03, frozen tests, FC-xx), dependency policy…>

## Recipe (follow in order; do not improvise)
1. Write the failing test first (see Prove it #1) and SEE it fail for the right reason.
2. <smallest change that makes it pass, naming files/symbols>
3. <…>

<If a product decision is needed, add a DECISION DEFAULT box:>
### Decision default
Default: <safe choice>. Escalate to the founder only if <condition>.

## Prove it (definition of done — paste receipts, rule 04 §3.4)
1. Failing-first test: <exact file + what it asserts> (seen failing → passing).
2. `npm test` → exit 0, paste verdict lines.
3. `npm run build` → clean, paste the "built in" line.
4. `npm run test:budget` → green <when relevant: imports/lazy chunks could shift>.
5. `npm run test:ui` → green <when components touched>.
6. Browser smoke <when UI>: <exact steps + what must be true>.

## Stop conditions (never improvise past these)
- <anchor mismatch / 2 failed attempts on one step / needs forbidden file or
  test weakening / founder-decision needed / context <30% remaining>

## Finish line (rule 04 §3)
- Commit `<type>(<scope>): <summary> [T-NNN]` → board STATUS → DONE (date+hash)
  → MEMORY entry → new traps → EDGE-CASES.md.
```
