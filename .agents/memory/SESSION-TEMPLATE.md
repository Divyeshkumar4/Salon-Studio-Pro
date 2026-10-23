# SESSION TEMPLATE — mandatory format for MEMORY.md entries

Every AI session MUST end by appending an entry to the TOP of the Session Log in
[MEMORY.md](MEMORY.md) using exactly this format, then updating CURRENT STATE and
OPEN ITEMS if they changed. A session that doesn't write memory didn't happen.

```markdown
### YYYY-MM-DD · Session N · <short title>
- **Tool**: <ZCode/Claude/Cursor/Gemini/Copilot/other> · **Human**: Founder (or delegate)
- **Request**: <1–2 lines, the founder's actual words/ intent>
- **Changed**: <files/areas touched, grouped, with the WHY where it's not obvious>
- **Tests**: <gate results RUN THIS SESSION: npm test / build / budget / test:ui —
  actual numbers, or "not applicable: docs only">
- **Next**: <what the next AI should pick up (link OPEN ITEM numbers)>
- **Traps found**: <new edge cases discovered → also add to EDGE-CASES.md>
```

Rules:
1. Append at top of the Session Log list; never reorder or edit old entries.
2. Update CURRENT STATE + OPEN ITEMS in the same edit (that's the point of memory).
3. If a new trap was discovered, ALSO append it to [EDGE-CASES.md](EDGE-CASES.md).
4. Decisions of consequence → [DECISIONS.md](DECISIONS.md); architecture bets → ADR.
5. Plain language — the founder reads these too.

