# 01 · BODY MOTION — audit, research, new code (T1, 2026-12-18)

Christian channel only (Lampstand). Owner's ask: characters that move "as smoothly, realistically as people in real life, in movies".
This file says, in plain words: what the rig does well, what is missing or wrong, what the research says (with numbers and
links), what new code was built (all OPT-IN — no old video changes), and what to do next.

---

## (a) AUDIT — what we have, what is missing, what is wrong

**Short version:** the *knowledge* is excellent (animation-physics 01–08, biomechanical-acting, motion-lab, tool-handling,
staging-logic, 30+ lessons). The *rig* is the bottleneck: it can only blend between poses in a simple way, it has no legs
under the robe, no pelvis/shoulder tilt, no torso twist, and its walk is clock-driven (so feet slide when speed changes).

| Area | What we have (file) | Missing / wrong | Severity |
|---|---|---|---|
| Pose blending | `Person.tsx` `trackAt` (poses ease ~0.6 s, expressions ~0.9 s) | **BUG:** each blend starts from the previous KEY's pose, not from where the arm IS. Two keys < 0.6 s apart → the hand JUMPS. Measured: acceleration spike 59.6 (today) vs 3.8 (inertialized) on the same keys (QA comp panel A shows it) | HIGH |
| Interrupting actions | `MotionLibrary.ts` `bodyAt` | Position-continuous but **velocity-discontinuous**: every new action starts from speed 0 → a visible "corner" when a reach is interrupted by a turn, etc. | MEDIUM |
| Springs | 5 separate implementations (`organicPhysics` SPRINGS, `useBiomechanics` CHAIN_SPRINGS, `PhysicsEngine.dampedSpring`, `CinematicLife.lagOf`, `MotionLibrary.clothLag`) | No single tunable "feel" (frequency / damping / anticipation). Some are stateful sims stepped per frame → depend on frame order | MEDIUM |
| Hand paths | `Person` lerps hand targets in straight lines | Hands travel in **straight lines**, sometimes through the shoulder/torso; arcs only inside MotionLibrary (`arcOut`/`viaChest`) | MEDIUM |
| Walk numbers | `MotionLibrary` `WALKS.normal` 110 u/s @ 1.8 steps/s | Step = 61 u = **0.26 × leg** (comment claims 0.75 × leg). Real adult ≈ 0.75–0.85 × leg, ≈ 0.75 body-heights/s. Ours: Froude 0.013 (real walk ≈ 0.15–0.3) → reads as SHUFFLE / GLIDE. Limited by the rigid robe hem (±138) | HIGH |
| Foot planting | `PhysicsEngine.plantedStride(t)` driven by clock × steps/s | Phase from TIME, not DISTANCE → any speed change (start, stop, ease) makes planted feet **skate**. No walk toward/away from camera | HIGH |
| Legs | robe is one rigid shape; only feet drawn | No knees, no thigh swing, no sitting/kneeling leg shapes except the MotionLibrary 3-pass split | rig limit |
| Pelvis / shoulders | `weightAt` (±5 u, ±0.7°) whole-body | No separate pelvis tilt vs shoulder counter-tilt (contrapposto = whole-body lean), no torso twist | rig limit |
| Balance | — | Nothing keeps the centre of mass over the feet when someone reaches, carries a jar, leans | MEDIUM |
| Gestures | named poses + `gestureSnap` | No prep → stroke → hold → retract phrases; strokes not tied to stressed syllables; no chaining | HIGH (speakers look puppet-like) |
| Crowds | `crowdVariation` (seeded offsets) | Background people breathe/blink in near sync, react on the same frame, stare forward | MEDIUM |
| Two-person contact | `toUpper` per actor | Hand-overs, hand on a shoulder, leading the blind placed by eye in two rig spaces → drift apart | MEDIUM |
| Reference motion | `tools/ref_motion.py` (MediaPipe + Savitzky–Golay) → `RefMotion.ts` | Good. Savitzky–Golay offline is better than a One Euro filter for recorded clips (One Euro is for live input) | strong |
| QA | `qa_motion.py`, `qa_pose.ts`, `qa_arm_targets.ts`, code_check hook | Strong. Missing: a "pop" check on curves (added: `maxAccelSpike`), walk audit (added: `auditWalk`), gesture density (added: `auditGestures`) | — |
| Reverence | reverence guard (holy: no squash, half anticipation, no overshoot) | Kept everywhere in the new code (`holy` option) | strong |

**What the rig cannot do at all today** (needs Person.tsx patches, see (d)): draw legs/knees under a robe, tilt pelvis and
shoulders separately, twist the torso, take explicit foot targets, move the walk by distance, bend the forearm toward the camera
except via `elbows`/`elbowsAtSides`, lift hands far above the head (outside BIG_POSES).

---

## (b) RESEARCH — the numbers and where they come from

**1. Second-order dynamics ("one formula for every feel")** — t3ssel8r's procedural animation system: a follower with
frequency *f* (speed), damping *ζ* (bounce) and response *r* (anticipation < 0, overshoot > 1).
k1 = ζ/(πf), k2 = 1/(2πf)², k3 = r·ζ/(2πf). ζ < 1 overshoots, ζ = 1 settles without bounce, r < 0 dips the wrong way first
(anticipation). Sources: https://www.patreon.com/posts/procedural-video-82487305 ·
https://hackaday.com/2022/06/30/a-math-based-personality-for-games/ (video "Giving Personality to Procedural Animations using Math").
Our version solves it EXACTLY (closed form) so it is frame-accurate and never explodes at any fps.

**2. Inertialization (blend from where you ARE)** — David Bollo, GDC 2018 "Inertialization: High-Performance Animation
Transitions in Gears of War" https://gdcvault.com/play/1025165/Inertialization-High-Performance-Animation-Transitions —
switch instantly to the new target, record the offset (position + velocity) and decay it to zero with a quintic over ~0.2–0.5 s.
Daniel Holden's spring version (half-life): https://theorangeduck.com/page/spring-roll-call ,
https://theorangeduck.com/page/perfect-tracking-springs . (Note: theorangeduck.com and chemicalcrux.github.io are **blocked in
this cloud environment** — add them to the environment's allowed hosts to read them in full; the formulas above are standard.)
Related: arXiv 2602.21702 (learned transitions, same principle).

**3. Walking — real numbers** (adult, level ground):
- speed 1.2–1.4 m/s normal, 0.8–1.0 slow/elderly, 1.6–1.8 brisk; cadence 100–120 steps/min (1.7–2.0 steps/s);
  step length 0.65–0.75 m ≈ 0.75–0.85 × leg length; stance 60 % / swing 40 %; double support 2 × 10 %.
  MacDougall & Moore 2005 https://cspeech.ucd.ie/Fred/docs/MacDougallMoore.pdf ·
  AAPM&R stance table https://now.aapmr.org/wp-content/uploads/2017/03/Biomechanic-of-gait-Table-1-Stance-Phase.pdf ·
  https://en.wikipedia.org/wiki/Gait_(human)
- joint angles per phase (hip +30°/−10°, knee 0–60° in swing, ~15° loading flexion, ankle ±15°): Perry & Burnfield "Gait
  Analysis"; summary https://en.wikipedia.org/wiki/Lower_limb_walking_pattern
- centre of mass rises/falls ~5 cm per step, sways ~4 cm side to side: https://www.sfu.ca/locomotionlab/assets/physicaltherapyreview2010.pdf
- arms swing OPPOSITE the legs, forward at the opposite heel strike, mostly passive (pendulum), ~±15–20° at the shoulder:
  Collins et al. 2009 https://pmc.ncbi.nlm.nih.gov/articles/PMC2817299 ·
  https://www.andrew.cmu.edu/user/shc17/Arm_Swinging/Collins_2009_PRSB.pdf
- **Froude number** Fr = v²/(g·L): people switch walk → run at Fr ≈ 0.5; a natural walk is Fr ≈ 0.15–0.3. It is the best single
  test for "does this walk read right for this size of body": https://en.wikipedia.org/wiki/Transition_from_walking_to_running
- **Distance matching** (feet driven by distance travelled, not time — Paragon / UE5):
  https://forums.unrealengine.com/t/distance-matching-locomotion-giving-it-a-shot/122622 — the cure for foot skating.

**4. Body segment masses** (for centre of mass): head 8.1 %, trunk 49.7 %, upper arm 2.8 %, forearm 1.6 %, hand 0.6 %,
thigh 10 %, shank 4.65 %, foot 1.45 % (Winter / Dempster) https://bionumbers.hms.harvard.edu/bionumber.aspx?id=109721 .
Balance strategies: ankle (small sway), hip (bigger), step (when the centre of mass leaves the feet). Quiet standing sways at
~0.2–0.4 Hz, a few mm–cm.

**5. Arm range of motion** (shoulder flexion ~160–180°, abduction ~170°, elbow 0–145°):
https://pmc.ncbi.nlm.nih.gov/articles/PMC6935151 — our `ikLimited` (shoulder ≤ 60° sideways except big poses, elbow ≤ 145°)
is a stylistic limit inside the real range: keep it.

**6. Speech gestures** (McNeill "Hand and Mind" 1992; Kendon 2004): phases preparation → stroke → hold → retraction; the
STROKE carries the meaning and its apex lands on the stressed syllable (apex within the stressed syllable; pitch accent within
~±0.1 s of the apex, often slightly before). Gestures close together form one "gesture unit" without returning to rest.
https://par.nsf.gov/servlets/purl/10644458 (gesture–speech timing study). Beats are small up-down flicks.

**7. Reaction timing** — simple visual/auditory reaction 0.15–0.3 s; in groups the reaction SPREADS (nearest first, + 0.1–0.6 s
further away). Listeners look at the speaker ~60–75 % of the time; fixations 1–4 s.

**8. Hand-overs** — receiver starts ~0.15–0.25 s after the giver; meeting point about half-way at chest/waist height; grip
closes, then the giver releases a few frames later (Strabala et al. 2013, Chan et al. 2012 — human–robot handover studies).

**9. Pose-to-pose and spacing** — Richard Williams "The Animator's Survival Kit": timing charts (slow-in / slow-out / halves),
breakdown poses decide the arc, anticipation + overshoot + settle. Spider-Verse used "twos" (12 fps) for stylised characters and
"ones" for fast action/cloth: https://beforesandafters.com/ (Spider-Verse animation interviews) — so stepped timing is an
art-direction choice, not a fix for stiffness.

**10. 2D rig tools the pros use** — Spine (mesh weights, IK, path constraints, transform constraints)
https://esotericsoftware.com/spine-weights · Moho "smart bones" (a bone drives shape corrections: head turns, knees, elbows)
https://www.animestudiotutor.com/bones/smart_bone_actions_in_moho_anime_studio/ · Live2D (parameter deformers for head turns) ·
Rive (state machines + blend states) · Toon Boom Harmony (deformers, drawing substitution). FABRIK IK for chains:
https://www.andreasaristidou.com/FABRIK . Lesson for us: the gap is **corrective shapes** (the robe/sleeve bending with the
joint) and **state blending**, not more poses.

**11. MediaPipe filtering** — One Euro filter (https://cristal.univ-lille.fr/~casiez/1euro) is for LIVE jitter. For recorded
clips our offline Savitzky–Golay smoothing in `tools/ref_motion.py` is better (no lag). Keep it.

---

## (c) WHAT WAS BUILT — `src/engine/motion/` (all new files, all opt-in, pure functions of time, no random, typecheck clean)

| File | What it gives a scene |
|---|---|
| `SecondOrder.ts` | `follow / follow2 / followKeys / followKeys2` — exact second-order follower; presets `hand, handCalm, holy, head, body, heavy, snappy, anticipate, cloth, camera`; `describe(p)` prints overshoot %, anticipation %, settle time |
| `Inertialize.ts` | `poseTrack(keys, t)` — drop-in replacement for the rig's `trackAt` that blends from the CURRENT value (no pops); `poseTrackLanding` (the key is REACHED at its time — key the stressed word); `inertialize`, `quinticDecay`, `springDecay`, `smoothSteps` (for MotionLibrary-style plans), `maxAccelSpike` (QA) |
| `Balance.ts` | `rigCOM(pose)` centre of mass of the rig (Winter masses), `supportOf`, `balanceFix` (ankle / hip / step strategy), `counterLean(load)` (jar on the hip → lean away), `reachLean(target)` (reach beyond 72 % → hinge at the hips), `weightShift(keys, t)` (pelvis-first shift with shoulder counter-tilt), `preStepShifts`, `postureSway`, `STANCE_WIDTH` |
| `Gait.ts` | real gait styles (`normal, brisk, stroll, elder, weary, grief, procession, sneak, burdened, limp, jog, run` with real m/s + cadence), `rigGait` (scales to the rig), `auditWalk` (SHUFFLE / GLIDE / SLOW-MO / OVERSTRIDE / SHOULD BE RUNNING), `planWalk + walkAt` (**distance-matched**: starts and stops with the feet together, planted feet slide 0.0000 u — measured), `gaitAngles` (hip/knee/ankle/toe curves, bob, sway, pelvis yaw/drop, arm swing), `legToFoot` (2-bone leg IK for drawn legs) |
| `PoseGraph.ts` | pose-to-pose like a key animator: `poseAt(keys, t)` with timing charts (`slowIn, slowOut, halves, heavy, light, snap…`), breakdown poses, arcs, anticipation, overshoot + settle, moving holds, per-channel **cascade** (hips 0 → torso 2 → head 3 → hands 5 → cloth 8 frames), optional stepped "twos", `holy` guard |
| `Gesture.ts` | `gesturePlan(cues) / gestureAt(plan, t)` — speech gestures `beat, point, offer, present, stop, count, sweep, heart, raise, shrug, cut`: prep → stroke (apex 0.06 s after the stressed word) → hold → retract, chained when < 1.2 s apart, arcs, overshoot; returns `hands, handShape, palmOut, headOffset, lean`; holy = slower, smaller, no overshoot, no `cut`; `cuesFromWords`, `auditGestures` |
| `Crowd.ts` | `crowdAt(i, t, …)` — each person's own breathing (12–20/min), sway, posture, seeded idle events (glance, shift, nod, adjust, touch face, whisper; one every 3–8 s), gaze on the speaker 50–90 %, reactions that SPREAD (own latency 0.15–0.3 s + distance); `stagedCrowd` (rows in depth, never a line) |
| `Interaction.ts` | `worldToRig / rigToWorld`, `reachCheck` (too far → "move N px closer"), `planHandover / handoverAt` (receiver 0.2 s later, grip, release 4–5 frames after), `touchTarget` (hand on a shoulder that moves with the other person), `followerPath`, `DISTANCE` (Hall proxemics) |
| `index.ts` | barrel export |
| `MotionUpgradeTest.tsx` | QA comp: A pop vs smooth (with curve plot) · B gestures on words + centre-of-mass marker · C distance-matched walk with footprints · D crowd with spreading startle |
| `_preview/index.tsx` | stand-alone Remotion entry so the comp renders **without touching Root.tsx** |

**Measured:** naive blend accel spike 59.6 → poseTrack 3.8 · planned walk: planted-foot slide 0.0000 u, ends feet together ·
presets: `hand` overshoot 2.1 % / settles 0.2 s, `holy` 0 % / 0.53 s, `anticipate` dips 7.9 % first · gestures: largest hand
step 24 px/frame (normal), 31 (holy point) — no one-frame jumps.
Render check: `npx remotion render src/engine/motion/_preview/index.tsx MotionUpgradeTest out/mut.mp4` (done at half size, 360/360
frames). AUTO-QA's hook/retention/shot FAILs on that file are expected — it is a test sheet, not a Short (no cuts, no audio).

### How a scene uses it (snippets)

```tsx
import {poseTrack} from '../engine/motion/Inertialize';
import {gesturePlan, gestureAt} from '../engine/motion/Gesture';
import {planWalk, walkAt} from '../engine/motion/Gait';
import {weightShift} from '../engine/motion/Balance';
import {crowdAt} from '../engine/motion/Crowd';

// 1) NO MORE POPS: explicit hand keys, blended from where the hand is
const rHand = poseTrack<[number, number]>([[0, [104, -218]], [T.word('neighbour'), [168, -262]], [T.word('go'), [176, -276]]], t);
<CharacterRig … hands={{l: [-104, -218], r: rHand}} elbowsAtSides roundShoulders />

// 2) A SPEAKER WHO GESTURES ON HIS STRESSED WORDS (1 gesture every 1.5–3 s)
const plan = gesturePlan([{kind: 'shrug', at: T.word('neighbour')}, {kind: 'point', at: T.word('this'), target: [215, -360]},
  {kind: 'offer', at: T.word('do')}], {holy: false});
const g = gestureAt(plan, t);
<g transform={`rotate(${g.lean} ${x} ${y})`}>
  <CharacterRig … hands={g.hands} handShape={g.handShape} palmOut={g.palmOut} headOffset={g.headOffset} elbowsAtSides roundShoulders />
</g>

// 3) A WALK THAT STARTS AND STOPS WITHOUT SKATING (move the figure by wf.x)
const walk = planWalk({t0: T.word('went'), x0: 0, x1: 600, style: 'normal'});
const wf = walkAt(walk, t);              // wf.x = root, wf.l / wf.r = feet (world, lift, pitch), wf.hipBob, wf.lean, wf.armL/R
// until Person takes foot targets (patch P2 below): x = x0 + wf.x * scale, life.stride.k = wf.k, life.stepsPerSec = walk.gait.sps

// 4) WEIGHT SHIFT BEFORE A STEP / WHILE LISTENING
const ws = weightShift([{at: 2.0, to: 'l'}, {at: 5.5, to: 'r', amount: 0.5}], t);   // ws.hipX, ws.lean, ws.headTilt

// 5) BACKGROUND PEOPLE
const c = crowdAt(i, t, {seed: 3, pos: [px, py], speakerLook: 0.5, reactions: [{at: T.word('healed'), origin: [jx, jy], kind: 'lean-in'}]});
<Person … lookX={c.lookX} tilt={c.tilt} headOffset={c.headOffset} turn={c.lookX * 0.5} turnMode="threeQuarter" />
```

---

## (d) WHAT TO DO NEXT (priority order) — proposed patches to shared files

Every patch is OPT-IN with a default that renders **pixel-identical** (check: render 3 old comps — e.g. `MotionLibraryTest`,
`CinematicTest`, one finished video's key frames — before/after and diff the PNGs; must be 0 changed pixels).

1. **P1 · Person.tsx `blend: 'inertial'` prop (fixes the pop bug).** In `trackAt`, when `blend === 'inertial'`, replace "from the
   previous key" with `poseTrack(keys, t, {blend: 0.6})` from `src/engine/motion/Inertialize.ts` for poses, expressions and
   hand targets. ~10 lines. Then CharacterRig passes `blend="inertial"` when its own new prop `smoothBlend` is on. **Highest value.**
2. **P2 · Person.tsx `feet` prop (distance-matched walk).** `feet?: {l: {fwd, lift, pitch}; r: {…}}` overrides `plantedStride(t)`
   so `walkAt()` drives the feet. With it, walks can start, slow, stop and turn without skating. ~15 lines.
3. **P3 · Walk retune (opt-in `WALKS_V2` in MotionLibrary).** Use `rigGait('normal', {match: 'look'})`: 275 u/s @ 1.83 steps/s,
   step 150 u (0.64 × leg) instead of 110 u/s / 61 u. Needs P4 so the robe allows the stride. Show the owner a side-by-side first.
4. **P4 · Robe-stride hem.** Let the hem's lower corners follow the feet (hem ±138 → up to ±185 at full stride, a soft fold line
   from the knee) so a real step length fits under the robe — the single biggest "realism" gain for walking shots.
5. **P5 · Pelvis / shoulder layer.** Split the robe path at the belt: `hipTilt` and `shoulderTilt` (deg) props (from
   `weightShift`) so contrapposto = hips one way, shoulders the other — not a whole-body lean.
6. **P6 · Hand path arcs.** In Person's hand-target blend, bow the path outward by 12 % of the distance (as `Gesture.ts` does) so
   a hand never travels through the shoulder or torso.
7. **P7 · One spring.** Point the 5 spring implementations at `SecondOrder.ts` presets over time (new code first; old code only
   when its video is re-cut).
8. **P8 · Corrective shapes ("smart bones").** Sleeve bunching when the elbow bends > 90°, robe fold at the hip on a bow,
   cheek/neck shape on a head turn — the next rig milestone (Moho/Spine idea).
9. **P9 · Legs mode.** For kilts/short tunics and the walk QA comp: draw legs from `legToFoot()` (knees!). Robed figures keep the hem.
10. **P10 · Root.tsx registration** (coordinator, one line + import):
    `<Composition id="MotionUpgradeTest" component={MotionUpgradeTest} durationInFrames={360} fps={FPS} width={W} height={H} />`
    with `import {MotionUpgradeTest} from './engine/motion/MotionUpgradeTest';` (or keep using the `_preview` entry).

QA tools to add later: a `qa_curves.ts` that runs `maxAccelSpike` on every explicit key track in a scenes file; `auditWalk` +
`auditGestures` inside `qa_all.py` FULL.

---

## (e) RULES FOR CLAUDE — paste into animation-physics / biomechanical-acting / motion-lab

- [ ] Explicit hand/pose keys closer than 0.6 s → use `poseTrack` (never the rig's built-in blend) — it blends from where the hand IS.
- [ ] Key the STRESSED WORD as the moment a pose is REACHED (`poseTrackLanding`, `gesturePlan`), not the moment it starts.
- [ ] Speakers: one gesture phrase every 1.5–3 s, apex on the stressed syllable, held ≥ 0.5 s, chained when < 1.2 s apart;
      run `auditGestures`. Holy figures: `{holy: true}` (slower, smaller, no `cut`, no overshoot).
- [ ] Every walk: `auditWalk(speed, sps)` must print no SHUFFLE/GLIDE/SLOW-MO; starts and stops go through `planWalk` (feet
      together at both ends); move the figure by `wf.x` — never a separate interpolate of x.
- [ ] Anyone carrying, reaching far or leaning: check `rigCOM` over the feet; use `counterLean` / `reachLean` (hinge at the hips
      beyond 72 % of reach) — no one leans past their feet without a step.
- [ ] Weight shifts start at the PELVIS 0.2 s before a step (`preStepShifts`); shoulders counter-tilt.
- [ ] Use the cascade (hips 0 → torso 2 → head 3 → hands 5 → cloth/beard 7–8 frames) for every whole-body pose change (`poseAt`).
- [ ] Hands travel on ARCS (outward bow), never straight lines through the body.
- [ ] Background people: `crowdAt` with a seed per person — no two breathe, blink or react on the same frame; reactions spread
      0.15–0.6 s; listeners look at the speaker most of the time, not at the camera.
- [ ] Two people touching the same thing (hand-over, hand on shoulder, leading): place the contact in WORLD space and convert
      (`worldToRig`, `touchTarget`); run `reachCheck` — fix distance, not arm length.
- [ ] Springs: pick a `SO_PRESETS` feel (`hand`, `handCalm`, `holy`, `head`, `body`, `heavy`, `anticipate`) — no new ad-hoc springs.
- [ ] (audit 2026-12-18) Free arms in a walk swing ≈ 25° in total (±12°), more when faster — feed <Person> with
      `personWalk(rigGait(style), {load})` (Gait.ts; PERSON_ARM_K = 2.4); the built-in ±18 units (≈ ±5°) looks stiff.
- [ ] (audit) A load in one hand (spear, shield, jar, bread) REDUCES arm swing and trunk rotation, shortens the stride and
      bends the trunk a little sideways — `load` 0.3–0.8; the loaded hand still rides the step (a few units), never frozen.
- [ ] (audit) A staff/stick goes forward WITH THE OPPOSITE FOOT and is planted while that foot carries weight (clinical cane
      pattern) — the staff hand swings forward then holds still while its tip is on the ground.
- [ ] (audit) Knock-out: tone is lost within tens of ms (knockout video studies) — no stunned sway; the head snaps from the
      hit 2–4 f, then the body drops in near free fall and tips forward under gravity (`topple`), arms limp.
- [ ] (audit) Reaches and hand moves between rests use `poseTrack`/`poseTrackLanding` (quintic = minimum-jerk, the
      bell-shaped hand speed of real reaches, Flash & Hogan 1985). `follow()` presets with r > 0 jump in velocity when the
      target JUMPS — use them only for targets that move continuously.
- [ ] Still true: `ikLimited` + `elbowsAtSides` + `roundShoulders`, `qa_arm_targets.ts` on every explicit target, reverence guard.

---

## (f) WHAT THE OWNER CAN DO (simple)

1. **Film yourself acting key moments** (2–5 s, phone on a stand at chest height, whole body in frame, side-on for walks,
   front-on for gestures): kneel, stand up, reach for a jar, hand something over, point, a startled step back, walking in and
   stopping. Send the clips and say `/act-it-out` — Claude turns them into real timing for the characters. This is how big
   studios get natural movement (they film reference for nearly every shot).
2. **Approve the walk change**: Claude will show a side-by-side of today's short shuffling step vs a real-length step
   (patch P3 + P4) before using it.
3. **Say yes to P1** (the pop fix) — it changes nothing in old videos and removes jumps in new ones.
4. Optional: allow the hosts `theorangeduck.com` and `chemicalcrux.github.io` in the environment settings so Claude can read
   those animation articles in full next time.
