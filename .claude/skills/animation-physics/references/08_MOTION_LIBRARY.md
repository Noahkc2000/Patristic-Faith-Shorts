# 08 — The Motion Library: named body actions for the Christian-channel rig (2026-12-16)

Code: `src/engine/MotionLibrary.ts` (pure, seeded, frame-accurate) + `<BodyActor>` in `src/engine/BodyActions.tsx`.
QA: `npx tsx tools/qa_motion_library.ts` (every action, every 3 frames, the real IK) · comps `MotionLibrarySheet` (one page
per frame: 6 actions × start/25/50/75/100 %; `holy` prop shows the holy versions) and `MotionLibraryTest` (a joined-up clip).
Everything is OPT-IN: old scenes render pixel-identical (shared-file edits: `RigLife.stride` in Person.tsx and the `duty`/`limp`
options of `plantedStride` — both return the old output when unset).

## 1. How to use it

```tsx
<BodyActor look={MAGUS} x={400} y={1640} scale={0.9} t={t} seed={41} turn={0.7} turnMode="threeQuarter" roundShoulders
  acting={[[-1, 'awe']]}
  plan={[{at: T.came, do: 'walk', style: 'procession'}, {at: T.came + 1.6, do: 'stop'},
         {at: T.knelt, do: 'kneelDown'}, {at: T.worshipped, do: 'prostrate'}]} />
```

- `plan` = steps `{at, do, dur?, style?, amount?, target?, rate?}`; `at` comes from WORD TIMES. Each step starts from wherever
  the previous one had got to (a step can interrupt), and holds its last pose until the next step.
- `target` is in the actor's own rig units (feet = [0, 0], +x = the side he faces, 400 u ≈ 1 m; head top ≈ −700).
- SEE ALSO 2026-12-24 (animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)"; a deep bow, a prostration or a crawl is its own SIDE-VIEW drawing, never this rig tipped over (owner 2026-12-22, Nicholas v2)): `view`: `'side'` (3/4: a bow ROTATES the torso about the hips), `'front'` (a bow LOWERS + pitches the torso), `'auto'` (from
  `turn`: |turn| ≥ 0.6 → side). Bows read best at `turn` 0.6–0.8 with `turnMode="threeQuarter"`.
- `holy` = reverence guard: half anticipation, no overshoot, no squash, and `stumble → falter`, `despairCollapse → kneelDown`,
  `joyJump → raiseArms`, `fearRecoil → aweStepBack`, `run → walk` (`HOLY_SAFE`).
- `elder` = slower get-downs/get-ups and the elder walk. `propAt={(pt, st) => …}` draws a carried / handed object where the
  action says it is (`st.tag` = holding / released / placed / broken).
- SEE ALSO 2026-12-24 (animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)"; a robed kneel takes `kneelSoft` (a drawn lap), a short tunic `kneelLegs`; without them the kneeling body is a box on a bell): When the body bends (kneel, sit, bow, crouch) BodyActor draws the rig in three passes: lower robe squashed to the ground
  (kneel ×0.56, sit ×0.64), a round hip cap, then the upper body + arms rotated/lowered about the hips. Standing = one
  ordinary `CharacterRig` (all faces, acting, blinks, rim light unchanged). `elbowsAtSides` is ON by default.

## 2. The catalogue (default duration · key poses · physics/timing basis)

| Action | dur | Key poses and timing | Basis |
|---|---|---|---|
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; more than two steps: plan the walk with `planRoute`): `walk` + styles | ∞ | planted stride; root speed = foot speed (no skate). normal 110 u/s 1.8 steps/s · brisk 170/2.3 · stroll 80/1.5 · elder 62/1.75, short steps, lean 5°, crouch · weary · grief (head 0.42 down, no arm swing) · procession (55/1.3, arms still) · cautious (lift 18, crouch) · limp (`limp` warps the phase: short stance on the bad leg + a dip) · burdened · crossBearer (lean 9°, uneven) | 60/40 stance/swing; elders 103–112 steps/min, shorter steps; antalgic gait shortens stance on the painful side |
| `run` | ∞ | duty 0.36 = a flight phase; hips HIGHEST in the air (bob inverted), lean 9°, arms ×2 | run vs walk = flight phase |
| `stop` | 0.4 | stride amplitude ramps to 0 over 12 f, body glides the last half-step and pitches back a touch | never cut `walking` in one frame (feet snap) |
| REPLACED 2026-12-24 (see animation-physics/references/08_MOTION_LIBRARY.md "New actions (Ultra T13, 2026-12-19)"): `kneelDown` | 1.1 (elder ×1.4) | eyes down → lunge, back knee to the floor → other knee → hips settle on the heels; drop 104 u | fall-recovery literature: lunge → one knee → both |
| `standFromKneel` | 1.2 | lean forward (momentum) → one foot forward → push up through the front leg → extend | sit-to-stand phases |
| REPLACED 2026-12-24 (see animation-physics/references/08_MOTION_LIBRARY.md "New actions (Ultra T13, 2026-12-19)"): `sitDown` / `standFromSit` | 1.0 / 1.1 | sit: look back, hips back, lower under control (eases IN — no plop). stand: 4 phases — flexion-momentum (lean 25°), momentum transfer (seat-off), extension, stabilisation | Schenkman 4-phase sit-to-stand (healthy ≈ 1.5–3 s; elder slower) |
| `crouch` / `rise` | 0.6 | knees + hips 42 u, chest forward | — |
| `bowHead` / `bowWaist` | 1.2 / 1.6 | bowWaist: hinge 35° (amount), hands slide down the thighs, head follows 3 f late, hold, rise slower than the descent | reverence: slow, no overshoot |
| `prostrate` / `riseFromProstrate` | 2.2 / 2.0 | kneel → hands to the floor → fold 52° (3/4) with the head down; wrists 34 u above the floor so the palm rests on it | > 55° our front-drawn torso's far shoulder lifts off the floor |
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; a full turn on the spot is three or four small steps, 1.7 to 3.1 s): `turnAround` / `turnToBack` / `turnToFront` / `lookBack` | 0.6 | eyes 0 f → head +3 f → body +5 f; width ×0.88 at the narrowest frame where the mirror/back view swaps; blink on frame 2; hem swings out and back | Williams: eyes lead the turn |
| `stumble` (→ `falter`) | 1.1 | 3 f reflex delay → pitch 16° forward, arms fly out → a quick recovery step → overshoot back → settle | trip recovery, lowering strategy; reflex 60–140 ms |
| `falter` | 1.4 | dignified: sinks to one knee, one hand to the ground, steady face | Christ under the cross |
| `despairCollapse` | 1.2 | knees give with CONSTANT ACCELERATION (½gt², 10 f, no anticipation), soft knee bounce, slump 28°, hands up the chest to the face | gravity |
| `joyJump` (→ `raiseArms`) | 0.9 | crouch-and-extend 6 f → flight on a gravity parabola (air ≈ 0.38 s for 70 u) → knees absorb (peak 4 f after touch-down) → arms up with the take-off, down after | — |
| `fearRecoil` (→ `aweStepBack`) | 0.8 | 2 f delay → snap back 40 u, lean −7°, hands palms-out between self and threat | startle; reflex = fast on purpose (add `<SubframeBlur>`) |
| `weep` | 1.0 | shoulders round, head drops, hands come UP THE CHEST to the face (`viaChest`), sobs 3 per 2 s | — |
| gestures: `point` `beckon` `teach` `bless` `raiseArms` `orans` `reachUp` `handToHeart` `stopHand` | 0.8–2.0 | eyes → head → arm; the arm rises on an arc that bows AWAY from its own shoulder; move time from distance (`moveTime`); teach beats ≈ 1.2 Hz; bless = icon gesture with the figure's RIGHT hand | owner rules: palmUp offering, palmOut stop/cheer |
| `embrace` | 1.6 | step in, arms open (anticipation), wrap round the partner's back (near hand at the shoulder blade, far hand lower), lean 4°, squeeze, eyes close | contact points must be constrained |
| `give` / `receive` | 1.2 | reach on an arc, HOLD 6 f at the hand-off (the receiver grips), release, draw back / palm up meets it, grip on contact, draw in | — |
| `layOnHands` / `breakBread` / `washFeet` / `pickUp` / `putDown` | 1.3–3 | slow holy arcs to the head; loaf at the chest, lift (thanks), twist apart in 6 f; kneel + bow 42°, scoop cycle 0.8 Hz; pick up = hinge 42° + knees, grip 3 f, lift with the legs; put down slows the last bit, fingers open 2 f after contact | lifting: hips back + knees, object close |
| carries: `carryShoulder` `carryHead` `carryFront` `carryChild` | 0.6 + walk | lean AWAY from the load; head-load = very upright, hands free, gliding walk | head-loading (Heglund 1995) keeps the trunk upright |
| cycles: `row` `haulNet` `dig` `sweep` `knead` | ∞ | power stroke 40–50 % of the cycle (fast), recovery slower — spacing gives the weight; eases into the rhythm over the time the hands need | — |

Groups / animals / cloth (pure helpers in the same file): `rippleAt` (a reaction travelling through a crowd), `followerX`
(people walking in file keep spacing), `PROXEMICS` (Hall: intimate < 0.45 m, personal 0.45–1.2, social 1.2–3.6),
`crowdVariation` (seeded per-person timing/size), `ANIMAL_GAITS` (donkey 4-beat walk, sheep walk/trot, camel PACE: both legs
on one side together + `paceRoll`), `doveFlight` (take-off: faster, bigger wingbeats), `clothLag` (a spring on the hem and
beard driven by the body's own motion — BodyActor applies it).

## 3. The rules the library enforces (and that hand-made poses must follow too)

1. **Every hand target inside the arm's ring.** Our arm reaches 189 u at most AND cannot come closer than ~97 u to its own
   shoulder (the elbow bends at most ~145°). `reach()` clamps both; `bodyAt` clamps every final target and reports
   `state.clamp` (how far it had to move it). Chest/face targets need ≥ 97 u from the shoulder: face ≈ [±6…12, −480…−486],
   chest ≈ [∓6…14, −290…−318].
2. **Paths go round the shoulder, never through it.** A straight line from the thigh to above the head passes within 30 u of
   the shoulder and the clamp makes the hand POP round it (the 150 u/frame jumps the QA found). `arcOut()` bows the path to
   the side that stays farther from the shoulder and grows the bow until the whole path clears; `viaChest()` brings hands up
   in front of the chest to the face/heart.
3. **Move time from distance.** `moveTime(d) = 0.25 + d/640 s` (0.3–1.0 s, holy ×1.2) for the main move; `actWindow()` turns it
   into the act() window (64 % main, 18 % wind-up, 18 % settle). Hand speed limit in QA: 40 u/frame (reflexes 55).
4. **Smootherstep for limbs** (peak 1.875× the average speed) — cubic in-out peaks at 3× and reads as a snap.
5. **Root speed = foot speed** for every walk; stopping ramps the stride, never a one-frame cut.
6. **Gravity is quadratic**: things that give way (collapse, a dropped weight) accelerate with ease.in (u²), they don't ease in-out.

## 4. Common mistakes (seen in our videos — 2026-12-16 audit)

- Wise Men S5: travel eased with `lerp(smooth(u))` while `walkSpeed` is constant → the feet SKATE; `walking={u < 0.98}` → the
  feet SNAP on the last frame; the "bow" on Matt 2:11 is head pitch only. → `walk` + `stop` + `prostrate` with BodyActor.
- Rows of people all frontal and upright with fists at their sides (hell "saved/burning", the magi): give each a different
  action/idle and stage in depth (`crowdVariation`, `rippleAt`).
- A hand target lerped straight from REST to above the head → elbow flips / hand pops (rule 2).
- SEE ALSO 2026-12-24 (animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)"; a robed kneel takes `kneelSoft` (a drawn lap), a short tunic `kneelLegs`; without them the kneeling body is a box on a bell): Kneel drawn by moving a standing figure down (legs vanish into the floor) → `kneelDown` squashes the robe and shows the soles
  in 3/4 view only.
- SEE ALSO 2026-12-24 (animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)"; a deep bow, a prostration or a crawl is its own SIDE-VIEW drawing, never this rig tipped over (owner 2026-12-22, Nicholas v2)): Prostrating past ~55° in 3/4 → the far shoulder floats; keep 45–52°.
- Known limit: in a deep 3/4 bow the seat seam can show a small step at the back of the robe — keep `turn` 0.6–0.8 and check
  the full-size still.

## 5. Sources

Williams walk timing (animation.monmouth.edu/instruct/?p=351) · sit-to-stand phases (pubmed 2217543; PMC8458701) · older-adult
gait (pubmed 26210370, 11292147; PMC3104090) · antalgic gait (en.wikipedia.org/wiki/Antalgic_gait; now.aapmr.org/introduction-abnormal-gait)
· trip recovery (Eng, Winter & Patla 1994, link.springer.com/doi/10.1007/BF00227520) · head-load carrying (Heglund 1995, pubmed
7723841) · gaits incl. pace (vanat.ahc.umn.edu/gaits/pace.html) · boids (en.wikipedia.org/wiki/Boids) · pigeon take-off/landing
(Biewener lab, Harvard) · follow-through and overlapping action (en.wikipedia.org/wiki/Follow_through_and_overlapping_action;
learn.toonboom.com) · Overgrowth procedural animation (gdcvault.com/play/1020583) · foot IK (gdcvault.com/play/1023009) · hugs
need contact constraints (animationmentor.com/?p=91941) · getting down to / up from the floor (fallsnetwork.neura.edu.au;
PMC2802823) · timing for weight (SIGGRAPH education timing page).

## New actions (Ultra T13, 2026-12-19)

`lieDown` (3.6 s: knees, hip, elbow, down; `amount: 1` closes the eyes), `getUp` (4.2 s), `mount` (2.0 s; `amount` = the
height of the animal's back in rig units), `dismount` (1.7 s). Use them through `floorPlan` / `FloorActor` / `DonkeyRide`
in `src/engine/motion/Transitions.tsx`, which also give REAL times by age for sitting, kneeling and lying (the library's
old defaults are quicker than real people and were left as they are for finished videos).
