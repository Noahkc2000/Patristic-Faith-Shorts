# 19b. The period prop kit: what was built and how to use it

Ultra Upgrade task T19, built 2026-12-19. Research: `19_PROPS_RESEARCH.md` (same folder, 95 object cards with sources).
Everything here is **opt-in**. No finished video changes (golden frames checked).

Code: `src/props/kit/`. Self-test: `npx tsx tools/qa_props.ts`.
Sheet: composition `PropKitSheet` (modes `kit`, `held`, `room`).

---

## 1. The idea in plain words

Before this task, every video drew its own jar, lamp, basket or scroll from nothing. They came out different sizes in
every video, some were wrong for the period, hands were pasted onto them by eye, and rooms were either empty or filled
by hand, one object at a time.

Now there is one shelf of **71 everyday objects from first-century Judea and Galilee**. Each object has:

1. **An object card** (what it is, its real size in centimetres, how sure we are, what it is made of, its parts, how it
   is held, how it sits, where it belongs, and the mistakes to avoid).
2. **One drawing**, made at true size from the card (400 rig units = 1 metre, the same scale as the people).
3. **Three ways to use it:** standing on the ground, in a hand, and on the floor of a 3D set.

And there is a **scatter rule**: you name a kind of place and a room, and it fills the room the way a real room is
filled (things in groups by job, against the walls, the floor left clear where people walk).

---

## 2. The objects

| Group | Objects |
|---|---|
| Jars, pots, lamps | `storageJar`, `waterJar`, `amphora`, `cookingPot`, `jug`, `juglet`, `bowl`, `cup`, `lamp`, `lampstandVillage`, `lampstandBronze`, `stoneMug`, `stoneJar`, `perfumeFlask`, `alabasterFlask`, `wineskin`, `bucket` |
| Baskets, sacks, boxes | `basket`, `hamper`, `sack`, `purse`, `chest`, `scrollJar` |
| Bread and the farm | `handMill`, `mortar`, `breadStack`, `sickle`, `winnowingFork`, `plough`, `yoke` |
| Spinning and weaving | `loom`, `spindle` |
| Writing | `scroll`, `waxTablet`, `inkwell`, `letter` |
| Carpenter, fisherman, shepherd | `adze`, `bowSaw`, `mallet`, `bowDrill`, `castNet`, `stoneAnchor`, `oar`, `staff`, `rod`, `sling`, `shepherdBag`, `fishBasket` |
| Money | `coins`, `balance` |
| The house | `lowTable`, `stool`, `matRoll`, `cushion`, `key`, `broom`, `mirror` |
| Soldiers (Judea, about AD 30) | `gladius`, `spear`, `ovalShield`, `helmet`, `vineStick` |
| Worship and burial | `shofar`, `trumpet`, `lyre`, `handDrum`, `menorah`, `ossuary` |
| Night and the road | `lantern`, `torch`, `sandals` |

Read a card before using an object:

```
npx tsx tools/qa_props.ts --card stoneJar
npx tsx tools/qa_props.ts --list
```

The letter on each card says how sure the size is: **A** = measured finds, **B** = good evidence, **C** = a reasoned
estimate. Most everyday wooden and woven things are C, because wood and wicker rarely survive.

---

## 3. The three ways to use an object

### 3a. On the ground (2D scenes)

```tsx
import {KitProp} from '../props/kit/PropKit';

<KitProp id="waterJar" x={420} groundY={1500} k={0.8} />
<KitProp id="lamp" x={610} groundY={1310} k={0.8} lit t={t} />
<KitProp id="sickle" x={300} groundY={900} k={0.8} hang />   {/* on a wall peg, with its shadow on the wall */}
<KitProp id="staff" x={200} groundY={1500} k={0.8} lean={-9} /> {/* leaning on a wall */}
```

`k` is the **same scale as the people in the shot**. That is the whole point: do not size an object by eye.
The object draws its own contact shadow. Things that are held upright but lie down when put away (a spindle, a mirror,
a sheathed sword, a torch, a mallet) are laid on their side automatically.

### 3b. In a hand

```tsx
import {heldKit, KitHeld} from '../props/kit/PropKit';

// the short way: a person holding it
<KitHeld id="waterJar" look={lampLook(WOMAN)} t={t} x={540} y={1500} scale={0.9} />

// the full way: get the plan, pass it to your own LampRig
const h = heldKit('staff', {t});
<LampRig look={look} {...rigProps(h.plan)} hold={h.hold} holdOver={h.holdOver} ... />
```

The hand is **never guessed**. `heldKit` reads the card (the object's shape, thickness and where it is gripped), asks
the hand planner from task T10 for the right grip, and places the object so that its grip point is exactly in the hand.
Two-hand objects (jars, baskets, the net, the anchor, the rolled mat) are drawn in layers: body, then the object, then
the arms, so the hands are in front of it. Read `h.notes`: the planner says there when a reach is at its limit.

Some objects are deliberately **not** holdable (`heldKit` returns nothing): the loom, the plough, the mill, the chest,
the stone jar (it weighs far too much full), the table, the ossuary, the Temple lampstand.

### 3c. On the floor of a 3D set

```tsx
import {propChar3} from '../props/kit/PropKit';

characters={[
  ...people,
  propChar3('storageJar', [-1.6, 0, -1.9]),
  propChar3('lamp', [0.4, 0.34, -1.2], {lit: true, t}),   // y = the height of the table top it stands on
]}
```

The object is drawn at the right size for its distance from the camera and sorted by depth with the people, so a
person can walk in front of a jar or behind it.

---

## 4. Filling a room: the scatter rule

```tsx
import {scatterRoom, scatterChars} from '../props/kit/PropKit';

const items = scatterRoom('villageRoom', 3, {x0: -2, x1: 2, z0: -2.2, z1: 1.7,   // metres; z0 is the BACK wall
  door: {wall: 'right', from: 2.7, to: 3.6},        // metres along that wall, measured from the back
  keep: {x0: -1.1, x1: 1.1, z0: -1.0, z1: 1.2}});   // the floor your people act on
characters={[...people, ...scatterChars(items, {t})]}
```

Ten kinds of place: `villageRoom`, `courtyard`, `upperRoom`, `shore`, `moneyChanger`, `synagogue`, `workshop`,
`shepherdCamp`, `guardPost`, `tomb`.

- The **seed** gives a different layout of the same kind of room. The same seed always gives the same room.
- `door` keeps the doorway and the path from it clear.
- `keep` is the floor where your people act. Nothing is put there (left out, the middle of the room is kept).
- `walls: {left: false}` says a side is open (a courtyard, a shore): nothing is leaned on a wall that is not there.

See what a seed gives before you film:

```
npx tsx tools/qa_props.ts --place workshop --seed 4
```

### How it decides (the rules it follows)

1. **Things live in groups by job.** Water things together (the big jar, the jug set on it, the cup). Bread things
   together (mill, mortar, bowls, the stack of bread). Sleeping things together. A room of evenly spread objects
   looks like a shop window.
2. **Groups go against the walls.** People kept the middle of a small room clear. At least three quarters of the
   things sit within reach of a wall.
3. **Big things at the back of a group, small things in front** of them, a short step out from the wall.
4. **Small things sit ON something**: a lamp on its stand or in a wall niche, a jug on the jar, bread on the table.
   A lamp is never left on the floor in the middle of a room.
5. **Tools hang, side by side.** A sickle, a saw, a bag: on pegs at chest to head height, each with room for
   itself. A lamp or a small jar stands in a wall niche (the niche is drawn). A burning torch sits in a wall
   bracket, never on the floor.
6. **Nothing in neat rows.** If three things of one kind end up in a straight evenly spaced line, one is turned or
   moved. Bowls stack. Tall things lean.
7. **Only lamps are lit**, and only if the hour needs it. One hour per room.
8. **What does not belong is listed.** Every recipe has a `not` line (no chairs or raised bed in a village house,
   no high table with chairs at a feast, no pews or pulpit in a synagogue, no coffins or headstones in a tomb, no
   curved rectangular shields or plate armour at a guard post in Judea, and so on).

A recipe gives count ranges, so the rule can also give a **sparse** room. A poor house has few things. Do not fill a
room because it looks empty; fill it because the people who live there would own those things.

---

## 5. Rules learned while building (follow these for any new object)

1. **Card first, then draw.** Every object got its size from a source before a line was drawn. Three first drafts were
   the wrong size by a third or more when drawn "from memory" (the stone jar, the oil lamp and the sword).
2. **Size to the body and the hand, never to the head.** The figure's head is drawn large. An oil lamp is 9 cm: it
   fits in the palm. A cup is 9 cm across. On the sheet, small things are shown three times closer beside a hand so
   this can be checked.
3. **A small held thing must be held out from the body** (150 rig units or more from the centre line). Held in front of
   the chest it disappears behind a mantle or a long beard. The self-test now checks this.
4. **A long thing held upright must end at the ground, not under it.** A staff, a spear and an oar are gripped at the
   height where their foot reaches the floor. The self-test now checks this.
5. **The contact shadow follows what touches the ground**, not the widest part of the drawing. A plough touches at its
   share, a bow drill at its tip. A shadow as wide as the whole drawing makes the object look like a cut-out lying on
   a dark plate.
6. **Things that are put down, lie down.** A spindle, a mirror, a sword or a torch standing on its end by itself is
   impossible. On the ground they are turned onto their side.
7. **Balance scales have two states.** Held or hung, the pans hang level. Put down, the beam lies flat and the cords go
   slack. Scales standing up with nothing holding them were the first draft, and they were wrong.
8. **Period traps that were caught** (all on the cards): the oil lamp is the small wheel-made "Herodian" lamp with a
   spatulate nozzle, the flame at the nozzle; a writer uses a reed pen, never a feather; the house key is a wooden
   bar with pegs, as long as a forearm; no stirrup-era or legionary kit on the soldiers in Judea (flat oval shield,
   spear, short sword on the right hip); the menorah is the Temple's, not a nine-branch one; ossuaries are for bones
   a year after burial, so they belong to a tomb and not to a burial scene on the day; sandals, never boots.
9. **Hinged, tied and filled things show their mechanism**: the wineskin has its tied legs and neck, the bucket its
   rope, the lantern its ring, the letter its cord and seal, the purse its drawstring.

---

## 6. Checks and results

| Check | What it looks at | Result |
|---|---|---|
| `npx tsx tools/qa_props.ts` | cards complete with a source and traps; no banned objects; sizes inside the research ranges; drawings without errors; every hand plan in reach, the right grip thickness, elbows outside the body, small things held clear, long things not through the ground; the scatter rule on 10 places x 12 seeds x 3 rooms (same every time, inside the room, doorway and acting floor clear, no overlaps, near walls, no neat rows, small things on something) | **PASS: 30,387 checks, 0 failed, 0 warnings** |
| `python .claude/hooks/code_check.py` on every kit file | no random numbers, no linear motion, period mistakes | PASS on all files |
| `GL=angle node tools/qa_fingers.mjs` on the four in-the-hand pages | the finished PICTURE of every hand: fingers counted, a line between fingers, the hand on its object, the wrist not bent past its limit | **PASS: 114 hands, 144 of 144 finger lines, 307 of 307 fingers, 0 fail, 0 warnings** (the first run gave 13 warnings; see section 7) |
| By eye, full size | six kit pages, four in-the-hand pages, eight filled rooms | see section 7 |
| Golden frames (`tools/qa_golden.mjs`) | finished videos unchanged | see section 7 |

---

## 7. What the by-eye review found and fixed

- Names with long brackets overlapped: names are split from their notes and shrink to fit.
- Group labels overlapped when two groups started close together: the second label drops a line.
- The plough, the bow drill and the scales sat on a shadow as wide as the whole drawing: shadows now follow the part
  that touches the ground.
- The spindle, mirror, mallet, adze, sword, rod, vine stick and torch stood on end by themselves: they now lie down.
- The scales stood upright on the table by themselves: put down, they now lie flat.
- In the hand: the juglet, bowl, cup, oil lamp, flasks, purse, bread, tablet, pen, letter, mirror and coins were
  hidden behind a mantle or a beard, or were too close to the body to read. All are now held out to the side at
  chest or waist height.
- In the hand: the oar, the shepherd's staff and the spear went through the ground. They are now gripped at the
  height where the foot of the shaft meets the floor.
- The sack and the sheathed sword hung in front of the legs like a pasted shape: moved to the side of the body.
- The finger counter's first run gave 13 warnings, all the same fault: a tool carried low at the side with a
  hanging arm asks the wrist to bend further than a wrist goes. The adze, saw, mallet, rod, broom, sheathed sword
  and ram's horn are now held with a level forearm and the tool upright. Things that hang from a handle or a cord
  (jug, bucket, bag, lantern, sandals, sling) hang from curled fingers and the hand is not twisted to line up.
- Four shields stood in an evenly spaced row like soldiers on parade. Turning one over changes nothing on a
  shield. Every second one of three or more alike is now moved against its neighbour and leaning things lean on
  each other; the self-test now measures the SPACING, not whether one was turned over.
- The amphora was held upright against the face: it is now carried tilted across the body, as a heavy jar is.
- Cups, juglets, the stone mug and the flasks were hidden inside the fist: they are gripped low on the body so the
  rim or the neck shows above the fingers.
- The first room pictures were filmed so close that two people filled the frame and the room could not be judged.
  The room page is now filmed from high and far with the roof lifted off, one person for scale standing by the
  door, and a list of what the rule put where.
- A lamp and a juglet "in a niche" floated on a bare wall: a small arched niche with a sill is now drawn behind
  anything that stands in one.
- Three tools on pegs hung on top of each other: things on pegs are now laid out side by side by their real widths,
  and the self-test fails if two overlap.
- A burning torch leaned against a wall on the floor: it now sits in an iron wall bracket, and the self-test fails
  a burning torch anywhere else.

Final results are filled in below after the last renders.

**Final results (2026-12-19).** Self-test: PASS, 30,387 checks, 0 failed, 0 warnings. Finger counter on the four
in-the-hand pages: PASS, 0 fail, 0 warnings. Code-rule check on all eight kit files: PASS. Golden check: PASS, 76
finished-video frames identical (2 within rounding noise), so no finished video changed. Pictures (not in git):
`out/ultra/t19/final/` (kit_0 to kit_5, held_0 to held_3, roomsA, roomsB).

---

## 8. Limits (honest list)

1. **Every object is a flat drawing that faces the camera.** It is right from the front and from a little to the
   side. A camera that looks steeply down on a room will show jars as flat cards. Keep the camera below about 25
   degrees of tilt when kit objects are in view, or build the object in 3D in the set kit.
2. **Big built things are not in this kit.** Ovens, cisterns, olive presses, wine presses, mangers, doors and boats
   belong to the set kit (`src/engine/sets/Kit.tsx`), because they are part of the building.
3. **One drawing per object.** There is no open or broken version yet (an open chest, a jar on its side, an unrolled
   scroll in the kit). Open scrolls and breaking jars already exist elsewhere (`OpenScrollHeld`, the physics kit).
4. **Hands on turned figures are not solved** (same limit as task T10). The in-hand versions are for figures that
   face the camera.
5. **Sizes marked C are estimates.** 43 of the 71 cards are C (13 are A, 15 are B). They are sensible, not measured.
6. **Tefillin colour (flag for the owner, nothing changed):** `src/lore/01` says tefillin were small black leather
   boxes. A 2024 study of the Qumran tefillin found they were not dyed black in this period. The kit has no tefillin
   object, so nothing here depends on it, but the lore note and the Pharisee look may need a decision.
7. **Still missing** from the research list of 95: the things that need a builder (oven, press, loom shed), most
   Temple vessels (altar tools, incense shovel, the table of the bread), medical tools, and children's toys.
