# Sound cues: baptism (35.0 s)

Made from `src/data/baptism_sound.json` (plan: `src/baptism/baptismSound.ts`). Remake the sound after any timing change:
`npx tsx tools/baptism_sound_export.ts`, then `python tools/sfx_baptism.py`. The first command stops if a shot line the plan repeats has changed.

Level = planned dB under the voice's speech level at the clip's loudest moment; words duck it a further 4 dB. Nobody has listened yet.

## What is seen

| Heard (s) | Sound | Source recording | Level | Visible action | Action at (s) |
|---|---|---|---|---|---|
| 0.00 | pour | liquid pouring 4.wav | -8 | river water falls from John's cupped hands on the bowed man; the hands stop at 0.76 to 1.2 s and the stream dies with them | 0.00 |
| 1.85 | drips | liquid pouring 4.wav | -17 | the last drops leave John's hands and the bowed man's hair (held back until the hook sentence is over) | 1.00 |
| 1.96 | edge1 | mud_04.ogg | -13 | Jesus's step down the mud to the water's edge (planned footfall) | 1.96 |
| 2.52 | edge2 | mud_14.ogg | -13 | Jesus's step down the mud to the water's edge (planned footfall) | 2.52 |
| 3.24 | edge3 | mud_04.ogg | -13 | Jesus's step down the mud to the water's edge (planned footfall) | 3.24 |
| 7.45 | handUp | water splashing small 28.wav | -7 | John's dripping hand comes up between them: water runs off the forearm | 7.41 |
| 14.05 | armDown | clothes ruffle 2.wav | -10 | Jesus lowers John's wrist: wet hair cloth and wool as the arm comes down | 13.99 |
| 16.62 | cloak | clothes ruffle 3.wav | -8.5 | the blue cloak is laid over the tamarisk limb and settles | 16.60 |
| 17.78 | wade1 | water moving through 11.wav | -9 | Jesus wades in: each planned footfall pushes the water | 17.78 |
| 18.33 | wade2 | water moving through 3.wav | -9 | Jesus wades in: each planned footfall pushes the water | 18.33 |
| 18.85 | wade3 | water moving through 9.wav | -9 | Jesus wades in: each planned footfall pushes the water | 18.85 |
| 19.42 | wade4 | water moving through 5.wav | -18 | Jesus wades in: each planned footfall pushes the water | 19.42 |
| 19.98 | under | bath getting into.wav | -10 | He goes down under John's hand: a body lowered into water, no splash | 19.97 |
| 20.77 | closes | water sinking 2.wav | -10 | the water closes over His head | 20.76 |
| 21.38 | bubble | bubbles 7.wav | -16 | the last small bubbles rise | 21.37 |
| 22.22 | rise | water moving through 10.wav | -9 | He comes up through the surface | 22.20 |
| 22.44 | streams | liquid pouring 2.wav | -15 | water streams from His hair and shoulders, then thins | 22.30 |
| 24.26 | wing1 | cloth.move-4.wav | -7 | a downstroke of the dove's wings | 24.25 |
| 24.68 | wing2 | cloth.move-2.wav | -7 | a downstroke of the dove's wings | 24.67 |
| 25.02 | wing3 | cloth.move-4.wav | -11 | a downstroke of the dove's wings | 25.01 |
| 32.63 | bank1 | mud_04.ogg | -12 | the tax collector comes down the bank (planned footfall) | 32.63 |
| 33.27 | bank2 | mud_14.ogg | -12 | the tax collector comes down the bank (planned footfall) | 33.27 |
| 33.87 | bank3 | mud_04.ogg | -12 | the tax collector comes down the bank (planned footfall) | 33.87 |
| 34.48 | foot1 | water moving through 3.wav | -16 | the tax collector steps down into the water beside Jesus | 34.48 |

## Places (beds)

| From | To | Source recording | Level | What |
|---|---|---|---|---|
| 1.82 | 20.92 | Epic_Stock_Media_-_Public_Spaces_-_Storm__WATRLap_Summer_Tennessee_Lake_Dock_Water_Ripples_Wake_Wave_Gentle_05_Distant_ESM_CPS.flac | -20 | the slow river: small ripples at the bank |
| 1.82 | 20.92 | 2453_sounds_of_the_river_and_birds.flac | -25 | the moving river, farther out |
| 1.82 | 20.92 | bed.countryside-1.wav | -26 | a light cold wind in reeds and grass |
| 4.20 | 17.50 | walla.sparse-1.wav | -30 | a few low voices far back on the bank (before the turn only) |
| 20.92 | 22.20 | bed.lakeshore-2.wav | -18 | under the water: the same river, muffled |
| 22.20 | 35.00 | Epic_Stock_Media_-_Public_Spaces_-_Storm__WATRLap_Summer_Tennessee_Lake_Dock_Water_Ripples_Wake_Wave_Gentle_05_Distant_ESM_CPS.flac | -20 | the river comes back, clear and near |
| 22.20 | 35.00 | 2453_sounds_of_the_river_and_birds.flac | -25 | the moving river |
| 22.20 | 23.16 | bed.countryside-1.wav | -27 | the wind; it eases as the sky opens |
| 29.35 | 35.00 | bed.countryside-1.wav | -31 | a breath of wind in the reeds in the new light |

The beds thin by 9 dB from 21.75 to 22.17 s (before "but the sky opens") and by 5 dB before "He went in". A room tone made from filtered noise (about -64 dBFS in the premix) runs under everything: the only synthetic sound.

## Stand-ins (no true recording on this PC)

- **Dove's wing beats:** two light cloth moves, one on each drawn downstroke (24.25, 24.67, 25.01 s).
- **Wading:** "water moving through" (an arm or object through water), one per planned footfall.
- **Under the water:** small lake waves with everything above 900 Hz taken off; not an underwater recording.
- **Water closing over His head:** "water sinking 2" (an object sinking), not a person.
- **Water off John's hand and off Jesus:** a small splash and a poured liquid.
- **Wet hair cloth and the cloak:** dry clothes being ruffled.

True to the picture: the pour (a real small pour), the body lowered into water (a real person getting into a bath), mud steps, river, wind in grass.
