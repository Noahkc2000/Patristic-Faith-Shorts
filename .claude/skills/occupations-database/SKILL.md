---
name: occupations-database
description: JOBS CHANNEL ONLY — the researched database of 37 iconic, gruelling historical and modern occupations for "what it was actually like to work as X" videos. Every job has the same 4 attributes (signature movements & posture; tools & props with real sizes, weights and physics; wardrobe, gear & "the look"; environment & atmospheric hazards) plus the animation commands it uses, period traps / myths and an all-ages note. Load it whenever a Jobs script or idea names an occupation, when the owner says "animate a scene about [job]", and before designing any worker, tool, set or hazard for the Jobs channel. Never for the Christian or Stickman channels.
---

# Occupations database (Jobs channel)
Owner, 2026-12-12: the Jobs channel covers historical and modern occupations. This is the look-up table. One card per
job, always in the same order, so a script beat can be turned into poses, props, sets and sounds without guessing.

## How to use it
1. Find the job below and open its file (search for `### <Job name>`).
2. Read all four attributes AND the **Period traps** line before you write a single scene. Myths are the best hooks
   ("the plague doctor's mask is from 300 years AFTER the Black Death"), but only when the card says they are myths.
3. Map every beat with the job's **Commands** line: `python3 tools/jobs_beatmap.py <script.txt> --job "<Job name>"`
   suggests commands per sentence (see `.claude/skills/animation-commands/`).
4. Lighting and particles: use the preset named in attribute 4 from `.claude/skills/wardrobe-and-environments/`.
   Weights → load class (`LOAD` in `src/jobs/engine/presets.ts`) from `.claude/skills/human-biomechanics-physics/`.
5. Every number or fact you SAY on screen: check it again and write the source in
   `jobs_channel/<video>/sources.md`. The cards are good starting points, not final citations ("~" means approximate).
6. All ages, always: danger is IMPLIED (a creak, a flinch, a cough, a far flash); never wounds, blood or a death on
   screen. Each card's **All ages** line says how.

## Index (37 jobs)
| File | Jobs |
|---|---|
| `historical-labor.md` | Pyramid hauler · Roman legionary / engineer · Stone mason · Blacksmith · Gong farmer · Tanner · Executioner (ask the owner first) · Chimney sweep & climbing boy · Ice harvester · Lamplighter · Knocker-upper · Cooper |
| `industrial-and-trades.md` | Coal miner · Victorian matchgirl · 1920s–30s skyscraper ironworker · Steam locomotive fireman · Textile mill worker · Lumberjack & river driver · Switchboard operator |
| `maritime-and-military.md` | Age-of-sail rigger · Lighthouse keeper · Mark V diver · WWII bomber crew · WWI trench stretcher-bearer / medic |
| `medical-and-science.md` | Plague doctor · Apothecary · Barber-surgeon · Victorian nurse · Modern surgeon |
| `modern-high-risk.md` | Saturation diver · High-voltage lineman · Wildland firefighter / smokejumper · Roughneck · Crab fisherman · Tunnel miner / sandhog · Astronaut (EVA) · 19th-century fire brigade |

The owner's required list is all here. Where the request named something that history gets wrong, the card says so:
"Tudor chimney sweep" → climbing boys were Georgian/Victorian (ended by the 1875 Act); "Medieval gong farmer" → the
best records are Tudor; "plague doctor" → 17th century, not the Black Death.

## Card format (copy it for a new job)
```
### <Job name> (<place, dates>)
1. **Movements & posture**: how they stand, walk, bend, lift; the work rhythm (beats per second); what tiredness does.
2. **Tools & props**: each tool with real size + weight; how it is held; how it moves (rebound, swing, slide, sag).
3. **Wardrobe & look**: layers and materials by period; how dirt/sweat/wear builds up on THIS job.
4. **Environment & hazards**: the place, the light preset, particles; the hazards and how to SHOW them for all ages.
**Commands:** /cmd · /cmd · …        ← tools/jobs_beatmap.py reads this exact line
**Period traps:** myths and anachronisms to avoid (the best hooks live here).
**All ages:** how to keep it safe and still gripping.
```
Rules for new cards: the `### ` heading and the `**Commands:**` line are required (the beat-map tool parses them);
research first (2+ sources), real numbers with "~" when approximate, at least one period trap, a light preset name.

## Commands referenced that don't exist yet
Some cards name a motion that the command library can only approximate today. Build each one ONCE when a video needs
it (protocol in animation-commands §"New command"): `slip` (a preset exists in `WORK_SPRINGS.slip` — no command yet),
`shovelFeed` (scoop → turn → flick, for firemen, loaders, stokers), `scrapeBeam` (two-handed push-away stroke: tanner,
cooper's drawknife reversed), a no-gravity variant of `climbLadder` (astronaut handrails, legs trailing), a vertical
chimney climb, a parachute landing fall, and a seated row-work loop (matchgirls, switchboard). Until then use the
nearest command listed on the card and say so in the beat map.

## Lighting presets named in the cards but not yet in wardrobe-and-environments
High Steel Daylight, High Altitude (daylight bomber — the existing Night Bombing Run preset is for night), Plague Grey,
Workshop Window, Rig Night, Night Fire, Overcast Rain. Add each to wardrobe-and-environments (hex values + code) the first time it's used.
