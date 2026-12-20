# 18b. Hero sets: nine places ready to film in

Ultra Upgrade task T18, built 2026-12-19. Research: `18_HERO_SETS_RESEARCH.md` (same folder, 73 sources).
Everything here is **opt-in**. No finished video changes (golden frames checked).

Code: `src/engine/sets/`. Self-test: `npx tsx tools/qa_sets.ts`.
Sheet: composition `HeroSetSheet` (props `set`, `angle` 0-4, `hour`, `people`, `card`).
One row of five pictures for a place: `bash tools/render_set_sheet.sh <setId>`.

---

## 1. The idea in plain words

Before this task every video built its places from nothing. That cost days, and the same place looked different in
every video. Cameras were placed by eye, so most shots ended up at eye level, straight on.

Now there are **nine places that are already built, researched and checked**. Each one comes with:

1. **Five saved camera angles.** Each angle has a name, a size (wide, medium ...), a height (low, eye, high), a reason
   why it exists, a gentle camera move, and the spot where the main person stands. The five are always different sizes
   and heights, so a video that uses a set gets variety for free.
2. **The hours it can be filmed at** (dawn, noon, golden, night, lamp, storm ...). One hour per shot, so every window,
   sky and shadow agrees.
3. **Named spots on the floor** where people can stand or sit.
4. **An accuracy card**: facts with a confidence letter (A = found or written, B = good evidence, C = our
   reconstruction), the traps to avoid, and the places where scholars disagree and which choice the set draws.

A place is a description, not a film. A video picks a place, an angle and an hour, and puts its own people in.

---

## 2. The nine places

| id | Place | Angles (in order) | Hours (first = usual) |
|---|---|---|---|
| `nazarethHouse` | A village house and yard, Nazareth | the courtyard, at the low doorway, the workbench (low), down from the roof, inside the one room | golden, dawn, noon, night, lamp (the room: lamp, night, dawn) |
| `bethlehemCave` | The cave stable, Bethlehem | from the back, by the ox, the manger (insert), outside at night, the shepherds' view | night, dawn |
| `upperRoom` | The upper room, Jerusalem | along the mats, over a shoulder, from high, from the door, the foot washing | lamp, noon |
| `galileeShore` | The lake shore at Capernaum | from the water's edge, from the pier, from a boat, from a roof, by the nets | dawn, golden, noon, storm, night |
| `synagogue` | A village synagogue, Galilee | from the benches, the reader (low), between the columns, the scroll, from the door | noon, golden |
| `cityStreet` | A stepped street in Jerusalem, below the Temple Mount | up the steps, from inside a shop, at the paving, from a roof, under the great arch | golden, noon, dawn, storm |
| `templeCourts` | The Temple courts, Jerusalem | the barrier and the rise, Solomon's Porch, below the fifteen steps, from the high corner, among the tables | golden, noon, dawn, storm |
| `golgotha` | Golgotha, outside the wall | from the road, at the foot of the cross (low), level with the beam, the city behind (high), the women at a distance | noon, storm, golden, dawn |
| `gardenTomb` | The garden tomb | the garden, at the low door, the stone (low), the rock face (high), from inside looking out | dawn, golden, night, grove (inside: dawn) |

Print any card: `npx tsx tools/qa_sets.ts --card <setId>` (facts, traps, choices, angles and their reasons).

---

## 3. How to use a set in a video

```tsx
import {heroSet, HeroSetShot, angleOf, presetFor, hourFor} from '../engine/sets';
import {paintedCharLight} from '../engine/PaintedLight';

const SHORE = heroSet('galileeShore');

<HeroSetShot def={SHORE} angle="water" hour="dawn" t={t} t0={shotStart}
  characters={(cam, a) => {
    const light = paintedCharLight(presetFor(SHORE, 'dawn', a), cam);      // the people are lit by the place's own light
    return [
      {id: 'peter', pos: a.subject,          render: (p) => <LampRig {...p} look={...} t={t} light={light} formLight />},
      {id: 'andrew', pos: SHORE.spots.nets,  render: (p) => <LampRig {...p} look={...} t={t} light={light} formLight />},
    ];
  }} />
```

- `angle` is the angle's id or its number. `hour` must be one the place (or that angle) allows; a wrong hour stops the
  render with a message that lists the allowed ones.
- `t0` is when the shot began. The saved angle makes its own gentle move from there (never a frozen camera).
- `camera` lets a video use its own camera inside the place. Keep it inside the floor limits (`def.bounds`).
- People stand at `a.subject`, `a.second`, or any `def.spots.<name>`. Positions are in metres on the floor plan.
- `options` (for example `GARDEN_TOMB.options.stone`, `SYNAGOGUE.options.stone`) are set by the video before the shot.

**A place can be re-lit.** `def.over` holds the light for each hour. A video may pass another hour, or change the
preset for its own colour key. Proof pictures: section 7.

---

## 4. Rules that came out of building them

1. **Anything a person stands BEHIND goes in the set's `Front` piece.** The 2D people are always drawn over the 3D
   set. A table, a counter, a column, the edge of a boat: if a person is behind it, it must be drawn again in `Front`
   (and the angle marked `fg: true`), or the person will stand on top of it.
2. **The frame is tall and narrow.** At a normal lens the picture is only about 32 degrees wide. Put the main person
   within about 14 degrees of the middle of the view, or they are off the side. The self-test catches this.
3. **A low camera that looks up cuts people off at the knees.** Stand the person on the steps, or further away.
4. **Indoor walls, ceilings and beams cast no shadow** (`shadow={false}`), or they stripe the room. Raise the
   preset's `shadowVal` (0.56-0.68) so the unlit wall is not black.
5. **Lamp light is painted on, as pools of light** (`LightPool`), because the painted material has one key light.
   On bumpy rock use `through`, and hide that pool in views from the other side of the wall.
6. **In a cave, turn the warm edge down** (`termAmt` about 0.1) or the rock gets orange blotches. Aim the key light AT
   a bumpy face, not across it, or it looks like camouflage.
7. **Small round things get a thin outline** (`Lathe` with `hull` 0.006-0.012). The engine's thick outline is for
   columns and big jars.
8. **Far hills must span the whole width.** Their ends are cut square and show if they stop inside the view.
9. **One hour per angle when the light only works at one hour.** Solomon's Porch has its bars of sun only in the
   afternoon; that angle lists its own `hours`.
10. **The sun in the sky now sits where the light really comes from** (or off screen when it is behind the camera).
11. **A very large place needs three extra numbers per angle**: `origin` (the point of the plan that shadows are
    centred on), `extent` (how far round it shadows are cast) and `far` (how far the camera sees). Only the Temple
    uses them. Without them, shadows stop about 14 m from the middle of the plan and the view ends at 200 m.
12. **Columns are costly.** A long porch is drawn as one cut wall (`Arcade`) and gets real columns only near the
    camera, for the angles that are inside it.
13. **In a street, the sun shines DOWN the street, not across it.** Lit from the side, the walls shade the whole
    floor and the paving reads as a flat grey slab. Raise `shadowVal` to about 0.58 so the shaded row of shops is
    not one dark shape.
14. **Each angle names its own spot for the second person.** A spot that works in one view hides that person behind
    the first in another view. The self-test cannot see this; look at the picture.
15. **Step back from a low door.** A person 1.5 m from the lens hides a doorway that is under a metre high. The
    tomb's door and stone views stand 4 to 5 m back.
16. **A high view shows what the camera stands on.** From a roof corner, half the picture was roof. Stand at the
    roof's inner edge, and give flat roofs a pale plaster colour, not dark wood.
17. **A wide view of a big place is still unless something lives in it.** Give it people, birds or smoke from the
    first frame (the living-world layer), or start the shot with the camera already moving.

---

## 5. The shared building kit (`src/engine/sets/Kit.tsx`)

Walls and floors: `Wall` (thickness, door and window openings, round arches, stone courses, Herodian drafted margins),
`Paving`, `Ground`, `Beams`, `FlatRoof`, `DoorLeaf`, `FieldWall`, `Lattice`, `BoxHouse` (a whole house in one piece),
`Arcade`, `Col` / `Colonnade` (plain, Doric, Corinthian), `HalfSteps`.
Living rock: `RockSheet` (a rock wall, with an optional cave mouth), `RockRoof`, `Heap`.
Light: `OilLamp`, `LampStand`, `LampNiche`, `Flame`, `LightPool`, `SmokeColumn`.
Furniture and vessels: `Vessel` (storage jar, water jar, amphora, cooking pot, stone jar, bowl, cup, juglet, basket,
basin), `ReedMat`, `Cushion`, `Bench`, `LowTable`, `Couch`, `Chest`, `Stool`, `Ladder`, `Trough` (a stone manger),
`BreadOven`, `HandMill`, `CisternMouth`, `FlatBread`, `Scatter` (straw, pebbles, chips).
Water and boats: `LakeWater`, `Boat3D` (the size of the boat found at Ginosar), `NetRack`.
Colours: `K`.

These are plain building pieces. The checked period PROPS (with an object card each) are task T19.

---

## 6. What the research changed, and questions for the owner

The research found places where our older notes (`src/lore/02`, `04`, `06`) disagree with the evidence. **Nothing in
the older notes or the finished videos was changed.** The new sets draw the better-supported choice and say so on
their cards.

| Topic | Older note or rule | What the evidence favours | What the set draws |
|---|---|---|---|
| The stone at the tomb | A rolling disc (owner approved, 2026-12-10) | A squared plug stone (over 98 % of tombs) | The disc. `GARDEN_TOMB.options.stone = 'plug'` gives the plug. **Owner to choose.** |
| The Last Supper | Roman couches (triclinium) | Mats and cushions in a U on the floor | Mats and cushions. **Owner to confirm.** |
| The barrier in the Temple | 1.5 m | About 0.8 to 1.5 m | 1.3 m |
| The stepped street | "Herodian" | Paved under Pontius Pilate | The same look; the card says Pilate |
| The cave at Bethlehem | Treated as certain | A tradition from the 100s (B-C, not A) | The cave, marked as tradition |
| Capernaum's synagogue | The white one | The white one is later; the 1st-century one below it is basalt and disputed | Basalt (`options.stone = 'limestone'` for the later one) |

---

## 7. Checks and proof

All run on 2026-12-19, on the finished build.

| Check | What it looks at | Result |
|---|---|---|
| `npx tsx tools/qa_sets.ts` | every place has 5 or more angles, 3 or more camera heights and sizes, a reason for each angle, people inside the frame and clear of the bottom band, an accuracy card with sources and traps, no two angles nearly the same | PASS: 9 places, 0 failures, 0 warnings |
| `python .claude/hooks/code_check.py` | the scene-code rules, on all 12 new files | PASS on every file |
| `GL=angle node tools/qa_golden.mjs` | the finished videos, frame by frame | PASS: 75 frames identical (2 within rounding noise), 0 changed. The opt-in edits to the shared engine and to the Moment video's set changed nothing |
| `python tools/qa_values.py` | the squint test (light and dark shapes) on one key still per place | PASS on all 9. It warns that the test people are not more colourful than the walls: true, because a proof sheet has no focus colours or focus vignette. A real shot adds both |
| `python tools/qa_motion.py` | a 6 second clip of two angles | Upper room: PASS. Temple high view: no jumps, but it reports the first second as still (see the note below) |

**Note on the still first second.** A place with no one in it does not move. On the proof clip of the Temple high view
the camera eases into its move, the two test people are 40 px tall, and only the altar smoke drifts, so the first second
reads as a frozen picture. This is a rule for real shots, not a fault in the place: **a wide view of a big place needs
its life from the living-world layer** (people walking, birds, smoke) from the first frame, or a move that has already
started when the shot begins.

**Proof pictures** (not saved to GitHub; they are on this PC):
- `out/ultra/t18/final/places_1to5.png` and `places_6to9.png`: all nine places, five angles each (45 views).
- `out/ultra/t18/final/second_hour.png`: the shore in a storm, the upper room at noon, the street at noon. The same
  places, re-lit by changing one word.
- `out/ultra/t18/final/<place>_row.png`: each place on its own, larger.
- `out/ultra/t18/clips/upperRoom_along.mp4`, `temple_pinnacle.mp4`: two moving clips.

**What the by-eye review found and fixed** (each one is now a rule in section 4):
- A street lit from the side had its whole floor in shadow. The sun was turned to shine down the street.
- The second test person stood exactly behind the first in three views. Each angle now names its own second spot.
- The Temple seen from a roof corner showed mostly roof. The camera moved to the roof's inner edge.
- The painted sky put the sun on the wrong side of the picture. The sun is now placed where the light really comes from.
- The tomb door and stone views were so tight that the person hid the door. The camera stepped back 2 m.
- The altar smoke was too faint to see from far away. It is stronger in the far view only.

---

## 8. Honest limits

- **The people are 2D and face the camera.** A view from behind someone, or people reclining at the supper, needs
  poses the rig does not have yet (turned views wait for the owner's yes; reclining is not built). The high view of
  the upper room shows the room; it cannot yet show thirteen people lying round the mats.
- **Outside views of indoor places are flat colour.** Through a door or a window you see a plain bright or dark
  shape, not a street.
- **The city is not built.** The Temple and the street stand in haze and far hills. There is no model of Jerusalem.
- **The Temple is simplified.** The side gates, the chambers, the galleries of the Court of the Women, the great
  lampstands and the inside of the sanctuary are not built. The Royal Stoa is shortened. The warning slab has marks,
  not readable Greek.
- **The street's great arch is moved** so that it is in the view.
- **No crowds yet.** The sets are empty stages. The living-world planner (`planDensity`) says how many people belong,
  and task T22 will fill them.
- **Lamp light does not move across people as they walk.** It is painted on the walls and floor.
- **The shadows of very tall things are soft or missing** in the widest Temple view (one shadow map over 240 m).
- **Nine places is a start.** Still missing from the Tier 1 list: the Ark, Solomon's Temple, a grain ship, a prison,
  and a Roman governor's hall.
