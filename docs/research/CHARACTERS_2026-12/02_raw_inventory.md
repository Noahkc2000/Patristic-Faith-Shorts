# 02 RAW INVENTORY: what makes people look alive, what exists, what is used (2026-12-25)

Read-only inventory for the stage 2 lead. Nothing was edited, rendered or committed. Numbers are read from the code, from the
saved probe files or from the finished mp4 files. "Not verified" marks what was not checked. 30 fps. 400 rig units = 1 m.
Short names: `Person` = `src/characters/Person.tsx`; `CharacterRig`, `Lampstand`, `CinematicLife`, `FacialActingController`,
`FacePerformance`, `MotionLibrary`, `RefMotion` = files in `src/engine/`. "t" is seconds. "seed" is the `seed` prop.

**The result in six lines**
1. The conversation, face-beat, gesture, stance, cloth, rest and crowd kits are used by **no finished video**. `FaceLife` and `mannerisms` are used by Goliath only.
2. The newest videos do not only skip the kits: they switch the free floor OFF (Baptism: blinks, darts and most weight shifts; Nicholas and Furnace: darts and weight).
3. Between two `acting` cues the face numbers do not change at all. Baptism frames 756 to 879 (4.1 s): John's eyes, brows and lids do not move (looked at, all 124 frames).
4. The probe does not record blinks, micro-darts, who speaks, or `holy`. Blink rate cannot be measured from a probe today.
5. Everyone breathes at the same tempo (3.5 s). Two seeds whose difference is a multiple of 3.5 (7, 14, 21, 28) breathe in exact unison. Baptism's John (33) and Jesus (61) do.
6. Two wires are cut: `wind` on the hem is overwritten, and `LampRig` drops five of the mannerism outputs.

---

## 1. THE FLOOR: what a plain `<LampRig look x y scale t seed />` does by itself

Layers: `LampRig` (`Lampstand.tsx` L240) → `CharacterRig.tsx` → `ActingPerson` (`FacialActingController.tsx`) → `Person`.
All are pure functions of `t` and `seed`. Default seed is 0.

### 1a. The moving things

| What moves | Size | Timing | What the seed changes | Where |
|---|---|---|---|---|
| Breath, chest | scale 1 ± 1.5 % (0.008 × breathDepth 1.875) | sine, 3.5 s (3.6 s without CharacterRig) | PHASE only: sin((t+seed)·2π/3.5) | Person L879, L3329; CharacterRig L241-250 |
| Breath, body rise | ±2.5 units; the head another ±2 | same sine | phase only | Person L897 |
| Second breath (acting layer) | ±0.5 unit | neutral 0.28 per s (3.57 s) | not verified | FacialActingController L220-276 |
| Body sway | ±0.7° | sin(0.35t + 1.7·seed), 18 s | phase only | Person L896 |
| Head tilt | ±1.6° | sin(0.27t + 2.3·seed), 23.3 s | phase only | Person L901 |
| Hem | ±1.0° | sin(0.6t + seed), 10.5 s | phase only | Person L902 |
| Beard | ±1.4° | sin(1.1t + seed), 5.7 s | phase only | Person L935 |
| Hanging hands (`arms: 'real'`, on in the Lampstand style) | about ±2 units (drift 2.6·sin + 1.2·sin(2.3×); x 0.6, y 0.5); one hand rests 5-10 higher and 3.5-7 further in | left 0.11-0.16 Hz, right 0.16-0.21 Hz | PHASE, TEMPO, and which hand is higher | Person L742-761 |
| Hanging hands, older idle | ±2 units | 3.0 s and 4.83 s | phase only | Person L735-738 |
| Blink | full closure, 2 frames shut + 3 open; slow emotions 4 + 4; shock two 3-frame blinks at +1 and +5 f | first at 0-2.2 s, then even gaps of 2.5-5 s (mean 3.75 s, about 16 a minute) | WHEN and the gaps | CinematicLife `blinkAt` L71-93 |
| Eye dart | ±0.22 across, ±0.12 up/down (about ±6.6° and ±3.6° at 30° a unit) | a new spot every 0.6-1.5 s, reached in 2-3 frames | when, where, gaps | CinematicLife `dartAt` L97-112 |
| Weight shift | ±5 units sideways, ±0.7° | flips every 4-6 s (first at 0-3 s), spring 40/9 | when and gaps, not size | CinematicLife `weightAt` L124-134 |
| Follow-through, hem and beard | hem clamp ±6°, gain 1.6; beard ±8°, gain 2.2; spring 120/14 | only when the body moves | no | CharacterRig L229-240; `lagOf` L139 |
| Pose snap | −10 % dip in the first 20 %, 6 % overshoot | only on a pose or gesture change | no | Person `snapCurve` L491 |

So: **size never differs between two people. Tempo differs only for blinks, darts, weight and the hanging hands. Breath, sway,
head tilt, hem and beard differ in phase only.** Timers use the strings `blink${seed}`, `dart${seed}`, `w${seed}`: the same seed
gives the same frames. `LampRig` sets `poseBlend: 'inertial'`; `CharacterRig` turns on `shadow, rim, breathe, blinks, darts,
weight, follow, snap` by default (L139-143).

`Person` has its own older blink (period 3.1 + (seed % 5)·0.37 s, 0.13 s half-sine, every third double; L936-940) and saccade
(every 1.6 s; L942-944). They run only when CharacterRig sends no blink / dart, so **`blinks={false}` WITHOUT `life={{blink: 0}}` should
fall back to Person's own blink** (from the code, not verified in a picture).

### 1b. `holy`
Weight ×0.6. Pose snap ×0.5. Expressions go through HOLY_OVERRIDES (FacialActingController L133-147) and `guardHoly`
(FacePerformance L352); no auto poses except the stop hand. **Blink rate, darts and breath are the same as for everyone.**

### 1c. `acting` and `performance` between cues
- `acting={[[t, 'name', k]]}`: the change is a spring of about 0.25 s after 4 frames of wind-up (shock 3) that **dips the whole
  body**, with a half blink (0.55). Baptism's scene code avoids the cue at its opening for that reason (comment in `BaptismOpen.tsx`).
- **Between cues the face numbers are constant.** Exceptions: grief (mouth tremble), fear (tremble, shiver), joy (bounce), tears, sweat.
- `performance` (55 presets, FacePerformance L75): the same, except presets with an `idle` part: think (new spot every 1.7 s),
  nods (2.6-4.4 s), flashes (5.5-8 s), chin tremble, darts, noBlink. Not used by any finished video.
- `autoPose` (default true) sets arms from the feeling: shock/fear → recoil, grief → grief, confusion → chin, righteous anger → point.

### 1d. Measured stillness (from the saved probes)
Share of neighbouring probe samples (3 frames apart, same `rid`) in which mouth `m`, `lid`, head `turn` and `pitch` are ALL
unchanged. Changes below .004 in turn or pitch count as unchanged. Blinks, darts, sway, hands and drawn-by-hand bodies are not in it.

| Video | Person-samples | Unchanged |
|---|---|---|
| Goliath V4 | 1902 | 84 % |
| Baptism | 1281 | 83 % |
| Cana | 420 | 80 % |
| Daniel | 296 | 71 % |
| Moment | 608 | 64 % |
| Furnace | 652 | 54 % |
| Nicholas | 569 | 52 % |

Read with care: a constant slow `sin` on `pitch` counts as "changed" (Nicholas has some), and Goliath's gaze engine moves only
`lx/ly`. The scene's eye aim is unchanged in 89 % of Baptism samples and 96 % of Goliath samples (the only two probes that hold it).
Not split by person or by shot size.

### 1e. Looked at in the finished mp4 (eye area, every frame, six stretches)

| Video, person, frames | Seen |
|---|---|
| Nicholas v5, seed 11, 1278-1371 | one full blink at 1308-1310, a half blink at 1312-1315, a lid change at 1366-1369. So `life={{blink: 0}}` does not stop blinks there |
| Baptism v1, John seed 33, 756-879 | **nothing changes in 124 frames** |
| Baptism v1, Jesus seed 61, 210-369 | one half blink at about 269-275 (the acting change at the cue), no full blink in 160 frames |
| Furnace v4, seed 53, 1305-1428 | full blink at 1346-1348; half closures at 1336-1339 and 1376-1379 (cue changes) |
| Nicholas v5, father seed 33, 747-866 | lids lower and lift slowly; eyes shut during the hand-at-face stretch |
| Cana v5, seed 51, 765-855 | a dark-area dip at 806-807 (likely a blink; the picture was not opened) |

---

## 2. THE KITS

Paths are under `src/engine/`. "Test" = the composition in `src/Root.tsx`.

### 2a. `motion/`

**Mannerisms.ts** (280). `MANNERISMS` (15 names), `mannerismPlan(o: MannerismOpts)`, `mannerismAt(t, plan)`, `groupMannerisms(n, o)`, `auditMannerisms(plans)`, `minJerk`.
- Small unplanned hand actions (chin, beard, mantle, holding a wrist) on a seeded timetable.
- Frequency: a minute: listening 4, waiting 5, speaking 1.5, walking 1, praying 2. First at 0.6-4.2 s; gaps 1.4-22 s; in/out 0.4-0.75 s; holds 0.6-6 s; other hand 0.1 s late.
- An action that cannot finish before `to` is dropped, **so a 2-4 s shot often gets none.**
- Holy: five calm ones only, ×1.25 slower, ×0.85 size, rate ×0.6. Test MannerismTest. In `LampRig`: `mann={lampMannerisms(seed, from, to, o)}`.
- **`LampRig` passes on only hands, handShape, palmOut, pitch, tilt (Lampstand L302-305, L318). It drops `armsBehind`, `lookX`, `lookY`, `lean`, `dx`.** Hands-behind-back is then drawn in front, shiftWeight is only a −1.5° head tilt, lookDownUp loses its eye drop. Goliath's `Rig3` does the same.

**RestAttitudes.ts** (114). `restAt(t, o)`, `restPose(a, d, seed, o)`, `restHands(o)`, `twinGap(h)`.
- Resting arms that are not twins: hang, gather (cloth in one hand), sling. Changes every 12-20 s over 0.9 s. Holy: hang only.
- Comes with `people="2027"`. Plays only when the scene gave the arms NOTHING (no hands, hold, elbows, trueHand or poses; pose idle; not walking; not back view).

**Spine.ts** (117). `contrapposto(k, side, o)`, `sideBend`, `chestTurn`, `bowHinge`, `spineAdd`, `spineMix`, `stanceAt(keys, t, {dur .7, fps, holy, elder})`, `idleStance(t, seed, {every, k .7, first})`.
- Weight on one leg: shift 31k units, hips 7°k, shoulders −5°k, drop 6k. `idleStance` changes leg every 6 s (holy 9).
- Caps: holy 0.55, elder 0.4, others 1.4. Test SpineBendTest. In `LampRig`: `stance`, `spine`.
- Status: the HELD stance is approved for a robed main person who stands still (LAMPSTAND_PER_SHOT). The swaying `idle`, bare legs and `spine=` by hand are OFF (LAMPSTAND_PENDING, "T06").

**Gesture.ts** (244). `GESTURES`, `gesturePlan(cues, o)`, `gestureAt(plan, t)`, `cuesFromWords(words, marks)`, `auditGestures(cues)`, `REST`.
- Talking hands tied to words: beat, point, offer, present, stop, count, sweep, heart, raise, shrug, cut.
- Timing: preparation .32 s, stroke .16 s, hold .25-.7 s, back .5 s, top .06 s after the word; cues under 1.2 s apart chain.
- Size: `space` closed ×.72 / open ×1.18, `asym` .78, `partial` 2.8 s, `roll`, `fluid`. Holy: ×1.3 slower, ×.8 size, no "cut". Test MotionUpgradeTest.

**BodyTiming.ts** (66). `lookTurn(t, at, amount, {from, dur, holy})`, `reachDuration(dist, o)`, `reachAt(t, at, a, b, o)`, `SIT_STAND`.
- One look as eyes (.12 s), head (.45-.8 s), chest (52 %, +.12 s), hips (42 %, +.15 s). Holy ×1.25 slower. Test not verified.

**SecondOrder.ts** (182). `SO_PRESETS`, `follow(input, t, o)`, `follow2`, `followKeys(keys, t, p)`, `followKeys2`, `fromHalflife(h)`, `describe`. Springs that lag and overshoot. Set by f, zeta, r. No holy rule. Test MotionUpgradeTest.

**Inertialize.ts** (152). `inertialize(segments, t, o)`, `poseTrack(keys, t, o)`, `poseTrackLanding`, `smoothSteps`, `maxAccelSpike`. Smooth change from one pose to another in mid-move. Set by `blend`, `halflife`, `mode`. No holy rule.

**PoseGraph.ts** (200). `poseAt(keys, t, o)`, `channelAt(ks, c, t, o)`, `SPACING`, `spacingEase(sp)`, `BODY_CASCADE`, `timingChart`. Pose keys with body parts arriving one after another in frames: hips and lean 0, torso and turn 2, head 3, elbows 4, hands 5. Test MotionUpgradeTest.

**Turn.ts** (84). `turnAt(keys, t, {from, holy})`, `turnDuration(deg, pace, holy)`. A turn led by eyes and head, neck limit 70°, body share .47, blink on turns over 33°. Needs `yaw`, which is OFF ("T05"). Test TurnaroundTest.

**Balance.ts** (209). `rigCOM(p)`, `supportOf`, `balanceFix`, `counterLean(load, …)`, `reachLean(target, side, o)`, `weightShift(keys, t, o)`, `preStepShifts(lifts, o)`, `postureSway(t, seed, {amp})`, `STANCE_WIDTH`. Keeps the weight over the feet. `holy` option on three of them. Test not verified.

**Interaction.ts** (85). `worldToRig`, `rigToWorld`, `reachCheck`, `planHandover(giver, receiver, t0, o)`, `handoverAt`, `touchTarget`, `followerPath`, `DISTANCE` (.35 / .8 / 2 / 4 m). Hand-to-hand giving and touching. `holy` option on `planHandover`.

**Crowd.ts** (160). `traitsFor(i, seed, {calm})`, `idleEvents(tr, t0, t1)`, `crowdAt(i, t, o)`, `stagedCrowd(n, o)`, `hash01`.
- **The only kit that gives each person their own habits**: breath .2-.33 Hz, sway .2-.45 Hz at 1.5-4 units, lean ±2°, head tilt ±4°, attention .5-.9, reaction delay .15-.3 s, one fidget every 3-8 s.
- Options `calm, pos, speakerLook, reactions, holy`. Same function name as `crowdAt` in `world/Crowd.ts`; different thing.

**Gait.ts** (356). `GAIT_STYLES`, `rigGait(style, o)`, `personWalk`, `auditWalk`, `planWalk({t0, x0, x1, style, accel, decel, legU, maxStep, match, speed})` L279, `walkAt(plan, t)` L326, `legToFoot`, `strideAtDistance`.
- m/s and steps a minute: stroll .95/98, normal 1.3/110, brisk 1.75/122, elder .85/104, weary .8/92, grief .7/86, procession .75/84 (no arm swing), sneak .6/70, burdened .8/96, limp .8/100, jog 2.8/160, run 4.2/172. Test WalkStrideTest (not verified that it uses this file).

**Locomotion.ts** (621). `MOOD_GAITS`, `gaitOf`, `planRoute({t0, x0, legs, ground, facing0, legU 236, seed, firstFoot})` L214, `routeAt(route, t)` L412, `locoRig(f, o)` L470, `followRoute`, `crowdFlow` L585, `auditRoute`, `measureRouteSkate`, `stairs`, `slope`, `roughGround`, `placeLine2`.
- Planted-foot walking with starts (.37 s weight shift), stops, turns (1.7 s), backward steps, stairs and loads.
- Moods: joyful 1.55/120, proud 1.35/104, angry 1.65/124, fearful 1.0/128, sad .78/90, humble .9/96, hurried 1.9/132, child4 1.75/150, child8 1.6/133, aged .95/105, withCane .7/90.
- Set by leg: `style, speedK, maxStep 150, pause, load, turnVia, turnTime, holy`. Holy: lean ≤3, head down ≤.1, bob ≤.8. Tests LocomotionTest, DepthWalkTest, ProcessionWalkTest. `WalkPlace3.ts` places a route in a 3D set.

**CarryParty.ts** (121). `carryParty(o)`, `bierSpots`, `shoulderAt`, `handOnPole`, `poleGrip`, `leadSide`. Several bearers, one load. Test BierProcessionTest.

### 2b. `face/`

**FaceLife.ts** (111). `makeFaceLife(plan)` → `{at, rigFlags, tracks}`. One plan joins feelings, blinks, breath, gaze, head moves and mouth for one person.
- `rigFlags` switches off the rig's own blinks, darts and breath for each part the plan drives (L109). Pass it as `fl`.
- Holy: blinks ×.8, breath ×.8, mouth ×.85. Tests FaceUpgradeTest, FaceMasteryTest, FaceConversationTest.

**BlinkModel.ts** (243). `BLINK_PROFILE`, `blinkEvents(plan)`, `blinkShape`, `makeBlinkTrack(plan)`, `blinkModeFor(name)`, `modesFromCues`, `gazeBlinkProbability`.
- Blinks a minute: rest 17, speaking 26, listening 18, reading 4.5, focus 7, anxious 36, awe 3, terror 0, grief 12, tired 22, prayer 8, contempt 12, peace 10. Longest gap 6 s. Half blinks 5-20 %.
- Shape in frames (close / hold / open): normal 2-3 / 0-1 / 4-6, slow 4 / 2-3 / 8, long 3 / 6-7 / 7.

**Breath.ts** (119). `BREATH_PROFILE`, `makeBreathTrack(plan)`. Breaths a minute, ±12 %: calm 14, peace 10, talk 14, effort 24, fear 34, grief 11, tired 12, awe 8, anger 22. **This is the built answer to "all breathe at one tempo".**

**GazeEngine.ts** (300). `makeGazeTrack(plan)`, `saccadeDuration(deg)` = 2.2·deg + 21 ms, `headShareFor`, `aimCancelling`.
- Seconds a look lasts: attend .55, listen .6, think 1.6, recall 1.4, scan .38, lowered 2.2, down .26; also stare, speak. Options `headShare, amp, looks`. Holy ×1.4 slower, ×.65 size.
- Look unit 1 = 30°. `turn` 1 = 40°. `pitch` 1 = 25°.

**HeadMoves.ts** (69). `headMovesAt(cues, t, {holy})`: nods, shakes, tilts at given times.
**EmotionSpace.ts** (307). `BIBLE_EMOTIONS` (26), `makeEmotionTrack(keys, {holy, fps, lead})`, `emotionState`, `nearestByVAD`, `blendVec`: mixed feelings that slide into each other.

**FaceBeats.ts** (301). `FACE_BEATS`, `beat(name, land, {k, holy, target, side})`, `withBeats(plan, beats, {target})`, `beatTable()`. Ready-made changes of feeling. Seconds before / after the landing, and if a holy figure may use it:
doubtToBelief 1.7/2.2 no · griefHeldBack .9/2.4 yes · fearOfGod .5/1.8 no · recognition 1.0/1.6 yes · shame .35/2.0 no · relief .7/1.6 yes · dawningRealization 1.2/1.0 no · convicted .7/1.8 no · compassionMoved .6/1.4 yes · resolveHardens .8/1.5 yes · temptationResisted 1.3/1.2 no · aweAtMiracle .35/2.2 no · suspicion .6/1.4 no · betrayalFelt .4/1.8 yes.

**Conversation.ts** (172). `conversation(parties, turns, {until, fps, narration, mouth})`, `speakerAt(C, t)`. One call gives every party a full face plan: who looks at whom, nods, blinks in the speaker's pauses, echoes of feeling. **`narration: {words, stress}` makes the people on screen react to the NARRATOR, which is this channel's normal case.** Test FaceConversationTest.
**Backchannel.ts** (100). `backchannelCues(words, o)`, `pausesForBlinks(words)`, `rippleCues(cues, count, seed)`. Listener nods from real word times: chance agree .55, doubt .15, awe .2, grief .35, holy .3; at least 1.8 s apart; forced after 4 s.
**AUFace.ts** (360). `AU_RECIPES` (37), `makeAUTrack(cues, plan)`, `stressEvents(words, o)`, `auToFace`, `guardHolyAU`. A muscle-level face. Left/right difference .06 (holy ×.3). Brow flashes and nods on stressed words: gap ≥1.7 s, size .45, nod .07. Steady between them. Test FaceMasteryTest.
**Coarticulation.ts** (186). `makeMouthTrack(cues, o)`: smooth mouth between sounds.

### 2c. `acting/`, `secondary/`

**HeroMoment.ts** (131). `HeroPlan`, `HERO_SHAPE` (set-up .30-.40, action .10-.32, settle .08-.15, held .22-.40), `HERO_FRAMES` [75, 150], `heroBeats`, `checkHero`, `heroSound`, `heroCamera`. Eyes lead the head 2-4 f, holy 4-6. Test HeroMomentTest.
**StoryPoses.ts** (379). `STORY_POSES` (about 35), `poseById(id)`, `poseIds()`, `storyAt(pose, t, {holy, hold, from})`, `poseDur`, `poseHit`, `auditPoses`. Whole-body story actions with wind-up, overshoot and a held pose that drifts 2 %. Holy: gentler, another pose or none; overshoot ≤.03, lean ≤6°. Test StoryPoseSheet; check `tools/qa_poses.ts`.
**StoryStage.tsx** (166). `<StoryScene pose t x groundY k look holy? partnerLook? …>`: draws one, through BodyActor.
**secondary/Garments.ts** (399). `skirtSim(d, t, {short})`, `strandSim`, `GARMENT_FABRICS` (linen, wool, heavyWool, sackcloth, veil), `SK`. Simulated hem and strands through `LampRig cloth`. Hem moves at most 34 % of the drop (short 42 %); holy ×.7, damping ×1.25. OFF ("T12"). Test ClothTest.
**secondary/HairBeard.ts** (111) `hairClumps`; **FootLock.ts** (139) `footLock`, `measureSkate`; **CrowdJostle.ts** (80) `crowdJostle`; **WindField.ts** (116) `makeWind`, `WIND_PRESETS`, `gustOnly`. The first three appear only in SecondaryPhysicsTest. Wind: gust factor 1.55, gust 3.5 s.
Other files there (AnimalSecondary, ClothStrip, ContactSolver, ImpactKit, JiggleBone, PropCoupling, SimCore) were not opened.

### 2d. Others

**CinematicLife.ts** (189): the floor of section 1. **FacePerformance.tsx** (608): `performanceAt` L385, 55 presets, 5 tempos (3/5/8/16/26 f), channel offsets L287. Tests FaceActingSheet, FaceActingDemo (names suggest it; not opened).
**MotionLibrary.ts** (989): `bodyAt(t, plan, ctx)` L847, drawn by `<BodyActor>`. Actions (`ActionName` L319): walk, run, kneel, sit, bow, prostrate, turn, stumble, weep, point, teach, bless, embrace, give, wash feet, carry, row, dig and others. `HOLY_SAFE` L840, `rippleAt`, `crowdVariation`, `clothLag`. Tests MotionLibrarySheet, MotionLibraryTest.
**RefMotion.ts** (94): `refAt`, `refTiming`, `toStick`: plays timing taken from a phone film.

**world/Crowd.ts** (726) and **world/Crowd3D.tsx** (313): `planCrowd(spec)` L271, `crowdAt(plan, t, cam)` L587, `checkCrowd` L655, `gazeFor`, `describeCrowd` L714; drawn by `crowdChars3(plan, t, cam)`. Test CrowdTest.
- `rigOf` casts with **`castRig`, not `castRig2027`**. Each person: `<LampstandStyle figurePx><LampRig … seed={p.seed % 997} autoPose={false} turn pitch lookX lookY>`. Under 84 px the simpler `FarPerson` is drawn.
- Life each one gets: the floor; mannerisms (all but walkers, prayers, workers); talkers change the listener they look at every 1.6-2.6 s; listeners look at the speaker; waiters change target every 3.4-6 s; talkers get explain / hand-on-heart .25 s before their words.
- **Not given: `fl`, `face`, `stance`, `cloth` or any `acting`, so every crowd face is neutral and constant.** Stagger is by seed only; `checkCrowd` FAILS two people with one seed.

**characters/Casting.ts** (511): `castRig(p: CastPerson)` L416 → `{look, build, age, heightK, headW}`; `castRig2027(p)` L431, same type, plus seeded hairline and beard outline, age lines from 58, build spread ×1.8, men's height ×1.5; children unchanged.

---

## 3. USED OR NOT

**How counted.** A Python regex over each video's own folder, with comments and imports removed and Thumb / Test / LookSheet files left out.
A number is how often the text appears, so a shared helper counts once however many people use it. "–" = 0. Goliath V4 = the
six files in `src/goliath/v3`. False hits were checked by hand and are not in the table.

### 3a. Drawing calls and what scenes give their people

| Switch | GolV4 | Gol1 | Furn | Nich | Cana | Bapt | Dan | Forg | Forg v11 | Jos | Mom | Xmas | Santa | Wise | Unf | Hell | Pray | Canon | Mang | War |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `<LampRig` | – | – | 39 | 33 | 14 | 27 | 20 | – | 3 | – | – | – | – | – | – | – | – | – | – | – |
| `<CharacterRig` | 2 | 9 | – | – | – | – | – | 3 | – | 10 | 7 | 14 | 14 | 11 | 3 | 5 | – | – | – | – |
| `<ActingPerson` | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | 33 |
| `<Person` | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | 6 | 9 | 2 | 1 |
| `<BodyActor` | – | – | – | 5 | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – |
| `acting` | 10 | 16 | 31 | 29 | 14 | 40 | 15 | 16 | 8 | 30 | 21 | 13 | 13 | 8 | 51 | 17 | – | – | – | 33 |
| `hands` | 30 | 20 | 32 | 38 | 9 | 33 | 9 | 11 | 2 | 16 | 4 | 8 | 5 | 7 | 21 | 2 | 2 | 7 | 3 | 34 |
| `turn` | 36 | 2 | 26 | 29 | 14 | 42 | 7 | 13 | 5 | 29 | 21 | 14 | 12 | 8 | 38 | 15 | 6 | 9 | 1 | 5 |
| `aim` | 10 | 16 | – | 28 | – | 35 | – | 16 | – | 25 | 20 | 13 | 13 | 8 | 42 | 13 | – | – | – | 27 |
| `lookX/lookY` | – | – | 48 | – | 24 | – | 17 | – | 4 | 2 | – | 1 | – | 1 | – | – | 32 | 17 | 12 | 4 |
| `poses` | 10 | 16 | – | 1 | – | – | – | 2 | 2 | 1 | 4 | 3 | 2 | – | 1 | 2 | 4 | – | – | 1 |
| mouth (`viseme`) | – | – | 13 | – | 7 | – | 3 | 1 | – | 2 | 1 | – | – | – | 1 | 1 | 3 | – | – | 1 |
| `planRoute/routeAt` | – | – | – | 4 | – | 13 | 4 | – | 3 | – | – | – | – | – | – | – | – | – | – | – |
| `locoRig` | – | – | – | 2 | – | 3 | 1 | – | 1 | – | – | – | – | – | – | – | – | – | – | – |
| clock walk `walking` | 7 | 5 | 3 | 2 | – | – | – | 5 | – | 9 | – | – | 1 | 3 | 13 | – | – | – | – | – |
| MotionLibrary | 12 | – | – | 3 | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – | – |

Goliath draws people through its own wrapper `Rig3`, so its two `<CharacterRig` stand for the whole cast. Its mouths come from the
FaceLife plans (`src/data/goliath_mouth.json`), so its mouth row is empty.

### 3b. The liveliness kits

| Kit or switch | GolV4 | Gol1 | Furn | Nich | Cana | Bapt | Dan | Forg v11 | all other finished videos |
|---|---|---|---|---|---|---|---|---|---|
| `makeFaceLife` | 6 | 3 | – | – | – | – | – | – | – |
| `fl` | 22 | 16 | – | – | – | – | – | – | – |
| `au` plans (AUFace) | 6 | – | – | – | – | – | – | – | – |
| `mann` / `mannerismPlan` | 3 / 1 | – | – | – | – | – | – | – | – |
| motion/`Crowd.ts` `crowdAt` | – | 1 (`GoliathScenes.tsx` L269) | – | – | – | – | – | – | – |
| `makeWind` | 1 | 1 | – | – | – | – | – | – | – |
| `castRig` | – | – | – | – | 5 | 1 | – | – | – |
| `poseById/storyAt` | – | – | – | – | – | – | – | 4 | – |
| `HeroPlan/checkHero` | – | – | – | – | – | – | 2 | 2 | – |
| `people="2027"`, `castRig2027` | – | – | – | – | – | – | – | – | – |
| `conversation()` | – | – | – | – | – | – | – | – | – |
| `withBeats/beat`, `makeEmotionTrack` | – | – | – | – | – | – | – | – | – |
| `backchannelCues`, `rippleCues`, `headMovesAt` | – | – | – | – | – | – | – | – | – |
| blink / breath / gaze track called directly | – | – | – | – | – | – | – | – | – |
| `performance` | – | – | – | – | – | – | – | – | – |
| `gesturePlan/gestureAt`, `talking` | – | – | – | – | – | – | – | – | – |
| `stance`, `idleStance`, `stanceAt`, `rest` | – | – | – | – | – | – | – | – | – |
| `cloth`, `footLock`, `crowdJostle` | – | – | – | – | – | – | – | – | – |
| `planCrowd`, `crowdChars3`, `rippleAt` | – | – | – | – | – | – | – | – | – |
| `lookTurn/reachAt`, `turnAt/yaw` | – | – | – | – | – | – | – | – | – |
| `follow*`, `poseTrack/poseAt/inertialize` | – | – | – | – | – | – | – | – | – |
| `weightShift/postureSway`, `handoverAt`, `TouchScene` | – | – | – | – | – | – | – | – | – |
| `planWalk/walkAt`, `carryParty`, `refAt` | – | – | – | – | – | – | – | – | – |

`mann` in Goliath V4 is really one place: the front row of soldiers, `FRONT_MANN`, `GoliathScenesV3.tsx` L236 and L257.
"Called directly" matters: FaceLife itself uses the blink, breath and gaze tracks inside Goliath. `LampRig` likewise uses `poseBlend: 'inertial'` inside.

### 3c. The floor switched OFF by scene code (literal props in the folder)

| Video | `blinks` false | `darts` false | `weight` false | `blink: 0` pins | `autoPose` false |
|---|---|---|---|---|---|
| Baptism | 8 | 8 | 7 | 18 | in the bundles |
| Nicholas | 0 | 37 | 37 | 37 | 34 |
| Furnace | 10 | 32 | 25 | 19 | 33 |
| Daniel | 1 | 15 | 11 | 1 | 20 |
| Cana | 0 | 11 | 1 | 0 | 15 |
| Goliath V4 | 6 | – | – | 8 | not counted |
| Forgive v11 | – | 1 | 2 | – | not counted |
| Moment | – | – | 1 | – | not counted |
| Forgive, Joseph, Christmas, Santa, Wise men, Unforgivable, Hell | – | – | – | – | not counted |

- **Baptism puts the switches in bundles that are spread 39 times** (`...still` 25, `...plain` 7, `...holy` 7), so the true reach is larger than the row:
  `BaptismOpen.tsx` L153 `{blinks: false, shadow: false, autoPose: false, darts: false}`; `BaptismShotsA.tsx` L27 the same plus `weight: false, life: {blink: 0}`; `BaptismShotsB.tsx` about L45 `holy` (blinks, darts, weight off) and `plain` (blinks, darts off).
- Furnace has the bundle `HOLY` (`FurnaceShotsA.tsx` L53: autoPose, darts, blinks off), spread 8 times.
- Nicholas's `life={{blink: 0}}` does nothing: with `blinks` on, the rig's own blink replaces it. Seen in the picture: they blink.
- Goliath V4 also switches `breathe` off 4 times; there `fl` supplies blinks and breath for its leads.

### 3d. The lists
- **BUILT BUT NEVER USED in a finished video:** conversation, Backchannel, HeadMoves (direct), FaceBeats, EmotionSpace, `performance`, Gesture, `talking`, Spine / stance, RestAttitudes, `people="2027"`, castRig2027, cloth (Garments), HairBeard, FootLock, CrowdJostle, the whole world Crowd kit, TouchScene, BodyTiming, Turn / yaw, SecondOrder, PoseGraph, Inertialize (direct), Balance, Interaction, planWalk, CarryParty, RefMotion, `rippleAt`.
- **USED ONCE OR TWICE:** FaceLife (Goliath V4 and v1), AUFace (Goliath V4), Mannerisms (one row of Goliath V4), motion/Crowd (one line of Goliath v1), wind field (Goliath), StoryPoses (Forgive v11), HeroPlan (Daniel, Forgive v11), castRig (Cana, Baptism), BodyActor (Nicholas). planRoute is in four videos.
- **USED EVERYWHERE:** `acting` cues, fixed `hands`, fixed `turn` and `aim` / `lookX`, and what is left of the floor.
- `people="2027"` was approved on 2026-12-25, after these videos, so its zero is expected.

---

## 4. HOW PEOPLE ARE PLACED IN A TYPICAL SHOT

### Baptism
**1. The opening** (`BaptismOpen.tsx` L133-230). John (seed 33, holy) pours water: body lean, head and lids are written by hand frame by frame; his hands tremble ±2 units at sin(2.3t). Jesus walks in with planRoute + locoRig and one constant face. On the bank stand eight people (seeds 21-28), each with ONE cue that never changes and a fixed turn, pitch and aim from `down()`:
`<LampRig {...WOMAN_OLD} {...p} t={t} seed={23} {...still} acting={[[-1, 'sad', 0.8]]} {...down(-0.3)} />`
In one version the taxman turns his head at 1.05-1.72 s. The bowed man is his own drawing with a breathing back.

**2. B02 Empty hands** (`BaptismShotsA.tsx` about L44). Jesus opens his hands. Behind him the taxman (21) and soldier (22) have one constant cue (`ashamed`; `sad .7`) and a head bend of .55 + .08 × one slow nod.
`<LampRig {...p} look={JESUS} t={t} seed={61} holy {...still} acting={[[-1, 'peaceful']]} turn={-0.12} pitch={0.2} aim={[-0.1, 0.55]} … />`

**3. B03 John bars the way** (L71). Jesus is the LISTENER: two cues, a fixed turn and aim, and one nod bump made by hand. John is seen from behind; his hand follows the words.
`acting={[[-1, 'peaceful'], [T.need, 'gentle', 0.5]]} turn={-0.5} pitch={0.1 + 0.16 * nod} aim={[-0.5, 0.3]}`

### Nicholas
Every rig carries `shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}` and the same `t`.

**1. S4 Next door** (`NicholasShotsA.tsx` about L205). Nicholas (21, holy) `[[-1, 'concern']]`, aim [.8, .1], turn .3, nothing else. The father (41) `[[-1, 'grief']]`, pitch .42 + .03·sin(1.2t). All hands are fixed points.
**2. S12 The first bride** (L555-605). The bride (61) walks (planRoute joyful + locoRig), gentle → smile. The second sister (62) gentle → smile at 19.2 s. The youngest (63) worried → gentle at 19.3 s. The father (41) awe → relief → joy, and his hand reaches her shoulder in .42 s. The bystanders' hands stay at one point the whole shot.
**3. S14 The second bride** (about L608-630). The bride (62) steps on a sine. The youngest (63) gentle → concern at 21.7 s. The father (41) relief → worried at 21.55 s with a .4 s look ease.
(The father has different seeds in different shots, 31, 33, 34, 35 and 41, so his blink and sway pattern changes at cuts.)

### A bystander or listener today
One or two `acting` cues, fixed `hands`, fixed `turn` and `aim`, at most one eased head move. No looking between people, no second glance, no nods from the words, no hand change, no weight change. Whether two listeners change together or .1 s apart is typed by hand.

---

## 5. THE PROBE FIELDS (`src/engine/qa/RigProbe.tsx`, `tools/probe_scene.mjs`)

**File:** `{comp, fps, width, height, every, from, to, viewport, frames: {"f": [records]}, cams, texts}`.
Options: `--every 3 --from --to --out --props --scale .12 --conc 3`. `REMOTION_RIG_PROBE=1` switches the marks on.
**Record:** `{f, rid, part, op, info, scr, local, cover}`. `scr` = pixels in 1080 × 1920; `local` = rig units; `op` = opacity.

**The saved files are not all alike** (checked):

| Probe | Made | head `lx/ly` | `feet` records |
|---|---|---|---|
| Baptism, Goliath V4 | 25 and 24 Dec | yes | yes |
| Nicholas, Daniel, Moment | 23, 20, 20 Dec | **no** | yes |
| Furnace, Cana | 22, 20 Dec | **no** | **no** |

A gaze measure needs new probes for five of the seven. `m`, `lid`, `hang` and `walking` are in all seven.

**`rig`** (Person L3499, L3745):

| Field | Meaning |
|---|---|
| `seed`, `x`, `y`, `scale`, `flip` | the props; x, y in the px of the layer the figure is drawn in, before any camera; feet at y |
| `back` | seen from behind |
| `turn` | head turn, 1 ≈ 40° |
| `pitch` | head nod, + = down, 1 ≈ 25° |
| `tilt` | head tilt in degrees, WITHOUT the idle sway |
| `pose`, `layer` | pose name; `all`, `body` or `arms` |
| `hands` | explicit hand targets given; also true during a mannerism or rest attitude |
| `big`, `holdL/R` | big hand set; something is held |
| `hsL/R`, `mirL/R`, `palmL/R`, `behindL/R` | hand shape, mirrored, palm out, arm drawn behind |
| `build`, `robe`, `skin`, `beard`, `head`, `brear` | the look |
| `real`, `round`, `eas`, `nat`, `elb`, `sp` | arm and shoulder modes, elbows given, spine given (exact form of `eas`, `nat`, `sp` not verified) |
| `yaw`, `byaw` | turned view (OFF today) |
| `hang` | 0-1, how much the figure hangs or is carried |
| `walking` | the CLOCK walk only. A planned walk shows as `planned` on `feet` |
| `hideBelow` | body hidden below this height |
| `m` | mouth: [half width, curve, open, side shift] |
| `lid` | EXPRESSION lids: [upper closure, angle, lower lift] |

Points: SL SR EL ER HL HR (shoulders, elbows, hands), TL TR, foot, hipL, hipR, neck.
- `m` leaves out the `talking` sine and the step-by-step visemes. Only a mouth sent through `facePost` shows in it.
- **The blink is NOT in `lid`** (it is applied separately, Person L940). There is no blink field, so no blink shape can be read. By eye in the mp4 a full blink is about 2 frames down, 2-3 up.

**`head`** (L3696): `back`, `lx`, `ly`, `gaze`. `lx/ly` = the scene's eye aim, −1 to 1, 1 ≈ 30°. **Rig micro-darts are not in it; GazeEngine looks are.** Points c, r, t, b (centre, right, top, bottom). `cover` = a 21-point test of what hides the face.
**`feet`** (L1245): `seed, scale, pl, pr` (planted), `travel, planned, walking, wspd, kid, legs`. Points fl, fr.
**`handl` / `handr`** (L3068): `kind, L` (length), `detail, held, side, behind, skin, ink, roll, dev, across, palm, anchor, shaft, flex, ang, aim, aimErr, front`. Points w, x, h, and a0-a4, b0-b4 for the fingers.

**Which point moves for which kind of life**
- `scr` holds everything, camera included. `local` leaves out placement and scale; whether it leaves out bob and sway was not verified. Camera removal is worked out in `tools/qa_walk.ts`; copy it from there.
- Breath, sway and weight therefore show in `scr` of `neck`, `SL`, `SR` and head `c`, mixed with camera movement.

**Following one person**
- `rid` is a React id. It is steady inside one shot in one browser tab, changes at a cut, and different tabs of one probe run can number the same person differently. (Daniel: the id changed in 26 of 27 neighbouring steps, by qa_walk's own note.)
- **Follow by `seed` + `robe`** as `qa_walk` and `qa_rig` do, and split at cuts. One person is often two to four records (body + arms, or drawn twice): merge those with the same seed, robe and x. The one true clash found: Goliath V4 seed 71, frames 777-816, two men with different robes and places.
- Seeds are often reused for one named person, but not always (Nicholas's father above).

**Not in the probe:** who is speaking, `holy`, a name, blink, dart, breath, emotion. For now a tool must get the speaker from the word-timing file plus a small table (section 6) and `holy` from the scene code.

---

## 6. COMPS AND FILES OF THE FINISHED VIDEOS

Probes: `out/qa/<Comp>_probe.json`, all `every` 3 unless said. Words: `src/data/`.

| Video | Comp, frames | Final | Probe | Words | Own words spoken on screen (s) |
|---|---|---|---|---|---|
| Goliath | GoliathVideoV4, 1503 | `out/goliath/goliath_hook8_final.mp4` (+ `_upload`) | 0-1502 | `goliath_recut_words.json`; mouth `goliath_mouth.json` | Goliath 27.38-30.34; David 47.84-49.67 |
| Furnace | FurnaceVideo, 1433 | `out/furnace/furnace_v4_final.mp4` (+ `_upload`) | 452 samples; also a people2 file, every 5 | `furnace_words.json` | Shadrach 16.43-20.71; the king about 27.54-29.0 (his quote runs to 34.20) |
| Nicholas | NicholasVideo, 1374 | `out/nicholas/nicholas_v5_final.mp4` (+ `_upload`) | made at 1377 frames, 3 more than the final; also people2 (every 5), people3 (495-948) | `nicholas_words.json` | none. "Tell no one." 40.82-41.74 is the narrator quoting |
| Baptism | BaptismVideo, 1050 | `out/baptism/baptism_v1_final.mp4` (+ `_upload`) | 350 samples; also BaptismB (598-1049), BaptismWalk9 (525-597, every 1), BaptismWalk16 (954-1049, every 1) | `baptism_words.json` | no mouth moves. Quotes heard: John 8.79-12.07, Jesus 13.79-14.62, the Voice 25.27-29.12 |
| Cana | CanaVideo, 1462 | newest `out/cana/cana_v5.mp4`; no file is called final | 266 samples, last frame 1275 | `cana_words.json` | Mary 16.14-17.46; Jesus from "Fill those jars" (`T.fill`; end not verified); feast master 25.48-28.40 |
| Daniel | DanielVideo, 1373 | newest `out/daniel80/daniel80_v8.mp4` | 408 samples, 20 Dec; whether it matches v8 is not verified | `daniel80_words.json` | the king 31.22-33.12 |
| Moment | MomentVideo, 1238 | `moment_v3_1.mp4`, found only in Downloads | 343 samples | `moment_words.json` | the thief (S1, seconds not verified); Christ 11.02-13.64; Paul 18.12-21.30 |
| Forgive | ForgiveVideo, 1481 | `forgive_v10.mp4`, found only in Downloads | ForgiveKingRebuild only (359 frames, every 1) | `forgive_words.json` | none |
| Joseph | JosephVideo / JosephVideoV3, 1247 | `out/joseph_v2.mp4` | none | `joseph_words.json` | angel quotes heard 12.72-14.24, 18.04-19.40, 22.40-23.36; a moving mouth not verified |
| Christmas | XmVideo, 1636 | `out/christmas_v4_final.mp4` | none | not looked up | not verified |
| Santa | SantaVideo, 1488 | `out/santa_v2_final.mp4` | none | not looked up | not verified |
| Wise men | WmVideo, 1344 | `out/wisemen_final.mp4` | none | not looked up | not verified |
| Unforgivable | not verified | not looked up | none | not looked up | scribe 17.52-19.28; Jesus 19.28-30.84 |
| Hell | not verified | not looked up | none | not looked up | Jesus 12.36-14.74 |

Prayer, Canon, Manger and War are the oldest; their finals were not looked up and they have no probes.
For a first measuring run the best four are Goliath V4, Furnace, Nicholas and Baptism: a final file, a probe and word times each.

---

## 7. THE EXISTING CHECKS

**`tools/qa_acting.py`** (314). Input: a rig probe. Follows only the biggest person in each shot. A1 idle hands (under 26 units over the shot, WARN above 40 % of the time), A2 clasped hands, A3 school photo (above 1/3), A4 front-on (info), A5 twin arms (above 50 %), A6 eyes at the lens beside someone (above 60 %). WARN only. Twin arms measured: Goliath 6 %, Nicholas 36 %, Cana 55 %, Furnace 73 %. Does NOT measure: a still face, head or body, blinks, gaze shifts, anyone but the main person, or people moving together.

**`tools/qa_motion.py`** (340). Input: the mp4 (`--probe` optional). Movement between small grey frames: M1 camera pops, M2 linear moves, M3 jitter, M4 subject pops, M5 dead subject above 2.0 s, M6 everything stopped above .7 s, M7 speed spikes. It sees the whole action area, not a person, so fire, water or a camera push hides a frozen man. No blinks, gaze, stagger or sameness.

**`tools/qa_walk.ts`** (370). Input: a probe with `--every 1`. Slide of planted feet (WARN .5 px a frame, FAIL 2), step length, steps a minute and speed; follows seed + robe and removes the camera. Says nothing about people who stand.

**`src/engine/face/qa_face.ts`** (309, 69 checks). A self-test of the engine's maths, not of a video: blink rate per mode within 25 %, a 10° eye jump = 43 ms, listener looks at least 60 %, no face still above 1.2 s in `conversation()`, blinks 6-40 a minute. It proves the engine is right, not that a video uses it.

**`tools/qa_rig.mjs`** (750). Input: a probe. Drawing faults: elbows, crossed forearms, arms over faces, over-reach, twin arms, board tilt, kneel box, empty grip, back view, thumbs; `--jumps` needs every 1. ROW and TWIN-POSE are the only sameness checks between people, and they compare the pose, not the timing. No stillness, blink, gaze or stagger.

**Measured by none of them:** share of time a face or body is still, blinks a minute, gaze shifts a minute, how far apart two people start to move, sameness of rhythm.

---

## 8. WHAT EARLIER RESEARCH ALREADY SETTLED

Numbers are quoted from our own research files. Their outside sources were not opened again.

**`BODY_MOTION.md`**
- Built about 50 body actions (MotionLibrary).
- Audit: people stood straight, arms at the sides, a bow was only a head tilt, feet slid, groups stood in a row.
- Limits: arm reach 97-189 units; a hand at most 40 units a frame; prostration stops at about 52°.
- Missing: no numbers from studies of real people.

**`FACE_ACTING.md`**
- 55 expressions. Order of arrival: eyes, brows, mouth, head, body.
- At most one change of feeling every 1.5 s. A micro-expression is about 1/6 s.
- Missing: use. The faces stayed in tests.

**MASTERY 02 (body)**
- Standing still: the hands make 12-34 small moves a minute; the pelvis sways ±34-37 rig units at .1-.3 Hz (**our weight shift is ±5**).
- Explaining: hands busy 42 % of the time (calm) to 80-86 % (lively); a move takes .34-.7 s.
- Face touches about 23 an hour. A reach takes .6-.9 s.
- A turn: chest 52 % about .17 s later, hips 42 %. Rest hands: shoulder + 24 units.
- Missing: turned torso, embrace. Its audit already said that crowds move only their heads.

**MASTERY 03 (face)**
- Blinks a minute: rest 17, talking 26, reading 4.5. Closing is 40-47 % faster than opening.
- Brow flash .2 s, starting 60 ms before the accent. Smile onset .54-.6 s. Eye jump 2.2·deg + 21 ms.
- Region times (in / out, s): brows .50/.70, lids .30/.45, mouth .55/.70, jaw .30/.45, cheeks .62/.80.
- Brows that stay still while a person talks look uncanny (Tinwell 2011).
- Missing: patches P1-P9 partly done (which ones: not verified).

**ULTRA 08 (conversation)**
- Its own finding: the face engines "had to be wired by hand per person", so they were used on one face a video or not at all. `conversation()` was the fix, and it is still unused.
- A listener looks at the other more than the speaker does (Kendon 1967) and blinks in the speaker's pauses (Nakano 2010).
- Proof clip: no face still above .7 s, no body above 1.8 s.
- Missing: no overlapping turns; bodies only shift weight and breathe; a fixed rule for catching a feeling.

**ULTRA 13 and 13b (walking)**
- Normal walk 1.3-1.4 m/s, about 112 steps a minute, 16 frames a step. Stroll .9-1.0 at 96. Aged 80+ about 1.0 at 105.
- Start: weight shift .36-.38 s, first steps ×.72 and ×.92, last ×.8.
- Half turn on the spot: 1.7-3.1 s, 3-4 steps, head 15-22° ahead.
- Sit to stand 1.5-2 s young, 2.6 old. Kneeling 1.5-2 s, old 3-5 s (our estimate).
- A foot slide is seen from about 2 cm (8 units).
- Missing: emotion and slope angles are estimates; no source for kneeling times; the owner's pick on step length; `crowdFlow` does not avoid people.

**ULTRA 14 (acting)**
- To be read, a pose needs about 6 frames for the eye to arrive and 8 to understand: 14 frames at least; good 20-30; hero pose 30-45.
- A pose with NO moving hold goes dead after 12 frames (our estimate). House ceiling: nothing unchanged over 4 s.
- Moving hold (estimates): torso 2-6 units, head under 1°, hands 3-8 units arriving 2-4 f later, an eye dart every 25-60 f, or none for a stare.
- Look order in frames: eyes 0, head +2 to 4 (holy +4 to 6), chest +4 to 8 (holy +8 to 12), hips and feet +8 to 12 (holy +12 to 18 or not at all).
- Holy figures: no head or hand move under 7 frames; overshoot 0-3 %.
- Every body move over 60 units needs a cause on screen in the 15 frames before it. Frame 0 of a shot is never the rest pose.
- Feelings are read from still bodies: sadness 97.8 %, fear 93.9 %, anger 93.6 %, happiness 85.4 %.
- Missing: overshoot sizes, eye-lead frame counts and kneeling times have no published source.

**ULTRA 14b (acting build)**
- Hero moment 75-150 frames, 6-12 % of the video.
- A second person starts at least 6 frames later and in a different way; a witness reacts 6-10 frames after the contact.
- Example: the published wise men shot had both men nod on the same frame; the rebuilt one sets them 24 frames apart.
- Missing: true side view, full embrace, reclining, carrying a body. "On twos" waits for the owner.

**TOPTIER `04_PEOPLE_RESEARCH`**
- People standing in public: 1,423 of 1,810 stood on one leg; one attitude lasts about 30 s, 93 % under 1 min. **Trunk and legs are almost still while head, eyes and hands move.**
- A listener copies the speaker's head about 600 ms (18 frames) later, and nods 22 % of the time against 10 % (Hale 2020).
- Nods must follow the speech, not a loop (Gratch 2007). Its note "listener recipe not coded yet" is only half true now: `Backchannel.ts` nods on words, but no 18-frame copy of the head was found.
- Eye direction is read only within about 4°; head direction out to about 90°. **At phone size a head turn tells more than an eye move.**
- Missing: no proof that any of this holds viewers longer.

**TOPTIER `04_PEOPLE_DIAGNOSIS`**
- 167 of the owner's corrections (about 45 %; 68 % in the newest four videos) are about people.
- Ten weak points; the top ones on life: school-photo bodies, eyes at the lens, bodies that never turn, board cloth.
- It separates FAULTS from DULLNESS ("nothing wrong, nothing alive") and says no check measures stillness. Still true.

**TOPTIER `04_raw_B_motion`**
- Hold about 2/3 of the time, move 1/3. One leading part starts about 10 frames ahead.
- Constant swaying is false. Real life reads as still, a quick change, still (Tremoulet and Feldman).
- No weight shift inside a 3-5 s shot unless the story asks. (**The floor's 4-6 s flip breaks this a little.**)
- Story is seen when one figure moves in ANSWER to another (Heider and Simmel 1944).
- Each person has their own tempo, sway and head habit (Troje 2002). Walkers differ by 2 frames a step or more.
- Lag and settle in frames (own guess): head cloth 2-3 / 8-10, beard 2-4 / 10-12, hem 4-6 / 15-20.
- Missing: how often hands rest where, real cloth lag, walking in robes.

---

## 9. ENGINE FACTS THE LEAD SHOULD KNOW BEFORE BUILDING (all found while reading)

1. **`life={{blink: 0}}` is dead while `blinks` is on** (CharacterRig L241-250 writes its own blink after it). It only holds the eyes open together with `blinks={false}`.
2. **`wind` on the hem is dead** unless `follow={false}` or `cloth` is given: follow-through overwrites `hemLag` in the same object. Goliath's own `hemAt` is overwritten too. Read from code, not verified in a picture.
3. **`LampRig` drops five mannerism outputs** (section 2a).
4. **One breath tempo for all**, and exact unison for seeds that differ by 7, 14, 21 or 28. `traitsFor` (motion/Crowd.ts) and `Breath.ts` already hold per-person tempos.
5. **An `acting` cue always brings a body dip and a half blink**, so cues cannot be used as cheap small changes. That is why scenes avoid them.
6. **The world Crowd uses `castRig` and neutral constant faces**, so it would miss the 2027 look and stay blank as it is.
7. A blink, `holy` and speaker field in the probe would need an edit to `Person.tsx` and `RigProbe.tsx`, and then the golden check.
