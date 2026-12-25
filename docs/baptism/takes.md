# Takes: baptism

1 take(s) of 8 lines, scored from what was heard in each take.

**Note:** baptism_a have timings that repeat the script word for word. If they came from the generator and not from speech-to-text, a misread word cannot show: run `tools/stt.py` on the audio for a real clarity check.

| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |
|---|---|---|---|---|---|
| baptism_a **(base)** | 35.7 s | 88.8 | 8/8 | 13.0 | DEAD AIR x7 |

## Line by line

| # | Line | baptism_a | Use |
|---|---|---|---|
| 1 | John baptizes sinners. Then Jesus gets in line. | 86 DEAD AIR | **baptism_a** |
| 2 | But Jesus has no sins to wash away. | 91 DEAD AIR | **baptism_a** |
| 3 | John tries to stop him. "I need to be baptized by you,… | 90 DEAD AIR | **baptism_a** |
| 4 | But Jesus says, "Allow it now." So John allows it. | 86 DEAD AIR | **baptism_a** |
| 5 | Jesus steps into the water where they confessed their … | 86 DEAD AIR | **baptism_a** |
| 6 | But the sky opens. A voice says, "This is my beloved S… | 97 | **baptism_a** |
| 7 | Christians have long read it this way. | 85 DEAD AIR | **baptism_a** |
| 8 | He went in to stand where we stand. | 89 DEAD AIR | **baptism_a** |

## What was flagged

**baptism_a**
- line 1: 0.72 s after "sinners."
- line 2: 0.66 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 3: 0.68 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 4: 0.66 s after "now.""
- line 5: 0.64 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 7: 0.74 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 8: the planned pause is 1.48 s (wanted 0.40-0.90)
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 7 (1.22 x); line 5 (1.20 x); line 4 (1.06 x); line 3 (1.03 x)

## The edit

Base take: **baptism_a** (`voiceover/output/baptism_a_words.json`).

No line is better in another take by 12 points or more: use the base take whole.

**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.

**Verdict: PASS.** Every line has a clean take.
