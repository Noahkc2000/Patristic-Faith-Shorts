---
name: real-hands
description: Christian channel (and any channel using the Person rig) — REAL HANDS, ARMS, LEGS AND FEET on every person, never "wooden puppet hands", never body parts that look "mechanical or like they are dummy or puppet legs and arms" (owner 2026-12-21). Load it for any bare arm or leg, any foot, any body lying, fallen or kneeling too. Load it whenever a hand is on screen at 40 px or more, before building any shot where a hand holds, offers, points, grips, hangs, prays, picks something up or is seen close (POV and insert hands too), when planning a new video's cast, and whenever the owner says hands, fingers, wrists, "puppet", "wooden", "mitten", "unrealistic", "stiff". Gives the seven things that make a drawn hand read as wood and the fix for each, the one switch that turns the flesh look on for every figure, how to use it on hand-drawn close-up hands, how a hand must MOVE (limp, late, curled, never two alike), and the by-eye check to run on every draft.
---

# Real hands — no more wooden puppet hands

## WHAT TO DO (ten lines)
1. Draw everyone through `<LampstandStyle>` and `<LampRig>`; the flesh look is then on by itself. (section 2)
2. Place the THING first; take the hand from a plan: `shaftHold`, `jarHold`, `oneHand` (TwoHands.ts), or Touch.ts for work. (section 3)
3. Draw in this order: body, arms, the thing, then thumbs and finger ends over its edge. (section 3)
4. Size: `handSize` 1.15 for a full body, 1.0 close; never by the head. (section 3)
5. Say which side shows: palm up to offer, palm out to refuse, the BACK when it hangs or lies on the body. (section 3)
6. A hand with no job is `relaxed`, never `open`. (section 4)
7. Pointing: `trueHand {kind: 'point', point: -88, palm: [180, -85]}`. (section 3)
8. A grip closes over 3 to 5 frames as it arrives. (section 4)
9. Do the body walk out loud, head to both feet. (section 6)
10. Run `GL=angle node tools/qa_fingers.mjs <name> --every 45 <Comp>`, then look at every hand over 40 px at full size. (section 5)

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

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
   A hand that HANGS, or is half out from the body, shows its BACK or its thumb edge, the thumb toward the body
   (`trueHand {kind: 'relaxed', roll: 30}`). An open palm turned to the viewer on a hanging arm reads as a stiff, turned-out
   arm: a palm toward the viewer is a gesture and needs a raised forearm (owner, Nicholas v5, 2026-12-23). So an arm that is
   on its way up keeps the relaxed shape until the forearm has really left the side, and only then changes to `palmUp` or
   `open`; `tools/qa_rig.mjs` names the hand that changed too early (row THUMB-OUT, 2026-12-24). A hand LAID on
   the body (on the chest, at the belt) shows its back too: `{kind: 'rest', palm: [90, -74]}`.
   A figure drawn from BEHIND (corrected 2026-12-24: this line used to say "mirror both hands"). The rig draws both hands as
   seen from the front, and from behind the hand at the right of the picture is his real right hand. So a hand that
   REACHES, HOLDS or is LAID on something takes `mirror`, on that hand only (`trueHand={{r: {mirror: true}}}` for the arm at
   the right of the picture, `{{l: {mirror: true}}}` for the one at the left), or its thumb is on the wrong side (Nicholas v3). A hand that HANGS is the other case: its thumb is toward the body from the front and from
   behind, so it keeps the front-view drawing. Mirrored, its thumb points away from the body (seen on Nicholas v5 at 31.0 s,
   for a fifth of a second before that hand rose to catch). A hand on its way from one to the other: look at the thumb, and
   put `mirror` on from the moment the hand leaves the side. THE TEST, whatever the code says: look at a
   full-size crop and hold your own hand in that pose with the viewer BEHIND you. Hanging: the thumb is toward the body.
   Reaching forward or up with the back of the hand to the viewer: the thumb is toward the body's middle. Reaching out to
   the side the same way: the thumb is on TOP. Only a palm turned up or toward the viewer has its thumb on the outer side.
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

**THE HAND GATE (the owner, 2026-12-28: "i dont want to see any hand drawn wrong ever"). Checklist E2H. No draft and no
final goes to him without it.**
- `python tools/hand_gate.py build <mp4> --probe out/qa/<Comp>_probe.json --name <video> --tag vN` cuts out EVERY hand
  of 40 px or more at every change of pose, enlarged, six to a sheet (`out/hands/<video>_vN/`).
- Start TWO fresh reviewers (Opus, high), one line each: read `brief_a.md` / `brief_b.md` in that folder. They are told
  nothing about the video.
- Open every sheet yourself. Seven questions a hand: five digits you can count; the thumb on the right side for THAT
  hand; the side that shows (palm or back) fits the arm; the wrist joins with no step or line; a held thing is really
  gripped and nothing shows through it; a hanging hand is curled, thumb toward the body; a pointing finger is plainly
  the index.
- `python tools/hand_gate.py mark <video> h001-h040 OK --tag vN`, and `FIXED --note "..."` for the ones you mended.
- After ANY re-render: build again (the gate fails as STALE otherwise). `python tools/hand_gate.py check <video> --tag vN`
  must print PASS. A hand drawn by hand (an insert, a POV hand) is not in the probe: `add` it.
- Never write "the hands are fine" without the PASS line.

**What the first full run of the gate taught (faith2, 2026-12-29; the full text is in
`.claude/skills/apostolic-shorts/LESSONS.md`, "2026-12-29: faith2").**
- A NEW RENDER GETS NEW HAND REVIEWERS. The reviews are never carried from one file to the next. Fresh reviewers on a
  later draft named three things the earlier reviewers had passed. What they name is opened at full size before any
  mark is written. A hand two reviewers name in two rounds is changed, not explained a second time.
- THE CHEAP PICTURE CHECKS RUN FIRST (six proofs, phone, the FULL text-size list, stray frames). The hand gate and its
  two reviewers come last, on the file that will be delivered: the gate is tied to the file.
- A HAND WHOSE OWNER IS OUT OF THE FRAME IS HIS NEAR HAND, THUMB TOWARD HIS OWN ARM, fingers in line with the forearm.
  A hand that needs the unseen body to be explained is drawn wrong for the viewer, even when anatomy allows it.
- A THUMB LAID OVER A THING RUNS OUT INTO THE HAND. An ink line that ends inside a body ends in a point, never in a
  blunt round cap, and the part it belongs to has no hard edge where it joins.
- WHERE A FINGER MEETS THE PALM THE INK IS ONE LINE. Where two outline paths meet, one overlaps the other by more than
  the line is wide. Check every such meeting place of a close-up hand at six times its size.
- THE SKIN ENDS WHERE THE INK LINE ENDS. When a hand's outline is redrawn, its fill is redrawn from the SAME curve in
  the same edit, and the edge is looked at enlarged against a dark and a light ground.
- A MOVING HAND NEVER PASSES UNDER ITS OWN ELBOW. A hand that travels gets an arc; the frames in the MIDDLE of the move
  are looked at as stills, and the forearm is as long there as at both ends.
- A reused close-up hand is checked in EVERY shot at the edge of the frame where it enters, not only at its working tip.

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

## 6b. Waiting for the owner's yes (2026-12-24): a formed limb and a formed shoe

Two opt-in looks answer two lines of section 7. Both are OFF: no video uses them until the owner says yes on
`docs/decisions/PENDING_SWITCHES.md`. Sheet to look at: comp `PeopleUpgradeSheet`, pages 2 (shoes) and 3 (limbs).

- **The formed limb**, `<LampstandStyle limbs="formed">` (`limbLook: 'formed'`). The arm is ONE outline: the outer line of
  the upper arm runs into the outer line of the forearm through a soft point (the elbow), the inner lines meet in a corner,
  a bare forearm swells a little below the elbow, and ONE short crease appears only on an arm that is really bent (it fades
  in between about 40 and 70 degrees; none on an arm that hangs). The crease is under half the limb's width and soft, and it
  is ONE line: a sleeve had a second, shorter fold line, the two met at the inner corner, and an independent eye read them
  as a stray tick on a raised arm (2026-12-24). Straight on the stretched side, curved on the folded side.
  Same joints and the same widths at shoulder, elbow and wrist, so solvers, hands and held things do not move.
- **The formed shoe**, `<LampstandStyle shoes="formed">` (`shoeLook: 'formed'`). The foot is a low wedge with a flat sole, a
  rounded toe and a heel, in the person's own `look.feet` colour; a sandal keeps its strap. Under a long robe only the
  toes show, as a flat dark edge instead of two ovals. One family on everyone. FROM BEHIND the shoe is drawn shorter (the
  heel and a little of the outer side): at full length a soldier seen from behind stood with both feet turned straight out
  to the sides. A video pinned to the classic hands (`<LampstandStyle hands="classic">`: Cana, Daniel, the furnace proof
  clips) keeps its older bare legs and feet; the shoe look does not reach them, so never show such a video as its proof.
- LIMITS: on a sleeved arm in a wide shot the change is small (measured on five real shots: you see it in a close crop,
  hardly on a phone). A very short, foreshortened bone falls back to the old arm. Legs are not changed (the owner asked
  for simple legs). A shoe on the far foot flips its direction in one frame when a turning body passes the half-way
  angle. Nobody has watched either in a moving shot.

## 7. What this does NOT do yet (say so, do not hide it)

- SEE ALSO 2026-12-24 (section 6b: an elbow form is built as the opt-in `limbs="formed"` and waits for the owner's yes): The ARM is a tapered tube with a shadow side. It has no elbow form or muscle yet; the upper arm and forearm still meet in
  a plain bend. This is the next thing to build.
- SEE ALSO 2026-12-24 (animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)": a robed kneel takes `kneelSoft`, and `tools/qa_rig.mjs` warns KNEEL-BOX): The kneeling rig's thighs (front view) are still two plain blocks of skin.
- SEE ALSO 2026-12-24 (section 6b: a shoe with a flat sole is built as the opt-in `shoes="formed"` and waits for the owner's yes): Robed figures show only their feet, and those are still dark ovals under the hem.
- Legs in the `kilt` and hanging (crucifixion) branches are not changed.
- Sleeved arms: the hand gets the flesh look, but the cuff still ends in a line (that line is real: it is the cuff).
- The finger counter was written for ink lines. It may print MITTEN on flesh hands (see section 5).
- Hands under 40 px are drawn simpler on purpose (`handDetail: 'auto'`).
- Older hand art that is not the true model (`PovHand`, `FingerGrip`, `Sleeve` hands in old videos) is not changed.

Code: `src/characters/HandModel.tsx` (`drawTrueHand`, `TrueHandStyle.flesh`), `src/characters/Person.tsx`
(`handLook: 'flesh'`, the wrist bridge and the arm shadow in `arm()`), `src/engine/Lampstand.tsx` (`LAMPSTAND_FLESH`).

## 9. Since 2026-12-25: the formed arm, the joined shoulder and the formed shoe are ON for new videos
`<LampstandStyle people="2027">` turns on `limbs="formed"` (an elbow point, a forearm that swells and tapers, a sleeve whose
underside hangs), `shoulders="joined"` (no outlined ball at the shoulder: the arm's inner line fades out toward it while the
arm hangs, and returns as the arm rises) and `shoes="legs"` (a flat sole and a rounded toe where the legs show; under a long
robe the soft toe of today stays, because a flat sole under a hem read as a bar). A new video does not write them by hand.
They are small at full-body size; check them on the close shots. Finished videos are not changed. This answers section 6b
("waiting for the owner's yes") and the two SEE ALSO notes in section 7. The joined shoulder is NOT drawn from behind, on a
bare arm, on armour, on vestments, beside a mantle of another colour, or on an arm that lies over a beard.

## 10. Lessons from the Eucharist build (2026-12-31, the owner's yes)
- A HELD THING NEEDS A FINGER OR THE THUMB DRAWN OVER IT. Bread that only lay in front of an open hand was read by both
  blind reviewers as "stuck on" in every round, until the thumb was laid over the crust. The same holds for a cup, a
  scroll, a stone.
- WHEN A HAND-DRAWN CLOSE HAND IS MADE BIGGER, EVERY PATCH ON IT GROWS WITH IT. A patch that joins the thumb or a
  knuckle to the hand, left at its old size, puts the closed "sausage" outline back. Tie the patch to the hand's size
  in the code, never to a fixed number.
- WHAT IS WORN AT THE WRIST SITS ON THE JOIN. Where a forearm meets the hand model there are small steps in the
  outline. A cuff, a band or an iron goes ON that join, not further up the arm.
- THE DELIVERED FILE GETS THE FULL TWO-REVIEWER PASS. In the middle rounds fresh reviewers may be sent only the
  pictures that changed. The last file is looked at whole, by two reviewers who have seen nothing (the faith2 rule
  stands: reviews are never carried over to the file that is delivered).
- MAKE THE PROBE FILE BEFORE THE LAST HAND ROUND, NOT AFTER. A new probe changes which moments the hand gate cuts
  out, so the pictures no longer match the reviewed ones one to one.
- A HAND LARGER THAN ITS SLEEVE READS AS A STUMP (2026-12-31, two blind reviewers at high sureness on the reader's
  fists). When `size` is above about 1.15 on a hand that grips, draw the end of the sleeve OVER the wrist: the rig's
  `extra` is drawn after the arms and gets the solved hand points (`sleeveEnd` in `src/eucharist/EuchShotsC.tsx`).
- A GIVEN THING IS TAKEN IN A HAND HELD OUT (the owner, 2026-12-31). Arms stay crossed until the giving hand arrives;
  then one cupped hand goes out and the thing lies in its hollow (hold at about `translate(-15 -11)` for a cupped
  right hand), the giver's hand aimed at that hollow. Never a thing laid on crossed arms or sitting up on the wrists:
  a cloth with bread lies IN the hollow of the two cupped hands (the hold's origin is the WRIST: with the fingers
  toward us the thing goes about 30 units down from it: at 44 it hid the fingers), the heels of the hands above it and
  the fingers, with their lines, below.
- THE PEN'S POINT IS MEASURED, NOT AIMED (the owner, 2026-12-31). The drawn point of a hand-drawn pen hand was 74 px
  above and 48 px beside the place the code aimed at. Measure it on two frames, then set the wrist from the point.
