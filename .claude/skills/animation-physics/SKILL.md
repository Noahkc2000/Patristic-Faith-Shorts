---
name: animation-physics
description: The master class on how real bodies move — load it before animating ANY character, creature or held object on EITHER channel (Christian Shorts, Stickman, One Eye Open long-form). Covers body mechanics (head, eyes, spine, arms, hands, legs, feet, hair, clothes), every facial expression and what the body does with it, walking/running/jumping/falling/getting up/picking things up, HOLDING AND CARRYING (its own section — read it every time a hand touches anything), stretching and workouts, riding animals, weapons and tools, dancing, praying, eating and drinking, with frame timings at 30 fps, joint limits, grip types and a pre-render checklist.
---

# Animation physics — the master class (owner, 2026-12-08)

The owner: "I need a master class prompt so all of these physics are engrained into its animations skill … I put tons of
emphasis on holding and carrying things — Claude gets this wrong so often." This skill is SHARED by every channel. It holds
the physics of movement only. Each channel's own skill still decides the LOOK and the RULES (reverence and holy figures on the
Christian channel, the Doodle Folk look and SNAP springs on the Stickman channel). When a channel rule and this file disagree
about style, the channel rule wins. When they disagree about physics (what a body can do, where weight goes, how a hand holds),
this file wins unless the owner says otherwise.

Explain to the owner in plain words — he is a beginner.

## The files (open the ones the shot needs — ALWAYS open 04 when a hand touches anything)
| File | Read it for |
|---|---|
| `references/01_BODY_MECHANICS.md` | The 15 laws of believable motion, timing table, joint limits, head/eyes/neck, spine & breathing, shoulders/arms, hands & fingers, hips/legs/feet, standing balance, hair, clothes |
| `references/02_FACE_AND_EMOTION.md` | Every expression muscle by muscle (FACS), onset/hold/release timing, what the head, body, breath, skin and voice do WITH each emotion, blinks, eye darts, speech |
| `references/03_LOCOMOTION_FALLS_LIFTING.md` | Walk, run, sprint, sneak, stairs, turning, stopping, jumping, landing, sitting/standing up, kneeling, lying down, picking up from the floor, pushing/pulling, climbing, every kind of fall and getting up, being hit |
| `references/04_HOLDING_AND_CARRYING.md` | ★ THE BIG ONE. The 12 laws of holding, every grip type, the hand–object contact recipe, object-by-object table (60+ objects), two-handed objects, heavy loads, carrying while walking, picking up / putting down / handing over frame by frame, carrying people & animals, the list of mistakes Claude keeps making, and how to build it in our rigs |
| `references/05_ACTIVITIES.md` | Stretching, workouts (push-ups, squats, pull-ups, lifting…), riding horses/donkeys/camels, swords/spears/bows/axes/shields/throwing, dancing, praying (kneeling, prostration, sign of the cross, orans), eating and drinking, everyday chores |
| `references/06_CHECKLIST.md` | The pre-render physics audit (run it on full-size stills of every shot with a person in it) |
| `references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` | ★ OWNER-APPROVED (2026-12-11): why our 2D rig's arms bend the wrong way + `elbowsAtSides` + `tools/qa_arm_targets.ts` + approved targets; clean facial hair (`withCleanBeard`: moustache above the lip, lips visible, 3/4 turns); period hair; expressions that fit the line. Read it for EVERY character with a beard or explicit hand targets (Christian channel) |
| `references/08_MOTION_LIBRARY.md` | NEW (2026-12-16): the named body actions (`src/engine/MotionLibrary.ts` + `<BodyActor>`): 12 walk styles, run, stop, kneel/sit/stand, bows, prostration, turns, stumble/falter, collapse, joy, fear, weep, gestures, embrace, give/receive, laying on hands, breaking bread, washing feet, pick up/put down, carries, work cycles, crowds, animal gaits — timings, physics, the hand-target ring (97–189 u) and paths round the shoulder. QA `tools/qa_motion_library.ts`, comps `MotionLibrarySheet` / `MotionLibraryTest` |
| `references/09_HANDS_MASTERY.md` | NEW (2026-12-17): TRUE hands (`handModel: 'true'`, src/characters/HandModel.tsx) — hand size from the FOREARM (72 u, `handSize`/`handStock`), which shape for which action (grip by diameter, hook, tripod pen, IC XC blessing, praying), the finger stagger (little → index closing, thumb + index opening, wrist leads, ≈ 0.13 s), and the full-size finger check. QA `HandMasteryTest`, `HandMasteryShapes`. Read it for every hand ≥ 40 px |
| `.claude/skills/body-language/` (skill) | NEW (2026-12-17, mastery 2): ARMS + MANNERISMS + whole-body timing measured on CMU motion capture — `arms: 'real'` (shoulders rise with the arm, rest hands at the sides, never mirror twins, `armsBehind`), 15 self-adaptor mannerisms with a per-seed scheduler so listeners and crowds are never statues or in sync (`src/engine/motion/Mannerisms.ts`), fluid gestures (`fluid/space/partial/asym/roll`), turn + reach timing (`BodyTiming.ts`). QA `ArmRealismTest`, `MannerismTest`. Load it for every standing, listening, gesturing or crowd shot |

## The code that does it (use these, don't hand-animate physics)
- `src/engine/PhysicsEngine.ts` — gravity `fall`, `impactSquash`, `bounce` + `RESTITUTION`, waves/`buoyancy`, `wind`/`clothWave`,
  `walkCycle`/`plantedStride`/`walkTravel`, `quadrupedGait`, `heavyMove`, `projectile`, `rigidBox2D`/`rigidAt`, `spill`, `impactShake`.
- `src/utils/organicPhysics.ts` + `src/utils/OrganicFigure.tsx` (the Fluid Physics upgrade, apostolic-shorts SKILL.md last
  section) — springs (`keyedSpring`, `SPRINGS.*`, `SPRINGS.holy`), `anticipate`, the follow-through `cascade`, `dragLag`,
  `velocityStretch`/`landingSquash` about the feet, `microIdle`, `blink` with turn blinks, `solveIK2`, `weightShift`,
  `leanFromAccel`, `travel`, `arcMove`/`jumpArc`, `compress`, `couplingShake`. This master class says WHAT real bodies do;
  those helpers are HOW to code it.
- **Motion Lab (2026-12-10, `.claude/skills/motion-lab/`)** — the machinery that makes this file real: video reference from
  the owner's phone (`tools/ref_motion.py` → `refAt()` in `src/engine/RefMotion.ts`), simulated hanging/trailing things
  (`chainAt` in `src/engine/VerletChain.ts`, `<HangingCenser>`/`<HangingLamp>`/`<PrayerRopeHang>` in `src/engine/MotionLab.tsx`),
  `<SubframeBlur>` for fast moves, and `python3 tools/qa_motion.py draft.mp4` to MEASURE the motion of every render.
- Christian rig: `Person`/`ActingPerson` (`hold`, `handShape`, `layer`, `ikLimited`). Stickman: `src/stickman/Stick.tsx`
  (`hold`, `holdGrip`, `handOff`) + `src/stickman/engine/` (`physics.ts`, `Speed.tsx` `leanDeg`/`KickUp`, `Shadows.tsx`).

## How to use it on every shot (the workflow)
1. **List the actions** in the beat from the narration: who moves, what they touch, what they feel.
2. **Look each one up** here (the tables give key poses, frame counts and the body parts that must move together).
3. **Block the key poses first** (contact, extreme, passing — or for holding: reach, contact, lift, carry, release). Check them
   as stills: weight over the feet, hands ON the object, joints inside their limits.
4. **Time it** in frames at 30 fps from the timing tables, then key the most important pose ON the stressed word.
5. **Layer the secondary motion**: head and eyes lead, hair/cloth/props follow 2–6 frames behind, breathing never stops.
6. **Add the face**: the expression recipe from file 02, with the body changes that go with it.
7. **Audit** with `06_CHECKLIST.md` on full-size stills (and the channel's own QA tools: `qa_pose.ts`, `ikLimited` checks,
   contact sheets, `tools/qa_motion.py` on the draft — `/physics-audit` runs them all). Fix, re-render only the changed frames.

## The ten things to never get wrong (the short version)
1. **Hands touch what they hold** — palm and fingers ON the object, fingers wrapping AROUND it, thumb on the opposite side,
   the object drawn between palm and fingers. No floating props, no gaps, no fingers through the object.
2. **Weight shows**: a heavy load drops the shoulder, straightens the arm, leans the body the other way, shortens the stride.
3. **Feet never slide** while planted; the body's balance point stays over the feet unless the character is falling.
4. **Joints bend only their real way** and only as far as a real body can (tables in file 01). Elbows and knees never bend backward.
5. **Nothing moves linearly**; nothing starts or stops on the same frame as everything else (overlap + follow-through).
6. **Eyes lead, then the head, then the body**; the gaze lands on what matters (the object before the hand reaches it).
7. **Every action has anticipation → action → follow-through → settle**, sized to the weight and the mood.
8. **Gravity is 9.8 m/s²**: a 1 m fall takes 0.45 s (≈ 14 frames). Things fall and land; they don't drift.
9. **The face and the body say the same emotion at the same time** (file 02), and the reaction comes AFTER its cause.
10. **Breathing, blinking and small weight shifts never stop**, even when a character is "still".

## 2026-12-18 PRO UPGRADE (Christian channel; opt-in; `/pro-animation`)
Map: `docs/research/2026-12-18_UPGRADE/00_MASTER_GUIDE.md`. Code: `src/engine/motion/` (body) + `src/engine/secondary/` (physics). Full rules: `docs/research/2026-12-18_UPGRADE/01_BODY_MOTION.md` and `03_SECONDARY_PHYSICS.md` §Rules.
- No pose pops: `life={{poseBlend:'inertial'}}` on CharacterRig/Person (blends from where the arm IS); explicit targets use `poseTrack` / `poseTrackLanding`.
- Walks: `planWalk` + `walkAt` (distance-matched, foot-locked, styles elder/weary/grief/procession/burdened/run) → `auditWalk` clean. Weight: `weightShift`, `preStepShifts`, `counterLean`, `reachLean`.
- Contact: `reachCheck` (move the person, never stretch the arm), `planHandover`, `touchTarget`, `handOn`, `leadByHand`, `embraceTargets`, `liftPartner`.
- Hanging and trailing things: one `makeWind` per shot, `robeHem`, `clothStrip`, `hairClumps`, `beardLagFrom` → `life.beardLag`; props `heldProp` / `handOff` / `setDown`; impacts `impactSpec` + `hitStop` (never on holy figures).
- PLANNED JOURNEYS (Ultra T13, 2026-12-19, opt-in): anyone who starts, stops, turns round, backs away, climbs stairs or a hill, carries a load, leads someone or walks in a street uses `planRoute` → `routeAt` → `locoRig` (`src/engine/motion/Locomotion.ts`; footprints first, so feet never slide); moods and ages `MOOD_GAITS`; `followRoute`, `crowdFlow`; lie down / get up / mount / dismount and real times by age in `src/engine/motion/Transitions.tsx`. Check the PICTURE: probe `--every 1`, then `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`. Guide: `docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md`; real numbers: `13_LOCOMOTION_RESEARCH.md`.
- Real walk length (2026-12-18, opt-in): steady walk = `walking walkSpeed={g.speed} life={{stepsPerSec: g.sps, stride: {k: 1, duty: g.duty, liftH: g.liftH}, robeStride: true}}` with `g = rigGait('normal', {match: 'look'})` (150-unit step, 110 steps/min; the old 110 u/s walk is a 0.27 × leg shuffle). Start / stop / turn = `wf = walkAt(planWalk(...), t)` → `life={{robeStride: true, feet: {l: wf.l, r: wf.r, armL: wf.armL, armR: wf.armR, hipBob: wf.hipBob}}}`, x = wf.x × scale, `walking={false}`. Comp `WalkStrideTest` (before/after + measured slide).
- QA comps `MotionUpgradeTest`, `SecondaryPhysicsTest`, `WalkStrideTest`.
