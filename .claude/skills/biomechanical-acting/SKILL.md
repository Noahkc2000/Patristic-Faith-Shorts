---
name: biomechanical-acting
description: Enforces realistic human body biomechanics, center-of-gravity physics, multi-joint limb arcs, and FACS-accurate facial expression timing in Remotion.
---

# Biomechanical Character Acting & Facial Physics Standard

## WHAT TO DO (ten lines)
1. Move the hips first, then the shoulders. (section 2)
2. Start each joint later than the one above: 0, +2, +4, +6 frames. (section 2)
3. Wind up an arm gesture 3 to 5 frames the other way. (section 2)
4. Send hands on arcs, never straight lines. (section 2)
5. Overshoot 5 to 8 % and settle; none on holy figures. (section 2)
6. Change the face 4 to 8 frames before a character's OWN line. (section 1)
7. Snap the eyes, then hold; blink on a head turn over 20 degrees. (section 1)
8. Never `Easing.linear` on a limb or a face.
9. Name ONE leading part for each important move and give it one in-between pose that is not halfway. (the 2026-12-24 section)
10. Check with `npx --yes tsx tools/qa_biomech.ts` and the sheets `BioBodyTest` and `BioFaceTest`.

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

Never use `Easing.linear` or simultaneous rigid transforms on character limbs or facial features. Every motion must obey human anatomy, inertia, and staggered timing.

## 1. Facial Muscle Physics & Micro-Expressions (FACS Timing Rules)
Human facial muscles are small, fast, and non-linear. Enforce these exact frame timings (at 30fps):
- **Brow & Forehead (`corrugator` / `frontalis`):**
  - Reaction speed: `3–5 frames` (`100–160ms`) to peak tension; `12–18 frames` to relax.
  - **Asymmetry Rule:** During skepticism, sorrow, grief, or deep questioning, offset the left and right inner eyebrows by `1.5px–3px` vertically and `2–4 degrees` in tilt. Symmetrical expressions look artificial.
  - **Brow-Eye Coupling:** When brows furrow down (anger/focus), upper eyelids must drop `15–20%`. When brows lift (wonder/shock), upper eyelids open `10–15%` wider exposing slight upper sclera.
- **Eyelid & Blink Biomechanics:**
  - **Asymmetric Close/Open:** Eyelids snap shut fast (`2–3 frames`) and open slower (`4–6 frames`) with an ease-out curve.
  - **Blink-on-Turn Rule:** Humans almost always blink during a rapid head turn (`>20 degrees`) to reset visual focus. Trigger a blink at frame 2 of any quick head turn.
  - SEE ALSO 2026-12-24 (face-acting/references/EYES_AND_SPEECH.md "Eyes"; measured holds run from about 0.3 to 1.5 s; listening eyes also move after 9 frames): **Saccadic Eye Darts:** Eyes never glide smoothly between targets unless tracking a moving object. Eye shifts must snap in `1–2 frames` with a slight `0.5px` overshoot, followed by a `25–60 frame` stillness hold.
- **Jaw, Lip & Cheek Mechanics:**
  - **Jaw Pivot Physics:** The jaw rotates from the temporomandibular joint (below the ear), not a vertical slide. Rotate `0°` to `14°` downward while translating `1–2px` back.
  - REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Mouth while talking"; the narrator's loudness is not the character's speech: a mouth moves only on the character's OWN words): **Audio-Driven Head & Jaw Coupling:** Drive subtle vertical head nods (`±1.5°`) and jaw openness directly from voiceover RMS amplitude (`useAudioData`), delayed by `1 frame` behind the audio transient.
  - **Micro-Expressions Before Dialogue:** Characters show emotion on their face **4–8 frames BEFORE** speaking a line (e.g., brows knit or lips press together right before a hard truth).

## 2. Full-Body Biomechanics, Center of Gravity & Limb Arcs
- **Center of Gravity (Pelvis/Hips First):** All full-body movements initiate from the hips/pelvis (`root`), never the shoulders or head.
  - Before standing, stepping, or turning, shift the hip X-position toward the supporting leg over `5–7 frames`.
  - **Spine Counter-Balance:** When the hips shift left, the upper torso tilts `2°–4°` right to keep the head balanced over the base of support.
- **Successive Breaking of Joints (Staggered Limb Chains):**
  Never rotate shoulder, elbow, and wrist on the same frame. Stagger joint impulses by `2–3 frames` down the kinetic chain:
  1. **Torso/Shoulder initiates** (`Frame 0`)
  2. **Upper Arm follows** (`Frame +2`, `stiffness: 140, damping: 15`)
  3. **Forearm/Elbow unfolds** (`Frame +4`, `stiffness: 120, damping: 13`)
  4. **Wrist & Fingers settle** (`Frame +6`, `stiffness: 100, damping: 11`)
- **Curved Motion Arcs:** Hands and heads must travel along natural parabolic or elliptical arcs—never straight diagonal lines between two poses. Add a slight vertical arc offset (`sin(progress * Math.PI) * arcHeight`) to all arm gestures.
- **Anticipation, Overshoot & Settle:**
  - SEE ALSO 2026-12-24 (animation-physics/references/01_BODY_MECHANICS.md "Part A — The 15 laws of believable motion"; for a WHOLE-BODY action the wind-up grows with the action; this line is the value for an ARM GESTURE): **Anticipation (`3–5 frames`):** Before pointing, raising a hand, or lunging forward, pull the limb `10–15%` in the *opposite* direction.
  - SEE ALSO 2026-12-24 (body-language/references/GESTURE_TIMING.md "Gesture timing (src/engine/motion/Gesture.ts)"; a gesture takes its overshoot from Gesture.ts; holy figures: none): **Overshoot (`2–3 frames`):** Pass the target angle by `5–8%`.
  - **Damped Settle (`6–10 frames`):** Settle into the hold pose while secondary cloth/robe/hair layers continue oscillating for `4–6 extra frames`.

## 3. Core Pose & Stance Library Rules
Maintain grounded anatomical silhouettes across all stances:
- **Contraposto Idle (Standing):** Never stand with locked symmetrical knees and parallel shoulders. Angle the pelvis `3°`, counter-angle shoulders `-3°`, place weight on one leg, and subtly shift weight every `120–180 frames` (`4–6s`).
- **Walk & Run Cycles:**
  - **Walk (`24 frames` per full 2-step cycle at 30fps = a HURRIED walk; a calm walk is 32 to 38 frames a cycle, 16 to 19 a step. Christian channel, 2026-12-19: plan every walk of more than two steps with `planRoute`, src/engine/motion/Locomotion.ts):** Include clear Contact, Down (lowest hip point, knee bend), Passing, and Up (highest hip point) poses. Arms swing in strict opposition to legs (`left leg forward = right arm forward`).
  - **Run (`16 frames` per cycle):** Include a `2–3 frame` airborne suspension phase where both feet leave the ground, forward torso lean (`12°–18°`), and tighter elbow bend (`~75°`).
- REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): **Sitting & Kneeling:** Compress hip height smoothly (`10–14 frames`), hinge torso forward `15°–20°` during descent to keep center of gravity over the feet/knees, then straighten spine once seated. (10 to 14 frames is the fast middle part alone.)
- **Flinch, Recoil & Fall:**
  - **Flinch (`4 frames`):** Rapid shoulder hunch upward (`+8px`), chin tuck down, elbows pull inward to protect torso, eyes snap shut.
  - STILL TRUE, one detail changed 2026-12-24 (see animation-physics/references/01_BODY_MECHANICS.md "Part A — The 15 laws of believable motion"; at most 5 %, none on holy figures): **Stumble/Fall:** Hips drop first (`gravity acceleration: frame^2`), arms windmill upward for balance, and body impacts with a `3-frame` squash compression + camera micro-shake.

---

## How this fits this repo (added by Claude, 2026-12-09 — the owner's rules above are unchanged)
- **Applies to:** every character animation on BOTH channels (Christian Shorts, Stickman, long-form). Load it together with
  `.claude/skills/animation-physics/` (physics) and the channel skill (look + rules).
- **Where it lives in code:** Christian channel → `src/engine/FacialActingController.tsx` (`ActingPerson`: brows, lids, eyes,
  jaw, head) and `src/engine/CharacterRig.tsx` / `src/utils/organicPhysics.ts` (pelvis-first weight shift, joint stagger,
  arcs, anticipation/overshoot/settle, cloth follow-through). Stickman channel → its own rig in `src/stickman/`. New behaviour
  is added as an opt-in setting or ON for new videos only, so finished videos never change when re-rendered (shared-tool rule).
- **Reverence guard still wins:** holy figures (Christ, the Theotokos, saints, angels) get NO squash on falls/impacts, no
  flinch/windmill/stumble comedy, and their brow asymmetry stays inside the `holy` guard (inner brows never below level).
- **Rig arm limits still win:** the 2D `<Person>` arms stay `ikLimited` (shoulder ≤ 60° except BIG_POSES, elbows down,
  0–145° bend); the joint stagger and overshoot are applied to the TARGETS, never past these limits.
- **Voice coupling:** on the Christian channel the narration is the narrator's voice — audio-driven nods/jaw apply to a
  character only while THEIR OWN quoted words play (the mouth source in a new video is `says=`, face-acting); listeners get reactions + idle life.
- **Pre-render check (add to every audit):** brows peak in 3–5 frames · blinks close faster than they open · a blink on every
  fast head turn > 20° · eyes snap, then hold · the face changes 4–8 frames before a character's line · pelvis moves before
  shoulders · no limb chain moving on one frame · hands on arcs · standing figures in contrapposto with a weight shift every 4–6 s.

## How to use it in code (built 2026-12-09)
- **Hooks:** `src/hooks/useBiomechanics.ts` — pure functions of the frame (spring / interpolate / seeded random / noise2D):
  `useStaggeredChain(frame, fps, trigger, cfg)` → `[shoulder, elbow, wrist, cloth]` (2 f apart, springs 140/15 · 120/13 ·
  100/11 · 80/9, 12 % anticipation, ~7 % overshoot) · `useGestureArc(...)` (a hand on a curved, staggered path + the torso's
  lead) · `useFacialPhysics(frame, fps, emotion, isSpeaking, audioAmplitude, opts)` (FACS brows, asymmetry, lid coupling,
  2/5-frame blinks, blink-on-turn, saccades, jaw 0–14° one frame behind the voice, ±1.5° nods, `.apply(face)` for the rig) ·
  `useBodyBalance(frame, fps, stance, trigger, opts)` (contrapposto, breathing ±1.5 %, action envelope, REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; a calm walk is 16 to 19 frames a STEP): walk 24 f, run 16 f,
  kneel/sit, flinch, fall + impact frame) · `useVoiceRms(src, fps)` (the one React hook: voice RMS per frame).
- **In scenes:** `<CharacterRig emotion="skeptical|grief|awe|resolve|shock" pose="contraposto|walk|kneel|gesturePoint|flinch"
  actionAt={T.word} />` (plus `pointAt`, `pointHand`, `speaking` + `voiceAmp`, `turns`, `lines`). Leaving `emotion` and these
  poses out renders exactly as before. In this mode the emotion no longer chooses arm poses by itself.
- **QA:** `npx --yes tsx tools/qa_biomech.ts` (every frame timing above, numerically) · compositions `BioBodyTest` and
  `BioFaceTest` (src/engine/BiomechanicsTest.tsx) for full-size stills.
- **Known limits of the 2D rig:** no separate pelvis/shoulder bones, so contrapposto = the body leaning over the weight foot
  with a head counter-tilt; the shoulder hunch of a flinch = the head sinking 8 px; the jaw's backward slide has no rig control
  (the mouth opening carries it); the run cycle is numbers only (robed figures don't run on screen).

## Our 2D rig specifically (owner-approved 2026-12-11)
Arms in a flat front view and faces with beards have their own rules: `.claude/skills/animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` (`elbowsAtSides`, `tools/qa_arm_targets.ts`, `withCleanBeard`, expressions that fit the line).

## 2026-12-18 PRO UPGRADE — the code behind these rules
`docs/research/2026-12-18_UPGRADE/00_MASTER_GUIDE.md` (also `/pro-animation`). The staggered joint chain and anticipation/overshoot/settle are in `poseAt` (`src/engine/motion/PoseGraph.ts`). Pelvis-first shifts: `weightShift` / `preStepShifts` (`Balance.ts`). Speech gestures with McNeill phases (prep → stroke ON the stressed word → hold ≥ 0.5 s → retract): `gesturePlan` + `gestureAt`, checked by `auditGestures` (`Gesture.ts`). FACS timing, blinks and saccades: `makeFaceLife` (`src/engine/face/`). Pops between poses: `life.poseBlend:'inertial'`.

## 2026-12-17 MASTERY 2 — arms, mannerisms, measured timing
Load `.claude/skills/body-language/` with this skill. It MEASURED these rules on CMU motion capture and added the code:
shoulders that rise with the arm and resting hands at the sides that are never mirror twins (`arms: 'real'`), arms behind
the back (`armsBehind`), self-adaptor mannerisms on every listener and crowd member (`mannerismPlan` / `mannerismAt`,
nobody in sync), one-hump gesture strokes (`gesturePlan(…, {fluid: true, asym: true, partial: true})`), look turns with the
chest at ~52 % and the hips at ~42 % of the head, and minimum-jerk reaches of 0.5–0.9 s (`lookTurn`, `reachAt`).
Numbers and sources: docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md.

## 2026-12-24: what newer evidence adds (the owner's rules above are unchanged)
- **A stagger alone does not give weight.** Shifting each part's start by a frame or two gives overlap only at the END of
  a move, and often a hitch. Weight comes from the body changing SHAPE on the way: the spine bends away from the direction
  of travel, head and arms trail. So keep the stagger of section 2, and add: every important move names ONE leading part
  (it may lead by 10 frames or more) and has one in-between pose that is not halfway between its two ends (Keith Lango,
  2009; Lighthouse Studios on The Cuphead Show!, 2022; strong).
- **Standing still is mostly still.** People watched standing kept one attitude about 30 s (93 % under a minute); between
  changes the trunk and legs hardly move while head, eyes and hands do (J. W. Smith, early 1950s; certain, as counted). The
  rig's weight shift every 4 to 6 s is a small sway and stays; a real change of the supporting leg belongs to the story,
  not to a clock, and not inside a shot of 3 to 5 s.
- **A slow walk does not twist.** Below about 0.5 m/s the chest nearly follows the hips and the arms do not swing one
  against the other (gait review, 2021; strong). A solemn or processional walk keeps the arms nearly still.
Sources and what is not known: docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md.

## HONEST LIMITS
- The rig's own limits (no separate hip and shoulder bones, a flinch that is only the head sinking, a jaw that cannot slide
  back, no robed figure has ever run on screen) are listed under "How to use it in code" above.
- The frame counts above are the owner's standard and were not measured on our own figures; where a later, measured table
  exists (walks, sitting, kneeling, blinks) the lines above carry a pointer to it.
