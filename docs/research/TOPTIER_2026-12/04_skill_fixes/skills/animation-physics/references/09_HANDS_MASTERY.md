# 09 — Hands mastery (TRUE hands) — rules for every video

Owner (2026-12-17): hands "too big … not pleasing", positions "awkward", finger movement and its physics "completely
correct", never mittens. Research + sources + before/after: `docs/research/MASTERY_2026-12/01_HANDS.md`.
Code: `src/characters/HandModel.tsx` (opt-in). QA comps: `HandMasteryTest` (pages 0–3), `HandMasteryShapes`.

> **2026-12-21: the LOOK of the hand is its own skill now: `.claude/skills/real-hands/`** (no wrist line on a bare arm, skin-tone
> finger lines, shaded finger bones, slimmer fingers: `handLook: 'flesh'`, ON in `<LampstandStyle>`). This file still decides
> size, shape and finger timing.

## 1. Turn it on (every NEW Christian-channel video)
REPLACED 2026-12-24 (see real-hands/SKILL.md "2. How to switch it on"): the sample below switches on the true hand WITHOUT the flesh look; a new video draws its people through `<LampstandStyle>`, which sets both.

```tsx
<CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1],
  eyeTurn: 'physical', hands: 'defined', handModel: 'true'}}>
```
Old videos stay as they are (off = pixel-identical, checked on GoliathVideo f400 + HandDefinitionTest f0).

## 2. Size — hands are sized to the FOREARM, never to the big head

| setting | value | meaning |
|---|---|---|
| default length | 72 units (`handSize: 1`) | ≈ 0.95 × the forearm; a quarter smaller than the old hand |
| REPLACED 2026-12-24 (see real-hands/SKILL.md "2. How to switch it on"; the flesh look uses `handStock: 1.16`): `handStock` | 1.3 (default) | broader palm + thicker fingers to match our tube arms; 1 = anatomical |
| women, youths | `trueHand={{r: {slender: true, size: 0.93}}}` | narrower, a little shorter |
| children | `size: 0.75` | |
| Goliath / big men | `size: 1.1` | never bigger than his forearm |
REPLACED 2026-12-24 (see real-hands/SKILL.md "3. Rules for building a shot with a hand in it"; `handSize: 1.15` for a full body is in the one switch): Never scale a hand up "so it reads" — frame closer instead.

## 3. Which shape for which action

| action | kind | notes |
|---|---|---|
| SEE ALSO 2026-12-24 (real-hands/SKILL.md "3. Rules for building a shot with a hand in it"; what the viewer SEES of a hanging hand is its back or its thumb edge, thumb toward the body, never an open palm (owner 2026-12-23)): arms hanging, listening | `relaxed` (auto from `idle`) | thumb edge toward the viewer, cascade curl |
| pointing | `point` | index straight, others curled, thumb over the middle finger |
| offering, teaching, receiving | `palmUp` | palm cheated toward the camera |
| stop, blessing a crowd, cheering, warming hands | `palmOut` on the Person (→ palm to camera) | |
| anger, resolve, a punch | `fist` | finger row + thumb across |
| staff, spear, sword hilt, rope, oar | `grip` + `gripD` = shaft diameter in rig units (staff ≈ 14, spear ≈ 12, rope ≈ 8) | fingers wrap IN FRONT of the shaft |
| bucket, lamp ring, bag strap | `hook` + `gripD` | fingers bent at PIP/DIP, thumb free |
| pen / reed pen / brush | `tripod` | thumb + index pads, resting on the middle finger |
| small object (coin, seed, bread crumb) | `pinch` | |
| Christ / bishop blessing | `bless` (REPLACED 2026-12-24 (see body-language/references/ARMS_FROM_THE_VIEWER.md "Arms seen from the front (our 2D rig)"; the named pose is not used in new scenes: use the `bless` hand with explicit `elbows`): old `iconBlessing` pose maps to it) | index straight, middle curved, thumb on the ring finger, little curved |
| praying (hands together) | `pray` | fingers up, little-finger edge toward the viewer |
| water, grain, alms | `cup` | |
| hand laid on a shoulder, table, wall | `rest` | fingers long, softly curved, wrist bent a little |
| surprise, "look!" | `fan` | spread, a short overshoot |

Override the view only when a shot needs it: `trueHand={{r: {kind: 'grip', gripD: 14, roll: 150}}}`
(roll 0 back of the hand · 90 thumb edge · 180 palm; `pitch` + = fingers toward the camera; `flex` + = toward the palm).

## 4. Finger timing (built in — do not fight it)

- Shape changes go in a plan: `trueHand={{r: {plan: [[0, 'relaxed'], [T.word - 0.15, 'fist'], [T.next, 'open']]}}}`
  (seconds). Start the change about 4–5 frames before the stressed word so it lands on it.
- Closing: little finger first → index last, thumb last of all. Opening: thumb + index first, a small fan overshoot.
- Each digit takes 5 frames, the next starts 1 frame later; the wrist leads by 1 frame. The whole cascade ≈ 0.13 s
  (viewers notice more than 0.1 s of hand/finger mismatch — keep it tight).
- Free hands get tenodesis (wrist back → fingers curl) and a tiny seeded idle curl. Never `Math.random`.
- Never change both hands' shapes on the same frame (twinning) — offset the second hand by 3–6 frames.

## 5. Arms first, then hands
The hand only looks right if the arm is right: every explicit target still goes through `ikLimited`, `elbowsAtSides`
and `npx tsx tools/qa_arm_targets.ts` (07 §1). Writers: hands ≈ l [−76, −232] / r [66, −236].

## 6. Full-size finger check (every draft)
For every hand ≥ 40 px on screen, at full size:
1. Count the fingers you can see; is each finger its own shape (thin line between them)?
2. Is the thumb on the INDEX side, and is it behind the palm in a back view / in front in a palm view?
3. Grip: do the fingers wrap the object (in front of a shaft, under a handle), never pass through it?
4. Size: hand length ≤ the forearm; never bigger than the face.
5. Do the two hands do different things?
6. Phone size (scale 0.36): does the shape still read (point, fist, open palm, grip)?

## 7. Hands that HOLD something: use a plan (Ultra T10, 2026-12-19)

Do not guess `roll` / `flex` for a hand that holds, touches or meets something. Use the plans and say what the hand does:

- `src/engine/hands/Grips.ts` `gripFor({shape, d})`: the grip a real hand uses for 16 object shapes, with its reason.
- `src/engine/hands/TwoHands.ts`: `shaftHold`, `prayerHands`, `claspedHands`, `foldedHands`, `handOnChest`,
  `cuppedHands`, `jarHold`, `scrollOpen`, `breadHands`, `cradle`, `handshake`, `leadByWrist`, `handOnShoulder`,
  `oneHand` → `<LampRig {...rigProps(plan)} hold={…} />`. Read `plan.notes`.
- `trueHand` intent options: `aim` (direction of the held shaft, degrees), `thumbTo`, `palm: [direction, towardCamera]`,
  `point` (finger direction). New shapes: `ball`, `lateral`, `platform`, `hug`.
- One object in two hands: `bothHands(plan.hands, <object in figure coordinates/>, id)` from `HeldProps.tsx`.
- Check the picture, not the numbers: `GL=angle node tools/qa_fingers.mjs <name> 'Comp:FRAME'` (HIDDEN, MITTEN,
  CONTACT, ALONG, AIM, COVERED; evidence sheets beside the report).

The seven rules with numbers (forearm first, 60–90 units from the elbow, reach ends at the centre line, rising forearm
for a taken wrist, coin past the fingertips, staff below the chin, blessing clear of the hair):
`docs/research/ULTRA_2026-12/09_HANDS_ROUND2.md` §7. Sheet: composition `HandJobsTest` (page 8 and 9 = view finders
that show every hand shape from eight sides).
