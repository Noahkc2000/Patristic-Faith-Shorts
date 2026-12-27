# Score pick: sin

**There is no score to pick yet.** `make_score.py` was run once on 2026-12-26 (two takes asked for, 108 s). The music service answered "insufficient credits" on the first take and made nothing. It was not tried again. The current mix has no music.

When there is credit:

1. `python tools/make_score.py sin --prompt-file docs/sin/score_prompt.txt --variants 2 --length 108` (this spends credits: ask first). 108 s, so that the model's own tail falls after the end of the video.
2. Measure both takes second by second, as `docs/baptism/score_pick.md` did, and write the table here. Wanted:

| Video seconds | Wanted |
|---|---|
| 0 to 3.4 | does not matter: it is not heard |
| 4 to 33 | light, moving, no silent gaps |
| 33 to 44 | leaning forward, not louder |
| 44 to 60 | barer, not louder |
| 60.4 to 62.3 | does not matter: the gate is closed |
| 84 to 100 | warm, still at level at 100 s: no cadence, no fade |
| Whole file | no hits, little energy under 100 Hz |

3. Put the chosen file, `onset` and `lands` in `score` in `src/sin/sinSound.ts`. Then run `npx tsx tools/sin_sound_export.ts` and `python tools/sfx_sin.py`.

The gain ride is planned in `src/sin/sinSound.ts`: nothing under the first sentence, up by 4.6 s, 9 dB back for the bite, nothing in the hard silence, 10 dB back for "Where are you?", full to the last frame. The path was tried once with another video's music only to see that it works: the score stayed about 20 dB under the voice and was silent in the hard silence. That test was thrown away.
