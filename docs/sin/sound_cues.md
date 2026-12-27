# Sound cues: sin (100.0 s)

Made from `src/data/sin_sound.json` (plan: `src/sin/sinSound.ts`). Remake the sound after any timing change:
`npx tsx tools/sin_sound_export.ts`, then `python tools/sfx_sin.py`. The first command stops if a line of a finished shot file has changed, and warns for shots 13 to 25 and 29 to 33.

Level = planned dB under the voice's speech level at the clip's loudest moment, as heard; 4 dB lower when that moment lands on a word. Nobody has listened yet.

**No music yet.** The music service answered "insufficient credits" on 2026-12-26. The brief for it is `docs/sin/score_prompt.txt`.

## What carries the film

- **0 to 3.38 s:** the voice alone, over a very low room tone.
- **45.08 s, "opened":** every bird stops at once. The recordings used from there to 60.44 s have no bird in them.
- **60.44 to 62.33 s:** the hard silence. Only the room tone is under "Something left."
- **87.44 s, "Where are you?":** the steps have stopped and the wind drops 8 dB until Adam answers.
- **97.01 s:** one bird sings again.

## What is seen

| Heard (s) | Sound | Source recording | Level | Visible action | Action at (s) | Check |
|---|---|---|---|---|---|---|
| 6.76 | leaf | leaves rustle 5.wav | -11 | shot 2: one leaf by the still hand turns over | 6.72 |  |
| 9.70 | drop | splash small 9.wav | -12 | shot 3: the drop let go on "exactly" leaves the bottom of the picture (it never lands in view) | 9.70 | confirm |
| 9.83 | birdsUp | bushes 12.wav | -13 | shot 4: two birds go up out of the grass | 9.82 |  |
| 22.53 | oneBird | Pycnonotus_sinensis_call.flac | -15 | shot 8: the tree stands apart; one bird, outside the picture | 22.50 |  |
| 23.48 | spray | branch moved 5.wav | -11 | shot 9: the hand lets the leafy spray go and it swings back | 23.46 |  |
| 26.36 | bee | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -13 | shot 10: a bee crosses in front of the fruit, right to left | 26.34 |  |
| 28.71 | shift1 | footstep_grass_002.ogg | -16 | shot 11: Eve's weight moves in the grass; nobody walks | 28.71 |  |
| 29.54 | shift2 | footstep_grass_003.ogg | -16 | shot 11: Adam leans (his weight moves in the grass) | 29.54 |  |
| 33.36 | coils | wood bark friction 28.wav | -13 | shot 13: the coils draw together round the branch (scales on bark) | 33.22 | confirm |
| 34.04 | slide | wood bark friction 15.wav | -13 | shot 13: the head comes down along the bark | 33.88 | confirm |
| 37.02 | drawBack | wood bark friction 22.wav | -15 | shot 14: the serpent draws back | 36.98 | confirm |
| 37.56 | handUp | leaves rustle 4.wav | -13 | shot 14: Eve's hand rises out of the leaves | 37.20 | confirm |
| 38.65 | stem | footstep on branch light.wav | -10 | shot 15: the stem of the fruit gives | 38.65 | confirm |
| 38.70 | springs | branch moved 3.wav | -13 | shot 15: the branch springs back | 38.65 | confirm |
| 41.18 | adamHand | leaves rustle 2.wav | -15 | shot 16: Adam's hand comes up out of the leaves | 41.14 | confirm |
| 42.26 | breathIn | SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac | -14 | shot 17: Adam breathes in, his mouth opens | 42.25 | confirm |
| 43.16 | bite | cat eating.wav | -9 | shot 17: one soft bite, on the word "ate" | 43.15 | confirm |
| 48.96 | run1 | footstep grass and leaves 4.wav | -13 | shot 20: Eve arrives at the fig tree, two quick steps in the grass | 48.96 | confirm |
| 49.23 | run2 | footstep grass and leaves 5.wav | -13 | shot 20: Eve arrives at the fig tree, two quick steps in the grass | 49.23 | confirm |
| 49.82 | tear | bushes 13.wav | -10 | shot 20: the fig leaf tears off its branch | 49.82 | confirm |
| 50.27 | breathEve | SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac | -14 | shot 20: Eve takes a quick breath | 50.24 | confirm |
| 50.80 | halt1 | footstep grass and leaves 5.wav | -13 | shot 21: a step among the trees | 50.80 | confirm |
| 51.15 | halt2 | footstep grass and leaves 4.wav | -14 | shot 21: the last step among the trees; then they stop dead | 51.15 | confirm |
| 51.98 | sinkDown | bushes 9.wav | -13 | shot 21: the two sink down behind the leaves | 51.88 | confirm |
| 58.36 | flyIn | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -13 | shot 24: a fly comes in and settles on the bitten fruit (its hum stops as it lands) | 58.36 | confirm |
| 59.52 | flyOff | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -14 | shot 24: the fly leaves | 59.52 | confirm |
| 63.53 | writes | Pen Writing 3.wav | -11 | shot 26: his reed pen writes the last letters of a line | 63.52 |  |
| 64.57 | lidUp | Pen Cap Lines 1.wav | -11.5 | shot 26: the pen draws the upper lid of an eye | 64.56 |  |
| 65.23 | lidLow | Pen Cap Lines 2.wav | -11 | shot 26: the pen draws the lower lid | 65.22 |  |
| 65.76 | iris | Pen Cap Lines 1.wav | -11 | shot 27: the pen draws the round of the eye | 65.74 |  |
| 66.51 | sleeve | clothes ruffle 1.wav | -12 | shot 27: his sleeve comes across the lamp light | 66.48 |  |
| 69.08 | flutter | match 2.wav | -12 | shot 28: the lamp flame flutters on "sight" | 69.06 |  |
| 73.91 | dryLeaf | footstep grass and leaves small 3.wav | -13 | shot 30: a dry leaf comes to rest on the ground | 73.90 | confirm |
| 80.06 | breathOut | SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac | -15 | shot 32: Adam, his head turned away, breathes out slowly | 80.04 | confirm |
| 80.99 | crow | Yellowstone_sound_library_-_Common_Raven_-_001.flac | -17 | shot 33: one far crow, outside the picture | 80.96 | confirm |
| 82.65 | wither1 | fiber bundle moved 2.wav | -15 | shot 33: the cut bough withers; its leaves dry and curl | 80.81 | confirm |
| 84.12 | wither2 | fiber bundle moved 1.wav | -13 | shot 33: the last leaves of the cut bough curl | 80.81 | confirm |
| 84.75 | coming1 | footstep_grass_000.ogg | -16 | shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops | 84.75 |  |
| 85.30 | coming2 | footstep_grass_001.ogg | -15 | shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops | 85.30 |  |
| 85.86 | coming3 | footstep_grass_002.ogg | -14 | shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops | 85.86 |  |
| 86.41 | coming4 | footstep_grass_003.ogg | -13 | shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops | 86.41 |  |
| 86.97 | coming5 | footstep_grass_004.ogg | -12 | shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops | 86.97 |  |
| 88.71 | armOut | fronds wiggling around 2.wav | -12 | shot 36: Adam's arm comes out of the fig leaves | 88.67 |  |
| 90.14 | fingerUp | fronds wiggling around 3.wav | -14 | shot 36: the arm swings on, the finger goes up; the leaves on him move | 90.10 |  |
| 91.58 | armDown | fronds wiggling around 2.wav | -16 | shot 37: the arm comes down | 91.33 |  |
| 93.44 | breathShort | SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac | -17 | shot 37: Eve, outside the picture beside him, catches her breath | 93.42 |  |
| 93.92 | tunics | clothes ruffle 3.wav | -11 | shot 38: their hands lift on to the heavy hide tunics | 93.85 |  |
| 97.01 | birdAgain | Pycnonotus_sinensis_call.flac | -13 | shot 39: the dark draws back; one bird sings again, outside the picture | 96.98 |  |

"confirm" = the shot was still being changed (or the picture does not show the end of the action): compare the time with the finished picture.

## Places (beds)

| From | To | Source recording | Level | What |
|---|---|---|---|---|
| 3.40 | 45.08 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -22 | a light breeze in the grass; it drops while she is warned and swells once in shot 12. The recording has far meadow birds in it, so it stops with the birds |
| 3.40 | 45.08 | 2467_morning_birds_singing.flac | -25 | the birds of the first morning; thinner from the tree on, far off once the serpent speaks, and ALL of them stop at once on "opened" |
| 9.77 | 21.37 | 363120_fractalstudios_water-trickle.flac | -25 | the small stream in the meadow |
| 22.87 | 27.57 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -25 | a low hum of bees in the leaves |
| 44.98 | 60.44 | 344_Audio_-_Extreme_Winds_Vol._1__WINDDsgn_EXT_Eye_Of_The_Storm_344_Audio_Extreme_Winds_Vol_1.flac | -24 | wind in the trees (no bird in this recording): it comes up as the colour goes, moves the leaves they hide in, and is cut off with the word "thing" |
| 62.33 | 70.53 | 1329_campfire_burning_crackles.flac | -23 | the small sounds of a lamp flame in a quiet room |
| 70.53 | 84.47 | 344_Audio_-_Extreme_Winds_Vol._1__WINDDsgn_EXT_Eye_Of_The_Storm_344_Audio_Extreme_Winds_Vol_1.flac | -25 | low wind over the grey garden |
| 84.47 | 100.00 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | -22 | the cool of the day: evening wind in grass and leaves; it holds its breath while the question is asked, and comes back lighter |
| 97.93 | 100.00 | 2467_morning_birds_singing.flac | -26 | a few birds, far off, as the shadow shrinks; the end runs into the first frame |

A room tone made from filtered noise (about -64 dBFS in the premix) runs under everything: the only synthetic sound.

## Clips and licences

| Clip | Source file | Start (s) | Licence and what it is |
|---|---|---|---|
| bed.bees-1 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | 26.5 | Sonniss: many insects humming |
| bed.birds-1 | 2467_morning_birds_singing.flac | 0.3 | Mixkit |
| bed.breeze-1 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | 10 | Sonniss: wind through grass (its top lifted so a phone can play it) |
| bed.evening-1 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | 46 | Sonniss: the same meadow, another stretch |
| bed.flame-1 | 1329_campfire_burning_crackles.flac | 0.5 | Mixkit: tiny crackles of a small flame |
| bed.stream-1 | 363120_fractalstudios_water-trickle.flac | 1 | CC0 (FractalStudios): a small burn over stones in a wood |
| bed.wind-1 | 344_Audio_-_Extreme_Winds_Vol._1__WINDDsgn_EXT_Eye_Of_The_Storm_344_Audio_Extreme_Winds_Vol_1.flac | 20 | Sonniss: open wind |
| bee-1 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | 8.27 | Sonniss: one insect flying past, only its wing tone and overtones kept, slowed to 0.72 |
| birdcall-1 | Pycnonotus_sinensis_call.flac | 8.74 | CC0 (The Nature Box): one bulbul, one call |
| bite-1 | cat eating.wav | 13.625 | FilmCow: one real crunch of teeth (stand-in for a man's bite) |
| breathf-1 | SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac | 0.03 | Sonniss: a woman's quick breath (no voice in it) |
| breathf-2 | SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac | 1.42 | Sonniss: a woman's short breath in |
| crow-1 | Yellowstone_sound_library_-_Common_Raven_-_001.flac | 7.38 | public domain (US National Park Service): a raven |
| drop-1 | splash small 9.wav | 0.02 | FilmCow: a very small wet splash on a hard surface |
| dryleaf-1 | footstep grass and leaves small 3.wav | 0.035 | FilmCow: one light touch on dry leaves |
| duck-1 | bushes 9.wav | 0.10 | FilmCow: a body going down into a bush |
| exhale-1 | SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac | 5.40 | Sonniss: a man's breath out |
| figleaf-1 | fronds wiggling around 2.wav | 0.12 | FilmCow: broad leaves moved |
| figleaf-2 | fronds wiggling around 3.wav | 0.10 | FilmCow |
| flutter-1 | match 2.wav | 0.78 | FilmCow: a small flame burning |
| fly-1 | Just Sound Effects, Highlands of Norway: Meadow Pipits, Insects, Wind through Grass.flac | 8.27 | Sonniss: one insect flying past, only its wing tone and overtones kept, slowed to 0.66 |
| grassup-1 | bushes 12.wav | 0.12 | FilmCow: light undergrowth |
| handleaf-1 | leaves rustle 4.wav | 0.12 | FilmCow |
| handleaf-2 | leaves rustle 2.wav | 0.12 | FilmCow |
| hide-1 | clothes ruffle 3.wav | 0.08 | FilmCow: heavy cloth settling |
| inhale-1 | SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac | 4.56 | Sonniss: a man's breath in |
| leafturn-1 | leaves rustle 5.wav | 0.03 | FilmCow: a few leaves moved by hand |
| penline-1 | Pen Cap Lines 1.wav | 1.23 | CC0 (bb): a dry hard point drawn over paper |
| penline-2 | Pen Cap Lines 2.wav | 0.74 | CC0 (bb) |
| penline-3 | Pen Cap Lines 1.wav | 0.27 | CC0 (bb) |
| penwrite-1 | Pen Writing 3.wav | 0.20 | CC0 (bb): a pen writing on paper |
| scales-1 | wood bark friction 28.wav | 0.03 | FilmCow: something dry rubbed on bark |
| scales-2 | wood bark friction 22.wav | 0.05 | FilmCow |
| scales-3 | wood bark friction 15.wav | 0.02 | FilmCow |
| sleeve-1 | clothes ruffle 1.wav | 0.28 | FilmCow |
| snap-1 | footstep on branch light.wav | 0.285 | FilmCow: a thin twig gives |
| spray-1 | branch moved 5.wav | 0.04 | FilmCow: a small leafy branch let go |
| spring-1 | branch moved 3.wav | 0.53 | FilmCow: a branch springs back |
| step.grass-1 | footstep_grass_000.ogg | 0 | CC0 (Kenney) |
| step.grass-2 | footstep_grass_001.ogg | 0 | CC0 (Kenney) |
| step.grass-3 | footstep_grass_002.ogg | 0 | CC0 (Kenney) |
| step.grass-4 | footstep_grass_003.ogg | 0 | CC0 (Kenney) |
| step.grass-5 | footstep_grass_004.ogg | 0 | CC0 (Kenney) |
| step.run-1 | footstep grass and leaves 4.wav | 0.06 | FilmCow |
| step.run-2 | footstep grass and leaves 5.wav | 0.05 | FilmCow |
| tear-1 | bushes 13.wav | 0.035 | FilmCow: a leafy stem torn away |
| wither-1 | fiber bundle moved 2.wav | 0.55 | FilmCow: a bundle of dry fibres |
| wither-2 | fiber bundle moved 1.wav | 0.80 | FilmCow |

FilmCow: royalty-free, no credit. Mixkit: free licence, no credit. Sonniss: GDC licence, private, no credit. Nothing here needs a credit line.

## Stand-ins (no true recording on this PC)

- **Bee and fly:** the only free insect pass is in a Norwegian meadow recording. Its wing tone was isolated and slowed. The kind of insect is unknown.
- **The bite:** one crunch of a cat eating, 0.2 s, softened. Not a man biting a fruit.
- **The serpent:** something dry rubbed on bark. Not a snake.
- **The far crow:** a raven.
- **The one bird:** a light-vented bulbul from China, not a bird of the Near East.
- **The reed pen:** a pen cap drawn over paper, and a modern pen writing.
- **The lamp flame:** tiny campfire crackles, very quiet; the flutter is a burning match.
- **The hide tunics:** thick clothes being ruffled.
- **The drop:** a very small splash on a hard surface.
- **The withering bough:** a bundle of dry fibres being moved.
- **The leaf coming to rest:** a light foot on dry leaves.
