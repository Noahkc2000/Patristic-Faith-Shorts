# Arms seen from the front (our 2D rig)

Turn on with `arms: 'real'` in CharacterStyleContext (or `armsReal` on one Person). Off = old behaviour, pixel-identical.

1. Shoulder girdle (scapulohumeral rhythm, Inman 1944 2:1; measured on CMU shoulder markers): the shoulder joint and the
   robe's shoulder line rise ≈ 0.04–0.07 upper-arm lengths by 70°, 0.07–0.09 at 90° (≈ 8.5 rig units), more overhead
   (≈ 17); a forward lean-reach ≈ 0.12–0.14; a shrug ≈ 0.2 (`shrug` = 16 units). When a hand crosses the body the shoulder
   comes forward/in (protraction, ≈ 6 in, 3 up). The round shoulder cap slides up the arm as it rises (no skin ball in
   the armpit).
2. Rest: hands hang at the SIDES of the thighs (shoulder x + 24), elbows bent ~10–25°, one hand a touch higher and more
   forward, each drifting on its own slow rhythm. Never two identical hands.
3. Elbows: never locked straight (reach capped at 186 of 190 → ≥ ~24° bend). With explicit hands always use
   `elbowsAtSides` + `roundShoulders` (the raw IK folds the elbow into the stomach for chin, chest and hip targets).
4. Foreshortening: real gesturing hands are ~100 rig units FORWARD of the body (measured). A 2D arm can't point at the
   camera unless you give the elbow: `elbows={{l: [...]}}` draws both bones as given (keep each ≈ 92–98 long).
   Example — the icon blessing beside the head: hand l [−132, −422], `elbows={{l: [−152, −334]}}` (elbow down, forearm
   up). The library target [−165, −470] without an elbow makes a level "goal post" upper arm.
5. Arms behind the back: `armsBehind={{l: true, r: true}}` + hands behind the hips ([−44, −266] / [40, −262]) reached
   round the hip (waypoint ±132, −248). The upper arm stays in front at the side, the elbow just outside the torso, the
   forearm and hand behind the body. Mannerism `handsBehindBack` does it all.
6. Forearm roll follows the job: palm up for offering / asking (≈ 150°), thumb edge for a beat (≈ 60°), back of the hand
   for pointing (≈ 40°) — `gestureAt(..., {roll: true}).roll` → `trueHand`.
7. No X: forearms never cross in front of the chest or face (weep: hands come up from their own sides; `realArms` in
   MotionLibrary does that). Folded arms are not possible on this rig (forearm too short) — use another posture.
8. Hand size by framing (true hands, workstream 1): `handSize 1.15` when the whole figure is ~350–700 px tall (full body /
   medium wide), 1.0 for close-ups where a hand is ≥ 60 px. The storybook head is big, so anatomical hands read small
   at a distance.

Still open on the rig (work-arounds): for a person drawn WITHOUT `turned=` no chest yaw (use `turn` + `lookTurn().chest` for a body x-shift / `widthK`); a new video turns the whole person with `turned=`;
`embrace` near arm crosses the chest (draw the far arm behind the partner); `point` has little body behind it (add
`Balance.reachLean` + a weight shift toward the target).
