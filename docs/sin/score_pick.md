# Score pick: sin

**The third take** (`public/sfx_lib/scores/sin_score2_v1.mp3`, made from `docs/sin/score_prompt_v2.txt`), laid from 0: the
file's own clock is the video's clock. Chosen by measuring and by looking at a picture of the sound
(`out/sin/audio/score_look/`). Nobody has listened: the owner's ears decide.

Three takes were made on 2026-12-26, after the owner added credit and said to go ahead (108 s each, about 1,600 credits a take).

| | Take 1 (`sin_score_v1`) | Take 2 (`sin_score_v2`) | **Take 3 (`sin_score2_v1`)** |
|---|---|---|---|
| Prompt | `score_prompt.txt` | `score_prompt.txt` | **`score_prompt_v2.txt`** |
| First sound | 12.75 s | 12.65 s | **0.0 s** |
| Silent quarter-seconds (under -50 dB) | 72 | 195 | **12, all after 105 s** |
| What plays | one kalimba note about every 3 s | a kalimba, two or three notes; silent 14 to 25 s, 52 to 63 s, 65 to 76 s | **a running kalimba all the way; long bowed and reed notes over it from 13.4 s to 88.5 s** |
| Whole-file level | -22.8 dB | -27.2 dB | **-13.4 dB** |
| Energy under 100 Hz | 0.01 % | 0.16 % | **0.01 %** |
| Still sounding at 100 s | yes, dying | yes | **yes (-19 dB, the kalimba alone); it stops at 104 s** |

- **Takes 1 and 2, no.** The first prompt asked for "almost nothing" in two places and listed many things that must not be
  there. The model answered with twelve seconds of silence and a lone kalimba. Neither take has the viola, the bass clarinet
  or the glass tones.
- **Take 3, yes.** The new prompt says in plain words that three instruments play together from the first second with no gaps.

How take 3 sits on the story with no shift at all (measured in the file):

| File = video seconds | What the music does | What the video does |
|---|---|---|
| 0 to 13.4 | the kalimba alone, about -18 dB | the three questions; nothing is heard under the first sentence |
| 13.4 | the long notes enter | the cut to "God walking in the garden" (13.33 s) |
| 13.4 to 57 | kalimba with long notes, -10 to -14 dB | the garden, the warning, the serpent, the bite, the grey |
| 57.6 to 63 | one long low note | "that bite didn't create one new thing", then the hard silence (the gate is closed 60.4 to 62.3) |
| 63 to 88.5 | kalimba with long notes | St Basil, the shadow, the cut branch, the evening |
| 88.5 | the long notes leave | the cut to the pointing finger (88.63 s) |
| 88.5 to 100 | the kalimba alone, -15 to -20 dB | blame, the tunics, the last line; it runs into the kalimba alone of the start |

No hits: the biggest quick steps (13 to 19 dB) are kalimba notes after a quiet moment.

Gain ride (in `src/sin/sinSound.ts`): 34 dB down under the first sentence, up by 4.6 s; the kalimba alone is thinner, so it is
lifted 3 dB until the long notes enter and again from the pointing finger to the last frame; 3 dB back for the warning; 9 dB back
for the bite; nothing in the hard silence, then a slow return through St Basil's first shot; 10 dB back for "Where are you?";
then up to the last frame. The mix holds it about 20 dB under the
voice, with 4 dB more ducking under words.

The first prompt's idea of a five-note question that loses its fifth note was not checked: a tool cannot hear a motif.
