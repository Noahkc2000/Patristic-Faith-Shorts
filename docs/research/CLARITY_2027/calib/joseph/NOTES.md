# joseph: the published script against its real retention curve

**Source:** `voiceover/scripts/joseph.txt`, copied word for word to `final.txt`. The timing file holds the same words.

## How the sheet was written

- `clarity.json` was written from the published script ONLY, BEFORE the retention curve of this video was opened. So was this part of the page.
  Frozen 2026-12-28 15:57, md5 of the sheet starts 0417c65d57. Nothing in it was changed after the curve was read.
- Not blind in one way: the writer had read the code of `tools/qa_clarity.py`, and the example of another video.
- The question on screen was not looked up. "DID JOSEPH EVER SAY A WORD?" was made from the first line and the last.
- Why Joseph never speaks is marked open: the script never says why.
- `words_aligned.json`: "bride-to-be" is one word in the timing file and three for the tool (109 against 111). The tool accepts that and puts every
  sentence after it up to 1 s too late or too early. So the word was spread over its own seconds. The run with the plain file is `final_counted_srcwords.txt`.

## Counted score

94 (no gate), PROVISIONAL: no stranger has read it. Full output: `final_counted.txt`.

## Prediction (before the curve)

Expected to cost viewers, from the flags alone: only "Herod wants the child dead." This is the clear one of the four.

## Flags that look wrong

- No false alarm. One flag in the whole script.
- Not flagged: "He" is Joseph in every line, after an angel, a Herod and a Matthew came between.

## Against the real curve (read only after all the above was written)

Curve: `docs/joseph/retention_curve_2026-12-14.csv` (one value a second, straight lines between).

- **Points** = the curve at the start of the sentence minus the curve at the start of the NEXT one (the last sentence: to the end of the video). The curve starts at about 150 %, because replays count.
- A line that begins before 3.0 s and runs on is counted from 3.0 s. A line with less than 1 s after 3.0 s is SWIPE ZONE and stays out of every count.
- **Trend** = the loss (as a share of the people still watching) against the falling trend of this video after 7 s (`trend()` in `tools/script_curve.py`). 1.0 = as expected. "-" = before 7 s.

| # | Start | Sentence | Flags | Points | Points a second | Trend |
|---|---|---|---|---|---|---|
| 1 | 0.0 s | The man who raised Jesus never speaks. | none | SWIPE ZONE (-31.0) | - | - |
| 2 | 2.9 s | Not one sentence, anywhere in the Bible. | none | -19.2 (from 3.0 s) | -6.7 | - |
| 3 | 5.9 s | Joseph's bride-to-be is pregnant. | none | -10.6 | -4.5 | 1.18 |
| 4 | 8.2 s | Not by him. | none | -4.0 | -3.9 | 1.02 |
| 5 | 9.2 s | He plans to quietly call it off. | none | -5.6 | -2.5 | 0.84 |
| 6 | 11.4 s | An angel says: take Mary as your wife. | none | -6.7 | -2.1 | 0.97 |
| 7 | 14.6 s | He wakes up and does it. | none | -2.5 | -1.3 | 0.82 |
| 8 | 16.5 s | Herod wants the child dead. | NO-TAG | -1.8 | -1.2 | 0.86 |
| 9 | 18.0 s | Flee to Egypt. | none | -3.1 | -1.8 | 1.54 |
| 10 | 19.8 s | He gets up that same night. | none | -3.0 | -1.6 | 1.66 |
| 11 | 21.6 s | Herod dies. | none | -0.8 | -1.0 | 1.21 |
| 12 | 22.4 s | Go home. | none | -1.1 | -0.8 | 1.04 |
| 13 | 23.7 s | He gets up. | none | -0.2 | -0.2 | 0.26 |
| 14 | 24.7 s | Three times, Matthew writes the same words: he got ... | none | -3.4 | -0.8 | 1.28 |
| 15 | 28.9 s | Even when Jesus goes missing at twelve, it's Mary ... | none | -1.4 | -0.4 | 0.68 |
| 16 | 32.9 s | He doesn't say what he believes. | none | -0.7 | -0.4 | 0.80 |
| 17 | 34.8 s | He just gets up. | none | -1.4 | -1.0 | 2.17 |
| 18 | 36.2 s | But the Bible does give him one word. | none | -0.7 | -0.3 | 0.68 |
| 19 | 38.7 s | The name he gave the boy... | none | 0.0 | 0.0 | 0.00 |
| 20 | 40.7 s | Jesus. | none | -0.7 | -0.5 | 1.33 |

What the table says:

- The three costliest lines (2, 3, 6) carry NO flag. All three are in the first 15 s, where every video falls fast.
- The one flagged line (Herod) lost 1.8 points, less than the average line (3.5) and less than the trend expects (0.86).
- This curve was read in steps of 0.7 points: a difference under about 1.4 points on one line means nothing.
