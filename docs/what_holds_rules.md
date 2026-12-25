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
