# Takes: daniel80

3 take(s) of 13 lines, scored from what was heard in each take.

**Note:** a, b, c have timings that repeat the script word for word. If they came from the generator and not from speech-to-text, a misread word cannot show: run `tools/stt.py` on the audio for a real clarity check.

| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |
|---|---|---|---|---|---|
| a **(base)** | 49.2 s | 95.4 | 13/13 | 14.0 | DEAD AIR x6 |
| b | 49.7 s | 95.2 | 13/13 | 13.4 | DEAD AIR x4 |
| c | 50.6 s | 92.6 | 13/13 | 13.7 | DEAD AIR x9 |

## Line by line

| # | Line | a | b | c | Use |
|---|---|---|---|---|---|
| 1 | Most pictures of Daniel and the lions are wrong. | 97 | 97 | 97 | **a** |
| 2 | They show a young man; count the years. | 100 | 88 DEAD AIR | 89 DEAD AIR | **a** |
| 3 | He came to Babylon as a teenage prisoner. | 91 DEAD AIR | 99 | 92 DEAD AIR | **a** |
| 4 | He was still there the night Babylon fell. | 98 | 96 | 99 | **a** |
| 5 | His rivals wanted him gone, and knew he prayed. | 92 DEAD AIR | 96 | 93 DEAD AIR | **a** |
| 6 | So they had the king ban prayer for thirty days. | 98 | 98 | 98 | **a** |
| 7 | But Daniel went home, knelt at his open window, and pr… | 98 | 96 | 91 DEAD AIR | **a** |
| 8 | "As he did before," the Bible says. | 94 DEAD AIR | 98 | 92 DEAD AIR | **a** |
| 9 | So the king, trapped by his own law, threw him to the … | 93 DEAD AIR | 93 DEAD AIR | 93 DEAD AIR | **a** |
| 10 | At dawn he ran to the pit: "Daniel! Did your God save … | 94 DEAD AIR | 92 DEAD AIR | 89 DEAD AIR | **a** |
| 11 | Daniel called back, unhurt: God had shut the lions' mo… | 94 DEAD AIR | 93 DEAD AIR | 83 DEAD AIR | **a** |
| 12 | But he had come as a teenager, sixty-six years earlier… | 99 | 100 | 93 DEAD AIR | **a** |
| 13 | In that pit, Daniel was not young: he was about eighty… | 93 | 93 | 93 | **a** |

## What was flagged

**a**
- line 3: 0.64 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 5: 0.68 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 8: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 9: 0.70 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 10: 0.60 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 11: 0.64 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 13 (1.05 x); line 4 (1.04 x); line 7 (1.02 x); line 11 (1.01 x)

**b**
- line 2: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 9: 0.72 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 10: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 11: 0.66 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 2 (1.15 x); line 4 (1.09 x); line 7 (1.08 x); line 13 (1.06 x)

**c**
- line 2: 0.60 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 3: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 5: 0.68 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 7: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 8: 0.68 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 9: 0.80 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 10: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 11: 0.60 s after "unhurt."
- line 11: 0.72 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 12: 0.72 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 2 (1.12 x); line 13 (1.06 x); line 7 (1.05 x); line 4 (1.03 x)

## The edit

Base take: **a** (`voiceover/output/daniel80_a_heard.json`).

No line is better in another take by 12 points or more: use the base take whole.

**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.

**Verdict: PASS.** Every line has a clean take.
