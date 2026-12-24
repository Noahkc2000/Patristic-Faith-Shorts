# 05: Camera numbers of the four newest finished videos

Written 24 December 2026. Measured, not remembered. Nothing in the videos was changed.

## The one table

| | Nicholas v5 | Furnace v4 | Goliath (newest) | Cana v5 | How sure |
|---|---|---|---|---|---|
| Shots | 29 | 22 | 25 | 18 | exact (cut list in the code) |
| Mean shot length | 1.58 s | 2.17 s | 2.00 s | 2.71 s | exact |
| Shortest and longest shot | 0.5 / 3.4 s | 0.9 / 4.3 s | 0.8 / 4.4 s | 1.1 / 6.4 s | exact |
| Close (CU) | 0 | 3 (14 %) | 7 (28 %) | 1 (6 %) | fair: measured on the head, limits set by us |
| Medium close (MCU) | 9 (31 %) | 4 (18 %) | 4 (16 %) | 4 (22 %) | fair |
| Medium (MS) | 9 (31 %) | 2 (9 %) | 4 (16 %) | 5 (28 %) | fair |
| Full (FS) | 7 (24 %) | 5 (23 %) | 4 (16 %) | 1 (6 %) | fair |
| Wide (WS) | 3 (10 %) | 5 (23 %) | 2 (8 %) | 0 | fair |
| No person, or only a part of one | 1 (3 %) | 3 (14 %) | 4 (16 %) | 7 (39 %) | seen by eye |
| Shots with a 3D camera | 29 | 21 | 24 | 12 | exact |
| Camera height, middle shot | 1.34 m | 1.40 m | 1.50 m | 1.50 m | good (probe or code) |
| Lowest and highest shot (average height in the shot) | 0.18 / 3.93 m | 0.68 / 1.67 m | 0.95 / 4.30 m | 1.00 / 1.85 m | good |
| At eye level (1.3 to 1.7 m) | 11 of 29 (38 %) | 14 of 21 (67 %) | 12 of 24 (50 %) | 8 of 12 (67 %) | good; many shots sit right on 1.3 m |
| Pitch, middle shot (minus = looks down) | -5° | 0° | -4° | -2° | good |
| Nearly level (within 5°) | 16 of 29 | 13 of 21 | 10 of 24 | 10 of 12 | good |
| Looks down more than 15° / up more than 10° | 6 / 0 | 0 / 1 | 4 / 0 | 1 / 0 | good |
| Main person's BODY front-on | 23 of 28 (82 %) | 17 of 19 (89 %) | 19 of 21 (90 %) | 11 of 11 (100 %) | exact: the rig records a body turn of 0 in every shot |
| ... of those, HEAD turned more than about 20° | 1 | 0 | 2 | 0 | an estimate from the rig's turn number |
| From behind | 4 | 2 | 1 | 0 | exact |
| From the side, or lying | 1 | 0 | 1 | 0 | seen by eye |
| Push in | 13 (45 %) | 15 (68 %) | 9 (36 %) | 13 (72 %) | good; Cana partly read from code |
| Pull back | 2 (7 %) | 4 (18 %) | 1 (4 %) | 2 (11 %) | good |
| Still, or a drift under 3 % | 7 (24 %) | 1 (5 %) | 4 (16 %) | 3 (17 %) | good; shots near 3 % could go either way |
| Travel sideways | 2 (7 %) | 0 | 7 (28 %) | 0 | good |
| Crane up or down | 4 (14 %) | 1 (5 %) | 2 (8 %) | 0 | good |
| Tilt | 0 | 1 (5 %) | 2 (8 %) | 0 | good |
| Pan | 1 (3 %) | 0 | 0 | 0 | good |
| Travel per shot, middle shot | 0.34 m | 0.34 m | 0.55 m | 0.22 m | good (path length, small hand shake included) |
| Travel per shot, mean / most | 0.49 / 3.24 m | 0.48 / 1.79 m | 0.83 / 5.14 m | 0.28 / 1.10 m | good |
| Shots that travel under half a metre | 21 of 29 (72 %) | 14 of 21 (67 %) | 12 of 24 (50 %) | 11 of 12 (92 %) | good |
| Shots that travel 1 m or more | 2 | 2 | 6 | 1 | good |
| Same move twice in a row | 7 of 28 cuts (25 %) | 12 of 21 (57 %) | 7 of 24 (29 %) | 9 of 17 (53 %) | good |

## What is the same in all four

1. A small push in is the commonest move in every video: 50 of 94 shots (53 %).
2. The main person's body always faces the lens flat, or turns its back flat: 70 of 79 shots with a person are front-on, and no standing person is ever turned part way.
3. The camera hardly travels: 58 of 86 shots with a 3D camera (67 %) move less than half a metre, so near things do not slide past far things and the place looks flat.
4. The camera stays near eye level and nearly level: the middle height is 1.34 to 1.50 m in every video, and only one shot in all four looks up more than 10°.
5. The same move often comes twice in a row: 35 of 90 cuts (39 %), and in 29 of those 35 it is one push after another.

Goliath is the least alike: it has the most sideways travel, the most close shots and the longest camera paths.

## How it was measured

- Size: the height of the head on screen against this project's own sizes for the big-headed figure (picture height CU 1.9 m, MCU 2.3, MS 3.0, FS 3.8). The limits between two sizes are the halfway points, chosen here.
- Move: the biggest change in the shot, as a share of the picture. Under 3 % counts as still.
- Head turn: the rig stores a number from -1 to 1. Above about 0.44 was counted as more than 20°. The true angle is not stored.
- Every shot was also looked at once in a picture from its middle: `out/toptier/worlds/camera/*_shots.jpg`.
- The project's own tool `tools/shots_from_probe.ts` misses cuts (it gave 28, 20 and 11 shots for Nicholas, the furnace and Cana, and stops on Goliath), so the cut list in the code was used.
- The Nicholas opening file was saved again three hours after its probe was made, so a last small change to its opening may not be in these numbers.


## Nicholas v5: every shot

Probe, one reading every 3 frames, a camera on every reading. The shot starts come from the code.

| Shot | Name | Seconds | Size | Height (m) | Pitch | Move | Travel (m) |
|---|---|---|---|---|---|---|---|
| 1 | H1 caught | 2.07 | MS | 1.04 | 3° | push | 0.10 |
| 2 | H2 shh | 2.60 | MCU | 1.35 | 1° | push | 0.20 |
| 3 | S3 young Nicholas | 2.33 | MCU | 1.40 | 0° | pull | 0.27 |
| 4 | S4 next door | 1.60 | WS | 3.49 | -5° | push | 3.24 |
| 5 | S5 the bare room | 0.90 | MS | 1.75 | -9° | push | 0.65 |
| 6 | S6 the tablet | 2.53 | MS | 2.06 | -31° | pan | 0.53 |
| 7 | S7 the chest | 2.03 | MCU | 1.48 | -4° | push | 0.41 |
| 8 | S8 the throw | 1.80 | WS (from behind) | 3.93 | -26° | push | 0.56 |
| 9 | S9 it lands | 0.83 | FS | 1.30 | -16° | still/drift | 0.04 |
| 10 | S10 at night | 1.07 | WS (from behind) | 3.37 | -15° | crane | 0.35 |
| 11 | S11 the gold | 0.63 | MCU | 2.03 | -24° | push | 0.20 |
| 12 | S12 the first bride | 1.50 | FS | 2.32 | -12° | push | 0.42 |
| 13 | S13 the second bag | 1.20 | FS | 1.31 | -18° | still/drift | 0.06 |
| 14 | S14 the second bride | 1.27 | MS | 1.32 | -3° | push | 0.38 |
| 15 | S15 who | 1.10 | FS | 1.63 | -2° | push | 0.34 |
| 16 | S16 to thank | 1.40 | MCU | 0.87 | -3° | push | 0.49 |
| 17 | S17 the watch part 1 | 0.73 | FS | 1.31 | -15° | still/drift | 0.06 |
| 18 | S17 the watch part 2 | 1.10 | MCU | 1.21 | -9° | still/drift | 0.06 |
| 19 | S17 the watch part 3 | 2.90 | FS | 1.31 | -18° | sideways | 0.19 |
| 20 | S18 he runs | 0.67 | MCU | 0.99 | -2° | still/drift | 0.09 |
| 21 | S19 bare feet | 0.70 | no person | 0.18 | -3° | sideways | 2.52 |
| 22 | S20 the cloak ahead | 0.53 | MS (from behind) | 1.79 | -10° | push | 0.66 |
| 23 | S21 caught | 0.60 | MS (from behind) | 1.77 | -8° | still/drift | 0.04 |
| 24 | S22 the hood | 2.70 | MCU | 1.34 | -1° | pull | 0.91 |
| 25 | S23 at his feet | 0.63 | MS | 0.80 | -2° | crane | 0.40 |
| 26 | S23 at his feet | 1.97 | FS (side or lying) | 1.24 | -5° | still/drift | 0.15 |
| 27 | S24 lifts him | 3.37 | MCU | 1.05 | -1° | crane | 0.17 |
| 28 | S25 tell no one | 1.70 | MS | 1.48 | 0° | push | 0.22 |
| 29 | S26 Santa again | 3.43 | MS | 1.29 | 2° | crane | 0.50 |

## The furnace v4: every shot

Probe, one reading every 3 frames. Shot 5 is a flat drawing with no 3D camera; its zoom was read from the code.

| Shot | Name | Seconds | Size | Height (m) | Pitch | Move | Travel (m) |
|---|---|---|---|---|---|---|---|
| 1 | H1a thrown in | 2.23 | FS | 1.67 | -5° | pull | 0.42 |
| 2 | H1b the flames come out | 1.30 | no person | 1.51 | 2° | pull | 0.47 |
| 3 | H2 walked out alive | 1.83 | FS | 1.53 | -6° | push | 0.70 |
| 4 | H3 nothing? | 2.33 | CU | 1.33 | -2° | push | 0.20 |
| 5 | H4 it killed the soldiers | 2.60 | no person | flat | flat | push | flat |
| 6 | S5a the three named | 2.20 | FS | 1.19 | 0° | pull | 0.30 |
| 7 | S5b the statue | 2.83 | WS (from behind) | 1.30 | 6° | tilt | 0.11 |
| 8 | S6a they told him | 2.73 | FS | 1.13 | 0° | push | 0.28 |
| 9 | S6b even if | 1.53 | CU | 1.15 | 0° | push | 0.22 |
| 10 | S6c we will not bow | 1.63 | MCU | 1.02 | 15° | push | 0.34 |
| 11 | S7a furious | 0.93 | MS | 1.38 | 6° | push | 0.28 |
| 12 | S7b seven times hotter | 2.77 | WS (from behind) | 1.41 | 7° | push | 1.00 |
| 13 | S8 he jumped up | 2.63 | CU | 1.43 | 4° | pull | 0.74 |
| 14 | S9a three? | 2.13 | FS | 1.41 | 4° | push | 0.55 |
| 15 | S9b four | 2.43 | WS | 1.62 | -4° | push | 0.90 |
| 16 | S9c the fourth | 2.47 | WS | 1.65 | -4° | push | 0.69 |
| 17 | S10 an angel | 3.07 | MCU | 1.16 | 9° | push | 0.35 |
| 18 | S11a they came out | 1.17 | MS | 1.09 | -3° | push | 0.18 |
| 19 | S11b hair | 1.40 | MCU | 1.40 | -2° | push | 0.20 |
| 20 | S11c clothes | 1.67 | no person | 0.68 | -5° | crane | 1.79 |
| 21 | S11d smoke | 1.60 | MCU | 1.51 | -3° | still/drift | 0.08 |
| 22 | S12 the ropes | 4.27 | WS | 1.65 | -3° | push | 0.23 |

## Goliath (newest re-cut): every shot

The probe file holds NO cameras for this video (it has its own 3D stage). The cameras were read straight from the scene code, on every frame, so these are exact. Heights are above the ground under the camera. Shot 10 is a flat drawing.

| Shot | Name | Seconds | Size | Height (m) | Pitch | Move | Travel (m) |
|---|---|---|---|---|---|---|---|
| 1 | H1 hook: the stone stops a hand from his face — HOW DID ONE  | 2.33 | CU | 2.20 | 1° | sideways | 1.24 |
| 2 | H2 the same giant, all the bronze — 5,000 SHEKELS ≈ 125 LB · | 1.87 | MCU | 1.50 | 3° | sideways | 1.03 |
| 3 | H3 "One stone": the stone itself | 1.20 | no person | 1.90 | 2° | sideways | 0.72 |
| 4 | H4 from the sling: the path; it rewinds on "missed" | 1.27 | FS | 1.30 | 6° | sideways | 0.69 |
| 5 | B4 ledger: helmet → spear tip, push on "fifteen" | 4.40 | FS | 1.50 | 6° | pull | 4.28 |
| 6 | B5 forty days: jib over Israel's backs | 3.90 | WS (from behind) | 4.30 | -17° | crane | 5.14 |
| 7 | B6 "Nobody went." three men in depth | 1.17 | CU | 1.75 | 2° | still/drift | 0.00 |
| 8 | B7 David walks into the camp | 2.97 | MS | 1.50 | -16° | sideways | 1.35 |
| 9 | B8y Saul holds his helmet out; David turns it down | 3.37 | FS | 3.30 | -23° | sideways | 0.34 |
| 10 | B10 POV at the brook: five smooth stones, each carried in th | 3.37 | no person | flat | flat | push | flat |
| 11 | B11 OTS from David: the giant steps in | 1.47 | FS | 1.45 | -2° | still/drift | 0.00 |
| 12 | B12 "Am I a dog…?" | 3.03 | CU | 1.50 | 4° | push | 0.37 |
| 13 | B13a the sling whirl, tight | 1.07 | CU | 1.25 | -14° | still/drift | 0.00 |
| 14 | B13b arc round David — A WEAPON OF WAR | 1.00 | MS | 1.35 | -10° | sideways | 0.61 |
| 15 | B14 Judges 20:16 | 1.77 | no person | 3.20 | -2° | push | 0.86 |
| 16 | B15 one hair, the stone cuts it | 1.87 | no person | 2.30 | -4° | push | 0.37 |
| 17 | B16a all that bronze: the scan | 1.27 | MS | 1.50 | 1° | tilt | 0.00 |
| 18 | B16c David: the sling turning, his eyes on the giant | 1.07 | MCU | 1.25 | -7° | push | 0.19 |
| 19 | B16b push into the forehead — EXCEPT HERE | 1.27 | CU | 0.95 | 7° | push | 1.16 |
| 20 | B16d the cast: the stone leaves on "stone" | 0.83 | MCU | 1.30 | -6° | push | 0.17 |
| 21 | B17 the hit (the one shake) | 1.17 | MCU | 2.20 | -6° | tilt | 0.00 |
| 22 | B18x the fall, nearer: limp arms, a shadow under him, dust a | 2.00 | WS (side or lying) | 3.45 | -37° | push | 0.56 |
| 23 | B19 the sling slips | 2.17 | CU | 1.30 | -6° | still/drift | 0.00 |
| 24 | B20 he had already said why | 1.93 | MS | 1.42 | -9° | crane | 0.55 |
| 25 | B21 "The battle is the Lord's." — hard cut to frame 0 | 2.37 | CU | 1.30 | -5° | push | 0.31 |

## Cana v5: every shot

Probe, one reading every 3 frames, for 12 of 18 shots. The other 6 are flat drawings with no 3D camera; their zoom was read from the code. In most of the 12, the people are a flat layer with its own small zoom over the 3D place.

| Shot | Name | Seconds | Size | Height (m) | Pitch | Move | Travel (m) |
|---|---|---|---|---|---|---|---|
| 1 | S1 the wine appears | 2.17 | MS | 1.34 | -1° | push | 0.16 |
| 2 | S2 the red dipper | 1.67 | CU | 1.33 | -1° | push | 0.12 |
| 3 | S3 the guess | 3.10 | no person | flat | flat | push | flat |
| 4 | S4 six stone jars | 3.97 | no person | 1.85 | -18° | push | 0.35 |
| 5 | S5 one jar | 2.53 | MS | 1.00 | -3° | push | 0.22 |
| 6 | S6 no wine | 1.37 | MS | 1.50 | -3° | still/drift | 0.14 |
| 7 | S7 his mother | 2.53 | MS | 1.50 | -2° | push | 0.22 |
| 8 | S8 fill the jars | 3.20 | MCU | 1.20 | 4° | push | 0.20 |
| 9 | S9 to the brim | 1.13 | no person | flat | flat | push | flat |
| 10 | S10 drawn out | 2.00 | MS | 1.40 | -1° | push | 0.21 |
| 11 | S11 he tastes | 1.80 | MCU | 1.50 | -2° | still/drift | 0.22 |
| 12 | S12 the good wine | 3.13 | MCU | 1.50 | -2° | push | 0.22 |
| 13 | S13 why so much | 1.47 | no person | flat | flat | pull | flat |
| 14 | S14 a sign | 3.40 | MCU | 1.04 | 2° | push | 1.10 |
| 15 | S15 the promise | 6.40 | no person | flat | flat | push | flat |
| 16 | S16 that day | 2.73 | FS | 1.50 | -9° | push | 0.22 |
| 17 | S17 far too much | 2.67 | no person | flat | flat | pull | flat |
| 18 | S18 the count | 3.47 | no person | flat | flat | still/drift | flat |
