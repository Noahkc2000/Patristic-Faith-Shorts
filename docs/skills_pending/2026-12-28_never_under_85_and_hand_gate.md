# Waiting for the owner's word: three skill texts (2026-12-28)

**DONE 2026-12-29.** The owner sent the sentence below and all three texts are in their files. Kept as the record.

The app blocked these edits under `.claude/`. The rules already work without them: they are in `docs/RULES_CURRENT.md`
("never under 85, and the hand gate"), in the checklist (A5C, E4C, E2H) and in `docs/rules/CORRECTIONS_LOG.md`.
The sentence that unlocks them: "Yes. Edit .claude/skills/clarity-master/SKILL.md, .claude/skills/real-hands/SKILL.md
and .claude/skills/apostolic-shorts/LESSONS.md with the texts waiting in docs/skills_pending/."

## 1. `.claude/skills/clarity-master/SKILL.md`: under line 6 of "WHAT TO DO" ("6. Pass = 85 or more and no hard gate...")

   **Never settle under 85 (the owner, 2026-12-28).** No video is delivered and no script is given to him to record
   under 85. Aim for about 90. Give him the script only at 88 or more with no wall (three strangers swing about 3
   points). Under the mark: rewrite, then NEW strangers, as many rounds as it takes (faith: 85, 91, 94, 90). A draft
   under 85 means new words (he re-records those lines) or new pictures. The bar is never lowered.

## 2. `.claude/skills/real-hands/SKILL.md`: right under the heading "## 5. The check on every draft ..."

**THE HAND GATE (the owner, 2026-12-28: "i dont want to see any hand drawn wrong ever"). Checklist E2H. No draft and no
final goes to him without it.**
- `python tools/hand_gate.py build <mp4> --probe out/qa/<Comp>_probe.json --name <video> --tag vN` cuts out EVERY hand
  of 40 px or more at every change of pose, enlarged, six to a sheet (`out/hands/<video>_vN/`).
- Start TWO fresh reviewers (Opus, high), one line each: read `brief_a.md` / `brief_b.md` in that folder. They are told
  nothing about the video.
- Open every sheet yourself. Seven questions a hand: five digits you can count; the thumb on the right side for THAT
  hand; the side that shows (palm or back) fits the arm; the wrist joins with no step or line; a held thing is really
  gripped and nothing shows through it; a hanging hand is curled, thumb toward the body; a pointing finger is plainly
  the index.
- `python tools/hand_gate.py mark <video> h001-h040 OK --tag vN`, and `FIXED --note "..."` for the ones you mended.
- After ANY re-render: build again (the gate fails as STALE otherwise). `python tools/hand_gate.py check <video> --tag vN`
  must print PASS. A hand drawn by hand (an insert, a POV hand) is not in the probe: `add` it.
- Never write "the hands are fine" without the PASS line.

## 3. `.claude/skills/apostolic-shorts/LESSONS.md`: a new last section

## The faith re-write (2026-12-28): the script is scored until it passes, before the voice

- The first faith script was recorded unscored. The finished video stopped at clarity 79 and no label could lift it.
  The second script was heard by four trios of strangers before any recording: 85 (a wall), 91 (a wall), 94, 90.
- The wall both times was the TURN of a person: "Even Luther wrote this" and then "Luther never took the word back".
  A stranger who has filed a man as "the one who got it wrong" is lost when he seems to change sides. Say plainly what
  he did NOT mean: "Even he never meant a faith that does nothing."
- A line that is only set-up is where a stranger swipes ("...the famous preacher John Chrysostom spoke to his
  church."). Put the claim in the same line as the name.
- Gloss a church word in the voice the first time it is heard, in six words ("Justified means right with God").
- A question strangers still ask at the end ("so was Luther wrong to add the word?") is the pinned comment's question.
- Length follows clarity: the script grew from 88 s to about two minutes. Nothing was added that does not serve the
  payoff; the owner was told the length and the reason.
- A truth edge found while fixing clarity: "Luther agreed" would have broken the ledger's MUST NOT list. A clarity
  fix is checked against the ledger like any other line.
