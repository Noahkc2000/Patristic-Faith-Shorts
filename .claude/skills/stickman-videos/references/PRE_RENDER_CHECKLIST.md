# PRE-RENDER DOUBLE-CHECK — "get it right the first time" (owner, 2026-12-07)

The owner, after the captain v2 review: *"i know you can do these things first try and would like you to double check
and create a rule around this so there are less mess ups."* This list is that rule. **Run it on EVERY beat before the
full render, and again on the full-render contact sheet.** It is not optional and it is not "glance at a sheet": open
the full-size still at each key word and tick each line. Every item below is a mistake that actually reached the owner.

## 0. The method (how to look)
1. **One still per key word**, full size (scale 0.5 is the minimum) — not just the contact sheet. Crop and zoom on
   hands, faces, props, contact points.
2. **Say out loud what the picture claims** ("his knee is caught on the glareshield", "the cast is on his right forearm")
   and check it against the FACTS LEDGER (§1). If the picture claims something the ledger doesn't have, change the picture.
3. **Look twice**: once at the story ("is it true, is it clear on mute?") and once as a nit-picker ("what would a
   pilot / a nurse / a mechanic say is wrong?").
4. Delete `/tmp/remotion-webpack-bundle-*` after every stills run (each bundle copies public/ ≈ 2.6 GB → disk full).

## 1. Facts ledger for every pose and prop
Before drawing any body position, injury, part or place, write one line: *what / where exactly / source*. Examples that
went wrong without it:
- **Which limb, which side.** A person FACING the camera has their RIGHT arm on the VIEWER'S LEFT. (The captain's right
  arm + wrist were broken → the cast goes on the viewer's-left forearm.) Write "HIS right = viewer's left" in a comment.
- **What part exactly.** "His knees were caught" = the KNEE joint hooked on the controls/glareshield — show and point at
  the KNEE, not a shin or a whole leg.
- **What can and can't be seen.** His legs stayed INSIDE the cockpit → no legs outside, ever. Below a clip line nothing
  of the hidden part may peek out (no trouser stub that reads as legs).
- **Parts by their real names/look.** Bolts = A211-series, countersunk head with a cross recess; drawers labelled with the
  real part numbers (A211-7D / 8C / 8D); the right bolt vs the fitted one to scale.
- **Period + job kit.** Airline pilots in 1990 wear HEADSETS (or caps when walking outside), white shirts with epaulettes
  (captain 4 stripes, FO 3). A patient in hospital wears a gown, no headset, no tie.

## 2. Proportions — one scale per shot
- Every person in a shot uses the SAME rig scale unless depth says otherwise; legs = legL 176 × scale, never stretched to
  "reach" something. If a body part must touch a thing, MOVE THE PERSON or the camera, never lengthen the limb.
- A close-up insert of a body part is drawn at the rig's real lengths × the insert scale (knee insert: KS 2.6 → thigh
  ≈ 1.2 m-equivalent), and a pointer/label marks the part the narration names.
- Someone half out of an opening: what is outside + what is inside must add up to ONE body (head/torso out ≈ the length
  from waist to head; legs + hips inside). Check it from both views (inside and outside) at the same moment.

## 3. Hands and arms (the most frequent miss)
- **Reach check every hand target numerically**: |hand − shoulder| ≤ 0.95 × 180 × scale. Print it. If it fails, move the
  person, not the hand (a clamped arm leaves the hand short of the thing it should hold).
- Hands that HOLD something land ON it: the fist on the belt, the palm on the pane edge, the bolt THROUGH the fist (head
  above, thread below). No floating fists, no fists beside the object.
- **No arm across a face.** A target above or across the head crosses the face — change hands (the hand nearer the
  object takes the high grip) or move the person closer.
- Two people holding one thing: each hand on its own side, nobody's arm through somebody's head.
- Casts/bandages follow the bone: drawn by the rig along the forearm (`cast` / `bandage` props), never a separate shape
  rotated by eye.

## 4. Layer order = real depth
- Ask "what is nearer the camera?" for every overlap: a pane being fitted into a frame is BEHIND the man standing
  outside; his hands go OVER it. Gripping fists draw AFTER the thing they grip. Beards over resting arms. A blanket
  over the legs, arms over the blanket.

## 5. Physics and wind
- Airflow goes nose → tail: hair, tie, shirt, loose arms all trail AFT; a body is PINNED flat by the airflow (fast small
  buffeting, never slow-motion flapping).
- **Direction of travel:** the ground slides toward the vehicle's TAIL (nose-left jet → grass/runway move RIGHT). Check
  the sign in code (`x = start - px`, `px = -pos·K` for nose-left) and compare two sharp frames (023 v3.1 went backwards).
- Things that move along the ground move at the vehicle's speed: ground/grass/runway marks scroll by `pos × px/m`, each
  depth row by its parallax (`GrassField scroll/refY/horizon/speed`) — near rows faster and motion-blurred.
- Landings: main wheels first, nose wheel ~0.5–1 s later, a puff of tyre smoke swept aft, a jolt that also moves
  anything loose (the limp captain).
- Pitch about the main gear; impacts get a 3–6 px camera shake over ~5 frames.

## 6. Clock / labels / captions
- The on-screen meter matches the picture (no 6,000 ft while the wheels are on the runway).
- Faces, hands and the key prop stay out of the caption band (y 1190–1382). Shift the camera or the set — never let the
  captions sit on the thing the line is about (e.g. the cast on "broken").
- Labels and titles clear the HUD (top-left: clock + decision tally down to y ≈ 450, x < 400).

## 7. Judgement calls (allowed, but say so)
If an idea is tried and it looks worse than the simpler shot (e.g. the 023 side-cutaway of the cockpit with the captain
half out — three versions looked cramped and tangled), keep the clearer shot, record WHY in LESSONS.md, and tell the
owner in the delivery message.

## 8. Before you say "done"
☐ every key-word still checked at full size · ☐ reach numbers printed for every hand target · ☐ facts ledger lines for
every pose/injury/part · ☐ left/right checked for every person facing the camera · ☐ layer order checked for every
overlap · ☐ ground/wind direction + speed checked (two frames compared) · ☐ captions/HUD clear of faces/hands/key props · ☐ 2 fps contact
sheet of the final render reviewed · ☐ automated QA (qa_video, qa_retention ≥ 85, loudness) passed.
