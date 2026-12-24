# 04 — ★ HOLDING AND CARRYING (read this EVERY time a hand touches anything)

The owner: "I put tons of emphasis on this … Claude gets this wrong so often." Real past mistakes on this repo:
- a lamp floating beside the hand;
- a hand through a book cover, and an "invisible book" (a holding pose with an empty hand);
- a reader's two fists touching instead of holding the scroll rollers a scroll-width apart;
- a scroll held across the face like a phone;
- desk arms falling through the table;
- clasped prayer hands crossing into an X;
- a shield held from the front with a hand showing;
- an axe that didn't land on its target;
- Christ's hands not on the table he flips;
- a writer's hands crossing and stacking.

Every one of them breaks a law below.

---

## Part A — The 12 laws of holding

1. **CONTACT.** The object touches the hand at real contact points: the palm and/or the finger pads. There is no gap
   between skin and object, ever. Check at full size: zoom in on every hand–object contact.
2. **WRAP.** Fingers go AROUND the object: they disappear behind it, and only the parts in front show. The thumb comes
   from the OTHER side. A hand "beside" a handle is not holding it.
3. **LAYERING (what is in front of what).**
   - For a handle, pole, bottle or cup: the palm is behind the object, the object goes over the palm, and the fingers wrap
     over the object. Draw order: palm/back of the hand → object → front fingers and thumb.
   - For a flat object resting on the palm (a book, a plate, a tray): the object goes on top, and the fingertips curl over
     its edge.
   - On our rigs this is `hold` (Person: the prop is drawn between the palm and the wrapping fingers). For Stickman, use
     `hold` + `holdGrip`, or `handOff` when the scene draws its own fingers.
4. **GRIP MATCHES THE OBJECT** (Part B). Size, shape, weight and use decide the grip: a mug by its handle, a sword by its
   hilt, a baby in a cradle hold, a coin in a pinch. Never use one generic "fist" for everything.
5. **NO INTERPENETRATION.** The object never passes through the hand, the body, the clothes, another object, a table or
   the floor. Fingers never pass through the object. A held object in front of the body is drawn in front of it; one at
   the side passes beside the hip, not through it.
6. **THE OBJECT HAS SIZE AND THE HANDS RESPECT IT.**
   - Two hands on one object are exactly that object's width apart: a box 40 cm wide puts the hands about 40 cm apart, on
     its sides.
   - The object's size is real compared with the person (file 06 size table). Scale the object first, then place the hands.
7. **THE OBJECT HAS WEIGHT AND THE BODY SHOWS IT** (Part E):
   - The arm straightens under a heavy hanging load.
   - The shoulder drops on the loaded side.
   - The body leans away from the load (counter-lean).
   - The stance widens, steps shorten and slow down.
   - The face strains, and the breath gets heavier.
   - A light object shows none of this, and a heavy object NEVER moves like a light one.
8. **THE OBJECT IS ATTACHED TO THE HAND WHILE HELD.**
   - It moves with the hand exactly: parent it to the hand, and never animate it separately "near" the hand.
   - It rotates with the forearm and wrist.
   - Flexible parts swing with a lag: a bag's body, a lantern on a bail, a rope, cloth, a censer on chains.
9. **GRAVITY KEEPS ACTING ON THE OBJECT.**
   - Anything hanging hangs straight DOWN from its grip point: a bucket, a lantern, a bag on a strap, a dead hare.
   - The grip point is directly above the object's centre of mass. When the hand moves, the hanging object swings like a
     pendulum and lags behind.
   - A tilted container tilts its liquid's surface to stay level.
10. **THE ACTION IS PHYSICALLY POSSIBLE.**
    - The hand can reach that point: arm length is fixed (`ikLimited`).
    - The wrist angle is inside its limits.
    - The grip is strong enough. Nobody holds a heavy box by pinching one corner, or a full jug by two fingertips.
11. **BOTH HANDS ALWAYS HAVE A JOB.**
    - The free hand does something real: it steadies the object, balances the body, rests, or gestures.
    - A pose meant for holding never has an empty hand (the "invisible book" bug).
    - A hand never hovers in the air "near" something.
12. **THE EYES GO TO THE OBJECT** when grabbing, putting down, handing over, pouring or aiming. Once it is held securely
    and is familiar, the eyes are free.

---

## Part B — The grip library (pick one for every held object)

| Grip | Hand shape | For | Rig hand |
|---|---|---|---|
| **Power (cylinder) grip** | all 4 fingers wrap fully around, thumb wraps the other way and overlaps the fingers; the handle runs diagonally across the palm (from the index knuckle base to the heel of the hand on the little-finger side) | sword hilt, axe/hammer haft, staff, spear, broom, rope, rail, bat, oar, torch, bottle neck (hard) | `fist`/`grip` (Person), `hold` (Stickman) |
| **Hook grip** | fingers curled like hooks at the middle joints, thumb NOT used (resting beside); the arm hangs straight | bucket bail, bag handles, suitcase, basket handle, lantern bail, carrying a jacket on a finger | `grip` with the thumb relaxed |
| **Precision pinch (tip)** | thumb tip meets the index tip (± middle) | coin, needle, seed, small key, a single page corner, a grape, a pill | `pinch` |
| **Lateral (key) pinch** | thumb pad presses the side of the bent index | key in a lock, card, ticket, thin plate edge | `pinch` |
| **Tripod (pen) grip** | thumb, index and middle fingertips around the shaft; the shaft rests in the web of the thumb, pointing back over the knuckle; the ring and little fingers curl under and rest on the paper | pen, quill, brush, chopsticks (one), stylus, a small knife cutting | `pinch`/custom |
| **Spherical grip** | fingers spread around a ball shape, fingertips and palm touching | apple, ball, orange, jar lid, doorknob, a stone | `cup`/custom |
| **Disc grip** | fingertips around the rim, thumb opposite | lid, plate edge, coin box, cap | custom |
| **Flat palm support** | open hand under the object, fingers flat or slightly curled up at the edge | tray, plate, book (icon style), a baby's bottom, bread | `open`/`cup` |
| **Cradle** | forearm under the object, hand cupping its far end, the object against the chest | baby, puppy, a bundle of firewood, a pile of books, a lamb | custom (whole arm) |
| **Clamp / pinch between hand and body** | object held under the arm against the ribs, the forearm pressing | rolled scroll, newspaper, a loaf, a helmet, a small box | arm pose + layering |
| **Two-hand side grip** | palms on two opposite sides, fingers spread, pressing inward (or fingers hooked under the bottom edges) | box, crate, chest, jar, a big book, a painting | `open`/`grip` |
| **Bottom grip (from below)** | hands under the bottom corners, fingers curled up around the bottom edge, palms up | heavy box, crate, table, stretcher, sack | `grip` palm-up |
| **Shoulder carry** | the object on top of the shoulder, one hand up on top or in front to steady it | sack, log, beam, plank, ladder, a child (on the shoulders), a pole | arm up |
| **Head carry** | the object balanced on the head (a cloth ring under it), one hand up steadying or both free; very upright posture, smooth gliding walk | water jar, basket, bundle | arm up |
| **Back carry** | straps over the shoulders or a tumpline across the forehead, the body leans forward | pack, bundle, a person piggyback | arms holding straps |
| **Hip carry** | the object rests on the hip bone, the arm wraps around it, the hip pushes out to the side to make a shelf | basket, water jar, a toddler | arm wrap + hip shift |

**Finger details for every grip:**
- Knuckles line up in an arc (index to little finger); each finger's curl follows the surface it holds.
- The little finger side grips hardest on tools (a hammer is held with the little and ring fingers tight).
- On a round handle, the fingertips meet the thumb (or overlap) only if the handle is thinner than about 4 cm. On thick
  things, a gap remains between fingertips and thumb.
- Pressure shows: the fingertips flatten a little against the object, the knuckles whiten (in close-ups) when the grip
  is hard, and the tendons on the back of the hand show.

---

## Part C — The contact recipe (do this for every held prop)

1. **Choose the grip point on the object** (the handle, the edge, the centre of the bottom). Mark it at (0,0) in the prop's
   drawing, with its "business end" in a known direction (Stickman `hold` convention: grip at (0,0), business end toward −y).
2. **Choose the grip type** (Part B) and the hand shape.
3. **Place the hand so the palm centre (or the finger hook line) sits ON the grip point**, rotated to match the
   forearm. For two-handed objects, place the object first, then solve each arm to its contact point with IK.
4. **Layer it:**
   - back of the hand → object → front fingers and thumb;
   - or object on top of the palm → fingertips over the edge;
   - Person rig: `hold` does this. Custom fingers: draw them after the prop.
5. **Make the object follow:** parent it to the hand (or both hands; with two hands, the object's transform is defined
   by both contact points and the arms follow it).
6. **Add secondary motion** to the flexible parts: hanging things swing as pendulums (period ≈ 2π√(L/g): a 30 cm bucket
   bail swings with a ~1.1 s period); liquids slosh; cloth sways.
7. **Check at full size** that:
   - there are no gaps or overlaps;
   - the thumb is opposite the fingers;
   - REPLACED 2026-12-24 (see real-hands/SKILL.md "3. Rules for building a shot with a hand in it"): the hand is about 0.75–0.8 of the head height;
   - the object is at real size;
   - draw order is right everywhere;
   - the free hand has a job.

---

## Part D — Object-by-object table

Sizes are for an adult of ~1.75 m. "Hand" = the grip in Part B.

| Object (real size) | How it is held | Where on the body | What the body does |
|---|---|---|---|
| **Book / codex** (20×28 cm, 1 kg) | closed: on the flat palm with the fingers over the bottom front edge and the thumb on top of the cover (icon style), or clamped against the chest with the forearm across it, or held by the spine at the side; open: both hands under the covers (palms up) or thumbs inside holding the pages flat, fingers behind | chest height when reading (25–35 cm from the face), the head tilts down 15–20° | the elbows rest at the sides; a hand NEVER passes through the cover; the page edges show the thickness |
| **Large Gospel / big book** (30×40 cm, 3–5 kg) | both forearms under it against the chest, or one hand under, the other steadying the top | chest | leans back slightly, both elbows bent ~90° |
| **Scroll, rolled** (30–40 cm × 6 cm) | power grip in the middle, or clamped under the arm | at the side or under the arm | — |
| **Scroll, open** | both hands each holding one roller (power grip, vertical rollers), the hands a scroll-width apart (30–50 cm), the open sheet between them | chest height, elbows DOWN at the sides, the scroll tilted toward the eyes | NEVER two fists touching; never held across the face like a phone |
| **Single sheet / letter** | pinch at the top corners (two hands), or one hand pinching one edge with the sheet hanging or curving | chest/face height | the paper bends under its own weight; it flutters in wind |
| REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "3. Which shape for which action"; a reed pen, never a quill): **Pen / quill** | tripod grip, the shaft resting in the thumb web pointing back over the knuckle | on the paper; the forearm rests on the desk, the other hand flat holding the paper | the wrist and fingers write, the elbow barely moves |
| **Cup / mug** (8 cm × 10 cm, 0.3–0.5 kg full) | mug: index, middle (± ring) fingers through or around the handle, the thumb on top of the handle; cup without a handle: spherical/cylinder grip around the body with the thumb opposite | in front of the chest when held, at the lips when drinking | a hot drink is held by the handle; a full cup is carried level and slowly |
| **Bowl** | both hands under it (cupped) or one hand under with the thumb over the rim | chest | carried level, the eyes on the contents if full |
| **Plate** | flat palm under it with the thumb on top of the rim, or the rim pinched between the thumb (on top) and the fingers (under) | chest/waist | level |
| **Tray** | one hand flat under the centre (waiter: on the fingertips, raised at the shoulder), or two hands on the side handles | waist or shoulder | balanced level; the body stays upright; it tilts only to unload |
| **Bottle / jug / pitcher** | the neck or body in a power grip, or the handle with a hook/power grip; pouring: the other hand may support the bottom | — | full = heavy (a 2 L jug weighs 2+ kg): straight arm when hanging |
| **Water jar / amphora** (40–70 cm, 10–20 kg full) | by the two handles (two hands), on the shoulder (one hand up holding a handle), on the head on a cloth ring, or on the hip | head/shoulder/hip | very upright posture on the head; leaning away on the hip |
| **Bucket / pail** (10 L ≈ 10 kg) | hook grip on the bail, the arm straight down, the bucket hanging plumb under the hand | at the side, just clear of the leg | shoulder dropped on that side, the body leaning AWAY, the free arm out for balance; water sloshes; two buckets (one each side) = an upright body and short steps; a yoke puts them on the shoulders |
| **Bag / sack (hand-carried)** | hook grip on the handles | at the side, hanging | same as the bucket, but the bag body bulges and swings |
| **Sack (heavy grain, 25–50 kg)** | over one shoulder with one hand up around it, or hugged against the chest, or two people | shoulder | bent forward under it, a slow walk, the knees bent |
| **Backpack / satchel** | straps over the shoulders; a satchel strap across the chest to the opposite hip, the bag bouncing at the hip | back/hip | the strap presses the cloth; the bag bounces at half the step rate, lagging |
| **Box / crate / chest** (40×30×30 cm) | two hands on the opposite sides or under the bottom corners; elbows bent, the box against the belly/chest | waist/chest | can't see the feet; leans back; small steps; heavy: lift with the legs |
| **Basket** | by the handle (hook grip) over the forearm (the handle in the crook of the elbow, the hand forward), on the hip, or on the head | elbow crook/hip/head | — |
| **Lantern / oil lamp** (clay lamp 10 cm; hanging lantern 25 cm) | clay lamp: on the flat palm or held by its handle/nozzle with a pinch-power grip, the flame UP and level; lantern: hook grip on the bail ring, hanging plumb, swinging | chest (to light the face) or at the side (walking) | the flame always points up (it tilts against motion when moving); light falls on the face/hand; it's never floating near the hand |
| **Candle** | power grip around the candle or its holder, the flame up, the other hand cupping round the flame to shield it | chest | slow walking; the flame leans back when moving |
| SEE ALSO 2026-12-24 (animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md "0. The rig's reach (measured 2026-12-17, Goliath)"; on OUR rig a hand tops out near the hair line (about y -590): plan the action below that, or draw the arm in the shot): **Torch** (60–80 cm) | power grip at the lower third, raised forward or overhead | head height | the flame and smoke trail behind as it moves |
| **Staff / walking stick** (1.6–1.9 m) | power grip at chest–shoulder height; walking: it plants on the ground with the opposite foot (staff and foot together), the hand slides/carries it forward | side | taking weight on the staff tilts the body toward it |
| **Spear / pole** | file 05 weapons | — | — |
| **Sword** | file 05 weapons | — | — |
| **Shield** | strapped to the forearm + a grip near the far edge (or a central boss grip); seen from the FRONT, no hand shows | in front of the body or at the side, held up toward a threat | heavy (5–8 kg): it lowers when tired |
| **Axe / hammer / pickaxe** | two hands on the haft: the bottom hand at the end, the top hand slides from near the head (wind-up) down to the bottom hand (strike) | — | file 05 |
| **Rope (pulling)** | two hands, power grip, thumbs pointing the same way along the rope, hands 20–40 cm apart; the rope runs over the palm | — | leans back, feet planted; the rope is straight (a taut line) between the hands and the load; slack rope sags in a curve |
| **Bread / food** | file 05 eating | — | — |
| **Coin / small item** | pinch, or resting in the palm (cupped); thrown with a flick | — | the eyes look at it |
| **Key** | lateral pinch | — | inserted, then the WRIST turns |
| **Phone (modern)** | four fingers behind it, the thumb on the screen side, the little finger supporting the bottom; at the ear: the elbow out to the side and DOWN | — | Stickman `phone` pose |
| **Umbrella** | power grip on the handle, the shaft resting on the shoulder or vertical | — | wind pulls it; the arm resists |
| **Broom** | two hands on the handle (one near the top, one at mid-shaft), sweeping in arcs low on the floor | — | the body turns with each stroke |
| **Painting / sign / board** | two hands on the sides or bottom corners | chest/overhead | wide flat things catch the wind |
| **Flag / banner** | power grip on the pole; two hands for a big flag; the pole end against the hip/belt for long marches | — | the cloth waves (`clothWave`) |
| **Censer** (on chains, 1 m) | thumb and fingers hold the top ring/chains; swinging forward on an arc and back; the chains stay taut while swinging | — | smoke trails (`thermalParticles`) along the arc |
| **Icon (panel)** | two hands on the sides or bottom, held upright facing the viewer or the faithful, at chest height | — | procession: slow and steady |
| **Cross (hand cross)** | power grip on the lower shaft, held upright in front of the chest | — | blessing: it moves in the shape of a cross |
| **Large cross / beam** (carrying) | on the shoulder: the crossbeam across the back of the shoulders with both arms over it, or the long beam on one shoulder with the end dragging | — | bent forward, slow, stumbling under its weight (holy figures: dignity even when struggling) |
| **Tool: saw / knife / chisel** | power grip; a knife: the index finger along the spine for control; cutting on a board with the other hand holding the food (fingertips curled under, "claw") | — | the eyes on the cut |
| **Fishing net** | gathered in folds over the forearm, thrown with a twisting throw so it spreads; hauled in hand over hand | — | wet nets are heavy and drip |
| **Oar / paddle** | two hands: one on the top grip, one lower on the shaft | — | the stroke uses the torso (pull with the back, not only the arms) |
| **Reins** | file 05 riding | — | — |
| **Instrument** (lyre, drum, tambourine) | lyre: held against the chest/hip with one arm, the other plucks; tambourine: held by the rim, struck by the other hand or shaken | — | — |
| **Wounded/sleeping person / baby / animal** | Part H | — | — |

---

## Part E — Weight changes everything (the load ladder)

| Load | How it shows |
|---|---|
| **Feather-light** (paper, flower, cup) | Held with the fingertips; quick, graceful, overshooting moves. |
| **Light** (book, lamp, bread; < 2 kg) | One hand. Normal posture and normal speed. |
| **Medium** (full bucket, chair, child's bag; 5–15 kg) | **One-handed:** the arm hangs straight, the shoulder drops 2–5 cm on that side, the upper body leans 5–10° away, and the free arm lifts out for balance. **Two-handed:** held close to the belly. Movement is 20–30 % slower, steps shorter. |
| **Heavy** (sack, crate, a small child; 15–30 kg) | **Lift:** two hands, close to the body, a deep knee bend, the back straight, the face straining, a breath held. **Walk:** 30–50 % slower, a wide stance, short steps, the body leaning back (load in front) or forward (load on the back). Rests often. |
| **Very heavy** (stone block, adult person; 40 kg +) | Two people, or a slow struggle. Knees always bent; tiny steps; the whole body shakes a little. Lowering is controlled (never dropped unless on purpose). The heavy thing lands with a thud and no bounce (`heavyMove`). |

**Counter-lean rule:** the person + object together must have their combined centre of mass over the feet.
- A load in front leans the body back.
- A load on one side leans the body to the other side.
- A load on the back leans the body forward.

Size the lean to the load: a 10 kg bucket tilts an adult about 5–8°.

**Arm rule for hanging loads:**
- A heavy hanging load straightens the elbow completely (the muscles let the bones take it).
- A light one keeps the elbow slightly bent.
- Carrying something in front with bent arms is tiring, so it creeps down over time and gets hitched back up with a little
  bounce (hitch = a quick 4–6 f lift-and-catch).

**Effort signs:**
- **Face:** brows down, eyes squinted, teeth clenched or lips pressed, cheeks puffed, holding the breath on the lift and
  exhaling hard after.
- **Neck:** tendons visible.
- **Hands:** trembling at the limit.
- **Body:** sweat on long carries.
- **Feet:** stepping heavily (the foot lands flat with a thud, cloth and body compress a little on each step).

---

## Part F — Carrying while walking

- The walk gets shorter, slower and wider; the hips bob less (people avoid jolting the load); the arm holding the load
  does NOT swing — the free arm swings more, or reaches out for balance.
- Hanging loads (bucket, bag, lantern) swing as pendulums at their own period, slightly out of phase with the steps, and
  bump the leg if too close (people hold them a little away from the leg).
- Liquids slosh opposite to the motion on starts and stops; full open containers are carried slowly with the eyes on
  them.
- Head-carried loads: the walk becomes smooth and gliding, the head very level, the neck straight, small steps.
- Loads against the chest: the person can't see their feet, looks around the load, leans back.
- Long things (planks, ladders, beams): balanced at their middle on a shoulder; turning swings the far ends in a wide arc
  (danger to others — good comic beat on Stickman); going through doors needs tilting.
- On stopping: the load keeps going for a few frames (it continues forward/swings), the carrier braces.
- Fatigue over time: the load sinks, the posture sags, a stop to re-grip/shift it to the other hand, a hitch.

---

## Part G — Frame-by-frame actions with objects (30 fps; scale times by the weight)

### G1. Picking up (light object from a table, ~25–30 f)
1. f0–4 — the **eyes** find the object (saccade), and a blink if the head turns far.
2. f3–8 — the **head** turns toward it, and the body leans if the object is beyond 70 % of arm's reach.
3. f6–18 — the **reach**: shoulder, then elbow, then wrist, on an arc (rising slightly, then descending onto it). The hand
   OPENS during the reach and pre-shapes to the object (a wider aperture than the object, ~1.3×), reaching its widest
   about 2/3 of the way.
4. f18–21 — the **contact**: the hand slows down in the last 20 % (precision), and the fingers close around the object
   REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "4. Finger timing (built in — do not fight it)"): (the index first for a pinch; for a power grip the little finger closes 1–2 f later).
5. f21–24 — the **secure**: a tiny squeeze (fingertips flatten), and the object's weight registers. For light things that
   is a 1 f dip; heavy things dip 3–6 f before rising.
6. f24–30+ — the **lift**: the object moves WITH the hand now (parented), along an arc back toward the body, and the eyes
   may leave it.

### G2. Picking up from the floor
- Light: a hip hinge plus a knee bend, one hand reaching, the other hand on the knee or out for balance, the head down.
  ~30–40 f. Then the straighten-up, with the chest leading and the head last.
- Heavy: stand close, with the feet either side of the object → squat with the back straight → both hands grip under or on
  the sides → a breath in and a hold → drive up with the legs, the object hugged close to the belly → stand → re-grip
  (a hitch). 45–75 f.
- Never: straight legs with a hand stretching to the floor for something heavy, or a lift with the arms away from the body.

### G3. Putting down / setting on a surface (20–30 f)
1. The eyes find the spot.
2. Carry the object to just above the surface, slowing (precision).
3. Lower the last 2–5 cm slowly, with a gentle touch-down (heavy: a controlled drop of the last 1 cm and a thud).
4. Release: the fingers open from the object (index first), and the hand lifts away on a small arc, opening.
5. The object STAYS exactly where it was set. It does not move, slide or pop. For something tippable (a bottle), add a
   tiny wobble settle (3–6 f, `bounce` with low restitution).
6. A contact shadow under the object at once.

### G4. Handing over / receiving (the hand-off)
1. The **giver** offers: extends the arm, holding the object by ONE end or side so the receiver has somewhere to grip;
   the eyes go to the receiver's face, then their hand.
2. The **receiver** reaches out, with the eyes on the object; the hand pre-shapes.
3. **Shared contact** (4–8 f): BOTH hands hold it at the same time, at different points — a real handover always has this
   overlap.
4. The receiver takes the weight (their arm dips slightly as the weight transfers), and the giver's fingers open and the
   hand withdraws.
5. The receiver brings it to their body and looks at it.
- Heavy things: the receiver bends their knees as the weight comes over.
- Holy figures giving bread, a blessing or a book: slow, deliberate, two hands when solemn.

### G5. Throwing and catching
- **Throw (overarm):**
  1. Wind-up: the weight goes to the back foot, the arm draws back with the elbow up at shoulder height, the body turns
     away.
  2. The front foot steps toward the target.
  3. Kinetic chain: hips turn → chest → shoulder → elbow leads → forearm whips → wrist snaps → release at the top of the
     arc.
  4. Follow-through: the arm continues down across the body, the back foot comes off the ground.
  - 10–15 f wind-up, 4–6 f throw. The object leaves on a tangent to the hand's arc and then flies a parabola
    (`projectile`). Long things fly nose-first (arrows, spears).
  - Thrown INTO a place (owner, Santa review 2026-12-17): a throw = hold → wind-up → swing fastest at release → follow-through toward the target, the object leaving the hand on a true gravity arc and passing THROUGH the opening (clipped, shrinking into the room), then landing inside with a thud, a small hop, spill and dust; people nearby flinch slightly on the landing.
    The thud is the soft real sound of the thing landing, never a deep hit (Christian channel, owner 2026-12-12: no thuds, no sub-bass).
- **Underarm toss:** a gentle pendulum swing, released at about 45° forward.
- **Catch:**
  1. The eyes track the object.
  2. The hands move to intercept, with open palms toward it (fingers up for high catches, down for low ones).
  3. On contact the hands "give" — they move back WITH the object for 3–6 f to absorb it (soft hands).
  4. The fingers close, and the body may step back.
  - Heavy catch: the whole body absorbs it (knees bend). A missed catch: the object bounces off the hands.

### G6. Dropping something (by accident)
1. The grip slips: the fingers open slightly, or the object slides out.
2. The object falls on its own physics (`fall`, with rotation for long things), lands and bounces (`RESTITUTION`); breakables
   break in steps (crack → split → pieces scatter); liquids spill (`spill`).
3. The hand stays in its holding shape for 2–6 f after the object leaves (the "uh-oh" hold). Then the face reacts (4–8 f
   later), and the person bends to look.

### G7. Opening containers and using objects
- **Jar lid:** one hand holds the jar (spherical grip against the body), the other twists the lid with a disc grip in
  2–4 turns (the wrist turns, the fingers re-grip between turns).
- **Bottle cork/cap:** pull with the body, a jerk when it comes free.
- **Pouring:**
  1. Lift the pitcher.
  2. Tilt it by the wrist and forearm at its spout over the target; the other hand may steady the base or hold the cup.
  3. The liquid comes out in an arc (a parabola) and the stream thins as it falls.
  4. Untilt it before moving away.
  - Rule: the liquid surface stays level as the container tilts. The stream starts only when the liquid reaches the lip,
    so a full container pours sooner.
- **Turning a page:**
  1. A pinch at the bottom-outer corner.
  2. Lift and carry it over the spine.
  3. Let go, and the page falls the rest of the way with a curl.
  4. The hand returns. The other hand holds the book open.
  - (owner, 2026-12-02) Books close properly: the left leaf swings over the spine (`OverheadCodex`). Hand size about 1/3 of a page width.
- **Tearing/breaking bread:** both hands, thumbs together on top, the fingers under; the thumbs push down and apart, and
  the bread bends then splits with crumbs falling.
- **Writing:** the forearm rests on the desk and the other hand holds the paper flat; the pen hand moves in small strokes
  with the wrist and fingers, and the head follows the line.

---

## Part H — Carrying people and animals

| Carry | How |
|---|---|
| **Baby (newborn)** | cradle: the head rests in the crook of the elbow, that forearm under the back, the hand under the bottom/thigh, the other hand on top of or under the baby; held against the chest; the HEAD IS ALWAYS SUPPORTED. Shoulder hold: the baby upright against the shoulder, one hand under the bottom, the other on the back/head. The carrier sways gently (rocking 0.5–1 Hz), looks down at the baby. |
| **Toddler** | on the hip: the child straddles the carrier's hip, the carrier's arm around the child's back/bottom, the hip pushed out as a shelf, the carrier leaning away; or upright against the chest with an arm under the bottom. The child holds the carrier's neck/clothes. |
| **Child on the shoulders** | the child's legs over the shoulders, the carrier holds the child's shins/ankles; the child holds the carrier's head/hair; the carrier stands very upright. |
| **Piggyback** | the carrier bends forward, the hands hook under the rider's knees; the rider's arms around the neck/shoulders. |
| **Adult — cradle / bridal carry** | one arm under the back (the hand at the far armpit), the other under the knees; the carried person's arm around the carrier's neck (if conscious); the carrier leans back, knees bent, slow. A limp person sags in the middle, the head and arms hang. |
| **Adult — fireman's carry** | over one shoulder across the back of the neck; one arm through the person's legs holding their arm; bent forward, slow. |
| **Adult — supporting a limping person** | the injured person's arm over the helper's shoulders, the helper's arm around their waist; they step together, the injured leg barely loading. |
| **Two-person carry / stretcher** | both lift together on a count (synchronised dip and rise), step out of phase (so the load doesn't bounce), the front person faces forward, the back person watches the load. |
| **Lowering a body** (burial, deposition — Christian channel: reverent, never graphic) | slow, several people, cloth or linen supporting under the shoulders and knees, heads bowed. |
| **Lamb / small animal** | across the shoulders (the shepherd: the front legs held in one hand and the back legs in the other, in front of the chest — the Good Shepherd image), or cradled in both arms. Animals wriggle and turn their heads; the legs dangle unless held. |
| **Cat / dog** | one hand under the chest behind the front legs, the other under the back legs/bottom; held against the chest. Never by the neck or one leg. |
| **Bird** | cupped in two hands (the wings held closed), or perched on a finger/forearm. |
| **Fish** | two hands, one near the head and one at the tail; it flops and slips; wet. |

---

## Part I — The mistakes Claude keeps making (and the fix)

| ✗ Mistake | ✓ Fix |
|---|---|
| Prop floating near the hand, a gap between them | Parent the prop to the hand at its grip point; check contact at full size. |
| Fingers drawn over the whole prop, or the prop drawn over the whole hand | Layer it: palm → prop → wrapping fingers (`hold`). |
| A generic fist for every object | Pick the grip from Part B. |
| Thumb on the same side as the fingers, or missing | The thumb opposes the fingers from the other side. |
| A holding pose with no object ("invisible book") | Every holding pose gets its prop, or change the pose. |
| Two hands on a box closer together than the box is wide, or fists touching | Space the hands at the object's width; the hands sit on its sides or under it. |
| A heavy thing held lightly (bent wrist, a pinch, no lean) | Use the load ladder (Part E): straight arm, counter-lean, wide stance, effort face. |
| A hanging thing (bucket, lantern) sticking out sideways | It hangs plumb under the grip point and swings with a lag. |
| A flame tilting with the lamp | Flames always point up; they lean against motion. |
| An object passing through the body, table, leg or clothes | Check overlaps; move the arm (IK) so the object clears the body, or draw it behind/in front correctly. |
| An object drifting after it was put down | Once set down it is static, with a contact shadow. |
| An object sliding inside the hand during motion | It is locked to the hand. Only a deliberate re-grip changes the contact (with fingers visibly opening and closing). |
| Arms too long or stretched to reach | Arm length is fixed: lean or step instead; check with `ikLimited`. |
| Elbows up, or chicken wings, when holding at the chest | Elbows down at the sides; the forearms angle up to the object. |
| Hands crossing or stacking (writing, praying) | Each hand on its own side with its own job (desk: writing hand on the sheet, other hand flat on the paper). |
| A prop held across the face like a phone (a scroll, a book) | Hold it below the chin at reading height, or upright beside the head. |
| Shield from the front with fingers showing | The grip is behind the shield: no hand visible from the front. |
| A tool strike not landing on its target | Work out the contact pose first, with the head of the tool ON the object inside arm reach, then animate to it. |
| The free hand dangling lifelessly or hovering | Give it a job: steady, balance, rest on something real, gesture. |
| REPLACED 2026-12-24 (see tool-handling/SKILL.md "2. The pattern (do all six)"): Object scale wrong (a giant cup, a tiny jar) | Use the size table (file 06); compare with the head and hand. |
| Picking something up without looking at it | The eyes lead every grab and set-down. |
| A handover where the object teleports between hands | Shared-contact frames (4–8 f) with both hands on it. |
| A holy figure flipping a table or lifting something with hands off it | Both hands stay on it until its balance point passes, then the shove (LESSONS fig tree). |
| A baby held by the middle with the head hanging | The head is always supported (Part H). |

---

## Part J — Building it in our rigs

**Christian channel (`src/characters/Person.tsx`, `ActingPerson`):**
- `hold={{l: <Prop/>, r: <Prop/>}}`: the prop is parented to the hand and drawn between the palm and the wrapping fingers.
  Draw each prop with its grip point at the hand origin. `extra` is legacy, so don't use it.
- REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "3. Which shape for which action"; the list of hand shapes is longer now): `handShape={{l: 'grip', r: 'pinch'}}` overrides the pose's hands (`relaxed · open · point · fist · grip · pinch · bless ·
  pray · cup`).
- Explicit `hands` targets: check EVERY target with `ikLimited(S, T, side, big)` (shoulder ≤ 60° unless `BIG_POSES`, elbow
  0–145°, elbow below the shoulder). `qa_pose.ts` only checks named poses.
- Desks/tables/rocks: `layer="body"` → the surface → `layer="arms"`, so the forearms rest ON the surface (`DeskTop`
  model in src/canon/CanonScenes.tsx; prayer `Kneeling part="body"/"arms"` in src/prayer/PrayerProps.tsx).
- Existing correct props to copy:
  - `GospelHeld` (book on the palm);
  - `OpenScrollHeld` (two rollers, a scroll-width apart);
  - `ClayLampHeld` (by the handle at the side);
  - `AxeHeld` (two hands on the haft);
  - `KiteShieldPro` (no hand from the front).
- Heavy and falling objects: `heavyMove`, `fall`, `bounce`, `rigidBox2D`/`rigidAt`, `spill` (PhysicsEngine.ts); Blender
  Bullet rigid bodies for anything that tips over in a plate, with the 2D hands following the simulated object
  (REALISM_STANDARD).

**Stickman channel (`src/stickman/Stick.tsx`):**
- `hold={{l, r}}` + `holdGrip={{l: deg, r: deg}}` (the prop is drawn with its grip at (0,0) and its business end toward −y,
  aligned to the forearm plus the grip angle).
- Hand shapes `fist · open · point · thumb · hold`.
- Poses `holdFront`, `holdScroll`, `phone`.
- `handOff` when the scene draws its own fingers wrapping an edge.
- Mitten hands still obey every law: contact, a wrap (the mitten edge over the prop), the right side in front, real
  spacing, weight.

**Draw-order cheat sheet (back → front):**
1. Far arm (the arm on the far side of the body).
2. Body and torso.
3. A prop held at the body's far side.
4. A prop in front of the body.
5. Near arm.
6. Near-hand fingers wrapping the prop.
7. Beard/hair in front of the chest.
8. Captions.

A prop under one arm goes between the body and that arm. A strap goes over the clothes. A bag hanging at the side goes
in front of the leg on that side when seen from the front, or behind it when that leg is the far leg.

**A person seen through an opening (a window, a door, an arch), 2026-12-23:** he is clipped to BOTH ends of the opening,
the wall's outer face AND its inner face (two nested clips at the wall's two depths). Clipped to the outer edge alone, the
body is painted over the sill's top and front. When the true cut hides more of the person than you want, move the
OPENING (a sill 10 cm lower), never the camera. Look for it in every shot that sees that wall (Nicholas v5).
