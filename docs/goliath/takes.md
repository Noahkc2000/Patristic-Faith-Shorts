# Takes: goliath

6 take(s) of 16 lines, scored from what was heard in each take.

**Note:** c, d have timings that repeat the script word for word. If they came from the generator and not from speech-to-text, a misread word cannot show: run `tools/stt.py` on the audio for a real clarity check.

| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |
|---|---|---|---|---|---|
| a | 55.7 s | 94.8 | 16/16 | 11.6 | DEAD AIR x1, NO PAUSE x1 |
| b | 55.5 s | 95.0 | 16/16 | 11.4 | DEAD AIR x1, NO PAUSE x1 |
| c **(base)** | 55.7 s | 95.2 | 16/16 | 11.9 | NO PAUSE x1 |
| d | 56.1 s | 92.8 | 15/16 | 11.4 | NO PAUSE x1, RUSHED x1 |
| e | 54.0 s | 91.9 | 15/16 | 11.6 | DEAD AIR x1, NO PAUSE x1, WORDS x1 |
| f | 49.7 s | 91.4 | 15/16 | 11.9 | DEAD AIR x1, LISTEN x1, NO PAUSE x1, WORDS x1 |

## Line by line

| # | Line | a | b | c | d | e | f | Use |
|---|---|---|---|---|---|---|---|---|
| 1 | Goliath wore a hundred and twenty-five pounds of bronz… | 97 | 96 | 99 | 98 | 97 | 98 | **c** |
| 2 | One stone found the spot it missed. | 84 DEAD AIR | 85 DEAD AIR | 98 | 93 | 84 DEAD AIR | 85 DEAD AIR | **c** |
| 3 | A bronze helmet. Bronze leg guards. An iron spear tip,… | 97 | 96 | 95 | 96 | 51 WORDS | 49 WORDS | **c** |
| 4 | For forty days, he dared Israel to send one man. | 94 | 96 | 96 | 96 | 94 | 93 | **c** |
| 5 | Nobody went. | 100 | 100 | 100 | 100 | 100 | 100 | **c** |
| 6 | Then a young shepherd named David showed up. | 90 | 89 | 94 | 58 RUSHED | 90 | 91 | **c** |
| 7 | King Saul put his own armor on him. David took it off. | 97 | 98 | 97 | 99 | 97 | 98 | **c** |
| 8 | He chose a sling and five smooth stones. | 100 | 95 | 96 | 98 | 100 | 99 | **c** |
| 9 | Goliath scoffed: "Am I a dog, that you come at me with… | 99 | 99 | 100 | 100 | 100 | 98 | **c** |
| 10 | But a sling is no stick. | 94 | 99 | 91 | 92 | 94 | 93 | **c** |
| 11 | Israel's best slingers could hit a hair and not miss. | 99 | 98 | 97 | 100 | 99 | 100 | **c** |
| 12 | And all that bronze left one spot bare: his forehead. | 94 | 95 | 94 | 93 | 94 | 93 LISTEN | **c** |
| 13 | The stone sank in. The giant fell on his face. | 96 | 96 | 89 | 91 | 96 | 95 | **c** |
| 14 | But David never thanked the sling. | 96 | 91 | 97 | 91 | 96 | 91 | **c** |
| 15 | He'd already shouted why... | 98 | 100 | 100 | 99 | 98 | 97 | **c** |
| 16 | "The battle is the Lord's." | 81 NO PAUSE | 87 NO PAUSE | 81 NO PAUSE | 82 NO PAUSE | 81 NO PAUSE | 82 NO PAUSE | **c** |

## What was flagged

**a**
- line 2: 1.12 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 16: the planned pause is only 0.31 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 2 (1.26 x); line 6 (1.23 x); line 1 (1.15 x); line 7 (1.08 x)

**b**
- line 2: 1.04 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 16: the planned pause is only 0.35 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 6 (1.25 x); line 2 (1.23 x); line 14 (1.20 x); line 1 (1.17 x)

**c**
- line 16: the planned pause is only 0.36 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 6 (1.13 x); line 7 (1.07 x); line 11 (1.07 x); line 2 (1.05 x)

**d**
- line 6: 15.0 letters a second, 1.31 x this take's usual pace
- line 16: the planned pause is only 0.39 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 6 (1.31 x); line 14 (1.20 x); line 2 (1.18 x); line 16 (1.04 x)

**e**
- line 2: 1.12 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 3: not heard: bronze, leg, guards
- line 16: the planned pause is only 0.31 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 2 (1.26 x); line 6 (1.23 x); line 1 (1.15 x); line 7 (1.08 x)

**f**
- line 2: 0.85 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 3: not heard: bronze, leg, guards
- line 12: 240 ms of silence inside the timing of "forehead." at 39.34 s: probably the pause after it; listen once
- line 16: the planned pause is only 0.31 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 2 (1.22 x); line 14 (1.20 x); line 6 (1.20 x); line 1 (1.12 x)

## The edit

Base take: **c** (`voiceover/output/goliath_c_words.json`).

No line is better in another take by 12 points or more: use the base take whole.

**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.

**Verdict: PASS.** Every line has a clean take.
