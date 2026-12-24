# 06 — The physics audit (run on every shot with a person, animal or held object)

Look at **full-size stills** at each key pose and at every contact moment (grab, set-down, hand-over, impact). Also look
at a 2 fps contact sheet for timing. Any ✗ = fix before the final render. On the Christian channel run this together with
the channel QA (`qa_pose.ts`, `ikLimited` checks on every explicit `hands` target, `qa_lipsync.py`, full-size face crops);
on the Stickman channel together with RETENTION_SPEC and RIG_ENGINE_SPEC checks.

## 1. Holding and carrying (check FIRST — the owner's top concern)
☐ Every held object touches the hand (no gap, no float) at the right grip point
☐ Fingers wrap around it; the thumb is on the opposite side; the right parts are in front (palm → object → fingers)
☐ The grip type fits the object (file 04 Part B) — no generic fist on a mug, no pinch on a heavy box
☐ Two-handed objects: the hands are the object's width apart, on its sides/under it; no touching fists
REPLACED 2026-12-24 (see tool-handling/SKILL.md "2. The pattern (do all six)"): ☐ The object is the right size next to the head and hand (size table below)
☐ The weight shows: heavy = straight arm / dropped shoulder / counter-lean / short steps / effort face; light = none of that
☐ Hanging things hang plumb and swing with a lag; flames point up; liquids stay level
☐ The object moves exactly with the hand while held; never slides inside the grip; stays put after being set down (+ contact shadow)
☐ Nothing passes through the body, clothes, a table, another object or the floor
☐ The free hand has a job; no holding pose with an empty hand; no hand hovering near a surface
☐ Eyes go to the object on grab / set-down / hand-over / pour / aim
☐ Hand-overs have 4–8 frames of shared contact; no teleporting objects
☐ Babies' heads supported; people and animals carried with a real carry (file 04 Part H)

## 2. Balance and contact
☐ The centre of mass is over the base of support (or the character is visibly falling/stepping)
☐ Planted feet, knees, hands do not slide; turns pivot on the ball of the foot
☐ Feet touch the ground (contact shadow), at the right scale for their depth
☐ Sitting people sit ON the seat; forearms on a desk lie ON the desk top (layer="body" → surface → layer="arms")

## 3. Joints and proportions
☐ No elbow or knee bends backward; every joint inside the file 01 limits (shoulder ≤ 60° on the Person rig unless BIG_POSES)
SEE ALSO 2026-12-24 (animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md "1a. The natural arm solver (2026-12-18, Ultra T09) — on in `LampRig`"; from the front the elbows sit at the body's SIDES; the solver does it, the check is still done by eye): ☐ Elbows point down/back; no chicken wings, no T-poses, no arms glued straight
REPLACED 2026-12-24 (see real-hands/SKILL.md "3. Rules for building a shot with a hand in it"): ☐ Arms are not stretched to reach; hands are ~0.75–0.8 head height; limbs sized to the person (children, babies)
☐ Knees follow the toes; feet are not crossed through each other

## 4. Motion quality (from the contact sheet and playback)
- [ ] `python tools/qa_motion.py draft.mp4 --plot out/motion.png` passes (no camera pop, no all-stop; every M4 snap looked at) — motion-lab skill
☐ No linear motion on any body part or physical object; eased or spring-driven
☐ Anticipation before big actions; follow-through and overlap after (parts stop 1–6 f apart; hair/cloth 3–15 f)
☐ Arcs on every limb path and head turn (with the dip)
☐ Eyes lead → head → body on turns and reaches; blink on big head turns
☐ Gravity-correct timing on falls, jumps, throws (1 m fall ≈ 14 f; jump air time = 2√(2h/g))
☐ Walk/run: correct step timing, opposition, hip bob twice per stride, feet don't slide, speed matches travel
☐ Impacts: abrupt stop, small rebound/settle, debris/dust, 3–6 px camera shake over 5 f for heavy hits, then a stillness beat
☐ Nobody is frozen: breathing, blinks, weight shifts, eye darts on everyone on screen, background people included

## 5. Face and emotion
☐ The face, head, body, breath and hands all say the same emotion (file 02 recipe), at the lowest intensity that reads
☐ The reaction starts 4–8 f after its cause (startle 3 f); anticipation micro-pose ends on the trigger word
☐ Transitions go through an in-between; no snap between opposites; genuine smiles crinkle the eyes
☐ Only the speaker's mouth moves, only on their own words; M/B/P close the lips
SEE ALSO 2026-12-24 (face-acting/references/EXPRESSION_CATALOGUE.md, row `holyZeal`; the one exception to level brows: at the Temple (Mark 3:5, John 2:17) the preset `holyZeal` knits the brows and He is clearly angry, never a snarl or an open mouth; every other holy face keeps its inner brows at or above level): ☐ Channel rules: holy figures pass the reverence guard (no snarl, smirk, laugh, terror; inner brows never below level)

## 6. Secondary motion
- [ ] Anything hanging from a MOVING hand/body (censer, lamp, rope, tassel, strap, reins) is simulated (`chainAt`), at rest on the shot's first frame, never a sine wobble
☐ Hair: lags 2–12 f by length, overshoots and settles; hangs down with gravity; beards in front of resting arms
☐ Cloth: folds point at support points; hem lags; heavy cloth swings less; same wind direction for everything
☐ Held flexible things (bags, ropes, chains, lantern bails, censers) swing as pendulums

## 7. Activity-specific (file 05)
☐ Workouts: correct form, exhale on effort, fatigue builds
☐ Riding: rider's hips follow the gait; reins in the hands correctly; heels down; animal's footfall order right for the gait
☐ Weapons: kinetic chain; edges on arcs; the strike lands ON its target; shields gripped from behind; never graphic
☐ Dancing: steps on the beat; weight transfers fully; spins spot the head; skirts/hair swing out and wrap
☐ Praying: correct sign of the cross order for the tradition shown; clasped hands rest on a surface (2D rig); no X-forearms
☐ Eating/drinking: the head meets the food; chewing grind + swallow bob; cup tilt matches the liquid level

## Real sizes (adult ≈ 1.75 m, head ≈ 23 cm tall)
| Thing | Size |
|---|---|
| Hand (wrist→fingertip) | 18–19 cm (≈ 0.8 head) |
| Foot | 25–27 cm (≈ 1.1 head) |
| Clay oil lamp | 8–12 cm long (fits in the palm) |
| Mug / cup | 8–10 cm tall |
| Codex / book | 20×28×4 cm; large Gospel 30×40 cm |
| Scroll | 25–35 cm tall, 5–8 cm across rolled |
| Bucket | 25–30 cm tall, 10 L ≈ 10 kg full |
| Water jar on the head | 40–50 cm, 15–20 kg full |
| Bread loaf (flat, ancient) | 20–30 cm across |
| Sword (gladius / longsword) | 65–75 cm / 100–120 cm |
| Spear | 2–2.5 m; javelin/pilum 2 m |
| Staff | 1.6–1.9 m (chin to above the head) |
| Shield (Roman scutum / round) | 105×65 cm curved / 60–90 cm across |
| Chair seat height | 45 cm (≈ knee height) |
| Table height | 72–75 cm (≈ the hip bone) |
| Door | 2.0–2.1 m × 0.8–0.9 m (ancient doors often lower) |
| Horse (withers) | 1.4–1.7 m (≈ the rider's shoulder); donkey 0.9–1.2 m; camel hump 1.9–2.1 m |
| Newborn | 50 cm long, head ≈ 1/4 of the body; toddler (2 yrs) ≈ 85 cm |
| Car (sedan / SUV), Stickman modern | 4.5–5 m long, 1.45 / 1.75 m tall (roof ≈ an adult's eye/forehead height) |

## Explicit hand targets on the 2D rig (owner 2026-12-11, forgive v1)
- Run `npx tsx tools/qa_arm_targets.ts NAME,lx,ly,rx,ry …` on every explicit `hands` target: no ELBOW-IN-TORSO (elbow folded
  onto the stomach), no ELBOW-FLARED (wings with forearms crossing back in). Then look at the arms at full size.
- Front-view gestures with the hands near the body (plea, "empty hands", offering): pass `elbowsAtSides` — the elbow stays at
  the side and the forearm foreshortens toward the camera, as a real arm does. Hands at ±100–112 just below the belt = hands on
  hips: never for a humble or pleading person.
