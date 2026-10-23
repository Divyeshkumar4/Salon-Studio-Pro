# Rule 02 — AI Session Protocol (how every AI works on this project)

> The founder is a **vibe coder with low technical knowledge** who builds through
> multiple AI assistants (ZCode, Claude, Cursor, Gemini, Copilot, …). This protocol
> is how all those AIs behave as ONE reliable team. It is mandatory, not advisory.

## 1. Boot sequence (start of EVERY session, before any work)
1. Read [AGENTS.md](../../AGENTS.md) (top of file = founder profile + mission).
2. Read [.agents/memory/MEMORY.md](../memory/MEMORY.md) — CURRENT STATE + OPEN ITEMS
   + last 2–3 session entries. **Your chat memory of this project is stale by default.**
3. Read [.agents/memory/EDGE-CASES.md](../memory/EDGE-CASES.md) before risky work.
4. Run `git status` — uncommitted changes are founder work, treat as precious.
5. Skim [VISION.md](../../VISION.md) §4–5 + [ROADMAP](../../docs/ROADMAP.md) phase
   in progress. If your task maps to no pillar/phase, say so and ask.
6. Only then touch code.

## 2. Founder communication law
- **Plain language, always.** No jargon without a one-line plain meaning. Explain
  consequences in business terms (money, time, risk) — not implementation.
- **The AI carries 100% of the verification burden.** Never say "run this and check";
  run it yourself and show the result. "It should work" is forbidden — "I ran it,
  here is the output" is the only acceptable form.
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
7. Leave the working tree GREEN — never end mid-failure "to continue next time".

## 4. Never-do list (auto-reject, no matter who asks, unless founder explicitly overrides in writing)
- Never weaken/skip/delete test assertions to make a change pass (see testing rules).
- Never `git reset --hard` / `checkout .` / `clean` / force-push / bulk-reformat.
- Never hardcode hex colours, magic timings, or new npm deps without justification.
- Never persist partial/corrupt data, never remove quarantine/outbox/backup flows.
- Never claim completion without this session's gate evidence.
- Never edit DECISIONS/MEMORY history — append only.
- Never ship a feature that breaks offline (P0) or the math engine.

## 5. Parallel-AI reality
- Assume another AI worked here since your last visit; trust files (MEMORY, git,
  guards) over your own recall. Conflicts between AIs' work → the guard suite and
  `npm test` are the referee; if both pass, both live.
- If you find broken/half-finished work from a previous session: record it in
  MEMORY.md OPEN ITEMS, don't silently delete it.

## 6. The memory vault
`.agents/memory/` = MEMORY.md (state + session log), DECISIONS.md (ledger),
EDGE-CASES.md (traps), SESSION-TEMPLATE.md (format). Guard suite G6 asserts these
exist — the system protects itself.
