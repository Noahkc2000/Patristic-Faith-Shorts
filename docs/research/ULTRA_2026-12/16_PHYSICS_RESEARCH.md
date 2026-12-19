# 16 — Physics research, round two (for task T16)

Date: 2026-12-19. Research only. No code was written, no renders were run, nothing else in the repo was changed.

This file feeds T16 "Physics, round two". T16 must build a BAKE step (simulate once in Node, save to JSON, play back as a pure function of the frame) and recipes for liquids, fire, smoke, dust, breakage, ropes and nets, and floating things. It is done when five test cases look right at full speed and frame by frame:

1. a table flipped over with things on it,
2. a clay jar falling and shattering,
3. water poured from a jar into a basin,
4. a fishing net hauled over a boat's gunwale,
5. a large round stone rolled from a tomb doorway.

## How to read the labels

- **[M]** = measured or published. The link to the source is right next to the number. I opened that source, or a search summary of it, today.
- **[E]** = my estimate. I say how I worked it out. Treat it as a starting point and adjust by eye.
- **(recalled)** = a number I know from the literature but could not open today. Check before publishing it as a fact.
- **(not found)** = I looked and found no measured number.

Units. 400 rig units = 1 m, so 1 cm = 4 units. 30 frames = 1 s, so 1 frame = 33.3 ms. Gravity is 9.81 m/s² = **3,924 rig units/s²** = 4.36 units per frame per frame. A thing dropped from rest has fallen **2.18 × n² units** after n frames.

## Honest limits of this file

- I did not install or run any physics engine today. The engine section is from documentation, the npm registry and engine authors' posts. The bake script in section 1 is an untested outline.
- Good published data exists for: engine determinism, friction and restitution ranges, coin sizes, pottery drop experiments, the fragment size law, crack speeds, jet break-up, ripple speeds, the capstan (rope over a rail) law, fire puffing frequency, flame height, raindrop speeds, the Kelvin wake, the heel formula, the tomb-stone count.
- Almost no published data exists for: the weight of a first-century table, how far sherds fly, the size of a dust puff, the wet weight of a linen net, rolling resistance of a stone disc on rock, the roll period of the Galilee boat. Those are [E] with the working shown.
- Two searches about dust settling were refused by the search tool. The dust numbers in section 4 are computed from Stokes' law and are marked [E].

---

# 0. What the repo already has (so T16 does not rebuild it)

I read these files. Nothing here was changed.

| File | What it already does | What is missing for T16 |
|---|---|---|
| `src/engine/PhysicsEngine.ts` | `fall` (with terminal speed), `bounce`, `RESTITUTION`, `impactSquash`, `impactBurst`, Gerstner sea, `seaHeight`, `buoyancy` (heave + pitch), `splash`, `projectile`, `thermalParticles`, `flameFlicker`, `impactShake`, `heavyMove`, **`rigidBox2D`** (ONE box against a floor line, memoised in the browser tab), **`spill`** (coins as bouncing points) | No body-against-body contact. Nothing can rest ON the table. No breakage. No bake file. Coins never roll or wobble. |
| `src/engine/secondary/SimCore.ts` | A good XPBD particle solver (distance constraints with compliance, pins, capsule colliders, floor, wind). Re-simulates from t0 inside each browser tab and caches frames. | Friction on colliders is a simple "remove half the sideways speed". It is not Coulomb friction, so a rope over a rail will not hold the way a real one does. No two-rope net. |
| `src/engine/VerletChain.ts`, `MotionLab.tsx` | Hanging chains, censers, lamps, ropes; `SubframeBlur` | Fine. Reuse. |
| `src/engine/secondary/ImpactKit.ts` | `impactSpec` (energy → hit-stop, shake, dust count, sound tier), `hitStop`, `topple` (a rod falling over), `dustPlume`, `footDust`, `waterSplash` (crown, jet, rings), `rollBody` (disc with rolling resistance) | `topple` is a uniform rod. A table is not a rod. `rollBody` stops cleanly but never rocks to rest. |
| `src/engine/secondary/PropCoupling.ts`, `ContactSolver.ts`, `src/engine/contact/Touch.ts` | Held props, hand-offs, set-down, and the 16 touch interactions (pour, haulNet, rollStone, pushBlock…) with body timings | These move the PEOPLE. T16 must supply the THING's physics that they hold on to. |
| `src/engine/secondary/WindField.ts`, `Garments.ts`, `ClothStrip.ts` | One wind per shot, cloth | Reuse the wind for smoke, dust, rain, flames. |
| `src/engine/world/PremiumWater.tsx` | Painted lake surface (colour by distance, crests, glitter, swash), `WaterContact` foam | Not tied to `seaHeight`. A boat's buoyancy and the painted water do not share one wave function. |
| `docs/research/ULTRA_2026-12/15_CONTACT_RESEARCH.md` | Human timings for pouring (§8), the tomb stone (§12: Kloner's count, weights, push forces), nets (§13), the boat (§14) | This file builds on those. It does not repeat them. |
| `package.json` | Remotion 4.0.547, React 18.3.1, three 0.169, TypeScript 5.6.3. Node on this PC is v26.13.1. `esbuild` is present in `node_modules`. | **No physics engine is installed.** No Voronoi library. |

Five things in the repo that this research disagrees with are listed in section 8.

---

# 1. A 2D rigid-body engine for the bake step

## 1a. The most important point

The browser never runs the engine. Node runs it once and writes a JSON file. Remotion only reads the JSON. So **the picture is always deterministic, whichever engine is used**, because every render tab reads the same numbers.

Engine determinism still matters for one reason: when someone re-bakes an unchanged scene (on this PC, or in the cloud workspace), the file should come out identical. Then git shows no change and the golden-frame check still passes. So the question is not "will renders flicker" (they will not). It is "is the bake repeatable".

Remotion's own rule is the same one this project already follows: frames are rendered in several tabs, tabs do not share state, and a component must show the same picture every time it is called for a frame. [M] [Remotion: Flickering](https://www.remotion.dev/docs/flickering)

## 1b. The engines compared

Versions, licences, sizes and dates below were read from the npm registry today (`npm view`). "Size" is the unpacked package. It does not matter for the video bundle, because the engine is a devDependency used only by the bake script.

| Engine | Version, licence, size, last publish [M] | Determinism | Fixed step API | Solver and stacking | Fast things (CCD) | Sleep | Reading results and events | Known pitfalls |
|---|---|---|---|---|---|---|---|---|
| **Rapier 2D** `@dimforge/rapier2d-deterministic-compat` | 0.21.0, Apache-2.0, 12.2 MB (the non-compat build is 4.1 MB), Sept 2026 | **Documented, cross-machine.** "The WASM/Typescript/JavaScript version of Rapier is fully cross-platform deterministic". Same version + same start values + bodies added in the same order = "the exact same results" across browsers, systems and processors. `world.takeSnapshot()` can be hashed to prove it. [M] [Rapier: determinism](https://rapier.rs/docs/user_guides/javascript/determinism/) | `world.timestep = 1/240; world.step(eventQueue)`. Default dt is 1/60. [M] [IntegrationParameters](https://docs.rs/rapier2d/latest/rapier2d/dynamics/struct.IntegrationParameters.html) | Soft-constraint solver with 4 solver iterations by default, warm starting. `length_unit` scales every tolerance ("Rapier is tuned for human-scale objects measured in meters"). [M] same page | Per body: `setCcdEnabled(true)`, off by default. Also "soft CCD" (`setSoftCcdPrediction`). [M] [Rapier: rigid bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies) | Automatic; `setCanSleep`. [M] same page | `body.translation()`, rotation, `linvel()`, `angvel()`. Contact-force events: enable `ActiveEvents.CONTACT_FORCE_EVENTS`, set `setContactForceEventThreshold`, then `eventQueue.drainContactForceEvents(...)`. [M] [Rapier: advanced collision detection](https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js) | WASM: needs `await RAPIER.init()`. Event objects must not be kept after the callback. `Math.sin`/`Math.cos` used to BUILD the scene are not cross-machine exact, so start values should be plain numbers. [M] determinism page. Default tolerances are about 5 mm, so small objects need `length_unit` set. |
| **planck** (`planck`, the Box2D 2.x rewrite) | 1.5.1, MIT, 9.1 MB, Oct 2026 | **No written guarantee.** It is plain TypeScript with no randomness, so the same Node build gives the same result. Across machines it is very likely identical but nobody promises it. [E] | `world.step(1/60, velocityIterations, positionIterations)` (recalled; the docs index page did not show it) | Box2D's sequential-impulse solver with warm starting. Box2D is the reference for stable box stacks. | Yes (time-of-impact for "bullet" bodies and for dynamic against static) (recalled) | Yes, `timeToSleep` 0.5 s. [M] [planck Settings.ts](https://raw.githubusercontent.com/piqnt/planck.js/master/src/Settings.ts) | Plain objects: `body.getPosition()`, `getAngle()`. `post-solve` gives the impulse of each contact (recalled) | Tuned in metres: `linearSlop` 0.005 m, `polygonRadius` 0.01 m, `velocityThreshold` 1.0 m/s, polygons up to 12 corners. [M] same file. A 2 cm coin or a 3 cm sherd is smaller than these tolerances unless the scale is changed (`lengthUnitsPerMeter`). |
| **matter-js** | 0.20.0, MIT, 0.9 MB, June 2024 | No guarantee found. | `Engine.update(engine, delta)` | Its own solver. Claims "stable stacking and resting" [M] [matter-js](https://github.com/liabru/matter-js); needs tuning for heavy-on-light stacks [E] | **None built in.** Fast bodies tunnel through thin ones; the request has been open for years. [M] secondary sources: [Phaser forum](https://phaser.discourse.group/t/prevent-objects-from-passing-through-walls-tunneling/1883), [2026 engine comparison](https://app.cinevva.com/tutorials/2026-01-18-game-physics-libraries) | Yes | Plain objects, collision events | No release for two and a half years. A falling jar at 4.4 m/s moves 1.8 cm per 240 Hz step, so thin sherds can pass through the floor. |
| **box2d-wasm** | 7.0.0, Zlib, 2.0 MB, April 2022 | No claim. It wraps Box2D **v2.4.1**, not v3. [M] [npm: box2d-wasm](https://www.npmjs.com/package/box2d-wasm) | `world.Step(dt, 8, 3)` | Box2D 2.4 | Yes | Yes | Embind objects that must be destroyed by hand | Unmaintained since 2022. Awkward memory handling. |
| **box2d3-wasm** (Box2D v3) | 7.0.1, MIT, 4.2 MB, Dec 2026 | The C library is cross-platform deterministic ("Box2D now has 3 levels of determinism: algorithmic, multithreaded, and cross-platform") but only with strict compiler settings, and the author calls it "easy to break". [M] [Box2D: Determinism](https://box2d.org/posts/2024/08/determinism/). I found **no** determinism statement for the WASM build. | `b2World_Step(world, dt, subSteps)` | "Soft Step" solver: sub-stepping + soft contacts + relaxation, chosen by Box2D's author after comparing eight solvers. [M] [Box2D: Solver2D](https://box2d.org/posts/2024/02/solver2d/) | Yes | Yes | C-style handles | Young package. Best solver on paper, least proven from JavaScript. |
| **p2-es** | 1.2.3, MIT, 0.7 MB, Nov 2023 | No claim. | `world.step(fixedTimeStep, dt, maxSubSteps)` [M] [p2-es](https://github.com/pmndrs/p2-es/) | Gauss-Seidel | Per-body CCD threshold (recalled) | Yes | Plain objects | No release since 2023; rated "inactive". [M] [Snyk via search](https://snyk.io/advisor/npm-package/p2-es) |

A note on Box2D's own advice, which applies to every engine here: smaller time steps beat more solver iterations. "Smaller time steps are more effective than more iterations." [M] [Box2D: Solver2D](https://box2d.org/posts/2024/02/solver2d/). That is why the bake should step at 240 Hz and not at 30 Hz with many iterations.

## 1c. Recommendation

**Use Rapier 2D, package `@dimforge/rapier2d-deterministic-compat`, as a devDependency.** Reasons:

1. It is the only engine in the table whose JavaScript build has a written cross-machine determinism guarantee, and it gives a way to prove it (hash the snapshot).
2. It has per-body CCD, sleeping, contact-force events with a threshold, kinematic bodies (for a table driven by hands), collision groups (needed for depth lanes, see 1e), and convex-hull colliders with any number of corners (needed for sherds).
3. `length_unit` lets small objects (coins, sherds, cups) be simulated without rescaling the whole world.
4. It was released three months ago and is actively maintained.
5. The "compat" build carries its WASM inside the JavaScript file, so it loads in Node with one `await RAPIER.init()` and needs no bundler setup. [M] [Rapier: getting started](https://rapier.rs/docs/user_guides/javascript/getting_started_js)

**Fallback: planck 1.5.1.** Use it if Rapier's WASM build gives trouble under `npx tsx` on this PC, or if a contact has to be debugged line by line. planck is plain TypeScript, so a breakpoint can be put inside the solver. Its two costs: no written determinism guarantee, and the scale must be changed for small objects.

**Not recommended:** matter-js (no CCD, stale), p2-es (stale), box2d-wasm (old Box2D, stale). box2d3-wasm is worth a second look in a year.

What I could NOT verify: that the compat build initialises cleanly under Node 26 with `tsx`, and the exact TypeScript names of a few calls (`world.lengthUnit`, `event.totalForceMagnitude()`). Check them against the installed `.d.ts` files before writing the bake.

## 1d. Settings for the bake

| Setting | Value | Why |
|---|---|---|
| Units inside the engine | metres, kilograms, seconds. **y grows DOWN**, gravity `{x: 0, y: +9.81}` | Same direction as the screen, so there are no sign mistakes. Convert to rig units (× 400) only when writing the file. |
| Step rate | **240 Hz** (4.17 ms). 480 Hz for the jar shatter. | At 4.43 m/s (a 1 m fall) a body moves 1.8 cm per 240 Hz step. Sherds are 2 to 8 cm. CCD stays on for anything thinner than 2 cm. |
| Sample rate written to the file | **60 Hz** | Two samples per frame. `SubframeBlur` and the 30 fps picture both read true data. |
| `length_unit` | 0.1 (typical object 10 cm) | Tolerances shrink from about 5 mm to about 0.5 mm. [M] default `normalized_allowed_linear_error` 0.005, `normalized_prediction_distance` 0.02, both "scaled by length_unit". [IntegrationParameters](https://docs.rs/rapier2d/latest/rapier2d/dynamics/struct.IntegrationParameters.html) |
| Solver iterations | 8 (default 4) | Cheap at bake time. Things resting on a table must not creep. |
| CCD | on for coins, sherds, cups; off for the table and the stone | |
| Scene construction | Bodies created in a fixed order from a plain list. No `Math.random`. Seeded jitter from an integer hash, like `hash1` in SimCore. Angles given as numbers, not computed with `Math.sin` at build time. | The determinism conditions on Rapier's page. |

## 1e. Three traps of a side-view 2D simulation

1. **Everything is in one plane.** In a side view, twelve coins on a table are twelve bodies on one line. They would knock into each other in ways they never do in depth. Fix: give every loose object a **depth lane** (0 to 3). Lanes collide with the table, the floor and themselves, not with other lanes (collision groups). Draw each lane a few units higher on screen and slightly smaller. `spill` in PhysicsEngine already does this with its `z` value.
2. **A table is a top with legs, not a box.** Build it as ONE body with three colliders (top plank, two legs). Then things can fall between the legs and the table lands on a leg, not on a solid side.
3. **Round things in a side view.** A jar seen from the side is a silhouette. Its sherds are flat polygons cut from that silhouette (section 5). They fall, slide and rock in the plane. That reads well. A coin seen from the side is a thin bar or an ellipse; its wobble is drawn, not simulated (section 3a).

## 1f. Bake script outline (TypeScript, untested)

```ts
// tools/bake_physics.ts          run:  npx tsx tools/bake_physics.ts templeTable
// The ONLY file that imports the engine. Scenes import the JSON it writes, never this.
import RAPIER from '@dimforge/rapier2d-deterministic-compat';
import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {SCENES} from '../src/engine/physics/scenes';              // plain data: SimScene builders
import type {SimScene, Bake, BakeTrack, BakeEvent} from '../src/engine/physics/types';

const BAKER = 3;                    // bump when this script changes what it writes
const U = 400;                      // rig units per metre
const SIM_HZ = 240, OUT_HZ = 60;
const Q = 10;                       // 1/10 rig unit  (0.25 mm)
const QA = 10;                      // 1/10 degree

async function bake(name: string): Promise<Bake> {
  const scene: SimScene = SCENES[name]();
  const hash = createHash('sha1')
    .update(JSON.stringify(scene.data)).update(String(BAKER)).update(RAPIER.version())
    .digest('hex').slice(0, 16);

  await RAPIER.init();
  const world = new RAPIER.World({x: 0, y: 9.81});               // y DOWN, metres
  world.timestep = 1 / (scene.simHz ?? SIM_HZ);
  world.lengthUnit = 0.1;                                         // confirm the name in the .d.ts
  world.numSolverIterations = 8;
  const queue = new RAPIER.EventQueue(true);

  // 1. bodies, in list order (order is part of determinism)
  const bodies = scene.data.bodies.map((b) => addBody(world, b)); // dynamic | fixed | kinematic; colliders with
                                                                  // density, friction, restitution, lane groups, ccd
  const tracks: BakeTrack[] = scene.data.bodies.map((b) => ({id: b.id, f0: 0, x: [], y: [], a: [], sleepAt: -1}));
  const events: BakeEvent[] = [];
  const prevV = bodies.map(() => ({x: 0, y: 0}));

  const simHz = scene.simHz ?? SIM_HZ, every = simHz / OUT_HZ;
  const steps = Math.round(scene.data.duration * simHz);
  for (let s = 0; s <= steps; s++) {
    const t = s / simHz;

    // 2. kinematic drivers (hands lifting the table edge, a shoulder on the stone) — pure functions of t
    for (const k of scene.drivers ?? []) {
      const p = k.at(t);                                          // metres, radians
      bodies[k.body].setNextKinematicTranslation({x: p.x, y: p.y});
      bodies[k.body].setNextKinematicRotation(p.a);
    }
    // 3. releases and swaps: kinematic -> dynamic at k.release; whole jar -> sherds on its first hard contact
    for (const sw of scene.swaps ?? []) if (!sw.done && sw.when(t, events)) doSwap(world, bodies, tracks, sw, s / every);

    // 4. sample at 60 Hz (before the step, so sample 0 is the start pose)
    if (s % every === 0) bodies.forEach((b, i) => {
      if (!b || tracks[i].sleepAt >= 0) return;
      const p = b.translation(), a = b.rotation();
      tracks[i].x.push(Math.round(p.x * U * Q)); tracks[i].y.push(Math.round(p.y * U * Q));
      tracks[i].a.push(Math.round((a * 180 / Math.PI) * QA));
      if (b.isSleeping()) tracks[i].sleepAt = s / every;           // stop writing; playback holds the last pose
    });

    world.step(queue);

    // 5. impacts, engine-independent: a jump in velocity that gravity cannot explain is an impulse
    bodies.forEach((b, i) => {
      if (!b || !b.isDynamic()) return;
      const v = b.linvel(), dvx = v.x - prevV[i].x, dvy = v.y - prevV[i].y - 9.81 / simHz;
      const J = b.mass() * Math.hypot(dvx, dvy);                   // newton-seconds
      if (J > (scene.minImpulse ?? 0.02)) pushEvent(events, {t, body: i, x: b.translation().x * U, y: b.translation().y * U,
        J, v: Math.hypot(prevV[i].x, prevV[i].y), kind: 'hit'});   // merge events of one body closer than 50 ms
      prevV[i] = {x: v.x, y: v.y};
    });
    // (also drain queue.drainContactForceEvents to learn WHICH two bodies touched, and mark 'slide' / 'roll')
  }
  return {v: 1, name, hash, baker: BAKER, engine: 'rapier2d-det ' + RAPIER.version(), outHz: OUT_HZ, unit: 1 / Q,
          angUnit: 1 / QA, duration: scene.data.duration, tracks: tracks.map(deltaEncode), events};
}

// CLI:  --check  compares the stored hash with the scene's hash and exits 1 if stale (used by qa_all)
```

Why step 5 computes its own impulses: it works with any engine, it gives one number in newton-seconds per hit, and it needs no engine event API. The contact-force events are only used to learn which pair touched.

---

# 2. Bake file design

## 2a. What goes in the file

```jsonc
{
  "v": 1,                          // schema version
  "name": "templeTable",
  "hash": "9f2c41d07ab3e655",      // sha1 of (scene data + baker version + engine version), 16 hex
  "baker": 3,
  "engine": "rapier2d-det 0.21.0",
  "outHz": 60,                     // samples per second
  "unit": 0.1,                     // one integer step = 0.1 rig unit
  "angUnit": 0.1,                  // one integer step = 0.1 degree
  "duration": 4.0,
  "tracks": [
    {"id": "table", "f0": 0,       // first sample index (a sherd born at the break starts later)
     "x0": 21600, "y0": 48200, "a0": 0,
     "dx": [0, 0, 3, 7, 12],       // deltas from the previous sample, integers
     "dy": [0, 0, -2, -6, -11],
     "da": [0, 0, 4, 9, 15],
     "sleepAt": 171}               // after this sample the body holds its last pose (nothing more is stored)
  ],
  "events": [
    {"t": 1.412, "kind": "hit", "body": "table", "other": "floor", "x": 3120.5, "y": 6200.0,
     "J": 21.4, "v": 3.1, "lane": 0},
    {"t": 1.412, "kind": "break", "body": "jar", "x": 2980.0, "y": 6200.0, "J": 13.3, "v": 4.4}
  ]
}
```

## 2b. Design choices and why

| Question | Choice | Why |
|---|---|---|
| Quantisation of position | integers of **0.1 rig unit** (0.25 mm). On a 1080-wide frame at scale 1 that is far below one pixel. | The eye sees about 0.3 px of jitter on a resting object. 0.1 unit is safe at camera zoom 3. |
| Quantisation of angle | **0.1 degree** | A 1 m table edge moves 0.7 units for 0.1°. Below a pixel. |
| Delta coding | Store the first value, then differences. | A resting or slowly moving body writes "0" or one digit per sample. |
| Sleep | `sleepAt` = the sample where the engine put the body to sleep. Playback holds the last pose for ever. | A coin that stopped at 2.1 s costs nothing for the rest of a 10 s shot. |
| Size [E] | A moving body: about 3 numbers × 3 to 4 characters per sample = **0.6 to 0.8 kB per second** at 60 Hz. A resting body: about 6 bytes per sample until it sleeps, then 0. The table scene (1 table, 20 objects, 4 s, most asleep by 2.5 s): **about 30 to 40 kB**. The jar (30 sherds, 3 s): about 40 kB. | Counted from the digits a typical delta needs. Small enough to commit to git and to import as a module. |
| Interpolation at playback | **Linear** between the two nearest 60 Hz samples for x and y. Shortest-arc linear for the angle. Never a spline. | A contact makes the velocity jump. A spline rounds the corner and the object seems to dip into the floor or to bounce before it touches. Two samples per frame are dense enough for linear. |
| Before the first sample / after the last | Hold the first pose / hold the last pose. A track with `f0 > 0` (a sherd) is **not drawn** before `f0`. | The whole jar is drawn until the break sample, the sherds from the break sample on. One swap, on one frame. |
| Events | Time in seconds (not frames), position in rig units, impulse `J` in N·s, speed before the hit `v` in m/s, kind (`hit`, `slide`, `roll`, `break`, `splash`), the two bodies. Events of one body closer than 50 ms are merged (the strongest wins). | Sound, dust, shake and hit-stop all read this list. `impactSpec` in ImpactKit already turns mass and speed into dust count, shake and sound tier. |
| Versioning | `hash` over the scene's plain data + the baker version + the engine version. `tools/bake_physics.ts --check` recomputes it from the scene and fails if the stored file is stale. Run it inside `qa_all.py`. | A changed scene can never be rendered with an old bake. |
| Loading in Remotion | `import bake from '../../baked/templeTable.bake.json'` (`resolveJsonModule` is already on in `tsconfig.json`). | A module import is synchronous and is part of the bundle, so every tab has it before frame 0. No `delayRender`, no fetch. |
| Where files live | `src/baked/<name>.bake.json`, committed. | They are small, and the cloud workspace then renders without re-baking. |

## 2c. How film and game pipelines do it (two paragraphs)

Film and VFX studios do exactly this: simulate once, write the result, and let everything downstream read it. **Alembic** is the standard interchange file. Blender's manual describes it as storing the baked result of "an arbitrarily complex animation and simulation process" (animated vertex positions and transforms) and "very specifically not" the rig or the node graph that made it. It stores values sampled over time, not frames, and can hold several samples per frame for motion blur. [M] [Blender manual: Alembic](https://docs.blender.org/manual/en/4.5/files/import_export/alembic.html). **Houdini** writes a simulation to disk with a File Cache node: one file per frame (`.bgeo.sc` by default), with a "Simulation" switch that tells it each frame depends on the one before. [M] [SideFX: caching](https://www.sidefx.com/docs/houdini/dyno/cache.html). Lighting and rendering then read the cache; they never re-run the solver. Our bake is a tiny Alembic: transforms only, sampled at 60 Hz, plus an event list.

Games have two kinds of replay. An **input replay** stores only the players' inputs and re-runs the simulation; it needs bit-exact determinism ("Exact down to the bit-level"), which is hard because "there's no silver bullet" for floating point across compilers and machines. [M] [Gaffer On Games: Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/). A **state replay** stores positions and orientations every tick and simply plays them back; it is bigger but needs no determinism at all. Ours is a state replay, on purpose, because the browser must not run the solver. The other game rule we keep is the fixed time step: "the renderer produces time and the simulation consumes it in discrete dt sized steps", with interpolation between two stored states for display. [M] [Gaffer On Games: Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/)

---

# 3. Real numbers for the five test cases

## 3a. Table flip (Matthew 21:12, John 2:15)

### The table

| Fact | Value | Label |
|---|---|---|
| A small money-changer's table: plank top about 1.0 m × 0.5 m × 3 cm on a trestle or four legs, 0.70 m high | top 8 kg + frame 6 kg = **13 to 16 kg** | [E] 0.015 m³ of plank at 550 kg/m³ (pine or cedar, recalled) is 8.3 kg; legs and rails about 6 kg. A first-century source for the size was (not found). A low table of 45 cm is also defensible. |
| In rig units | top 400 × 200 units (side view shows the 200), height 280 units | conversion |
| Things on it | scales, a small cash box (2 to 4 kg), stacks and loose coins (0.5 to 1.5 kg), a bowl | [E] |
| Tyrian shekel (the Temple-tax coin) | **14.3 g**. Diameter (not found); about 25 to 28 mm (recalled) | [M] one specimen, 14.320 g: [British Museum](https://www.britishmuseum.org/collection/object/C_1878-0301-370) |
| Denarius of Tiberius | **3.3 to 3.7 g, 17 to 18 mm** | [M] [Wulfing collection, Washington University](https://johnmaxwulfing.wustl.edu/ruler/tiberius) (3.67 g, 18.04 mm); a Berlin specimen 3.26 g, 17 mm (search summary) |
| Coin on screen at scale 1 | shekel 10 to 11 units across, denarius 7 units | conversion. Small. Use a close shot, or accept that coins read as glints. |

### Friction and bounce

| Pair | Value | Label and source |
|---|---|---|
| Wood on stone, sliding | **0.2 to 0.4** | [M] [physics textbook appendix](https://ecampusontario.pressbooks.pub/physicsfundamentals/back-matter/appendix/) |
| Wood on concrete, wood on brick (rougher paving) | 0.62, 0.6 | [M] [Engineering Toolbox](https://engineeringtoolbox.com/friction-coefficients-d_778.html) |
| Use for a table on Temple paving | **0.4 to 0.5** | [E] between the two |
| Metal on wood (coins on the table top) | 0.2 to 0.6 (recalled from the same table); use 0.3 | [E] |
| Bounce (restitution), wooden block on concrete | 0.40 to 0.55 | [M] a general guide, not a study: [Stanford Advanced Materials](https://samaterials.com/content/coefficient-of-restitution.html) |
| Bounce of a whole table landing on an edge or a leg | **0.15 to 0.3** | [E] a frame of joints loses far more than a solid block. ImpactKit already uses 0.3 for a table. |
| Bounce of a coin on stone | flat 0.1 to 0.3, on edge 0.4 to 0.5 | [E] the same guide gives 0.4 to 0.6 for a steel ball on concrete; a flat disc slaps and loses more |

### The tipping point

Seen from the side the table is a rectangle 0.5 m deep and 0.7 m high. It turns about the foot line of the far legs.

- Centre of mass: about 0.54 m high (the top is the heavy part) and 0.25 m in from the far legs. [E] (8.3 kg at 0.685 m + 6 kg at 0.34 m) ÷ 14.3 kg.
- **Balance angle = atan(0.25 ÷ 0.54) = about 25°.** [E] With a cash box on top it is 22 to 23°.
- So the hands must raise the near edge by 0.5 m × sin 25° = **21 cm (85 units)**. Up to that point the table would fall BACK if let go. Past it, gravity finishes the job.

### Timing at 30 fps

| Phase | Time | Frames | Label |
|---|---|---|---|
| Hands under the edge, the heave up to the balance angle | 0.30 to 0.40 s | 9 to 12 | [E] an angry heave; the edge rises 21 cm |
| Turning speed as it passes balance | 1 to 2.5 rad/s (60 to 140°/s) | | [E] 25° in 0.35 s, still speeding up |
| **Balance to the far side slapping the floor** (another 65° of turn) | **0.40 to 0.57 s** | **12 to 17** | [E] energy equation, turning about the foot line: ω² = ω₀² + 28 × (1 − cos φ), with ω₀ = 2 and 1 rad/s |
| Turning speed at the slap | about 4.5 rad/s (260°/s) | 8.6° per frame | [E] same equation |
| Speed of the top's far edge at the slap | about **3.2 m/s** (1,270 units/s, 42 units per frame) | | [E] 0.7 m × 4.5 rad/s |
| Whole flip, hands to slap | **0.7 to 1.0 s** | **21 to 30** | sum |
| Rebound and rocking on its side | 0.3 to 0.6 s, two or three rocks, each smaller | 9 to 18 | [E] |
| A violent heave carries it on over, onto its top | at about 1.2 to 1.5 s | 36 to 45 | [E] it needs about 2.5 rad/s left after the first slap |

The motion is slow first and fast last. The first 25° take as long as the last 65°.

### What the things on the table do

1. **Frames 0 to 4 (the heave starts).** Nothing slides yet. Things start to slide when the tilt passes the friction angle: atan(0.3) = 17° for coins, atan(0.5) = 27° for a wooden box. [E] The table reaches 17° in about 0.25 s, so there is almost no time to slide (at 25° a coin gains only 1.5 m/s², about 2 cm in 0.15 s).
2. **Frames 4 to 12 (near edge rising fast).** Objects on the NEAR half are pushed up by the top. They leave it with the top's own speed at their spot: speed = distance from the pivot × turning speed = 0.1 to 0.5 m × 2 to 4.5 rad/s = **0.2 to 2.2 m/s**, directed up and away from the thrower. [E] Objects near the far legs hardly move; they tip off the far edge and drop.
3. **So there are two groups.** A lobbed arc from the near side (coins rising 5 to 20 cm above the top, landing 0.4 to 1.0 m beyond the table 0.4 to 0.5 s later). And a pour off the far edge straight down (landing within 20 cm of the far legs after about 0.35 s). [E] ballistic from 0.7 to 0.9 m.
4. **Nothing leaves on the same frame.** The spread of release is about 6 to 8 frames.
5. **The cash box** (3 kg, wide base) slides, hits the floor on a corner, and tumbles once. A jar or bowl on the table follows case 3b.

### Coins after they land

| Fact | Value | Label |
|---|---|---|
| Fall from the table top (0.75 m) | 0.39 s, 11.7 frames, lands at 3.8 m/s | physics |
| Bounces | 2 to 4. With restitution 0.4: first hop 12 cm high and 0.31 s long, then 0.12 s, then 0.05 s | [E] |
| Some land on edge and roll | 0.3 to 1.0 m/s, for 0.5 to 3 m, on a curve that tightens as the coin leans | [E] |
| Final wobble ("Euler's disk") | the coin leans, its rim rolls round a circle, and it settles in **1 to 3 s** | [E]; the toy disc lasts about 100 s: [M] [Plus Magazine on Moffatt 2000](https://plus.maths.org/content/old-problem-new-spin) |
| How it ends | the wobble gets FASTER as the coin gets flatter, then stops abruptly: "a shudder and a whirring sound of increasing frequency" | [M] [Wikipedia: Euler's Disk](https://en.wikipedia.org/wiki/Euler%27s_Disk); [Moffatt, Nature 2000](https://www.nature.com/articles/35009017/) |
| Wobble rate | 12 Hz at a 30° lean, 21 Hz at 10°, 46 Hz at 2° (shekel, radius 13.5 mm) | [E] from Moffatt's relation Ω² sin α = 4g/a (recalled; the paper itself was not opened) |
| Where the coins end up | most within 0.5 to 1.5 m of the table, a few rollers out to 3 m (200 to 1,200 units) | [E] |

**A fact that matters at 30 fps.** The wobble is 12 to 46 Hz. A 30 fps video cannot show anything faster than 15 Hz. So the wobble must NOT be simulated and sampled; it would alias into random flicker. Draw it instead: a soft ellipse whose height shrinks smoothly to a flat disc (lean angle α(t) = α₀ × (1 − t/T)^(1/3), the shape of Moffatt's law), with a rim highlight and a motion-blur ring. The coin's FACE turns slowly while the rim races, because the face rate is the wobble rate × (1 − cos α): about 2 rad/s at a 10° lean. [E]

### What a viewer must see, frame by frame

- The near edge leads; the table does not rise as a level slab.
- A slow start: over the first 4 frames the edge rises only about 5 cm.
- The balance point is passed without a pause, because the hands are still pushing.
- Things leave the top over 6 to 8 frames, in two groups.
- The table's far side slaps the floor at about frame 24 (± 4) with a 3 to 6 px shake and a low rolling dust line. It rebounds a few degrees and rocks.
- Coins are still bouncing after the table has stopped. The last coin wobbles down 1 to 3 s later. That late small sound is what sells the scene.
- The table's legs end pointing sideways or up, not back on the floor.

## 3b. A clay jar dropped from about 1 m

### The fall

| Fact | Value | Label |
|---|---|---|
| Fall time from 1.0 m | **0.45 s = 13.5 frames** | physics: √(2 × 1.0 ÷ 9.81) |
| Speed at the floor | **4.43 m/s** = 1,772 units/s = 59 units per frame | physics |
| Distance fallen by frame 3 / 6 / 9 / 12 / 13 | 20 / 78 / 177 / 314 / 368 units (of 400) | 2.18 × n² |
| Contact | between frame 13 and frame 14. Frame 13 shows the jar whole, 32 units above the floor. **Frame 14 shows it broken.** | |
| A local storage jar of Roman-period Israel | 49 cm tall, 33.4 cm across | [M] [The Jewish Museum, storage jar, 1st–2nd century CE](https://collections.thejewishmuseum.org/collection/398-storage-jar) |
| Its empty weight | (not found). 5 to 8 kg | [E] wall 7 to 10 mm, clay 1,800 to 2,000 kg/m³ |
| A hand jug of 20 to 25 cm | 0.8 to 1.5 kg empty, 2.5 to 4 kg full | [E] |
| Energy at the floor | 3 kg jar: 29 J. With 10 litres of water: about 130 J | m × g × h |
| Will it break at all? | Earthenware dropped more than about 0.3 to 0.5 m onto stone breaks. Below that it may chip or ring. | [E]. `RESTITUTION.clay = 0.15` in the repo makes a jar BOUNCE; for a 1 m drop on stone that is wrong. |

### How unglazed pottery breaks

| Fact | Value | Label and source |
|---|---|---|
| Crack speed in a brittle solid | about 0.3 to 0.6 of the surface (Rayleigh) wave speed. Measured in glass: **1,458 m/s** | [M] [American Ceramic Society: speed of cracks in glass](https://ceramics.org/ceramic-tech-today/video-speed-of-cracks-in-glass/); ranges: [Yavari & Khezrzadeh, arXiv 1004.4648](https://arxiv.org/pdf/1004.4648) |
| In earthenware | about 600 to 1,100 m/s | [E] softer and more porous than glass; scaled from the glass figure |
| Time for a crack to cross a 30 cm jar | **0.3 to 0.5 ms = about 1/80 of a frame** | [E] 0.3 m ÷ 600 to 1,100 m/s |
| So | **Never animate cracks growing over several frames.** The jar is whole on one frame and in pieces on the next. | follows from the row above |
| Crack pattern on impact | cracks run along the "meridians" away from the impact point (like orange segments), starting quasi-evenly spaced round it; other breaks run across them | [M] meridional cracks "with quasi-periodic angular distribution": [Wittel, Carmona, Kun, Herrmann, arXiv 1509.00979](https://arxiv.org/abs/1509.00979); egg-shell impact tests: [Wittel et al., arXiv cond-mat/0402461](https://arxiv.org/abs/cond-mat/0402461) |
| Sizes of the pieces | a **power law**: a few big, more medium, many small. The exponent depends on the object's shape, not much on the material. | [M] Oddershede, Dimon & Bohr 1993, as summarised in [arXiv 0911.4497](https://arxiv.org/pdf/0911.4497.pdf) (exponents 1.35 to 2.6 by dimensionality) |
| How many sherds, flowerpots 10 to 15 cm, dropped 0.9 m onto concrete, filled | **7 to 21** (four drops: 8, 10, 7, 21) | [M] [EXARC: Sherd Shatter Patterns Experiment](https://exarc.net/issue-2017-3/ea/sherd-shatter-patterns-experiment) |
| Same pots from 1.8 m | 10 to 30 (11, 30, 10, 27) | [M] same |
| Filled with water against filled with oats | water: average **22** sherds, and smaller. Oats: average **9**. | [M] same |
| Three vessels dropped from about 1.5 m, counting only sherds over 3 cm | **57, 20 and 21** (large, medium, small vessel); sherds from chips up to about 10 cm | [M] [MDPI Heritage 2025, pottery reconstruction](https://www.mdpi.com/2571-9408/8/5/167) |
| What survives large | the **rim**: every 0.9 m drop left at least one extra-large rim sherd; once almost the whole rim stayed in one piece | [M] EXARC |
| The base | in that test the bases shattered too (they were taped, so the pieces stayed together). A thick base that is NOT the impact point usually stays as one or two pieces. | [M] EXARC for the first sentence; [E] for the second |
| Where the pieces go | small sherds stay near the impact point, large ones travel farther | [M] EXARC |
| How far | higher drop = wider scatter; with water about twice as far as with oats at 1.8 m. Absolute distances are only in the figures (not given as numbers). | [M] EXARC |
| Scatter radius to use for a 1 m drop | most pieces within **0.3 to 0.8 m**, a few sliders to 1.5 m (120 to 600 units) | [E] a sherd leaving at 2 m/s and sliding with friction 0.5 stops in 0.4 m |
| Speeds of the pieces just after the break | 0.5 to 3 m/s outward; always less than the 4.4 m/s of the fall | [E] most of the energy goes into the break, sound and the floor |
| Spin | 1 to 5 turns per second, and each piece spins its own way | [E] |
| Rocking | curved sherds rock on their backs at 3 to 6 Hz for 0.5 to 1.5 s | [E] |
| Dust | little. Fired clay makes grit, not a cloud. One low puff 10 to 20 cm across that is gone in under 1 s. | [E] |
| If it held water | a flat sheet bursts out along the floor to 1 to 2 m in 0.3 to 0.5 s, then a puddle spreads for 1 to 2 s and stops | [E] |

### Sound timing

| Sound | When | Label |
|---|---|---|
| A sharp crack | on the contact frame (frame 14 of the drop). Sound from 3 m away arrives 9 ms later, so it is the same frame. | physics |
| Clatter of sherds | 0.05 to 0.8 s after, thinning out | [E] |
| Last ticks of a rocking sherd | up to 1.5 s after | [E] |
| Never | a boom or a sub-bass thud (the channel's own rule since Forgive v7) | CLAUDE.md |

### What a viewer must see, frame by frame

- The jar falls with gathering speed: 2, 9, 20, 35, 55… units. No easing at the bottom.
- It may turn a little as it falls (10 to 40° in all). It does not flutter.
- Frame 13: whole. Frame 14: already apart, the pieces 0 to 6 cm from where they started, the impact point crushed to small bits.
- Pieces fly low. Few rise more than 20 cm. Most slide.
- The rim (or half of it) goes off as one big arc-shaped piece and rocks.
- Pieces stop one by one over 0.5 to 1.5 s. They stay. Nothing fades out.

## 3c. Pouring water from a jar into a basin (John 13:5)

Doc 15 §8 gives the hand timings (a cup pour takes 3.2 to 8.7 s [M]; people tilt back BEFORE the cup is full [M]). This section is the water.

### Flow

| Fact | Value | Label |
|---|---|---|
| Speed of water leaving a hole under a head h (Torricelli) | v = √(2 g h): 2 cm → 0.63 m/s, 5 cm → 0.99 m/s, 10 cm → 1.40 m/s | physics |
| Flow over a jar's lip (a small weir) | Q ≈ ⅔ × 0.6 × width × √(2g) × depth^1.5. A 5 cm wide tongue of water 1 cm deep gives **0.09 l/s**; 2 cm deep gives **0.25 l/s** | [E] standard weir formula with a discharge factor of 0.6 |
| Agrees with doc 15 | "a thumb-thick stream carries about 70 to 130 ml per second" | doc 15 §8a |
| A generous two-handed pour from a big jar | 0.3 to 0.5 l/s | [E] |
| Speed leaving the lip | 0.3 to 0.6 m/s, pointing along the lip's tilt | [E] about √(g × depth) |

### The shape of the stream

| Fact | Value | Label |
|---|---|---|
| Path | a parabola from the lip. Falling 30 cm takes **0.25 s (7.4 frames)** and it arrives at **2.5 m/s**. It has moved 12 cm sideways if it left level at 0.5 m/s. | physics |
| Thinning | the stream gets faster, so it gets thinner: radius × (speed at lip ÷ speed here)^½. After a 30 cm fall its radius is **0.45 of the radius at the lip**. | physics (same volume per second must pass every height) |
| From a wide lip | it leaves as a flat ribbon and surface tension pulls it into a round rope within 5 to 10 cm | [E] |
| When a stream breaks into drops | waves longer than the stream's circumference grow; the fastest-growing one is **9.02 × the radius** long | [M] [Wikipedia: Plateau–Rayleigh instability](https://en.wikipedia.org/wiki/Plateau%E2%80%93Rayleigh_instability); 4.508 diameters in [arXiv 1810.09267](https://arxiv.org/pdf/1810.09267) |
| Size of the drops | about **1.9 × the stream's diameter** | [E] the volume of one 9.02-radius length made into a ball |
| A thin trickle, 2 mm across | breaks up after about **10 to 15 cm** of fall | [E] growth time 12 ÷ (0.34 × √(surface tension ÷ (density × radius³))) = 0.13 s (the 0.34 factor is recalled). An everyday stream of that kind "becomes unstable after about 15 cm": [M] same Wikipedia page |
| A stream 8 to 15 mm across | break-up time about 1 s or more. It stays in one piece for the whole 20 to 60 cm fall into a basin. | [E] same formula |
| So | The MAIN stream is one unbroken rope. Only the start and the end of a pour (the thin trickle) break into drops. | This corrects doc 15 §8b, which said any stream falling more than 15 to 20 cm breaks up. |
| The start | 2 to 4 frames of drops and a thread, then it thickens over 0.2 to 0.4 s | [E] |
| The end | thins over 0.3 to 0.5 s, then 3 to 6 separate drops 0.1 to 0.2 s apart, then one last drop that hangs 0.3 to 1 s | [E] |
| Dribble | at a very low flow the water clings to the underside of the lip and runs down the outside of the jar (the "teapot effect") | (recalled) |

### Glugging

| Fact | Value | Label |
|---|---|---|
| When it happens | only when the mouth is completely filled by water, so air must gulp in against the flow: a NARROW neck tipped steeply. A wide-mouthed jar, or any jar tipped gently, pours smoothly with no glug. | [M] the phenomenon: [Wikipedia: Glugging](https://en.wikipedia.org/wiki/Glugging), [Clanet & Searby, J. Fluid Mech. 2004](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/on-the-glugglug-of-ideal-bottles/5A464C2AAC3343B091CF2B27D76E0E4C) |
| The rhythm | a wine-bottle size glugs about 3 to 5 times a second; a 10 to 20 litre narrow-necked jar about 1 to 2 times a second | [E] everyday observation. Clanet & Searby give the period as a formula, but I could not open the paper for a number. |
| At 30 fps | a 4 Hz glug is one pulse every 7 to 8 frames: the stream swells and thins, and the jar jerks a little in the hands | conversion |

### In the basin

| Fact | Value | Label |
|---|---|---|
| First water on a dry basin | a thin sheet races outward at 1 to 2 m/s, reaches the wall of a 35 cm basin in 0.1 to 0.2 s (3 to 6 frames), climbs it, falls back | [E] |
| Stream into standing water | it drags air down: a white, bubbling patch 3 to 5 stream-widths across, bubbles that rise and pop within 1 to 2 s | [E] |
| A single drop's crown | rises and is gone in about 20 to 50 ms, then a small central jet at about 85 ms | (recalled; the same figures are quoted in ImpactKit's own comment). The order (cavity, crown, collapse, central "Worthington" jet) is [M]: [arXiv 2011.10853](https://arxiv.org/pdf/2011.10853) |
| At 30 fps | a drop's crown lasts ONE frame. Draw: crown (1 frame), jet and one bead (2 frames), ring. | conversion |
| Slowest possible ripple | **23 cm/s**, at a wavelength of **1.7 cm**. No ripple on water travels slower. | [M] [Wikipedia: Capillary wave](https://en.wikipedia.org/wiki/Capillary_wave); [Fitzpatrick, Univ. of Texas](https://farside.ph.utexas.edu/teaching/315/Waves/node87.html) |
| Ripples in a shallow basin | speed = √(g × depth): 3 cm deep → 0.54 m/s, 10 cm deep → 0.99 m/s | physics |
| So in a 35 cm basin | a ring reaches the wall in **0.2 to 0.6 s** (6 to 18 frames), reflects, and the surface becomes a criss-cross | [E] |
| The whole surface rocking (slosh) | period **0.7 to 0.9 s** for a 35 cm round basin 5 to 10 cm deep; dies in 3 to 5 swings | [E] first sloshing mode of a round tank: ω² = g k tanh(k × depth), k = 1.841 ÷ radius |
| Level rise | a 35 cm basin has 0.096 m² of surface. At 0.3 l/s the level rises **3 mm per second** (1.25 units/s). | physics |
| So | the level change is invisible frame to frame and clear over 5 s. It must rise steadily and never jump. | |
| After the pour stops | bubbles gone in 1 to 2 s, slosh gone in 3 to 5 s, last ripples in 5 to 8 s | [E] |

### Cheap methods that suit a 2D storybook look

| Method | How | Deterministic? | Cost | Verdict |
|---|---|---|---|---|
| **A. Emission-time stream** (closed form) | A drop of water that left the lip at time τ is at p(τ) + v(τ)(t − τ) + ½ g (t − τ)² at time t. Draw the stream as the curve through τ = t − fall time … t. Width at each point from the flow rate Q(τ) and the local speed. | Yes. A pure function of t. The jar may move and tilt as it likes. | 20 to 40 points per frame | **Use this for the stream.** It gives the parabola, the thinning, the wobble when the jar shakes, and the lag when the jar tilts back, all for free. |
| **B. Seeded drops** | Each drop is a ballistic particle with a seeded birth time and size. For the start, the end, and splash beads. | Yes | trivial | Use with A. |
| **C. Blur-and-threshold ("gooey" / metaball)** | Draw A and B, blur them, then sharpen the alpha so close blobs merge into one skin. | Yes | An SVG filter: `feGaussianBlur` then `feColorMatrix` that multiplies alpha by about 18 to 20 and subtracts 7 to 10. [M] [CSS-Tricks: The Gooey Effect](https://css-tricks.com/gooey-effect/), [dev.to: SVG metaballs](https://dev.to/antogarand/svg-metaballs-35pj). Filters are slow on a full 1080 × 1920 frame, so give the filter a small region. | Optional polish where drops meet the stream. |
| **D. Modal surface** (closed form) | The basin's surface = the sum of 5 or 6 standing waves. Each "disturbance" (stream start, a drop, a hand) kicks the modes; each mode is a damped cosine. | Yes. A pure function of t and the event list. | 6 cosines per event | **Use this for the surface in the basin.** No stored state. |
| **E. Height-field (shallow-water) grid** | A row of columns that exchange water each step | Only if baked | needs a bake file per shot | Only if D looks too regular. |
| **F. Position-based fluids** | Hundreds of particles with density constraints | Only if baked | heavy; the look is "blobs", not storybook | **Do not use.** |

### What a viewer must see, frame by frame

- The stream starts as drops, thickens, and is thinner at the bottom than at the top.
- It bends when the jar moves; the bottom of the stream lags behind the lip by the fall time (about 7 frames).
- The landing point walks as the tilt changes.
- A white bubbly patch at the entry, rings going out at 0.3 to 0.6 m/s and coming back off the wall.
- The jar turns back while water is still in the air; the last of it lands 7 frames later.
- Three to six last drops, each with a one-frame crown.
- The surface rocks about once a second and is calm 3 to 5 s later.

## 3d. A fishing net hauled over the gunwale

Doc 15 §13 gives the nets (drag net, cast net, trammel), crews and body leans. Its pull rhythm for a trammel hauled into a boat is "40 to 60 cm per pull, about one pull every 1.0 to 1.5 s" (an estimate there). This section adds the physics of the net and the rail.

### Weights

| Fact | Value | Label |
|---|---|---|
| Linen is denser than water | 1.50 g/cm³ (cotton 1.54) | [M] [FAO: netting materials, sinking materials](https://www.fao.org/4/ah827e/AH827E03.htm) |
| So under water a linen net weighs | one third of its dry weight | physics (1 − 1 ÷ 1.5) |
| Dry weight of one layer of linen netting, 1 mm twine, 40 mm mesh | about 80 g per m² | [E] about 100 m of twine per m² at 0.8 g/m |
| A trammel section (three layers, 1.8 m × 35 m, from doc 15) | about 13 kg dry | [E] |
| Wet, out of the water | natural fibre holds roughly 50 to 100 % of its own weight in water: **20 to 25 kg**, plus ropes, cork floats and stone or lead sinkers (5 to 10 kg): **about 30 kg per 35 m, so about 1 kg per metre of net** | [E]. A measured figure for linen netting was (not found). |
| A musht (St Peter's fish) | up to 41 cm and 1.6 kg; a usual catch fish 0.3 to 1 kg | [M] maximum: [Wikipedia: Mango tilapia](https://en.wikipedia.org/wiki/Mango_tilapia) / [FishBase](https://www.fishbase.org/summary/1389); usual size [E] |
| **The weight jump at the waterline** | each metre of net weighs about 0.15 kg while under water and about 1 kg once it is in the air, more with fish | follows from the rows above |

### The rail (this is the important physics)

| Fact | Value | Label |
|---|---|---|
| A rope dragged over a fixed round rail | pull needed = load × e^(μ × wrap angle) (the capstan law). The rail's radius does not matter. | [M] [Wikipedia: Capstan equation](https://en.wikipedia.org/wiki/Capstan_equation) |
| Friction of wet rope on wood | about 0.3 to 0.5. A measured hemp-on-wood value was (not found); 0.5 is only a suggested guess on the article's talk page. | [E] |
| Wrap over a gunwale | about 90° (π ÷ 2) | geometry |
| So to HAUL | the hands pull **1.6 to 2.2 times** the weight that hangs outside | e^(0.3 × 1.57) = 1.6, e^(0.5 × 1.57) = 2.2 |
| And to HOLD | the hands need only **45 to 62 %** of that weight; the rail carries the rest | 1 ÷ those numbers |
| What that looks like | a hard pull, then an easy hold while the other hand reaches. The net does not slip back between pulls. With no friction it would. | |
| Pull force | 50 to 200 N for an ordinary haul; more than two men can lift when the net is full (Luke 5:6–7) | [E] |

### The motion

| Fact | Value | Label |
|---|---|---|
| Net speed while a hand pulls | 0.4 to 0.6 m in about 0.5 to 0.7 s, then held for 0.5 to 0.8 s | [E] from doc 15's cadence |
| The hanging part | swings in toward the hull on each pull and settles in 1 to 2 swings. A 0.6 m hanging length swings with a period of about 1.5 s. | physics: 2π√(L ÷ g) |
| Sinkers | arrive in a row, knock on the planking, and swing | [E] |
| Floats (cork) | lie on the water in a curve, then lift off one by one | doc 15 |
| Water coming off | a sheet for the first 0.3 to 0.5 s out of the water, then lines of drops from every low point of the sag and from each sinker for 2 to 4 s | [E] |
| Fish | hang as dead weight in the mesh, then flap: 4 to 8 beats a second in bursts of half a second | [E] |
| The boat | heels toward the hauling side by 4 to 8° and rocks 1 to 2° with each pull (section 6) | [E] |

### How XPBD ropes and cloth work (enough to build a 2D rope or net)

XPBD ("extended position-based dynamics") moves POINTS, then pushes them back until the rules (constraints) hold. `SimCore.ts` already does this. The method in plain steps, for every sub-step of length h:

1. **Predict.** Each free point: velocity += gravity × h; remember the old position; position += velocity × h.
2. **Pins.** Put pinned points where their driver says (a hand, the rail).
3. **Constraints.** For each pair of joined points with rest length L: error C = distance − L. The correction is Δλ = (−C − α̃ λ) ÷ (w₁ + w₂ + α̃), with α̃ = α ÷ h². w is 1 ÷ mass. α is the **compliance**, the inverse of stiffness (metres per newton); α = 0 means a rigid stick. Move each point along the line between them by its own w × Δλ. [M] [Macklin, Müller & Chentanez 2016, XPBD](https://matthias-research.github.io/pages/publications/XPBD.pdf) (I know this formula and SimCore's code matches it; the PDF itself could not be read by the fetch tool today.)
4. **Collisions.** Push any point that is inside a collider out along the surface normal by the depth d.
5. **Friction (missing in SimCore).** Look at how far the point moved ALONG the surface this sub-step. If that is less than μ × d, cancel it completely (the rope grips). If it is more, shorten it by μ × d (the rope slides with drag). This is what makes a wet rope hold on a rail, and it reproduces the capstan law over a round collider.
6. **Velocity.** velocity = (new position − old position) ÷ h. Then a little air damping.

Why compliance and not "stiffness 0 to 1": with plain PBD the rope gets stiffer when you add iterations or shorten the step. With compliance it behaves the same at any step size. And the tested rule for quality: **many sub-steps with ONE iteration each beat one step with many iterations.** [M] [Macklin et al. 2019, Small Steps in Physics Simulation](https://diglib.eg.org/handle/10.1145/3309486-3340247)

| Setting | Value for a hauled net | Why |
|---|---|---|
| Sub-steps per frame | 16 to 32 (480 to 960 Hz), 1 iteration | heavy sinkers on a light rope need small steps |
| Point spacing | 2.5 to 3 cm (10 to 12 units) | must be less than half the rail's radius or the rope cuts the corner |
| Rail collider | a circle of radius 5 to 6 cm (a rounded gunwale cap), friction 0.4 | |
| Stretch compliance | 0 (or 1e-7 m/N) | a rope does not visibly stretch |
| Bend stiffness | none for netting; a little for a thick wet rope | |
| Masses | rope points 1; sinker points 8 to 15; float points 0.3 | weight ratio is what makes it swing right |
| Damping | 2 to 3 per second in air; 6 to 10 for points under water, with gravity cut to one third | wet net is dead and heavy; under water it is nearly weightless |

**Two ways to build the net in a side view.**

- **"Ladder net" (recommended).** Two ropes side by side: the head rope (with floats) and the foot rope (with sinkers), joined by a cross-strand every 3 or 4 points. Simulate that ladder with XPBD. DRAW the mesh between the two ropes as diamond lines that follow the ladder. About 80 to 120 points. It drapes over the rail and sags between the hands.
- **"Fed rope" (cheapest).** Pin the top of the hanging part AT the rail. Let its top segment get shorter as the hands pull (length paid in = a function of time from the Touch plan). No rail collision is needed at all. The part inside the boat is a second chain pinned at the rail and at the hands. Use this for wide shots.

### What a viewer must see, frame by frame

- The net comes in by steps: move for about 18 frames, hold for about 18. During the hold it does not slip back.
- The hanging part swings in on each pull and is still by the next pull.
- The moment a metre of net leaves the water the men's lean deepens: it just became six times heavier.
- Water pours off, then drips for seconds.
- Sinkers knock on the hull. Floats lift off the water one at a time.
- The boat leans toward the net and nods on every pull.

## 3e. Rolling the stone from a tomb doorway

Doc 15 §12 already has the archaeology and the forces. In short, from that file:

| Fact | Value | Label and source |
|---|---|---|
| Tombs of the period near Jerusalem examined by Amos Kloner | more than 900 | [M] [Biblical Archaeology Society: How was Jesus' tomb sealed?](https://www.biblicalarchaeology.org/daily/archaeology-today/biblical-archaeology-topics/how-was-jesus-tomb-sealed/) |
| With a disc-shaped rolling stone | **4** | [M] same, from [Kloner, BAR 1999](https://library.biblicalarchaeology.org/article/did-a-rolling-stone-close-jesus-tomb/) |
| Which four (checked again today) | the tomb of Queen Helena of Adiabene, the Tomb of Herod's Family, a tomb next to it, and an elaborate tomb in the Kidron Valley | [M] search summary of [von Wahlde, BAR 2015](https://library.biblicalarchaeology.org/department/biblical-views-a-rolling-stone-that-was-hard-to-roll/). Kloner's own article is behind a paywall. |
| The normal stone | square or plug-shaped, like a stopper | [M] same BAS page |
| Disc at the Tomb of Herod's Family | 4.5 ft (1.37 m) tall; rolls across the entrance and back into a niche | [M] same |
| Disc stones of the period | at least 1.2 m across | [M] same |
| Weight of a 1.2 m disc 25 cm thick / a 1.5 m disc 30 cm thick | about 680 kg / about 1,270 kg | [E] doc 15, at 2.4 t/m³ |
| Density of building limestone (check on doc 15's figure) | 2,435 kg/m³; dense aggregate limestone 2,650 | [M] [Tyndall Stone properties](https://tyndallstone.com/about-us/properties), [Holcim EPD, Torr quarry](https://www.holcim.co.uk/sites/uk/files/docs/epd-torr-quarry-2025-bregenepd000676.pdf). So 2.4 was a fair choice. |
| Speed once moving | 0.1 to 0.3 m/s; 4 to 10 s to clear a doorway | [E] doc 15 |

**Which to draw** stays the owner's choice (doc 15 says so). Both the rare disc in a slot and the usual plug stone can be defended. The numbers below are for the disc. For a plug stone use the rigid-body bake: a block levered out and tipped onto its side.

### The extra physics for the disc

| Fact | Value | Label |
|---|---|---|
| A rolling disc behaves as if it were 1.5 times heavier | acceleration = force ÷ (1.5 × mass) | physics (solid disc: half its mass again is in the spin) |
| Rolling resistance of rough stone on a rock track | 3 to 8 % of the weight. A measured value was (not found). | [E] doc 15; `rollBody` in ImpactKit uses 5 % |
| To reach 0.2 m/s in 1 s (1,000 kg disc) | 300 N on top of the 300 to 800 N of rolling resistance | physics |
| **When the push stops** | it slows at 0.05 × 9.81 ÷ 1.5 = 0.33 m/s². From 0.2 m/s it stops in **0.6 s, within 6 cm**. | physics |
| So | It does not coast. A stone that keeps rolling for a metre on its own is wrong. | |
| Turn while rolling | distance ÷ radius. A 1.2 m disc rolled 1.2 m turns **115°**, at 0.2 m/s that is 19° per second: 0.6° per frame. | geometry |
| On screen | radius 240 units; it moves 2.7 units per frame at 0.2 m/s | conversion |
| Starting | it sits in a hollow or on a flat it has worn. A steady push does not start it. It is rocked: forward a few centimetres, back, forward farther. Each rock 1.0 to 1.5 s; over the top on the third or fourth. | [E] doc 15 §12d |
| Rocking to rest | when let go near a flat spot it rocks 2 or 3 times, each swing smaller and quicker (about 0.8 s, 0.5 s, 0.3 s; first swing 1 to 2°) and ends with a seat-down thud | [E] a real disc is not round: a 10 cm flat on a 0.6 m radius spans 9.5° |
| A sloped track | if the track slopes down toward the door, closing is easy and opening is uphill: add weight × sin(slope) | doc 15 (recalled there) |
| Grit and dust | grit is crushed along the contact line all the time it moves; small puffs 5 to 10 cm high are left behind the contact point; pebbles squirt sideways; a bigger low puff when it seats | [E] |
| Sound | grinding all the time it moves, stopping when it stops; one deep knock when it seats. Use the real stone-rolling recording, no sub-bass. | CLAUDE.md |

**How to get the rocking for free:** bake the disc as a slightly irregular polygon (24 to 32 corners, radius jittered ± 1 %, one or two flats) on a track with a shallow hollow at each end. The engine then makes it rock and seat by itself. The pushers are a kinematic "shoulder" body or a force that follows the Touch plan.

### What a viewer must see, frame by frame

- Two or three rocks before it goes. Each one bigger.
- Then a creep: under 3 units per frame. The texture on the face turns with it at exactly distance ÷ radius. No sliding of the texture against the ground.
- The pushers' feet step; the stone never outruns them.
- When they stop, it stops within about 6 cm, rocks back a degree or two, and sits.
- Grit and a thin dust line at the contact point only while it moves.

---

# 4. Effect recipes for a 2D storybook look

Every recipe is a pure function of time. Particles are numbered 0 to N−1. Particle i is born at a seeded time, lives a seeded life, and is re-born with a new seeded "generation". `thermalParticles` in PhysicsEngine already works this way and is the model.

## 4a. Fire

| Fact | Value | Label and source |
|---|---|---|
| A fire wider than a few centimetres "puffs": the whole flame swells at the base and sheds a rolling ring upward, at a steady rate | **f = 1.5 ÷ √(width in metres)** per second | [M] [Xia & Zhang, arXiv 1803.10400](https://arxiv.org/pdf/1803.10400) (0.48 √(g/D), "equivalent to f = 1.5/√D from Cetegen and Ahmed") |
| Torch, 8 to 10 cm wide | about 5 Hz (one puff every 6 frames) | from the formula |
| Small fire, 30 cm | 2.7 Hz (every 11 frames) | from the formula |
| Fire, 60 cm | 1.9 Hz (every 16 frames) | from the formula |
| Bonfire, 1 m | 1.5 Hz (every 20 frames) | from the formula |
| Flame height | L = 0.235 × Q^(2/5) − 1.02 × D (Q = heat in kW, lengths in m) | [M] Heskestad's formula as listed in [arXiv 2008.12209](https://arxiv.org/pdf/2008.12209) |
| Torch (about 3 kW, 7 cm) | 0.29 m = **115 units** | [E] the kW figure is my guess |
| Small wood fire (30 kW, 40 cm) | 0.5 m = 200 units | [E] |
| Cooking fire (100 kW, 60 cm) | 0.87 m = 350 units | [E] |
| Oil-lamp or candle flame | 2 to 3 cm (8 to 12 units), a still teardrop. It does not puff. It leans and stretches in a draught and flutters at about 10 Hz when disturbed. | [E]; "on the order of 10 Hz": [M] [Caltech, puffing flames](https://shepherd.caltech.edu/EDL/publications/reprints/AM_JFM_PuffingFlames_August_2013.pdf) (search summary) |
| A charcoal fire (John 18:18; 21:9) | glowing coals, almost no flame: small blue-orange licks under 10 to 15 cm, heat shimmer, a few sparks | [E] |
| Speed of the gas in the flame | rises at 2 to 4 m/s (roughly 1.9 × Q^(1/5)) | (recalled, McCaffrey 1979; [the NIST report](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nbsir79-1910.pdf) came through garbled) |
| So flame shapes TRAVEL UP | a tongue crosses the whole flame in 3 to 8 frames | conversion: 27 to 53 units per frame |
| Three zones | steady flame at the base; a flickering middle (about 3 Hz in the lab fires); smoke plume above | [M] [NIST abstract of McCaffrey's work](https://firedoc.nist.gov/article/qHcxXYQBWEcjUZEYxRPV) (search summary) |

**Recipe.** Flame outline = a teardrop whose width at height u is w(u) × (1 + bulges). A bulge is born at the base every 1 ÷ f seconds, travels to the tip in about 0.2 s while growing, and pinches off the top as a detached lick that fades in 2 or 3 frames. Add 2 or 3 side tongues with seeded phases. Core (near-white yellow) is 0.5 of the height and steadier; the mantle (orange) carries the bulges. Lean = wind ÷ rise speed (a 1 m/s draught leans a torch 20°). Light on nearby faces pulses at the same f, ± 10 to 15 %.

**Mistakes that look fake.** The flame scales up and down in place instead of sending shapes upward. Random flicker with no rhythm. A flame that is widest in the middle like a leaf with a sharp bottom point. Light on faces that does not pulse with it. Flames drawn after the vignette, which turns them olive (already a rule since Hell v2).

## 4b. Smoke

| Fact | Value | Label |
|---|---|---|
| Rise speed just above a fire | 1 to 3 m/s, slowing with height (roughly as height^(−1/3)) | (recalled, standard plume theory) |
| Spread | the plume widens by about 12 cm for every metre it rises (a cone of half-angle about 7°) | (recalled) |
| Incense or lamp smoke | a straight thin thread for the first 5 to 15 cm, rising 0.2 to 0.5 m/s, then it breaks into curls | [E] |
| In wind | lean from the vertical = atan(wind ÷ rise). A 2 m/s breeze against a 1 m/s rise leans it 63°. Outdoors smoke mostly goes sideways. | physics |
| Life on screen | 3 to 6 s per puff; it gets bigger and thinner, it does not vanish at a line | [E] |

**Recipe.** Puff i is born every 0.08 to 0.15 s at the flame tip with radius = flame width ÷ 2. Height = ∫ rise speed. Radius grows 0.12 × height. Alpha falls as 1 ÷ radius² (the same smoke spread over more area). Sideways drift from the shot's ONE wind (`makeWind`) × age, plus two octaves of curl noise that grow with age. `thermalParticles` defaults to a rise of 120 px/s, which suits incense but is 3 to 10 times too slow for the smoke over a fire.

**Mistakes.** Smoke that rises straight up outdoors. Puffs that all have one size. Smoke that fades by alpha only and never grows. Smoke brighter than the sky behind it at night with no light source.

## 4c. Dust on impact

| Fact | Value | Label |
|---|---|---|
| Settling speed of mineral dust in still air (Stokes' law) | 10 µm: **0.8 cm/s**. 30 µm: **7 cm/s**. 50 µm: 20 cm/s. 100 µm (fine sand): about 0.5 m/s | [E] computed: ρ g d² ÷ (18 μ) with quartz 2,650 kg/m³ and air 1.8 × 10⁻⁵ Pa·s. The 100 µm figure is reduced by hand, because Stokes' law overstates it there. |
| So from a puff 30 cm high | the sand falls out in 0.5 s, the 30 µm dust in about 4 s, the finest hangs for half a minute and drifts away | follows |
| What the eye sees | a fast swell (0.1 to 0.3 s), a low roll outward along the ground, then 1 to 3 s of thinning and drifting | [E]; `dustPlume` in ImpactKit already has this order |
| Size against energy | radius ≈ 0.1 m × (energy in joules)^(1/3). Footstep: 10 to 20 cm. Jar (30 J): 30 cm. Table edge (60 J): 40 cm, low. A man falling (700 J): 0.9 m. A column (10 kJ): 2 m. | [E] a guess at a scaling law; no measured source. Tune by eye. |
| Ground matters | paved court: little dust, mostly grit. Dry road or threshing floor: full size. Wet ground or grass: none. | [E] |

**Mistakes.** Dust that rises like smoke (it is heavier than air: it rolls OUT, then hangs). Dust that vanishes in 5 frames. The same puff for a sandal and for a falling wall. Dust on a wet shore.

## 4d. Sand

| Fact | Value | Label |
|---|---|---|
| Wind stress that starts loose sand moving | about 0.05 N/m² | [M] [Durán, Claudin & Andreotti, aeolian transport review](https://hal.archives-ouvertes.fr/hal-01115982/file/cr_aeolian_review_v8_final.pdf) (search summary) |
| That is a wind of | about 5 to 6 m/s at head height | [E] friction speed √(0.05 ÷ 1.2) = 0.2 m/s, times the usual ratio of about 25 to 30 |
| Which grains | 70 to 500 µm hop first ("saltation") | [M] same review |
| Once started it keeps going at a lower wind | about 0.8 of the starting value | [M] Bagnold's ratio 0.82, quoted in [arXiv 1909.00132](https://pdf.arxiv.org/pdf/1909.00132) |
| Hop height and length | most grains stay under 10 cm; hops are roughly 10 times longer than high | (recalled, Bagnold) |
| Look | a blurred layer hugging the ground up to 10 to 30 cm, in snaking streamers that travel downwind; not a cloud at head height unless it is a real storm | [E] |
| Thrown or kicked sand | falls like stones: back on the ground in 0.3 to 0.5 s, leaving only a faint haze | physics |

## 4e. Rain and splashes

| Fact | Value | Label and source |
|---|---|---|
| Fall speed by drop size | v = 9.65 − 10.3 × e^(−0.6 D) m/s (D in mm, good for 0.5 to 5 mm). **1 mm: 4.0 m/s. 2 mm: 6.5. 3 mm: 8.0. 5 mm: 9.1.** | [M] the Atlas fit to Gunn & Kinzer's lab data, quoted in [NSF PAR 10413442](https://par.nsf.gov/servlets/purl/10413442) |
| Drop sizes | drizzle 0.2 to 0.5 mm, rain 1 to 3 mm, the biggest about 5 to 6 mm before they break up | (recalled) |
| At rig scale 1 | 6.5 m/s = 2,600 units/s = **87 units per frame** | conversion |
| Streak length | speed × exposure. With a half-frame shutter (1/60 s): 2 mm rain leaves a streak of 11 cm = 43 units | conversion |
| Streak slant | atan(wind ÷ fall speed): a 5 m/s wind slants 2 mm rain 38° | physics |
| Splash of one drop | a crown about 1 to 2 cm wide for one frame, 2 to 4 beads thrown 2 to 5 cm up, gone in 3 frames | [E] from 3c |
| Rings on a puddle | spread at 0.23 to 0.3 m/s, fade in 0.5 to 1 s | 3c |

**Recipe.** Three depth layers (near: long, few, fast, slightly blurred; far: short, many, faint). Each streak's x and phase are seeded; y = (phase + t × speed) mod (height + margin). All streaks in a layer share one slant. Splashes are seeded on the surfaces that face up, at a rate that matches the rain.

**Mistakes.** Teardrop shapes. Rain falling straight down in a storm. One layer only. Rain in front of the camera but no splashes on the ground and no wet darkening. Streaks that are longer than speed × one frame.

## 4f. Sparks and embers

| Kind | Motion | Life | Label |
|---|---|---|---|
| Embers lifted by a fire | rise with the plume at 1 to 3 m/s on wandering paths, slowing as they climb | 0.5 to 2 s; yellow → orange → dull red → gone. Most die on the way UP; few fall back glowing. | [E] |
| Sparks struck from stone or metal | ballistic, 1 to 5 m/s, in a narrow fan along the blow | 0.1 to 0.5 s; one bounce | [E] |
| A log shifting | a burst of 20 to 60 embers within 2 frames, then the above | | [E] |

Draw each as a short streak along its velocity (length = speed × one frame), never as a round dot. Vary life widely (a power law: many short, few long).

## 4g. Breath in cold air

| Fact | Value | Label |
|---|---|---|
| When breath shows | usually below about 7 °C (45 °F); it depends on humidity as much as temperature, and there is no exact threshold | [M] [Science Notes: why you see your breath](https://sciencenotes.org/why-do-you-see-your-breath-when-its-cold/) and similar popular-science pages |
| Human breath | about half a litre, breathed out over 1.5 to 2 s, 12 to 18 times a minute, leaving at about 1 m/s | (recalled) |
| An ox or a donkey | several litres a breath, from two nostrils, downward and forward | [E] (not checked) |
| Shape | a soft jet 20 to 40 cm long that slows, lifts a little (it is warm) and is gone in 1 to 2 s. It fades by getting THINNER, from the edges in. | [E] |
| Winter nights in the Judean hills | about 5 to 8 °C, so faint breath in a Nativity scene is honest | [E] |

**Recipe.** 6 to 10 puffs per breath, born at the nostril over the out-breath, speed 1 m/s decaying with a 0.3 s time constant, radius growing from 2 cm to 12 cm, alpha falling to zero by 1.5 s. Two streams for an animal. Timed to the chest's breathing cycle (the rig already breathes on a 3.5 s cycle).

---

# 5. Breakage patterns

## 5a. How each material breaks

| Material | How it breaks | What to draw | Label and source |
|---|---|---|---|
| **Pottery** | Cracks radiate from the impact point along the wall, cut by cross breaks. A few large curved pieces, many small, crushed bits at the impact point. The rim and the thick parts give the biggest pieces. | Curved trapezoids with a visible wall thickness (a lighter band on the broken edge). The edge is rough, not a ruled line. | [M] section 3b sources |
| **Wood** | Wood is far weaker ACROSS the grain than along it. One engineering model of pine lists the strength across the grain at about **2.4 %** of the strength along it. So a plank splits lengthwise. A break across the grain is a jagged "green-stick" with long fibres pulled out. | Long splinters, 5 to 20 times longer than wide, with pointed ends, all pointing along the grain. A table leg breaks at its joint or splits down its length. Never cubes, never a clean cross cut. | [M] [FHWA wood material model, appendix C](https://www.fhwa.dot.gov/publications/research/safety/04097/append_c.cfm) (perpendicular 0.000963 against parallel 0.040030, model input values; search summary) |
| **Limestone and masonry** | Blocky chunks along bedding planes and joints, plus slabs, chips and grit. Ashlar walls come apart block by block at the mortar before the blocks themselves break. | Angular chunks with one or two flat faces, a fan of chips, dust. A thrown-down column drum cracks into 2 to 4 wedges. | [E] general geology |
| **Flint, chert, obsidian, glassy stone** | Shell-shaped ("conchoidal") flakes with rippled faces and razor edges. | Curved flakes; for a struck flint a bulb at the strike point. | (recalled) |
| **Bread** (a flat first-century loaf) | It is PULLED apart by two hands over 0.4 to 0.8 s. The crumb stretches into strands and tears; the crust cracks into flakes. | A ragged tear with teeth of 5 to 10 mm, a few strands, 2 to 6 crumbs falling. Never a straight cut (a knife is not used at the Last Supper or the feeding of the five thousand). | [E] |
| **Cloth** | It tears ALONG the weave, in a straight line, with frayed thread ends on both edges. It is hard to start (a hem or a notch) and then runs easily and fast. | A straight rip with a fringe of threads 3 to 10 mm long. A garment torn in grief is gripped at the neck and ripped downward 20 to 30 cm in 0.3 to 0.5 s (Mark 14:63). The Temple veil is torn "from top to bottom" (Matthew 27:51). | [E]; Scripture for the last two |

## 5b. Pre-fracturing a 2D shape

Do this at BAKE time, in Node, from the scene's seed. The result (a list of polygons) is stored with the scene data and hashed with it.

**What published game practice says.**

- Plain Voronoi cells from random points look wrong: "overly regular, convex fragments with flat faces". [M] [Sellán et al., Breaking Good: Fracture Modes, arXiv 2111.05249](https://arxiv.org/pdf/2111.05249)
- Bias the points to the impact: one real-time ceramic-plate method puts the seed points in a circle centred between the impact point and the object's centre; another finds the collision point and seeds densely near it and sparsely far away. [M] [Real-Time Brittle Fracture project](https://jclucas.github.io/shatter/info.html); a 2021 thesis summarised by search
- Houdini's fracture tools work the same way: scatter points, then cut cells. [M] [SideFX: Voronoi Fracture](https://www.sidefx.com/docs/houdini/nodes/dop/voronoifractureparms.html)

**Recommended recipe for pottery: radial + concentric, then merge.** It matches the real meridional pattern better than Voronoi.

1. Take the jar's side-view outline and the impact point P (the lowest point of the outline at contact, from the bake).
2. **Radial cracks:** N rays from P at quasi-even angles: N = 5 to 9, each angle jittered ± 25 % of the spacing (seeded).
3. **Concentric cracks:** rings round P at radii r₀ × q^k (r₀ = 3 cm, q = 1.7 to 2.0), each ring's radius jittered ± 15 % per sector, so the cross breaks do not line up between sectors.
4. Each (sector, ring) cell clipped to the outline is one sherd. Cells inside the first ring are cut again into 2 or 3 (the crushed zone).
5. **Merge** random neighbours until the count is in the target range (8 to 25) and the sizes follow "few big, many small". Force-merge the cells along the rim into 1 or 2 long arcs, and the base cells into 1 or 2 pieces.
6. **Roughen** every shared edge with 2 or 3 seeded mid-points displaced by 3 to 6 % of the edge length. Both neighbours use the SAME displaced edge, so the whole jar shows no gaps before the break.
7. Give the engine the convex hull of each sherd (or cut concave sherds in two).

For wood: parallel cuts ALONG the grain at seeded offsets, each cut ending in a long point; one jagged cross line where it snapped. For stone: Voronoi is acceptable (blocky is right), with 20 % of the cells merged in pairs.

A library helps only for the Voronoi case: `d3-delaunay` 6.0.6 (ISC licence, 141 kB) is current and small [M] npm registry today. The radial recipe needs no library.

## 5c. When to swap whole for pieces

- **On the contact sample.** The bake watches the whole body. On the first step where its impulse exceeds the break threshold, it removes the whole body and adds the sherds at the same pose, in the same step.
- **Starting velocities.** Each sherd gets the whole jar's velocity at its own point (linear + spin), with the downward part cut to 10 to 20 %, plus an outward kick along the line from P to the sherd's centre: 0.5 to 3 m/s, larger for sherds near P, seeded ± 30 %. Plus a seeded spin of ± 5 turns per second.
- **Break threshold.** For earthenware on stone: impact speed above about 2.5 to 3 m/s (a drop of 0.3 to 0.5 m). [E] Below it the jar bounces dully (restitution 0.1 to 0.15) and may be drawn with a new crack line.
- **In playback.** The whole jar's track ends at the break sample; the sherd tracks begin there (`f0`). Draw exactly one or the other.
- **Never** cross-fade from whole to broken, and never start the cracks a frame early.

---

# 6. Boats on waves and floating things

## 6a. The boat

The 1986 find: 8.2 m long, 2.3 m beam, 1.3 m greatest surviving height, flat-bottomed, four rowers and a helmsman, said to carry up to 15. [M] [Wikipedia: Sea of Galilee Boat](https://en.wikipedia.org/wiki/Sea_of_Galilee_Boat) (as in doc 15 §14). Its displacement, draught and stability have a published reconstruction (Wachsmann's 1990 excavation report), which I could not reach. Everything below is my estimate from the main sizes.

| Quantity | Light (5 men) | Loaded (13 to 15 people or a catch) | How estimated [E] |
|---|---|---|---|
| Total weight | about 1.4 t | about 2.3 t | hull 0.7 to 0.9 t, people 75 kg each, gear |
| Draught | about 0.22 to 0.25 m | about 0.37 m | waterline 7.5 × 2.0 m, fullness 0.42 |
| Freeboard amidships | about 0.7 m | about 0.55 m | hull depth about 1.0 m amidships |
| **Heave** (bobbing) period | **about 1.1 s** | about 1.2 s | 2π √(mass with added water mass ÷ (ρ g × waterplane 10.5 m²)) |
| **Pitch** period | about 1.1 to 1.4 s | about 1.3 to 1.5 s | close to heave for a short full hull |
| **Roll** period | **about 1.5 s** | **about 2.2 s** | 2π k ÷ √(g × GM), k = 0.85 m, GM = 1.35 m light, 0.6 m loaded |
| Angle at which the rail goes under | about 30° | about 25° | atan(freeboard ÷ half-beam) |

The general formulas are standard: roll period = 2π × (radius of gyration) ÷ √(g × metacentric height); a small GM gives a slow roll, a large GM a quick snappy one. [M] [Wikipedia: Metacentric height](https://en.wikipedia.org/wiki/Metacentric_height)

## 6b. The waves it meets

| Condition | Wave height | Period | Wavelength | How estimated |
|---|---|---|---|---|
| A breeze (6 m/s over 10 km of lake) | 0.3 m | 2.4 s | 9 m | [E] standard fetch-limited growth formulas (recalled) |
| A storm (15 m/s over 20 km) | 1.1 m (the biggest waves near 2 m) | 4 s | 26 m | [E] same |

A measured wave record for the lake was (not found). The lake's sudden storms are real and studied: easterly wind storms there are short (under 12 hours), mostly at night, between November and May. [M] [Hebrew University: easterly wind storms at the Sea of Galilee](https://cris.huji.ac.il/en/publications/multi-scale-drivers-of-easterly-wind-storms-at-the-sea-of-galilee/)

What follows for the animation:

- In a breeze the waves (9 m) are about as long as the boat (8 m). It pitches clearly, 3 to 6°, every 2.4 s, and bobs little.
- In a storm the waves (26 m) are three boat-lengths. The boat rides up and down the slopes: it follows the surface (heave 1 m) and tilts with the slope, 8 to 10° on average and up to 15 to 20° on a breaking crest. [E] slope = π × height ÷ length.
- The boat's own periods (1.1 to 2.2 s) are SHORTER than the waves'. So the boat follows the water almost exactly, with a small quick wobble of its own after each crest. It does not lag behind the wave like a slow pendulum.

## 6c. Buoyancy from the wave height at sample points

A recipe that ties the boat to the water. All closed-form, so it is a pure function of t.

1. Take 5 sample points along the keel (bow, quarter, middle, quarter, stern) and, for heel, 2 across (left and right bilge).
2. At each, read the water height from the SAME wave function the water is drawn with (`seaHeight`).
3. **Heave** = the average height. **Pitch** = the slope of the best straight line through the 5 heights. **Roll from waves** = (left height − right height) ÷ beam.
4. Pass each through a damped spring with the boat's own period (6a) and a damping ratio of 0.3 to 0.5, so it overshoots a little and settles. `buoyancy()` in PhysicsEngine already does this exactly, wave by wave, for heave and pitch.
5. Add **heel from weight** (6d) and a decaying wobble after each pull or step.
6. Draw the waterline foam and the tinted under-water hull from the same heights (`WaterContact`).

`buoyancy()` needs two fixes to match real numbers, both in section 8: its default period is about 5 times too slow for a real 8 m boat, and its wave clock runs at half speed.

**Small floating things.** A cork float, a jar, a plank: natural period 2π √(draught ÷ g). A jar floating 10 cm deep bobs every 0.63 s; a plank floating 2 cm deep every 0.28 s. They follow every ripple. A basket (Exodus 2:3) sits 5 to 8 cm deep and bobs every half second. [E] physics

## 6d. People moving and a net over the side

The heel from a weight moved sideways: **tan(heel) = weight × distance ÷ (boat's weight × GM)**. This is the formula of the standard "inclining test", valid for small angles. [M] [Wikipedia: Inclining test](https://en.wikipedia.org/wiki/Inclining_test)

| Event | Heel, light boat | Heel, loaded boat | Working [E] |
|---|---|---|---|
| One man (75 kg) steps 0.9 m to the side | 2.0° | 2.8° | 75 × 0.9 ÷ (1,400 × 1.35), and ÷ (2,300 × 0.6) |
| Two men at the rail hauling a net (150 kg at 1.0 m, plus a 300 N pull down at the rail) | **5.6°** | **7.6°** | 185 kg·m |
| A great catch hung on the rail (200 kg at 1.15 m) with two men | 10° | 14° | 380 kg·m |
| Everyone to one side (12 people, 0.6 m) | 16° | 21°, close to swamping | 540 kg·m |
| A man stepping aboard from the shore at the bow | the bow dips 3 to 5 cm and the boat nods 2 or 3 times | | [E] |

Timing: the heel follows the weight with the roll period. A man who steps across in 0.6 s makes the boat lean, overshoot by about a third, and settle in 2 or 3 rolls (3 to 5 s). Each net pull adds a 1 to 2° nod. Everything loose in the boat (water in the bilge, a hanging lamp, the net pile) answers the same motion a beat late.

## 6e. Wake and bow wave

| Fact | Value | Label |
|---|---|---|
| The V of a wake | half-angle **19.5°** (arcsin ⅓), the same at any speed for a slow boat | [M] [Wikipedia: Kelvin wake pattern](https://en.wikipedia.org/wiki/Kelvin_wake_pattern); it narrows only for fast boats, above a length Froude number of about 0.5: [Rabaud & Moisy, arXiv 1304.2653](https://arxiv.org/pdf/1304.2653) |
| Rowing speed, four oars | 1.0 to 1.5 m/s | [E] |
| This boat's Froude number at 1.2 m/s | 0.14: a slow boat, so the 19.5° V applies | speed ÷ √(g × length) |
| Wavelength of the waves that follow the stern | 2π × speed² ÷ g: **0.9 m at 1.2 m/s**, 4 m at 2.5 m/s | physics |
| Bow wave height | about speed² ÷ 2g: 7 cm at 1.2 m/s, 30 cm at 2.5 m/s under sail | physics (stagnation height) |
| Top speed before it digs in | about 3.4 m/s | (recalled rule: 1.34 × √(waterline in feet) knots) |

**Draw:** a small curl at the stem; two feathered lines leaving the bow at 19.5° each side, made of short crests that are themselves angled; a row of low humps behind the stern 0.9 m apart; oar puddles (a swirl and ring where each blade left the water) in pairs, left behind at the stroke rate. At rest: only rings from the hull's bobbing.

**Mistakes.** A wake angle that widens with speed. A wake behind a boat that is not moving. A boat that slides level across waves. Boat and water moved by two different wave functions. A boat that leans the same in a calm and in a storm.

---

# 7. The "looks right" checklist, and the classic mistakes

## 7a. Frame-by-frame checks for any physical event

Numbers are for rig scale 1 (400 units = 1 m) at 30 fps. Scale them with the figure's on-screen scale.

| # | Check | Pass |
|---|---|---|
| 1 | **Free fall grows.** Measure the drop per frame. | Gaps grow by 4.36 units every frame (2, 7, 11, 15, 20…). Never equal gaps, never shrinking gaps before a landing. |
| 2 | **Fall times.** | 0.25 m: 6.8 frames. 0.5 m: 9.6. 0.75 m: 11.7. 1 m: 13.5. 1.5 m: 16.6. 2 m: 19.2. Within ± 1 frame. |
| 3 | **A thrown thing is a parabola.** | Sideways speed constant in the air; the top of the arc is the slowest part; time up = time down to the same height. |
| 4 | **Contact frame.** | On the first frame at or after contact the object touches the surface. It is never drawn inside it and never hovers above it by more than 1 unit. |
| 5 | **No easing into a landing.** | The fastest frame of a fall is the last one before contact. |
| 6 | **Bounce heights.** | Each bounce = the last × restitution². Stone or metal: 4 to 25 % of the drop. Wood: 15 to 30 %. Clay, a body, a sack: under 3 % (a thud). |
| 7 | **Bounce times.** | Each bounce lasts the last × restitution. They get quicker, never slower. |
| 8 | **Staggered landings.** | Of N loose objects, no more than a third land within the same 2 frames. |
| 9 | **Spin is kept.** | A tumbling thing keeps its turn rate in the air (± 5 %). It changes only at a contact. |
| 10 | **Sliding stops by friction.** | Deceleration = friction × 9.81 m/s² = friction × 4.36 units per frame per frame. Wood on stone (0.4): a slide at 2 m/s stops in 0.5 s over 0.5 m. Linear slow-down, then a dead stop: no long glide. |
| 11 | **Rolling matches turning.** | Turn (in radians) = distance ÷ radius, within 5 %. The surface texture never slips against the ground. |
| 12 | **Heavy things start slowly.** | A 15 kg table: 9 to 12 frames to reach balance. A tonne of stone: 30 to 45 frames per rock, under 3 units per frame once moving. |
| 13 | **Tipping is slow first, fast last.** | The second half of a topple's angle takes less than 40 % of its time. |
| 14 | **Things come to rest and stay.** | After the last motion there is a secondary rock or wobble (2 or 3 swings, each smaller and quicker), then stillness. Debris is still there on the last frame of the shot. Nothing fades out. |
| 15 | **Breaks happen between two frames.** | Whole on frame N, apart on N + 1. Count the pieces: 8 to 25 for a jar. Sizes mixed: the biggest at least 5 times the smallest. |
| 16 | **Liquid streams taper.** | Width at the bottom ≤ 0.6 × width at the top for any fall over 20 cm. The foot of the stream lags the lip by the fall time. |
| 17 | **Ripples have a speed.** | 0.23 to 1.0 m/s (3 to 13 units per frame). Never slower than 3 units per frame, never instant. |
| 18 | **Dust and smoke grow as they thin.** | Radius grows while alpha falls. Dust rolls out low for the first 5 to 10 frames. Life: dust 1 to 3 s, smoke puff 3 to 6 s. |
| 19 | **Flames travel upward.** | A feature moves from base to tip in 3 to 8 frames. Puff rate within 20 % of 1.5 ÷ √width. |
| 20 | **One wind.** | Smoke, dust, flames, rain slant, cloth and hair all lean the same way by amounts that fit one wind speed. |
| 21 | **Sound on the frame.** | An impact's sound starts on its contact frame (± 1). A late small sound (a coin, a sherd) follows the big one. |
| 22 | **Camera shake only for real weight.** | 3 to 6 px over 5 frames, for impacts above about 150 J (`impactSpec` already does this). None for a cup. |
| 23 | **Floating things follow the water.** | A boat's waterline stays within 3 units of the drawn surface at bow, middle and stern on every frame. |
| 24 | **Nothing is faster than 15 Hz.** | Any wobble or flutter faster than half the frame rate is drawn as a blur or a designed cycle, not sampled. |

## 7b. The classic mistakes

1. **Floaty falls.** Gravity too weak, or eased at both ends. The most common fault of all. (The repo's default `PX_PER_M = 300` makes every default fall 13 % slower in time than rig scale: see section 8.)
2. **Linear falls.** Constant speed all the way down.
3. **Everything lands on the same frame.** Real loose things land over many frames.
4. **Everything leaves on the same frame.** Things on a flipped table leave at different times by where they sit.
5. **No second bounce, or a bounce as high as the drop.**
6. **Bounces that get slower** instead of quicker.
7. **A stone or a jar that squashes.** Squash is for soft things only (already a rule).
8. **Heavy things that start and stop instantly**, or that coast as if on ice.
9. **Rolling without turning, or turning too fast** (the "coin-like rolling stone").
10. **A topple at constant speed.**
11. **Objects passing through each other or the floor**, or resting a few pixels above it.
12. **Debris that fades out** instead of settling and staying.
13. **Cracks that crawl across an object over several frames**, like ice in a cartoon.
14. **Breaks into equal pieces**, or into squares; wood breaking into blocks.
15. **Liquids with constant width**, straight streams from a moving jar, streams that switch on and off like a tap.
16. **Water with no speed**: rings that expand in one frame or creep, a surface that is calm the instant the pour stops.
17. **Splashes bigger than the thing that fell in.**
18. **Flames that pulse in place**; fire light that does not flicker on faces.
19. **Smoke straight up outdoors; dust that rises like smoke; smoke and cloth blown opposite ways.**
20. **Rain as teardrops, straight down, in one layer, with no splashes.**
21. **Ropes that stretch like elastic, or hang in a straight line between two hands** (a rope always sags), **or swing for ever.**
22. **A net as a stiff grid.**
23. **A boat that slides level over waves**, or bobs out of time with the water drawn around it.
24. **Wobble sampled above 15 Hz**, which shows as random flicker.
25. **Hit-stop and shake on small things**, or on holy figures.

---

# 8. Where this research disagrees with what the repo does now

None of these were changed. They are for T16 to decide. Every fix must be opt-in, so finished videos stay pixel-identical.

| # | Where | What the repo does | What the numbers say | Suggested action |
|---|---|---|---|---|
| 1 | `PhysicsEngine.ts` line 26 | `PX_PER_M = 300`, so `G_EARTH` = 2,940 px/s². `SimCore`, `ImpactKit` and `VerletChain` default to 400 per metre. | The rig is 400 units per metre: gravity 3,924. With 300, a default `fall()` over the same pixels takes 15 % longer (√(400 ÷ 300)). Two gravities live in one engine. | The new `src/engine/physics/` takes `pxPerM` (default 400 × the figure's scale) everywhere. Do not change the old constant. |
| 2 | `PhysicsEngine.ts` `omega(k, gScale = 0.25)` | The sea's gravity is scaled to a quarter, so every wave travels at HALF its real speed. | A 9 m wave should have a 2.4 s period. | Fine as a stylised calm look. For a boat scene, pass `gScale: 1` and wavelengths in real metres × pxPerM, so water and boat share one clock. |
| 3 | `buoyancy()` default `heaveHz = 0.55 × √(300 ÷ L)` | For an 8.2 m boat drawn at 300 px/m this gives 0.19 Hz: a 5 s bob. | About 1.1 s (heave) and 1.5 to 2.2 s (roll) [E]. | Pass `heaveHz: 0.9`, `pitchHz: 0.8` for the Galilee boat, and add roll and heel (section 6). |
| 4 | `rigidBox2D` | One box against a floor line, mass 1, with `w *= 0.995` every sub-step (that removes 91 % of the spin per second while in contact). Simulated again in every render tab. | Cannot carry objects, cannot be a table with legs. | Keep for old videos. New scenes use the bake. |
| 5 | `spill` | Coins are points with restitution 0.2; at rest the spin snaps flat. | Real coins bounce 2 to 4 times, some roll on edge for metres, and all end with a 1 to 3 s wobble that speeds up. | New `Coins.ts` (build spec) that takes its launch from the baked table. |
| 6 | `RESTITUTION.clay = 0.15`, `impactSpec` | A clay jar bounces. | Above about 0.3 to 0.5 m onto stone it breaks. | Add a break threshold; below it keep 0.1 to 0.15. |
| 7 | `ImpactKit.topple` | A uniform rod about its end: θ″ = (3g ÷ 2L) sin θ. | Right for a pillar or a standing man. A table turns about its far legs from a 25° balance angle with things on it. | Use the bake for tables. Keep `topple` for pillars. |
| 8 | `ImpactKit.rollBody` | Stops cleanly. | A real disc rocks 2 or 3 times and seats. It also needs a rocking start. | Bake an irregular polygon in a track (section 3e), or add a `rockToRest` tail. |
| 9 | `ImpactKit.waterSplash` | Crown peaks at 0.12 s × √energy. | Right for a stone-sized splash. A single DROP's crown lasts 20 to 50 ms: one frame. | Add a `dropSplash` (1-frame crown, 2-frame jet). |
| 10 | `thermalParticles` default `rise: 120` px/s; `flameFlicker` noise at 3, 7 and 13 Hz | 0.3 to 0.4 m/s rise; random flicker. | Right for incense and a lamp. Smoke over a fire rises 1 to 3 m/s; a fire puffs at 1.5 ÷ √width with shapes that travel upward. | New `FireKit.ts` and `SmokeKit.ts`. |
| 11 | `SimCore` collider friction | Removes a fixed share of sideways speed. | A rope over a rail needs Coulomb friction (limit = μ × push-out depth) to hold between pulls. | Add an opt-in `coulomb: true` to the collider step. |
| 12 | `SimCore`, `VerletChain`, `Garments` | Each render tab re-simulates from t0 up to its frame. | Correct and deterministic. For a 20 s shot with a 100-point net at 32 sub-steps it is slow, and it is repeated in every tab. | Let the bake tool also cache particle sims (same JSON, a `points` track). Optional. |
| 13 | Doc 15 §8b | "A stream that falls more than 15 to 20 cm starts to wobble and break into drops." | True only for a trickle about 2 mm thick. A thumb-thick stream stays whole for the whole fall. | Draw the main stream unbroken; drops only at the start and the end. |
| 14 | `PremiumWater` | Its crests come from its own noise. | A boat's buoyancy reads `seaHeight`. The two do not agree, so a hull can sit in a painted trough while the maths says crest. | For boat shots draw the near water line from `seaHeight` and keep PremiumWater for colour, glitter and the far field. |

---

# 9. BUILD SPEC for T16

## 9a. Files

```
src/engine/physics/
  types.ts          SimScene, BodySpec, ShapeSpec, Driver, SwapSpec, Bake, BakeTrack, BakeEvent
  scenes.ts         registry: name -> () => SimScene   (plain data only; no engine import)
  BakePlayer.ts     playback: pure functions over an imported bake JSON
  Fracture2D.ts     radial+concentric and grain-split pre-fracture (pure, seeded; used by scenes.ts at bake time)
  RigidRecipes.ts   tableFlipScene(), jarDropScene(), stoneRollScene(), plugStoneScene()
  Coins.ts          coinSpill(): launch from the baked table, bounce, edge-roll, Euler wobble (closed form + 240 Hz stepping)
  Pour.ts           pourStream(), pourDrops(), basinSurface(), basinLevel()
  RopeNet.ts        ladderNet(), fedRope()  (built on secondary/SimCore, with Coulomb rail friction)
  Float.ts          floatBody(), boatPose(), heelFrom(), wakeLines()
  FireKit.ts        flameShape(), fireLight(), puffHz()
  SmokeKit.ts       smokePlume(), breathPuffs()
  DustKit.ts        dustForImpact(), gritLine(), sandStreamers()
  RainKit.ts        rainStreaks(), dropSplash()
  EmberKit.ts       embers(), struckSparks()
  PhysicsRound2Test.tsx   QA composition, pages 0–6
src/baked/
  <name>.bake.json  committed output of the bake
tools/
  bake_physics.ts   the ONLY file that imports the engine (Rapier). CLI: <name> | --all | --check
  qa_physics.ts     numeric checks on bakes and recipes (section 9d)
```

devDependencies to add: `@dimforge/rapier2d-deterministic-compat` (0.21.0, Apache-2.0), `tsx` if it is not already runnable through `npx`. Optional: `d3-delaunay` (ISC) for stone.

## 9b. Types and signatures

```ts
// ---------- types.ts ----------
export type V2 = [number, number];
export type MaterialId = 'wood' | 'stone' | 'clay' | 'metal' | 'cloth' | 'body';
export const MATERIALS: Record<MaterialId, {density: number; friction: number; restitution: number}> = {
  wood:  {density: 550,  friction: 0.45, restitution: 0.25},
  stone: {density: 2400, friction: 0.6,  restitution: 0.1},
  clay:  {density: 1900, friction: 0.5,  restitution: 0.12},
  metal: {density: 8900, friction: 0.3,  restitution: 0.35},
  cloth: {density: 300,  friction: 0.8,  restitution: 0},
  body:  {density: 1000, friction: 0.7,  restitution: 0.05},
};
export type ShapeSpec =
  | {kind: 'box'; w: number; h: number; at?: V2; rot?: number}          // metres, body frame
  | {kind: 'circle'; r: number; at?: V2}
  | {kind: 'poly'; pts: V2[]};                                          // convex
export type BodySpec = {
  id: string; type: 'dynamic' | 'fixed' | 'kinematic';
  pos: V2; rot?: number; vel?: V2; spin?: number;                       // metres, radians, y DOWN
  shapes: ShapeSpec[]; material: MaterialId; thicknessM?: number;       // depth used for mass (default 0.3)
  lane?: 0 | 1 | 2 | 3; ccd?: boolean; canBreak?: {minSpeed: number; pieces: BodySpec[]};
};
export type Driver = {body: string; until: number; at: (t: number) => {x: number; y: number; a: number}};
export type SimScene = {
  data: {name: string; seed: number; duration: number; bodies: BodySpec[]};   // hashed
  drivers?: Driver[]; driversKey?: string;                                    // driversKey goes into the hash
  simHz?: 240 | 480; minImpulse?: number;
};
export type BakeEvent = {t: number; kind: 'hit' | 'break' | 'slide' | 'roll'; body: string; other?: string;
                         x: number; y: number; J: number; v: number; lane?: number};
export type BakeTrack = {id: string; f0: number; x0: number; y0: number; a0: number;
                         dx: number[]; dy: number[]; da: number[]; sleepAt: number};
export type Bake = {v: 1; name: string; hash: string; baker: number; engine: string; outHz: number;
                    unit: number; angUnit: number; duration: number; tracks: BakeTrack[]; events: BakeEvent[]};

// ---------- BakePlayer.ts ----------
export type BodyPose = {x: number; y: number; rot: number; visible: boolean; asleep: boolean;
                        vx: number; vy: number; spin: number};        // rig units, degrees, per second
export function openBake(json: unknown): BakeReader;                  // decodes deltas ONCE per module (memo by hash)
export function poseAt(b: BakeReader, id: string, t: number): BodyPose;           // linear between 60 Hz samples
export function posesAt(b: BakeReader, t: number): Record<string, BodyPose>;
export function eventsIn(b: BakeReader, t0: number, t1: number, kind?: BakeEvent['kind']): BakeEvent[];
export function lastEvent(b: BakeReader, id: string, t: number, kind?: BakeEvent['kind']): BakeEvent | null;
export function place(p: BodyPose, o: {x: number; y: number; scale: number; laneRise?: number}): string;  // SVG transform
export function soundCues(b: BakeReader, t0: number): {at: number; tier: 'tick' | 'knock' | 'thud' | 'crash'; gainDb: number}[];

// ---------- Fracture2D.ts ----------
export function shatterRadial(outline: V2[], impact: V2, seed: number,
  o?: {rays?: number; ringStart?: number; ringRatio?: number; target?: [number, number]; keepRim?: (p: V2) => boolean;
       keepBase?: (p: V2) => boolean; rough?: number}): {pieces: V2[][]; crushed: number[]};
export function splitAlongGrain(outline: V2[], grainDeg: number, seed: number, o?: {splits?: number; snapAt?: number}): V2[][];
export function shatterVoronoi(outline: V2[], impact: V2, seed: number, o?: {cells?: number; bias?: number}): V2[][];

// ---------- Coins.ts ----------
export type Coin = {x: number; y: number; lane: number; tilt: number; face: number; state: 'onTable' | 'air' | 'bounce' | 'roll' | 'wobble' | 'rest'};
export function coinSpill(t: number, o: {bake: BakeReader; table: string; seed: number; n: number; floorY: number;
  radius?: number; restitution?: number; rollShare?: number; wobble?: [number, number]; pxPerM?: number}): Coin[];

// ---------- Pour.ts ----------
export type Lip = (t: number) => {x: number; y: number; vx: number; vy: number; dirDeg: number; flow: number};  // flow l/s
export function pourStream(t: number, lip: Lip, o: {surfaceY: (x: number) => number; pxPerM?: number; steps?: number})
  : {left: V2[]; right: V2[]; hitX: number | null; hitSpeed: number; broken: boolean};
export function pourDrops(t: number, lip: Lip, seed: number, o: {...}): {x: number; y: number; r: number}[];
export function basinSurface(t: number, x: number, o: {width: number; depth: (t: number) => number;
  kicks: {t: number; x: number; amp: number}[]; modes?: number; damp?: number; pxPerM?: number}): number;       // y offset
export function basinLevel(t: number, lip: Lip, o: {areaM2: number; t0: number}): number;                        // metres of rise

// ---------- RopeNet.ts ----------
export function ladderNet(o: {key: string; t: number; rail: (t: number) => {c: V2; r: number}; hands: ((t: number) => V2)[];
  paidIn: (t: number) => number; lengthM: number; heightM: number; waterY: (x: number, t: number) => number;
  sinkersEvery?: number; floatsEvery?: number; friction?: number; pxPerM?: number}): {head: V2[]; foot: V2[]; wet: number[]};
export function fedRope(o: {key: string; t: number; rail: (t: number) => V2; paidIn: (t: number) => number; lengthM: number;
  tipMass?: number; pxPerM?: number}): V2[];
export const capstan = (loadN: number, mu: number, wrapRad: number) => loadN * Math.exp(mu * wrapRad);

// ---------- Float.ts ----------
export function boatPose(t: number, o: {x: number; waves: Wave[]; baseY: number; lengthPx: number; pxPerM: number;
  heaveS?: number; pitchS?: number; rollS?: number; moments?: {t: number; kgm: number; rampS?: number}[];
  massKg?: number; gmM?: number}): {y: number; pitchDeg: number; heelDeg: number; waterline: (u: number) => number};
export const heelFrom = (kgm: number, massKg: number, gmM: number) => Math.atan(kgm / (massKg * gmM)) * 180 / Math.PI;
export function wakeLines(t: number, o: {bow: V2; speedMS: number; headingDeg: number; pxPerM: number; seed: number}): V2[][];

// ---------- FireKit.ts / SmokeKit.ts / DustKit.ts / RainKit.ts / EmberKit.ts ----------
export const puffHz = (widthM: number) => 1.5 / Math.sqrt(widthM);
export const flameHeightM = (kW: number, widthM: number) => Math.max(0.02, 0.235 * Math.pow(kW, 0.4) - 1.02 * widthM);
export function flameShape(t: number, o: {x: number; y: number; widthM: number; kW: number; wind?: number; seed: number; pxPerM: number})
  : {outer: string; core: string; licks: string[]; tip: V2; bright: number};
export function smokePlume(t: number, o: {x: number; y: number; widthM: number; riseMS: number; wind: Wind; seed: number; pxPerM: number; life?: number}): Puff[];
export function breathPuffs(t: number, o: {nostril: (t: number) => V2; dirDeg: number; cycleS: number; litres: number; seed: number; pxPerM: number}): Puff[];
export function dustForImpact(ev: BakeEvent, tSince: number, o: {massKg: number; ground: 'paved' | 'dry' | 'sand' | 'wet'; wind?: Wind; pxPerM: number}): Puff[];
export function rainStreaks(t: number, o: {dropMm: number; windMS: number; layer: 0 | 1 | 2; seed: number; density: number; pxPerM: number}): {x1: number; y1: number; x2: number; y2: number; a: number}[];
export function dropSplash(tSince: number, x: number, y: number, seed: number, pxPerM: number): {crown: V2[] | null; beads: V2[]; ring: number};
export function embers(t: number, o: {x: number; y: number; riseMS: number; rate: number; wind: Wind; seed: number; pxPerM: number}): {x: number; y: number; dx: number; dy: number; heat: number}[];
```

Rules for every function above: no `Math.random`; no state between calls except a memo keyed by the full option set; `pxPerM` always passed in; holy figures get no squash and no hit-stop (the existing reverence rule).

## 9c. Order to build

1. `types.ts`, `BakePlayer.ts`, and a hand-written 3-body bake JSON. Test playback alone (hold-first, hold-last, `f0`, sleep, linear interpolation, events).
2. `tools/bake_physics.ts` with Rapier: one box dropped on a floor. Prove repeatability: bake twice, the two files are byte-identical; `--check` passes; change one number in the scene, `--check` fails.
3. `RigidRecipes.tableFlipScene` + `Coins.ts` + `DustKit.dustForImpact` → **test case 1**.
4. `Fracture2D.shatterRadial` + `jarDropScene` (with the swap) → **test case 2**.
5. `stoneRollScene` (irregular disc, track with hollows, kinematic shoulder) → **test case 5**.
6. `Pour.ts` (stream, drops, modal basin, level) + `RainKit.dropSplash` → **test case 3**.
7. Coulomb friction option in `SimCore` (opt-in; run `qa_cloth.ts` and `qa_golden.mjs` after), then `RopeNet.ts` and `Float.boatPose` → **test case 4**.
8. `FireKit`, `SmokeKit`, `EmberKit`, `RainKit`, `breathPuffs`, `sandStreamers`.
9. `tools/qa_physics.ts`, the QA composition `PhysicsRound2Test`, hook `--check` and `qa_physics.ts` into `qa_all.py --comp`.
10. Connect each case to its Touch interaction (`pour`, `haulNet`, `rollStone`, `pushBlock`): the thing's physics supplies the points the hands are solved onto.

## 9d. A test for each of the five cases (pass / fail numbers)

`tools/qa_physics.ts` reads the bake or calls the recipe and prints PASS or FAIL per line. Tolerances are wide where the source number is an estimate.

**Case 1. Table flip** (table 14 kg, 0.5 × 0.7 m side view, friction 0.45, heave of 0.35 s; 3 objects + 12 coins)

| Check | Pass |
|---|---|
| Before the heave, everything on the table moves less than 0.5 unit in 1 s (no creep, no jitter) | yes |
| Balance angle (the tilt at which the released table continues forward and not back) | 22° to 28° |
| Time from balance to the first floor hit of the table | 0.35 to 0.65 s (11 to 19 frames) |
| Turning speed at that hit | 3.5 to 5.5 rad/s |
| Second half of the turn takes less than 40 % of the fall time | yes |
| Rebound after the slap | 2° to 12°, then at rest within 1.0 s |
| Objects leave the table over at least 5 frames; no more than a third land within the same 2 frames | yes |
| No body is ever more than 1 unit inside another or the floor at any 60 Hz sample | yes |
| Coins: 2 to 4 bounces; first bounce 10 to 25 % of the drop height; at least 20 % roll more than 0.3 m; last coin at rest 1.0 to 3.5 s after the table's slap | yes |
| A `hit` event for the table with J above 10 N·s exists within 1 frame of the slap | yes |
| Bake file size | under 80 kB |

**Case 2. Jar drop from 1.0 m** (3 kg jar, 0.3 m tall, onto stone)

| Check | Pass |
|---|---|
| Fall time to contact | 0.45 s ± 0.02 (frame 13.5 ± 0.6) |
| Speed at contact | 4.43 m/s ± 0.15 |
| Per-frame drop before contact follows 2.18 n² within 2 units | yes |
| The whole-jar track ends and all sherd tracks begin on the same sample; a `break` event sits within 1 sample of it | yes |
| Sherd count | 8 to 25 |
| Largest sherd area ÷ smallest | at least 5 |
| At least one rim piece longer than a third of the rim | yes |
| Every sherd's speed just after the break | under 4.4 m/s; median 0.5 to 2.5 m/s |
| Highest any sherd rises above the floor after the break | under 0.35 m |
| Resting places: 80 % within 0.8 m of the impact point, none beyond 2 m | yes |
| All sherds asleep within 2.0 s of the break; none moves afterwards | yes |
| The pieces, put back at the break pose, cover the jar outline with gaps under 0.5 unit | yes |

**Case 3. Pouring into a basin** (lip 0.30 m above the surface, 0.25 l/s for 4 s, basin 0.35 m across)

| Check | Pass |
|---|---|
| Time from the first water at the lip to the first water at the surface | 0.25 s ± 0.03 (7 to 8 frames) |
| Stream speed at the surface | 2.3 to 2.7 m/s |
| Stream width at the surface ÷ width at the lip, in steady flow | 0.35 to 0.6 |
| The stream is unbroken while flow is above 0.05 l/s; separate drops only in the first and last 0.5 s | yes |
| When the lip moves sideways by 5 cm in 0.2 s, the foot of the stream follows 6 to 9 frames later | yes |
| After flow stops at the lip, water still lands for 0.2 to 0.3 s | yes |
| Level rise over the pour | 10.4 mm ± 1 (1 litre over 0.096 m²); steady, never backward |
| Ripple front speed | 0.23 to 1.0 m/s |
| Slosh period | 0.6 to 1.0 s; amplitude under 10 % of its peak 5 s after the pour stops |
| `basinSurface` returns the same value when called for frame 200 before frame 10 and after it | yes |

**Case 4. Net over the gunwale** (ladder net, 1 kg/m wet, rail friction 0.4, pulls of 0.5 m every 1.2 s)

| Check | Pass |
|---|---|
| Net paid in per pull | 0.4 to 0.6 m |
| Slip back during a hold (with the hold force at 60 % of the hanging weight) | under 2 cm |
| With rail friction set to 0, the same hold slips more than 10 cm (proves friction is what holds) | yes |
| Ratio of pull force to hanging weight while hauling | 1.5 to 2.3 |
| Every rope segment's length stays within 2 % of rest | yes |
| No point of the net is ever inside the rail circle or the hull by more than 1 unit | yes |
| The hanging part's swing after a pull falls below 10 % within 2 swings | yes |
| Boat heel with two men hauling | 4° to 9°; it changes by 1° to 2° on each pull and never passes 12° |
| The sim returns identical points for a frame whether asked in order or out of order | yes |

**Case 5. Rolling stone** (irregular disc, 1.2 m across, 680 kg, track with a 1 cm hollow at each end, rolling resistance 0.05)

| Check | Pass |
|---|---|
| It does not leave the hollow under a steady push of 600 N; it does within 3 or 4 rocks of a timed push | yes |
| Speed while rolling | 0.1 to 0.3 m/s (1.3 to 4 units per frame) |
| Turn ÷ (distance ÷ radius) at every sample | 0.95 to 1.05 |
| Total turn for 1.2 m of travel | 105° to 125° |
| After the push ends: distance to stop | under 8 cm; time under 0.8 s |
| It then rocks 1 to 3 times, first swing under 3°, each swing shorter than the last, and sleeps | yes |
| The disc never leaves the track surface by more than 1 unit | yes |
| A `roll` event stream exists while it moves and stops when it stops (for the grinding sound) | yes |

**For all five:** bake twice → identical hash and identical file; `--check` passes; `GL=angle node tools/qa_golden.mjs` prints PASS (finished videos unchanged); the owner's-eye and frame-critic passes on the QA composition at full speed and stepped frame by frame.

---

# Gaps (what I could not verify)

1. **No engine was run.** Rapier's compat build under Node 26 + `tsx`, and a few of its TypeScript names (`world.lengthUnit`, `numSolverIterations`, `totalForceMagnitude`), are from documentation and memory. planck's `world.step` signature and its CCD are from memory; the docs page I reached was only an index.
2. **planck and matter-js determinism.** I found no written statement either way. "Same Node build, same result" for planck is my reasoning, not a guarantee.
3. **The WASM build of Box2D v3** (`box2d3-wasm`): no determinism statement found.
4. **The first-century table.** Size and weight are my estimate. I found no archaeological source for a money-changer's table.
5. **Tyrian shekel diameter.** Not found today (weight was).
6. **Sherd scatter distances.** The EXARC experiment gives them only in figures. My 0.3 to 0.8 m is an estimate.
7. **Crack speed in earthenware.** Scaled from glass. No pottery measurement found.
8. **Restitution** of wood, clay or a coin on limestone: only a general guide for wood and steel on concrete.
9. **Glug frequency.** Clanet & Searby's paper gives a formula; I could not open it for a number. Mine are everyday estimates.
10. **Rayleigh growth-rate factor 0.34** and the break-up lengths built on it: the factor is from memory; Wikipedia gave only the 9.02 wavelength and a 15 cm example.
11. **Drop crown timing (20 to 50 ms, jet at 85 ms)**: from memory and the repo's own comment; the papers I reached gave the order of events and scaling laws, not these numbers.
12. **Wet weight of a linen net**, and **friction of wet rope on wood**: not found. The capstan law itself is solid.
13. **Rolling resistance of a stone disc on rock**: not found.
14. **The Galilee boat's displacement, draught, GM and periods**: all my estimates. Wachsmann's 1990 report has a reconstruction that I could not reach.
15. **Waves on the Sea of Galilee**: no measured record found. Heights and periods are from standard growth formulas, from memory.
16. **McCaffrey's plume velocity formula** (1.9 × Q^(1/5)): from memory; the NIST scan was garbled.
17. **Dust settling**: two searches were refused by the tool. The numbers are computed from Stokes' law. The dust-puff size law is a guess.
18. **Smoke plume spread (12 cm per metre), sand hop sizes, raindrop maximum size, breath volumes and speeds, hull-speed rule**: standard figures from memory, not re-opened.
19. **XPBD paper**: the PDF downloaded but the tool could not read it. The update formula is from memory and matches `SimCore.ts`.
20. **Kloner's article** is behind a paywall; the count (4 of 900+) and the list of four tombs come from the Biblical Archaeology Society page and a search summary of von Wahlde.

The cheapest way to close gaps 4, 6, 8, 9 and 12 is the project's own motion-lab method: film it on a phone. Drop a cheap terracotta flowerpot from 1 m onto paving and count the pieces and the reach. Pour a jug into a bowl. Pull a wet rope over a wooden rail with a kitchen scale on the end.

---

# Sources

Engines and pipelines

1. [Rapier: determinism (JavaScript)](https://rapier.rs/docs/user_guides/javascript/determinism/)
2. [Rapier: rigid bodies (JavaScript)](https://rapier.rs/docs/user_guides/javascript/rigid_bodies)
3. [Rapier: advanced collision detection (JavaScript)](https://rapier.rs/docs/user_guides/javascript/advanced_collision_detection_js)
4. [Rapier: getting started (JavaScript)](https://rapier.rs/docs/user_guides/javascript/getting_started_js)
5. [Rapier: IntegrationParameters (docs.rs)](https://docs.rs/rapier2d/latest/rapier2d/dynamics/struct.IntegrationParameters.html)
6. [Box2D blog: Determinism (Erin Catto, 2024)](https://box2d.org/posts/2024/08/determinism/)
7. [Box2D blog: Solver2D (Erin Catto, 2024)](https://box2d.org/posts/2024/02/solver2d/)
8. [planck.js: Settings.ts](https://raw.githubusercontent.com/piqnt/planck.js/master/src/Settings.ts) and [planck.js repository](https://github.com/piqnt/planck.js)
9. [matter-js repository](https://github.com/liabru/matter-js)
10. [Phaser forum: tunnelling in matter.js](https://phaser.discourse.group/t/prevent-objects-from-passing-through-walls-tunneling/1883)
11. [Game physics libraries compared, 2026](https://app.cinevva.com/tutorials/2026-01-18-game-physics-libraries)
12. [p2-es repository](https://github.com/pmndrs/p2-es/)
13. [npm: box2d-wasm](https://www.npmjs.com/package/box2d-wasm)
14. npm registry, read with `npm view` on 2026-12-19 (versions, licences, sizes, dates of all packages in section 1)
15. [Remotion: Flickering](https://www.remotion.dev/docs/flickering)
16. [Gaffer On Games: Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/)
17. [Gaffer On Games: Deterministic Lockstep](https://gafferongames.com/post/deterministic_lockstep/)
18. [Blender manual: Alembic](https://docs.blender.org/manual/en/4.5/files/import_export/alembic.html)
19. [SideFX Houdini: caching simulations](https://www.sidefx.com/docs/houdini/dyno/cache.html)

Table, coins, friction

20. [Physics textbook appendix: friction coefficients (wood on stone)](https://ecampusontario.pressbooks.pub/physicsfundamentals/back-matter/appendix/)
21. [Engineering Toolbox: friction coefficients](https://engineeringtoolbox.com/friction-coefficients-d_778.html)
22. [Stanford Advanced Materials: coefficient of restitution guide](https://samaterials.com/content/coefficient-of-restitution.html)
23. [British Museum: Tyrian shekel, 14.320 g](https://www.britishmuseum.org/collection/object/C_1878-0301-370)
24. [Wulfing collection, Washington University: denarii of Tiberius](https://johnmaxwulfing.wustl.edu/ruler/tiberius)
25. [Wikipedia: Euler's Disk](https://en.wikipedia.org/wiki/Euler%27s_Disk)
26. [Moffatt, "Euler's disk and its finite-time singularity", Nature 2000](https://www.nature.com/articles/35009017/)
27. [Plus Magazine: Old problem, new spin](https://plus.maths.org/content/old-problem-new-spin)

Pottery and fracture

28. [EXARC Journal 2017/3: Sherd Shatter Patterns Experiment](https://exarc.net/issue-2017-3/ea/sherd-shatter-patterns-experiment)
29. [MDPI Heritage 2025: deep learning for pottery reconstruction from sherds](https://www.mdpi.com/2571-9408/8/5/167)
30. [arXiv 0911.4497: lateral impact on planar brittle material (summarises Oddershede et al. 1993)](https://arxiv.org/pdf/0911.4497.pdf)
31. [Wittel, Kun, Herrmann, Kröplin: Fragmentation of shells, arXiv cond-mat/0402461](https://arxiv.org/abs/cond-mat/0402461)
32. [Wittel, Carmona, Kun, Herrmann: mechanisms in impact fragmentation, arXiv 1509.00979](https://arxiv.org/abs/1509.00979)
33. [American Ceramic Society: video, speed of cracks in glass](https://ceramics.org/ceramic-tech-today/video-speed-of-cracks-in-glass/)
34. [Yavari & Khezrzadeh: terminal velocity of rough cracks, arXiv 1004.4648](https://arxiv.org/pdf/1004.4648)
35. [The Jewish Museum: storage jar, 1st–2nd century CE](https://collections.thejewishmuseum.org/collection/398-storage-jar)
36. [FHWA: wood material model, appendix C](https://www.fhwa.dot.gov/publications/research/safety/04097/append_c.cfm)
37. [Sellán et al.: Breaking Good, fracture modes for realtime destruction, arXiv 2111.05249](https://arxiv.org/pdf/2111.05249)
38. [Real-Time Brittle Fracture (Voronoi shatter project)](https://jclucas.github.io/shatter/info.html)
39. [SideFX Houdini: Voronoi Fracture parameters](https://www.sidefx.com/docs/houdini/nodes/dop/voronoifractureparms.html)

Water

40. [Wikipedia: Plateau–Rayleigh instability](https://en.wikipedia.org/wiki/Plateau%E2%80%93Rayleigh_instability)
41. [arXiv 1810.09267: experimental investigation of water jets under gravity](https://arxiv.org/pdf/1810.09267)
42. [Wikipedia: Glugging](https://en.wikipedia.org/wiki/Glugging)
43. [Clanet & Searby, "On the glug-glug of ideal bottles", J. Fluid Mech. 2004](https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/on-the-glugglug-of-ideal-bottles/5A464C2AAC3343B091CF2B27D76E0E4C)
44. [Wikipedia: Capillary wave](https://en.wikipedia.org/wiki/Capillary_wave)
45. [Fitzpatrick, University of Texas: capillary-gravity waves](https://farside.ph.utexas.edu/teaching/315/Waves/node87.html)
46. [arXiv 2011.10853: Study of the splash, a theoretical perspective](https://arxiv.org/pdf/2011.10853)
47. [CSS-Tricks: The Gooey Effect](https://css-tricks.com/gooey-effect/)
48. [dev.to: SVG metaballs](https://dev.to/antogarand/svg-metaballs-35pj)
49. [Huang, Wilches & Sun 2021: human pouring demonstrations (via doc 15)](https://par.nsf.gov/servlets/purl/10292277)

Ropes and nets

50. [Macklin, Müller & Chentanez 2016: XPBD (PDF)](https://matthias-research.github.io/pages/publications/XPBD.pdf)
51. [Macklin et al. 2019: Small Steps in Physics Simulation](https://diglib.eg.org/handle/10.1145/3309486-3340247)
52. [Cornell CS5643 slides on PBD and XPBD](https://www.cs.cornell.edu/courses/cs5643/2025sp/slides/13pbd.pdf)
53. [Wikipedia: Capstan equation](https://en.wikipedia.org/wiki/Capstan_equation)
54. [FAO: netting materials and sinking materials](https://www.fao.org/4/ah827e/AH827E03.htm)
55. [Wikipedia: Mango tilapia](https://en.wikipedia.org/wiki/Mango_tilapia) and [FishBase: Sarotherodon galilaeus](https://www.fishbase.org/summary/1389)

Stone and tomb

56. [Biblical Archaeology Society: How was Jesus' tomb sealed?](https://www.biblicalarchaeology.org/daily/archaeology-today/biblical-archaeology-topics/how-was-jesus-tomb-sealed/)
57. [Kloner, "Did a rolling stone close Jesus' tomb?", BAR 1999](https://library.biblicalarchaeology.org/article/did-a-rolling-stone-close-jesus-tomb/)
58. [Von Wahlde, "A rolling stone that was hard to roll", BAR 2015](https://library.biblicalarchaeology.org/department/biblical-views-a-rolling-stone-that-was-hard-to-roll/)
59. [Tyndall Stone: properties (limestone density)](https://tyndallstone.com/about-us/properties)
60. [Holcim EPD, Torr quarry limestone aggregate](https://www.holcim.co.uk/sites/uk/files/docs/epd-torr-quarry-2025-bregenepd000676.pdf)

Fire, smoke, dust, sand, rain, breath

61. [Xia & Zhang: flickering of buoyant diffusion flames, arXiv 1803.10400](https://arxiv.org/pdf/1803.10400)
62. [Caltech: puffing flames (JFM 2013 reprint)](https://shepherd.caltech.edu/EDL/publications/reprints/AM_JFM_PuffingFlames_August_2013.pdf)
63. [arXiv 2008.12209: luminous flame height correlations (lists Heskestad and McCaffrey)](https://arxiv.org/pdf/2008.12209)
64. [McCaffrey 1979, NBSIR 79-1910: purely buoyant diffusion flames](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nbsir79-1910.pdf) and [NIST abstract](https://firedoc.nist.gov/article/qHcxXYQBWEcjUZEYxRPV)
65. [NSF PAR 10413442: raindrop fall speeds (Atlas fit to Gunn & Kinzer)](https://par.nsf.gov/servlets/purl/10413442)
66. [Durán, Claudin & Andreotti: review of aeolian sand transport](https://hal.archives-ouvertes.fr/hal-01115982/file/cr_aeolian_review_v8_final.pdf)
67. [arXiv 1909.00132: saltation thresholds (quotes Bagnold's 0.82 ratio)](https://pdf.arxiv.org/pdf/1909.00132)
68. [Science Notes: why do you see your breath when it's cold?](https://sciencenotes.org/why-do-you-see-your-breath-when-its-cold/)

Boats

69. [Wikipedia: Sea of Galilee Boat](https://en.wikipedia.org/wiki/Sea_of_Galilee_Boat)
70. [Wikipedia: Metacentric height](https://en.wikipedia.org/wiki/Metacentric_height)
71. [Wikipedia: Inclining test](https://en.wikipedia.org/wiki/Inclining_test)
72. [Wikipedia: Kelvin wake pattern](https://en.wikipedia.org/wiki/Kelvin_wake_pattern)
73. [Rabaud & Moisy: Ship wakes, Kelvin or Mach angle?, arXiv 1304.2653](https://arxiv.org/pdf/1304.2653)
74. [Hebrew University: multi-scale drivers of easterly wind storms at the Sea of Galilee](https://cris.huji.ac.il/en/publications/multi-scale-drivers-of-easterly-wind-storms-at-the-sea-of-galilee/)

Repo files read (not changed)

75. `src/engine/PhysicsEngine.ts`, `src/engine/secondary/SimCore.ts`, `ImpactKit.ts`, `ContactSolver.ts`, `PropCoupling.ts`, `WindField.ts`, `Garments.ts`, `ClothStrip.ts`, `src/engine/VerletChain.ts`, `src/engine/MotionLab.tsx`, `src/engine/world/PremiumWater.tsx`, `docs/research/ULTRA_2026-12/15_CONTACT_RESEARCH.md`, `package.json`, `tsconfig.json`
