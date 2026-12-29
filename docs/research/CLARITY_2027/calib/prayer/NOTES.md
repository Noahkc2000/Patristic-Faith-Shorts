# prayer: the published script against its real retention curve

**Source:** `voiceover/scripts/prayer.txt`, copied word for word to `final.txt`. The timing file holds the same words.

## How the sheet was written

- `clarity.json` was written from the published script ONLY, BEFORE the retention curve of this video was opened. So was this part of the page.
  Frozen 2026-12-28 15:57, md5 of the sheet starts 342574d9f8. Nothing in it was changed after the curve was read.
- Not blind in one way: the writer had read the code of `tools/qa_clarity.py`, and the example of another video.
- The question on screen was not looked up. "WHY DID GOD SAY NO TO JESUS?" is the question the first line raises.
- S5 (how does that "no" save you?) has no reason in the script: the last line says THAT it does, not how.
- The timing file fits word for word; no aligned copy was needed.

## Counted score

60 (1 gate), PROVISIONAL: no stranger has read it. Full output: `final_counted.txt`.

## Prediction (before the curve)

Expected to cost viewers, from the flags alone: the long Gethsemane quotation (2 to 14 s) and the Paul part (16 to 30 s).

## Flags that look wrong

- LONG-SENTENCE on the Gethsemane line: 13 of its 25 words are a quotation that is cut after the first sentence (the closing mark comes in the next one), so the
  tool does not see it as quoted.
- HARD-WORD on "Nevertheless": the same cause. It is inside the quotation.

## Against the real curve (read only after all the above was written)

Curve: `docs/prayer/retention_curve_2026-12-09.csv` (one value a second, straight lines between).

- **Points** = the curve at the start of the sentence minus the curve at the start of the NEXT one (the last sentence: to the end of the video). The curve starts at about 150 %, because replays count.
- A line that begins before 3.0 s and runs on is counted from 3.0 s. A line with less than 1 s after 3.0 s is SWIPE ZONE and stays out of every count.
- **Trend** = the loss (as a share of the people still watching) against the falling trend of this video after 7 s (`trend()` in `tools/script_curve.py`). 1.0 = as expected. "-" = before 7 s.

| # | Start | Sentence | Flags | Points | Points a second | Trend |
|---|---|---|---|---|---|---|
| 1 | 0.0 s | God said no to Jesus. | none | SWIPE ZONE (-23.8) | - | - |
| 2 | 2.3 s | The night before the cross, in Gethsemane, He fell ... | NO-TAG, TERM-NOT-EXPLAINED, LONG-SENTENCE, TWO-NEW-IN-ONE | -27.3 (from 3.0 s) | -3.4 | 0.92 |
| 3 | 11.1 s | Nevertheless, not as I will, but as You will." | HARD-WORD | -7.9 | -2.2 | 1.46 |
| 4 | 14.7 s | Three times He prayed it. | none | -2.0 | -1.0 | 0.82 |
| 5 | 16.6 s | Years later, Paul begged God three times to take ... | NO-TAG, TERM-NOT-EXPLAINED, TOO-MANY-NEW, TWO-NEW-IN-ONE | -3.7 | -0.7 | 0.61 |
| 6 | 22.0 s | Same answer: no. | none | -1.8 | -1.0 | 0.99 |
| 7 | 23.9 s | Instead, God told him: "My grace is sufficient for ... | TERM-NOT-EXPLAINED, TERM-NOT-EXPLAINED, TWO-NEW-IN-ONE | -8.3 | -1.2 | 1.30 |
| 8 | 30.9 s | So was Jesus ignored? | none | -1.7 | -0.9 | 1.04 |
| 9 | 32.8 s | Hebrews says He prayed with loud cries and tears, ... | NO-TAG | -3.8 | -0.7 | 0.88 |
| 10 | 38.1 s | Yet hours later, they nailed Him to a cross. | none | -1.3 | -0.4 | 0.53 |
| 11 | 41.3 s | God didn't save Him from death. | HARD-LINE-FAST | -0.9 | -0.4 | 0.59 |
| 12 | 43.4 s | He saved Him out of it. | none | -0.9 | -0.5 | 0.67 |
| 13 | 45.2 s | "Let this cup pass from Me." | none | -4.1 | -1.8 | 2.48 |
| 14 | 47.5 s | It didn't. | none | -0.8 | -0.9 | 1.26 |
| 15 | 48.4 s | And that "no" is the reason you can be ... | NO-WHY | -22.7 (without the last second -1.2) | -6.4 (-0.5) | 11.80 (0.67) |

What the table says:

- The three costliest lines (2, 15, 7) all carry flags.
- Line 15: 21.5 of its 22.7 points fall in the FINAL SECOND, on "be saved." That can be people leaving a finished video. Its flag is NO-WHY. Without
  that second the line lost 1.2 points, and line 3 (one flag, a false alarm) takes its place.
- Line 5 (Paul, 4 flags) held: 0.61 of the trend. That part of the prediction was wrong. The quotation in line 2 lost many points, but
  it is long and early: from 7 s on it lost what the trend expects (0.92). Lines 3 and 7 lost more than expected (1.46 and 1.30).
- Line 13, "Let this cup pass from Me.", lost 2.5 times the trend and has no flag. It repeats line 2; the score does not look for repeats.
