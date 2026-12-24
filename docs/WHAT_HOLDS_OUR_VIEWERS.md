# What holds our viewers

Made by `python tools/retention_sheet.py --page` from every `docs/<video>/stats.json`. Do not edit by hand: add a video's numbers with `tools/yt_stats.py`, run its sheet, then run this again.

## 1. Every measured video

| Uploaded | Video | Stayed to watch | Average viewed | Kept from 7 s to the end | Verdict | Sheet |
|---|---|---|---|---|---|---|
| 2026-12-05 | Canon | 64.0 % |  |  | no curve yet | numbers only |
| 2026-12-06 | Prayer | 63.3 % |  |  | no curve yet | numbers only |
| 2026-12-08 | War | 64.5 % |  |  | no curve yet | numbers only |
| 2026-12-10 | Joseph (the man who never speaks) | 70.3 % | 87.5 % | 62 % | WORKING opening | [sheet](joseph/retention_sheet.md) |
| 2026-12-12 | Forgive (couldn't God just forgive us?) | 59.1 % | 77.0 % | 54 % | HOOK (frame 0) is the constraint | [sheet](forgive/retention_sheet.md) |
| 2026-12-18 | Goliath's Armor Missed One Spot | 60.0 % | 105.0 % |  | no curve yet | numbers only |

6 videos have numbers; 2 have a curve. A rule needs three videos that agree.

## 1b. The opening of each video, beside its number

World motion = the share of the frame anything in the WORLD moved through, camera and words taken out (`tools/qa_event.py`). It is a record, not a rule.

| Video | Stayed to watch | Device | On screen at frame 0 | Gap word heard at | World motion by 1 s | by 2 s |
|---|---|---|---|---|---|---|
| Joseph (the man who never speaks) | 70.3 % | eyes-snap | a close face; in today's code the headline THE MAN WHO RAISED JESUS NEVER SPEAKS. | "never" 1.8 s | 1.6 % | 12.0 % |
| War | 64.5 % |  | Peter with the sword among soldiers at night; word captions only | none in line 1 ("stopped" 3.7 s) | 1.6 % | 3.5 % |
| Canon | 64.0 % |  | Constantine at a table of scrolls; CONSTANTINE CHOSE THE BIBLE? | "didn't" 3.9 s (a question is on screen from frame 0) | 0.2 % | 12.7 % |
| Prayer | 63.3 % |  | Jesus kneeling at a rock under the moon; word captions only | "no" 0.9 s | 8.1 % | 35.8 % |
| Goliath's Armor Missed One Spot | 60.0 % | label-on-a-pose | Goliath standing; GOLIATH: 125 LB OF BRONZE | "missed" 6.1 s | 0.8 % | 8.6 % |
| Forgive (couldn't God just forgive us?) | 59.1 % | light-change | Jesus on the cross; COULDN'T GOD JUST FORGIVE US? | "couldn't" 0.1 s (a yes or no question, on screen and spoken) | 13.0 % | 52.0 % |

## 2. Lines that cost us viewers

- Joseph (the man who never speaks): "He gets up that same night."
- Forgive (couldn't God just forgive us?): "Jesus told this story."
- Forgive (couldn't God just forgive us?): "The cross is what it costs to forgive."

## 3. Lines that held

- Forgive (couldn't God just forgive us?): "The king forgives all of it and takes the whole loss himself."
- Forgive (couldn't God just forgive us?): "But our debt isn't silver."

## 4. The change each video gave the next one

- **Joseph (the man who never speaks):** Nothing in Joseph's curve stands out beyond the way the graph was read (steps of 0.7 points). Keep what it did: the first person stays on screen, a refrain the viewer can predict, and a last line that tells them something new. No change is taken from this video.
- **Forgive (couldn't God just forgive us?):** For the next video (Bury): the line that answers the opening question is the LAST line, and the picture's payoff lands in the final second. Forgive answered in words at 45 s ("God did just forgive.") and showed its payoff picture at 46 s, then ran 3 more seconds and lost twice what the trend expects. Bury as written answers at about 38 s and then runs 12 more seconds on a second question, so its ending must be cut or re-ordered before it is recorded (the owner's call).
- **Goliath's Armor Missed One Spot:** The opening only (0 to 7 s): the question on screen from frame 0 and the stone already in the air at the giant's face. Everything after 7 s is unchanged.

## 5. What we believe so far, and how much stands behind it

A rule needs three videos that agree. Until then it is a warning.

| What | Behind it | Strength |
|---|---|---|
| Keep the person from the first frame on screen through the first cut. | Forgive: the cut at 3 s from Jesus on the cross to a stranger cost 16 points in two seconds. Joseph kept Joseph and lost nothing unusual. | 2 videos |
| Do not close the opening question in words before the last line. | Forgive: "God did just forgive." at 45 s; the last line then lost twice what the trend expects. The picture's payoff (DEBT struck out) had also landed 3 s before the end. | 1 video, a clear loss |
| Do not jump to a new place with new people on a line that only sets up. | Forgive 16 to 20 s: "Jesus told this story" over a new street scene with three new people, then a new hall one second later; 9 points lost. | 1 video, a clear loss |
| Nothing that sounds like the end before the payoff. | Prayer: 23 points lost after "It didn't." | 1 video |
| Do not answer the hook before about 8 s. | Canon: steep loss after "He didn't." at 3.9 s. | 1 video |
| A turn that brings NEW information holds. | Forgive 24 to 29 s: "The king forgives all of it and takes the whole loss himself. But our debt isn't silver." lost half of what the trend expects, on a close shot of the king and then one clear object. | 1 video |
| A refrain the viewer can predict holds the end. | Joseph: the last 40 % is almost flat. | 1 video |
| UNDER TEST (2026-12-24): a question on screen from frame 0 holds more viewers than a claim alone. | Two question openings, both yes/no: Canon 64.0 %, Forgive 59.1 %. Joseph opened with a claim: 70.3 %. Outside, question headlines test mixed to negative. Log `question=on` or `off` with every prediction. | not shown either way |
| UNDER TEST (2026-12-24): a known story with one concrete surprise holds more than a question of doctrine. | Joseph 70.3 % against Forgive 59.1 and 50 %: one contrast, and the two differ in other ways too. Log `idea=story-surprise` or `hard-question` with every prediction. | our guess |

What our curves do NOT show: that long sentences cost viewers, or that a line with few picture words costs viewers.
Neither explains anything in the 24 sentences we can measure. Both stay as craft rules, not as findings.

How sure the curves are: they were read off a graph in steps (Joseph 0.7 points, Forgive 0.3). A difference smaller than
about one and a half steps proves nothing, and the tools now mark it with a question mark.

How to read the two headline numbers (2026-12-24): "average viewed" counts only the viewers who stayed. So read it
together with "stayed to watch". Goliath (60 % stayed, 105 % viewed) and Joseph (70.3 % stayed, 87.5 % viewed) come out
about the same when the two are multiplied (63 and 62). Forgive (59.1 % and 77 %) comes out at 46.

Every prediction, and how it scored: `docs/ideas/PREDICTIONS.md` (`python tools/predict_log.py`). What did NOT go with a
better number on our six videos: the opener family, a headline on screen, a brighter frame, a larger first-second
movement, an earlier key word, eye contact. The ranked list of what to work on: `docs/research/TOPTIER_2026-12/03_LEVERS.md`.

The same in plain words, on one page, with what is only borrowed from studies and the ONE change to test on the next
upload: `docs/ideas/WHAT_WE_KNOW.md`.
