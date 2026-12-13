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


## 2026-12-13 — appeal + real-life physics pass (owner: "make the physics work how it would in real life", "most appealing
characters, keep it simple", "outlines not too thick … clean, simple and professional", "proportions a bit more realistic")
- LOOK: lines thinned (outer 5.2 → 3.6 px, inner 2.6 → 1.8, face strokes −25 %); bodies ≈ 5.3 heads (was ≈ 4); legs to
  47 % of height; sloped shoulders (torso top corners lowered, no square sleeve "pads"); relaxed rest arms (soft elbow,
  hands at the thighs); standing legs nearly straight (`ik3` softK 0.015 for legs — the old 6 % soft zone bent every
  standing knee ~24°, which read as a slouch in side view); slightly bigger eyes, hands and shoes. CHARACTER_BIBLE §2 updated.
- SLEDGE (real swing): the top hand SLIDES down the haft from near the head to the bottom hand by impact; the wind-up goes
  up BEHIND the head (pivot moves back and over the rear shoulder) — never past the face; hips + knees DROP into the hit
  (sink 0.19 legLen) and the back bends over the work (lean 42°). prop.pivX/pivZ/topHand are dynamic → haftPoints reads them.
- LADDER: hands ONE RUNG APART (lead hand ≈ head height, the other ≈ shoulder), rails just outside the shoulders
  (LADDER_HALF 0.95), body a forearm off the ladder (ladderZ 0.7 armLen) and elbows TUCKED down (`elbow: -0.85`). A hand
  gripped above the shoulder close to the body flares the elbow sideways (it read as "hands on head") → new opt-in
  `ArmT.elbow < 0` = tuck the elbow straight down under the hand. Use it for ladders, rope climbs, cough-to-mouth.
- FRONT CARRY: lean BACK (−0.6 × load lean), load against the belly, hands UNDER it (crate drawn so the hand sits at its
  bottom), elbows bent at the sides. CRATE = slatted boards + corner battens + nails; never a diagonal X (read as an envelope).
- VALVE: real plumbing — wheel → stem → valve body on a flanged riser pipe, at arm's length (cz 0.76 armLen), seen 3/4
  (θ ≈ 60°) so it never reads as a steering wheel; the worker LEANS BACK into each pull (body weight does it).
- FLINCH: forearm level between face and hazard (hand past the far cheek, fist), head turns away + ducks, eyes squeezed
  shut while the reflex lasts, a step BACK. All-ages: the steam jet aims past/over the worker, never into the face.
- STEAM LEAK (`SteamJet` rebuilt): clear gap at the crack, dense fading core cone, then puffs that decelerate (drag),
  grow, soften (blur) and rise (buoyancy), born every 0.018 s so the plume is continuous — never a chain of equal bubbles.
- Sheets must be re-checked after any proportion change: taller bodies overflowed the command-sheet cells.


## 2026-12-13 — cast per video (owner: "i would like them to change depending on what the video topic and context is")
- Characters are designed per video for its job/era; constants = rig style, narrator voice, the hidden Watching Owl. The
  recurring cast in CHARACTER_BIBLE §4 is optional, used only when it fits. Series keep one look across their parts.

## 2026-12-13 — coal miner v1 (self-review before delivery)
- Lamp-lit dark scenes read as MUD on a phone unless the pool of light is wide: the lit core must cover the worker and his
  tool (qa_frames MURKY dropped 28 → 3 after widening the pool ×1.3 and adding a soft flame hotspot). Darkness lives at the edges.
- Flame flicker and handheld drift must be slow (< 1 Hz; flicker ≈ 5–8 rad/s). Never add handheld before a big zoom (5×
  multiplies it) — the shared camDollyTension adds handheld, so use a plain eased lerp for extreme push/pulls.
- No square-wave or threshold switches on poses, props or expressions (head-turn toggle, arm switch at a > 0.3, shovel
  load vanishing, expression swap mid-shot) — qa_motion M4 catches each as a one-frame snap; blend instead.
- Caption word widths: Fredoka bold caps need ≈ 0.64 × size per letter + 0.42 × size gap, or short words run together.
- qa_first2s F5 looks for the Christian channel's white/yellow caption colours, so it reports our cream/honey headline as
  missing — check frame 0 by eye instead.

## 2026-12-13 — coal miner v2 (owner: "i dont get the paid for coal and not the hours … add how miners were paid so its clear")
- NEVER ASSUME THE VIEWER KNOWS HOW THE JOB WORKED. If the twist depends on a fact most people don't know (how the
  worker was paid, what a tool did, what a rule was), PLANT it in plain words in the first ~10 s ("He wasn't paid by the
  hour, only for the weight of coal he sent up.") with a picture that proves it on mute (clock crossed out → the full tram
  on the scale → pennies in the tin), then STATE the stakes right after the turn ("A whole day's work for nothing.").
  The last line then lands as a callback the viewer already understands, not a riddle.
- Adding lines to a finished video: splice the new takes at existing cuts, remap video time → old shot time (`oldT` in
  src/jobs/coal_miner/insert.ts) so the old shots stay untouched, and shift every SFX cue with one S(t) function.
