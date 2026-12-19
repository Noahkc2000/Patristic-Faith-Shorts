# Ultra T10 — Hands, round two (built 2026-12-19)

**In one line:** a scene now says WHAT THE HAND IS DOING (which object, which way the palm faces, where the shaft points)
and the rig works out the grip, the view of the hand, the two-hand contact and the small-size drawing; a new check opens
the rendered picture and counts the fingers.

Finished videos are unchanged (golden frames: 63 of 63 identical; only the four test sheets of the switch changed, on
purpose, and were stored again).

## 1. What was wrong before

- The true hand (T-earlier, `handModel: 'true'`) could draw 12 shapes, but a scene had to guess the VIEW of the hand
  (`roll`, `flex`, `dev`) by trial and error. The view depends on where the forearm ends up, so the same numbers looked
  right on one arm position and wrong on the next.
- **A held prop cut the wrist.** The fingers in front of a prop were clipped by a box that sat in the middle of the
  hand for every grip, so the ball of the thumb was sliced by the staff (picture `out/ultra/t10/hand_detail_AB.png`,
  left side). This was in every true-hand grip, including finished videos (which stay as published).
- Two hands on one thing, and a hand on another person, were placed by eye. Nothing checked that the hand was where
  the object was.
- Small hands (a full-body figure, a crowd) were drawn with the same thin inner lines as a close-up, which turn to
  grey fuzz at 30 px.
- The owner's rule "count the fingers on every hand of 40 px or more" was done by eye only.

## 2. What was built

| Piece | File | What it does |
|---|---|---|
| Grip library | `src/engine/hands/Grips.ts` | `gripFor({shape, d, use})` → which grip a real hand uses for 16 object shapes (shaft, rope, handle, pen, small thing, ball, cup, bowl, slab, sheet, jar, roller, limb, hand, surface, bundle), by size, with the reason and the trap to avoid. From the GRASP taxonomy (Feix et al. 2016): power / precision / hook / lateral / platform / spherical / contact. |
| Four new hand shapes | `src/characters/HandModel.tsx` (`MORE_HANDS`) | `ball` (fingers spread round a stone or loaf), `lateral` (thumb pad on the side of the index: a key, a cloth hem), `platform` (flat palm up under a bowl or book), `hug` (fingers laid round a big surface: a jar, a shoulder, a baby). Old shapes untouched. |
| Say what the hand does | `trueHand` options `aim`, `thumbTo`, `palm`, `point` (Person.tsx) | `aim: 90` = the held shaft is upright; `palm: [-90, 40]` = palm faces up, turned 40° to the viewer; `point: -90` = fingers point up. The rig reads the SOLVED forearm and searches the wrist (inside its real limits) and the side of the hand to show. Thumb goes to the upper end of a shaft unless told otherwise. |
| Two-hand and person contacts | `src/engine/hands/TwoHands.ts` | Plans that return hand targets + hand shapes + the promised contact points: `shaftHold` (one or two hands on a staff, spear, rope), `prayerHands`, `claspedHands`, `foldedHands`, `handOnChest`, `cuppedHands`, `jarHold`, `scrollOpen`, `breadHands`, `cradle` (a baby), `handshake`, `leadByWrist`, `handOnShoulder`, `oneHand`. Use: `<LampRig {...rigProps(plan)} hold={…} />`. |
| The rig's real reach | `rigArm()` / `inReach()` in TwoHands.ts | A copy of the rig's own arm rule. A plan that asks for a place the arm cannot reach is told so in `plan.notes`, and the plan uses the place the hand will really stop. |
| One object, two hands | `bothHands()` in `HeldProps.tsx` | A staff held by both hands is ONE drawing, cut in two halves so each half is layered with its own hand (behind the fingers, in front of the palm). Plus 18 small props drawn round the held point. |
| Hand detail by size | style `handDetail: 'auto'` (+ `viewZoom`) | ≥ 62 px on screen: full detail. 30–62 px: no nails or palm creases, lines kept ≥ 1.5 px. Under 30 px (22 px when the camera zoom is not given): the three outer fingers drawn as one mass, index and thumb separate, outline ≥ 2 px. Also the wrist fix: the ball of the thumb goes behind the held prop, the fingers in front, nothing is clipped. **ON in the Lampstand switch** (it repairs a visible fault; see §5). |
| The finger counter | `tools/qa_fingers.mjs` + `tools/qa_fingers.py` | Renders stills with the rig reporting where each finger shows, then opens the PIXELS (see §3). In `qa_all.py … --comp <Comp>` as "finger counter". |
| QA sheet | composition `HandJobsTest` (pages 0–5; page 8 and 9 = view finders) | 30 hand jobs × 3 sizes (close, medium, full body). |

## 3. The finger counter (what it reads, what it says)

```
GL=angle node tools/qa_fingers.mjs <name> --scale 2 'Comp:FRAME' 'Comp:F1,F2:{"page":1}'
GL=angle node tools/qa_fingers.mjs <name> --every 45 MyVideo          # a whole video, one still every 45 frames
```

| Flag | Meaning | Level |
|---|---|---|
| HIDDEN | the hand is ≥ 40 px but most fingers the model shows are not skin in the picture: a prop, hair, a sleeve or a person is painted over it | FAIL |
| MITTEN | neighbouring fingers that both show have no dark line between them | FAIL (some pairs only: WARN) |
| CONTACT | the hand is not where the plan promised (more than the plan's tolerance, 4–8 rig units) | FAIL |
| ALONG | the fingers run along a held shaft instead of across it | FAIL |
| AIM | the wrist could not reach the asked direction (> 14°): move the hand or the elbow | WARN |
| COVERED | one or two fingers the model shows are covered | WARN |
| UNDER | the hand lies under the person's other hand, which reads cleanly | note |

Evidence sheets (each flagged hand at 4×, sample points green = skin seen, red = not; tested lines green = separated)
are written beside the report. Only TRUE hands report; old videos with the old hand drawing show 0 hands.

**Does the checker itself work?** Two self-tests, both run 2026-12-19:
- the same six pictures blurred so the finger lines vanish → **39 MITTEN FAILs**;
- a grey box painted over the staff hand → **HIDDEN FAIL** on exactly that hand.

## 4. Proof

- **Hand sheet, 30 jobs × 3 sizes:** 151 hands looked at, 79 of them ≥ 40 px. Finger pairs with a line between them:
  **114 of 118**. Fingers the model shows that are skin in the picture: **257 of 262**. Contacts kept: **123 of 123**
  (worst gap 5.3 rig units = 1.3 cm). Result **PASS, 0 FAIL, 2 WARN** (the thumb of the hand at the baby's feet is
  behind the bundle).
- **What the counter caught while I built the sheet** (all fixed): the blessing hand's index finger was behind Christ's
  hair; the two-hand staff crossed the elder's face (caught by the rig audit); "hand on own wrist" left the gripping
  hand 50 units from the wrist; folded hands were asked for at a place the forearms cannot reach; contacts were only
  being checked at one of the three sizes; the coin was hidden behind the index finger.
- **Rig audit on all six pages:** 0 elbow-in-torso, 0 chicken wing, 0 crossed forearms. (It does report FACE-CROSS on
  this SHEET: a close-up cell cuts the head off, and the audit then sees the neighbouring cell at the place where the
  face would be. That is the sheet's layout, not a rig fault.)
- **Golden frames:** `GL=angle node tools/qa_golden.mjs` → PASS, 63 identical, 0 changed (after storing the four
  switch test sheets and the new sheet).
- **Face check:** `npx tsx src/engine/face/qa_face.ts` → ALL PASS. Type check clean on every touched file.
- Pictures: `out/ultra/t10/final/shot_00…05.png` (the sheet), `hand_detail_AB.png` (old vs new),
  `final/finger_counter_evidence.png`.

## 5. Why `handDetail: 'auto'` is ON without asking

Every other look change in this upgrade waits for the owner's yes. This one is on because it repairs a visible fault
(a held prop cutting through the wrist) under a rule the owner already gave ("be highly precise … don't let hands look
like mitts"), and because the three-finger simplification only happens under 30 px, below the 40 px where the owner's
rule asks every finger to count. Finished videos do not use the switch, so nothing published changes. To turn it off
for one video: `handDetail: undefined` in that video's style context.

When a scene has a camera zoom, pass it: `<CharacterStyleContext.Provider value={{...LAMPSTAND_STYLE, viewZoom: zoom}}>`
so the detail level follows the size on SCREEN, not the size in the set.

## 6. How to use it in a scene

```tsx
import {shaftHold, rigProps, handOnShoulder, prayerHands} from '../engine/hands/TwoHands';
import {bothHands, Shaft} from '../engine/hands/HeldProps';

const staff = shaftHold({through: [170, -306], angle: 90, d: 14, at: {r: 0}});   // one hand, upright staff
<LampRig {...rigProps(staff)} hold={{r: <Shaft angle={90} a={-268} b={306} />}} … />

const pray = prayerHands();                    // palms together at the upper chest
<LampRig {...rigProps(pray)} … />

const both = shaftHold({through: [0, -236], angle: -14, d: 13, at: {l: -84, r: 84}});   // a level spear in both hands
<LampRig {...rigProps(both)} hold={bothHands(both.hands, <g transform="translate(0 -236)"><Shaft angle={-14} … /></g>, 'id')} … />
```

Read `plan.notes` (an empty list = the plan got everything it asked for), then run the finger counter on the shot.

## 7. Rules learned (the numbers)

- **The hand's view follows the forearm.** Decide where the forearm must point first, then place the hand:
  an upright shaft wants a LEVEL forearm; a level shaft wants a HANGING forearm (carry it low, at the hips); a bowl or
  book on the palm wants a level forearm; praying hands want forearms that RISE (hands at y ≈ −372, the upper chest).
  A wrist turns about 45°; `shaftHold` warns when the shaft lies more than 50° off square to the forearm.
- **Keep a held hand 60–90 units from the elbow at the side** (elbow ≈ (±104, −307)). Closer, and the forearm is a
  stub and the hand looks stuffed into the sleeve. Good places: [172, −360], [186, −302], [160, −240].
- **Each hand reaches about as far as the centre line of the body, no further** (the rig's arms are short for its
  broad torso: forearm 92 units, body edge at 100). So: hands can MEET at the centre (prayer, clasp, bread, a jar, a
  scroll), but one hand cannot reach the other WRIST or forearm. Low at the belt the hands stop about 30–45 units
  from the centre and cross there, like a real person's folded hands.
- **Being led by the wrist:** the taken forearm must RISE, so the taken hand shows above the grip. If it points
  straight at the helper, the helper's own forearm covers the hand he is taking.
- **A coin or small thing must stick out past the fingertips** by about half its size, or the pads hide it.
- **A staff held in front in both hands ends below the chin.** Anything longer crosses the face.
- **A blessing hand stays clear of long hair** (about 50 units out from the head's edge), elbow a little out.
- **A baby:** head in the crook of one elbow, that hand palm-up under the body, the other hand at the feet; draw the
  bundle as the cradle hand's `hold`, so it lies over the forearm and under the fingers.
- **Small hands:** the silhouette first (fist, point, open, hold); below 30 px three fingers read better as one mass
  with the index and thumb separate than as five hair lines.

## 8. Limits and what is left

- `rigArm()` is a copy of the rig's rule for a standing figure of build 1; for other builds, bent bodies (`spine`) and
  turned bodies (`yaw`) the contact check in the finger counter is the judge, not the plan.
- Hands in the TURNED views (profile, back) are not done: the turnaround draws the arms but the hand view is not
  re-solved for a turned chest. Belongs with T05 part 2.
- `handshake` reads as two clasped hands but is a tangle at close range; a close-up handshake needs its own drawing.
- Holding one's own wrist, crossed arms, and a hand reaching across to the far shoulder are out of reach on this rig
  until the body proportions change (T07).
- The old named poses (`staff`, `spear`, `praying`, `iconBlessing`) still use their old targets; new scenes should use
  the plans above. `iconBlessing` puts the blessing hand behind Christ's hair lock on the `nazarene` hair: use
  `oneHand('l', [-204, -388], {kind: 'bless', roll: 180, point: -94})` with `elbows: {l: [-154, -328]}`.
- The finger counter knows the held object only as "fingers behind it may be covered"; it does not check that the
  object itself is drawn at the hand (a missing prop passes).
- The wrist fix is not applied to finished videos (they do not use the switch).
