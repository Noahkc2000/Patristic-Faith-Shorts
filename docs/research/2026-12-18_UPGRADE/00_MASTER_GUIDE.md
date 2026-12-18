# Christian channel (Lampstand) — MASTER UPGRADE GUIDE (2026-12-18)

**Owner's request:** look at everything and work out what is missing to raise the level: (1) character movement, human
motion and physics, correct facial expressions, and physics for all of those, as smooth and real as people in films;
(2) scenes, shots, camera angles and engaging camera work; (3) can we accurately show any Bible story (people, clothes,
appearance, places, landscape)? Research it, build the code, write a prompt that teaches Claude Code all of it, and keep
the channel's future in mind. **Christian channel only.** Jobs and Hard to Fathom do not use this.

The work was split into five tracks that ran in parallel. Each one checked our skills and code, researched how top
studios and engineers do it, built new code, and wrote a report:

| # | Track | Report | New code |
|---|---|---|---|
| 1 | Body motion: walks, weight, gestures, crowds, two people | `01_BODY_MOTION.md` | `src/engine/motion/` |
| 2 | Faces: blinks, gaze, emotions, lip sync, breath, listening | `02_FACE.md` | `src/engine/face/` |
| 3 | Physics: robes, hair, beards, props, feet, contact, impacts, animals | `03_SECONDARY_PHYSICS.md` | `src/engine/secondary/` |
| 4 | Camera, shots, continuity, edit rhythm | `04_CAMERA.md` | `src/engine/camera/`, `tools/qa_continuity.ts` |
| 5 | Bible accuracy for every era | `05_BIBLICAL_ACCURACY.md` | `src/lore/05–09`, `src/lore/eraPresets.ts`, object-truth `BIBLE_SCENE_ACCURACY_CHECKLIST.md` |

The copy-paste prompt that teaches all of this to a Claude Code session is `MASTER_PROMPT.md` (also the slash command
`/pro-animation`).

---

## 1. The honest answer to "isn't all this information out there?"

Yes, most of it is. The physics of springs and walking, eye-movement statistics, the facial action units, film grammar
(Katz, Mascelli, Murch, Block), how game cameras follow people (Cinemachine), and the archaeology of every biblical era are
all published. That is what the five reports collect, with sources. Two things the internet **cannot** give us:

1. **Drawings.** Knowing what an Assyrian soldier wore does not draw one in our rig. Most of what is left to do is
   ART ASSETS: a child rig, women's looks, a camel, kits for each era. They are listed in §5.
2. **Our own numbers.** Which shot rhythm, opener and look hold *our* viewers is learned only from our retention curves
   (the variation engine and opener logs). Research gives the starting point; the curve decides.

There is also one limit in the rig itself. Our characters are 2D puppets drawn mostly from the front. Top 2D studios
(Moho, Toon Boom, Spine) **swap drawn views** (front, 3/4, profile, back) and draw real legs under clothes. Our rig turns
the face by sliding features and hides the legs under a rigid robe. The new code gets the most out of the rig we have, and
§4 lists the rig milestones that remove those limits.

---

## 2. What was wrong or missing (the audit, short)

**Body**
- **Hand pops.** When pose keys are less than 0.6 s apart, the rig blends from the previous key, not from where the arm is,
  so the hand jumps. Measured: a 98 px one-frame jump. **Fixed today:** opt-in `life.poseBlend: 'inertial'`.
- **Walks shuffle or glide.** The built-in step is 0.26 × leg length; real people step about 0.75–0.85 × leg length. The
  rigid robe hem caps the stride.
- **Feet slide when speed changes,** because foot placement follows the clock, not the distance walked.
- **Interrupted actions have a corner:** each new action starts again from zero speed.
- **Springs are written 5 different ways.** Hands move in straight lines. Gestures don't land on the stressed word.
- **Crowds** move in sync. Two people touching (a hand on a shoulder, a hand-over) were placed by eye.
- **The rig cannot draw** knees under the robe, hips and shoulders tilting separately, or a torso twist.

**Face**
- Blinks were fixed-rhythm, the same for every emotion.
- No conversational gaze: speakers look away as a sentence starts and back as it ends. No eyes-lead-head timing.
- Lip sync snaps between shapes. M/B/P sometimes don't close.
- No breath before speaking. Listeners sit frozen.
- Emotions were switched presets, with no in-between. Bible-specific feelings were missing: fear of God versus terror,
  repentance, worship, betrayal.

**Physics**
- Robes, veils and hair swayed with a sine wave instead of reacting to the body and the wind.
- Props had no weight. Hand-offs and set-downs had no contact phase. Impacts were sized by eye.

**Camera**
- No virtual camera operator: no follow with lead room and lag.
- No lens model (real mm and depth of field), no continuity check (180° line, 30° rule, eyelines, screen direction) and no
  edit-rhythm planner.
- Three separate shake systems in different units.
- `overShoulder` told us to keep the same side for both shots of a conversation, which actually **crosses the line**.
  The docstring is fixed today.
- In a tall 9:16 frame, two people side by side in a medium shot don't fit: stage them in depth.

**Bible accuracy**
- The 1st century (the Gospels) was covered well.
- Thin or missing: the Old Testament eras (patriarchs, Egypt, Judges and Philistines, the monarchy, Assyria, Babylon,
  Persia, the Maccabees), Acts and Paul's world, Revelation, everyday customs, the seasons, and ages at each scene.
  **Now written** (lore 05–09 + eraPresets), with confidence labels A/B/C.

---

## 3. What exists now (all opt-in; old videos render pixel-identical; checked 2026-12-18)

| Need in a scene | Use | Where |
|---|---|---|
| Arms/face change pose with no pop | `life={{poseBlend: 'inertial'}}` on CharacterRig/Person, or `poseTrack(keys, t)` for explicit hand targets | Person.tsx, motion/Inertialize.ts |
| Key a pose to be REACHED on the stressed word | `poseTrackLanding` | motion/Inertialize.ts |
| A smooth follow (hand, head, prop, camera) | `follow(…, SO_PRESETS.hand / holy / heavy…)` | motion/SecondOrder.ts |
| Weight, balance, contrapposto, reach, carrying | `rigCOM`, `counterLean`, `reachLean`, `weightShift`, `preStepShifts` | motion/Balance.ts |
| A real walk that starts and stops without skating | `planWalk` + `walkAt` (distance-matched), styles normal/elder/weary/grief/procession/burdened/run…, `auditWalk` | motion/Gait.ts |
| Pose-to-pose acting with breakdowns, arcs, cascade | `poseAt(keys, t)` | motion/PoseGraph.ts |
| Speech gestures on stressed words | `gesturePlan` + `gestureAt` (+ `holy`), `auditGestures` | motion/Gesture.ts |
| Background people who live | `crowdAt`, `stagedCrowd` (rows in depth, reactions spread) | motion/Crowd.ts |
| Hand-overs, a hand on a shoulder, reach checks | `planHandover`, `touchTarget`, `reachCheck` | motion/Interaction.ts |
| Blinks, gaze, emotion, lip sync, breath, listening in ONE call | `makeFaceLife({...}).at(t)` → spread `rigFlags` | face/FaceLife.ts |
| 26 Bible emotions (fearOfGod, repentance, worship, betrayal, holy zeal…) | `emotionState` / `makeEmotionTrack` (holy guard built in) | face/EmotionSpace.ts |
| Clean lip sync (M/B/P closed, no flicker, rounding ahead) | `refineCues`, `auditVisemes`, continuous mouth | face/Coarticulation.ts |
| Listeners who react | `backchannelCues(speakerWords)`, `pausesForBlinks` | face/Backchannel.ts |
| One wind per shot for cloth, hair, plants, smoke | `makeWind(WIND_PRESETS.breeze / squall / rushing)` | secondary/WindField.ts |
| Robes that trail, veils, sashes, banners | `robeHem`, `clothStrip`, `clothSheet` | secondary/ClothStrip.ts |
| Beard follow-through today (no rig change) | `life={{beardLag: beardLagFrom(t, head, {long, holy})}}` | secondary/JiggleBone.ts |
| Hair locks | `hairClumps` | secondary/HairBeard.ts |
| Feet that never slide | `footLock`, `measureSkate` (QA) | secondary/FootLock.ts |
| Props with weight; hand-offs; set-downs; a swinging lantern | `heldProp`, `handOff`, `setDown` | secondary/PropCoupling.ts |
| Embrace, lead by the hand, lift someone (Acts 3:7) | `handOn`, `joinHands`, `leadByHand`, `embraceTargets`, `liftPartner` | secondary/ContactSolver.ts |
| Impacts, topples, dust, splashes, the tomb stone | `impactSpec`, `hitStop`, `topple`, `dustPlume`, `waterSplash`, `rollBody` | secondary/ImpactKit.ts |
| Donkey/sheep/camel/dove/fish life | `foreFootNod`, `earPair`, `tailSwish`, `camelPace`, `doveHeadBob`, `fishBody`, `fishFlop` | secondary/AnimalSecondary.ts |
| A crowd press | `crowdJostle` | secondary/CrowdJostle.ts |
| Real lenses + depth of field | `fovFromMM`, `dofBlurPx`, `frameAt` | camera/Lens.ts |
| A camera operator following a walk | `operate(t, spec)` (dead/soft zone, look-ahead, lead room) | camera/CameraOperator.ts |
| Named shots + meaning + reverent presets | `shot(t, 'CU', 'low', …)`, `otsShot(…, lineSide)`, `HOLY.*`, `reverenceIssues` | camera/ShotPresets.ts |
| Camera moves that land on a word | `pushIn`, `arc`, `crane`, `dollyZoom`, `whipPan`, `rackTo`, `landOn`, `cutOnAction`, `jCut`/`lCut` | camera/Moves.ts |
| Shake by cause (gentle on holy beats) | `shake3(t, [{profile: 'quake'…}], {reverent})` | camera/Shake.ts |
| Check a shot plan before rendering | `npx tsx tools/qa_continuity.ts docs/<video>/shots.json` | camera/Continuity.ts |
| Cut points from the voice | `npx tsx tools/qa_continuity.ts --rhythm src/data/<name>_words.json --profile …` | camera/EditRhythm.ts |
| Era-correct dress, armour, buildings, plants, props, traps | `eraForText(title)` → `ERA_PRESETS[era]`, `eraTraps(era)`, `missingAssets()` | src/lore/eraPresets.ts |
| Accuracy card per video | `.claude/skills/object-truth/references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` | object-truth |

**QA comps** (registered in Root): `MotionUpgradeTest`, `FaceUpgradeTest`, `SecondaryPhysicsTest`, `CameraUpgradeTest`.
**Numeric self-tests:** `npx tsx src/engine/face/qa_face.ts` (33 checks, all pass) · `npx tsx tools/qa_continuity.ts --demo good`.

---

## 4. What is still to build (priority order; each opt-in with a pixel-identical check)

**Rig milestones (biggest visible gains)**

| # | What | Why |
|---|---|---|
| R1 | ✅ BUILT 2026-12-18 (opt-in, owner to approve the look): `life.feet` (distance-matched feet from `walkAt`), `life.robeStride` (hem opens over the striding foot), real step via `rigGait('normal', {match: 'look'})`; QA comp `WalkStrideTest` (`--props='{"who":"christ"}'` / `basil` for other costumes). Was: robe-stride hem + feet prop in Person (body P2–P4, physics patches 1–2, 4) | Real step lengths without the robe blocking them: the biggest realism gain in walking shots. Show the owner a side-by-side before adopting. |
| R2 | `faceLife` prop and blinks from `performance` in CharacterRig (face P3, P9) | One prop turns the face engines on; a performed grief or shock gets its own blinks. |
| R3 | Continuous mouth shape in Person (face P4) | Ends viseme snapping and keeps a sad or joyful mouth while speaking: the biggest gain in talking close-ups. |
| R4 | Hip/shoulder tilt split (body P5) + hand arcs (body P6) | Real contrapposto; hands never pass through the torso. |
| R5 | True turnaround views (roadmap B1) | Drawn 3/4, profile and back views swapped by turn angle, as Moho/Toon Boom do. The largest character-quality step. |
| R6 | Corrective shapes (sleeve bunching on bent elbows, robe fold at the hip on a bow) and a legs mode for short tunics | Bodies that bend like cloth and flesh. |

**Tooling**
- Hook `qa_continuity` and the walk/gesture/skate audits into `tools/qa_all.py` FULL.
- Write the shot table as `docs/<video>/shots.json`.
- Move new scenes to one spring (`SecondOrder`) and one shake (`Shake.ts`).
- Feed depth-of-field into SceneWrapper's focus planes.
- Cap `doveFlight` with `safeWingHz` + blur.

**Bible-accuracy assets**, in the order the idea list needs them (`05_BIBLICAL_ACCURACY.md` §5, `missingAssets()`)
- **Tier 1:** child rig · women's looks pack · camel rig · Noah's Ark at Genesis proportions · Solomon's Temple set · Roman
  grain ship · prison set.
- **Tier 2:** Philistine / Assyrian / Babylonian looks, the Gideon kit, the Carmel set, a lion rig.
- **Tier 3:** Egyptian, Persian and Tabernacle kits, Greco-Roman streets, a vision register for Revelation.

**Future channel plans these support**
- **Series:** character design sheets (roadmap B5) built from `09_casting_appearance` ages and icon identifiers.
- **Long-form 16:9:** the camera module is aspect-agnostic (Lens + operator); the shot menu holds.
- **Hero sets reused across videos** (roadmap D4): use `eraPresets` as the brief.
- **Crowds** (roadmap B6): `stagedCrowd` + `crowdAt` + `crowdJostle`.
- **One "hero animation" per video** (roadmap C1): PoseGraph + reference video (`/act-it-out`) + physics.

---

## 5. Owner actions (simple)

1. **Film reference.** Record 2–5 s phone clips of the real action for a video's key moment: kneeling, standing up,
   handing something over, a startled step back, walking in and stopping. Then say `/act-it-out`. Studios film reference
   for nearly every shot.
2. **Approve the walk change** when Claude shows today's short step next to a real-length step (R1).
3. **Optional:** add these hosts in the environment settings so Claude can read the source articles in full:
   theorangeduck.com, chemicalcrux.github.io, awn.com, en.wikipedia.org, tyndale.cam.ac.uk.
4. **Before publishing**, check any claim marked B or C in the lore files against its source (some web pages were read
   only through search results).

---

## 6. Rules for Claude (every new Christian-channel scene; full checklists in reports 01–05 §Rules)

1. **Era first:** fill the Accuracy card (`BIBLE_SCENE_ACCURACY_CHECKLIST.md`) and pick the era in `eraPresets.ts` before
   any cast or set code. Cast people at their age at the scene; never mix eras in a frame.
2. **Shots second:** plan every beat from the SHOT MENU (`04_CAMERA.md` §3) with a lens in mm. Eyes at y 30–38 %.
   Conversations in depth, OTS both ways on the same `lineSide`. A 30° or ×1.45 size change on every cut to the same
   subject. ≥ 3 angles, ≥ 4 sizes and ≥ 2 inserts. Run `qa_continuity` on `shots.json` before rendering.
3. **Bodies:**
   - `life.poseBlend: 'inertial'`, or `poseTrack`, for every keyed pose.
   - Gestures from `gesturePlan` on stressed words, one every 1.5–3 s, held ≥ 0.5 s.
   - Walks from `planWalk`/`walkAt` or `footLock` (no skating; `auditWalk` clean).
   - Weight shifts start at the pelvis.
   - Contact placed in world space with `reachCheck`: fix the distance, never the arm length.
   - Crowds from `crowdAt`, nobody in sync.
4. **Faces:**
   - `makeFaceLife` for every face at MCU or closer: the speaker's gaze follows his own phrases, the listener watches the
     speaker and backchannels.
   - Emotions by their Bible name (`fearOfGod`, not `fear`, for reverent fear).
   - Lip-sync cues refined and audited (M/B/P ≥ 2 frames, no flicker).
5. **Physics:**
   - One wind per shot.
   - Anything that hangs or trails is simulated, never a sine.
   - Robes with `robeHem` on walking/turning figures.
   - Props have mass; hand-offs share 4–8 frames of contact.
   - Impacts sized with `impactSpec` (≤ 3-frame hit-stop, 3–6 px shake, no sub-bass).
6. **Reverence always wins.** Christ, the Theotokos, saints and angels:
   - `holy` everywhere: holy presets, no squash, no hit-stop, no dutch, punch, whip or dolly-zoom on them.
   - Witnesses react first. Light from behind, never a disc at the head.
7. **Verify:**
   - Full-size stills of every new action.
   - `qa_face.ts` after any face-module edit.
   - `qa_all.py` on drafts.
   - A "Caught and fixed" list with every delivery.
