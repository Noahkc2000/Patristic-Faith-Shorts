# T13 — A complete locomotion suite: what was built and how to use it

Date: 2026-12-19. Christian channel (Lampstand). Everything here is OPT-IN. Finished videos render exactly as before
(golden frames identical). Research and sources: `13_LOCOMOTION_RESEARCH.md`.

## 1. In plain words

Before this task a person could walk across the screen in a straight line, front-on, at one pace. Starting, stopping and
turning were eased slides. There were no stairs, no slopes, no loads, no backing away, no leading someone, no lying down
and no riding.

Now a walk is PLANNED like a real journey: "start here, walk to there, wait, turn round, come back". The planner lays
the footprints on the ground first, then moves the body over them. So a planted foot can never slide, on any ground, in
a side view or a three-quarter view. Mood, age and what the person carries change the walk the way they do in life.

## 2. The three calls

```tsx
import {planRoute, routeAt, locoRig, stairs} from '../engine/motion/Locomotion';

// once per shot (outside the frame loop is best, inside is fine: it is fast and has no random numbers)
const route = planRoute({
  t0: 1.2,                       // when the walk starts (seconds); key it to a word: T.came - 2.4
  x0: 200,                       // where (rig units along the ground; 400 units = 1 m)
  legs: [
    {to: 1400, style: 'normal', pause: 0.6},      // walk there, stand 0.6 s
    {to: 1100, backward: true},                   // back away three steps, still facing the same way
    {to: 200, style: 'hurried'},                  // turns round on the spot (1.7 s, four small steps), hurries back
  ],
  ground: stairs({x0: 700, n: 5}),                // optional: stairs / slope / roughGround / joinGround
});

// every frame
const f = routeAt(route, t, {sideYaw: 68});       // 90 = true profile, 68 = three-quarter (shows the face), 
const rig = locoRig(f, {scale: 0.5, groundY: 1500, originX: 0});
<LampRig look={look} t={t} seed={3} pose="idle" autoPose={false} weight={false} {...rig} />
```

- `route.tEnd` tells you when the journey ends. To arrive ON a word, set `t0 = T.word - (route.tEnd - route.t0)`.
- `locoRig(..., {front: true})` keeps today's front-on body (uses `turn`, not `yaw`). Use this in real videos until the
  owner has said yes to turned views (T05). The feet still never slide.
- A child or a short or tall person: plan with their own legs, `legU: 236 * figureFit({age, heightK})` and
  `maxStep: 150 * figureFit(...)` (`figureFit` is in `src/characters/Proportions.ts`). `<LampRig age=…>` converts the
  planned feet to the small body by itself.
- Camera: the route gives world x. Aim the camera at `f.x` (ease it, lead the walker a little), never at the feet.

## 3. What a route does by itself (from the research)

| Real fact | In the planner |
|---|---|
| Before the first step the weight shifts to the standing leg (0.36–0.38 s) | `APA_TIME 0.37`: hips shift, both feet still down, then the first foot lifts |
| The first steps are shorter, the last one too | first ×0.72 and ×0.92, last ×0.8; first step takes 22 % longer |
| Normal walk: 110 steps a minute = 16 frames a step | `GAIT_STYLES.normal`; never the old 12 frames (that is a hurried walk) |
| Turning round on the spot: 3–4 small steps, 1.7–3 s; the head leads the chest by about 20° | `TURN_TIME 1.7`; `turnTime: 2.6` for the old, `1.2` for hurried; `turnVia: 'back'` turns away from the camera |
| Backing away: 70–75 % speed, shorter steps, arms nearly still | `backward: true` (speed ×0.72, step ×0.76, arm ×0.35) |
| Stairs: one tread per step, slower (0.57 m/s up, 0.77 down), lean in going up, eyes down going down | `stairs({x0, n, tread 124, riser 66, down})`: a footprint in the middle of every tread |
| Hills: shorter steps both ways, lean into the hill going up | `slope({x0, x1, deg})` |
| Rough ground: uneven steps, feet lifted higher, eyes on the path | `roughGround({seed, amp})` |

## 4. Moods, ages, loads

`style:` takes any of the old gait names (`normal, brisk, stroll, elder, weary, grief, procession, sneak, burdened, limp,
jog, run`) or a mood or age from `MOOD_GAITS`:

| Name | What changes (speed first, then head and trunk, then arms) |
|---|---|
| `joyful` | faster, head up, wide arm swing, more bounce |
| `proud` | head up, chest up, slow firm steps |
| `angry` | fast, leaning in, head down a little, hard arm swing |
| `fearful` | quick SHORT steps, arms held in, head drawn down |
| `sad` | slow, head down, arms almost still, MORE side-to-side rock |
| `humble` | slower, head a little down, small arm swing |
| `hurried` | fast long steps, strong lean |
| `child4`, `child8` | quick steps (150 and 133 a minute), bouncy |
| `aged`, `withCane` | same rhythm as an adult but SHORT steps, feet stay down longer |

Tested with the faces hidden (sheet pages 2–3): the moods can be told apart as silhouettes.

Holy figures: add `holy: true` to the leg. Pace and arm swing may change; the body stays upright (lean ≤ 3°, head level).
Christ never walks `angry`, `fearful` or `proud`. Use `normal`, `humble`, `sad` or `procession`.

Loads: `load: {kind, mass, side}` with `kind` = `head` (a water jar: the head glides, the body stays upright, about three quarters of the speed),
`shoulder`, `beam` (bent under it, leaning away, half speed; use style `burdened`), `yoke`, `front` (a basket in both
arms: lean back, no arm swing), `oneHand` (a bucket: that arm still, lean away, the free arm swings wider), `back`,
`child`, `staff`. The load changes the WALK. The hands still need their own plan (`src/engine/hands/TwoHands.ts`).

## 5. Walking together, and streets

```ts
const spec = {t0: 0.3, x0: 300, legs: [{to: 2600, style: 'stroll'}]};
const guide = planRoute(spec);
const blind = followRoute(spec, {gap: 285, lag: 0.3, style: 'aged'});          // half a step behind, starts later
const child = followRoute(spec, {gap: -190, lag: 0.12, style: 'child8', legU: 236 * figureFit({age: 6})});
```

Two people who walk together walk at ONE speed. The follower keeps their own step length and changes the rhythm: a child
takes about three steps to the adult's two (checked).

`crowdFlow({n, x0, x1, seed, lanes, twoWay, density, prefill})` gives a street: each walker has their own pace (a bell
spread), nobody overtakes inside a lane, nobody comes closer than half a metre to the person ahead, far lanes are drawn
smaller and first. `prefill: 0.8` fills the street from the first frame. Draw each with `castCrowd` people. This is for
people who really cross the picture. For background life use the living-world skill (`planDensity` can say QUIET).

## 6. Down to the ground and up again; the donkey (`src/engine/motion/Transitions.tsx`)

Four new body actions in the motion library: `lieDown`, `getUp`, `mount`, `dismount`.

```tsx
<FloorActor act="lieDown" t={t} t0={2.0} up={9.0} look={look} x={540} y={1500} scale={0.56} age="adult" sleep />
<DonkeyRide t={t} look={look} x={230} y={1500} scale={0.5} />
```

`floorPlan(act, t0, up, {age})` uses REAL times (`REAL_TIMES`, seconds down / up):

| | child | adult | old |
|---|---|---|---|
| sit down / stand up | 1.2 / 1.0 | 2.0 / 1.7 | 2.75 / 2.6 |
| kneel / rise | 1.2 / 1.2 | 1.8 / 2.0 | 3.6 / 4.2 |
| lie down / get up | 2.4 / 2.2 | 3.6 / 4.2 | 6.0 / 6.0 |

The old library defaults (kneel in 1.0 s, stand from a seat in 1.4 s) are quicker than real people. They are NOT changed
(finished videos use them). New scenes should take their times from `floorPlan`.

The donkey is sized to the BODY (its back at 57 % of the figure's height, as in life), never to the big head.

## 7. The checks

| Check | What it proves |
|---|---|
| `npx tsx tools/qa_locomotion.ts` (48 checks, maths only, 5 s) | no sliding feet in side and three-quarter views, feet on the ground on stairs and slopes, no pops, real rhythm, turn and back-away rules, loads, follower keeps up, street spacing, floor actions, same result every time |
| `GL=angle node tools/probe_scene.mjs <Comp> --every 1` then `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json` | THE FINISHED PICTURE: each foot reports where it really is on screen. Planted foot slide ≤ 0.5 px a frame ok, > 2 FAIL. Also step length, steps a minute, shuffle, glide. Works on the old `walking` prop too. Now part of `qa_all.py --comp`. |

The picture check earned its place on day one. The maths said zero slide, yet it found three real faults:
1. a child of four slid 5.9 px a frame (the small body was drawn at 0.6 size but its feet were not converted) — fixed in `LampRig`;
2. a turned figure in a short tunic slid 3.4 px a frame (the turned view squeezed the bare legs AND their travel) — fixed in `Person`;
3. the old default walk in `WalkStrideTest` row 1 is reported as SHUFFLE + GLIDE, as known.

## 8. What changed in shared rig files (all opt-in; golden frames identical)

- `Person.tsx`: `life.feet` may carry `lean`, `roll`, `travel` and `planted`; a turned walker's arms swing fore and aft
  (through `yawArm`), the robe opens over the stride in turned views, the far foot is drawn first and a little higher,
  planned feet are divided by the proportion's foot size, bare legs follow planned feet in turned views, feet report to
  the probe.
- `Turnaround.ts`: `yawArm(..., swing)`.
- `Lampstand.tsx`: planned feet are converted for a figure with its own size.
- `MotionLibrary.ts`: four new actions (nothing existing touched).
- `RigProbe.tsx`: a `feet` report.

**Fixed 2026-12-19 (found by the motion check on a T16 clip):** the body's side-to-side sway changed side in ONE frame
at the middle of every step (a 2.2° lean jump and a 21-unit hip jump, seen as the head twitching once per step). The
sway now crosses over smoothly as the weight passes from one foot to the other (`runFrame`, the `over` term); the worst
change is 0.23° a frame. All 48 engine checks still pass. This changes every PLANNED walk slightly (only test sheets
use them so far; the `LocomotionTest` golden frame was re-made).

## 9. Honest limits

1. **Turned walking depends on T05's turned views**, which wait for the owner's yes and still have gaps: a headcloth or a
   bald-sided hair ring draws badly in profile; props in a hand do not turn with the hand; hand targets cannot say "in
   front of a turned body" (so in the leading example both people are drawn front-on).
2. **Legs under a long robe are still hidden.** The walk reads from the feet, the hem opening, the hip bob and the arms.
   Real knee shapes under cloth belong to T06 part 2.
3. **Kneeling is still a both-knees sink.** Real people step, lower one knee, then the other. Timing is real; the shape is not yet.
4. **Lying down is a side view only** and the body tips as one piece over the hip; no rolling onto the back, no face-down prostration yet.
5. **Mounting is a simplified hop and swing.** A real mount lays the belly across the animal first, which needs a back
   view of the rider. No measured data exists for this; times are estimates. No horses, camels or carts yet (T17).
6. **No head-load slot on the rig.** The jar on the head is drawn with the legacy `extra` hook.
7. **Stairs are seen from the side only.** No walking toward or away from the camera on stairs.
8. **The street does not avoid across lanes** (lanes are depth; people in different lanes pass in front of each other).
   No stopping to talk, no weaving. That is T16/T22 material.
9. **Running** is planned and slide-free but not acted in detail (no flight-phase arms, no sprint start).
10. The mood numbers are ACTED sizes. Measured mood effects in real people are small (about ±7 % speed).

## 10. Waiting on the owner

**Step length.** Sheet `LocomotionTest` page 9 (`out/ultra/t13/final/loco_page9.png`, clip `loco_page9.mp4`):
A = as today (step 150 units, 0.64 of the leg) · B = longer (172, 0.73) · C = full real step (186, 0.79).
My recommendation: **B**. It reads as a grown person walking with purpose and the robe still covers the stride. C is
what people really take, but on our short-legged figure the feet travel far outside the hem.
Until the owner picks, `maxStep` stays 150 (as today).
