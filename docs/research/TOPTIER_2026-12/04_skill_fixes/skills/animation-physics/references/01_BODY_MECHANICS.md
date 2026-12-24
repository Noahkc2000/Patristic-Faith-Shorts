# 01 — Body mechanics: how every part of a real body moves

All timings are at **30 fps** (1 frame = 33 ms). "f" = frames. Angles are in degrees from the neutral standing pose.
Rig sizes: an adult is about **7.5 heads tall**; on our 2D rigs use the head height of the rig you are working on as the
ruler (shoulder width ≈ 2 heads for a man, 1.7 for a woman; arm from shoulder to fingertip ≈ 3.3 heads; leg hip→sole ≈ 4 heads).

---

## Part A — The 15 laws of believable motion

1. **Centre of mass (COM) decides everything.** The COM of a standing adult sits just in front of the lower spine, at the
   navel height (≈ 55 % of body height). A body is balanced only while the COM is above the **base of support** (the area
   between and under the feet, or under the knees/hands when kneeling or crawling). When it leaves that area the body
   either steps, grabs something, or falls. Every pose must answer: *where is the COM and what is holding it up?*
2. **The line of action.** Every strong pose has one clear curve (C or S) running through the spine and into the limbs.
   Straight, symmetric "soldier" poses read as dead. Twin the limbs as little as possible (never mirror left and right).
3. **Weight = time + distance.** Heavy things start slowly, stop slowly, and move little; light things start fast, stop
   fast, overshoot and wobble. The same arm moving a feather takes 6 f; moving a full bucket takes 18–24 f.
4. **Anticipation.** Before any big action the body moves a little the opposite way: crouch before a jump, wind up before
   a throw, inhale before a shout, eyes and head before a reach. Size: small action 2–4 f, normal 4–8 f, big 8–15 f.
   Shock reactions get a 2–4 f squash/anticipation that ends exactly on the trigger (see the face file).
5. **Follow-through and overlapping action.** Parts don't stop together. Order of stopping: the driver (hips/torso) first →
   chest 1–2 f later → shoulders/head 2–3 f → upper arms 3–4 f → forearms 4–5 f → hands 5–6 f → fingers, hair, cloth,
   held flexible things 6–15 f, with one or two small overshoots that decay.
6. **Drag (successive breaking of joints).** A moving limb leads with the joint closest to the body; the far end trails.
   When the arm swings forward the hand trails behind the elbow, then whips past it. Wrists and fingers are always a few
   frames late.
7. **Arcs.** Every joint travels on a curve, because limbs rotate around joints. A hand reaching for a cup travels on an
   arc that rises a little, then lowers onto the cup. Heads turn on a shallow downward "dip" arc. Only machines move in
   straight lines.
8. **Slow in / slow out with springs.** Starts and stops ease. Use the rig's springs (Christian: mass 0.5 / stiffness 220
   / damping 16 for faces; Stickman SNAP 0.6 / 180 / 14 for poses) or cubic/expo easing. Never linear on a body part.
9. **Moving holds.** When a pose is held, it still lives: breathing (3–5 s per breath at rest), a 1–2 % drift, eye darts,
   blinks. A truly frozen frame for more than ~8 f reads as a bug.
10. **Contact points stay put.** Planted feet, a hand on a table, a knee on the floor, fingers on a held object do not
    slide. Move the body around them (inverse kinematics), not the contact.
11. **Opposition.** The shoulders twist against the hips in walks, runs, throws and turns; the arm swings opposite the
    leg; the head counter-rotates a little to keep the eyes level.
12. **Head stabilisation.** The eyes try to stay level and steady. In walks, runs, riding and jolts the head bobs less
    than the body and tilts to keep the horizon level.
13. **Reaction after cause.** A reaction starts 4–8 f (0.13–0.27 s) AFTER the thing that caused it; a startle can be
    3 f (0.1 s); a thoughtful realisation 10–20 f. Never react before the cause.
14. **Squash and stretch on bodies is subtle.** Real flesh compresses ≤ 5 % (a landing, a punch to a soft belly, a cheek
    pressed). Props may squash more if cartoon. On the Christian channel no squash on holy figures; Stickman allows more.
15. **Exaggerate timing, not anatomy.** Push poses and timing for clarity, but never bend a joint past its limit or
    stretch a bone.

### Timing table (30 fps)
| Action | Frames |
|---|---|
| REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Blinks"): Blink (close 2, closed 1–2, open 3) | 6–8 |
| Eye dart (saccade) | 1–2 |
| Head turn 45° calm / quick | 10–14 / 5–7 |
| Nod (one) | 8–10 |
| Shrug up / hold / down | 5 / 4–8 / 8 |
| Reach to a near object (calm) | 12–18 |
| Grab something fast | 5–8 |
| Point (from rest) | 6–10 (+3–4 overshoot) |
| Wave (one side-to-side) | 8–10 |
| REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): Stand up from a chair | 30–45 |
| REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): Sit down onto a chair | 30–40 |
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"): Walking step (normal) | 15–16 (two steps ≈ 1 s) |
| Brisk walk step | 12–13 |
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; keep the rhythm, SHORTEN the step): Slow/old walk step | 20–24 |
| Jog step | 9–10 |
| Run step | 7–8 |
| Sprint step | 5–6 |
| Jump: crouch / launch / air (30 cm) / land absorb | 6–10 / 3–4 / 15 / 6–10 |
| Free fall 1 m / 2 m / 5 m | 14 / 19 / 30 |
| Trip to ground | 15–25 |
| REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): Getting up from lying | 45–90 |
| Breath at rest / after running | 90–150 / 30–45 |

### Joint limits (never exceed; aim for 70 % of the limit in normal acting)
| Joint | Range |
|---|---|
| Neck: turn left/right | 0–70° (eyes add 30–40° more) |
| Neck: nod down / tilt back | 45° / 50° |
| Neck: tilt side (ear to shoulder) | 40° |
| Spine: bend forward (waist) / back | 80° / 25° |
| Spine: twist (total) | 40° each way (most from chest) |
| Spine: side bend | 30° |
| Shoulder: arm forward / up overhead | 0–180° (above 90° the shoulder blade rotates and the shoulder rises) |
| Shoulder: arm out sideways | 0–180° (our Person rig: ≤ 60° except `BIG_POSES`) |
| Shoulder: arm backward | 50° |
| Elbow: bend | 0–145°, NEVER backward (a few degrees of hyperextension max in women/children) |
| Forearm: palm up ↔ palm down (twist) | 160° total — the forearm twists, the elbow doesn't |
| Wrist: bend down / up / sideways | 80° / 70° / 20° thumb side, 35° little-finger side |
| Fingers: knuckle / middle / end joint | 90° / 110° / 80° |
| Thumb | swings across the palm; it is ALWAYS on the palm side opposite the fingers when gripping |
| Hip: leg forward (straight knee / bent knee) | 90° / 125° |
| Hip: leg backward / sideways | 20–30° / 45° |
| Knee: bend | 0–150°, NEVER backward |
| Ankle: toes up / toes down | 20° / 50° |
| Toes: bend up (push-off) | 60–70° |

---

## Part B — Head, eyes and neck

- **Order of a turn ("eyes lead"):** the eyes move first (1–2 f saccade), the head starts 2–4 f later and takes 8–14 f,
  REPLACED 2026-12-24 (see body-language/SKILL.md "Turning to look (Ultra T05, 2026-12-18 — opt-in until the owner says yes)"): the chest follows another 2–4 f later if the turn is more than ~60°, then the hips/feet if more than ~100°. The eyes
  arrive early and then counter-roll slightly to stay on the target while the head finishes (VOR).
- REPLACED 2026-12-24 (see biomechanical-acting/SKILL.md "1. Facial Muscle Physics & Micro-Expressions (FACS Timing Rules)"; the owner's own number: a blink on a HEAD turn over 20°; 33° is the figure for a jump of the GAZE): **Blink on big turns.** Humans almost always blink during a head turn of more than ~30°: the blink starts with the turn.
- **The dip.** A head turning from one side to the other travels on a slight DOWNWARD arc (2–5° of nod at the middle of
  the turn), not a flat line. A turn upward to look at the sky is the exception (arc up).
- **Head weight.** The head is 4.5–5 kg on top of a flexible neck: when the body stops suddenly it nods forward 1–3 f
  later; when the body accelerates, it lags back. Walking: the head bobs ~60 % as much as the hips.
- **Neck shape.** Turning the head stretches one side of the neck (sternocleidomastoid shows as a diagonal line from behind
  the ear to the top of the breastbone). Looking up shortens the back of the neck; the chin never passes through the chest
  when looking down — the head rolls forward on top of the spine and the chin tucks.
- **Gaze rules:** characters look AT things (the object before reaching for it, the speaker when listening, the
  thing that frightened them). Two people talking hold eye contact 60–70 % of the time and look away while thinking.
  Thinking = eyes up-left/up-right or down; recalling an image = up; feeling = down; uncertain = side to side.
- **Eye convergence:** both pupils point at the same spot. For something near the face the pupils move inward (slightly
  cross-eyed); for something far they are parallel. Never one eye on the camera and one off.
- **Eye darts while still:** every 0.5–2 s a tiny 1–2 f shift between two points of the thing being looked at
  (left eye ↔ right eye of a face, top ↔ bottom of an object).
- **Head gestures:** nod "yes" = down 8–12° then back up, first nod the biggest (8–10 f each). Shake "no" = 10–20° each
  way, 2–3 shakes, each one smaller. Head tilt = interest, sympathy, confusion (5–15° toward a shoulder). Chin up =
  pride/defiance; chin down + eyes up = threat or shyness; head pulled back = surprise/disgust (it retracts 3–8 % of head
  height, making a double chin).

## Part C — Spine, chest and breathing

- The spine is a chain: bends spread over the lower back, mid back and neck — never a single hinge at the waist.
  Bending forward to look at something: 60 % hips, 30 % lower back, 10 % neck.
- **Breathing at rest:** 12–16 breaths/min (one every 4–5 s). Inhale 1.5–2 s (chest rises 1–1.5 %, shoulders lift 1–2 px,
  belly out a little), exhale 2–3 s, a short pause. After effort: 30–45 breaths/min, mouth open, shoulders heave.
  Sighs: a big slow inhale (1 s), shoulders rise, then a fast drop (0.5 s) and slump. Holding breath in fear: the chest
  freezes high, shoulders up.
- **Posture by mood:** confident = chest up, shoulders back and down, chin level. Sad/tired = chest sunk, shoulders rolled
  forward, head forward and down. Afraid = shoulders up to the ears, arms close, knees soft, weight back. Angry = chest
  forward, head forward, weight on the front foot, fists.
- **Twist:** most of the spine's twist comes from the chest (thoracic); the lower back twists little. In a throw or a
  swing the hips turn first, then the chest, then the shoulders, then the arm (the kinetic chain).

## Part D — Shoulders and arms

- **The shoulder is not a fixed socket.** The shoulder blade slides: lifting the arm above ~90° raises the shoulder; reaching
  forward pushes the shoulder forward; pulling back squeezes it back. A raised arm with a flat, unmoved shoulder looks
  broken.
- **Elbows point DOWN and back** at rest and in almost every gesture (pole vector below and behind). The elbow only points
  outward when the hand is at the chest or face with the forearm across the body (eating, drinking, hand on heart, holding
  a phone to the ear) — and even then it is out to the SIDE and DOWN, not up.
- SEE ALSO 2026-12-24 (real-hands/SKILL.md "3. Rules for building a shot with a hand in it"; what the viewer SEES of a hanging hand is its back or its thumb edge, thumb toward the body, never an open palm (owner 2026-12-23)): **Rest pose:** upper arms hang 5–15° from the body, elbows bent 10–25°, palms facing the thighs (thumbs forward), fingers
  softly curled (never straight, never a fist).
- REPLACED 2026-12-24 (owner 2026-12-18, Goliath v2: about 25° of arm swing in all, fed by `personWalk(rigGait())`, src/engine/motion/Gait.ts): **Arm swing in a walk:** 20–30° forward, 10–15° back from the shoulder, the forearm a few degrees more (it lags), the arm
  opposite the leg. The hand passes the hip at the passing position.
- **Reaching:** the eyes find the target, the head turns, the body leans if the target is more than ~70 % of arm's length
  away, then the arm extends on an arc (shoulder first, then elbow opens, the hand opens 4–6 f before contact, shaping to
  the object). A full arm extension locks only for pushing; reaching keeps 5–15° of elbow bend.
- **Arm length is fixed.** Shoulder→wrist ≈ 2.5 heads; if a target is farther, the body must lean, step or the hand misses.
  Never stretch an arm to reach. (Our rigs: check with `ikLimited`.)
- **Forearm twist:** turning the palm up/down rotates the forearm (radius over ulna); the elbow stays where it is.
- **No chicken wings** (upper arm out level with the shoulder while the forearm hangs down), no T-pose, no arms glued
  straight to the sides, no arms passing through the body.

## Part E — Hands and fingers (read file 04 for holding)

- **Relaxed hand:** fingers curl a little more from index to little finger (index almost straight, little finger most
  bent), slight gaps between the fingers, the thumb resting along the side of the index. This "cascade" is the signature
  of a living hand.
- **Fingers never move as one block** unless gripping hard: offset them 1–2 f (index first when opening, little finger
  first when closing a grip around a handle).
- **The thumb is the hand's other half.** In every grip the thumb works against the fingers from the other side of the
  object. A hand where the thumb is lost behind the fingers or parallel to them is not holding anything.
- **The wrist leads and trails.** In a wave or a throw the wrist lags then snaps. When the hand comes to rest the wrist
  settles 2–3 f after the forearm.
- REPLACED 2026-12-24 (see real-hands/SKILL.md "3. Rules for building a shot with a hand in it"): **Hand size:** palm length ≈ fingers length; whole hand ≈ face height chin→hairline (≈ 0.75–0.8 of the head height);
  hand width ≈ half its length. Children's hands are smaller and chubbier; babies' hands are about 0.45 head height.
- **Hands in emotion:** fear = hands up near the chest, fingers spread or curled; anger = fists or stiff pointing;
  REPLACED 2026-12-24 (see body-language/references/MANNERISM_LIBRARY.md "Mannerism library (src/engine/motion/Mannerisms.ts)"): nervousness = fidgeting (rubbing fingers, touching the face/neck, adjusting clothes, about every 2–4 s);
  confidence = open, slow, wide gestures, hands below the chest; sadness = hands still, hanging, or holding each other.
- REPLACED 2026-12-24 (see body-language/references/GESTURE_TIMING.md "Gesture timing (src/engine/motion/Gesture.ts)"; the gesture box is between the eyes and the chest): **Talking hands:** beat gestures peak on the stressed syllable, about one every 1.5–3 s, inside a box from the waist to
  the shoulders; palm up = offering/asking, palm down = calming/stating, chopping edge = cutting a point, fist = force,
  precision pinch = a fine point. Recover toward rest between gestures.

## Part F — Hips, legs and feet

- **Contrapposto (standing at ease):** weight on one leg; that hip pushes UP and out, the shoulders tilt the OTHER way,
  the free knee bends and points a little inward, its heel may lift. REPLACED 2026-12-24 (see biomechanical-acting/SKILL.md "How this fits this repo", the owner's own number: a weight shift every 4–6 s): Shift the weight every 4–10 s (a 20–30 f shift).
- **Feet in a stance:** about hip-width apart (heels 15–25 cm), toes turned out 10–15°. Wider = strength/readiness/fear of
  falling; narrow = timid or elegant. Feet never cross through each other.
- **Knees follow the toes:** the knee points the same way as the foot. When squatting or landing the knees go out over the
  toes, never collapse inward.
- **The foot is a lever and a roll:** contact (heel strike) → flat → heel lift → toe push-off (toes bend up 60°) → toe off.
  The foot is never a stiff board; the toes bend on push-off and the arch flattens a little on landing.
- **Planted means planted.** A foot on the ground doesn't slide. Turn on the ball of the foot (heel lifts and swings).
  Use world-space foot positions; move the hips, not the feet (`plantedStride` in PhysicsEngine).
- **Ground contact:** the foot and its shadow meet; nothing hovers. Every contact gets a contact shadow.

## Part G — Standing balance and idle life

- **Base of support** must hold the COM. Standing on one leg: the hip shifts fully over that foot first (the pelvis moves
  sideways ~5–8 cm) BEFORE the other foot lifts.
- **Natural sway:** even still people sway 0.5–1 cm (0.5–1 % of height) at ~0.2–0.5 Hz. Plus breathing. Plus blinks.
- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Blinks"): **Idle list for anyone on screen (always on):** breathing · blinks every 2–6 s (calm slower, anxious faster, some
  double blinks) · micro weight shifts · eye darts · small finger moves · hair/cloth settling. Background characters too.
- **Fidgets by character:** the nervous adjust clothes, touch the neck, shift feet; the bored lean, sigh, look around;
  the confident stand still with slow breathing — stillness IS confidence, but never frozen.

## Part H — Hair (secondary motion)

- Hair is a chain of springs hanging from the scalp: the root moves with the head, each segment follows the one above
  2–3 f later, the tips last. Long hair: 6–12 f of lag; short hair: 1–3 f; very short hair barely moves.
- **Weight and stiffness:** thick, long hair swings slowly (period 0.8–1.2 s) and settles in 2–3 swings; fine hair
  reacts fast and floats; curly hair bounces vertically (springy, 0.3–0.5 s period); wet hair clumps and barely swings.
- **Head turn:** hair lags, then swings past and settles (overshoot 10–20 % of the turn). **Head nod / jump:** hair lifts
  as the head drops, falls as it rises (opposite phase), tips last.
- **Wind:** hair streams downwind from the root, the tips flutter fastest; strands separate into clumps; gusts travel
  across it (same wind direction as cloth, smoke and trees in the scene).
- **Beards** move with the jaw (open mouth pulls the beard down), sway with head turns (long beards lag 3–5 f), and lie
  over the chest and in front of resting arms.
- **Gravity:** lying down, hair falls toward the ground and spreads; upside down it hangs from the scalp. Hair always
  hangs DOWN unless something holds it.

## Part I — Clothes (secondary motion)

- Cloth hangs from **support points** (shoulders, waist belt, knees, elbows) and makes folds between them. Every fold
  points at a support point or a tension point.
- **Fold types:** pipe folds (hanging from one point: curtains, robes from the shoulders), zigzag folds (inside a bent
  elbow/knee), spiral folds (around a twisted limb), drop folds (draped over a held arm), half-lock folds (at a sharp
  bend), inert folds (cloth lying on the floor).
- **Motion:** cloth follows the body 2–6 f late (light silk 6–10 f, heavy wool 2–4 f, leather/armour 0–2 f). It swings
  past and settles (light cloth with 2–3 small overshoots, heavy with almost none). The hem moves the most; the part at
  the support point moves the least (base-to-tip, `clothWave`).
- **Walking:** a robe hem kicks forward with the moving leg and swings back; a cloak trails behind and lifts when running;
  sleeves swing with the arm and hang straight down from the forearm when the arm is raised (wide sleeves fall back toward
  the elbow when the hand is lifted above the shoulder).
- **Stretch and compression:** cloth stretches over the leading body part (back of the shoulders when reaching forward,
  the knee when kneeling) and bunches on the inside of the bend.
- **Sitting:** fabric pulls tight over the knees and thighs, bunches at the hip crease, and drapes from the knees down.
- **Wind:** cloth billows downwind, the free edges flutter fastest, the tight parts press flat against the body on the
  windward side.
- **Weight on the body:** heavy cloaks pull the shoulders back a little; belts cinch the waist; a heavy bag strap presses
  into the cloth and makes folds radiating from the strap.
