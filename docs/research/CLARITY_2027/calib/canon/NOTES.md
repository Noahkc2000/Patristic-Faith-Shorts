# canon: the published script against its real retention curve

**Source:** `voiceover/scripts/canon.txt`, copied word for word to `final.txt`. The timing file holds the same words.

## How the sheet was written

- `clarity.json` was written from the published script ONLY, BEFORE the retention curve of this video was opened. So was this part of the page.
  Frozen 2026-12-28 15:57, md5 of the sheet starts 3a842f5d32. Nothing in it was changed after the curve was read.
- Not blind in one way: the writer had read the code of `tools/qa_clarity.py`, and the example of another video.
- The question on screen was not looked up. "WHO CHOSE THE BOOKS OF THE BIBLE?" is the script's own question ("So who chose them?") in 7 words.
- S2 (why were a few books debated?) has no reason in the script. It is a side remark, but a stranger would ask.
- `words_aligned.json`: the timing file writes 325, 155, 367, 27 and 200 as digits (127 words), the script writes them as words (136). With
  `src/data/canon_words.json` the tool silently falls back to 155 words a minute (52.7 s, not 49.8 s). So the numbers were spread
  over the same seconds. That run is kept in `final_counted_srcwords.txt`.

## Counted score

64 (3 gates), PROVISIONAL: no stranger has read it. Full output: `final_counted.txt`.

## Prediction (before the curve)

Expected to cost viewers, from the flags alone: "They read the memoirs of the apostles ..." and "Peter had already called Paul's letters Scripture."
(21 to 29 s, most flags), then the long Athanasius line.

## Flags that look wrong

- False alarm: NAME-NOT-IN-SHEET on "New" (from "New Testament"; "Testament" alone was listed as known).
- NAME-NOT-IN-SHEET on "Gospels" is a gap in the sheet, not a fault of the script.
- The two gates "the reason comes 2 sentences later" are strict: the rule allows two sentences, and the reason here ends in the third. The message counts one too few.
- "4 of 4 steps have no reason beside them" is too hard: three have none, one is only WHY-FAR (half credit).
- Not flagged because of luck: "Peter" and "Paul" pass the tag check only because "apostles" stands in the line before.

## Against the real curve (read only after all the above was written)

Curve: `docs/canon/retention_curve_2026-12-09.csv` (one value a second, straight lines between).

- **Points** = the curve at the start of the sentence minus the curve at the start of the NEXT one (the last sentence: to the end of the video). The curve starts at about 150 %, because replays count.
- A line that begins before 3.0 s and runs on is counted from 3.0 s. A line with less than 1 s after 3.0 s is SWIPE ZONE and stays out of every count.
- **Trend** = the loss (as a share of the people still watching) against the falling trend of this video after 7 s (`trend()` in `tools/script_curve.py`). 1.0 = as expected. "-" = before 7 s.

| # | Start | Sentence | Flags | Points | Points a second | Trend |
|---|---|---|---|---|---|---|
| 1 | 0.0 s | You've probably heard Constantine picked the books of the ... | NO-WHY, NO-TAG | SWIPE ZONE (-27.2) | - | - |
| 2 | 3.7 s | He didn't. | none | -6.4 | -7.1 | - |
| 3 | 4.6 s | The story says bishops voted on them at Nicaea, ... | none | -31.5 | -6.6 | 1.04 |
| 4 | 9.4 s | But Nicaea wrote a creed and twenty rules. | TERM-NOT-EXPLAINED | -6.1 | -2.0 | 0.81 |
| 5 | 12.5 s | Not one word about the books. | none | -3.5 | -1.6 | 1.16 |
| 6 | 14.6 s | So who chose them? | none | -1.9 | -1.2 | 1.14 |
| 7 | 16.2 s | Around the year one fifty-five, a Christian named Justin ... | none | -7.1 | -1.3 | 1.63 |
| 8 | 21.5 s | They read the memoirs of the apostles, the Gospels, ... | NAME-NOT-IN-SHEET, HARD-WORD, HARD-WORD, TOO-MANY-NEW | -4.2 | -0.9 | 1.31 |
| 9 | 26.3 s | Peter had already called Paul's letters Scripture. | TERM-NOT-EXPLAINED, TWO-NEW-IN-ONE | -1.6 | -0.5 | 0.75 |
| 10 | 29.6 s | A few books were debated for a while. | NO-WHY | -1.1 | -0.5 | 0.81 |
| 11 | 31.7 s | Most never needed a vote. | WHY-FAR | -0.3 | -0.1 | 0.23 |
| 12 | 33.5 s | Then, in three sixty-seven, a bishop in Egypt named ... | NO-WHY, NAME-NOT-IN-SHEET, LONG-SENTENCE | -2.7 | -0.4 | 0.62 |
| 13 | 40.9 s | The same twenty-seven you have today... | none | -1.7 | -0.6 | 1.09 |
| 14 | 43.7 s | He didn't vote the books in. | none | -0.3 | -0.1 | 0.26 |
| 15 | 45.6 s | He wrote down what the churches had already been ... | none | -3.7 | -0.8 | 1.54 |

What the table says:

- The three costliest lines (3, 7, 2) carry NO flag. Line 3 sits in the steep part after the hook (5 to 9 s), and its
  "MYTH" was answered one line earlier (the note in `stats.json` names that as the likely cause).
- The most flagged stretch (lines 8 and 9, six flags) lost 5.8 points in 8 s: 1.31 and 0.75 of the trend, so about as expected. The prediction was mostly wrong.
- The long Athanasius line (3 flags) held: 0.62 of the trend.
