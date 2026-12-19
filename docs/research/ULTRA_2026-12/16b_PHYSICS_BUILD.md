# 16b · Physics, round two: what was built and how to use it

Ultra Upgrade task T16, 2026-12-19. Christian channel. Everything here is **opt-in**. No finished video changes.

The research behind it is in `16_PHYSICS_RESEARCH.md` (75 sources, real numbers). This file is the working guide.

---

## 1. The idea in plain words

Until now a falling jar or a turned-over table was moved by hand-written curves. That is why things slid through each
other, bounced like rubber, or stopped as if on a string.

Now there are three ways to move a thing, and each kind of event has the right one:

| What happens | How it is moved | Why |
|---|---|---|
| Solid things that hit each other (a table, coins, a jar breaking, a rolling stone) | **Baked.** A real physics engine runs ONCE on this PC, the result is saved in a small file, and the video only plays the file back. | Collisions cannot be written as a formula. A saved file is the same on every render and on every computer. |
| Liquids (a pour, a basin filling) | **A formula** of time. | A thin stream is just many drops in free fall. No engine is needed, and it can never "explode". |
| A net or rope hanging from a moving boat | **A small solver of its own**, run once from the start and remembered. | A net depends on its own past (it swings), so it must be stepped, but it touches only the hull. |
| A boat on the lake | **A formula** (a spring that answers the waves). | Same reason as liquids. |

The people in these scenes are not simulated. The **thing** moves first (from the file or the formula), and the hands
are solved onto it with the touch system from T15. So a hand is on the table edge because the table is there.

---

## 2. Baked solid bodies

### The three commands

```
npx tsx tools/bake_physics.ts --all        bake every scene again and save the files
npx tsx tools/bake_physics.ts tableFlip    bake one scene
npx tsx tools/bake_physics.ts --check      prove the saved files are current and repeat exactly
```

The saved files live in `src/engine/physics/baked/*.json` and are committed (about 6 to 26 KB each).
**Change a scene in `scenes.ts`, then bake again**, or the check says STALE.

### Playing a bake back in a scene

```tsx
import jar from './baked/jarDrop.json';
import {Bake, bakeAt, bakeEvents, bakeShake} from './Bake';

const s = bakeAt(jar as Bake, 'jar', t);        // {x, y, a (degrees), vx, vy, w, live, rest}
const hits = bakeEvents(jar as Bake, t, {maxAge: 0.5, minV: 1});   // contacts just before now: where, how hard, what
const shake = bakeShake(jar as Bake, t, {px: 5});                   // the 3 to 6 px impact shake, from the real hits
```

`bakeAt` is a pure function of time, so Remotion can render frames in any order.
Positions are in rig units (400 = 1 m), y down, the floor at y = 0.

### Writing a new scene (in `src/engine/physics/scenes.ts`)

A scene is a list of bodies (`BodySpec`: shapes, material, start place and speed) plus optional forces over time.
Materials are in `MATS` in `Bake.ts` (clay, wood, stone, metal, ground): weight, grip and bounce are real values.

Rules learned the hard way:

1. **A many-sided polygon cannot roll.** A rolling stone is a true circle in the engine; only its drawing is rough.
2. **A wheel meets a bump before it reaches it.** A stone of radius R touches a lip of height h at a distance
   sqrt(2·R·h) in front. Seats and stops are low ramps, never square blocks, or the stone jams.
3. **Depth lanes.** Coins that all lie in one flat plane pile up into a wall. Each small thing gets a `lane` (0 to 3):
   things in different lanes pass each other, and the art draws higher lanes a little further back. That is what
   makes a spill spread over the floor.
4. **A broken thing is swapped, never bent.** On the contact step the jar is replaced by its pieces, which inherit its
   speed and spin. Cracks are never animated: whole on one frame, broken on the next (that is what a camera sees).
5. **A piece made of several shapes is outlined ONCE.** Each body carries one `outline` for drawing. Outlining shape
   by shape shows the seams as stripes.
6. **Hands push with a force that ends**, they do not grab the body and carry it. The table leaves the hands at 25
   degrees and its own turning takes it over. That is why it looks thrown and not placed.
7. **Rolling resistance is real.** A stone on a rock track loses about 5 % (`crr 0.05`). It does not coast: when the
   pushing stops it stops within a hand's width.

### Breaking (`Fracture.ts`)

`fracture(outline, sites)` cuts a shape into Voronoi pieces round the impact point (`impactSites`): small pieces near
the hit, big ones far from it, as real pottery breaks. A 1 m drop gives 7 to 21 sherds, one of them large. The pieces
keep the jar's painting: each one clips the whole jar's picture at its own home place, and about half land inside-up.

`splitAlongGrain` is there for wood (long splinters along the grain). Stone is not built yet.

---

## 3. Liquids (`Fluids.tsx`)

### A pour

```tsx
const src: PourSrc = (t) => ({x, y, flow, dir});      // where the lip is at time t and how hard it pours (0..1)
const stream = pourStream(src, t, {w0: 13, v0: 200, surfaceY: (t) => waterLevelY});
<PourStreamArt stream={stream} />
```

What it does that the old code did not:

- Every bit of water falls from where the lip **was when it left**. Tip or move the jar and the stream bends.
- It gets thinner as it falls (down to about 0.45 of its width after 30 cm), because it speeds up.
- A thumb-thick stream stays in one piece. A thin trickle breaks into drops after 10 to 15 cm.
- It lands about a quarter of a second after it leaves the lip. The basin does not fill before then.

### A basin

`basinFill(key, src, t, {litresPerSec, litres})` gives how full it is (it only ever rises).
`<BasinWater>` draws the surface always INSIDE the mouth, with rings that spread at 26 cm/s or more, a few jumping
drops and bubbles where the stream lands, and about 0.8 s of rocking after the pour stops.

Real rates: 0.1 to 0.5 litres a second from a jar. A hand basin takes 3 to 6 seconds to fill.

**Staging trick that was needed:** wide sleeves and hands hid the jar's mouth, so the water seemed to come out of a
sleeve. On the test sheet the jar is drawn 1.4 times its plan size and its mouth is drawn once more over the sleeve.
Do the same in a real scene, or frame the pour from the side of the jar that shows the lip.

---

## 4. A net over the side (`Net.ts`, `NetArt.tsx`, `PhysTouch.ts`)

```tsx
<TouchScene touch={haulOverSide} ... />      // the fisherman, hand over hand
const s = netAt(NET_PLAN, t);                // the hanging net's points, the boat's lean, whether it is tight
```

- The net moves **only while a closed hand is moving**. Between pulls it hangs.
- In the air it is heavy and drips. Under water it is almost weightless and drags.
- Each pull takes up the slack: tight for a moment, then it sags again.
- The boat leans toward the load (2 to 5 degrees) and nods a little with every pull (roll period 1.8 s).
- The part inside the boat follows the hands exactly, and the heap on the deck grows.

Real rhythm: 0.4 to 0.6 m of net every 1.0 to 1.5 s.

**Limit:** the figure is drawn from the front, so the pulls are short (about 22 cm on screen). The scene is staged as a
boat cut across and seen from astern, because that is the only view in which this rig can show a haul honestly. A side
view needs the turned figure (T05), which waits for the owner's yes.

---

## 5. A boat on the water (`Float.ts`)

```tsx
const m = floatAt({t, boat: {length: 8.3, beam: 2.3}, wind: 0.55, seed: 4, X: boatX,
                   loads: [{at: 3, until: 6.5, kg: 160, where: 'bow'}]});
<PremiumWater ... wind={0.55} seed={4} />
<GalileeBoat ... motion={m} />               // opt-in: without `motion` the boat moves as before
```

- Give it the **same `wind` and `seed`** as the water it floats on. More wind, more movement.
- A small boat is **quick**: it heaves about every 1.1 s, pitches every 1.25 s, rolls every 1.8 s.
  (The old `buoyancy()` gave one bob every 5 seconds, which reads as a ship.)
- It bridges waves shorter than itself, so chop barely moves it.
- A weight coming aboard tips it toward the weight, it swings once past and settles. Two men at the rail: about 6
  degrees. It never tilts in one frame.
- Two boats apart do not bob together (`X`).

`floatAt` returns `{heave (m, + is down), pitch (degrees, + is bow down), roll}`. The side-view boat uses heave and
pitch. The cutaway boat of section 4 uses its own roll from the net.

---

## 6. Fire, smoke, dust, sand, rain: use what is already there

These were not rebuilt. The research compared them with real numbers; this is which one to use.

| Need | Use | Note from the research |
|---|---|---|
| A lamp, candle or torch flame | `Flame` in `src/fx/pro/Elements.tsx` (or `flameFlicker`) | A lamp flame is 2 to 4 cm tall and flickers 8 to 12 times a second. It leans with the wind, never against it. |
| A cooking fire, a burning city | `Flame` + `SmokeColumn` (same file) + `Embers` (`src/fx/Weather.tsx`) | Smoke rises 1 to 3 m/s near the fire, slows and spreads, then bends with the wind. One wind per shot. |
| Incense, a snuffed wick | `thermalParticles` (`PhysicsEngine.ts`) | Right for a thin thread. **Too slow for real smoke** (it rises at walking pace): use `SmokeColumn` for anything bigger. |
| Dust from a footstep or a fall | `footDust` / `dustPlume` (`src/engine/secondary/ImpactKit.ts`) | Dust goes out sideways along the ground first, then lifts. Gone in about 1.2 s indoors. Keep it thin: at full strength it hides the object (found on the jar clip). |
| Dust from baked hits | `<BakeDust bake t />` (`PhysArt.tsx`) | Reads the real contacts from the bake, so it appears where and when things actually land. |
| Blown sand | `wind` + `clothWave` (`PhysicsEngine.ts`), `Fog` low to the ground | Sand travels within 10 to 50 cm of the ground. |
| Rain | `Rain` + `Splashes` + `Puddle` (`src/fx/Weather.tsx`) | Drops fall 6 to 9 m/s (long streaks), slanted by the wind, all at the same slant. |
| A stone thrown into water | `waterSplash` (`ImpactKit.ts`) | Its timing suits a **stone**. For a drop or a pour use the rings in `BasinWater`. |
| A censer, a hanging lamp, a rope | `HangingCenser`, `HangingLamp`, `VerletRope` (`MotionLab.tsx`) | Unchanged. |

---

## 7. Checks

```
npx tsx tools/qa_physics.ts          58 number checks on all six scenes (exit 1 on a FAIL)
npx tsx tools/bake_physics.ts --check
```

What the number check proves, in plain words:

- **Jar:** it falls at 9.8 m/s², hits at the speed a 1 m drop gives, breaks on that frame, into 13 pieces that add up
  to 98 % of the jar, nothing sinks into the floor, no energy appears from nowhere, everything ends at rest.
- **Table:** still until the heave, leaves the hands at about 25 degrees, goes over in 23 frames, things reach the
  floor at different times, all 19 coins end still.
- **Stone:** it rocks 2 cm before it rolls, rolls without slipping (0.8 % slip) at 0.23 m/s, does not coast, settles
  back into its seat.
- **Pour:** lands 0.25 s late, narrows to 0.44 of its width, never drawn below the surface, the level only rises.
- **Net:** never stretches, never passes through the hull, moves only with a closed hand, the boat leans and nods
  and comes back upright.
- **Boat:** quick rhythms, more wind means more movement, never more than the waves, a load tips it 6 degrees with
  one swing past.
- **Hands:** on the table edge, the stone and the net the worst gap is under a tenth of a unit.

Then, as for every draft: watch the clip, and look at strips of consecutive frames round each event.
`python tools/qa_motion.py <clip>` flags one-frame jumps.

Test sheet: composition `PhysicsTest`, props `{page: 0..5, slow, from}`
(0 jar, 1 table, 2 stone, 3 pour, 4 net, 5 boat). `slow: 4` plays at quarter speed.

---

## 8. Two faults this task found in earlier work (both fixed)

1. **Every planned walk had a one-frame sideways jump on each step** (T13, `Locomotion.ts`). The body's sway toward
   the standing foot was largest exactly where the standing foot changes, so the trunk snapped 2.2 degrees once per
   step. It is now one smooth wave, largest over the foot and zero between two footprints. The engine self-test
   still passes 48 of 48. It showed up here because the motion check flagged the stone-roller's head.
2. **The energy check must read speed from the frame before and the frame after.** Reading it from this frame and the
   next is half a frame late, and on a falling body that alone looks like energy from nowhere.

---

## 9. Old code that disagrees with the real numbers (documented, NOT changed)

Changing these would change finished videos. New scenes should use the new pieces instead.

| Old piece | What is off | Use instead |
|---|---|---|
| `PhysicsEngine.PX_PER_M = 300` | The rig is 400 units to a metre, so old falls are 25 % slow next to a person. | Bakes (400 = 1 m) |
| `buoyancy()` default | A 5 second bob for a small boat. | `floatAt` |
| `seaHeight()` vs `PremiumWater` | Two different wave pictures: a boat can bob against the water it is drawn on. | `floatAt` with the water's `wind` |
| `rigidBox2D`, `spill`, `topple`, `rollBody` | One body at a time, no collisions between things. | A bake |
| `RESTITUTION.clay 0.15` | A clay jar bounces. A real one breaks or thuds. | `MATS.clay` + `Fracture` |
| `thermalParticles` for smoke | Rises too slowly for anything bigger than an incense thread. | `SmokeColumn` |
| `waterSplash` for a drop | Timing of a stone. | `BasinWater` rings |

---

## 10. Limits, honestly

- The bake engine is 2D. Things spread in depth only by lanes (a trick). A table that should spin toward the camera
  cannot.
- A new bake scene takes real tuning (the three here took most of the task). Plan a hero physics moment at script time.
- Only clay breaks well. Wood splits along the grain in code but has no art yet. Stone does not break.
- The pour is a thin stream. A bucket emptied in one go (a sheet of water) is not built.
- The net is one band seen edge-on, not a mesh that can drape over a person.
- The cutaway boat is a diagram view. It is honest, but it is not a shot that can be held long in a video.
- `floatAt` is tied to the water's wind number, not to the exact drawn crests: the boat moves like the water, it does
  not ride a particular painted wave.
- Why planck and not Rapier (the research preferred Rapier): planck is plain JavaScript and installs with nothing to
  compile. Since the saved file is the truth and `--check` proves it repeats, the engine only has to be right once.
  It is installed without touching `package.json` (`npm i --no-save planck@1.5.1`); it is needed only to bake again,
  never to render.
