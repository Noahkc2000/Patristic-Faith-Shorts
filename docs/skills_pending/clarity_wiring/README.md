# Clarity wiring that waits for the owner's yes (2026-12-28)

Five small edits finish stage A5 of the clarity upgrade. Each touches a file that is changed only on the owner's own
word (a hook, a slash command, `CLAUDE.md`), or was blocked by auto mode (the pointer in the old clarity page). Nothing
here is in force until the edit is made. Everything else of stage A5 is done and live: the checklist steps A5C, B2C and
E4C, the script gate's clarity line, the clarity row in `tools/qa_all.py --comp`, `docs/RULES_CURRENT.md` ("Added
2026-12-28: clarity is scored"), `docs/VIDEO_PIPELINE.md`, `docs/clarity_log.md`.

## 1. `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md`: a marked pointer under the title (the eight questions stay)

> **NEWER RULE, 2026-12-28: clarity is now SCORED.** This page stays as the writer's own first read: its eight questions
> are unchanged and still asked. But a read by the writer is no longer proof. The proof is the score out of 100 with three
> strangers, run on the script, the plan and the draft: skill `clarity-master` (`.claude/skills/clarity-master/SKILL.md`),
> tool `python tools/qa_clarity.py`. Where this page and that skill differ, that skill wins
> (`docs/RULES_CURRENT.md`, "Added 2026-12-28: clarity is scored").

## 2. `.claude/commands/clarity.md`: a new command, `/clarity <video or script>`

The file to create is `clarity.md` in this folder, word for word.

## 3. `.claude/commands/engage.md`: one added step

After the step that asks for `CLARITY_PASS.md` and the cold reader (about line 90 to 104), add:

   **Clarity is scored (2026-12-28).** Load skill `clarity-master`. `python tools/qa_clarity.py template <video>`, fill
   `docs/<video>/clarity.json` BEFORE any reader sees the script, then `python tools/qa_clarity.py script <video>`, fix the
   map, `python tools/qa_clarity.py pack script <video>`, three fresh readers, and the score again with `--log`. 85 or
   more and no hard gate before the owner records. Its three listening strangers are the cold read. Show the owner the
   line `--say` prints.

## 4. `.claude/hooks/skill_router.py`, then `python tools/qa_router.py`

- In the Christian channel's `idea` text and `qa` text add: `skill clarity-master (clarity is SCORED: python tools/qa_clarity.py script|plan|draft <video>, 85 or more, three strangers)`.
- A new word group that adds the skill on any channel when the message holds: clear, clarity, unclear, confusing,
  confused, understand, make sense, explain, explanation, depict, comparison, analogy, metaphor, "i don't get",
  "i dont get", "what is this", "who is that", lost, follow.
- In `tools/qa_router.py` two test rows: `('is the faith video clear enough to understand', 'christian', ..., ['clarity-master', 'qa_clarity'])`
  and `('write the script for the next video', 'christian', ['idea'], [], ['clarity-master'])`.

## 5. `CLAUDE.md`, section E: ONE bullet

- **Clarity is scored.** A stranger understands the video the first time, and a number proves it: on the script before
  the voice, on the plan before scene code, on the draft before delivery. 85 or more, no hard gate, three strangers; the
  delivery says `CLARITY: 91/100. Weakest point: ...`. A clarity fix never flattens the video. Skill clarity-master;
  `python tools/qa_clarity.py script|plan|draft <video>`.
