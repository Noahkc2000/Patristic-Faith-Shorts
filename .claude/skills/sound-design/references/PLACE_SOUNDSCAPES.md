# Place soundscapes (generated from `src/engine/sound/WorldSounds.ts` SOUNDSCAPES — change the code, then this table)

How to read it:
- **beds** = the place bed. An hour in brackets swaps it.
- **space** = the reverb.
- **walla** = whether crowd voices are allowed. The level comes from `planDensity` (quiet → none; sparse / medium / busy; mood `tense` → `walla.tense`; `sacred` / `intimate` → −4 dB).
- **surface** = which `step.*` slot people's feet use.
- **ambient spots** = off-screen life per minute (calls wait for narration pauses). Extra spots per hour are shown after the dot.

| Place | Beds | Space | Walla | Surface | Ambient spots | Note |
|---|---|---|---|---|---|---|
| cityStreet | bed.town.day (night: bed.town.night; dusk: bed.town.day) | street | yes | stone | bird.sparrow 3/min, vox.dog 0.6/min, carpentry.far 0.8/min, pottery.clink 1/min · {"dawn":[["vox.rooster",1.2],["bird.sparrow",4]],"dusk":[["bird.swift",3]],"night":[["vox.dog",1]]} |  |
| market | bed.town.day | street | yes | stone | pottery.clink 3/min, wood.knock 2/min, bird.pigeon 2/min, vox.hen 1.5/min, vox.donkey 0.4/min, vox.sheep 0.6/min | Markets are the loudest everyday place — and still: the walla never wins over the narrator (−19 LU busy). |
| cityGate | bed.town.day | courtyard | yes | stone | vox.donkey 0.5/min, vox.camel 0.3/min, bird.pigeon 1/min, wood.knock 1/min |  |
| harbour | bed.sea | lakeshore | yes | stone | bird.gull 4/min, rope.creak 2/min, boat.creak 2/min, water.slap 3/min |  |
| shore | bed.lakeshore | lakeshore | no | sand | bird.gull 3/min, water.slap 2/min · {"dawn":[["bird.gull",2]],"night":[["bed.night.insects",0]]} |  |
| lakeBoat | bed.lakeshore | openField | no | wood | boat.creak 4/min, water.slap 4/min, rope.creak 2/min, bird.gull 1.5/min |  |
| village | bed.village.day (night: bed.night.insects) | courtyard | yes | dirt | vox.hen 2/min, vox.goat 0.8/min, bird.sparrow 3/min, vox.dog 0.5/min · {"dawn":[["vox.rooster",1.5]]} |  |
| well | bed.village.day | openField | yes | stone | vox.sheep 1/min, bird.sparrow 2/min |  |
| fieldRoad | bed.countryside | openField | no | dirt | bird.lark 2/min, bird.kite 0.4/min |  |
| pasture | bed.countryside | openField | no | grass | vox.sheep 3/min, vox.goat 1/min, bird.lark 1.5/min |  |
| wilderness | bed.desert.wind | openField | no | sand | bird.kite 0.5/min, bird.raven 0.4/min | Emptiness is the meaning: wind, and one far bird — nothing else. |
| hillside | bed.countryside | openField | yes | grass | bird.lark 1.5/min, bird.sparrow 1/min |  |
| templeCourt | bed.interior.large, bed.town.day | largeHall | yes | stone | bird.pigeon 3/min, vox.sheep 0.8/min, vox.cattle 0.3/min |  |
| houseInterior | bed.interior.stone | stoneRoom | no | stone |  | Interiors live through ROOM TONE + the outside heard through the door (a far bed −8 dB, low-passed). |
| courtyard | bed.village.day | courtyard | no | stone | vox.hen 1.5/min, bird.sparrow 2/min |  |
| synagogue | bed.interior.large | largeHall | no | stone |  |  |
| palace | bed.interior.large | largeHall | no | stone | metal.armour 0.5/min |  |
| garden | bed.garden.dawn (night: bed.night.insects) | openField | no | dirt |  | Gethsemane is night: insects and a breath of wind; nothing else under the prayer. |
| tombGarden | bed.garden.dawn | openField | no | dirt | bird.sparrow 0.8/min | Resurrection morning: the hush IS the sound. One bird at a time, long gaps. |
| golgotha | bed.countryside | openField | yes | dirt | bird.raven 0.4/min | Use walla.tense, never festive walla. When He dies, the walla stops (Silence Rule). |
| battlefield | bed.battle.camp | openField | yes | dirt | metal.armour 2/min, bird.raven 0.5/min |  |
| nightTown | bed.town.night | street | no | stone | vox.dog 1/min |  |

## Choosing and adjusting
- **Hour:**
  - dawn → a rooster in towns and villages, sparse birds in gardens
  - dusk → swifts over towns (missing file: see LIBRARY.md)
  - night → `bed.town.night` / `bed.night.insects` and a far dog; no birds
- **Weather:**
  - `weather: 'rain'` adds `bed.rain`
  - `'wind'` adds the wind bed
  - `'storm'` REPLACES the place bed with `bed.storm`
  - In a storm, drop the walla by hand: pass a `quiet` density for that shot.
- **Mood:**
  - `sacred` / `intimate` lowers walla 4 dB
  - `tense` swaps in `walla.tense`
  - `quiet` density = no walla, and ambient spots drop to 35 % of their rate. In an empty place the emptiness IS the sound (wilderness, tomb garden).
- **Interiors:** room tone + the room's space. Hearing the outside through the door is NOT automatic yet. For now, play the outdoor bed file (`public/sfx_lib/world/<bed>-1.wav`) yourself, about 8 dB under its normal level, with an LPF of about 3 kHz in the final mix. Building it into planSound is on the to-do list. Never a full outdoor bed indoors.
- **Two places in one shot** (a doorway looking out): the same by-hand recipe: the near bed, plus the far bed about 8 dB down with a 3 kHz LPF.
- **Place not listed:** pick the nearest kind, override `space` and `surface`, and add `actions` for what is special. Then add the kind to `SOUNDSCAPES` and to this table.

## Region notes (Judea / Galilee, 1st century)
- **Birds that belong:** house sparrow, rock dove/pigeon, swift (spring–summer), crested lark, hooded crow / raven, black kite, gulls on the lake.
- **Animals:** donkey (the everyday animal), sheep and goats (mixed flocks), hens, oxen at the plough, camels on trade roads, Roman horses only with soldiers or officials.
- **Not in the region:** loons, American robins, kookaburras, tropical birds, wolves howling in towns, cicada walls in a winter scene. Check every bird bed for out-of-place species (the index notes the recording place when the source gives it).
