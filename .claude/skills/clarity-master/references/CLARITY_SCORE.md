# The clarity score: how every point is earned

The tool is `tools/qa_clarity.py`. Run `python tools/qa_clarity.py --help` for the commands; this page says what the
number MEANS. Whether the number can be trusted is in `docs/research/CLARITY_2027/03_CALIBRATION.md`.

## What to do (ten lines)

1. `template <video>` writes the two files to fill in. Fill them BEFORE any stranger reads.
2. `script`, `plan`, `draft`: the same score on what exists so far. Each prints the points, the gates, the map, the guard.
3. `pack <stage> <video>` writes one prompt a stranger. Give each to a fresh subagent. Then run the score again.
4. Read the MAP first, the number second. The map says where and what, and names the smallest fix.
5. A hard gate fails the video at any score.
6. 85 or more with no gate passes. 92 or more is CLEAR TO ANYONE.
7. With no strangers the result is PROVISIONAL. It is never reported as a pass.
8. A criterion that cannot be seen yet (no recorded voice, no comparison used) is left out of the 100, and the report says so.
9. `--say` prints the line for the delivery. `--json` gives the numbers to other tools.
10. Log every scored video in `docs/clarity_log.md`: stage, score, weakest point, and later the stayed-to-watch number.

## 1. The two files you fill in

**`docs/<video>/clarity.json`, the meaning sheet.** What the video MEANS. The tool cannot guess it.

| Field | What goes in it |
|---|---|
| `message`, `message_ideas` | the one message, 15 words at most; then its ideas as groups of words (any word of a group counts) |
| `question`, `answer_ideas` | the question on screen; the ideas the LAST line must hold |
| `steps` | every thing that happens and needs a reason: `event`, `event_ideas` (words of the sentence where it happens), `why_ideas` (words of the REASON), `ask` (the question a stranger gets; it must not give the reason away). `"why": "open"` marks the one open question |
| `names` | each name with the words that say who or what it is; `[]` for a name everyone knows |
| `known` | names and capital words a twelve-year-old outside the Church knows |
| `terms` | each hard word you keep, with the plain words that explain it |
| `needs` | the people, places and things the argument cannot do without |
| `comparisons` | one card each (`COMPARISONS.md`); `[]` if none |
| `five_questions` | five questions with the ideas of their right answers: who, what happened, why, what the comparison showed, the answer |
| `signature_lines`, `hard_lines` | three to five lines that must survive every edit; the hardest one or two sentences |
| `kind`, `length` | story or argument; the seconds its kind allows |

**`docs/<video>/clarity_plan.json`, the plan.** One row a beat.

| Field | What goes in it |
|---|---|
| `id`, `t0`, `t1`, `line`, `picture`, `labels` | written by the template from the three-line script |
| `says` | the 1 to 3 things the line names, each a list of alternatives: `[["door"], ["hungry", "beggar"]]` |
| `shows` | plain nouns of what is in the picture |
| `new` | what is new in this shot (one) |
| `people` | who is on screen |
| `place`, `when`, `device` | where and when; and what carries the viewer if either changed |
| `hold` | true when the camera is held |
| `seen`, `against`, `reads_alone` | only when you know of a fault: `"hidden"`, the clash, what the screen reads with no sound |

Keep the plan true to the DRAFT once there is one: a plan that still describes the old picture scores the old picture.

## 2. The eleven criteria

Counted points come from the files. Stranger points come from the answer sheets. The sum is 100.

| # | Criterion | Counted | Strangers | What earns it |
|---|---|---|---|---|
| 1 | One message | 5 | 5 | the message is 15 words or fewer (2); one sentence, or two neighbours, holds all its ideas (3). Each stranger's own sentence holds them (5) |
| 2 | Question and answer | 4 | 4 | the last line holds the answer (2); no new question in the last 12 s (1); a question of 7 words or fewer on screen (1). Each stranger gives the answer WITH an anchor (4) |
| 3 | The chain | 6 | 6 | every step has its reason within two sentences before or after (4); joining words, 2 or more in 100 (2). Strangers quote the why of each step (4); no line where two were lost (2) |
| 4 | Plain, exact words | 10 | 0 | 10 minus the word flags: a name with no tag, an unexplained hard word, a bare pointer, two negatives in one clause, a sentence over 16 words or with 3 clauses, a bare number (0.5 to 1 each) |
| 5 | Load and pace | 8 | 0 | no 10 s with more than 3 new names or hard words (3); never two in one sentence (2); each hard line no faster than the rest (2) and followed by 0.25 s of quiet (1). The last 3 need a recorded voice |
| 6 | Comparisons and examples | 7 | 5 | the card is complete (3); the link sentence is spoken (3); one worked-out comparison at most (1). Strangers say what was compared and what it showed (5). Not scored when the script uses none |
| 7 | The picture shows the meaning | 7 | 5 | every thing a line names is in its picture (4, minus 1 a miss, 2 for a clash, 1 for a hidden thing); one new thing a shot (2); the hard lines are held (1). Strangers' verdicts picture by picture (5) |
| 8 | Who, where, when | 4 | 2 | every person is named within 2 s of first sight (2); every jump has a device (2); two years on screen within 3 s cost 1. Strangers say who is who (2) |
| 9 | Words on screen help the voice | 6 | 0 | the caption and two texts at most (2); each text stays long enough (2); the texts use the voice's words (2); a screen that reads wrong alone costs 1 |
| 10 | Mute, and sound only | 0 | 8 | mute strangers get the message, the answer and the whys (4); listening strangers do (3); both at least half (1) |
| 11 | The whole video, once | 0 | 8 | the five questions answered right with an anchor (7); a line the stranger would repeat to a friend (1) |

`script` scores 1 to 6 and 11. `plan` adds 7 to 9. `draft` scores all eleven. The total is always "of what this
stage can see", scaled to 100.

## 3. The hard gates

| Gate | Why it is a gate |
|---|---|
| No stranger can say the message | the video did not arrive |
| No stranger can say the answer to the question | the promise of frame 0 was not kept |
| An event with no WHY | the commonest thing strangers ask; always findable in the script |
| A comparison that can teach something untrue, with its limit unsaid; or safe only while the limit is remembered | truth stands above clarity |
| A person, place or thing the argument needs is never shown or named | the chain has a hole |
| The picture shows the OPPOSITE of its line (two strangers, or on the last lines) | the point comes out backwards |
| A row of the quality guard failed | clarity may not cost the video |
| EVERY stranger was lost at the same line (added after the calibration, 2026-12-28) | one line is a wall; the sum can hide it |

Added after the calibration and the first real video (2026-12-28):
- A plan label that starts `tag:`, `source:`, `verse:` or `ref:` is a name tag or a citation. It is not counted as
  "the text says other words than the voice".
- A hedge word in the answer ("maybe", "some say") lowers the answer criterion only when the script's own source is sure.
- A second trio of strangers is named `twelve2`, `never2`, `church2`. Use one when a result is within 3 points of 85.
- Results are kept in `docs/<video>/clarity/result_<stage>.json`. `--log` adds a row to `docs/clarity_log.md`.
- **A gap of 3 points or fewer means nothing.** The same version scored twice moved by up to 3 (`03_CALIBRATION.md`).
- Before a new round, move the old answer sheets to `docs/<video>/clarity/<version>/`: a stranger's file is overwritten.

## 4. The strangers' answer sheet

One JSON file a stranger and pack: `docs/<video>/clarity/answers_<stage>_<life>_<pack>.json`. The prompt holds its
shape. What the tool does with it:
- An answer counts when it holds the ideas of the right answer AND its anchor is real: seven of ten of the anchor's
  words stand in one or two neighbouring sentences of the script, or it is the id of a real picture.
- "No reason given" and "I could not tell" are honest answers. They score nothing and they show the gap.
- Lost lines, left-over questions and unknown words go into the map at their beat, with the stranger's own words.
- A picture verdict of "opposite" or "something else" goes into the map at its row.

## 5. Reading the result

- The MAP shows only beats with something to fix. Each flag carries its kind (1 to 16) and the smallest fix.
- "Weakest point" is the criterion with the lowest share of its points. Say it in the delivery.
- A score that rose after a fix proves nothing by itself: check the guard, then send NEW strangers.
- Two runs with different strangers may differ by a few points. The calibration page gives the measured spread.

## 6. Self-test

`python tools/qa_clarity.py --self-test` holds a clear script and plan, plants twenty faults one at a time, and needs
each to lower the score and print its own flag or gate. It also checks that answers with no true anchor are not
believed, that a lost signature line fails the guard, and that no strangers means no pass.

## 7. Honest limits

- The counted part trusts the plan. Write the plan from what is really drawn.
- Idea matching is by word stems. Read a stranger's own words before you trust a zero.
- The weights come from the owner's brief of 2026-12-28. The audit suggests the picture criterion deserves more.
  A weight changes only when the before-and-after pairs come out better with it (`--weights` tries a set).
- The score measures understanding by model readers. It has not been shown to predict viewers staying.
