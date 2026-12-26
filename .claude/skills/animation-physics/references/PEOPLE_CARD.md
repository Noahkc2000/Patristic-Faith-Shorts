# THE PEOPLE CARD: one page to walk on every draft with a person (2026-12-24)

Christian channel. This card replaces no skill: each line names the skill that owns the rule. Holy figures keep the
reverence guard in every line (calm face, no halo, no squash and stretch).
A section dated 2026-12-24 comes from the prepared skill changes (`docs/research/TOPTIER_2026-12/04_skill_fixes/`). If you
cannot find one in its skill, those changes are not applied yet, and this card is where the rule is written.

## 1. Before you build: five decisions, one line each in the shot table
1. **WHO LOOKS AT WHOM.** A look that matters is a HEAD turn (`turn`, `pitch`, `tilt`): pupils alone are not seen at our
   sizes. Eyes on the lens only when the person speaks to the viewer. (face-acting; body-language "Turning to look")
2. **NOBODY IS A MIRROR.** In each pair (shoulders, elbows, hands, feet) one side is higher or does something else. Resting
   hands are never typed as an exact mirror. (body-language rule 1)
3. **EVERY HAND HAS A JOB, or is declared resting.** A held or touched thing comes from a hand plan and is passed as `hold`.
   (real-hands 3; tool-handling 2; animation-physics 09 section 7)
4. **ONE LEADING PART PER MOVE**, and one in-between pose that is not halfway (a different spine curve, head tilt or hand
   shape). A stagger of frames alone does not give weight. (biomechanical-acting 2 and its 2026-12-24 section)
5. **A BODY THAT FOLDS, OR IS SEEN FROM A NEW SIDE, IS ITS OWN DRAWING with the same head.** A bow past about 25 degrees, a
   prostration, a crawl, a kneel in a robe, a back view. Never the standing figure tipped over.
   (animation-physics 03 "FOLDED BODIES AND BACK VIEWS (2026-12-24)")

## 2. On the draft, by tool (all read the probe: `GL=angle node tools/probe_scene.mjs <Comp> --every 3`)
| Run | It must show |
|---|---|
| `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8` | no FAIL. Look at every WARN picture: the elbow rows, BOARD-TILT (a body tipped 14 degrees or more as one straight piece), KNEEL-BOX (a kneel that is a box on a bell), EMPTY-GRIP (a closed hand with nothing in it), BACK-VIEW (a back view without `beardRear`; a reaching hand that is not mirrored; a hanging hand that is), THUMB-OUT (a hand that hangs with its thumb away from the body, front or back view), POINT-FINGER (folded fingers on both sides of the raised one). Then answer every LOOK line: the same person in other clothes, or with empty hands, after a cut. Read the NOTES under the counts too: what the check cannot decide (a tipped body falling past, two closed hands low at both sides, a back-view hand half-way up) is said there, to look at |
| `python tools/qa_acting.py out/qa/<Comp>_probe.json` | idle hands 40 % of screen time at most; clasped at the waist in ONE shot at most; twin arms (A5) 50 % at most; eyes on the lens (A6) 60 % at most |
| `GL=angle node tools/qa_fingers.mjs <name> --every 45 <Comp>` | no covered hand, no mitten, no hand off its object |
| `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json` (probe `--every 1` over the walk) | planted feet do not slide; a line that says CARRIED or RUN names a frame to look at. CARRIED on a walk toward the camera or away from it has a cure: plant each foot on its own floor point, `locoRig(f, {place: routePlace3(cam, at)})` (src/engine/motion/WalkPlace3.ts) |
| `npx tsx tools/qa_contact.ts <probe of the touch>` | a touching hand stays on its thing |
| `npx tsx tools/qa_arm_targets.ts` | every typed hand target can be reached; no elbow in the torso |

A WARN is looked at, never only listed: fix the video, or say in one line why it is right for the story.

## 3. By eye, head to feet (a full-size crop of every person at every change of pose)
| Part | Ask |
|---|---|
| Head, hair, beard | The same man from the front, the side and behind? A beard starts at the ears. Nothing strong behind the head. |
| Eyes | Where do they look, and does the HEAD agree? A grieving, half-shut or broadly smiling eye shows no white. |
| Mouth | It moves on his OWN words only. Troubled people do not smile. |
| Shoulders | Round, at the edge of the torso; they rise with a raised arm; the two are not level twins. |
| Arms | An elbow is a bend in ONE limb, down and at the side. No chicken wing. No arm through the thing it holds. |
| Hands | Four fingers and a thumb. Palm or back chosen on purpose. A hanging hand shows its back or thumb edge, the thumb toward the body, from the front AND from behind (from behind, `mirror` only the hand that reaches or holds). A grip is ON something. |
| Trunk | It leans as hips, back and neck together; past about 25 degrees it is a new drawing. |
| Legs, feet | A kneel shows knees and feet (`kneelSoft="dressed"` for a robe, `kneelLegs` for a short tunic). Feet on the floor. Shoes of one family, one colour per person. |
| Cloth | It follows the body late and never leads it. Nothing rises above a holy head. |
| Layers | A beard lies over a resting arm. A person behind a sill is clipped to BOTH faces of the wall. |
| The group | People who talk are turned toward each other. No row. No two people in one pose or in step. |

## 4. Numbers worth keeping (sources and how sure: docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md)
- Four standing people in five have their weight on one leg, and one standing attitude lasts about 30 s. So inside a shot
  of 3 to 5 s nobody changes leg unless the story asks. (certain, as counted in the 1950s)
- A listener repeats the speaker's big head move, smaller, about 18 frames later, and nods small and quick about a fifth of
  the time, on the speaker's stressed words. (strong; "on stressed words" is our guess)
- (With `says=` the rig does this: 1 frame early, open 2 frames before a phrase, shut within 3 after it.) A mouth changes 1 to 2 frames early inside a sentence and 4 to 6 after a silence; no shape under 3 frames; it stays open
  2 to 3 frames after a phrase unless the phrase ends in M, P or B. (strong)
- Twin arms, measured on our own videos: Goliath re-cut 6 %, Nicholas 36 %, Cana 55 %, the furnace 73 % of screen time.

## 5. Which looks are on, and which wait (changed 2026-12-25, look stage 1)
ON for a NEW video with ONE word, `<LampstandStyle people="2027">` (src/engine/Lampstand.tsx, list `LAMPSTAND_2027`): the grown body
(2.8 heads) and grown face, the contact shade, joined shoulders, arms that hang like a person's (`rest`, calm form), eyes that show
where they look (`gaze`), the formed limb (`limbs`), the formed shoe where legs show (`shoes`), the full cast with children and
women's hair but NO lashes, age lines from 58. Unnamed people are drawn with `castRig2027`. Finished videos never say the word.
Shot by shot, not by the word: a held `stance` on a ROBED main person who stands still (never on bare legs, never the sway).
Since life stage 2 (2026-12-25) the word also gives OWN LIFE (own breath, blinks, a weight shift), a knee on a walking bare leg,
arms that differ from behind, and the crowd kit in the new look. Tell the rig who must not move: the dead and statues
`alive={false}`; someone who lies, sleeps, sits or is carried `alive="breath"`. Section 6 below is the by-eye check.
Per walk or per shot, never by the word: the longer step (`maxStep: LAMP_STEP_2027` = 172 on a leg of `planRoute`; a child, an old
person or a heavy load steps shorter) · cloth (`cloth`, only where the cloth is the subject: wind, a run, a fall; never `feet` in
its track) · ONE life plan a shot (`shotLife` -> `alive=`, skill apostolic-shorts, "People who are alive").
Still OFF, do NOT switch on: the FIRST turned body (`yaw`; a new video uses `turned=`, see "A TURNED person") · Pro Look shading · teeth · lashes · `proportion="adult"` / `"tall"` ·
three hand habits until redrawn (touchChin, smoothRobe, handsBehindBack).
One picture, one sentence and the reason for each: `docs/decisions/PENDING_SWITCHES.md`. Sheets: `out/characters/stage1/sheets/`.

## 6. Is this person ALIVE? (life stage, 2026-12-25)
After the walk from head to feet, watch each person for three seconds and ask, in this order:
1. Does anything on them visibly move (breath, lids, eyes, a small drift)? Short rests are right. More than about 1.5 s
   with nothing moving reads as a paused picture (Christ and the saints: about 2 s). The dead and statues do not move at
   all; a sleeper only breathes.
2. Are the eyes OPEN at rest? A lid that hangs over the eye in two samples in a row reads as sleepy, bored or sly.
   A look down is shown by where the dark of the eye sits and by the head's pitch, never by a held half-shut lid.
   One sample can catch a blink (4 to 8 frames): look at the frames beside it before you call it a fault.
3. Does the LISTENER answer the speaker: the eyes first, then the head, then the face, a few frames later, and not on the
   same frame as the person beside them?
4. Are two people in the shot two different people: another tempo, another size of movement, another way to stand?
5. Does a move get ready and settle (a small wind-up, a small pass and rest), and does the elbow start before the hand?
6. Does any hand cross another person's body, or change its shape in one frame while it rests?
7. A bare leg that walks: is there a knee, does the heel land first and peel off last?
8. From behind: do the two arms differ, are both thumbs toward the body?
9. Too much is a fault too: a nod on every phrase, a gesture on every word, a new pose every second.
The tool for 1, 3, 4, 5 and 9: `python tools/qa_life.py`. It warns; you look.

---
#### A TURNED person, head to feet (stage 7, 2026-12-26)
Walk down every turned person at full size, as for any person, and also:
1. HAIR: it ends in a hairline, never in a straight cut and never in a box. From behind it reaches the nape. Long
   loose hair lies on the back, narrower than the shoulders.
2. EAR: one ear on the side of the head at three quarters and in profile; two small ears at the edges from behind.
3. FACE: up to 38 degrees both eyes are there, the far one narrower (on a girl with full hair a sliver at 34). From 40 to 70 one eye is left and the far side of
   a veil or a beard is ragged: a person may pass through, a shot is not held there. No dark band down a side face.
4. BEARD AND EYE PAST THE SIDE: the near eye stays to about 105 degrees. Under a veil or a head cloth it is cut from
   about 95. Between 105 and 135 the face is a strip of cheek with no eye: do not hold the shot there.
5. SHOULDER AND FAR ARM: no round cap of any colour on a turned shoulder. A sleeve runs up into the body and its lines
   end there; a mantle over the shoulder hangs to a slanted hem and the sleeve comes out under it; no skin above a short
   sleeve. The far arm is behind the body from about 14 degrees on. It never grows out of the chest. KNOWN WEAK, and
   the fault viewers name most: the mantle reads as a stiff flap, the arm as laid on the body, and a far arm that is
   LIFTED shows its shoulder on the chest. Keep such a person out of a close shot.
6. HANDS: a hand that hangs has its thumb toward the body, at the front and from behind; in profile the thumb is forward.
7. FEET: both point the way the body faces. From the side a shoe is long, from behind we see heels.
8. A WALKER faces the way he goes (WALK-WAY in the rig audit) and his planted foot does not slide.
Still OFF under a turn: the small weight shift of a standing person. Breath, blinks and the head's small life work.
