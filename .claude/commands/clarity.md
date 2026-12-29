---
description: Score how clearly a script, a plan or a draft is understood the first time (out of 100), and explain the result in plain words
argument-hint: <video name, or a script file> [script | plan | draft]
---

Load `.claude/skills/clarity-master/SKILL.md` and follow it. Explain every result in plain, short sentences (the owner is
a beginner). Never tell him "it is clear" without the strangers.

1. WHICH STAGE. If he named one, use it. Else: a draft mp4 exists for this video -> `draft`; a filled
   `docs/<video>/clarity_plan.json` exists -> `plan`; otherwise `script`. A script FILE instead of a video name: use
   `--script <file> --name <video>`.
2. THE MEANING SHEET. No `docs/<video>/clarity.json` yet: `python tools/qa_clarity.py template <video>` and fill it
   (the message, every step with its WHY, names, hard words, comparisons, five questions with their right answers, the
   lines to keep) BEFORE any reader sees anything. For `plan` and `draft` also fill `docs/<video>/clarity_plan.json`
   from what is really drawn.
3. THE COUNTED SCORE: `python tools/qa_clarity.py <stage> <video>`. Read the map.
4. THE STRANGERS: `python tools/qa_clarity.py pack <stage> <video> [--mp4 <draft.mp4>]`. Start one FRESH subagent for
   each prompt it wrote (the smallest model that can do it, at most three at once), each told only: "Read the file
   <prompt path> and do exactly what it says." Never tell a reader what the video is about or what you fixed.
5. THE SCORE AGAIN, with `--log --say`.
6. TELL THE OWNER, in this order: the number and the verdict in one line; what the three strangers said the video was
   about, in their words; the two or three places where they were lost, with the time; any hard gate; then for each
   place the smallest fix from the repair ladder. A fix that changes spoken words is listed with the exact new line,
   for him to decide. Then the quality guard in one line.
7. If he asked to FIX: make the picture, label, order and camera fixes; re-run the score with NEW strangers; show both
   numbers.
