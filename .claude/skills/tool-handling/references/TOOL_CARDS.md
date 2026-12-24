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
- SEE ALSO 2026-12-24 (animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md "0. The rig's reach (measured 2026-12-17, Goliath)"; on OUR rig a hand tops out near the hair line (about y -590): plan the action below that, or draw the arm in the shot): Splitting on a block: raise overhead (anticipation 10 f), swing down in an arc, the head lands IN the log top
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
- Gripped at chest height with the forearm level and the shaft through the fist; REPLACED 2026-12-24 (see animation-physics/references/04_HOLDING_AND_CARRYING.md "Part D — Object-by-object table"; a staff plants with the OPPOSITE foot (owner 2026-12-18); the grip comes from the `shaftHold` plan): the foot of the staff planted ahead in
  the walk on the same side as the stepping foot. The elbow points down (r [172, −308] for an upright staff).
- **NEVER `pose="staff"` or `pose="spear"`** (owner, Goliath re-cut 2, 2026-12-21: David's arm folded across his chest to the
  staff). Both named poses fold the elbow inward. Give explicit hands instead and keep the elbow at the side:
  `hands` r ≈ [152, −316] (walking: through `walkHands` so the hand still rides the step) + `elbowsAtSides`, the shaft in
  `hold={{r: <Staff up={330} down={316} />}}` so its tip ENDS at the ground. The code check warns on both pose names.
- The staff's tip touches the ground beside the foot; the top stays clear of the face and of anything tall behind the head.

## BUNDLE / BAG / SACK CARRIED IN ONE HAND — built: Goliath re-cut `B7x` (`ClothBundle`)
- A cloth bundle (bread and cheese for the brothers, 1 Sam 17:17–18) is carried BY ITS KNOT from a STRAIGHT arm: the fist
  closed on the knot beside the thigh, the bundle hanging below the fist, clear of the ground. The arm is nearly straight
  (the weight pulls it down), the shoulder on that side a little lower.
- **Tells it is wrong:** the bundle pressed against the hip with the elbow bent in a zigzag; the bundle beside an open
  hand; a bundle that does not swing a little late behind the step.
- OUR RIG: hand ≈ [−102, −214] (rest), `elbowsAtSides`, the bundle in `hold={{l: …}}` scaled to the HAND (about 0.7 for
  `ClothBundle`), a small swing from the walk (`walkHands` amplitude ≈ 0.3 on the carrying side, less than a free arm).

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
- **THE CAST IS SHOWN BEFORE THE HIT** (owner, Goliath re-cut 2, 2026-12-21: "it just feels it goes straight to that").
  Built: `DavidCast`, `B16c`, `B16d` in src/goliath/v3/GoliathScenesV3.tsx. The whirl's phase is corrected so the pouch is
  at the TOP of its circle exactly on the release frame; the loop opens wider as the shoulders turn; after the release the
  hand follows through down and forward and the EMPTY sling swings on; the stone leaves along the tangent with a short
  streak and stays inside the frame for three frames or more (about 90 px a frame at 1080 wide; a true-speed stone is gone
  in one). While the sling passes behind the thrower it is drawn UNDER the rig so it never crosses his face. Frame the
  thrower small enough that the hand, the whole loop and the first metres of flight are inside the picture.
  Sound: the whirl from the cut to the thrower, 5 dB lower while the picture is on the target, ending on the release with
  one short swish; the hit keeps its own crack.

## HELMET (putting on / taking off) — built: Goliath S7, S7b (`Look.headLift` on `helm: 'bronze'`, `HelmetProp`)
- REPLACED 2026-12-24 (see tool-handling/references/TOOL_CARDS.md "HELMET (putting on / taking off)", its last point; the elbows stay DOWN beside it; never raise it to the chest: it is carried low, in front of the belt): A helmet is put on and taken off with BOTH hands on the brim at the sides of the head, elbows out and up, the head
  ducking slightly into it; off: lift straight up a little, then forward and down, held at the chest by the brim, bowl
  down or tucked under one arm against the ribs (clamp grip, 04 Part B).
- Someone else putting it on (Saul on David): he stands BEHIND/above (taller), both hands on the brim, lowers it onto the
  head, lets go and steps back; the wearer's head dips 1–2° as the weight lands.
- OUR RIG: hands top out at about y −590 (07 §0) — the brim, not the crown. Swap the rig helmet for `HelmetProp` (same
  shape) at the moment it leaves the head, the prop's brim exactly where the rig's was, and carry the prop in the hands.
- **THE HANDS MUST BE SEEN ON THE BRONZE, FOR THE WHOLE ACTION** (owner, Goliath re-cut 2, 2026-12-21: "make sure the taking
  off and or putting on their armor with their hands by david and saul looks realistic"; in v3 Saul's hands were tiny fists
  that slid behind David and showed as two purple stumps, and David's hands hid behind the helmet). Built: `B8x`, `B9x`.
  - **Layer order when someone ELSE puts it on:** giver `layer="body"` → wearer (whole) → giver `layer="arms"`
    (`feetHidden shadow={false}`) → the giver's FINGERS drawn last, lying on the bowl. The giver's hand targets are computed
    FROM the helmet's place in the picture (convert picture points into the giver's rig units), one hand on each side of the
    bowl a little above the brim, with explicit `elbows` (≈ 50 out and 112 below each hand) so the arms never fold.
  - **He does not vanish after it lands:** one small push down as it seats (the wearer dips 1–2°), then a small straightening
    turn that dies away in about half a second, hands still on it at the cut. Never slide the arms behind the wearer.
  - **Taking it off yourself:** the hands rise CLOSE to the body, pass OUTSIDE the cheeks only near the top (a path that goes
    wide early reads as "hands up" or a shrug), relaxed on the way, closing to a `grip` in the last fifth of the reach, on
    the brim at the SIDES of the head. Draw `layer="body"` → `HelmetProp` → `layer="arms"` so the fingers are IN FRONT of
    the brim, then lift.
  - Check five full-size stills: hands away, hands arriving, hands on, the push or lift, the last frame before the cut.
- **HOLDING IT OUT TO SOMEONE (owner, Goliath double check, 2026-12-21: "saul is gripping helmet unrealistic or weird").** A
  helmet in the hands is a BOWL: carry it like a jar. `const plan = jarHold([hx, hy - 0.52 * w - 14], 1.96 * w)` then
  `{...rigProps(plan)}` (w = the helmet's width in the holder's rig units): the hands sit at the bowl's lower corners,
  palms in. Keep it LOW, in front of the belt (centre about y -195), 8 % smaller than on the head, and give explicit
  `elbows` (about [-106, -308] and [106, -308]) so both arms hang straight beside it. Order: `layer="body"` → `HelmetProp`
  → `layer="arms"`. NEVER raise it to the chest: a thing as wide as the chest cannot go there without a sleeve crossing
  it. He offers it by carrying it ACROSS (about 50 units) and leaning with it. No hand-drawn thumbs or heels pasted on.
  Built: `B8y` in src/goliath/v3/GoliathScenesV3.tsx.
