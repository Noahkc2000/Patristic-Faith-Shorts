# Hard to Fathom: the people rework (started 2026-12-29)

The owner's brief: a stranger scrolling Shorts thinks "a big studio made that", never "that looks creepy".
The look stays OPT-IN (`Human(look=...)`, `blender_engine/looks.py`) until he picks. Finished videos never change.

## 1. Why the first people looked like mannequins (looked at full size, 2026-12-29)

| What the eye sees | Why |
|---|---|
| Sleepy, half-shut eyes with no sparkle | the upper lid cuts the top of the iris; no catchlight; a flat dark iris |
| A tired, baggy under-eye | the lower-lid pad bulges and catches the top light as a pale crescent |
| One face on everyone | one jaw, one nose, one cheek; only small random offsets |
| Wax skin | one flat colour, a glossy coat, the denoiser smearing what little shape there is |
| Helmet hair | one smooth cap, every hair tip stopping on one line, no clumps, no outline |
| Balloon shirts, sagging collar | the garment is the body's own skin pushed outward: no collar, no seams, no folds |
| A long thin neck | a realistic neck under a head that reads small; sloped shoulders |
| A dead resting mouth | a flat closed line, lips the colour of the skin |
| Flat faces | one big top light, nothing lifting the eye sockets or the jaw |

The rule behind all of it: HALF REAL AND HALF CARTOON IS WHAT LOOKS CREEPY. A smoothed real human is the worst place
to stand. We commit to a stylised animated-film person.

## 2. Appeal principles (craft knowledge of animated-film character design, written from memory, not copied from any
one film, studio or channel; nobody's character is a model for ours)

1. **The eyes carry the person.** Open and alert at rest, the upper lid clear of the pupil, one bright catchlight in
   each eye at the same place, a dark upper lash line, a lid crease, an iris that is lighter at the bottom and darker
   under the lid. Both eyes aim at one point. Dead eyes sink any face, however good the rest is.
2. **Clear shapes before detail.** A head is one readable shape (round, square, long, heart, wide jaw, narrow). People
   are told apart by OUTLINE first: head shape, hair shape, shoulders. Detail comes last and only where it helps.
3. **Simplify the middle of the face.** A smaller, softer nose; clean cheek planes; no pores, no wrinkles drawn in.
   Age is told by shape and hair colour, not by skin damage.
4. **Proportion says "designed".** A head a little too big for the body, eyes a little too big for the head, hands a
   little too big for the arms. Every step away from real must be the SAME step everywhere, or the mix reads as wrong.
5. **Warm, living skin.** Soft, not shiny. Warm colour where blood is near the surface: cheeks, nose tip, ears,
   knuckles. Deep skin keeps rich colour and a soft highlight, never grey. The shadow side stays warm.
6. **Hair is sculpture.** Big clear clumps with a strong outline, real volume above the skull, a soft hairline that
   starts as hair, sideburns that join the face. Never a cap.
7. **Clothes are objects.** Their own thickness, a collar that sits flat, a few seams and folds, one or two things that
   say the job in a second (epaulettes, a stethoscope, a wetsuit, a hard hat).
8. **A friendly rest.** At rest the mouth corners lift a little and the brows are relaxed. Expressions are slightly
   uneven left to right: perfect symmetry is a mask.
9. **Light the face on purpose.** A soft key, a low fill that lifts the eye sockets and the jaw, a clean rim. No face
   is ever flat or in murky shadow.
10. **Respect.** Six people are six different, dignified people. No caricature of any group. Fear is worried brows and
    an open mouth, never a gaping skull.

## 3. What was built (2026-12-29)

The old base was KEPT. The same body, skeleton, poses and face controls carry the new look; nothing was thrown away
and no new head had to be sculpted. Every change sits behind `Human(look=...)`: a person built without a look renders
as before (checked: old engine against new engine with no look, same random seed, largest difference 1 of 255).

| Fault | The fix | Where |
|---|---|---|
| Sleepy eyes, no sparkle | a PAINTED catchlight on each cornea, always up and to the left as the camera sees it, in every shot and any light; lids opened at rest; a bigger, lighter iris that is darker under the lid and lighter at the bottom; a lid crease; a dark lash line (short on men) | `human.py` `_cornea_look`, `_eye_material`, `_skin_paint`; `looks.py` `catch`, `iris_gain`, `iris_depth`, `crease` |
| A dark gap under the eye | the eyeball is lowered toward the lower lid by part of the measured gap | `human.py` `_eyes` |
| One face on everyone | six head shapes, six noses, three ears: `looks.face_of(head=..., nose=..., ears=...)` | `looks.py` `HEADS`, `NOSES`, `EARS` |
| Wax skin | much less scatter under the skin (0.42 to 0.2), no gloss coat, deeper and pinker base colour, rosier lips, a wide soft blush | `looks.py` `skin`, `skin_rich`, `lip_amt`, `blush` |
| Helmet hair | the hair is sculpted into big locks (rounded ridges with a valley between), a quiff with body, a soft feathered hairline, fewer hairs at the edge | `human.py` `_hair` (`locks`), `looks.py` `_HAIR_STYLES` |
| Painted brows | fuller, lower brows in a matt hair colour | `looks.py` `brow` |
| A long thin neck, small hands | a shorter, sturdier neck; hands half a step bigger | `looks.py` `face`, `body` |
| Balloon shirts, no job | a real wardrobe, each part its own object with its own thickness: folded shirt collar, stand collar, tie with a knot, epaulettes with gold bars, buttoned front, hi-vis vest with reflective bands, stethoscope, lanyard with a card, backpack straps, wetsuit with a zip | `blender_engine/wardrobe.py` |
| A dead resting mouth | a small smile at rest; smile, fear, shock, thinking and relief each a little uneven left to right | `looks.py` `rest`, `expr` |
| Flat faces | less fill light (more form), a second soft rim; the catchlight is the eye light | `tools/x3d_people_sheet.py` (a shot does the same) |

The three directions differ in ONE thing: how far the person is from real.

| Direction | Head | Eyes | Nose | Reads as |
|---|---|---|---|---|
| A `natural` | 1.10 | a little bigger | a little smaller | a grown-up animated-film person, closest to real |
| B `film` | 1.20 | clearly bigger | small | the classic animated-film ratio |
| C `toon` | 1.30 | big | button | bold, reads at any size, least real |

How to build one: `Human("Ana", look="film", job="doctor", face=looks.face_of("heart", "broad", "small"), ...)`.
The check for new videos: `python tools/x3d_people_check.py projects/<video>` (it only warns until a look is picked).
The sheets: `python tools/x3d_people_sheet.py --look film`, then `python tools/x3d_people_sheet_join.py owner --pick film`.

## 4. Blind review, round 1 (2026-12-29, 15 reviewers, 5 a sheet, each saw only the pictures)

The gate: at least 4 of 5 say appealing, nobody says creepy. RESULT: NO SHEET PASSED.

| Sheet | Appealing | Neutral | Creepy | Would keep watching |
|---|---|---|---|---|
| A natural | 0 | 4 | 1 | 4 maybe, 1 no |
| B film | 0 | 5 | 0 | 5 maybe |
| C bold | 0 | 3 | 2 | 3 maybe, 2 no |

What they agree on (how many of the 15 named it):
1. FEAR (15): a dark, toothless, crooked mouth slot; the eyes and brows do not change. Reads as dazed or a stroke.
2. COLLARS (13): melted, drooping blobs. The vest reads as a bib.
3. BODIES (13): stiff, identical mannequin stance, small heads on long legs.
4. PERSON 4, the student (12): balloon head, tiny low features, a lump on one cheek, comb-tooth hair ends.
5. DARK RINGS on the two deep-skinned people (11): bruise-like rings and blotches round the eyes. They look ill.
6. SMILE (10): a one-sided smirk with a cheek crease like a scar; barely differs from neutral; no teeth.
7. SKIN (10): wax or plastic doll. "Cheap mobile-game avatars, not a studio film."
8. WOMEN'S HAIRLINES (8): a hard wig cap; person 6 looks balding, with a stringy neck.
9. The diver's hair (5): a sponge with holes. Men's hair (4): a helmet with a cut-out hairline.
10. THE SAME FACE on everyone (4); eyes glassy or looking past the viewer (4).

The best person on every sheet: person 2 (the engineer). Lesson: my own full-size look passed all of this. The
blind reviewers are the gate, not my eye.

## 5. Round 2 fixes (2026-12-29), each one answering a line of the blind review

| Reviewers said | Cause found (measured or seen on a crop) | Fix (look only) |
|---|---|---|
| Fear: a crooked dark slot, eyes and brows unchanged | wide mouth pull, brows at 1.0, eyes only a little wider than the rest face | a round gasp: open 0.55 + pursing 0.3, inner brows 1.3, eyes opened 1.3 |
| Smile: a one-sided smirk with a crease like a scar | corner pull at 0.95, closed mouth | corner pull 0.7 + upper lip lifted 0.45 + a little open; mouth shapes smoothed twice |
| Dark rings on deep skin | the cheek blush is a multiply toward red: on deep skin it DARKENS, right under the eye; the enlarged eye also sat in a hollow | blush keeps 85 % of its brightness and sits lower; eyes 2.5 mm forward; the hollow under the eye filled |
| Melted collars | 3 mm thick, subdivided round, round lobes for points | thin (2.2 mm), not subdivided, a sharp fold, straight leaves with a point at the front edge; lifted over a vest |
| The vest is a bib | its neck was a narrow slot | a wide clean V |
| Student: balloon head, comb-tooth hair ends | head-round 0.6; strand ends varied by 6 mm and tapered to a point | head-round 0.38; blunt ends (1.5 mm), thicker strands, lower hairline |
| Women's hairline: a wig cap, balding | thin separate hairs at the hairline (the feather), a high hairline | no feather: a clean solid hairline, lower, with a slow rise |
| The diver's hair: a sponge with holes | the curl pattern dug holes in the shell | round soft clumps, thicker coils |
| Stiff identical bodies, small heads on long legs | one stance for all; real leg length | each body its own stance; legs shorter, forehead shorter |
| Lined, stringy neck | age 0.68 and 0.72 | ages 0.60 and 0.64; the neck below the chin smoothed |

A failed try, kept as a lesson: smoothing the WHOLE face (to get rid of small real forms) melted the noses and
chins in one pass. Smooth only a named region, and look at the picture before the next step.

## 6. Blind review, round 2 (2026-12-29, sheet B only, 5 new reviewers)

RESULT: STILL NO PASS. Sheet B: 0 appealing, 3 neutral, 2 creepy (round 1: 0 / 5 / 0).

| Person | Appealing | Neutral | Creepy | Why |
|---|---|---|---|---|
| 1 pilot | 0 | 5 | 0 | same face as 2, helmet hair |
| 2 engineer | 0 | 5 | 0 | vest and collar "melted together" |
| 3 doctor | 0 | 0 | 5 | hairline like a swim cap; dark, muddy eye area; glassy eyes |
| 4 student | 3 | 2 | 0 | the only one liked: hair frames the face, small soft features |
| 5 diver | 0 | 2 | 3 | muddy dark face, orange eyes, "knitted sponge hat" hair |
| 6 teacher | 0 | 0 | 5 | hairline like a wig pushed back, bare forehead |

What got better: whole bodies and outfits ("clean and professional", "read fine small"); the student.
What did not move (5 of 5 again): fear is a lopsided dark hole, "a yawn"; the smile is a smirk with no teeth;
waxy skin with almost no nose; "the same face six times".
What this says: tied-back hair with a bare hairline fails on this base (every hairstyle must frame the forehead);
deep skin is rendered too dark and too red; the two mouth faces need teeth and brows that really move.

## 7. Round 3 fixes (2026-12-29, after the owner's note: "make sure the faces aren't creepy at all")

The owner's bar: no creepy face, checked by us on every picture before anyone else sees it.

| Fault | What was measured | Fix |
|---|---|---|
| Dark ring under the eyes on deep skin | Rendered once with ALL skin paint off: the ring stayed. So it is shape, not colour: the lid rim shades a groove under it | The groove is filled (`soften.under_fill`, 5 mm forward at its middle). Eye-area darkening paint is almost off on deep skin |
| Deep skin "muddy, red-orange" | The look made every tone deeper and more coloured | Deep tones get no extra colour and are a little lighter |
| Fear = "a yawn", calm brows | The brow meshes follow the skin, which moves only a few millimetres | Brows travel twice as far (`brow_gain`); the mouth is pulled wide and down with the lower teeth showing; eyes open more |
| Smile = "smirk, no teeth" | Corner puller too weak, mouth nearly shut | Open warm smile with the upper teeth, eyes a little narrowed |
| Hair like a swim cap (doctor, teacher), sponge hat (diver) | Tied-back hair leaves a bare hairline on this base | Each look now has its own hairstyle per person: two new bobs that frame the face, and a short cut for the diver |
| "Almost no nose" | The look shrank every nose | Nose shrink halved |
| Vest neck: slot, V, drips | Three mesh cuts all followed the coarse shirt mesh | The neck is cut in the MATERIAL (a per-vertex distance, clear below 1.0): a clean curve. Straps reach over the shoulders. No shirt collar under the vest |

Lesson: when a dark patch will not go away, switch the paint off once. If it stays, it is the shape.

## 8. Blind review, round 3 (2026-12-29, all three sheets, 15 new reviewers)

RESULT: NO PASS. Appealing / neutral / creepy for the whole sheet: A 0 / 2 / 3, B 0 / 1 / 4, C 0 / 0 / 5.
Would you watch: "maybe" 15 of 15.

Per person (15 reviewers): pilot creepy 11, engineer creepy 9, doctor creepy 1, student creepy 3, diver creepy 0,
teacher creepy 15. The three people fixed in round 3 (doctor, student, diver) are now "neutral"; nobody is "appealing".

What all fifteen say: calm and small, the people pass. An OPEN MOUTH tips them to creepy: "a dark hole cut into the
face", no clear upper teeth, sharp corners, pushed to one side; "the smile does not reach the eyes"; afraid reads as
"confused" because the eyes do not widen. Then: noses nearly vanish (1, 2, 4); eyes glassy, half-lidded, looking past
the viewer; hair "a hard helmet with a ruler-straight hairline", women's side hair "stuck-on slabs"; skin orange, waxy
and overexposed (the stronger front light made this worse); "the same face recoloured"; hands covering faces in two
body poses; ankle gaps.

Our own full-size check before this review said "none creepy". It was wrong again. Three rounds, 35 reviews, not one
"appealing". CONCLUSION: the old base (a real human face, smoothed and enlarged) cannot reach the gate. It IS the
half-real look. Per the owner's brief, a new self-made stylised head is built on the same body, poses and face
controls (`blender_engine/head2.py`). The three old directions stay in the code as opt-in looks, not offered.

Unchanged-videos check (2026-12-29, after all engine edits): two people built with `look=None`, old engine against
new, four pictures: largest difference 1 of 255, 0 pixels over 2. PASS.

## 9. The new head (2026-12-29): self-made, on the same body

**Said plainly: the old base could not reach the brief.** Three rounds, 35 blind reviews, 0 "appealing". So the
head is new: `blender_engine/head2.py`, made by us from nothing (no download, no purchase, no generated part). The
body, skeleton, poses, clothes and the `face()`, `blink()`, `look()` calls are the old ones. Three looks use it:
`studio_a`, `studio_b`, `studio_c` (`blender_engine/looks.py`); they differ only in how big the head and eyes are
against the body. Six designed heads are in `looks.HEADS2`. Use: `Human(look="studio_b", job="pilot",
head2=looks.HEADS2["pilot"], skin=looks.HEADS2["pilot"]["skin"])`. Without a look nothing changes.

How the head is made (each line answers a fault the reviewers named):

| Part | How | The fault it answers |
|---|---|---|
| Shape | one smooth surface pushed into a head by formulas; the front is a rounded square in plan (`face_n`), the jaw a superellipse (`jaw_n`) | "balloon head", "no chin or jaw", "one face on everyone" |
| Mouth | a real slit in the mesh; lips move as ONE smooth curve (corners up, out and back); lips a hair apart at rest so the dark inside is the mouth line | "a sharp V", "a beak", "calm mouths vanish" |
| Teeth | one clean upper band, out of sight at rest, lowered by a key in a smile; lower teeth and tongue ride the jaw; every part sits behind the skin AT ITS OWN HEIGHT | "white scratch in a closed mouth", "pink patch on the chin" (it was the tongue through a short chin) |
| Eyes | spheres under two lid shells; the top lid rests just clear of the iris and carries a dark lash arc; two fixed catchlights; both eyes track one target | "flat discs", "sleepy", "no eyelids", "looking past me" |
| Brows | their own thick shapes with keys (up, inner up, down) | "expression does not reach the eyes" |
| Hair | a thin cap plus real tapered LOCKS that flow away from a whorl (crown, parting or forehead) and stop where that style ends; coils are clusters of balls | "helmet", "swim cap", "ruler-straight hairline", "stuck-on slabs" |
| Skin | matt, soft subsurface, a light warm blush that is weaker on deep tones | "wax", "orange", "muddy patches on deep skin" |

Lessons that cost a round each:

- **A part inside the head must be placed behind the skin at its own height.** A fixed offset from the lip line put
  the teeth and then the tongue through the skin of every short chin.
- **Look at the mouth and the eyes at 2x before any reviewer does.** At tile size a broken mouth looks fine. The
  maker's "nothing creepy" was wrong four times running; the close-up is what finds it.
- **A smile is a curve, not two lifted corners.** Lifting only the corners makes a V. The whole lip line has to bend.
- **Lids give the eye its outline.** An eye that is only a round hole reads as a sticker.
- **Hair needs separate pieces.** No amount of shaping one shell stopped the word "helmet".

### The join to the body (2026-12-30)

`head2.attach()` is called by `Human.__init__` only when the look has `head2`. It hides (never deletes) all old skin
above the base of the neck and everything that rode the head bone (old eyes, teeth, tongue, lashes), stands a neck of
the body's own width under the new head, and parents the head to the `head` bone. `Human.face()`, `Human.blink()` and
`Human.look()` drive the new head, so a shot script written for the old people works unchanged.

Three faults the first joined pictures had, each found by looking and then measuring:

- **A black band under every chin.** First guess: leftover skin of the old jaw (it was there: 15 to 30 % of the old
  chin was still shown, so now everything above the neck's base is hidden). The band stayed. The real cause: the new
  neck had borrowed the body's skin material, which needs the body's UV map, and without one it renders black. The
  neck now wears the head's own skin.
- **Pale, glassy irises** ("blind" on blue eyes). The eye had a mirror coat, and the soft lamp beside the camera
  showed in it as a pale blob over the whole iris. The coat is off; the sparkle is the two designed catchlights,
  which are there in every shot whatever the lamps do.
- **A worried resting face** on low, flat brows. The calm face lifted the inner brows; it now lifts the whole brow a
  little instead.
- **A real-sized head on a real body is the half-real look, even with a designed face.** The first three directions
  had heads 1.02, 1.14 and 1.28 times life size. In portraits they looked fine; on a whole body the person was 6 to 7
  heads tall, like a real man wearing a toy head. The directions are now 1.24, 1.40 and 1.58 (about 5.5, 5 and 4.4
  heads tall) with shorter legs and bigger hands, so the whole figure commits to one style.
- **Cut cloth in the material, not in the mesh.** The vest's armholes and sides were mesh cuts and looked torn; they
  are now a distance stored on each vertex and made clear in the material, which gives one clean curve.
- **A collar built round the old neck needs the new neck to BE the old neck's shape.** The neck under the new head
  follows the old skin by rays from the neck's axis, so collars and necklines fit, and there is no step.

## 10. Blind check of the joined people, middle direction (2026-12-30, 3 reviewers)

The first check with the new head on the real body. **Overall: neutral 3 of 3, creepy 0, appealing 0. Would watch:
"maybe" 3 of 3.** By person: the doctor and the teacher appealing 3 of 3; the pilot, the engineer and the student
neutral; the diver neutral twice and creepy once (his smile). The first sheet in this whole task that nobody called
creepy as a set. Not yet the gate (4 of 5 appealing).

What all three named, and what was done about each:

| They said | The cause, found by looking or measuring | The fix |
|---|---|---|
| "The eyes don't smile. A flat dark lid line slants toward the nose: sly, smug." | The lid's rim was a straight cut, and the lid frames were turned 5 degrees outward and tilted, which slopes the rim (four test renders: the slope goes when the turn is 0) | Each lid's rim is a tilted plane, so it arches over the eye; turn 0, tilt 0 to 2; in a smile the upper lid stays open and the lower lid cups up |
| "Short floating dashes like a second pair of brows" | the lash band was short and sat above the opening | a thicker band that follows the arched rim from corner to corner |
| "A jagged notch at the iris edge" | the small catchlight was fixed to the head, so when the eye turned it sat on the iris's edge | both catchlights ride the eye |
| "Scared reads as sad." | a small drooping mouth | a wide open stretched mouth with the corners down, brows high and pinched, white all round the iris |
| "A cut-out slot, no lips" | lip colour too weak; lower teeth showed as a sliver | stronger lip colour; lower teeth sit lower |
| "Scales or petals on a swim cap" (the three short styles) | short fat locks: every tip and root showed | long flat strands that all run to the hairline, so tips show only at the edge |
| "Same face six times" | one eye size, spacing and mouth width on everyone | each head has its own eye size, eye spacing and mouth width |
| "Huge square jaw, tiny floating moustache" (pilot) | | a softer square, a chin, one joined moustache under the nose |
| "Muddy patches, orange nose" (deep skin) | nose and under-nose paint tuned on light skin | both scaled down on deep skin |
| "Light faces washed out" | the front fill lamp | 40 % less fill for these people; light skins a shade deeper |
| "Stiff wide-legged stance, small clog feet, hands hidden, straps end on the chest" | the rest pose stands wide; small feet under a big head | legs come in 5 degrees; feet 0.7 bigger; a wave instead of hands on hips; straps run to the waist |

A change that was tried and thrown away: making the two lids alone shape the eye opening (steeper rims, so the
opening would match from every angle). On the lid's coarse sphere the steep cut came out jagged and the scared face
looked ghoulish. The gentler arch stayed.

## 11. Blind check, five reviewers, middle direction (2026-12-30, second of the day)

**Overall: neutral 5 of 5, creepy 0, appealing 0. Would watch: "maybe" 5 of 5** ("clean and friendly, but stock app
people; the story would have to hold me"). By person: pilot appealing 5 of 5, doctor 4, teacher 4, student 2,
engineer 0, diver 0 (his smile "leans creepy" for two). Not the gate. One reviewer: "faces close to appealing, bodies
drag it down."

| They said (how many) | The cause | The fix |
|---|---|---|
| "The same stiff, wide A-shaped stance, like an unposed model" (5) | The narrow stance I had built into the body was thrown away: `Human.pose` puts every bone it is not given back to rest, legs too | The stance is part of the pose now: `looks.stand(h, pose, lean)` adds the legs (feet under the hips, the weight a little on one leg, soles flat) |
| "Toy heads on long, thin, realistic arms and bony fingers: two styles" (5) | Only the legs and hands had been restyled | Upper and lower arms shorter and fuller, fingers thicker and shorter, by direction (0.3 / 0.5 / 0.7) |
| "Arms hang dead" (4) | every pose but one let both arms hang straight | a bend at the elbow in the resting arm (`looks.EASY`); six people, five different poses |
| "Scared: a flat dark hole, hardly any teeth, reads as oh" (5) | the upper teeth stayed hidden and the pocket was near black | upper and lower teeth show, corners pulled wide and down, a lighter mouth inside |
| "The smile's lower lid cuts the iris flat: fake, smug" (5) | the lower lid rose too far | the lower lid rises a little, the upper stays open, brows lift more |
| "Calm faces look sleepy or bored" (2) | the upper lid sat over the top of the iris | the calm lid is set FROM each person's iris size: it just touches the top of the iris (lower reads sleepy, higher shows white and reads as a stare) |
| "Same face six times" (5) | only head shape, skin and hair differed | each head has its own iris size, lid arch, brow thickness and arch, nose size |
| "Hair is a hard plastic cap with a thick edge" (5) | a 6 mm shell under the locks | a thinner shell; the short curled cap thinner and finer |
| "Muddy patches round the mouth" on deep skin (3) | the under-nose shade | none on deep skin |
| "Straps end in mid-air" (4) | they ran straight down to the waist | they turn out under the arm at chest height, as a backpack's do |
| "Washes out into the backdrop" (4) | exposure and the front fill | a little less of both for these people on the sheet |
| "The glasses' arms stop short of the ears" (1) | | longer arms |

Lesson for the skill: **a pose is the whole body.** Anything set on a bone before `pose()` is lost unless the pose
names it. Check the unchanged-videos render after touching `human.py` (old engine against new, no look: the largest
difference was 1 part in 255).

## 12. Blind check, five reviewers, middle direction (2026-12-30, third of the day)

**Overall: neutral 5 of 5, creepy 0, appealing 0. Would watch: "maybe" 5 of 5.** By person: pilot, student and
teacher appealing 5 of 5 each; engineer, doctor and diver 0 of 5. Four called the doctor's SCARED face creepy
("her jaw balloons and the head changes shape"). The three who pass each have something designed that frames the
face (a moustache and a side part, a bob, long hair and glasses). The three who do not had a plain cap of short hair.

| They said (how many) | The cause, found by measuring | The fix |
|---|---|---|
| "Scared: the jaw swells, the head changes shape" (5) | the open-mouth shape swung the WHOLE lower face down and back | the mouth opens at the lips; the chin follows 40 %, the sides of the jaw not at all |
| "Scared reads as yuck, upset fish, oh" (5) | first a round hole, then a wide flat slot | a tall open mouth with both rows of teeth and the corners pulled down |
| "Smiles do not reach the eyes; pasted on" (5) | nothing under the eye moved | a third shell under each eye, the CHEEK: in a smile it rises and its arched edge curves the bottom of the eye (happy half-moon eyes). Two faults on the way, both measured: at first it sat too low to touch the eye (a green test render showed where it was); then it showed as a pouch on deep skin (it stuck out past the skin, and a ball's underside is dark). Now it is flush and lit like flat skin |
| "Dark smudges round the mouth, like a beard shadow" (5, deep skin) | the lip colour was a darker band on deep skin | lips on deep skin are a little lighter and pinker than the skin |
| "A hard plastic cap with a sharp helmet edge" (5) | a shell of one thickness to the hairline | the shell thins to nothing at the hairline; side-part locks flatter |
| "A cluster of balls, like a blackberry" (2) | the bun was 34 small balls | one smooth round bun |
| "Hands on hips look like fingerless stumps" (5) | the fingers wrapped behind the hip | fingers in front, in view |
| "Just stand with arms hanging" (5) | | the student holds her backpack straps; the engineer points at the viewer |
| "I can't tell what his job is" (diver, 3) | a black suit with blue bands | a dive mask pushed up on the forehead, its strap round the head |
| engineer: nothing told him apart | | a hard hat that follows his own skull |
| "Small marks beside the eyes" (4) | a strongly arched lid left specks at its corners; a wide eye on a narrow round face creased the temple | lid arch back to 40; the student's eyes a touch smaller and closer |

Lessons for the skill:
- **Open a toy mouth at the lips, not at the jaw.** A real jaw hinge changes the outline of a designed head.
- **A smile is the cheek, not the lid.** Raising the lower lid cuts the iris flat ("fake, smug"); an arched cheek edge
  curves it.
- **When a part does not show, paint it green and render once.** The numbers said the cheek was in place; the
  picture showed it was simply too low to matter.
- **People with nothing designed round the face score "neutral".** Give each person one thing that frames or marks
  the face: hair with a shape, glasses, a moustache, headwear for the job.

## 13. Blind check, five reviewers, middle direction (2026-12-30, fourth of the day)

**Overall: neutral 5 of 5, creepy 0, appealing 0. Would watch: "maybe" 5 of 5.** By person: student and teacher
appealing 5 of 5, pilot 4 of 5; engineer, doctor and diver neutral 5 of 5. Their words for the set: "the calm faces
are nearly appealing; the smiles and the scared faces pull it down", "clean, friendly, easy to tell apart, but stock
app avatars". Honest note on the method: the five answers were close to word for word the same. Five readers of one
kind are nearer to one careful reader than to five different people.

| They said (how many) | The cause, found by measuring | The fix |
|---|---|---|
| "Smile: the bottom of the eye is cut off in a hard straight line" (5) | the cheek's edge was an arch 56 degrees wide, so across a 23 degree iris it was a straight line, and it rose to cut a third of the iris | the arch is 33 degrees wide (about the iris's own size) and rises only to the bottom of the iris |
| "Scared: a dark hole at the very bottom of the face; the chin squares off into the neck" (5) | the mouth opened too far for a face whose mouth sits low | a smaller open mouth that opens upward as much as down, corners down |
| "Scared: round lidless sticker eyes" (4) | the upper lid went out of sight | the lids stay in the picture: a sliver of white above and below the iris |
| "Small marks beside the eyes" (seen by me in the test) | a three-colour test render showed the upper lid shell coming out through the skin at the outer corner | the three eye shells are cut to the width of the eye opening |
| "The upper lid is a short dash floating above the eye" (3) | the lash line faded before the corners | the lash line runs the full width of the opening |
| "A plain bowl with no peak, washed-out orange, sitting high" (5) | | lower on the head, a peak that dips over the forehead, a deeper colour |
| "The mask is a flat blue box, like a VR headset" (4) | no nose pocket; pale glass facing the top light | a nose pocket, dark glass, more upright |
| "The nurse's head is a turnip" (4) | the heart shape was too strong | a softer taper to the chin |

Not changed, and said to the owner: hair still reads as moulded clay (the style), bodies are plain and stiff next
to the heads, the six faces share one kind of eye, nose and mouth.

## 14. Blind check of all three directions (2026-12-30, fifth of the day): the result

Sixteen fresh reviewers, each shown one direction only (the same three pages: faces, faces, whole bodies).

| Direction | Whole set | Creepy | Would watch | By person, "appealing" |
|---|---|---|---|---|
| A, smallest heads | neutral 5 of 5 | 0 | maybe 5 of 5 | nurse 5, pilot 4, student 4, site worker 1, teacher 0, diver 0 |
| **B, middle** | **appealing 5 of 5** ("mildly; clean and friendly, a bit generic") | **0** | maybe 5 of 5 | pilot 5, nurse 5, student 5, teacher 5, site worker 0, diver 0 |
| C, biggest heads | neutral 6 of 6 | 0 | maybe 6 of 6 | site worker 6, nurse 6, student 6, teacher 6, pilot 0, diver 0 |

**B passes the owner's gate (four of five "appealing", nobody "creepy"). A and C do not: nobody calls them creepy,
nobody calls the set appealing.** B is the pick shown to the owner (`out/htf_people/OWNER_SHEET_people_2027.jpg`).
B was frozen as reviewed: nothing was changed after the pass.

What every reviewer still says about all three, most serious first (the honest list of what is not good yet):

1. The scared face reads as worried or "oh dear", not frightened. The same mouth is on everyone.
2. The smile is in the mouth only; the eyes and cheeks barely join in.
3. One face six times: the same eyes, button nose and mouth; hair, skin and props do the telling apart.
4. The diver: shading round the nose and mouth reads as a smudge; a small head on a huge body; ordinary shoes with
   a wetsuit; the mask is read as a box by some. He is the weakest person in every direction.
5. The site worker's hard hat hides his brows when he is scared; it is still "a plain bowl".
6. Hair reads as moulded clay (the pilot's cap with cracks on one side, lumps at the women's partings).
7. Bodies: plain tube legs, shoes like clogs, realistic hands under toy heads; the pointing hand is a lump from
   the front; the backpack straps end at the waist with no bag.
8. On C only: the two eyes seem to aim a little apart (more white on one outer side).
9. On A only: ragged collars show; the diver looks like a giant.
10. No reviewer said "yes, I would watch" for the people alone: all said "maybe, the story would have to hold me".

Honest limit of the method: the reviewers are fresh but all of one kind, and their answers within a direction were
close to each other. Read the result as "one careful stranger, asked several times", not as a survey.

## 15. Round 6 (2026-12-30): the weak points from section 14, worked on

The owner: "fix what you said was weakest point." Worked on direction B; the head code is shared, so A and C got
every change too. `human.py` was not touched. `looks.CHANNEL_LOOK` stays `None`: the owner has not picked.

### What changed

| Fault (section 14) | Cause found | Change |
|---|---|---|
| Scared reads as worried | the upper lid opened only 2.5 degrees more than calm; the mouth was a flat lens | the IRIS shrinks to 0.8 inside a wide white eye (`eye_mat` node `iris_k`), brows high and pinched, the jaw drops, both rows of teeth show, and the chin goes down with the mouth (new key `chin_dn`) |
| Smile is in the mouth only | no part of the face rose under the eye | new key `cheek_up`: the SKIN rises over the bottom of the eye in a gentle curve; a small low cheek swell in the smile key |
| One face six times | one set of eye, nose and mouth numbers | each head in `looks.HEADS2` has its own eye size, spacing and slant, lid height, resting mouth (`rest_smile`), nose (`nose_wing`), and the teacher has freckles |
| The diver: smudge round the mouth, box for a mask | deep skin had the same sheen as light skin; one flat window | deep skin is rougher with a softer highlight; the mask has two windows, a glint, a nose pocket and a snorkel |
| The site worker's hat: a pale bowl | orange washes to peach under the top light (PBR Neutral) | a pure yellow `#D9B400`, worn pushed back 5 degrees, three moulded ribs, a peak |
| Bodies: straps to nowhere, lump of a pointing hand | | a backpack on the straps; new poses (a bent-elbow wave, an open presenting hand, one hand on the hip) |
| Shock, thinking, relief never drawn | | all three are in `FACES` and rendered (`out/htf_people/review/studio_b_part5.jpg`) |

### Lessons (each cost a render or more)

1. **Fear is in the iris, not the lid.** A wider lid alone reads "worried". A smaller iris with white all round reads
   "scared" at phone size.
2. **What covers the eye must be the skin itself.** A separate cheek shell never takes light like the skin: on deep
   skin it showed as a disc. A shape key on the head mesh does not.
3. **Cut shells along a plane, never by deleting vertices.** Deleted vertices leave a stair-step edge and white
   slivers under the eye (`_sphere(cuts=...)`, `bmesh.ops.bisect_plane`).
4. **A raised cheek needs a curve.** A straight line through the iris reads "sliced, sly". The arch sits 11 degrees
   below the eye's centre and falls away to the sides (30 per metre squared).
5. **A mouth cannot open further than the chin goes.** The jaw key moves the chin 40 % of the lip's way. A wide jaw
   put the mouth "on the edge of the chin"; a full chin drop hung "like a pear". Jaw 0.62 with `chin_dn` 0.45, broad.
6. **A shape key sized in millimetres breaks on a small mouth.** `oo` pulled every mouth in by 9 mm: a small mouth
   shut to a V. It now pulls by a third of that mouth's own width.
7. **Top-lit orange washes to peach** under PBR Neutral; a pure yellow hue survives.
8. **A dive mask needs two windows and a snorkel** or it is a VR headset.
9. **Drooped lids, down-slanted eyes and a flat mouth make "tired"** (the pilot, 1 of 5 "appealing"). Lids up 1.5
   degrees, level eyes, a small resting smile: 4 of 5.
10. **Test a face change on the people it will hurt most** (small mouths, short chins) before the full render.
    The chin drop was tested on the pilot and the student only and failed on three others.

### Blind checks of the day on round 6 (fresh reviewers each time, one direction each)

| Check | Pictures | Whole set | Creepy | Would watch | What they named first |
|---|---|---|---|---|---|
| 6th, B (5) + A (3) + C (3) | first full round-6 render | B appealing 5 of 5; A 3 of 3; C 3 of 3 | 0 | maybe 11 of 11 | smiling eyes "sliced, sly" (the cheek line was flat); scared mouth "a flat lens, a sticker" |
| 7th, B (5) + A (3) + C (3) | softer cheek curve, tall scared mouth | B appealing 5 of 5; A 3 of 3; C 3 of 3 | 0 | maybe 11 of 11 | scared mouth "at the bottom of the face, swallows the chin"; the pilot "tired" (1 of 5 appealing) |
| 8th, B (5) | chin drop 0.9, the pilot's eyes opened | B appealing 5 of 5 | 0 | maybe 5 of 5 | the chin "hangs like a pear and swallows the neck" (all five) |
| **9th, B (5): the frozen pictures** | chin drop 0.45, broad | **B appealing 5 of 5** | **0** | maybe 5 of 5 | one face six times; bodies weaker than faces |

By person in the 9th check, "appealing": nurse 5, student 5, pilot 4, teacher 4, diver 3, site worker 2 (the rest
"neutral"; in section 14 the diver and the site worker had 0). The scared face is read "scared, worried" by three,
"worried, alarmed" by one, "shocked, worried" by one. Thinking is read "doubtful, suspicious" and is called the
clearest face. Relief is read "hopeful but nervous": the raised inner brows fight the smile (not fixed).
Shock is read "surprised (mild)".

A and C were rendered with the frozen code; their last blind check was the 7th (before the chin change, which is in
the shared head code). B passes the owner's gate. **Nothing was changed after the 9th check.**
The owner's sheet was rebuilt from these pictures: `out/htf_people/OWNER_SHEET_people_2027.jpg` (the round-5 sheet
is kept beside it as `OWNER_SHEET_people_2027_round5.jpg`, the round-5 pictures in `studio_*_round5/`).

Still said by every reviewer, most serious first (not fixed):

1. One face six times. The numbers differ now, the kind of face does not: the same eye, mouth and brow SHAPES.
2. Bodies are plain and stiff beside the heads: tube legs, no folds, one stance, shoes like clogs.
3. Hair reads as moulded plastic. The pilot's fringe has a flat lump (two tries did not move it); lumps at the
   women's partings.
4. The big smile's lower lid still reads as a flat cut to some.
5. Hands: the site worker's open hand "points at nothing"; the diver's hand lies on the thigh, not the hip; the
   student's fists do not clearly grip the straps, which read as an open vest from the front.
6. The pilot's tie shows in the whole-body picture and not in the close-up (the collar opens); his moustache does
   not move with the mouth.
7. The diver wears ordinary shoes. The snorkel stands away from the head.
8. Light: pale skin, the yellow vest and white shoes wash out; weak shadows under the feet.
9. No reviewer says a plain "yes, I would watch": all say "maybe, the story would have to hold me".

Checks on the final code: old people render as before (`look=None`, largest difference 1 of 255), 
`python tools/x3d_people_check.py --self-test` PASS, all four changed files parse.
