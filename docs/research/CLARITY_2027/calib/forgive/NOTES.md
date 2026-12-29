# forgive: the published script against its real retention curve

**Source:** `voiceover/scripts/forgive_marcus.txt`, copied word for word to `final.txt`. The timing file holds the same words.

## How the sheet was written

- `clarity.json` was written from the published script ONLY, BEFORE the retention curve of this video was opened. So was this part of the page.
  Frozen 2026-12-28 15:57, md5 of the sheet starts 3f5d19c380. Nothing in it was changed after the curve was read.
- Not blind in one way: the writer had read the code of `tools/qa_clarity.py`, and the example of another video.
- The question on screen was not looked up. "COULDN'T GOD JUST FORGIVE US?" is the first line.
- Two comparison cards: your debtor (worked out) and the king. The script never says in one line that the king is God, so that link was left empty.
- `words_aligned.json`: "ten thousand" is one word (10000) in the timing file (135 against 136). It was spread over its own seconds.
  The run with the plain file is `final_counted_srcwords.txt`.

## Counted score

78 (no gate), PROVISIONAL: no stranger has read it. Full output: `final_counted.txt`.

## Prediction (before the curve)

Expected to cost viewers, from the flags alone: the 26-word ransom line (37 to 45 s, 4 flags); smaller losses at "tablet", the talents line and "Paul says".

## Flags that look wrong

- LONG-SENTENCE on the talents line is one word over the limit (17). Borderline.
- NO-LINK-LINE has no sentence (whole video), so it cannot be compared with the curve.

## Against the real curve (read only after all the above was written)

Curve: `docs/forgive/retention_curve_2026-12-14.csv` (one value a second, straight lines between).

- **Points** = the curve at the start of the sentence minus the curve at the start of the NEXT one (the last sentence: to the end of the video). The curve starts at about 150 %, because replays count.
- A line that begins before 3.0 s and runs on is counted from 3.0 s. A line with less than 1 s after 3.0 s is SWIPE ZONE and stays out of every count.
- **Trend** = the loss (as a share of the people still watching) against the falling trend of this video after 7 s (`trend()` in `tools/script_curve.py`). 1.0 = as expected. "-" = before 7 s.

| # | Start | Sentence | Flags | Points | Points a second | Trend |
|---|---|---|---|---|---|---|
| 1 | 0.0 s | Couldn't God just forgive us? | none | SWIPE ZONE (-21.5) | - | - |
| 2 | 1.9 s | Try it yourself. | none | SWIPE ZONE (-4.5) | - | - |
| 3 | 3.0 s | A man owes you a year's wages in silver. | none | -18.1 | -6.4 | - |
| 4 | 5.9 s | His hands are empty, so you wipe his tablet ... | TERM-NOT-EXPLAINED | -8.2 | -2.4 | 1.08 |
| 5 | 9.2 s | He walks out free, but the silver didn't vanish. | none | -4.0 | -1.2 | 0.80 |
| 6 | 12.5 s | The debt moved off his tablet... onto you. | none | -3.5 | -1.0 | 0.79 |
| 7 | 15.9 s | Jesus told this story. | none | -2.5 | -1.7 | 1.40 |
| 8 | 17.3 s | A servant owes a king ten thousand talents, a ... | LONG-SENTENCE | -9.6 | -1.4 | 1.32 |
| 9 | 24.0 s | The king forgives all of it, and takes the ... | none | -2.0 | -0.5 | 0.52 |
| 10 | 27.9 s | But our debt isn't silver. | none | -0.7 | -0.3 | 0.35 |
| 11 | 29.8 s | Paul says sin pays one wage... death. | NO-TAG | -2.5 | -0.8 | 0.81 |
| 12 | 33.0 s | So forgiving us means someone has to take... death. | none | -2.7 | -0.8 | 0.81 |
| 13 | 36.6 s | Jesus said He came to give His life as ... | NO-TAG, TERM-NOT-EXPLAINED, LONG-SENTENCE, TWO-NEW-IN-ONE | -7.5 | -0.9 | 1.06 |
| 14 | 44.8 s | God did just forgive. | none | -1.8 | -1.0 | 1.26 |
| 15 | 46.6 s | The cross is what it costs to forgive. | none | -3.6 | -1.5 | 2.01 |

What the table says:

- Costliest: 3 (no flag), 8 (LONG-SENTENCE), 4 (TERM-NOT-EXPLAINED). The ransom line (4 flags) is fourth with 7.5 points.
- Per second these lines are ordinary: the ransom line runs 8.2 s and lost 1.06 of the trend. The talents line lost 1.32 of the trend.
- "The cross is what it costs to forgive." lost 2.0 times the trend and has no flag. It is the ending.
