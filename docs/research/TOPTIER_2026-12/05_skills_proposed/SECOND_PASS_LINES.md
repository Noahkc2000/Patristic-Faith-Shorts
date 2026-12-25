# Lines for the skills, from the second pass of the worlds task (2026-12-24)

These are PROPOSED lines. Nothing under `.claude/` was written by this session. Each block says which installed skill it
belongs in and where. All four looks they describe are switched OFF until the owner says yes
(`docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`, looks W1 to W4). Until then the lines are true but nobody is
asked to use the switches.

---

## 1. painted-light, section 3 ("Code kit"), a new block after 3b

```
## 3c. Shadows, air and lamp rooms on the 3D sets (top-tier worlds, 2026-12-24; all OFF until the owner's yes)

SHAPED SHADOWS (look W1). `<WorldSwitches shapeShadows>` round a video, or `shapeShadows` on `<Stylized3DEnvironment>`,
`<HeroSetShot>` or `<World3DStage>`: every PERSON lit by the set's key light throws a floor shadow in the person's own
shape (a hidden 3D body per person: src/engine/light/ShapedShadow.ts, ShapeCaster.tsx).
- Anyone who is not standing says so on the Char3: `shadowPose: 'kneel' | 'sit' | 'lie'` (a lying person also takes
  `shadowHead` from `lieHead(cam, feet, {...})`).
- Anything that is not a person (an animal, a boat, a prop, a group drawn as one piece) says `shadowPose: 'ellipse'`
  or `noShadow`. `crowdChars3` and `place3D` already do.
- Before a render: `checkShapedShadow(...)` says when a shadow leaves the shadow area, leaves the picture or turns coarse.
- Limits: it works inside the set's shadow area (14 m each way round the middle unless `light.extent` is bigger; outside
  it the person keeps the soft oval); the hidden body is 3D and the drawn figure is flat, so from a high camera the shadow
  leans a little; a seat throws no shadow; a low sun throws a long shadow that can cross a face or the caption band: look.

DEEPER AIR (look W2). `air={{subject, deepest}}` on the shot (metres from the camera; in a hero set also floor spots),
or `<WorldSwitches air={{subject, deepest}}>`: far PEOPLE take the haze share of the wall beside them (35 % at most,
none up to the main person). A short set's fog is moved so its deepest wall sits at 30 to 55 % haze; a set whose own
fog already does that is left alone. `noAir` on a Char3 keeps one far person clear (someone the story is about).
In a small room (deepest wall under about 6 m) leave it off: `depthAir(...).notes` says so. Maths: light/DepthAir.ts.

A LAMP-LIT ROOM: two tools, chosen by the WALLS.
- PLAIN walls (matte or toon; a set built for one video): `const room = lampRoom3({cam, t, lamps: [{at: [x, y, z]}]})`,
  then `light={{...base, ...room.light}} lights={room.lights}`; people from `room.planAt(pos)` and `room.keyAt(pos)`
  with `<Lit dim={0.75}>` (never all the way: at the full amount a face 2.5 m from the flame is 37 % bright and reads
  muddy; at three quarters it is 47 %). With `shapeShadows` the first flame throws the people's shadows (soft, 55 %
  dark): on the floor, and people who stand in a row beside the lamp throw ONE joined band, so stage them apart.
  NEVER on painted walls: the painted material draws light in three flat steps, so a flame becomes rings
  (seen: comp `WorldsLampSheet`, page 5).
- PAINTED walls (every hero set) (look W4): `roomShade` on `<HeroSetShot>`, or `<WorldSwitches roomShade>`: the set
  goes dark away from its own lamps by the same half-stops rule as the people (1 m 73 %, 2 m 53 %, 3 m 44 %, never
  under 36 %), in a WARM darkness (never grey), so people and walls agree. Three places know their lamps: the Upper
  Room (the whole fall), the room at Nazareth (60 % of it), the cave at Bethlehem (50 %: one lamp).
  People: `setLampPlans(def, angle, hour, cam)` + `pickPlan`, and `<Lit plan at shadow={false}>` with NO `dim`: with
  the shade on, `<Lit>` takes the place's own strength by itself, the same number as the walls (NOT the old 0.4 to
  0.5: that advice was for walls that stayed bright).
  Numbers before any render: `npx tsx tools/qa_sets.ts --shade`. One shot softer: `roomShade={{amount: 0.7}}` or
  `{floor: 0.5}`. In a painted set of your own: `lights={<RoomShade cam flames box open />}` (light/RoomShade.tsx).
  A door or a cave mouth on the night is given as `open`: a box as deep as the wall is thick, standing outside the
  room's box; what is seen through it stays as painted, its own sides and threshold go dark with the room.
  Limits: the room is taken as a box, so a table or a pillar takes the shade of the wall behind it; nothing throws a
  shadow; a thing inside the room seen in front of an open door is left as bright as the doorway; it only darkens.
- Both: no flame behind a head (it reads as a halo). One hour per room still holds.
```

## 2. painted-light, "HONEST LIMITS": replace one line

The installed line says the sets' walls do not go dark away from a lamp. After the owner's yes to W4 it becomes:

```
- A lamp-lit hero set stays evenly bright UNLESS `roomShade` is on. With it the walls fall off by the people's rule, as a
  box: furniture takes the shade of the wall behind it, and nothing in the room throws a shadow from the flame.
```

## 3. scene-detail, references/WORLD_CARD.md, step 3 (LIGHT): two lines to add

```
- A lamp-lit room: list every flame that burns (its place in metres) and say what lights the walls: plain walls =
  `lampRoom3`, painted walls (a hero set) = `roomShade`. The people take their plans from the SAME list.
- Outdoors and in courts: say whether people's shadows are shaped (`shapeShadows`) and how deep the air is
  (`air`: metres to the main person and to the deepest wall).
```

## 4. staging-logic: one line for the costume and pose notes of a shot

```
- With shaped shadows on, a person who kneels, sits or lies says so on the Char3 (`shadowPose`). The shadow of a
  standing body under a kneeling person is a fault the eye finds at once. Animals and props say `shadowPose: 'ellipse'`.
```

## 5. shot-design, where `tools/shots_from_probe.ts` and `qa_camera_plan.py` are named

```
- The shot table now finds a cut between two similar cameras by the camera's own jump (`findCuts`). A cut where the
  camera does not move at all (a hold, a reframing by a hair) is only known to the editor: write those frame numbers in
  `docs/<video>/cuts.txt` (one per line, `#` for notes) or pass `--cuts 64,945`. `qa_camera_plan.py` reads the file by
  itself and prints the `cuts:` line it used.
```

## 6. object-truth, where the period cards and the letters A, B, C are explained

```
- The letter A needs a dated OBJECT: a museum record, an excavation report, a dated manuscript or a standing building.
  An encyclopedia page alone is B, however good the page. `python tools/era_card.py check <id>` fails a card that
  breaks this (rule of 2026-12-24; 108 lines were re-read: docs/research/TOPTIER_2026-12/05_cards_recheck.md).
```

## 7. living-world: one line where `crowdChars3` is described

```
- With shaped shadows on, crowd people throw their own shapes (each at his own height) and the crowd's animals, the
  well group and props keep the soft oval: `crowdChars3` marks them. Nothing to do by hand.
```

---

Blocks 8 to 10 are TOOLS and a habit, not looks. They change no picture by themselves and wait for no yes: a shot uses them or
does not. They can be installed as they stand.

## 8. staging-logic, section 4c (people are painted over the set), and shot-design where a door or window is framed

```
- A PERSON SEEN THROUGH A DOOR OR A WINDOW is wrapped in `<SeenThrough id cam hole>` (src/engine/sets/SeenThrough.tsx).
  People are painted over the set, so a person who stands beyond a wall is painted over the wall. Cut to the opening's
  near edge alone he is still painted over the sill and the side of the opening. The helper cuts him by BOTH ends of
  the hole (its opening in each face of the wall), which is exact. `hole` is a box as deep as the wall is thick: a hero
  set's own `room.open[i]`, or `{min, max}` in the set's metres. `cam` is the shot's own camera at that moment.
- Wrap only people who stand BEYOND the wall. A hand or an arm that comes INTO the hole (hands on a sill) is drawn by
  itself with `ends="near"`. The body, arms, the thing held and the thumbs keep their own order inside the wrap.
- Before building the shot, for its first and last camera: `checkSeenThrough(cam, hole, [{name, at}])`. It names a
  person on the camera's side (do not wrap), a person standing in the opening itself (`ends="near"`), a person the
  opening does not show at all (leave him out), a face cut by the edge (a face is seen or hidden, never a sliver) and
  a sliver of a body. It prints how much of each person is seen.
- A slit nearly as deep as it is wide: say `axis`, the direction the hole goes THROUGH the wall (0 = along x, for a
  wall that runs along z; 2 = along z, for a wall that runs along x; 1 = up and down, a hatch in a floor or a roof).
- This figure's hair ends near 2.1 m and a period door is about 1.95 m: a man just outside a door loses the top of his
  hair to the lintel. That is true to life; stand him a step back if the head must be whole.
  Self-test: `npx tsx tools/qa_sets.ts` (row "seen through"). Seen: comp `WorldsLampSheet`, pages 18 and 19.
```

## 9. living-world, where `planCrowd` is described: crowds of later periods

```
- A crowd of a LATER period: `planCrowd({..., era: 'byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' |
  'today', year})`. Everyone is dressed from that period's card by the cast pack (`castPerson` with the year's phase).
  The Judean lore figures (Pharisee, scribe, priest, Levite) are left out, nobody carries a jar on the head, and in the
  last hundred years nobody carries a clay jug or a traveller's staff. With no `era` the crowd is exactly as before.
- The planner's PLACES, business and small stories are still those of the ancient world (a market street, the lake
  shore, the Temple court; selling from a mat, drawing water, a led donkey). For a later period: write the floor for
  the place you built, leave out the stories that do not belong (`stories: []`), read `plan.notes` (it starts with
  PERIOD:) and check every role against the period card before the shot is built.
  Self-test: `npx tsx tools/qa_crowd.ts` (600 checks; six periods on three floors).
```

## 10. staging-logic, section 7 (who is who): one line

```
- One person keeps ONE stage name (the `id` of his Char3) in every shot of the video. The probe, the first-cut check
  and the walk check follow a person by that name; a new name at a cut makes him a new person to every check.
```
(Asked for by the hold-viewer session's note: its first-cut check then needs no `--same`.)
