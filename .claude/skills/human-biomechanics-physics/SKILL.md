---
name: human-biomechanics-physics
description: JOBS CHANNEL ONLY — the physics and body-mechanics engine for working people, so labour never looks floaty or robotic. Weight and centre of gravity under light / medium / heavy / crushing loads (spine curve, hip counter-balance, knee bend, shoulder dip for carrying, lifting, pushing, pulling), action → reaction (anticipation, peak-force impact frame, recoil and vibration, follow-through: head lag, elbow swing, breath, exhaustion slump), and the concrete spring (mass/stiffness/damping) and cubic-bezier presets heavyLift, exhaustedWalk, hammerStrike, wristFlick, chiselTap, flinch, slip, recoil, coughingFit — mapped to src/jobs/engine/presets.ts and the Jobs rig. Load it for every Jobs scene with a body doing work; it adds to the shared animation-physics / biomechanical-acting / tool-handling skills.
---

# Human Biomechanics & Physics — working bodies (Jobs channel)

The owner is a beginner: explain in plain words. This skill is the WORK-SPECIFIC layer on top of the shared physics
skills (borrow them, don't repeat them): `animation-physics` (joint limits, 04 HOLDING AND CARRYING), `biomechanical-
acting` (timing, FACS faces, pelvis-first shifts), `tool-handling` (hands computed FROM the tool), `motion-lab`
(phone reference → rig; `tools/qa_motion.py`). Code: **`src/jobs/engine/presets.ts`** (springs, curves, load classes)
and **`src/jobs/engine/commands.ts`** (the commands that use them). Rig: `src/jobs/rig/Human.tsx` (`Pose`, `ArmT`,
`armTo`, `palm` grips, `hold`).

Units: Jobs rig, 1 adult head = 100 rig units; an adult is `heads` 6.1–6.4 hh = 610–640 units (≈ 1.75 m; the drawn head is 1.16 hh, so ≈ 5.3 real heads — owner 2026-12-13, more realistic) → **≈ 360 rig units per metre**. Size tools and loads to the HANDS (hand ≈ 62 units ≈ 18 cm).
Real numbers below are human numbers; convert with that.

---

## 1. Weight and centre of gravity
**The one law:** the body's centre of mass (CoM) + the load's CoM must stay over the feet (the base of support). Every
posture change under load is the body moving its own mass to balance the load's. If the combined CoM would leave the
feet, the worker must step, brace or fall.

### 1.1 Load classes (presets.ts `LOAD`, used by `/walk-heavy`, `/haul-load`)
| Class | Real load | Trunk lean | Hips sink | Steps/s | Stride | Hip bob | Breath | Tells |
|---|---|---|---|---|---|---|---|---|
| none | — | 3° | 0 | 1.9 | 1.0 | 1.0 | 1.0 | free arm swing |
| light | < 5 kg (lantern, nails) | 4° | 0.01 hh | 1.85 | 0.95 | 1.0 | 1.1 | swing barely reduced |
| medium | 10–25 kg (bucket, hod, toolbox) | 9° | 0.04 hh | 1.6 | 0.8 | 1.2 | 1.35 | free arm out a little |
| heavy | 25–50 kg (coal sack, crate) | 15° | 0.08 hh | 1.35 | 0.62 | 1.35 | 1.6 | short steps, knees never straight, head down |
| crushing | > 50 kg (hauling rope, quarter of beef, 2-man stretcher end) | 22° | 0.13 hh | 1.1 | 0.45 | 1.5 | 2.0 | wide stance, shuffle, stops to re-set grip |
Real walking: 1.3–1.4 m/s free, ≈ 1.8 steps/s; loaded 0.8–1.1 m/s; crushing 0.4–0.6 m/s.

### 1.2 Where the load is decides the counter-balance
| Load position | Body answer | Rig |
|---|---|---|
| **In front** (crate, barrow, child) | upper body leans **BACK**, hips forward, elbows bent, load against the belly | `carry: 'twoHands'` → lean = −0.35 × class lean |
| **On the back** (sack, pack, hod, climbing boy's brushes) | trunk leans **FORWARD** over the hips, hands up at the shoulder straps/neck of the sack | `carry: 'back'`, lean × 1.2 |
| **On one shoulder** (beam, ladder, sack on shoulder) | lean slightly forward, sway a little toward the load, same-side hand steadies it, free arm swings | `carry: 'shoulder'` |
| **In one hand** (bucket, lamp, toolbox) | the loaded shoulder DROPS, trunk leans **AWAY** from the load, the free arm goes OUT to balance | `carry: 'oneHand'` (sway away, `armOut`) |
| **Two buckets / a yoke** | upright, short steps, buckets swing out of phase with the step | pendulum on the buckets (`chainAt`) |
| **Overhead** (holding a beam up, a sail yard) | elbows locked or nearly, ribcage lifts, lower back arches a little, knees soft | arms `down` ≈ −0.9, lean −4 |
| **Pulling** (rope, harness, sledge) | lean INTO the direction of travel, 20–45° the heavier it is, rear leg drives, rope at the chest/shoulder | `/haul-load pull` |
| **Pushing** (cart, barrow, capstan bar) | lean into it 20–35°, arms nearly straight, rear leg extended behind, head up to see | `/haul-load push` |

### 1.3 Lifting from the ground (three tells of real weight)
1. **Set-up**: feet around the load, hinge at the hips + bend the knees, back flat (light loads: a stoop is fine).
2. **Break-free**: nothing moves for 3–6 frames while the body tightens (shoulders shrug, breath held, face strains) —
   the load "sticks". Use `heavyLift` (slow start, ζ≈0.91, no bounce).
3. **Drive**: legs straighten first, THEN the back comes up (hips lead), the load rises close to the body; an exhale
   or grunt on the drive. The heavier the load, the later the arms bend.
Put down = the reverse, slower at the end (control), and a 2-frame settle of the load (`impactSquash` small).

### 1.4 Balance on unstable footing (ships, beams, ice, ladders)
Knees soft, feet wider than the hips, arms slightly out, the head stays level while the body rocks beneath it (the head
is stabilised: counter-rotate it against the sway). On a moving deck the body leans INTO the deck's tilt with a 4–8 f lag
(`seaPath`/`buoyancy` for the deck; the worker's lean = −deckAngle × 0.7, delayed). Three-point contact on ladders and
rigging (`/climb-ladder`: one limb moves at a time).

## 2. Action → reaction (every work action has these phases)
| Phase | Frames @30 | What happens | Curve / spring |
|---|---|---|---|
| **Anticipation** | 10–15 % of the action (heavy tools 12–18 f, taps 2–3 f) | wind up AWAY from the target, body coils (lean back, rotate), breath IN | `windUp` (fast start, long hang) |
| **Loaded hang** | 1–3 f | the top of the wind-up holds — the viewer reads the coming force | hold |
| **Action / strike** | 4–6 f heavy swing, 2–3 f tap | ACCELERATES INTO CONTACT — fastest on the impact frame, never eased out before it | `strike` [0.55,0,0.85,0.5] |
| **Impact (peak force)** | 1–2 f contact hold | the tool stops dead; blink/squint; chips/sparks spawn; camera micro-shake on big hits | `impactBlink`, `ImpactBurst` |
| **Recoil / vibration** | 4–8 f | the tool rebounds (anvil: a lot, stone: a little, wood: almost none — it bites); the ring runs up the haft into the hands and shoulders | `hammerStrike` spring (ζ≈0.27) via `springImpulse` |
| **Follow-through** | 6–12 f | head keeps going 2–3 f after the body; elbows swing past; the free hand settles last; cloth and hair lag 2–5 f | cascade: pelvis 0 → torso +2 → head +3 → arms +4 → cloth +5 |
| **Recover** | 10–20 f | tool lifts back to ready; breath OUT (grunt 1–2 f after impact); weight resets | `recover` |
Rebound by surface (restitution feel): anvil 0.5–0.7 (hammer bounces — smiths use it for rhythm), steel plate 0.4, stone
0.15–0.25, earth 0.05, wood 0 (the axe sticks; the worker levers it out — a separate action).

**Rhythm of real work** (cycles per minute; repeated work never looks identical — vary each cycle by ±5–10 % with a seed):
blacksmith hand hammer 60–100 blows/min (striker with a sledge 30–50); pickaxe 30–40; axe chopping 30–40; shovelling
coal 12–20 loads/min; rowing 20–32 strokes/min; hand-sawing 50–70 strokes/min; riveting gun bursts ~1–2 s; hauling
on a rope "heave" every 1.5–3 s with a chant.

## 3. Secondary motion and the body's toll
- **Head lag**: on any fast body move the head arrives 2–3 f late and overshoots 3–5°.
- **Elbow swing**: arms are pendulums from the shoulder (`pendulum` spring) — after a carry is put down they swing 1–2
  times, smaller each time.
- **Breathing**: rest 0.25 Hz shallow; after effort 0.8–1.2 Hz deep (shoulders rise on the inhale), decaying over
  3–6 s to normal (`breathPhase(τ, f0, f1, T)` — exact, never pops). Breath HELD (low amplitude) during precision work
  and the break-free of a lift; released as a grunt on the drive.
- **Exhaustion slump** (`/exhausted-slump`): shoulders drop and roll forward, chest caves, head hangs, knees soften,
  arms hang dead; or hands on knees bent over (`handsOnKnees`). Gets deeper through a shift (`/shift-progression`).
- **Fatigue in motion**: later in a shift, tempo −10–25 %, anticipation longer, recoveries lazier (ζ up), steps scuff
  (lower foot lift), more pauses to wipe the brow, blinks slower and longer. Never let a tired worker move as crisply
  as a fresh one.
- **Pain/injury tells** (all ages: implied): favouring a hand (shaking it out), a hand to the lower back on standing,
  a limp (shorter stance on the bad side, head bob on the good step), a cough (`coughingFit`) that comes back.

## 4. Spring & easing presets (presets.ts — use these names, never ad-hoc numbers)
`springProgress(τ, cfg)` / `springImpulse(τ, v0, cfg)` from `src/utils/organicPhysics.ts` take these configs;
`keyed(t, [[time, value, curve], …])` uses the curves. ζ = damping / (2·√(stiffness·mass)); ζ < 1 overshoots.

| Name | Spring {mass, stiffness, damping} | ζ | Curve (cubic-bezier) | Use |
|---|---|---|---|---|
| **heavyLift** | {3, 90, 30} | 0.91 | [0.6, 0, 0.4, 1] | lifting, tilting a ladle, the first pull on a stuck valve |
| **exhaustedWalk** | {2, 60, 20} | 0.91 | [0.45, 0, 0.55, 1] | tired steps, the walk-to-stop settle, slumps |
| brace | {1.5, 200, 34} | 0.98 | — | setting before an impact, planting the feet |
| **hammerStrike** | {0.3, 400, 6} | 0.27 | strike [0.55, 0, 0.85, 0.5] | the ring after contact (impulse), the downswing |
| **wristFlick** | {0.2, 300, 9} | 0.58 | [0.1, 0.9, 0.2, 1] | casting a line, flicking a whip, snapping a sheet, a lamplighter's hook |
| **chiselTap** | {0.25, 500, 12} | 0.54 | [0.5, 0, 0.9, 0.55] | mallet taps, typing, clockwork, stitches |
| **flinch** | {0.4, 520, 18} | 0.62 | [0.05, 0.9, 0.2, 1] | startle 2 f after a spark/steam/bang; recovers over 0.6 s |
| **slip** | {1.2, 140, 9} | 0.35 | [0.7, 0, 0.9, 0.6] | foot shoots out, arms windmill, catch, wobble |
| **recoil** | {0.5, 260, 10} | 0.44 | [0.1, 0.8, 0.3, 1] | thrown back by a kick, a wave, a jammed tool |
| **coughingFit** | {0.3, 350, 10} | 0.49 | [0.15, 0.85, 0.3, 1] | one sharp fold per cough, seeded gaps 0.3–0.55 s |
Camera curves in the same file: `dollyTension` (easeInOutSine), `punch` (easeOutExpo), `whip`, `push`.
**Never** `Easing.linear` on a body, face, tool or camera (the code_check hook flags it).

## 5. The Jobs rig, mapped (what each Pose field means physically)
| Pose field | Physical meaning | Typical work range |
|---|---|---|
| `lean` (deg) | trunk bend forward (+) / back (−) about the hips | −8 (front load) … 45 (crawl, hands on knees) |
| `sway` (deg) | trunk side-bend | ±12 (one-hand loads lean away) |
| `pelvis` [x, y, z] | hips shift; **y + = down** (squat/knee bend), x = weight over one foot | y 0 … 0.35 legLen |
| `footL/R` [out, lift, fwd] | foot offset from the standing spot | stance width ±0.2 sw, fwd ±0.25 legLen |
| `armL/R` ArmT {out, down, fwd, elbow, palm} | hand target from the shoulder in arm lengths; `palm` puts the PALM (not the wrist) on it | `palm: GRIP` (0.42) for every grip |
| `shrug` | shoulders up (+) / dropped (−) | −0.3 … 0.8 |
| `breath` | 0..1 inhale | from `breathPhase` |
| `headNod/Turn/Tilt` | head angles (deg) | nod + = down |
Helpers: `armTo(look, side, point, elbow, palm)` (hand ON a point), `worldToUpper(look, pose, point)` (a point fixed in
the WORLD — a rung, a valve, a knee — stays put while the body leans), `upperToLocal` (where a prop is on screen).

## 6. Physics checks (every draft)
- [ ] Combined CoM over the feet in every held pose (draw a plumb line from the chest + load on a still if unsure).
- [ ] Load class matches the script's weight; a "heavy" thing never moves like a light one (tempo, lean, sink, breath).
- [ ] Every strike: anticipation ≥ 10 % → accelerate into contact → contact hold → rebound by surface → follow-through.
- [ ] Hands are ON the tool/rung/handle (palm grips; check at full size); the tool, not the hand, decides the path.
- [ ] Feet planted (no sliding) during stance; stops ease out (walk layers × (1 − settle)), never one-frame snaps.
- [ ] Breathing visible after effort and decaying; fatigue later in the shift.
- [ ] `python3 tools/qa_motion.py draft.mp4` PASS (M1 pops, M4 snaps, M5 dead subjects) + the jobs-channel CRISP_MOTION §0 ban list.
