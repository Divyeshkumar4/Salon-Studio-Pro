# Emergency Playbooks — for the Founder (plain language, no jargon)

> When something goes wrong, open this file, find the situation below, and paste
> the grey sentence into ANY AI tool (ZCode, Claude, Gemini, Cursor, Copilot).
> Each playbook tells you what the AI must do and what proof to demand.
> **Golden rule: an AI never ends a session with failing checks — if it can't
> fix something, it must say so clearly, not hide it.**

---

## 1. "My data is gone / old data came back" 🚨

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 1. My salon data looks lost or old
> data reappeared. Do not change anything yet — first find where my data is and
> show me what you found, in plain language.

**The AI must**: check, in order — (1) the automatic safety copy
(`salonprice_pro_last_good`), (2) the cloud copy (if signed in), (3) any backup
files, (4) whether an old import or a second device overwrote things. It must
SHOW you what each copy contains (dates, number of bills) BEFORE changing
anything, and always keep a copy of the current state before restoring.

**You'll know it worked**: the AI shows you the copies with their dates, you pick
one in plain words ("use the one from Tuesday"), and after restoring, the bills
you expected are visible. A good AI never says "your data is just gone" without
showing you the four checks above.

## 2. "The app won't open / white screen / crashes" 🚨

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 2. The app won't load. First
> download a backup of my data if possible, then find the cause and fix it.
> Run all the checks (npm test) before saying it's fixed.

**The AI must**: first protect data (the app has a crash screen with a Backup
button — guide you to it if needed), then find the cause, fix it, and prove with
the full test suite (`npm test`) green and a working screen. Never "reinstall"
or "clear browser data" — that DESTROYS your data.

**You'll know it worked**: the app opens and your salon's numbers are there.
**Warning**: if any AI suggests clearing browser data or deleting the site data —
refuse until you have exported a backup file.

## 3. "An AI says tests/checks are failing"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 3. The checks are failing. Find out
> if this was broken before you started (run the checks before changing
> anything), then either fix it properly or tell me plainly what's broken. Never
> make a check pass by weakening it.

**The AI must**: run the checks BEFORE changing anything (to know if the breakage
was inherited), fix the real cause, and paste the final green verdict lines.
Making a test pass by deleting/weakening the test is the single most forbidden
act in this project (rule 02).

**You'll know it worked**: you see pasted lines like `ALL TESTS PASSED` /
`ALL GUARD SUITES PASSED` from THIS session — not promises.

## 4. "I imported the wrong file / my menu changed by itself"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 4. I imported the wrong file (or my
> menu suddenly changed). Find the automatic snapshot taken before the import and
> restore it, keeping a copy of the current state first.

**The AI must**: use the pre-import snapshot (card T-106 adds this; before that,
use `salonprice_pro_last_good` or a manual backup), restore, and verify counts
(services, bills) with you. Note: before T-105 is fixed, an emptied menu can also
" resurrect" demo services on reload — that's the known bug, not your mistake.

**You'll know it worked**: your real menu/bills are back and the counts match.

## 5. "I had two tabs open and my changes disappeared"

This is known bug T-102 (top of the fix list). Until it's fixed: **use one tab**.

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 5. Two tabs overwrote each other.
> Find the newer copy of my data (check the safety copy and cloud copy with
> dates) and help me recover the newest version without losing anything else.

## 6. "Red banner: storage is full"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 6. Storage is full. First export a
> full backup, then free space safely (archiving old bills), showing me what
> will be archived before deleting anything.

**The AI must**: backup FIRST, then use the one-click free-space flow (card T-306)
or guide archiving. The banner and its recovery flow must never be removed
(EDGE-CASES law).

## 7. "Login / cloud sync stopped working"

Could be the free cloud tier pausing (it sleeps if unused; an automatic
"keepalive" exists and must stay).

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 7. Cloud login/sync isn't working.
> Check whether it's the cloud service sleeping or a real bug. My data must keep
> working locally either way — confirm that first.

**The AI must**: confirm the app still works offline (it always should), check
the keepalive workflow exists (`.github/workflows/supabase-keepalive.yml`),
and never put secret keys in code or chat.

## 8. "An AI left work half-done (says WIP / the app is odd after a session)"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 8. A previous session may have left
> unfinished work. Check the task board for WIP/BLOCKED cards and MEMORY.md, run
> the checks, and either finish the work properly or undo it safely — then
> explain to me in plain words what you did.

**The AI must**: follow rule 04 §7 (WIP protocol): gates green → finish; gates
red → repair or forward-revert, never `reset --hard`, and record everything in
MEMORY.md.

## 9. "Two AI tools gave me different advice"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 9. Another AI said [X], you say [Y].
> Resolve it against the written rules (AGENTS.md, .agents/rules/, founder
> choices, ADRs) and show me which written rule wins. If the rules don't cover
> it, give me the options in plain language with your recommendation.

**The rule**: files beat chat memory. AGENTS.md > rules > founder-choices > ADRs
> individual AI opinions. An AI contradicting written law must say so openly,
  cite the rule, and let you decide knowingly (you can always override — it's
  your company — but overrides get written down).

## 10. "I want to try something risky / a big change safely"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 10. I want to try: [idea]. Before
> touching my real project, tell me the risk in plain words, what's the worst
> case, and do it in a way I can undo (small step, commit, or demo in preview).

**The AI must**: explain risk first (rule 02 §2), work in small reversible
commits, and for experiments use `npm run dev`/`npm run preview` to demo before
anything ships. Schema/data-format changes ALWAYS need your explicit approval.

## 11. "Undo something that already shipped"

**Paste this:**
> Read docs/PLAYBOOKS.md and follow playbook 11. Undo the change from commit
> [hash or description] safely — keep my data intact, run all checks, and
> confirm nothing else broke.

**The AI must**: use a forward-revert (`git revert`), never history rewriting,
re-run all gates, and confirm your data files are untouched (code changes never
touch your saved salon data in the browser).

---

*Playbooks are law-adjacent: an AI following them is compliant with rule 02 + 04.
New failure mode discovered twice? Ask an AI to add a playbook here (and a trap
in EDGE-CASES.md).*
