# ADR-0009: Executable Task System — work orders for a mixed-capability AI pod

- **Status**: accepted (2026-10-25)
- **Date**: 2026-10-25
- **Deciders**: Founder (requested "roadmap followable by low-level models like Gemini 3.8 Flash" + "AI rules strong enough for any edge case"), AI engineering pod
- **Phase (ROADMAP)**: all — execution layer, not a phase change

## Context

The founder works through multiple AI assistants of **very different capability**
(frontier models down to small/fast models like Gemini Flash-class tools). Two
structural problems kept appearing:

1. **ROADMAP v2 is a strategy contract, not an execution recipe.** Its epics are
   correct but narrative ("restore listener + last-write-wins per-entity merge +
   property tests"). A strong model turns that into a plan; a small model
   improvises, over-scopes, runs out of context mid-change, and claims success it
   never verified. The roadmap tells *what and why*, nothing tells a small model
   *exactly how to work, where to stop, and what proof is required*.
2. **The rules described virtues but not procedures for failure states.** Rule 02
   says "never end a session red" — but not what to do when you *arrive* and the
   suite is already red (this happened: session 5's docs-only DESIGN-SYSTEM.md
   rewrite broke guard G6 and memory recorded "gates presumed still green").
   Nothing defined: work intake ("what do I do if the founder just says
   'continue'"), stale instructions, concurrent AI sessions, vague requests,
   half-finished work left by a previous AI, or what "evidence" must look like.

The founder is a vibe coder: they cannot brief technically, cannot debug, and
cannot judge a claim — the system must make correct execution the *path of least
resistance* for ANY model, and make the founder's interface one sentence.

## Decision

1. **Two-layer execution model.**
   - `docs/ROADMAP.md` stays the strategy contract (phases, epics, exit criteria,
     change control). It does NOT grow step-by-step detail.
   - The **active phase** is decomposed into **task cards** — one file per task in
     [`docs/tasks/`](../tasks/) — tracked on [`docs/TASK-BOARD.md`](../TASK-BOARD.md).
     A card is a self-contained work order sized for ONE AI session, written so a
     small model needs no architectural judgment: plain-language why, verified
     file anchors, ordered recipe, rules it must not break, machine-checkable
     definition of done, and explicit stop conditions.
2. **Card lifecycle law.** Status lives ONLY on the board (single source of
   truth). A phase may only be *worked* once its cards exist; decomposing the
   next phase (using the template) is the first task of that phase. Card-level
   edits (clarifying a recipe, adding a discovered trap) are AI-editable with
   evidence; epic/phase/scope changes still require ADR + founder sign-off
   (ROADMAP change control unchanged).
3. **Execution protocol = rule 04** (`.agents/rules/04-task-execution.md`):
   pre-flight checklist, one-card-per-session, staleness law (card says X, code
   says Y → STOP, report), test-first law operationalized, two-strikes-you-are-
   blocked, evidence receipts, commit discipline, WIP protocol, concurrent-AI
   rules, and a capability self-assessment for small models.
4. **Founder emergencies = [`docs/PLAYBOOKS.md`](../PLAYBOOKS.md)**: plain-language
   runbooks ("my data is gone", "the app won't open", "an AI says tests fail",
   …) with the exact sentence to paste into any AI tool and the proof the founder
   should demand.
5. **The system protects itself**: guard suite **G7** (in `src/utils/test-guards.js`)
   asserts the board, template, rule 04, playbooks, this ADR, and the required
   card sections exist and stay consistent with the board's card references —
   so no future AI can silently delete the execution system any more than it
   can delete the memory vault (G6).

## Consequences

Positive: any model, however small, gets one bounded task with a literal recipe
and verifiable done-state; the founder's entire interface becomes "do the next
task from the task board" or "follow playbook N"; red-on-arrival, stale cards,
WIP handoffs, and concurrent sessions all have defined procedures instead of
improvisation; CI makes the system self-healing.

Negative / costs: card authoring is real work (a strong-model session per phase
decomposition); cards can go stale as code drifts (mitigated by the staleness
law — anchors are verified before editing); one more layer of documents to keep
consistent (mitigated by guard G7 and the board being the single status source).

## Alternatives considered

- **Rewrite ROADMAP.md itself into step-by-step detail** — rejected: it would
  bloat the strategy contract to ~3,000 lines, be re-read by every model every
  session, and couple strategy changes to recipe churn.
- **Keep improving prompt rules only (no cards)** — rejected: rules describe
  virtues; small models need procedures bounded to one session. Rules alone
  already failed to prevent unverified claims and red gates.
- **Issue tracker (GitHub Issues) instead of files** — rejected for now: works
  offline-first in the repo, greppable by guards, editable by any AI tool; can be
  mirrored to Issues later if the team grows beyond the AI pod.

## Links

`docs/TASK-BOARD.md` · `docs/tasks/_TEMPLATE.md` · rule 04 · `docs/PLAYBOOKS.md` ·
guard suite G7 · FC-19 · MEMORY.md session 6.
