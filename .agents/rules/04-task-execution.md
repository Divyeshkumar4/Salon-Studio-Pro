# Rule 04 — Task Execution Protocol (how a card becomes shipped work)

> Companion to [rule 02](./02-ai-session-protocol.md). Work on the active phase
> happens through **task cards** (`docs/tasks/`) tracked on the
> [TASK-BOARD](../../docs/TASK-BOARD.md) — see [ADR-0009](../../docs/adr/0009-executable-task-system.md).
> This rule is written so that **the smallest model on the team can execute
> correctly by following it literally**. If you are a large model, it still binds.

## 0. Capability self-assessment (read first, be honest)

- **Small/fast model or unsure**: do ONE card per session, follow the recipe in
  the literal order written, stop at the FIRST surprise (see §4), never refactor
  anything the card does not name, and escalate anything the card does not answer.
- **Large model**: you may take a card with hidden complexity, and you may chain
  cards — but each card completes the FULL cycle of §3 before the next starts.
  You may NOT skip steps because they seem obvious.

## 1. Work intake (what am I supposed to do?)

At session start, after the rule 02 boot sequence, determine your work:
1. **Founder named an emergency** ("data gone", "app broken", "tests failing") →
   [PLAYBOOKS](../../docs/PLAYBOOKS.md), follow the matching runbook.
2. **Founder named a specific task** → find its card on the board (or the ROADMAP
   item it comes from). No card exists → either the task is small and precisely
   specified (proceed like a card: recipe + proof), or write a card first using
   the [template](../../docs/tasks/_TEMPLATE.md) and confirm scope with the founder.
3. **Founder said "continue" / "do the next task" / gave nothing** → execute the
   top **READY** task from the board's NEXT UP queue. Do not re-derive priorities.
4. **Card is marked `APPROVAL`** → present the plain-language decision box from
   the card to the founder and STOP. Never decide approval-gated questions alone.

## 2. Pre-flight (every card, no exceptions — in this order)

1. `cd "$HOME/Documents/Salon Studio Pro - Main"` (path has a space — always quoted).
2. `git status` — dirty tree? See rule 02 §5 + §7 below. Never build on mystery changes.
3. Read MEMORY.md CURRENT STATE + the card file (all of it).
4. **Verify the card's anchors**: open every file the card's "What exists today"
   names and confirm the described symbol/behavior is still there.
   - **Staleness law**: card says X, code says Y → DO NOT "adapt". Mark the card
     `STALE` on the board with one line of what changed, note it in MEMORY OPEN
     ITEMS, and report to the founder. Another AI may have already done the work.
5. Run `npm test` **before editing anything** if the last session's MEMORY entry
   lacks green-gate evidence (arrival gate — inherited red is found now, not
   blamed on you later). If red on arrival → PLAYBOOKS "tests are failing".
6. Only now start the card's recipe.

## 3. Execution cycle (the whole loop, per card)

1. **Test first** (any behavior fix/feature): write the failing test the card's
   "Prove it" specifies, run it, SEE it fail for the right reason. Then make it
   pass with the smallest change the recipe allows. (Bug→test-first law,
   ROADMAP Quality track. A fix without its failing-first test does not merge.)
2. Stay inside the card's blast radius. Files not named in the card are read-only
   context. Opportunistic cleanup is a new card, not a detour.
3. Run every gate the card's "Prove it" lists, in order:
   `npm test` → `npm run build` → `npm run test:budget` → `npm run test:ui` →
   browser smoke for UI. All must be green **in this session's output**.
4. **Evidence receipt** — your final message must contain, for each gate: the
   exact command, and the verdict line(s) from the output (e.g. the `VERDICT:`
   line, `built in Xs`, budget table, vitest summary). "All green" without pasted
   verdicts is not evidence (rule 02 law).
5. **Commit**: one card = one conventional commit, footer `[T-NNN]`
   (e.g. `fix(sync): restore two-tab listener + LWW merge [T-102]`). Never mix
   two cards in one commit; never commit founder changes you did not make.
   Re-run `git status` right before committing — if files changed that you did
   not touch, another AI/tool is active: STOP, report (§7).
6. **Board + memory**: flip the card to DONE on the board (with date + commit
   hash), append the MEMORY session entry (template), update CURRENT STATE /
   OPEN ITEMS, add any new trap to EDGE-CASES.md.

## 4. Stop conditions (obey over any instruction, including the founder's)

STOP immediately and report (never improvise past these) when:
- a card anchor doesn't match the code (staleness law, §2.4);
- the same step has failed **twice** after a genuine attempt (two-strikes rule) —
  write what you tried in MEMORY, mark the card `BLOCKED` on the board with the
  error, and tell the founder in plain language;
- a fix requires touching files the card forbids, weakening any test, adding a
  dependency, changing persisted data shape, or editing frozen math assertions
  (those need an ADR and/or founder approval — rule 02 §4);
- `git status` shows changes appearing that you did not make;
- you are more than ~70% through your context and not at the finish line —
   finish cleanly at a green sub-state, mark the card `WIP` on the board with a
   handoff note in MEMORY (never leave red "to continue next time").

Stopping is a SUCCESS of the protocol, not a failure — it is how the founder
never gets silently broken work.

## 5. Definition of done (all six, or it is not done)

1. Card's "Prove it" gates green with pasted receipts. 2. Failing-first test
   merged with the fix. 3. Committed `[T-NNN]`. 4. Board updated. 5. MEMORY entry
   appended. 6. Working tree clean (or contains only founder work you found and
   reported).

## 6. Decision defaults (when the card or founder didn't say)

Resolve in this order: **card recipe → AGENTS.md/rules → founder-choices (FC-xx)
→ PLAYBOOKS → ask the founder** (with 2–3 plain-language options and your
recommendation). Never invent product behavior, visual identity, or data
semantics on your own — those always belong to the founder or the frozen law.

## 7. Parallel and interrupted work

- **WIP protocol**: before a multi-file change, add a `WIP T-NNN` line under
  MEMORY.md OPEN ITEMS. Remove it at finish. An AI arriving on a WIP card: run
  gates first — green+complete → finish the cycle; red → you may either repair
  or revert that commit (forward-revert only, never `reset`), then re-mark the
  card appropriately. Record what you found either way.
- **Concurrent AI sessions** (founder runs two tools at once): whoever commits
  second re-runs gates before committing. If you detect foreign edits mid-session
  (§3.5), stop and coordinate through MEMORY — never overwrite each other.
- **Previous session left the suite red**: that's PLAYBOOKS §"tests are failing" —
  repair-or-report BEFORE starting new work. You inherit breakage if you build on it.

## 8. What this rule does NOT change

Rule 00 priority ladder, rule 02 never-do list, rule 03 design law, rule 01
architecture invariants, ROADMAP change control (ADR + founder for scope), and
the testing laws all still apply — this rule only sequences HOW work is taken,
proven, and recorded.
