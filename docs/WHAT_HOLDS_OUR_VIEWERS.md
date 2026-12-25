# What holds our viewers

Made by `python tools/retention_sheet.py --page` from every `docs/<video>/stats.json`. Do not edit by hand: add a video's numbers with `tools/yt_stats.py`, run its sheet, then run this again.

## 1. Every measured video

| Uploaded | Video | Stayed to watch | Average viewed | Kept from 7 s to the end | Verdict | Sheet |
|---|---|---|---|---|---|---|
| 2026-12-05 | Canon | 64.0 % | 72.0 % | 52 % | HOOK (frame 0) is the constraint | [sheet](canon/retention_sheet.md) |
| 2026-12-06 | Prayer | 63.3 % | 81.0 % | 42 % | HOOK (frame 0) is the constraint | [sheet](prayer/retention_sheet.md) |
| 2026-12-08 | War | 64.5 % |  |  | no curve yet | numbers only |
| 2026-12-10 | Joseph (the man who never speaks) | 70.3 % | 87.5 % | 62 % | WORKING opening | [sheet](joseph/retention_sheet.md) |
| 2026-12-12 | Forgive (couldn't God just forgive us?) | 59.1 % | 77.0 % | 54 % | HOOK (frame 0) is the constraint | [sheet](forgive/retention_sheet.md) |
| 2026-12-18 | Goliath's Armor Missed One Spot | 60.0 % | 105.0 % |  | no curve yet | numbers only |

6 videos have numbers; 4 have a curve. A rule needs three videos that agree.

## 1b. The opening of each video, beside its number

World motion = the share of the frame anything in the WORLD moved through, camera and words taken out (`tools/qa_event.py`). It is a record, not a rule.

| Video | Stayed to watch | Device | On screen at frame 0 | Gap word heard at | World motion by 1 s | by 2 s |
|---|---|---|---|---|---|---|
| Joseph (the man who never speaks) | 70.3 % | eyes-snap | a close face in the dark, eyes closed and then opening; word captions only, no headline | "never" 1.8 s | 8.6 % | 10.7 % |
| War | 64.5 % |  | Peter with the sword among soldiers at night; word captions only | none in line 1 ("stopped" 3.7 s) | 1.6 % | 3.5 % |
| Canon | 64.0 % |  | Constantine at a table of scrolls; CONSTANTINE CHOSE THE BIBLE? | "didn't" 3.9 s (a question is on screen from frame 0) | 0.2 % | 12.7 % |
| Prayer | 63.3 % |  | Jesus kneeling at a rock under the moon; word captions only | "no" 0.9 s | 8.1 % | 35.8 % |
| Goliath's Armor Missed One Spot | 60.0 % | label-on-a-pose | Goliath standing; GOLIATH: 125 LB OF BRONZE | "missed" 6.1 s | 0.8 % | 8.6 % |
| Forgive (couldn't God just forgive us?) | 59.1 % | light-change | Jesus on the cross; COULDN'T GOD JUST FORGIVE US? | "couldn't" 0.1 s (a yes or no question, on screen and spoken) | 13.0 % | 52.0 % |

## 1c. The same stretches of every curve, side by side

Each number is the share of the people STILL WATCHING at the start of that stretch who were gone at its end. Lower is better. It says where viewers left, never why.

| Video | first 2 s | 2 to 7 s | 4 to 8 s | 7 s to the end | last 40 % | last 12 s | last 4 s | last 4 s without the final second | final second |
|---|---|---|---|---|---|---|---|---|---|
| Canon | 14.1 % | 24.0 % | 25.8 % | 47.9 % | 15.4 % | 11.3 % | 6.8 % | 3.5 % | 3.4 % |
| Prayer | 14.9 % | 18.6 % | 15.0 % | 66.2 % | 50.6 % | 46.4 % | 39.4 % | 2.1 % | 38.1 % |
| Joseph (the man who never speaks) | 14.5 % | 21.5 % | 18.2 % | 38.8 % | 10.5 % | 6.5 % | 1.0 % | 0.0 % | 1.0 % |
| Forgive (couldn't God just forgive us?) | 15.3 % | 20.6 % | 18.2 % | 46.3 % | 25.9 % | 19.3 % | 9.0 % | 5.7 % | 3.5 % |

## 2. Lines that cost us viewers

- Canon: "Around the year 155, a Christian named Justin described Sunday worship."
- Canon: "He wrote down what the churches had already been reading for 200 years."
- Prayer: "Nevertheless, not as I will, but as you will.""
- Prayer: ""Let this cup pass from me.""
- Prayer: "And that no is the reason you can be saved."
- Forgive (couldn't God just forgive us?): "Jesus told this story."
- Forgive (couldn't God just forgive us?): "The cross is what it costs to forgive."

## 3. Lines that held

- Canon: "Most never needed a vote."
- Canon: "He didn't vote the books in."
- Prayer: "Years later, Paul begged God three times to take away his thorn in the flesh."
- Prayer: "Yet hours later, they nailed him to a cross."
- Forgive (couldn't God just forgive us?): "The king forgives all of it and takes the whole loss himself."
- Forgive (couldn't God just forgive us?): "But our debt isn't silver."

## 4. The change each video gave the next one

- **Canon:** The answer to the question on screen was given at 3.9 s. Between 4 and 8 s a quarter of the people still watching left (25.8 %; 15.0 to 18.2 % in our other three curves), while the voice went on to explain and the picture cut to a new hall and then to an empty town. Hold the answer back.
- **Prayer:** The last 12 s, read in two parts. On "Let this cup pass from me." (45 to 47 s), the opening prayer said again before the payoff, about 4 points left, more than twice the trend. Then the curve is level through "It didn't." and most of the last line, and 38 % of the people still watching go in the final second, on "be saved.", over a wide, still, finished-looking picture. We cannot tell a swipe there from a clean finish, so on the next video read the final second by itself.
- **Joseph (the man who never speaks):** Nothing in Joseph's curve stands out beyond the way the graph was read (steps of 0.7 points), so no change is taken from this video. It lost only 6.5 % of the people still watching in its last 12 s, the least of our four curves; the curve cannot say why.
- **Forgive (couldn't God just forgive us?):** For the next video (Bury): the line that answers the opening question is the LAST line, and the picture's payoff lands in the final second. Forgive answered in words at 45 s ("God did just forgive.") and showed its payoff picture at 46 s, then ran 3 more seconds and lost twice what the trend expects. Bury as written answers at about 38 s and then runs 12 more seconds on a second question, so its ending must be cut or re-ordered before it is recorded (the owner's call).
- **Goliath's Armor Missed One Spot:** The opening only (0 to 7 s): the question on screen from frame 0 and the stone already in the air at the giant's face. Everything after 7 s is unchanged.

## 5. What we believe so far, and how much stands behind it

A rule needs three videos that agree. Until then it is a warning. Four videos have a curve (Canon, Prayer, Joseph,
Forgive). "Of those watching" = the share of the people still there at the start of a stretch who were gone at its end.
Every number here is in section 1c or in that video's sheet.

| What | Behind it | Strength |
|---|---|---|
| Keep the person from the first frame on screen through the first cut. | The four curves do not separate on it. Lost from 2 to 7 s, of those watching: first cut kept the person, Prayer 18.6 % and Joseph 21.5 %; first cut left them, Forgive 20.6 % and Canon 24.0 %. Forgive fell from 116 to 100 between 4 and 6 s (13.7 %) after its cut at 2.2 s from Jesus to a stranger. Joseph fell from 130 to 115 in the same two seconds (11.4 %), while a list was on screen and Joseph was not. | a craft rule; our curves do not show it |
| Do not close the opening question in words before the last line. | Forgive: "God did just forgive." at 45 s, and the picture's payoff (DEBT struck out) 3 s before the end. From 44 to 49 s it lost 6.4 points where its trend expects 3.1; the last line lost twice what is expected. | 1 video, a clear loss |
| Do not jump to a new place with new people on a line that only sets up. | Forgive 16 to 20 s ("Jesus told this story", a new street, then a new hall a second later): 8.6 points lost where 4.7 is expected. Canon 16 to 21 s (a map, then Justin at a desk): unclear, 1.1 or 1.7 times what is expected, depending on which of our two trends is used (`retention_sheet.py`, `script_curve.py`). Prayer 17 to 22 s jumped to Paul in a new room and held (about 0.6 times by both). Perhaps because the new man was in the same trouble; that is a guess. | 1 video lost, 1 unclear, 1 held |
| Nothing that sounds like the end before the payoff. | Weaker than we wrote before. Prayer's curve is level from 48 to 51 s, through "It didn't." and most of the last line. 21.5 points went in the FINAL SECOND, on the last two words, and we cannot tell a swipe there from a clean finish. The other three videos lost 1 to 3.5 % of those watching in their final second, Prayer 38 %: a real difference, and we do not know its cause. About 4 points also went at 45 s on "Let this cup pass from me.", the opening prayer said again; that is a repeated line, not an ending. | a craft rule; our curves do not show it |
| Do not answer the hook before about 8 s. | Canon: "He didn't." at 3.7 s. From 4 to 8 s it lost 31.6 points, 25.8 % of those watching. The other three lost 15.0 to 18.2 % in the same seconds. Canon also cut to a new hall and an empty town in those seconds, so the answer may not be the only cause. | 1 video, a clear loss; the cause is not clear |
| A turn that brings NEW information holds. | Forgive 24 to 29 s: "The king forgives all of it and takes the whole loss himself." lost 0.5 times what the trend expects and "But our debt isn't silver." 0.4 times, on a close shot of the king and then one clear object. But Prayer 24 to 31 s ("Instead, God told him..."), also new information, lost 8.3 points where 6.7 is expected (1.2 times by both trends). | 1 video for, 1 against |
| A refrain the viewer can predict holds the end. | Joseph falls slowly, it is not flat: 77 to 69 % over its last 40 % (10.5 % of those watching; Forgive 25.9 %, Canon 15.4 %). That is about what its own trend expects (8.0 points lost, 7.2 expected). Its last 12 s lost 6.5 % of those watching, the least of the four. Nobody can say that the refrain did it. | a craft rule; our curves do not show it |
| UNDER TEST (2026-12-24): a question on screen from frame 0 holds more viewers than a claim alone. | Two question openings, both yes/no: Canon 64.0 %, Forgive 59.1 %. No question on screen: Joseph 70.3 %, War 64.5 %, Prayer 63.3 %, Goliath 60.0 %. Outside, question headlines test mixed to negative. Log `question=on` or `off` with every prediction. | not shown either way |
| UNDER TEST (2026-12-24): a known story with one concrete surprise holds more than a question of doctrine. | Joseph 70.3 % against Forgive 59.1 and 50 %: one contrast, and the two differ in other ways too. Log `idea=story-surprise` or `hard-question` with every prediction. | our guess |

What our curves do NOT show: that long sentences cost viewers, or that a line with few picture words costs viewers.
Neither explains anything in the 45 sentences we can measure (four videos). Both stay as craft rules, not as findings.

How sure the curves are: they were read off a graph in steps (Joseph 0.7 points, the others 0.3). A difference smaller than
two steps proves nothing, and the tools mark it with a question mark.

How to read the two headline numbers (2026-12-24): "average viewed" counts only the viewers who stayed. So read it
together with "stayed to watch". Goliath (60 % stayed, 105 % viewed) and Joseph (70.3 % stayed, 87.5 % viewed) come out
about the same when the two are multiplied (63 and 62). Prayer (63.3 % and 81 %) comes out at 51, Canon (64 % and 72 %)
and Forgive (59.1 % and 77 %) at 46.

Every prediction, and how it scored: `docs/ideas/PREDICTIONS.md` (`python tools/predict_log.py`). What did NOT go with a
better number on our six videos: the opener family, a headline on screen, a brighter frame, a larger first-second
movement, an earlier key word, eye contact. The ranked list of what to work on: `docs/research/TOPTIER_2026-12/03_LEVERS.md`.

The same in plain words, on one page, with what is only borrowed from studies and the ONE change to test on the next
upload: `docs/ideas/WHAT_WE_KNOW.md`.
