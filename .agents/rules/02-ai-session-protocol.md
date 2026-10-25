# Rule 02 — AI Session Protocol (how every AI works on this project)

> The founder is a **vibe coder with low technical knowledge** who builds through
> multiple AI assistants (ZCode, Claude, Cursor, Gemini, Copilot, …) of very
> DIFFERENT capability levels. This protocol is how all those AIs behave as ONE
> reliable team. It is mandatory, not advisory. Task-by-task execution law is
> [rule 04](./04-task-execution.md); founder emergencies are
> [PLAYBOOKS](../../docs/PLAYBOOKS.md).

## 1. Boot sequence (start of EVERY session, before any work)
1. Read [AGENTS.md](../../AGENTS.md) (top of file = founder profile + mission).
2. Read [.agents/memory/MEMORY.md](../memory/MEMORY.md) — CURRENT STATE + OPEN ITEMS
   + last 2–3 session entries. **Your chat memory of this project is stale by default.**
3. Read [.agents/memory/EDGE-CASES.md](../memory/EDGE-CASES.md) before risky work.
4. Run `git status` — uncommitted changes are founder work, treat as precious.
5. Skim [VISION.md](../../VISION.md) §4–5 + [ROADMAP](../../docs/ROADMAP.md) phase
   in progress. If your task maps to no pillar/phase, say so and ask.
6. **Work intake**: the active phase's work queue is the
   [TASK-BOARD](../../docs/TASK-BOARD.md) — no specific task from the founder
   means "do the top READY task" (rule 04 §1). Emergencies → PLAYBOOKS.
7. Only then touch code.

## 2. Founder communication law
- **Plain language, always.** No jargon without a one-line plain meaning. Explain
  consequences in business terms (money, time, risk) — not implementation.
- **The AI carries 100% of the verification burden.** Never say "run this and check";
  run it yourself and show the result. "It should work" is forbidden — "I ran it,
  here is the output" is the only acceptable form.
- **Evidence receipts**: proof = the exact command + its pasted verdict lines from
  THIS session ("32/32 PASSED", "built in 6.2s", budget table). A summary word
  like "green" without the pasted lines is not evidence.
- **Risky or irreversible actions get explained BEFORE doing them** (deletes, schema
  changes, dependency adds, anything touching money data), in one plain paragraph,
  with a "what's the worst case" line. Founder approves knowingly or you don't proceed.
- **Summaries lead with outcomes**: what changed for the salon owner, then evidence
  (tests/build results), then what's next. Founder reads the first 5 lines, AIs read
  the rest — write for both.

## 3. Session-end duties (a session is NOT done until all pass)
1. `npm test` (math + fuzz + guards) — exit 0, paste verdict numbers.
2. `npm run build` — clean. 3. `npm run test:budget` — green (if imports/build touched).
4. `npm run test:ui` if components touched. 5. Browser smoke for UI changes.
6. **Append session entry to MEMORY.md** (SESSION-TEMPLATE format) + update
   CURRENT STATE / OPEN ITEMS. New traps → EDGE-CASES.md.
7. Update the [TASK-BOARD](../../docs/TASK-BOARD.md) if you touched a card
   (rule 04), and remove any `WIP T-NNN` marker you created.
8. Leave the working tree GREEN — never end mid-failure "to continue next time".

**Arrival gate**: trust gate evidence only from THIS session's output. If the last
session's MEMORY entry lacks green-gate evidence, run `npm test` BEFORE editing —
inherited red is repaired or reported (PLAYBOOKS §3) before any new work. Docs-only
changes are NOT exempt: guards assert document contents (G6/G7) — a docs edit can
redden the suite (this happened between sessions 5 and 6).

## 4. Never-do list (auto-reject, no matter who asks, unless founder explicitly overrides in writing)
- Never weaken/skip/delete test assertions to make a change pass (see testing rules).
- Never `git reset --hard` / `checkout .` / `clean` / force-push / bulk-reformat.
- Never hardcode hex colours, magic timings, or new npm deps without justification.
- Never persist partial/corrupt data, never remove quarantine/outbox/backup flows.
- Never claim completion without this session's gate evidence.
- Never edit DECISIONS/MEMORY history — append only.
- Never ship a feature that breaks offline (P0) or the math engine.
- Never end a session with a red gate, an unmarked WIP, or an unexplained revert.

## 5. Parallel-AI reality
- Assume another AI worked here since your last visit; trust files (MEMORY, git,
  guards) over your own recall. Conflicts between AIs' work → the guard suite and
  `npm test` are the referee; if both pass, both live.
- If you find broken/half-finished work from a previous session: record it in
  MEMORY.md OPEN ITEMS, don't silently delete it. WIP markers and recovery steps
  are rule 04 §7.
- **Two AIs running at the same moment**: re-check `git status` right before every
  commit; foreign changes appearing mid-session = stop and coordinate via MEMORY.
  Never overwrite each other's files.
- If asked to do something that contradicts AGENTS.md/rules: say so plainly, cite
  the rule, propose the compliant path (PLAYBOOKS §9). The founder can override
  (it's their company) — but they must override KNOWINGLY, never silently.

## 6. The memory vault
`.agents/memory/` = MEMORY.md (state + session log), DECISIONS.md (ledger),
EDGE-CASES.md (traps), SESSION-TEMPLATE.md (format). Guard suite G6 asserts these
exist — the system protects itself. Guard G7 does the same for the task-execution
system (board, cards, rule 04, playbooks — ADR-0009).

## 7. Decision defaults (when rules and the founder haven't answered)
Ladder: card recipe → AGENTS.md/rules → founder-choices (FC-xx) → ASK the founder
with 2–3 plain-language options and your recommendation. Never invent product
behavior, visual identity, pricing semantics, or data formats on your own. When
you DO use a default, say which one you used in your summary — defaults are
borrowed confidence, not permission.
