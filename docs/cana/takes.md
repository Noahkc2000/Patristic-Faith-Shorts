# Takes: cana

1 take(s) of 11 lines, scored from what was heard in each take.

| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |
|---|---|---|---|---|---|
| cana_take1 **(base)** | 49.1 s | 83.6 | 8/11 | 14.3 | DEAD AIR x6, WORDS x3 |

## Line by line

| # | Line | cana_take1 | Use |
|---|---|---|---|
| 1 | Jesus' first miracle made far too much wine. | 82 WORDS | **cana_take1** (NOT CLEAN) |
| 2 | You picture a few clay jugs, enough for one wedding. | 91 DEAD AIR | **cana_take1** |
| 3 | But John counted: six stone jars, twenty to thirty gal… | 35 DEAD AIR/WORDS | **cana_take1** (NOT CLEAN) |
| 4 | When the wine ran out, His mother told Him: "They have… | 87 DEAD AIR | **cana_take1** |
| 5 | Jesus said: fill those jars with water. To the brim. | 97 | **cana_take1** |
| 6 | The servants drew out wine. The man running the feast … | 93 DEAD AIR | **cana_take1** |
| 7 | Why so much? | 94 DEAD AIR | **cana_take1** |
| 8 | John calls it a sign: it points to something. | 94 DEAD AIR | **cana_take1** |
| 9 | The prophets had promised: when God comes to rescue Hi… | 99 | **cana_take1** |
| 10 | With Jesus, that day had come. | 97 | **cana_take1** |
| 11 | That's why He made far too much wine: six jars, six to… | 50 WORDS | **cana_take1** (NOT CLEAN) |

## What was flagged

**cana_take1**
- line 1: not heard: jesus'
- line 2: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 3: 0.68 s after "counted"
- line 3: not heard: twenty, thirty; 2 extra word(s) heard: 20 30
- line 4: 0.64 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 6: 0.64 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 7: 0.60 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 8: 0.62 s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)
- line 11: not heard: nine, hundred; 1 extra word(s) heard: 900
- LISTEN FIRST (the quickest lines of this take, flagged or not): line 4 (1.12 x); line 5 (1.08 x); line 2 (1.08 x); line 9 (1.02 x)

## The edit

Base take: **cana_take1** (`voiceover/output/cana_take1_words.json`).

No line is better in another take by 12 points or more: use the base take whole.

**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.

## Lines with no clean take: voice these again

- line 1: Jesus' first miracle made far too much wine.  (not heard: jesus')
- line 3: But John counted: six stone jars, twenty to thirty gallons each.  (0.68 s after "counted"; not heard: twenty, thirty; 2 extra word(s) heard: 20 30)
- line 11: That's why He made far too much wine: six jars, six to nine hundred bottles.  (not heard: nine, hundred; 1 extra word(s) heard: 900)

**Verdict: FAIL.** 3 line(s) have no take without a rushed, glitchy, stalled or misread moment.
