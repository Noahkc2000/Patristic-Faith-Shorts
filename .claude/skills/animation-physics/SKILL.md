---
name: animation-physics
description: The master class on how real bodies move — load it before animating ANY character, creature or held object on EITHER channel (Christian Shorts, Stickman, One Eye Open long-form). Covers body mechanics (head, eyes, spine, arms, hands, legs, feet, hair, clothes), every facial expression and what the body does with it, walking/running/jumping/falling/getting up/picking things up, HOLDING AND CARRYING (its own section — read it every time a hand touches anything), stretching and workouts, riding animals, weapons and tools, dancing, praying, eating and drinking, with frame timings at 30 fps, joint limits, grip types and a pre-render checklist.
---

# Animation physics — the master class (owner, 2026-12-08)

## WHAT TO DO (ten lines)
1. List the actions in the beat: who moves, what they touch, what they feel.
2. Open the file that covers each one; ALWAYS 04 when a hand touches anything. ("The files")
3. A walk of more than two steps: `planRoute`, `routeAt`, `locoRig`. Other whole-body actions: references/08_MOTION_LIBRARY.md.
4. A body that folds or is seen from a new side (a deep bow, a prostration, a crawl, a robed kneel, a back view) is its own
   drawing with the same head: references/03 "FOLDED BODIES AND BACK VIEWS (2026-12-24)".
5. Block the key poses as stills first: weight over the feet, hands ON the object.
6. Held things: a plan from `src/engine/hands/TwoHands.ts`. (references/09 section 7)
7. Arms: the natural solver (on in `LampRig`); check typed targets with `tools/qa_arm_targets.ts`. (references/07 sections 1, 1a)
8. Take the times from the newest table and land the key pose on the stressed word. (references/03, last numbered section)
9. Add what hangs and trails, 2 to 6 frames late, then go through references/06_CHECKLIST.md on full-size stills.
10. Run `python tools/qa_motion.py draft.mp4`, the rig audit (`tools/qa_rig.mjs`), and `tools/qa_walk.ts` when someone walks.

On every draft with a person, walk the one-page people card: `references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: see "Who owns which rule (2026-12-24)" below.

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
  `<SubframeBlur>` for fast moves, and `python tools/qa_motion.py draft.mp4` to MEASURE the motion of every render.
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
- PLANNED JOURNEYS (Ultra T13, 2026-12-19, opt-in): anyone who starts, stops, turns round, backs away, climbs stairs or a hill, carries a load, leads someone or walks in a street uses `planRoute` → `routeAt` → `locoRig` (`src/engine/motion/Locomotion.ts`; footprints first, so feet never slide); moods and ages `MOOD_GAITS` (a procession or a burial walks the plain style `procession`: half a metre a second on this figure, the arms still; nothing slower, it reads as slow motion); `followRoute`, `crowdFlow`; lie down / get up / mount / dismount and real times by age in `src/engine/motion/Transitions.tsx`. Check the PICTURE: probe `--every 1`, then `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`. Guide: `docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md`; real numbers: `13_LOCOMOTION_RESEARCH.md`.
- Real walk length (2026-12-18, opt-in): steady walk = `walking walkSpeed={g.speed} life={{stepsPerSec: g.sps, stride: {k: 1, duty: g.duty, liftH: g.liftH}, robeStride: true}}` with `g = rigGait('normal', {match: 'look'})` (150-unit step, 110 steps/min; the old 110 u/s walk is a 0.27 × leg shuffle). Start / stop / turn = `wf = walkAt(planWalk(...), t)` → `life={{robeStride: true, feet: {l: wf.l, r: wf.r, armL: wf.armL, armR: wf.armR, hipBob: wf.hipBob}}}`, x = wf.x × scale, `walking={false}`. Comp `WalkStrideTest` (before/after + measured slide).
- QA comps `MotionUpgradeTest`, `SecondaryPhysicsTest`, `WalkStrideTest`.

## Bodies in unusual positions and back views: checked by tool (2026-12-24)
Five fresh reviewers of the Nicholas video agreed most on these faults: a kneeling body that is a box on a bell, a bow that
tips like a board, the same man unrecognisable from behind, a catching hand that closes on nothing. The fixes were known
but written only in CLAUDE.md. They now live in references/03 "FOLDED BODIES AND BACK VIEWS (2026-12-24)", and
`node tools/qa_rig.mjs out/qa/<Comp>_probe.json` warns on each (WARN rows; they change no result that passed before):

| Row | It fires when | Measured on our videos |
|---|---|---|
| BOARD-TILT | a body leans 14 to 75 degrees as ONE straight piece for 0.4 s or more, with its legs in the picture down to the knees. A tipped body FALLING PAST (its feet go down the picture faster than 2.5 shoulder widths a second) is not counted: the check says it in a note, look at it | no row on a finished video since 2026-12-24 (later). Its one catch, the furnace 2.5 to 3.0 s, was a bound man dropped behind the flames, where nobody sees him. Two test pages give it |
| KNEEL-BOX | a kneeling figure is drawn as a body with its lower part hidden and is wider than it is tall | the Forgive king rebuild and the hero-moment test (ratio 0.48 to 0.51; a standing figure is 0.94 to 1.00) |
| EMPTY-GRIP | a hand is closed (`grip`, `hug`, `pinch`) with no `hold` for 0.5 s or more. TWO closed hands low at both sides that mirror each other (two fists; two hands on the arm rests of a throne) are not counted: the check says them in a note, look once. A fist that is meant takes the shape `fist`, which is never counted | four cases in the four newest videos, all things the scene draws beside the hand (the fifth, the furnace king at 26.0 s, was two hands closed on his throne's arm rests) |
| BACK-VIEW | a bearded figure is seen from behind without `beardRear`; a back-view hand that REACHES or holds is drawn as a front-view hand (it needs `mirror`); a back-view hand that HANGS is mirrored (it keeps the front-view drawing, thumb toward the body). A hand between the two is said in a note: look at the thumb | needs a probe made on or after 2026-12-24. The furnace: the soldiers' pushing hands, 2.3 to 3.0 s (true). Nicholas v5: no row on the hanging hands that are right as drawn; one true row at 37.5 s, a mirrored hand that hangs for half a second, thumb outward, before it reaches |
| THUMB-OUT | a hand that HANGS, with nothing in it, has its thumb pointing away from the body for 0.15 s or more, front view or back view. It is measured from the drawn thumb, so it needs the true hands, and it also reads probes made before 2026-12-24. The usual causes: `palmUp` or `open` kept on while the arm still hangs; `mirror` put on before the hand has left the side | Nicholas v5: exactly two rows, 31.0 s and 37.5 s, both seen by eye. Goliath, Cana, Daniel and Moment: none |
| POINT-FINGER | a pointing hand shows folded fingers on BOTH sides of the raised finger, so it can be taken for the middle finger | no row on any saved probe; proved on planted cases only |

Under the counts come up to six LOOK lines about CUTS (2026-12-24): the same person in another robe, head covering or beard than before, or
with empty hands after a cut when he held something. They are questions, never faults: was the change seen or said? (A back view drawn without its beard gives
a false question.)

LIMITS: a long robe that kneels through `CharacterRig` records no kneel and is not caught; a thing drawn by the scene next
to a closed hand is reported until it is passed as `hold`; the rows read the rig's numbers, not the pixels.

## Who owns which rule (2026-12-24)
Seventeen rules about people are written out in more than one skill. ONE text owns each; the other copies are short
reminders. When two copies differ, the owner below wins; when you change a rule, change it THERE.

| Rule | Owner |
|---|---|
| Blinks: shape, rate, triggers | face-acting/references/EYES_AND_SPEECH.md "Blinks" |
| Eyes, then head, then body | body-language/SKILL.md "Turning to look" |
| Joints start late one after another | biomechanical-acting/SKILL.md section 2 (the owner's numbers) |
| Elbow and shoulder limits | animation-physics/references/07, sections 0 to 1a |
| Contact, wrap, layers of a held thing | animation-physics/references/04, Parts A and C |
| Use a hand plan | animation-physics/references/09, section 7 |
| Hand switches and hand size | real-hands/SKILL.md section 2 |
| The full-size finger check | real-hands/SKILL.md section 5 |
| The reverence guard for faces | face-acting/references/FACE_ANATOMY_FACS.md section 4 |
| Walk numbers and walk code | animation-physics/references/03, "REAL NUMBERS AND THE PLANNED WALK" |
| Listeners are never statues | body-language/SKILL.md rule 4 (the body); face-acting STORY_BEATS section 2 (the face) |
| Hanging and trailing things | motion-lab/SKILL.md section 2 |
| How to use `qa_motion.py` | motion-lab/SKILL.md section 4 |
| Speed of a face change | face-acting/references/TIMING.md |
| Weight on one leg, how people stand | body-language/SKILL.md "Weight on one leg" and "How people really stand" |
| The talking mouth | face-acting/references/EYES_AND_SPEECH.md "Mouth while talking" |
| Palm or back of the hand | animation-physics/references/07, section 1b |

## HONEST LIMITS
- A hand cannot get above the head or onto the crown. (references/07 section 0)
- The arm solver does not choose the hand's target for you.
- A true profile comes with `turned="right"` or `"left"` on `<LampRig>` (stage 7, new videos). The older 3/4 mode (`turn`) has no profile.
- Bowing past about 55 degrees in the library makes the far shoulder float: a deep bow is its own side-view drawing.
- The library's sitting and kneeling times are quicker than real people. (references/08)
- `tools/qa_pose.ts` checks only named poses; the rig audit reads the solved rig.
- References 01 to 06 carry no date of their own (2026-12-08). Where they differ from a dated section, the dated one wins.

## True motion (stage 3, 2026-12-25): the time comes from the height and the weight, never from a typed number
Looked at 13 finished videos: 109 things that move, 65 with a fault (12 of those unsure). The habits behind them: a fall time typed by hand
(`land = 0.16`), one ease curve standing in for every force, people who go up and down like a lift, a walk speed in the
wrong unit, gravity softened by hand. For every NEW video use `src/engine/physics/TrueMotion.ts`:

| The thing | Use | What it gives |
|---|---|---|
| Falls, is dropped, lands | `dropAt(t, {from, floorY, rest, mat, spin, restAngles})` | the fall time from the height (1 m = about 14 frames), a bounce as the material does (`metal`, `clay`, `stone`, `wood`, `sack`, `cloth`, `body`: craft numbers), a rock onto a face it can lie on, then still |
| Is thrown from A to B | `tossAt(t, {from, to, apex})` | a true arc; READ its `T`, never type the flight time |
| Heavy: pushed, rolled, dragged | `heavyAt(t, {...})` | it strains first, starts slowly, moves in heaves (the speed swells and sinks about once a second; drive the pushers' lean with `effort`) and stops slowly. A tonne of stone takes seconds: plan the shot for that, or cut into the move. Draw the people who push |
| A person sits, kneels, gets up | `bodyMoveAt(t, {travel, kind, age, pace})` | the lean before the rise, the braking on the way down, slower with age. `startled: true` = he springs up: a flinch, then fast, about 10 frames, never 4 |
| The rig's own kneel | 12 frames for everyone. PER SHOT: `kneelFrames={kneelFramesFor(age)}` on the LampRig | 24 frames for an adult, 31 at sixty, 40 at eighty, 18 for a child, in two moves, no bounce. NOT clearly better: for about eight frames the robe already kneels while the head is still up (a stretched figure). Look at those frames, or cut in when the person is down. Someone who kneels from frame 0 needs an `actionAt` far enough before 0 (`-2`) |
| A poured or spilled stream | `jetAt({from, speed, angle, toY})` | the head of the stream travels, the stream curves, the tail falls away when the pour stops |

Rules that go with it:
- A thing in the air turns about its own MIDDLE, and it lies where it lands. A bag of coins that lands on its side does
  not stand up. Nothing snaps to a tidy angle on the landing frame.
- Give every falling or pushed thing a `<PhysMark id kind at rot floorY half />` (src/engine/physics/PhysMark.tsx).
  Without a mark the check cannot see it.
- `walkSpeed` is in rig units a second (400 = 1 m): give it the speed the body really travels (a body that covers 285
  units a second gets 285), never 0.8 or 1.2 as if it were metres. Better: plan the walk with `planRoute` (kit F).
- `engine/PhysicsEngine.ts` assumes 300 units a metre; the channel uses 400. Pass your scale or use TrueMotion.
- Changed TrueMotion.ts? `npx tsx src/engine/physics/qa_truemotion.ts` must print ALL PASS.
- Check every draft (checklist step E2X): the every-frame probe, then `python tools/qa_truemotion.py out/qa/life/<Comp>_probe.json --name <video> --json out/qa/motion/<video>_motion.json`.
  FAIL = a jump, a turn of over 90 degrees in one frame, a heavy thing at speed on its first frame, a person who travels
  without walking, a fall at the wrong gravity. WARN = look (a camera move causes many). It cannot see legs that do
  not bend, flames, water or cloth: those are for your eyes.

What TIMING does NOT give (drawing work, still open): the slower kneel has only a small lean and no hand to the
ground, and the robe changes its drawing on the first frame; the body rises as one piece with no push from the hands;
(big flames that rise and a stream with a splash exist since stage 6: RisingFire, pourAt + SplashArt.) Say these in the delivery when a shot shows
them, and stage the shot so they are not the subject.
