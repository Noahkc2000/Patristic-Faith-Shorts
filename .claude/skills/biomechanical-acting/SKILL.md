---
name: biomechanical-acting
description: Enforces realistic human body biomechanics, center-of-gravity physics, multi-joint limb arcs, and FACS-accurate facial expression timing in Remotion.
---

# Biomechanical Character Acting & Facial Physics Standard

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
  - **Saccadic Eye Darts:** Eyes never glide smoothly between targets unless tracking a moving object. Eye shifts must snap in `1–2 frames` with a slight `0.5px` overshoot, followed by a `25–60 frame` stillness hold.
- **Jaw, Lip & Cheek Mechanics:**
  - **Jaw Pivot Physics:** The jaw rotates from the temporomandibular joint (below the ear), not a vertical slide. Rotate `0°` to `14°` downward while translating `1–2px` back.
  - **Audio-Driven Head & Jaw Coupling:** Drive subtle vertical head nods (`±1.5°`) and jaw openness directly from voiceover RMS amplitude (`useAudioData`), delayed by `1 frame` behind the audio transient.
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
  - **Anticipation (`3–5 frames`):** Before pointing, raising a hand, or lunging forward, pull the limb `10–15%` in the *opposite* direction.
  - **Overshoot (`2–3 frames`):** Pass the target angle by `5–8%`.
  - **Damped Settle (`6–10 frames`):** Settle into the hold pose while secondary cloth/robe/hair layers continue oscillating for `4–6 extra frames`.

## 3. Core Pose & Stance Library Rules
Maintain grounded anatomical silhouettes across all stances:
- **Contraposto Idle (Standing):** Never stand with locked symmetrical knees and parallel shoulders. Angle the pelvis `3°`, counter-angle shoulders `-3°`, place weight on one leg, and subtly shift weight every `120–180 frames` (`4–6s`).
- **Walk & Run Cycles:**
  - **Walk (`24 frames` per full 2-step cycle at 30fps = a HURRIED walk; a calm walk is 32 to 38 frames a cycle, 16 to 19 a step. Christian channel, 2026-12-19: plan every walk of more than two steps with `planRoute`, src/engine/motion/Locomotion.ts):** Include clear Contact, Down (lowest hip point, knee bend), Passing, and Up (highest hip point) poses. Arms swing in strict opposition to legs (`left leg forward = right arm forward`).
  - **Run (`16 frames` per cycle):** Include a `2–3 frame` airborne suspension phase where both feet leave the ground, forward torso lean (`12°–18°`), and tighter elbow bend (`~75°`).
- **Sitting & Kneeling:** Compress hip height smoothly (`10–14 frames`), hinge torso forward `15°–20°` during descent to keep center of gravity over the feet/knees, then straighten spine once seated.
- **Flinch, Recoil & Fall:**
  - **Flinch (`4 frames`):** Rapid shoulder hunch upward (`+8px`), chin tuck down, elbows pull inward to protect torso, eyes snap shut.
  - **Stumble/Fall:** Hips drop first (`gravity acceleration: frame^2`), arms windmill upward for balance, and body impacts with a `3-frame` squash compression + camera micro-shake.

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
  character only while THEIR OWN quoted words play (Rhubarb visemes stay the mouth source); listeners get reactions + idle life.
- **Pre-render check (add to every audit):** brows peak in 3–5 frames · blinks close faster than they open · a blink on every
  fast head turn > 20° · eyes snap, then hold · the face changes 4–8 frames before a character's line · pelvis moves before
  shoulders · no limb chain moving on one frame · hands on arcs · standing figures in contrapposto with a weight shift every 4–6 s.

## How to use it in code (built 2026-12-09)
- **Hooks:** `src/hooks/useBiomechanics.ts` — pure functions of the frame (spring / interpolate / seeded random / noise2D):
  `useStaggeredChain(frame, fps, trigger, cfg)` → `[shoulder, elbow, wrist, cloth]` (2 f apart, springs 140/15 · 120/13 ·
  100/11 · 80/9, 12 % anticipation, ~7 % overshoot) · `useGestureArc(...)` (a hand on a curved, staggered path + the torso's
  lead) · `useFacialPhysics(frame, fps, emotion, isSpeaking, audioAmplitude, opts)` (FACS brows, asymmetry, lid coupling,
  2/5-frame blinks, blink-on-turn, saccades, jaw 0–14° one frame behind the voice, ±1.5° nods, `.apply(face)` for the rig) ·
  `useBodyBalance(frame, fps, stance, trigger, opts)` (contrapposto, breathing ±1.5 %, action envelope, walk 24 f, run 16 f,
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
