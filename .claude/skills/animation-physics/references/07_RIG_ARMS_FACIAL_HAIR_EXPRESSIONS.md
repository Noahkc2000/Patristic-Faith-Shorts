# 07 — Arms, facial hair and expressions on our 2D rig (owner-approved 2026-12-11, Forgive v2)

The owner reviewed Forgive v1 and said: arms "bent the wrong way again", "the mustache looks like the face most of the time …
it's hard to differentiate the two", "research beards and facial hair so it all looks normal, clean and realistic … at side
angles", "consider the time period", "make sure facial expressions are accurate and relevant". The fixes below were shown to him
and approved ("this all looks good so far"). They are the STANDARD for every Christian-channel character from now on. Everything
is opt-in in the shared rig, so old videos render pixel-identically (checked) — new videos must turn it ON.

## 0. The rig's reach (measured 2026-12-17, Goliath) — plan every hand action inside it
- Shoulders sit at y −405 (x ±80, ±94 with `roundShoulders`); the arm (upper + forearm) is ~186 units long. So the highest
  a hand can EVER go is about y −590 (straight up), and only with an explicit `hands` target or a BIG pose.
- The storybook head (headScale 1.12 × stretch 1.1) reaches to about y −730 (−760 with headwear). **A hand can never get
  above the head or onto its crown.** It reaches the brow/brim line at most, with the arms nearly straight.
- So: overhead actions (whirling a sling overhead, lifting a crown/helmet high, hands on top of the head, holding
  something above the head) must be re-staged: side or chest-height versions, a prop swap at the brim line (HELMET card
  in tool-handling), or a cut-away. A target beyond reach is silently clamped and lands somewhere wrong (on the face!) —
  check every high target at full size.
- Taller/other characters can reach a shorter one's head: hands in the TALL person's rig units = (world − his origin) / his
  scale (Saul on David, Goliath S7).

## 1. Arms — why they bend the wrong way, and the rule

**Why:** `<Person>` solves each arm as a flat 2-bone chain (upper arm 98, forearm 92 rig units, shoulders at x ±80·build,
y −405). In a front view a real forearm often points FORWARD, toward the camera — a flat solve cannot do that, so it bends sideways:
- a hand target just OUTSIDE the body at waist/chest height (x ±110–150, y −240…−300) folds the elbow INTO the stomach
  (elbow x ≈ ±30–70) → "elbows bending inward";
- hands brought TOGETHER in front (x ±50) flare the elbows out like wings and the forearms cross back in at the belt → a "W";
- hands at x ±100–112 just below the belt read as HANDS ON HIPS (arrogant) — never for a humble or pleading person.

**The rule — every scene with explicit `hands`:**
1. Pass `elbowsAtSides` (Person / CharacterRig / ActingPerson). Wherever the flat solve would fold the elbow in or flare it out,
   the elbow is pinned at the torso edge and the forearm is foreshortened toward the camera, like a real arm. It blends, so a
   moving hand never makes the elbow flip.
2. Check every target BEFORE rendering: `npx tsx tools/qa_arm_targets.ts NAME,lx,ly,rx,ry …` → prints elbow, hand, shoulder
   angle and elbow bend, and flags `ELBOW-IN-TORSO` / `ELBOW-FLARED`. (It shows the plain solve; with `elbowsAtSides` those
   two flags are corrected — but a flagged target is still a hint that the silhouette may read oddly: look at it.)
3. Look at every arm at FULL size (stills), and at phone size for the silhouette. QA sheet: composition `ArmSideTest`
   (old vs `elbowsAtSides` for a set of targets).
4. Interpolating between two good targets can pass through a bad one — check the midpoint too (or rely on `elbowsAtSides`).

**Approved targets (with `elbowsAtSides`):**
| Gesture | hands | handShape |
|---|---|---|
| REPLACED 2026-12-24 (see body-language/references/ARMS_FROM_THE_VIEWER.md "Arms seen from the front (our 2D rig)"; never type the two rest hands as an exact mirror: leave `hands` out so the rig gives its own uneven rest, or move one hand 6 to 10 units): Rest | l [−104, −218] r [104, −218] | relaxed |
| Plea / "my hands are empty" | l [−124, −260] r [124, −260] | palmUp |
| Wider empty hands / "what can I do" | l [−152, −266] r [152, −266] | palmUp |
| One hand offered / giving (the other rests) | r [168, −262], l = rest | palmUp |
| Teaching / explaining hand | the `explain` pose + `handShape` palmUp on the gesturing hand | palmUp |
Never: hands clasped under the chin (crossed forearms), hands crossing in front of the belt, hands on hips for a humble person,
the back of the hand toward the listener when teaching (teaching hands are PALM UP — Trinity v3 rule).

## 1a. The natural arm solver (2026-12-18, Ultra T09) — on in `LampRig`
`armSolve="natural"` on Person (LampRig sets it; pass `armSolve={undefined}` to switch it off for one figure). It applies
the elbows-at-the-sides rule to NAMED poses as well as explicit hands, brings the elbow FORWARD (a shorter upper arm)
before it lets it go inward, lets a free hand that a pose parked near the hip hang at rest, stops a hand at the edge of
the face, and glides instead of flipping when a hand passes the shoulder. Big gestures (`BIG_POSES`) and the explicit
`elbows` prop are untouched. Check: `ArmSolverTest` pages 0–2; `qa_rig.mjs --only-natural` and `--jumps`.
It does not choose the hand target for you: a staff still reads best with the hand out at about r [172, −308].

## 1b. Which way the hand faces + where the arm leaves the body (owner 2026-12-14, Unforgivable v3 — "hands flopped the
wrong way or rotated opposite"; "arms and shoulders coming off the body in the right area … not too inward by the chest")

**Why hands looked flipped:** the rig always draws the BACK of the hand toward the camera (thumb on the +y side of the hand,
mirrored per side). For hands that hang or hold that is right. But a real hand turns: palms forward with the arm RAISED puts the
thumb on the INSIDE (toward the head); the rig's back-of-hand drawing puts it on the OUTSIDE → it reads as a hand on backwards.

**The rule — decide for EVERY explicit hand: does the viewer see the PALM or the BACK?**
| Gesture | Viewer sees | Rig |
|---|---|---|
| Arms hanging, holding, gripping, fists, writing, touching own face/cheeks | back of hand | default |
| Cheering / praising, arms up | PALM | `palmOut` + `open` |
| "Stop" / denying / warding off ("I don't know him") | PALM | `palmOut` + `open`, hands out at chest–shoulder height, free elbows |
| Warming hands at a fire, showing empty hands to someone in front | PALM | `palmOut` + `open` |
| Raising a hand toward someone to command / heal | PALM (toward them) | `palmOut` + `open` |
| Offering, teaching, inviting, pleading | palm UP | `palmUp` |
| Looking at one's own hands (a healed blind man) | back of hand (palms face HIM) | default `open`, hands raised beside the face, apart |
Check: in every raised open hand, palms forward ⇒ thumbs point toward the body's midline / head. Never two hands crossing in an
X in front of the face — keep them apart (x ≥ ±120).

**Shoulders:** the default rig joins the arms at x ±80, inside the robe's shoulder (±117–122), so arms seem to sprout from the
chest and the robe edge shows as a sliver beside each arm; the robe top is a square box corner. Use the opt-in
`roundShoulders` (Person / CharacterRig / ActingPerson): shoulder joints at ±94 (the torso edge), the neckline slopes along the
trapezius and rounds over the deltoid, and a rounded cap tops each sleeve. Subtle; defaults unchanged. QA sheet:
composition `UnfShoulderHandTest` (old vs new, rest / explain / cheer / stop).

**Huge-head rule for contact:** our heads and beards cover the shoulder TOP. A hand "on someone's shoulder" goes on the back
of the shoulder / upper arm, ~60 units below the shoulder line (y ≈ −330), never at y −400 (it lands on the beard).

## 1c. Hands that never read as mitts (owner 2026-12-18: "dont let hands on characters look like mits")
- WHY the old hands read as mitts: every finger capsule's ink outline was drawn first and all the fills on top, so the lines
  BETWEEN fingers were painted over — the fingers merged into one block with bumps; and the `grip` drew its four fingers
  running ALONG the held shaft (like a mitten's seams).
- REPLACED 2026-12-24 (see real-hands/SKILL.md "2. How to switch it on"; the flesh look from the one switch replaces the ink lines between the fingers): THE RULE: every new Christian-channel video sets `hands: 'defined'` in its `CharacterStyleContext` (with `eyeTurn:
  'physical'`) — a thin ink line between neighbouring fingers, the thumb drawn as its own outlined digit over the palm, faint
  knuckle creases; a grip shows four fingers CROSSING OVER the shaft, stacked index → little finger down it, each curling round
  its far side. Off = the original hands (old videos pixel-identical). QA sheet: composition `HandDefinitionTest`.
- CHECK at full size on every draft (06 checklist): can you count the fingers on every hand that is ≥ ~40 px? Does a grip wrap
  the object (fingers across it, thumb round the other side)? Is the thumb on the correct side for that hand and palm direction?

## 2. Facial hair — the research and the design

**What real faces (and good stylised animation) do:**
- The moustache grows UNDER THE NOSE and sits ABOVE the upper lip; the lips stay visible. The mouth CORNERS carry most of
  the expression, so nothing may cover them or droop past them (drooping ends read as a frown).
- A full beard is one continuous ring of hair: the moustache JOINS the beard at the mouth corners; the lower lip shows, with a
  little skin/shade under it, and the beard grows from below the lower lip down the chin.
- A cartoon moustache reads best as a simple solid shape in the beard colour, not a heavy ink-outlined blob.
- A trimmed beard covers the chin evenly (a short boxed beard) — never a chin-strap line under the mouth (it reads as a 2nd mouth).
- When the head turns, the chin and mouth move WITH the face toward the turned side while the sideburns stay at the skull edge.

**What our old rig did wrong:** it drew the moustache AFTER the mouth as two big dark lobes with an ink outline whose ends drooped
past the mouth corners — at phone size that shape WAS the mouth (a frowning "W"), and the real mouth line was lost under it.

**The rule — every bearded man:** `withCleanBeard(look)` (or `face: {..., clean: true}`), from `src/characters/Person.tsx`:
- moustache = a soft beard-tone band under the nose, joining the beard at the corners, lower edge ABOVE the upper lip (skin shows
  between it and the mouth), a thin darker edge instead of ink, a little highlight;
- a lower-lip tone + a soft shade under it, and a chin window in the beard (inner edge soft, never an ink line);
- the mouth drawn ON TOP: a closed mouth = TAPERED lips meeting (a short thick bar read as an open slot); "lips parted"
  (plea, worry, quiet wonder) = a narrow opening, never a round shocked O; open mouths (shock, joy, talking visemes) unchanged;
- the beard's chin + window follow `turn` (both `slide` and `threeQuarter`), sideburns stay at the skull edge.
QA sheet: composition `FaceHairTest` (`{clean: false}` = before, `{clean: true}` = after): every bearded look at neutral, smile,
talking and 3/4 both ways. Check faces at full size AND at phone size.

## 2b. Eye sizes when the head turns (owner 2026-12-11: "make the characters' eye sizes look realistic when a character
rotates their head")
The physics: a head is round and each eye sits about 30° to the side of the nose. Turn the head by θ and each eye is seen at
cos(θ ± 30°) of its width:
| head turn | near eye | far eye (the side the nose points to) |
|---|---|---|
| 0° (front) | 100 % | 100 % |
| 15° (slight) | ~105 % | ~82 % |
| 25° | ~106 % | ~66 % |
| 40° (full 3/4) | ~106 % (capped) | ~40 % — a narrow sliver beside the nose bridge |
- The FAR eye is the one in the direction the face points (face pointing screen-right → the screen-right eye is far). It narrows
  hard and is a touch smaller (farther away); the near eye stays about full width. Eye HEIGHT never foreshortens with a side turn.
- The far brow shortens the same way.
- The OLD rig shrank the NEAR eye (backwards) — every old 3/4 face reads slightly "wrong-eyed".
- CODE (opt-in, defaults unchanged): `CharacterStyleContext` `eyeTurn: 'physical'` on the video's provider (Forgive is the
  first). `Stylized3DEnvironment` and `OtsShoulder` pass it through to the people in 3D sets. Works for both `turnMode`s
  (3/4 = 40° at turn 1, slide = 25°). QA sheet: composition `EyeTurnTest` (`{physical: false|true, slide}`): five heads at
  turns −0.8 … 0.8, before vs after.
- Check: at every turned face, the narrow eye is on the side the nose points to; the far eye never touches the silhouette edge.
- ONE NOSE (owner 2026-12-11: "it looks like they have another nose" at the farthest turn): the old 3/4 drew a pointed nose
  tip breaking the cheek line past turn 0.62 while the real nose stayed drawn inside the face — two noses. On a real head the
  nose only breaks the silhouette near full PROFILE (> ~60° yaw); at a 3/4 the edge is brow → cheekbone → jaw. Physical mode
  drops the bump (the edge shows the smooth cheekbone only). A true profile comes with `turned="right"` or `"left"` (stage 7, new videos). Never
  fake it with a bump on the 3/4 head.

## 3. Hair for the period (checked 2026-12-11)
- 1st-century Jewish men: short to medium hair (the one surviving male hair sample from a 1st-century Jerusalem tomb is about
  3–4 in.), beards common; long hair on men was unusual outside a vow (e.g. the Nazirite vow). Roman men of the 1st century were
  usually clean-shaven.
- (owner, 2026-12-01) Short hair must end above the ears with ears showing; beards start on the cheeks (no dark "boxes" down the sides of the face).
- STILL TRUE, one detail changed 2026-12-24 (see object-truth/SKILL.md "4b. Character truth — the person AT THE TIME of the scene (owner, Forgive v5, 2026-12-11)"; Peter in the Gospels is a man in his prime with dark hair: `PETER_GOSPEL`): Holy figures keep their icon looks (owner's choice): Christ (centre-parted icon hair, full beard), Peter (short white curls,
  white beard), Paul (bald crown, long dark pointed beard), John the Apostle young and beardless.
- Women: head covered in public (mantle/veil), as in the lore files.

## 4. Expressions that fit the line
- Read the line AND the line before; the face reacts after its cause (0.2–0.5 s).
- Listeners are ATTENTIVE (`curious`, closed mouth, eyes on the speaker) — never an open-mouthed `awe` O at the first line of a
  story. Save `awe` for a real miracle/reveal.
- Narration lines: nobody's mouth may look open/talking unless their own quoted words are playing. With clean beards every mouth
  is visible now — check them all at full size.
- Pleading = `plea` (inner brows up, eyes up, lips just parted), not fear or shock. Forgiving king = `solemn` → `gentle`.
- Holy figures: reverence guard always (`holy`); teaching = calm / conviction, palm-up hand.

## 5. Before every render (add to the 06 checklist pass)
☐ `qa_arm_targets.ts` on every explicit target · `elbowsAtSides` on every scene with explicit hands · arms at full size
☐ `withCleanBeard` on every bearded man · `FaceHairTest`-style crops of each face at its expression changes and turns
☐ `eyeTurn: 'physical'` on the video's style provider; turned faces: far eye narrow on the nose side
☐ every mouth at full size: closed = tapered line, nobody "talking" on narration · listeners attentive · period hair

## Back views (2026-12-24)
A bearded man from behind, which back-view hand is mirrored (the one that reaches, never the one that hangs), and checking
a second drawing against the front view: see
03_LOCOMOTION_FALLS_LIFTING.md "FOLDED BODIES AND BACK VIEWS (2026-12-24)". `tools/qa_rig.mjs` warns BACK-VIEW.
