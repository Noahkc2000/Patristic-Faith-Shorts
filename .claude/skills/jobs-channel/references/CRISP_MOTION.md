# CRISP MOTION — how Jobs-channel characters talk, work, move and emote

The owner's top priority for this channel: movement that is **crisp, believable and never weird**. The reference channel's
biggest weakness is stiff puppet motion (frozen bodies, sliding walks, faces that never act). This file is the standard.
Physics truth comes from the shared skills `animation-physics` + `biomechanical-acting` + `motion-lab` (read their
sections when a beat needs them); this file turns them into rules for this channel's look. All timings at **30 fps**.

## 0. What "crisp" means — and what "weird" looks like
CRISP = clear poses (you could pause on any key and read it) · decisive timing (fast moves fast, holds held) · contrast
(slow-in to a fast action, then a held result) · arcs · contact that sticks (feet, hands, props) · secondary motion that
follows, never leads · a still body that still breathes.

WEIRD (ban list — each one is a QA FAIL):
1. Constant floaty motion (everything drifting at the same speed, nothing ever arrives). 2. Linear tweens on any body part.
3. Sliding feet / hooves (a planted foot moves while it bears weight). 4. Twinning (both arms or both legs doing the same
thing at the same time, symmetric poses). 5. Snaps: a pose changes in 1 frame with no anticipation (except a deliberate
shock "pop" of 2 frames). 6. Jitter: micro-noise > 2 px on a still character. 7. Rubber limbs: arms stretching to reach,
elbows bending backward or up, hands through bodies or props. 8. Mouth flapping (open/close on a beat instead of the real
phonemes), or a non-speaker's mouth moving. 9. Frozen face during a line (no blink, no brow, no eye move for > 2 s).
10. Dead holds: a character perfectly still for > 1.5 s. 11. A head that turns without the eyes leading or without a
blink on a big turn. 12. Weightless loads (a full sack lifted like a pillow). 13. Hanging things wobbling on a sine wave
instead of swinging from what holds them. 14. Everything moving at once (no overlap: the whole body starts and stops on
the same frame).

## 1. Method: pose-to-pose, then physics
1. **Story poses first**: for every beat draw 1–3 KEY poses that alone tell the line (silhouette test: solid black,
   still readable). Strong line of action (a C or S curve through the spine), weight clearly on one leg or both.
2. **Breakdowns** decide the arc between keys (the hand travels on a curve, the head dips on a turn).
3. **Timing** from the table below; transitions are springs (`springTo` / `keyedSpring` in `src/utils/organicPhysics.ts`),
   never linear. Default spring for poses: stiffness 180–220, damping 16–18, mass 0.5–0.6 → ~6–10 frames to arrive with a
   5–8 % overshoot.
4. **Overlap**: start the hips first, then chest (+1–2 f), head (+2–3 f), arms (+3–4 f), hands (+5–6 f), tail/ears/cloth
   (+4–8 f) — `cascade()` does this. Everything also STOPS in that order.
5. **Alive holds**: on a held key, keep breathing (3.5 s cycle, chest 1–1.5 %), a blink every 2–5 s, eye darts every
   1–2 s, a weight shift every 4–6 s (`microIdle`, `blink`, `weightShift`). Never more than ±2 px of idle noise.

## 2. Timing chart (30 fps)
| Action | Anticipation | Action | Overshoot / settle | Notes |
|---|---|---|---|---|
| Head turn (small < 20°) | — | 4–6 f | 3 f | eyes lead by 2–3 f |
| Head turn (big > 20°) | 2 f dip | 6–9 f | 4–6 f | BLINK during the turn |
| Point / gesture | 3–4 f pull-back | 4–6 f | 5–8 f settle, hold ≥ 15 f | peak lands ON the stressed syllable |
| Shrug | 3 f | 5 f up | hold 8–12 f, 6 f down | shoulders AND brows |
| Nod (agree) | — | 2 nods × 6 f | 4 f | down beat on the stressed word |
| Shock / startle | 2–3 f squash (eyes close) | 2–3 f pop | 8–12 f settle | hair/ears/tail lag 3–5 f |
| Sigh / slump | 6 f inhale (rise) | 10–14 f fall | 8 f | lids lower first |
| Sit down | 6 f (look, reach back) | 10–14 f | 4–6 f squash on the seat | hips lead, hands find the seat |
| Stand up | 6 f (lean forward over feet) | 10–12 f | 4 f | nose over toes BEFORE the lift |
| Pick up light object | 4 f reach | 6 f | 3 f | eyes on object first |
| Pick up heavy object | 8–10 f (squat, grip, brace) | 14–20 f slow start, faster middle | 6–8 f | knees bend, back straight, object close to body |
| Throw / strike / hammer | 8–12 f wind-up | 3–5 f | impact hold 2–3 f, recoil 6–8 f | smear/motion blur on the fast frames |
| Walk (adult) | weight shift 4 f | 24 f per cycle (12 per step) | stop: 6 f overshoot | see §5 |
| Run | lean 4 f | 16 f per cycle | stop: 10–14 f skid/settle | |
| Quadruped walk | — | 32–40 f per cycle (donkey/ox slower 40–48) | | 4-beat: LH → LF → RH → RF |
| Expression change | — | 4–8 f | 6–10 f | brows first, then lids, then mouth |
| Blink | — | close 2–3 f, open 4–6 f | | thoughts change → blink |

## 3. Talking (dialogue and listening)
- **Mouths**: Rhubarb visemes from the real audio (`tools/lipsync.sh`) → A–H, X. Hold each shape ≥ 2 frames; M/B/P frames
  fully CLOSED; vowels open by the line's energy; ends of phrases close (X) within 3 frames. Only the speaking character's
  mouth moves, only during their quoted words. The narrator never moves a character's mouth.
- **The face leads the line**: the expression change starts 4–8 frames BEFORE the words (the thought comes first).
- **Accent beats**: 1 head accent (a 2–4° nod or tilt, 6 f) per stressed word; 1 hand gesture per 1.5–3 s peaking on the
  stressed syllable, then a recovery toward rest. Questions = palm up + brow raise; statements = small down-beat;
  refusals ("Not my load.") = chin up, eyes look AWAY, no hand.
- **Eyes**: look at who they talk to; break eye contact on thinking (eyes up-left/right for 10–20 f); look back on the
  key word. Saccade = 1–2 f snap, then hold 25–60 f.
- **Listeners act**: small nods, a blink on the speaker's key word, a 4-frame reaction AFTER the cause (0.15–0.4 s late),
  weight shift. Never a frozen listener.
- **Animals talking**: same rules; jaw hinges at the back of the mouth (not a flapping beak/lip); ears and brows do most
  of the acting.

## 4. Faces (expression building)
Build every expression from **brows → lids → mouth → head → body**, in that order of priority:
| Emotion | Brows | Lids | Mouth | Head / body |
|---|---|---|---|---|
| Content | relaxed, level | soft, 20 % lowered | slight up-curve | loose shoulders, slow breath |
| Proud / smug | one raised, outer up | 35 % lowered | closed, one corner up | chin up, chest out |
| Worried | inner ends UP | open | small, tight | shoulders lift, hands near body |
| Afraid | both up, pulled together | wide, whites showing | open, corners back | pull back, weight off the front foot |
| Sad / tired | inner up, outer down | heavy, 40–50 % | corners down | head drops, spine curls, slow blinks |
| Angry / stern | lowered, pulled together | narrowed | pressed or square | lean in, still, fists or flat hands |
| Surprised | high, round | wide | open O / small o | small recoil, 2-frame pop |
| Realisation | rise slowly over 10–15 f | open after a blink | slight part | stillness, then one exhale |
| Shame | inner up | down-cast eyes | pressed | head turns away, shoulders in |
| Joy | lifted | lower lids push up (smiling eyes) | open smile | bounce, arms free |
Rules: asymmetry only for smug/skeptic/doubt; a real smile includes the eyes; expressions hold ≥ 0.6 s; a change of
emotion always passes through a beat (blink, breath, look away). Animals: ears = brows (forward = interest, back = fear/
anger, droop = sad), tail = mood speed.

## 5. Moving
- **Weight shift first**: before any step the pelvis moves over the standing foot (4 f), the spine counter-tilts.
- **Walk (biped, 24 f)**: contact (f0) → down (f3, lowest, knee bent) → passing (f6) → up (f9, highest) → contact (f12),
  mirrored. Hips bob TWICE per cycle (2–4 % of height), shoulders counter-rotate the hips, arms swing opposite the legs
  (elbow trails), the head stays steadier than the hips. **Planted feet**: the contact foot does not move in world space
  until heel-off (`plantedStride`, `walkTravel` in `src/engine/PhysicsEngine.ts`). Travel speed = stride length ÷ cycle
  time (an adult ≈ 1.3–1.4 m/s). Personality: tired = longer contact, lower up; proud = high up, small bob; sneaky = long
  holds on toes.
- **Run (16 f)**: flight phase, forward lean, bigger arm swing, squash on contact (non-heroic characters only).
- **Turns**: eyes → head (+2 f) → chest (+3 f) → hips → feet (step around); never pivot the whole drawing as one piece.
- **Stops**: one extra half-step or a lean past balance and back (overshoot 6–8 f).
- **Quadrupeds** (`quadrupedGait`): walk = 4-beat lateral sequence (left hind, left fore, right hind, right fore); the
  head nods down when a fore hoof lands; the spine flexes slightly; hooves plant; heavy animals (ox, donkey) 40–48 f per
  cycle with lower bounce. Trot = diagonal pairs. Never move a quadruped's legs as stiff pendulums.
- **Loads**: a loaded body is lower, slower (cycle +25 %), wider stance, short steps, head forward; knees wobble before
  failing (a donkey's legs shake: 2 px tremor at 8–10 Hz ONLY in the legs, growing).
- **Falls / collapses** (all ages): knees buckle first (6 f), body sinks, a soft bounce (impactSquash small), dust puff,
  then stillness held with sound — no injuries shown.

## 6. Working (hands that really do the job)
Load the shared `tool-handling` skill (TOOL_CARDS) every time a hand touches a tool, rope, load or animal.
- Place the object in the world FIRST, then compute both hand targets FROM the object (grip points), then solve the arms
  with IK limits. Size tools to the HANDS, not the head.
- The body drives the stroke: a hammer swing starts at the hips; sawing rocks the shoulders; typing moves fingers + a tiny
  head bob; lifting = squat, grip, brace (2 f still), lift with legs.
- Effort reads through timing: slow wind-up, fast action, a 2–3 f hold at impact, recoil. Add the sound ON the impact frame.
- Two hands do DIFFERENT things (one steadies, one works); never a mirrored pair.
- Contact: fingers wrap handles (grip layering: object over palm, fingers over object); a hand on a table rests ON the top
  surface with a contact shadow.

## 7. Secondary motion (the "alive" layer)
Ears, tails, manes, hair, scarves, aprons, bells, ropes, reins, tags: simulated with `chainAt` (`src/engine/VerletChain.ts`)
or the `<VerletRope>` family (`src/engine/MotionLab.tsx`) driven by what holds them — never a free sine wiggle. They lag
2–8 f and settle with damping. Bells ring on the swing's peak. Cloth follows the body with `clothWave` base-to-tip.

## 8. Speed, blur and frame rate
Render 30 fps on ones (smooth), with deliberate holds for crispness. `<SubframeBlur>` only on moves faster than ~40 px/f
(throws, whips, falls). Camera moves follow the action (a pan leads a walker by 10 % of the frame) and never fight it.

## 9. Checks for EVERY draft
Automated: `python3 tools/qa_motion.py draft.mp4 --plot out/qa/<video>_motion.png` (pops, un-eased moves, jitter,
one-frame snaps, frozen subjects) · the `code_check` hook on every scene edit (Math.random, linear easing, unreachable
hand targets) · the arm-target check (`npx tsx tools/qa_arm_targets.ts` once the Jobs rig exposes targets).
By eye (full-size stills + a 2-fps sheet + one real-time watch per scene): run the §0 ban list item by item; feet locked
on every contact frame; every hand touching what it holds; mouths only on the speaker; every hold has breath + blink;
every big action has anticipation and a settle; nothing twins.
Fix → re-render only the changed frames → check again. Add every owner correction to `../LESSONS.md`.

## 10. The owner's own reference (best accuracy)
For key actions (a tired worker sitting down, a proud refusal, a heavy lift) the owner can film himself on a phone →
`python3 tools/ref_motion.py clip.mp4 --name <beat> --sheet …` → `refAt()` drives the rig with real timing and arcs
(`/act-it-out`). Use it for the 1–2 most important acting beats of each Short.
