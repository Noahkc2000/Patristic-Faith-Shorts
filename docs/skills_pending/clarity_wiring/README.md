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

## 6. `.claude/skills/clarity-master/references/CLARITY_SCORE.md`: what the calibration added (blocked 2026-12-28)

In section 3, "The hard gates", add one row at the end of the table:

    | EVERY stranger was lost at the same line (added after the calibration, 2026-12-28) | one line is a wall; the sum can hide it |

and under the table:

    Added after the calibration and the first real video (2026-12-28):
    - A plan label that starts `tag:`, `source:`, `verse:` or `ref:` is a name tag or a citation. It is not counted as
      "the text says other words than the voice".
    - A hedge word in the answer ("maybe", "some say") lowers the answer criterion only when the script's own source is sure.
    - A second trio of strangers is named `twelve2`, `never2`, `church2`. Use one when a result is within 3 points of 85.
    - Results are kept in `docs/<video>/clarity/result_<stage>.json`. `--log` adds a row to `docs/clarity_log.md`.
    - **A gap of 3 points or fewer means nothing.** The same version scored twice moved by up to 3 (`03_CALIBRATION.md`).
    - Before a new round, move the old answer sheets to `docs/<video>/clarity/before/`: a stranger's file is overwritten.

Until this is in the skill, the same facts are in the tool's own help (`python tools/qa_clarity.py --help`) and in
`docs/research/CLARITY_2027/03_CALIBRATION.md`.

## 7. `.claude/skills/apostolic-shorts/LESSONS.md`: the lessons of the faith video's clarity round (blocked 2026-12-28)

Add at the end of the file:

    ## The faith video's clarity round (2026-12-28): what strangers taught, for every argument video

    - Score the SCRIPT with three strangers before the voice is recorded (`python tools/qa_clarity.py pack script <video>`).
      The faith script scored 82 after the recording. Every wall that stayed in the finished video was in those words, and
      labels moved the finished video only from 73 to the high seventies. Words are fixed in the script, not on the screen.
    - A person who is on one side and then is quoted for the other side ("Even Luther wrote this") needs the turn SAID in
      the line: "Even Luther, who added the word, wrote this". All three strangers stopped there, three times.
    - A church word the argument stands on ("justified", "works", "salvation") is said in plain words the first time it is
      heard. A small gloss on screen does not carry it for a child.
    - "His very next line", "the last day", "he said so himself": say WHICH letter, WHAT day, said WHAT. A pointing word
      with nothing named beside it lost a stranger every time.
    - A new name (a preacher of the year 390) gets five words on who he is and why he counts, in the voice.
    - When the voice says a man said something, show HIS face and his words. A source box on a full page was read by nobody.
    - Two things to read at once is the limit. Whose line it is and where it stands go together as ONE two-line label.
    - A label that comes in a few frames after a cut reads as a jump to the motion check. Bring it in on the cut.
    - Before a new round of strangers, move the old answer sheets away (`docs/<video>/clarity/<version>/`).
