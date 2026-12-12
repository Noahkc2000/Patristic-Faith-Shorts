# Jobs channel — LESSONS (owner corrections and what we learned; add a dated line every time)

* [2026-12-12] Channel created from the Twistale reference study (jobs_channel/research/TWISTALE_ANALYSIS.md). Owner's
  priorities: our OWN character looks (never copied), everything separate from the other channels, every useful craft
  lesson from the Christian channel brought over (references/FROM_CHRISTIAN_CHANNEL.md), and above all CRISP, believable
  movement — talking, working, moving and facial expressions (references/CRISP_MOTION.md). Storytelling for all ages.

## 2026-12-12 — rig v1 built (src/jobs/rig/) — awaiting the owner's approval of the sheets
- Two-pass ink renderer (src/jobs/rig/Ink.tsx): a thick ink underlay of every part + fills with a thin inner line gives
  the bible's variable line for free. Line widths are SCREEN px (non-scaling strokes, × scale^0.45) — scaled strokes made
  close-up outlines 15 px thick.
- Arms/legs use 3D two-bone IK then project (Human.tsx `ik3`): a forward reach FORESHORTENS instead of folding. On a
  body turned even 18°, a forward target slides INWARD on the near-camera arm → "hand on hip". Aim presenting hands with
  more `out` (≈0.6) and less `fwd`; elbow pole = down-and-back ([side·0.22, 0.6, −1]) — never a sideways pole (chicken wing).
- Resting hands in front view are drawn edge-on (`edge` ≈ 0.62) — a full palm hanging at the thigh read as a claw.
- Faces: noses are an ink stroke + soft shade in front/3/4 and join the silhouette only in profile (|sin θ| > 0.7); a
  closed nose blob read as a loop/hole. Irises ≈ 80 % of the eye width (small irises looked startled).
- Hairlines need an irregular fringe (`fringe` points in Hair.tsx); a straight hairline read as a beanie/helmet.
- Animals: near legs are drawn BEFORE the body (leg tops hidden), the neck before the body; merged one-piece legs.
  (SUPERSEDED 2026-12-12: no muscle-hint lines, socks are a marking — see below.) Planted walk: `quadWalk().speed` moves the animal.
- Human walks stop on a DOUBLE-SUPPORT frame (phase ≈ 0.56) with a closing step — no sliding settle.
- Motion test JobsMotionTest: tools/qa_motion.py PASS (no pops, jitter, dead holds, un-eased camera).
- Open: Ada's pigtails read a little like floppy ears; Nell's bun small at sheet size; hands at wide-shot size are simple.

## 2026-12-12 — owner review of rig v1: "too many lines → puppets" (+ "fix all errors you see")
Owner: lines on arms and legs made people and animals look like PUPPETS; keep only the lines that belong (silhouette,
real edges) and add lines only at the right moments while moving. Rule now in CHARACTER_BIBLE §1b (LINE ECONOMY).
What caused the puppet look, and the fix (all in src/jobs/rig/):
- Every part drew its own inner line, so every JOIN showed a seam: shoulder cap circle, wrist line, knuckle row, paw
  slipper, animal leg/neck/tail roots. → `Part.hide` in Ink.tsx hides a part's inner line inside a region (soft circle at
  joints, hard inside a shape): arm cap at the shoulder, palm at the wrist, fingers inside the palm, thumb root, paw
  inside the leg, animal body line wherever a leg/neck/tail joins it. The silhouette pass is untouched.
- Thin dark shading bands on limbs read as a second outline → `LIMB_SH` 0.5 (limbs), `LEG_SH` 0.6 (animal legs).
- Muscle "hinge" arcs on animal bodies → removed. Fox socks were outlined boots → `sockMark` colour clipped inside the
  leg with a soft fade at the top.
- Lines AT THE RIGHT TIME: `crease()` adds a short fold line inside a bent elbow (45°→95°) / knee (30°→80°), invisible when
  straight; overlap lines (arm across the body, legs crossing mid-stride) appear by themselves from draw order.
Other errors found on the sheets and fixed:
- Shoulder "pad" bump + skin peeking over a short sleeve: the arm's rounded top rose above the torso's shoulder line and
  out from under the sleeve → shoulder joint lowered (`SHOULDER_DROP` 0.17 hh), the sleeve starts AT the joint, the bare
  arm starts inside the sleeve (30 % down the upper arm).
- Cuffs read as gauntlets / bow-ties (short capsules show both rounded ends) → a band clipped inside the sleeve + ONE hem
  line; a suit shows the white shirt cuff.
- "Joy" eyes looked like a monocle (the eye outline ran under the raised cheek) → outline masked below the lower lid +
  skin over the eye-white's anti-aliased rim.
- Ada's pigtails read as floppy dog ears → bunches tied HIGH (above the ear) with a hair tie, hanging and curling in,
  strand lines in a LIGHTER hair tone (ink lines vanish on dark hair).
- Nell's bun vanished from behind (drawn behind the head in every view) → ON TOP of the hair in the back view, with
  strands into it. Check every hairstyle in all four views.
- Vest V-neck was a thin spike → wider, shallower V, softer shading.
- Front-view shrug read as "ta-da" (elbow pole down-back hides the bend from the front) → `ArmT.elbow` (0 = down-back,
  1 = out to the side), springs like the other arm fields; shrug = elbows out in a V, palms up at chest height.
- Turnaround sheets fit every character to the same height (Nell was tiny).
- Back views: ears were hidden under the hair cap (they stick out at the sides from behind → drawn over the hair edge);
  dark hair from behind was a flat helmet → strand lines in a lighter hair tone. Ground shadow was wider than the person
  (shadows of neighbours merged) → ≈ shoulder width, a little longer in profile.
- WALK → STOP snapped in one frame (qa_motion M1 "camera pop" at 2.7 s — the detector saw the whole figure jump): the arm
  swing, hip bob, weight shift and sway were switched off with `after ? 0 : …` on the stop frame. RULE: never switch a walk
  layer off with a boolean — freeze the walk at the stop time and multiply every walk layer by `1 − settle` (and every idle
  layer by `settle`) so they ease out/in over ~6–10 frames. Check: qa_motion M1/M4 PASS + a 5-frame strip around each stop.
- Motion test re-rendered: qa_motion PASS (M1–M7 none). qa_frames "SOFT" = the flat stand-in test wall, not the rig.

## 2026-12-12 — the job-video kit (commands test, `JobsCommandsTest` / `JobsCommandSheet`)
Built the five Jobs-only skills (master-director, human-biomechanics-physics, occupations-database, wardrobe-and-
environments, animation-commands) + `src/jobs/engine/` (commands, presets, work props). Mistakes caught while testing:
- HANDS FLOATED IN FRONT OF A HAFT: IK aimed the WRIST at the grip point, but the fist is drawn past the wrist. RULE: grip
  targets use `palm` (ArmT.palm, `GRIP` 0.42 of the hand length) so the PALM lands on the handle; check at full size on
  the impact frame.
- CONTACTS MOVED WITH THE BODY: a valve wheel, ladder rung or knee targeted in the upper-body frame slid when the worker
  leaned. RULE: anything fixed in the world (wheel, rung, rail, knee, crate) goes through `worldToUpper(L, pose, p)` every
  frame, so the hand stays put while the body moves.
- VALVE ARMS CROSSED: left hand at the wheel's 150° (the worker's right side). RULE: each hand on its OWN side (left 30°,
  right 150° seen from the worker), rotate with +pull, re-grip with open hands between pulls.
- LADDER HANDS at chest height / too close to the head: RULE: ladder half-width ≥ 0.78 of shoulder width, hands at
  ≈ 1.12 × shoulder height, snapped to the rung lattice (3-point contact).
- A FLINCH GUARD read as scratching the head. RULE: guard = forearm up in front of the face, open hand, BACK of the hand
  toward the hazard, 2 frames after the cue.
- DECLARE DELIBERATE IMPACTS: qa_motion flags a sledge impact as a "camera pop". Pass `--shake <impact times>` so only
  unplanned pops fail; anything else it flags is real.
- FAST PUNCH-INS need motion blur (qa_motion M7) — `camMacroHands` now returns a blur peak; feed it to `SubframeBlur`.
- STEAM AT REAL SCALE: a burst big enough to read at phone size ≈ 20+ puffs, ×2 scale; smaller looks like a puff of breath.
- KEYFRAMES OUT OF ORDER = A SNAP: two sledge hits 1.2 s apart overlapped (the first hit's recovery ended at 1.75 s, the
  next lift began at 1.67 s), and the keyed lookup jumped halfway into the lift in ONE frame (qa_motion M4 at 1.77 s;
  seen on a 5-frame strip). FIX: `swingHeavyTool` now ends each recovery where the next lift starts, and `keyed()` sorts
  out-of-order keys itself. RULE: any command with repeated beats (hits, pulls, steps) builds its keys in time order and
  is tested with beats CLOSER together than its natural cycle. Look at a 5-frame strip around every M4 warning.
