# Tool cards — how each object is held and used (rig numbers for our 2D rig)

Each card: what it is · how it is held · the motion · rig recipe · the tells (what makes it read). Period notes are for the
1st century unless stated. Add a card whenever a new object is handled on screen.

## PLANE (runcina, Roman carpenter's plane) — built: Joseph S15a
- Wooden stock on an iron sole, iron blade at ~45° held by a wedge, a grip at each end (rear handle, front knob/horn on
  many finds). Real length ~0.2–0.45 m. Drawn: `RomanPlane` (side view), 230 rig units long, `ky 0.7`.
- Held: rear hand round the rear handle (fist, drives), front hand on the front grip (presses down). Both hands IN FRONT of
  the body, the plane out ahead along the beam.
- Motion (0.8 s cycle): push 0.5 s driven by the hips (body +15 cm), shaving curls out of the mouth; return 0.3 s with the
  plane lifted a finger's height; shavings pile up on the bench, one more per stroke.
- Rig: bench `k 0.66`; heel = body + (−0.05 + 0.06·push) m; hands `at(17, −30)` / `at(90, −27)` on the plane.
- Tells: a shaving curl, the plane visible between the fists, handle tops above the fingers.

## FRAME SAW (bow/H-frame saw)
- An H-shaped wooden frame, the blade stretched across the bottom, a twisted cord (with a toggle stick) tensions the top.
- Long cuts: two hands on the frame's upright/handle; the free foot braces the board on a low trestle; the cut follows a
  marked line. Small cuts: one hand on the saw, the other flat on the board beside the cut, thumb guiding.
- Motion: long even strokes (~0.6 s each way), sawdust falls on both sides, the blade sinks into the kerf.
- Tells: the blade IN the kerf (never floating above the wood), the free hand pinning the board, sawdust.

## ADZE (the carpenter's main shaping tool)
- A blade set crosswise to the handle (a hoe-like axe). Used to dress beams: the worker stands beside/astride the beam
  and swings DOWN and TOWARD himself in short chopping strokes along the grain.
- Held: both hands near the handle's end (or one hand for a small adze, the other steadying the wood).
- Motion: anticipation (raise to shoulder height, 8 f) → fast swing (3–4 f, motion blur) → bite into the wood (chip flies
  forward, small shake 3 px) → pull free (6 f).
- Tells: chips curling off, the blade lands on the beam's surface, feet planted wide.

## CHISEL + MALLET
- Chisel held in the non-dominant fist, upright or tilted, its edge ON the mark; wooden mallet in the dominant hand.
- Motion: light taps (2–3 per second); the chisel hand never moves on the tap — the mallet arcs from the elbow.
- Rig: chisel hand near the work at chest/belly height, mallet hand above it to the side (never the same height).
- Tells: the mallet hits the chisel's END, chips at the edge, the chisel hand steady.

## HAMMER / NAIL
- Hammer by the end of the handle; the other hand holds the nail upright between thumb and fingers until it bites, then
  lets go. Strike from the elbow/wrist, a small arc; impact = 2 px shake, a tick sound.

## AXE (felling/splitting)
- Two hands: one at the end of the handle, the other slides from near the head to the end during the downswing.
- Splitting on a block: raise overhead (anticipation 10 f), swing down in an arc, the head lands IN the log top
  (impact flash + chips + 4–6 px shake), the halves fall apart in steps (crack → split → fall). See sack1204 rule (5).

## BOW DRILL
- A bow whose string loops once round a vertical spindle; the other hand presses a socket stone/block on the spindle top.
- Motion: saw the bow back and forth (0.3 s strokes), the spindle spins, a dust/smoke curl at the tip.

## CARRYING A BABY (cradle hold) — built: Joseph S10 `MaryCarry`
- The head rests in the crook of one elbow; that forearm runs under the body, hand cupping the bottom/legs; the other hand
  rests over the chest or supports the back. Held at chest height, close to the body, the baby turned slightly toward the
  carrier. Never at the belly like a parcel; never held out at arm's length.
- Draw order: upper arms → the Child (swaddled bundle, face visible) → the cradle forearm → the supporting forearm.
- A newborn (swaddled) ≈ 50 cm; on the rig draw him ~1.3× so the face reads; his head 0.45 × the carrier's hand span.
- While walking: the whole carry rides the hip bob + lean (`plantedStride`); the arms do NOT swing.
- Tells: baby's face visible, the elbow crook under His head, one hand on top.

## LEADING A DONKEY / HORSE — built: Joseph S10
- The handler walks at the animal's head (near side), a lead rope from the halter to the hand, with a small sag; the hand
  at hip height, elbow relaxed; the other arm swings with the walk (opposite to the near leg).
- Both walk the SAME speed (`walkSpeed = v·400`, Equine `speed = v`) in the direction they face.
- Tells: rope drawn halter → fist, the animal's head beside or just behind the handler, matching speeds.

## TIGHTENING A GIRTH / PACK STRAP — built: Joseph S2
- One hand pulls the strap's free end UP along the saddle's side; the strap runs saddle → fist → tail below the fist.
- Tells: the strap drawn and taut in the pull, the fist closing over it (strap drawn behind the person, fist on top).

## TORCH — built: Joseph S8 `TorchSoldier`
- Held upright or slightly forward at head height in one fist, never horizontal; the flame leans back with the walking speed
  and up from heat; a warm glow on the holder's face/shoulder and the ground; smoke streams back.
- A torch always has a PERSON holding it (owner: "show people with torches … better than floating torches").

## STAFF / SHEPHERD'S CROOK
- Gripped at chest height with the forearm level and the shaft through the fist; the foot of the staff planted ahead in
  the walk on the same side as the stepping foot. The elbow points down (r [172, −308] for an upright staff).

## WATER JAR
- Large jar: carried on the shoulder (one hand up holding the handle/neck, elbow up — a BIG pose) or on the head with one
  hand steadying it. Small jug: by the handle at the side, the arm straight down, the body leaning slightly away.

## SLING (shepherd's / war sling; 1 Sam 17:40, Judges 20:16) — built: Goliath S10, S14, S15 (`Sling`, `HangingSling` in src/goliath/GoliathSets.tsx)
- **Object:** two braided cords (wool, flax or leather; each roughly an arm's length — lengths vary, keep it near the
  hand-to-ground distance) joined by a small woven or leather pouch; one cord ends in a finger loop, the other in a knot
  that is pinched and released. Stone: a smooth stream stone, a little smaller than an egg. NOT a stick, NOT a Y-shaped
  slingshot (that is modern).
- **Grip:** the finger loop on the middle/ring finger, the release knot pinched by thumb + index of the SAME hand; the
  pouch hangs below with the stone. Both cords leave ONE fist.
- **At rest / carried:** it hangs from the fist — simulate it (`HangingSling` = `chainAt`, stiffness 0.25, damping 2);
  the pouch lags every hand move and settles. Never a keyed curve.
- **Whirl:** under spin the cords are STRAIGHT (tension), pouch on the circle's rim, 1–3 turns, speeding up. Overhead
  (flat ellipse above the head) or a vertical circle beside the body — both are real. OUR RIG: the hand cannot get above
  the big cartoon head (07 §0), so use the vertical side circle.
- **Release:** one cord is let go as the pouch swings toward the target; the stone leaves on the TANGENT, then a nearly
  straight fast line (small drop), the empty pouch whips on and falls slack. The body: a step toward the target, the arm
  follows through. Throw time ≈ 6–8 f.
- **Tells it is wrong:** cords from two hands; a stick; a rubber-band slingshot; the stone flying off radially; a stiff
  sling hanging sideways.

## HELMET (putting on / taking off) — built: Goliath S7, S7b (`Look.headLift` on `helm: 'bronze'`, `HelmetProp`)
- A helmet is put on and taken off with BOTH hands on the brim at the sides of the head, elbows out and up, the head
  ducking slightly into it; off: lift straight up a little, then forward and down, held at the chest by the brim, bowl
  down or tucked under one arm against the ribs (clamp grip, 04 Part B).
- Someone else putting it on (Saul on David): he stands BEHIND/above (taller), both hands on the brim, lowers it onto the
  head, lets go and steps back; the wearer's head dips 1–2° as the weight lands.
- OUR RIG: hands top out at about y −590 (07 §0) — the brim, not the crown. Swap the rig helmet for `HelmetProp` (same
  shape) at the moment it leaves the head, the prop's brim exactly where the rig's was, and carry the prop in the hands.
