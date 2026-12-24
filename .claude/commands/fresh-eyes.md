---
description: Show a draft to five independent reviewers who have seen nothing else, merge what they find, and close every finding
argument-hint: <draft.mp4> <video name> [Composition for the probe]
---

Load `.claude/skills/fresh-eyes/SKILL.md` and follow it. Explain results in plain, simple sentences (the owner is a beginner).

1. BUILD the pack: `python tools/review_pack.py build <draft.mp4> --name <video> --tag <vN> --probe out/qa/<Comp>_probe.json`
   (the probe gives enlarged crops of every hand and face; make it first with
   `GL=angle node tools/probe_scene.mjs <Comp> --every 3` if it is older than the draft).
2. Look at two of the pack's pictures yourself, so you know a reviewer can read them.
3. START the five reviewers IN ONE MESSAGE, each a fresh subagent on Opus at high effort, each told only this:
   "Read the brief `out/review/<video>_<vN>/briefs/<lens>.md` and do exactly what it says. Read ONLY files inside
   `out/review/<video>_<vN>/`. Write your findings file where the brief says, then reply in five lines at most."
   Lenses: `stranger`, `bodies`, `world`, `phone`, `owner`. Never give a reviewer your notes, the plan, or what was fixed.
4. MERGE: `python tools/review_pack.py merge <video> --tag <vN>` writes `docs/<video>/fresh_eyes_<vN>.md`.
5. For every group, most-shared first: OPEN THE NAMED PICTURE AT FULL SIZE, then write the verdict line:
   `FIXED <what was done>` | `RIGHT <why it is right for the story>` | `NOT A FAULT <why the reviewer was wrong>` |
   `LATER <why, and where it is noted>`. A finding is never closed without looking.
6. Fix, re-render only the changed frames, look at the fixed frames.
7. GATE: `python tools/review_pack.py check <video> --tag <vN>` must print PASS before delivery.
8. In the delivery message, under "Caught and fixed", say which faults the fresh eyes found, in plain words.
