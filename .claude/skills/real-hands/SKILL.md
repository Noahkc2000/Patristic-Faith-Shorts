---
name: real-hands
description: Christian channel (and any channel using the Person rig) — REAL HANDS, ARMS, LEGS AND FEET on every person, never "wooden puppet hands", never body parts that look "mechanical or like they are dummy or puppet legs and arms" (owner 2026-12-21). Load it for any bare arm or leg, any foot, any body lying, fallen or kneeling too. Load it whenever a hand is on screen at 40 px or more, before building any shot where a hand holds, offers, points, grips, hangs, prays, picks something up or is seen close (POV and insert hands too), when planning a new video's cast, and whenever the owner says hands, fingers, wrists, "puppet", "wooden", "mitten", "unrealistic", "stiff". Gives the seven things that make a drawn hand read as wood and the fix for each, the one switch that turns the flesh look on for every figure, how to use it on hand-drawn close-up hands, how a hand must MOVE (limp, late, curled, never two alike), and the by-eye check to run on every draft.
---

# Real hands — no more wooden puppet hands

Owner, 2026-12-21, on the Goliath re-cut: *"fix all looks and realism of hands including David's. they look like wooden puppet
hands ... this seems to be a recurring skill that we really need to work on and perfect ... make this a skill and new
implementation for all people no more unrealistic hands."*

This is the fifth time hands were corrected (mittens, size, palm or back, grips, and now the LOOK). The earlier skills fixed
the SHAPE (`handModel: 'true'`), the COUNT (`hands: 'defined'`) and the GRIP (`src/engine/hands/TwoHands.ts`). This one fixes
what was left: a correct hand that still looked carved.

## 1. Why a correct hand looked like wood (the seven tells)

| # | The tell | Why it reads as a puppet | The fix (all in the flesh look) |
|---|---|---|---|
| 1 | A black line across the WRIST | a joint line = a part bolted on | on a bare arm the hand is drawn over the forearm's end with a tapering skin bridge: one piece of skin, no line across |
| 2 | BLACK ink between the fingers | slats in a wooden hand | the lines between fingers are dark SKIN tone; only the outside edge is ink |
| 3 | One flat fill | no form = a cut-out | one shadow tone on each finger bone and on the palm, on the side away from the light |
| 4 | Fat sausage fingers | a glove | slimmer fingers (`handStock: 1.16`, was 1.3) |
| 5 | An outline as thick as the arm's | hand and arm read as one carved tube | the hand's outline is 0.8 of the old weight |
| 6 | No knuckles, no creases | a doll's hand | knuckle dimples on the back, a crease at each finger joint when the hand is big enough |
| 7 | Four fingers straight and parallel; both hands the same | a rake; a mirror | a resting hand CURLS (little finger most, index least); the two hands never match |

Tells 1 to 6 are fixed by the LOOK (section 2). Tell 7 is fixed by what you ask the hand to do (section 4).

## 2. How to switch it on

**Every NEW video: nothing to do.** People drawn through the one switch get it:

```tsx
<LampstandStyle>            {/* real hands are ON (LAMPSTAND_FLESH in src/engine/Lampstand.tsx) */}
  <LampRig look={lampLook(PETER_GOSPEL)} ... />
</LampstandStyle>
```

- A video that was FINISHED before 2026-12-21 passes `<LampstandStyle hands="classic">` so it renders exactly as it was.
  Cana, Daniel, the furnace and the Forgive proof clip are pinned this way. Never remove a pin to "improve" a finished video.
- A video that does NOT use the one switch (the Goliath family has its own style object): add
  `handLook: 'flesh', handStock: 1.16` to its `CharacterStyleContext` value. It needs `handModel: 'true'` and
  `hands: 'defined'` as well, or nothing changes.
- A bare arm also gets a soft shadow band down its length, so the arm and the hand are shaded the same way.

**Close-up hands you draw yourself** (a point-of-view hand, an insert of a hand on a book): call the same model with the same
look, never a hand-made path:

```tsx
drawTrueHand(pose, {skin, shade, ink, L, flesh: {down: [dx, dy], wrist: {back: 0, w: forearmHalfWidth, ink: 6, at: [0, 0]}}}, held, key)
```

`down` = which way is DOWN on the screen in the hand's own frame (it puts the shadow on the under side). `wrist` = join it to
YOUR forearm: `w` is the forearm's half width at the wrist, `at` where the forearm ends. Worked example: the brook hands in
`src/goliath/v3/BrookV3.tsx` (`downIn`).

Before and after, six hand jobs: comps `FleshHandTest` (resting, pointing, offering, stop, fist, staff) and `FleshHandTest2`.

## 3. Rules for building a shot with a hand in it

1. **The hand comes from a PLAN, never from numbers typed by eye**: `src/engine/hands/TwoHands.ts` (`shaftHold`, `jarHold`,
   `oneHand`, `handOnShoulder`, ...) for anything held or touched; `src/engine/contact/Touch.ts` when a person works a thing.
2. **The thing is placed first, then the hand is put ON it.** Fingers wrap over the front of the thing; the thing is drawn
   between the palm and the fingers. An arm NEVER shows through the thing it holds (Saul's helmet, Goliath re-cut: the arms
   were painted over the bowl). If the arm must come from behind, draw: body, arms, the thing, then the thumbs and finger
   tips that come over its edge.
3. **Something held up for us to see is held by its SIDES or from BEHIND**, never with a forearm across its face.
4. **Size the hand to the forearm** (about 0.95 of it; `handSize` 1.15 full body, 1.0 close), never to the big head.
5. **Say which side of the hand we see**: palm up to offer, palm out to stop or refuse, back of the hand when it hangs.
6. **A hand over 150 px tall is a close-up**: look at it at full size. Count four fingers and a thumb. Find the wrist: is
   there a line across it? Is there shading? Could you tell the palm from the back?
7. **A close-up arm seen from its owner's side** (hands at a brook, on a book, on a table): about a hand and a half of
   forearm shows, never three; it enters from the SIDE edge with the elbow out, not up from the bottom corner like a
   pole; its end is as wide as the hand's heel; and where a hand-drawn forearm shape closes at the wrist, lay a plain
   skin patch over the joint, inside the outline, so no line crosses it (Goliath double check: `BrookV3.tsx`).
8. **A bowl-shaped thing is carried LOW with the jar hold** (`jarHold` + `rigProps`), arms hanging beside it; it is never
   lifted to the chest (the sleeves cross it). An open palm beside the head reads as a wave: give the hand the line's
   meaning (one finger up, a palm out to refuse). A fallen body's far arm lies along the body, never flung out behind.
9. **A POINTING FINGER IS THE INDEX FINGER BEYOND DOUBT** (owner 2026-12-21: "make sure the pointer finger looks like a
   pointer not the middle finger ... it could be taken wrong way if its not clearly the index finger"). A raised finger
   with folded fingers on BOTH sides of it reads as a rude gesture, on a holy figure, in the last frame. The safe view is
   the BACK of the hand: the index at the OUTER EDGE of the fist, the three knuckles all on ONE side, the nail showing:
   `trueHand={{r: {kind: 'point', point: -88, palm: [180, -85]}}}`. Never the half-turned palm view (`palm: [180, 30]` put
   the thumb on one side and two fingers on the other) and never edge-on. Full-size crop, then ask "which finger is that?"
   before any render. Any hand sign at all gets the same question: "what else could this be?"

## 4. How a hand must MOVE

- **A resting hand is never flat.** Use `relaxed` (curled), not `open`, for any hand with no job.
- **The hand arrives LATE.** Shoulder, then upper arm (+2 frames), forearm (+4), wrist (+6); the fingers settle last.
- **A hand that grips CLOSES on the thing** over 3 to 5 frames as it arrives; it never appears already shut.
- **A limp arm hangs straight DOWN whatever the body does** (a knocked-out or dead body: the arms swing to where down is,
  a few frames late, and flop when the body lands; Goliath's fall, `B18x`).
- **Two hands never do the same thing on the same frame**, and never sit at the same height.
- **An idle hand is a fault** (the six proofs: hands have a job). If a hand has nothing to do for a whole shot, give it the
  robe, the belt, the staff, the other wrist, or put it out of frame.

## 5. The check on every draft (by eye; the tools cannot see "wooden")

1. `GL=angle node tools/qa_fingers.mjs <name> --every 45 <Comp>` (the finger counter: covered hands, mittens).
   With the flesh look the lines between fingers are dark skin, not black: a MITTEN row on a hand that plainly shows
   its fingers at full size is a false alarm. Look before changing anything.
   (2026-12-21, the furnace) The counter now knows the flesh look: a finger line is a line DARKER THAN THE SKIN BESIDE
   IT, not only ink. A RESTING hand (relaxed or a loose fist, holding nothing) that is out of sight behind a caption, a
   person or flames is a WARN "COVERED: look at it"; a hand that ACTS (points, opens, grips, blesses) and is out of
   sight is still a FAIL. When the flesh look is switched on for an older video the counter suddenly sees every hand:
   expect many new rows and read them.
2. Make a sheet of full-size crops of EVERY hand taller than 40 px, one per shot. For each, answer:
   - a line across the wrist? (must be no, on a bare arm)
   - black lines between the fingers? (must be no)
   - is there a light side and a shadow side?
   - is the arm in front of the thing it holds? (must be no)
   - are the two hands different?
   - if it rests: is it curled?
3. One wooden hand fails the draft. Fix it, render those frames again, look again.

## 6. Arms and legs too: never mechanical, never a dummy's or a puppet's

Owner, 2026-12-21: *"what ever you do never make body parts look mechanical or like they are dummy or puppet legs and arms"*
and *"if you are doing that with the legs make sure to make the same enhancements and changes as you did with the arms"*.
This is a standing rule for EVERY body part on EVERY person, in every pose.

| The tell | Why it reads as a puppet | Do this instead |
|---|---|---|
| A ball or outlined circle at a knee, elbow, ankle or wrist | a ball joint | a joint is a BEND in one limb: a change of direction, a soft crease in skin tone, at most a small bump on the outline |
| A limb of one width from end to end | a dowel | limbs taper and swell: the calf below the knee (higher on the outside), the forearm below the elbow, narrow at ankle and wrist |
| Bars or straps across a limb at even spacing | segments | few ties, thin, CURVED round the limb; never three straight bars in a row |
| A hard-edged two-colour limb (half skin, half metal) | a painted part | armour sits ON the limb as its own shaped plate; skin shading is soft |
| A black line where two parts of one body meet (wrist, ankle, neck) | parts bolted together | the nearer part is drawn over the end of the other with no line across the join |
| A dark oval for a foot, a mitten for a hand | a peg | a foot has a heel, a ball and toes, in skin, with the sandal's sole as a rim under it |
| A limb that ends in a flat cut, or is not there | a broken doll | every limb ends in its hand or foot; a part the rig hides in a pose is drawn by the shot |
| A body that tips, falls or turns as one stiff board | a statue | limp parts hang to where down is and arrive late; planted parts stay planted |

What is built (all inside the flesh look, so it is ON with `<LampstandStyle>` and with `handLook: 'flesh'`):
- **Bare arms**: a shadow side down the whole arm, the hand joined with no wrist line.
- **Bare legs** (short tunics: soldiers, shepherds, workers): ONE SIMPLE leg that narrows gently from the knee to the ankle,
  with a soft shadow side like the arms; no bars, no joint marks. The shoe is the same plain rounded shoe the robed people
  wear, made a sandal with one thong over the instep and one thin curved ankle tie. `src/characters/Person.tsx` (`feetRaw`,
  the `short` branch). Same anchor points as before, so planned walks keep their planted feet.
- **KEEP IT SIMPLE (owner, same day: "simple legs without too much attention to detail on calves and all that. I just want
  the legs and the shoes to look consistent with all people and to look natural"; "not exact same shoes but similar
  animations and looks").** My first version drew a calf muscle, ankle bones, a knee crease, a highlight and a foot with
  toes. That was too much for this style. Natural here means: right shape, soft shading, nothing mechanical, and the SAME
  family of legs and shoes on every person in the video. Do not add anatomy the rest of the figure does not have.
- **A body lying face-down from its knees** has its lower legs and feet drawn by the shot: `B18x` in
  `src/goliath/v3/GoliathScenesV3.tsx` (`legs`), with `<CharacterRig kneelCaps={false}>`.
- Before and after, whole figures: comp `FleshLimbTest`.

The body walk (do it on every shot with a body in an unusual position, and say it out loud): head, neck, both shoulders,
both arms, both hands, trunk, hips, both thighs, both knees, both shins, both feet. For each: drawn? attached? shaped like
flesh? resting on what? what does it do when the body moves or lands?

## 7. What this does NOT do yet (say so, do not hide it)

- The ARM is a tapered tube with a shadow side. It has no elbow form or muscle yet; the upper arm and forearm still meet in
  a plain bend. This is the next thing to build.
- The kneeling rig's thighs (front view) are still two plain blocks of skin.
- Robed figures show only their feet, and those are still dark ovals under the hem.
- Legs in the `kilt` and hanging (crucifixion) branches are not changed.
- Sleeved arms: the hand gets the flesh look, but the cuff still ends in a line (that line is real: it is the cuff).
- The finger counter was written for ink lines. It may print MITTEN on flesh hands (see section 5).
- Hands under 40 px are drawn simpler on purpose (`handDetail: 'auto'`).
- Older hand art that is not the true model (`PovHand`, `FingerGrip`, `Sleeve` hands in old videos) is not changed.

Code: `src/characters/HandModel.tsx` (`drawTrueHand`, `TrueHandStyle.flesh`), `src/characters/Person.tsx`
(`handLook: 'flesh'`, the wrist bridge and the arm shadow in `arm()`), `src/engine/Lampstand.tsx` (`LAMPSTAND_FLESH`).
