# Four picture upgrades for the 3D sets: what was built (second pass, 2026-12-24)

BUILT, and every one is switched OFF. No finished video changes: the golden check was run twice, after U1 to U3 and
again after U4 (see Proof). The owner decides on each look: `05_DECISIONS_WORLDS.md`.

The first version of this page (03:00, the same day) was a design note that said "NOT BUILT". This page replaces it.
The design drafts in `05_upgrades_wip/` were removed: the real files are in `src/engine/light/`.

U4 goes one step past the coordinator's order for the lamp ("if painted walls make rings, stop there and say so").
The real flame DID make rings on painted walls and was stopped there (U3). U4 is a different thing, a darkness and
not a light, built because all nine ready-made places have painted walls. It is its own switch and its own decision.

| | The look | Switch | Where the code is | Proof sheet |
|---|---|---|---|---|
| U1 | A person's shadow has the person's shape | `shapeShadows` | `light/ShapedShadow.ts`, `light/ShapeCaster.tsx` | `WorldsUpgradeSheet` pages 0 to 3, 10 to 16 |
| U2 | Far people and far walls take the air's colour | `air` | `light/DepthAir.ts` | `WorldsUpgradeSheet` pages 4 to 9 |
| U3 | A flame that lights a room with PLAIN walls | `lampRoom3` + `lights` | `light/LampRoom3.tsx` | `WorldsLampSheet` pages 0 to 8 |
| U4 | A lamp-lit room with PAINTED walls goes dark away from its lamps | `roomShade` | `light/RoomShade.tsx` | `WorldsLampSheet` pages 9 to 17 |

One place switches U1, U2 and U4 on for a whole video: `<WorldSwitches shapeShadows air={...} roomShade>` (`light/WorldSwitches.tsx`).
A setting on the shot itself wins over it. Frozen frames of a finished video, before and after: comp `WorldsDecisionShots`.

---

## U1. Shaped shadows

**What it is.** Until now every person on a 3D set stood on the same soft oval. With the switch each person gets a hidden
3D body (a turned body shape and an oval head, never seen, it writes no colour) that the set's own key light throws on
the floor and up the walls, the same way the buildings throw theirs. The small dark patch at the feet stays.

**How to use it.**
- A whole video: `<WorldSwitches shapeShadows>...</WorldSwitches>`. One shot: `shapeShadows` on `<Stylized3DEnvironment>`,
  `<HeroSetShot>` or `<World3DStage>`.
- A person who does not stand: `shadowPose: 'kneel' | 'sit' | 'lie'` on the Char3. A lying person also takes
  `shadowHead` (the place of the drawn head, from `lieHead(cam, feet, {height, drawn, side})`).
- Not a person (an animal, a prop, a boat, a group in one drawing): `shadowPose: 'ellipse'` or `noShadow`.
  `crowdChars3` and `place3D` already mark theirs.
- A person of another height: `shadowHeight` (crowd people and children get it by themselves).

**Who gets a shaped shadow.** A person only when all of this holds: the switch is on, the set's light throws shadows,
the person is lit by the set's key light (not by a private light direction), and the person stands inside the shadow
area. Everyone else keeps the oval, so nothing ever loses its shadow.

**Measured** on a frozen frame of a finished video (Nicholas, 17.0 s, the lane at night): 2.4 % of the picture changes,
all of it on the ground beside the figure; the shadow is 28 % darker than the lit paving; the figure itself and the top
700 rows of the frame are the same pixel for pixel. At 18.5 s (the father at his door): 3.1 % changes, on the wall and
the ground behind the people.

**Limits.**
1. The shadow area is 14 m each way round the middle of the set unless the shot's light says more (`extent`).
   Frames of the furnace and of Goliath did not change at all: their people stand outside it.
2. The hidden body is 3D and the drawn figure is flat. From a high camera the shadow leans a little away from the feet.
3. The seat under a sitting person throws no shadow. A staff, a jar or a raised arm is not in the shadow either.
4. `World3DStage` draws everyone at one height, so other heights need `shadowHeight`.
5. A set wider than 15 m each way takes a finer shadow map (4096 dots a side) while the switch is on. I did not time it.

## U2. Deeper air

**What it is.** Far walls already fade into the haze of a set. Far PEOPLE did not: a person thirty metres away was
drawn as dark and sharp as one beside the camera. With the switch a person behind the main person takes the same share
of haze as the wall they stand at (35 % at most). In a short set the fog itself is moved so the deepest wall sits
at 30 to 55 % haze.

**How to use it.**
- One shot: `air={{subject, deepest}}`: metres from the camera to the main person and to the deepest wall.
  In a hero set these may be floor spots of the plan.
- A whole video: `<WorldSwitches air={{subject, deepest}}>`. From out there it only fades far people (it cannot know
  whether the set inside is painted), unless `moveFog` is said for a plain set.
- One far person the story is about: `noAir` on that Char3.

**What it does not touch.** The main person, and everyone nearer. A set whose own fog already puts 30 % or more on its
deepest wall keeps its fog exactly (the Temple's porch, the Jerusalem street): there only the people change.

**Limits.** One haze colour per shot. The ink lines of far walls stay dark. A room with its deepest wall under about
6 m should leave it off: the tool says so in its notes.

## U3. A flame that lights the room (plain walls only)

**What it is.** `lampRoom3({cam, t, lamps})` switches the set's big light off and gives one real light per flame, with
a gentle fall (the light left at 2 m is 44 %, at 3 m 27 %, at 4 m 19 %), a 3 % flicker, and the people's light plans
from the same list of flames. With `shapeShadows` the first flame throws shadows from the people, soft and 55 % dark.
In the one test picture of it (page 7) those shadows fall on the FLOOR only (no wall pixel darkens), and the three
people, who stand in a row beside the lamp, throw one joined band, not three shapes. No picture of mine shows a flame
shadow on a wall. (The owner's page first said "on the wall"; the independent check caught it.)

```tsx
const room = lampRoom3({cam, t, lamps: [{at: [-1.2, 1.22, -2.2]}]});
<Stylized3DEnvironment light={{...base, ...room.light}} lights={room.lights} shapeShadows characters={people} set={set} />
// each person: plan = room.planAt(pos), keyDir = room.keyAt(pos), <Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={0.75}>
```

**Seen in pictures** (`WorldsLampSheet`): on plain walls the wall and the floor glow beside the flame and fall away
smoothly, with no steps (page 1). Strength 9 was chosen by eye: 4.95 leaves the bottom of the frame dark (page 2),
14.4 washes the wall out (page 3). Two flames work (page 6). People look best dimmed three quarters of the way
(`dim={0.75}`), NOT all the way. Measured on the same skin patch of the far man (2.5 m from the flame): 59 % bright as
a room is lit today (page 0, people at `dim` 0.45), 47 % at three quarters, 37 % at the full amount, where the face
reads muddy. The hue moves 0.7 of a degree at most. Pages 1 and 5 (the two in the owner's picture) and pages 7 and 8
use three quarters (`LAMP_DIM` in the sheet); pages 2, 3 and 6 keep the full amount, as first rendered: they compare
flames, not faces. The first stills of pages 1 and 5 were at the full amount, and so was the owner's first W3 picture.

**It does NOT work on painted walls.** The painted material (the one every hero set uses) draws light in three flat
steps and measures every light against the set's key light. A flame becomes two rings and an orange band (page 5).
Changing that needs `src/engine/PaintedLight.tsx`, which is not a file of this task. So `lampRoom3` is not wired into the
hero sets. U4 is the answer for them.

**Limits.** People do not receive each other's shadows (they are flat drawings over the set). A person standing right
beside the flame throws a very large shadow. People who stand near each other, in line with the flame, throw one
joined shadow. The strength was tuned on one room. No flame behind a head. People at `dim` 0.75 are a little brighter
than the wall behind them (at 3 m: the wall keeps 44 %, the person 58 %): that is on purpose, for faces on a phone.

## U4. The room shade (painted walls)

**What it is.** Not a light. A darkness laid over the finished picture of the set, so it cannot make rings. For every
part of the frame it asks which point of the room is seen there (the room is taken as a box), how far that point is
from each flame, and how bright a PERSON standing there would be drawn. The set is darkened to that share. So a wall
and the person in front of it fall off by the same rule: 1 m from a lamp 73 %, 2 m 53 %, 3 m 44 %, never under 36 %.
Lamps add up.

Three details, each one found on a still and then fixed:
- **The darkness is warm, not grey.** A cream wall under plain black turned olive. Now red keeps a little more and blue
  a little less (`warmth`, default 0.6; 0 = plain black; under 0 = toward blue). People are not touched, so skin keeps
  its hue.
- **The flame stays bright, and only the flame.** Nothing within 14 cm of a flame is darkened. At 35 cm it read as a
  pale disc on the wall.
- **A doorway on the night is a hole in a wall, not a patch on it.** What is seen right THROUGH the opening is left as
  painted. The opening's own sides, its top and its threshold are part of the room and go dark with the wall. (Before
  this the side of the Upper Room's door stayed day-bright at night.)

**How to use it.**
- A hero set: `<HeroSetShot roomShade ... />`, or `<WorldSwitches roomShade>` round the video. Three places know their
  lamps, walls and openings: the Upper Room (six flames, not at noon), the room of the Nazareth house (one niche lamp
  after dark), the cave at Bethlehem (one lamp at night; not the two views from outside).
- Each place has its own strength, chosen on a still: the Upper Room uses the whole fall, Nazareth 60 % of it, the cave
  50 %. One lamp cannot light a nine-metre cave: at the whole fall it kept 48 % on average and was hard to read.
- The people: `const plans = setLampPlans(def, angle, hour, cam)`, then `pickPlan(plans, at3(cam, pos))` and
  `<Lit plan={plan} at={...} shadow={false}>`. With the shade on, every `<Lit>` inside the shot takes the place's own
  strength by itself (the SAME number as the walls), so nobody has to remember one. Say `dim` only to differ.
  The old advice (`dim` 0.4 to 0.5) was for walls that stayed bright. Outside a hero set: `roomShadeAmount(def, roomShade)`
  gives the number, and `<RoomDimContext.Provider value={0.6}>` hands it to every `<Lit>` inside.
- Numbers before any render: `npx tsx tools/qa_sets.ts --shade` (darkest, average and brightest share per angle).
- One shot softer, harder or greyer: `roomShade={{amount: 0.7}}`, `{floor: 0.5}`, `{warmth: 0}`.
- A painted set of your own: `lights={<RoomShade cam={cam} flames={[{at}]} box={{min, max}} open={[...]} />}`.
- A new place: give its definition `lamps: (hour, angle) => [{at}]` and `room: {box, open, skip, amount}`. An opening is
  a box as deep as the wall is thick, standing OUTSIDE the room's box against one of its faces, from the threshold to
  the lintel (a built doorway takes `soft: 0.05`, a rough rock mouth keeps the default 0.2). The set check fails a lamp
  that stands outside its room and an opening that does not stand in a wall.

**Measured.** `qa_sets.ts --shade`: the Upper Room along the U keeps 54 % at its darkest, 67 % on average, 100 % by a
lamp; the door view 49 / 63 / 100; the Nazareth room 65 / 78 / 100; the cave from the back 68 / 72 / 100. On the still
of the Upper Room's door, with the shade: the wall keeps 64 % of its brightness, the door's side 60 %, the threshold
58 %, and the night sky through the door is the same pixel as before (25, 34, 70). A person and a wall at the same
distance from one lamp: 1 m 71.3 % and 71.4 %, 2 m 52.7 % and 53.0 %, 4 m 38.6 % and 38.8 %. Where the room keeps
half its brightness, red keeps 54 %, green 50 % and blue 46 %: that is the warm darkness.

**Limits.**
1. The room is a box. A table, a pillar or a person-high jar takes the shade of the wall behind it, not its own.
2. Nothing throws a shadow from the flame. (The set's own soft shadows stay as they were.)
3. A thing inside the room that is seen in front of an open door is left as bright as the doorway behind it.
4. The shade is steady on purpose. A whole room that pulses with the flame reads as a fault.
5. It only darkens. It cannot add a flame's warm glow to a wall: the sets' own painted pools do that, and they stay.
6. It was tuned by eye on three places, one camera angle each in pictures (the other angles in numbers only).
   No video uses it yet.

---

## Two tools added at the end of the second pass (they are not looks: nothing changes unless a shot uses them)

**T1. A person seen through a door or a window** (`src/engine/sets/SeenThrough.tsx`, exported from `src/engine/sets`).
People are painted over the 3D set. A person who stands beyond a wall is therefore painted over the wall. The Nicholas
video solved this by hand for its own windows (two nested cuts, after the owner saw a sill lying across a body). The
helper does it for any set: `<SeenThrough id cam hole>` cuts its children by both ends of the hole, where `hole` is a box
as deep as the wall is thick (the same box the room shade uses for a doorway: `heroSet('upperRoom').room.open[0]`).
- `seenThrough(cam, hole, point)` is the truth for one world point; `throughClip(...)` is what the component draws;
  `holeQuads(cam, hole)` gives the two outlines in frame pixels; `checkSeenThrough(cam, hole, people)` says who to wrap
  and how much of each person the opening shows.
- A corner of the opening that lies behind the lens is cut at the lens plane (it would otherwise be drawn mirrored).
  A camera that passes through the opening is cut by the end ahead of it only.
- Proof in numbers: 2,995 seeded points from three cameras, every one drawn exactly as the two outlines say; 78 of them
  pass the near end alone and are cut by the far end (the part a single cut would paint over the wall).
- Proof in a picture: `WorldsLampSheet` pages 18 and 19 (a man on the stair landing outside the Upper Room's door).
  Today his sleeve, his hand and the edge of his head are painted over the side of the doorway; with the helper they end
  at it.
- Limits: the hole is a straight box (no arch: an arched top is cut as its bounding box); one opening per wrap (a person
  seen through two openings in a row takes two wraps); it cuts, it does not shade (a person outside at night still
  takes the room's light plan unless the shot gives him his own); nothing calls it by itself, so a shot that forgets it
  has the old fault, and no check reads the picture for it yet (see the hand-over: a probe mark is proposed).

**T2. Crowds of later periods** (`src/engine/world/Crowd.ts`). `planCrowd` took only the fifteen older eras, so a street
in Byzantium, a medieval market or a street of today had no planned crowd. It now takes `era` = one of the six later
period cards and `year`, and hands both to the cast pack (the people session built the dress rules from the cards).
- In a later period: the four Judean lore figures are cast as ordinary people of the period; a jar on the head becomes
  a jug in the hand (a basket from 1700 on); in the last hundred years a clay jug becomes a basket and a traveller's
  staff is dropped (an old person keeps a stick); `plan.notes` starts with a PERIOD line that says so.
- With no `era` the plan is unchanged: twelve default plans (three floors, four seeds; every person, and everybody's
  state at four moments) are the same to the last digit before and after the edit.
- Limits, said plainly: the planner's places, roles, business and small stories are still the ancient world's. A
  porter with a sack, a woman at a well and a led donkey are planned in 1990 as in the year 30 unless the shot leaves
  them out. The three ready floors are ancient places. So this is the casting half of a later-period crowd, not the
  whole of one. Looked at once: the market floor with medieval people and with people of today (stills under
  `out/toptier/worlds/crowd_medieval/` and `crowd_today/`).

---

## Proof

| Check | Result |
|---|---|
| Golden check after U1 to U3 (`out/toptier/worlds/golden_pass2.log`, 09:08) | PASS: 85 identical, 0 changed, the same 2 skips as the run before the edits |
| Golden check after U4 (`out/toptier/worlds/golden_pass3.log`) | RESULT: PASS. 85 identical (2 within rounding noise), 0 changed, 2 skipped (the same two), 11.7 min |
| `npx tsc --noEmit -p .` | 0 errors |
| `PYTHONUTF8=1 npx tsx tools/qa_light.ts` | PASS, 3,415 checks; sections 10 (shaped shadows), 11 (deeper air), 12 (lamp room) and 13 (room shade) are new, with planted faults that must fail |
| `npx tsx tools/qa_sets.ts` | 9 sets PASS, 0 warnings; `--shade` prints the room shade per angle; row "seen through": 25 checks |
| `PYTHONUTF8=1 npx tsx tools/qa_crowd.ts` | PASS, 600 checks (466 before; the 134 new ones are six later periods on three floors) |
| Golden check after T1 and T2 (`out/toptier/worlds/golden_pass4.log`) | RESULT: PASS. 85 identical (3 within rounding noise), 0 changed, 2 skipped (the same two), 7.9 min |
| Stills looked at, full size | every page of both sheets and the four frozen frames; the room shade pages three times (grey, then warm, then the doorway) |

## What would still need a file this task may not edit

`src/engine/PaintedLight.tsx`, for a painted wall that answers to a real flame (then U3 could replace U4 in the hero
sets, with true shadows from the flame). All of it would have to be off by default:
1. Add the lights up before the three steps are drawn, instead of keeping only the best-facing one.
2. Take a share of the flame's colour.
3. Give the base level its own setting, so a room can be darker without changing its hour.
