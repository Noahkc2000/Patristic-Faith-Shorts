# T3 — Secondary + object physics (Christian channel, 2026-12-18)

**Plain English for the owner:** your characters' *bodies* already move well (Motion Library, acting, springs). What still
gave the game away was everything that *hangs off* or *touches* them: robes that tilt as one stiff piece, hair and beards that
barely move, feet that slide when a walk speeds up or stops, props glued to hands with no weight, hand-offs that pop, hands
that float near a shoulder, animals with frozen ears, and falls/impacts that all feel the same size. I built a new, separate
toolkit (`src/engine/secondary/`) that **simulates** those things with real physics, the way games and 2D studio tools do it.
It is **opt-in**: no old video changes. The next step is three small "plug" patches (below) so the rig can use it.

---

## 1. Audit — what we had (strong / missing / wrong)

| Area | File(s) | Strong | Missing / wrong |
|---|---|---|---|
| Hanging things | `src/engine/VerletChain.ts`, `MotionLab.tsx` | Deterministic Verlet chain, cached per key, anchors, `end` pin, floor, wind hook; censer/lamp/prayer-rope components | Chains only (no sheets); plain PBD (stiffness depends on iterations); no colliders (a chain passes through the body); unbounded cache |
| Robes / hems | `Person.tsx` L568 + L2058 (`skewX(hemSway)`), `CharacterRig.tsx` L209–220 (`lagOf` → `hemLag`), `MotionLibrary.clothLag` | Follow-through exists (spring 120/14), walk sway | The WHOLE robe is one path skewed by one angle — the hem can't ripple, flare, be kicked by a foot, lift in a gust or catch on anything; `clothEdge`/`clothWave` are sine waves, not physics |
| Hair / beard | `RealHair.tsx` (static clumps), Person `beardSway` (sine + optional lag) | Clump-based look (right idea) | Hair never moves relative to the head; the beard rotates as one rigid plate; nothing reacts to a nod/turn/stop |
| Feet | `PhysicsEngine.plantedStride` + `walkTravel` | Perfect, skate-free ONLY at constant speed | Any eased travel, stop, back-step, push or lead-by-hand skates (the Wise Men S5 bug, 08 §4); no step planner; no uneven ground |
| Held props | Person `hold={{l,r}}`, tool-handling, 04_HOLDING | Grip rules, draw order, hands computed from the tool | Props have no mass: no lag, no pendulum (bucket/lantern), no shared-contact hand-off, no set-down settle (LESSONS: "floating", "hands floating while the table kept rising") |
| Contact | MotionLibrary `embrace`/`give`/`receive` (comment: "contact points must be constrained") | Arm ring rules (reach 189, min 97), `reach()` clamp | No constraint keeping a hand ON a moving partner, no joined hands solver, no leading, no lifting someone |
| Impacts | `PhysicsEngine` fall/bounce/impactSquash/impactBurst/impactShake/rigidBox2D/spill | Good physics primitives, rigid box with friction | No "how big should it feel" layer (hit-stop, shake, dust by mass×speed); no toppling body, no ground-hugging dust, no splash sequence, no rolling body |
| Wind | `PhysicsEngine.wind`, `clothWave`, `swayBend`, `MotionLibrary.clothEdge` | Travelling gusts in `wind()` | Each helper has its own breeze → a veil and the tree behind it sway out of step |
| Animals | `quadrupedGait`, `ANIMAL_GAITS`, `doveFlight`, `wingFlap`, ANIMAL_CARDS | Correct footfall patterns incl. camel pace | Ears/tails/head nods not physical; head nod is a sine, not locked to fore footfalls; no fish body wave; no pigeon head-bob; `doveFlight` 6–11 Hz aliases at 30 fps |
| Crowds | `rippleAt`, `crowdVariation`, `followerX` | Reaction timing by distance | Bodies never touch: no press, no shove travelling through people |

## 2. Research (numbers + sources)

- **Verlet + constraint relaxation** (Jakobsen, *Advanced Character Physics*, GDC 2001 / Hitman): particles + distance
  constraints solved by repeated projection handle cloth, ragdolls, plants. https://www.gamedeveloper.com/programming/advanced-character-physics · https://edelkas.github.io/n/files/bib/jakobsen.pdf
- **XPBD** (Macklin, Müller, Chentanez 2016): compliance α (= 1/stiffness), Δλ = (−C − α̃λ)/(Σw + α̃), α̃ = α/Δt² → stiffness
  independent of iterations/timestep; α = 0 = inextensible. https://matthias-research.github.io/pages/publications/XPBD.pdf · https://phys-sim-book.github.io/lec31.5-stiffness_damping.html
- **Cloth in games** (Remedy, Alan Wake): low-res cloth mesh, top row skinned, stretch and shear/bend constraints in SEPARATE
  groups solved with different parameters. https://www.gamedeveloper.com/programming/the-secrets-of-cloth-simulation-in-i-alan-wake-i-
- **Hair** (Müller, Kim, Chentanez, *Fast Simulation of Inextensible Hair and Fur*, VRIPHYS 2012): inextensibility matters
  most; Follow-The-Leader needs artificial damping (implementations use ~0.9 velocity factor).
  https://matthias-research.github.io/pages/publications/FTLHairFur.pdf · https://karthikriyer.github.io/blog/2023/hair-sim
- **2D tools:** Spine physics constraints = inertia, strength (spring back), damping (stronger at speed), mass (1/m scales
  forces), wind (+x), gravity (+y); stable at 30–60 Hz. https://esotericsoftware.com/spine-physics-constraints · Live2D
  physics = input → multi-stage pendulum (mobility, delay, acceleration, radius) → output.
  https://docs.live2d.com/en/cubism-editor-manual/physics-operation/ · Rive offers IK constraints only (no physics found).
  https://rive.app/docs/editor/constraints/ik-constraint
- **Jiggle bones** (Valve `$jigglebone`): a mass on a springy rod with stiffness, damping and an angular cone limit so it
  can't enter the body. https://developer.valvesoftware.com/wiki/Jigglebone · Houdini secondary motion: https://www.sidefx.com/docs/houdini/character/kinefx/secondarymotion.html
- **Animation principles:** follow-through / overlapping action / "drag" — loose parts drag behind, heavier parts farther;
  successive breaking of joints (Babbitt; Williams, *Animator's Survival Kit*). https://en.wikipedia.org/wiki/Follow_through_and_overlapping_action · https://brianlemay.com/Pages/animationschool/animation/1stsemesteranimation/successivebreaking.html
- **Foot locking:** detect planted feet (speed curves), pin them with IK in world space (Unreal IK Retargeter speed planting;
  3ds Max footstep intervals). https://dev.epicgames.com/documentation/en-us/unreal-engine/fix-foot-sliding-with-ik-retargeter-in-unreal-engine · https://help.autodesk.com/cloudhelp/2017/ENU/3DSMax/files/GUID-32D8C6C0-C6D5-4666-B339-0BDE9C713BE4.htm
- **Hit-stop:** freezes at contact make hits readable; ~2 f light, up to ~12 f huge, > 20 f reads as a bug; Smash caps 20–30.
  https://critpoints.net/2017/05/17/hitstophitfreezehitlaghitpausehitshit/ · https://www.ssbwiki.com/Hitlag · https://gamejuice.pages.dev/articles/hit-stop-frame-trick
- **Wind:** gust factor (peak/mean) depends on height, roughness, gust duration; turbulence intensity = σ/mean.
  https://www.itl.nist.gov/div898/winds/masters/masters_et_al_papersbams2942.1.pdf · https://repository.library.noaa.gov/view/noaa/56701
- **Quadrupeds:** stride frequency ∝ mass^−0.15 at equivalent speeds (Heglund & Taylor 1988; −0.14 at trot–gallop).
  https://cob.silverchair.com/jeb/article-pdf/2638526/jexbio_138_1_301.pdf · horse walk 0.9–2.1 m/s, 0.7–1.1 strides/s,
  duty 0.55–0.75 https://intechopen.com/chapters/83285 · camels: walk 0.98–2.47 m/s, same-side (pace) gait
  https://pmc.ncbi.nlm.nih.gov/articles/PMC7051995 · https://www.frontiersin.org/articles/10.3389/fvets.2023.1297430/full
- **Pigeons:** 8.6 ± 0.3 Hz at 6–9 m/s; ~20 % higher at take-off; < 6 Hz in relaxed solo flight.
  https://biewenerlab.oeb.harvard.edu/publications/wing-and-body-kinematics-takeoff-and-landing-flight-pigeon-columba-livia · https://cob.silverchair.com/jeb/article-pdf/3381492/jexbio_176_1_31.pdf
- **Fish (carangiform):** A(x)/L = a0 + a1x + a2x², tail ≈ 0.2 L peak-to-peak, wavelength ≈ 1 L, Strouhal 0.25–0.35, speed
  set mainly by tail-beat frequency. https://arxiv.org/html/2507.11665v2 · https://arxiv.org/pdf/1812.02410
- **Splash:** crown first, then the Worthington jet (e.g. crown peak 8 mm at 20 ms, jet 40 mm at 85 ms for one drop); crown
  height/time scale with We^5/7. https://arxiv.org/pdf/1309.1075 · https://arxiv.org/html/2412.16508v2

Network note: esotericsoftware.com was not reachable for a full fetch in this session; its doc is cited from search results.

## 3. What I built — `src/engine/secondary/` (all new files, all opt-in, typecheck clean)

| File | What it does | Key API |
|---|---|---|
| `SimCore.ts` | Shared XPBD particle solver: distance constraints with compliance, hard/soft pins following time functions, capsule/circle colliders with friction, floor, wind drag, warm-up to rest, per-frame snapshots, LRU cache (96). Integer-hash noise (fast, no Math.random). | `simulate`, `smoothPath`, `applyX`, `Xform`, `clearSimCache` |
| `WindField.ts` | One wind per shot: mean + travelling gusts (sharp rise, slow fall), turbulence, lift; presets still/draught/breeze/desert/squall (Mark 4:37)/rushing (Acts 2:2). Cloth, hair, plants (`bend`), smoke (`drift`) share it. | `makeWind(WIND_PRESETS.breeze)` → `.accel/.speed/.gust/.bend/.drift` |
| `ClothStrip.ts` | Strips (veil tail, belt end, sash, tassel) and sheets (robe skirt, cloak, banner, blanket); fabric table linen/wool/heavyWool/sackcloth/veil/leather/banner; `robeHem` shaped exactly to Person's robe, simulated in WORLD space (walking/stopping really drag it), feet kick the hem; `robePathFromSheet` draws Person's shoulders + simulated sides/hem; `foldLines` crease shading. | `robeHem`, `robePathFromSheet`, `clothStrip`, `clothSheet`, `ribbonPath` |
| `JiggleBone.ts` | Exact moving-pivot pendulum + spring + damping + cone limit, pure (windowed). Presets: beards, hair lock, tassel, donkey/sheep ears, fat tail, earring, lamp bail. `beardLagFrom` returns degrees for the EXISTING `life.beardLag` hook (holy: ζ 0.8, ±6°). | `jiggle`, `JIGGLE_PRESETS`, `beardLagFrom` |
| `HairBeard.ts` | Clumped strands (3–5 particles) following the head, inextensible, local-shape pull root→tip (keeps the hairstyle), head collider, wind; holy = more shape, more damping, less wind. Ready sets: `LONG_HAIR_CLUMPS`, `ICON_FORWARD_LOCK`, `BEARD_TIP_CLUMPS`, `VEIL_TAIL_CLUMP`. | `hairClumps`, `clumpPaths` |
| `FootLock.ts` | Step planner: planted feet pinned in world space (slide exactly 0), steps triggered by hip–foot gap, landing lead 0.8·v·swingTime (reproduces duty ≈ 0.62), mid-swing re-aim, settle step after stopping, uneven ground, toe pitch, hip bob; output matches Person's stride shape `{fwd, lift, pitch, planted}`. `measureSkate` QA-checks existing walks. | `footLock`, `measureSkate` |
| `PropCoupling.ts` | `heldProp` firm/loose/hanging (true pendulum `pendulumHz`), `handOff` (shared contact 6 f, receiver dip ∝ mass, giver release), `setDown` (slow last 2–5 cm, soft squash / tippable rock / heavy shake, release 3–7 f after), `loadPosture` (04 Part E as numbers), `hitchCycle`, `hangingSwing`. | as named |
| `ContactSolver.ts` | `toRig/toWorld`, `clampToArm` (ring 97–189), `handOn` (hand onto a MOVING shoulder with an arc + gentle arrival + out-of-reach report), `joinHands` (both arms solved to one point), `leadByHand` (spring follow, arm span limit, tension → lean), `embraceTargets`, `liftPartner` (Acts 3:7 brace → rise), `onSurface`. | as named |
| `ImpactKit.ts` | `impactSpec` (mass×speed → hit-stop 0–3 f Christian, shake 3–6 px/5 f, squash soft-only, dust/debris, sound tier; holy = none), `hitStop` (freeze + catch-up so voice sync holds), `topple` (θ'' = 3g/2L·sinθ + slap/rebound), `toppleDuration`, `dustPlume` (rolls out low then lifts), `footDust`, `waterSplash` (crown → jet → drops → rings), `rollBody` (tomb stone: disc k = ½, rolling resistance, slopes). | as named |
| `AnimalSecondary.ts` | `strideHzFor(mass)`, `foreFootNod` (head dips on each fore footfall), `earPair` (jiggle + independent swivel + fly flicks), `tailSwish`/`tailPoints` (lash travels root → tuft), `fatTailBounce`, `camelPace` (roll, neck pump, level head), `doveHeadBob` (hold-and-thrust), `safeWingHz`/`PIGEON`, `fishBody` (carangiform), `fishFlop` (John 21 net). | as named |
| `CrowdJostle.ts` | A press of soft bodies: home springs, contact pushes within depth bands, idle nudges, shoves that travel through people → dx, lean, `step` flag (feed FootLock). | `crowdJostle` |
| `SecondaryPhysicsTest.tsx` | QA comp, 8 panels, 180 f (robe+feet with live slide meter, hair/beard/veil, props, topple+dust+roll, splash, animals, crowd, hand-on-shoulder + lead). | register (below) |
| `index.ts` | barrel export | — |

**Verified numerically** (tsx script, not rendered): FootLock on an eased walk + stop + back-step → worst planted-foot slide
**0.00 px/frame**, 8 steps, both feet end under the hips. Robe (wool) trails ≈ 28 rig units (≈ 5°) at full walking speed and
overshoots on the stop; no NaN. Beard jiggle on an 80 px head jerk: +11.8° → −12.9° → +2.6° → 0.5° → 0 (settles in ~1 s).
Column topple 2 m: 1.52 s; impactSpec: cup 0 f / 0 px, falling man 2 f / 3.7 px, column 3 f / 5 px. Veil streams in a squall.
Not done: a rendered still of `SecondaryPhysicsTest` (needs the Root registration, outside my folder).

Snippets:
```tsx
// real beard follow-through through the hook that already exists (no Person edit):
const head = (tt) => ({x: X + walkX(tt), y: Y + bob(tt), rot: headTiltDeg(tt), s: scale});
<CharacterRig … life={{beardLag: beardLagFrom(t, head, {long: true, holy})}} />

// a walk that eases, stops and steps back — feet never skate:
const F = footLock({key: 'S5:magus', t, rootX: (tt) => x0 + travel(tt), groundY: y, scale});

// a lantern on a bail swinging from a walking hand:
const L = heldProp(t, {hand: (tt) => ({x: hx(tt), y: hy(tt), s}), grip: 'hanging', comDist: 60, massKg: 0.6});
<g transform={`translate(${L.grip}) rotate(${L.rot})`}><Lantern/></g>
```

## 4. Proposed patches (NOT applied — other files; each keeps defaults pixel-identical)

1. **Person.tsx `RigLife.robePath?: string`** — when set, `body()` uses it instead of `robePath` and the robe group drops
   `skewX(hemSway)` (the sim already includes the trail):
   ```ts
   // RigLife: robePath?: string;   // simulated robe outline in rig units (secondary/ClothStrip robePathFromSheet)
   const robeD = life?.robePath ?? robePath;                         // where robePath is used in body()
   const hemSkew = life?.robePath ? 0 : hemSway;                     // L2058: skewX(${hemSkew})
   ```
2. **Person.tsx `RigLife.feet?: {l: {fwd; lift; pitch}; r: {…}}`** — in `feet()` use these instead of `stride.footL/R` and
   force `walking` drawing when set (FootLock output already has this shape); also `life.hipBob` to replace `bob`.
3. **Person.tsx `RigLife.hairClumps?: V2[][]` + `beardTips?: V2[][]`** (head-local) — drawn after RealHair as tapered locks in
   the hair/beard colours; RealHair's long back mass shortened when present (opt-in).
4. **CharacterRig props `physics?: {robe?: FabricName; feet?: boolean; beard?: boolean; wind?: Wind}`** — wires 1–3 using the
   rig's own `motion` path, `p.x/p.y/scale`, keys from `seed`. Holy figures: beard/hair holy presets.
5. **Root.tsx:** `import {SecondaryPhysicsTest} from './engine/secondary/SecondaryPhysicsTest';` +
   `<Composition id="SecondaryPhysicsTest" component={SecondaryPhysicsTest} durationInFrames={180} fps={FPS} width={W} height={H} />`
6. **MotionLab.tsx:** `HangingCenser/HangingLamp/PrayerRopeHang` accept `wind` + `colliders`; VerletChain gets the bounded cache.
7. **MotionLibrary `doveFlight`:** cap hz with `safeWingHz` (now 6–11 Hz = 2.7–5 f per beat at 30 fps → strobing) and wrap
   wings in `<SubframeBlur>`; `quadrupedGait` head nod → `foreFootNod`.
8. **Skills:** add a "Secondary physics (T3)" section to `motion-lab/SKILL.md` §2 and new rows to
   `motion-lab/references/SECONDARY_MOTION.md` (robe sheet, hair clumps, jiggle presets, FootLock, hand-off, impactSpec).

## 5. Prioritised next steps
1. Patches 1 + 2 + 4 (robe + feet) — biggest visible gain, every walking/turning shot. Then render `SecondaryPhysicsTest` and
   check the robe at full size (fold lines, no hem through the floor, no seam at the shoulders).
2. Beard jiggle via the existing `life.beardLag` hook in the next video (zero rig edits).
3. Patch 3 (hair clumps) with an owner sample sheet of Christ's icon hair (he reviews hair closely — CLAUDE.md 2026-12-06).
4. `handOff` / `setDown` / `handOn` in the next scene with bread, a scroll, a cup or a hand on a shoulder.
5. `impactSpec` + `topple` + `dustPlume` for Goliath (03 Part H) and table-flip shots; `waterSplash` for Jonah / Galilee.
6. Donkey/sheep/camel secondary for Palm Sunday, shepherds, the Magi; `fishBody`/`fishFlop` for John 21.
7. A `qa_secondary` check: run `measureSkate` on every walking figure and flag props with no `heldProp`/`setDown`.

## 6. Rules for Claude (checklist)
- ☐ Anything hanging from a moving hand/body → simulated (`chainAt`, `clothStrip`, `heldProp hanging`, `jiggle`), never a sine.
- ☐ ONE `makeWind(...)` per shot, passed to every cloth, hair, plant and smoke emitter in it.
- ☐ Any walk whose travel is not constant speed (start, stop, ease, push, lead, back-step) → `footLock`, or check `measureSkate` ≤ 0.5 px/f.
- ☐ Robes on walking/turning figures: `robeHem` (wool default; linen for priests/burial; heavyWool for mantles).
- ☐ Props have mass: firm/loose/hanging grip chosen; hand-offs have 4–8 f shared contact + receiver dip; set-downs slow, settle, then release.
- ☐ A hand on a person/object uses `handOn`/`onSurface`; if `reachable` is false, move the FEET, never stretch the arm.
- ☐ Impacts sized with `impactSpec`; Christian channel ≤ 3 f hit-stop, 3–6 px / 5 f shake, no sub-bass, real recorded sound only.
- ☐ Holy figures: no squash, no hit-stop, holy hair/beard presets (dignified), ≤ 6° beard swing.
- ☐ Animals: ears move independently, tail lashes travel root → tip, head dips on fore footfalls, birds' wings ≤ `safeWingHz` + blur.
- ☐ Every sim has a unique key per object per scene; start it before the shot (`t0` = shot start, warm-up) so frame 1 is at rest.
- ☐ Full-size stills after: hem above the floor line, no cloth through legs/arms, hair outside the head, props never inside surfaces.
