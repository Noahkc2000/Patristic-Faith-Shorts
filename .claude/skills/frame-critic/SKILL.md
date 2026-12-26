---
name: frame-critic
description: The full-size picture review and PROPORTION/SCALE check for every video on both channels — load it before any draft render is called done, whenever the owner asks to "check", "touch up", "fix proportions", "make it look right", and when building any new prop, set or character. Gives a 12-point frame rubric (silhouette, value, focal point, detail density, scale, contact, light match, edges, artifacts, faces, hands, captions), the measured rig proportions (400 rig units = 1 m; heads are oversized, so props are sized to HANDS and BODY, never to the head), a prop and architecture size table, the automated picture check `tools/qa_frames.py`, and the known weak spots found in the 2026-12-09 assessment.
---

# Frame critic — look at every shot like a picky art director

The owner keeps finding things we should have caught (Paul's arms, a flickering tomb door, a disc-shaped stone, proportions).
They are all visible in ONE full-size still per shot. This skill is the routine for finding them first.
The owner is a beginner: report findings in plain words with the time code and the fix.

## 0. The owner's-eye checklist (2026-12-18) — run it on EVERY draft
`references/OWNER_EYE_CHECKLIST.md` lists every kind of mistake the owner has ever pointed out, grouped (arms, hands,
through / in front / floating, faces, hair, movement, places, accuracy, confusing pictures, hook and camera, story, sound,
process), with how many review rounds each came back in. The top ten are at the top of the file. Use it AFTER the automatic
checks pass: they measure brightness, timing and cuts; they do not see meaning. Make the 1-fps sheet, one full-size still
per shot and a phone-size copy (270 × 480), go through the groups in order, and write each finding as
time · what is wrong · the fix. Which tool guards each line (and which have no guard yet):
`docs/research/ULTRA_2026-12/03_OWNER_EYE.md`.

## 0b. The rig audit and the golden frames (2026-12-18)
`references/RIG_AUDIT.md`. Two checks that look at what the rig REALLY drew, not at numbers typed in the scene file:
- **Rig audit** on every Christian draft: `GL=angle node tools/probe_scene.mjs <Comp> --every 3` then
  `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8` (or `qa_all.py … --comp <Comp>`). It reports elbows folded
  into the torso, chicken wings, crossed forearms, props / people / captions painted over a face, an empty hand that reads
  as a hand on the hip, mirrored arms, out-of-reach hand targets, rows and twin poses, each with a time range and a boxed
  evidence picture. Look at the picture, then fix every FAIL.
- **Golden frames** after ANY edit to a shared rig or engine file: `GL=angle node tools/qa_golden.mjs` must print
  `PASS — N identical, 0 changed`. It re-renders 58 stills from the finished videos and compares them to stored ones.

## 1. When
- After the first draft render of any video, before you call it done or deliver it.
- After every touch-up round: check the changed shots AND their neighbours (continuity).
- Before building a new prop, set or character: check the size table (§4) first.

## 2. The routine (≈ 15 minutes for a 45 s Short)
1. Run `python3 tools/qa_frames.py final.mp4`. It flags DULL ("cardboard set": mid values, no light accents, little detail),
   SOFT (bloom/fog washing a shot), WASHOUT, MURKY, NOFOCUS, DARKVOID per half-second. Every flag needs either a fix or a
   one-line reason it is intended (for example, a gloom scene before a reveal).
2. Make a 1 fps sheet with time codes:
   `ffmpeg -i final.mp4 -vf "fps=1,scale=270:-1,drawtext=text='%{pts\:hms}':x=6:y=6:fontsize=22:fontcolor=yellow:box=1" f_%02d.png`
   then `ffmpeg -i f_%02d.png -vf tile=7x6 sheet.png`. Read it for flow: does each shot say something new, does the colour
   script move, are any two shots too alike?
3. Pull ONE full-size still (720 px wide is enough) from the middle of EVERY shot, plus every frame where something changes
   (a reveal, a hand touching a prop, a door opening, a character entering). Score each with the rubric (§3).
4. Write the findings as a table: time · what is wrong · why it reads wrong · the fix. Fix, re-render only the changed ranges,
   and re-check those stills.

## 3. The 12-point rubric (each shot: ✓ / ✗ + note)
1. **Silhouette.** Squint: can you tell what every important shape is from its outline alone? Trees must not read as broccoli,
   mushrooms or clouds; flowers not as lollipops; a rolling stone not as a disc or a coin.
2. **Value structure.** Squint: 3–4 clear value masses; the darkest dark and lightest light sit at the focal point (painted-light §2).
   No mid-grey soup, no white washout (bloom only on the top 5 %).
3. **Focal point.** One thing is clearly the subject: the most contrast, saturation and detail are there, and the composition
   leads to it. Captions never cover it.
4. **Detail density.** Detail is densest at the focal point and thins outward. No big empty plain areas, especially walls, cliffs,
   floors and skies behind the subject. Every surface has a material: limestone shows beds and joints, wood shows grain, plaster
   shows patches.
5. **Scale and proportion** (§4). Props are sized to the hands. Doors fit people. Crosses, trees and buildings are measured in
   metres against a 1.75 m person. People in one shot share one proportion system.
6. **Contact.** Every foot, prop base, stone and tree sits ON something, with a contact shadow. Nothing floats; nothing sinks
   through a floor, table or arm.
7. **Light match.** The character's light side, rim and shadow agree with the set's key light. Shadows all point one way.
   Skin hue never shifts.
8. **Edges and ink.** Outlines are consistent in weight for their distance. There are no outlines BETWEEN parts of one mass
   (the "bubble" lines between foliage lumps), no z-fighting shimmer (stacked faces ≥ 2 cm apart), and no see-through or
   missing faces.
9. **Artifacts.** No hard-edged light discs, gobo circles or glow cards; no stray sticks, poles or geometry pokes into frame;
   no clipped heads or bodies at frame edges; no flicker between frames (check two consecutive frames at any change).
10. **Faces.** The expression matches the line, and the reverence guard holds for holy figures. No line on the face that could
    read as a scar, rope or wound unless the story needs it. Hollow-cheek and age lines must stay faint. The beard joins the
    hair at the sideburns and doesn't hang as a flat bib over the chest.
11. **Hands and arms.** Elbows point down and back. Hands have a readable shape (open, gripping, resting), not mittens or fists
    by default. Both hands do different, motivated things. Every grip actually closes on its object (animation-physics 04).
12. **Captions and labels.** Inside the safe band, never on a face or the focal action, with no collision with on-screen
    Scripture cards. Scripture cards sit in clear space; they never touch a head.

## 4. Proportions — measured on our rig (2026-12-09)
`Person` rig (storybook, headScale 1.12, headStretch 1.1): total height ≈ **700 rig units** for a 1.75 m adult
(`RIG_HEIGHT` in Stylized3DEnvironment), so **400 rig units = 1 m of BODY**. The head is about 300 units tall, so adults are
only about **2.3–2.5 heads tall**. The head is a style choice and deliberately huge.
→ **Never size a prop to the head.** Size it to the HAND (hand length ≈ 80–90 units ≈ 0.2 m) and the body (metres × 400).

| Prop (real size) | Rig units (× 400/m) | Check against |
|---|---|---|
| Reed pen / quill 25–32 cm | **100–130** (≈ 1.5 hand lengths) | ✗ moment_v2 used `QuillHeld` at 470 (1.2 m); draw it at scale ≈ 0.27 |
| Codex / Gospel book 25–35 cm tall | 100–140 | about 1.5 hands, held at the chest |
| Scroll (rolled) 25–30 cm wide, Ø 4–6 cm | 100–120 × 20 | the hands sit a scroll-width apart when it is open |
| Clay oil lamp 8–12 cm | 35–50 | fits in the palm |
| Cup / bowl Ø 8–15 cm | 35–60 | |
| Water jar (carried) 40–60 cm | 160–240 | on the shoulder or hip |
| Staff / shepherd's crook 1.6–1.9 m | 640–760 | about the character's own height |
| Processional / Good Thief's cross 1.9–2.2 m | 760–880 | upright beam a little taller than the person |
| Sword (gladius) 65–75 cm | 260–300 | |
| Bread loaf Ø 20–25 cm | 80–100 | |

| Architecture / landscape (metres, 3D sets) | Size |
|---|---|
| House door (1st-c. Judea) | 0.9–1.0 w × 1.8–2.0 h; rich houses 2.2 |
| Rock-cut tomb door (Jerusalem, 1st c.) | 0.6–1.0 w × 0.8–1.4 h (adults stoop); rolling stone Ø 1.0–1.6 m, 0.3–0.6 m thick, in a channel |
| Roman cross (Golgotha) | upright 2.5–3.0 m above ground; feet 0.4–1.0 m off the ground; crossbar 1.5–1.8 m long |
| Room ceiling | 2.4–3.0 m (houses), 6–15 m (basilicas) |
| Olive tree (old) | 4–8 m tall, crown 5–8 m wide, trunk often split, 0.4–1 m thick |
| Cypress | 10–20 m tall, 1–2 m wide |
| Limestone bed thickness | 0.4–0.9 m; ledges overhang 5–15 cm |
| Anemone | flower 5–8 cm (draw 1.5–2× for readability), stem 15–30 cm |
| Person (adult / child 8 y / infant) | 1.65–1.8 m / 1.25 m / 0.5 m (Char3 `height`) |

**2D characters in 3D:** `Stylized3DEnvironment` sizes the person from `height` at their spot, so architecture built in real
metres is automatically in proportion. Check doors and crosses against it, not by eye.
**Mixing systems:** never put a realistic 7-head figure next to a 2.4-head rig figure. All humans in one shot use the same
`CharacterStyleContext`.

## 5. Known weak spots (assessment 2026-12-09, moment_v2) — check these first
- Foliage built from inked sphere lumps reads as broccoli/mushrooms → use `CanopyTree` (src/engine/NatureKit.tsx: spherical
  normals, one outline skin, leaf cards, gnarled trunk).
- Flowers as flattened balls read as mushrooms → `FlowerMeadow` (petal cups, centres, rosettes, clumps).
- Cliffs and tomb walls as boxes read as cardboard → `LimestoneCliff` (warped beds, ledges, joints, streaks, hewn facade around a
  cut door).
- Far mountains as cones/pyramids → `FarRange` (ridged silhouettes coloured toward the haze).
- A big bloom over a reveal washes out the subject → keep the bloom behind the figure, cap it at the top 5 % of values, and
  keep a dark frame around the doorway.
- Thick, bib-like beards and hollow-cheek lines read as masks or scars on close-ups; mitten hands and fists at the sides look
  stiff → see the assessment report (docs/assessment/2026-12-09_ASSESSMENT.md §2).
- Lamp glow drawn as a flat soft circle shows its edge → use a radial gradient that fades to 0 well inside its box.
- (moment_v3_1, 2026-12-10) School-photo filming: frontal eye-level centred CUs, the same framing repeated, conversations
  never in one frame, faces under captions → shot-design (coverage, OTS, angles, CU faceY 560–730) + `tools/qa_shots.py`
  (REPEAT / CAPFACE / DEADCAM / HOOK).
- (moment_v3_1) Objects that fail common sense: quill for a 1st-c. reed pen, lamp flame mid-lamp, T-pose crucified bodies,
  hidden titulus, coin-like rolling stone, zero-thickness doors → object-truth cards BEFORE building.
- (moment_v3_1) A contact shadow drawn where the feet are hidden behind furniture (it floats on the desk front) — no character
  shadow when the feet are occluded; the occluder carries its own shadow. CODE: `feetHidden` on CharacterRig (2026-12-10).
- (moment v3.1) Frontal faces everywhere — two people "talking" while both look at the lens. Use `turnMode="threeQuarter"`.

## 6. Report template
```
FRAME CRITIC — <video> v<N>
qa_frames: <PASS/FAIL> — flags: …
| time | shot | problem | why it reads wrong | fix |
Proportions: <prop/door/cross checks with numbers>
Verdict: <ready / fix list first>
```

## The world check (stage 6, 2026-12-26): `tools/qa_world.py`, for every NEW draft
`python tools/qa_world.py check <draft.mp4> --video <video> --probe out/qa/life/<Comp>_probe.json --json out/qa/world/<video>_world.json --sheet out/qa/world/<video>_world.jpg`
(checklist step E2W). One picture a shot, six checks. EVERY line is a place to LOOK, never a verdict:

| Check | Sees | Cannot see | Against 224 shots marked by eye |
|---|---|---|---|
| EMPTY | one flat area of 30 % or more, or 60 % flat in all | whether the calm area is wanted | 23 of 97 caught; 3 false alarms in 66 clean |
| DARK | the middle brightness under 20 % | a night that reads well | 5 of 12; 9 in 100 |
| STANDOUT | a robe within a colour distance of 10 of what is around it (needs the probe) | skin, hair, a small held thing | 2 of 7; 4 in 65 |
| ZONE | a head below y 1490 or 50 px from a side, a holding hand under the buttons (probe) | words; a thing with no hand on it | 4 of 21; 7 in 55 |
| FLICKER | a floor or wall that flashes between two colours (through `tools/qa_flicker.py`) | a slow shimmer | 9 of 13; 4 in 103 |
| ERA | thirteen period traps by name in the scene code (`--era`, or the `ERA:` line of the cards) | anything drawn by hand | 4 of 10 videos have one |

Of the 119 shots an eye marked WEAK or BAD the tool has a line on 44, and it has one on 39 of the 105 good ones too: the
whole table again with `python tools/qa_world.py measure`. So it does not replace the 12-point rubric above. Only FLICKER
and the named ERA traps FAIL. What it is worth: trust FLICKER and ERA; EMPTY, DARK, STANDOUT and ZONE are a reminder to look.
`RESULT: NOT RUN` (no such film, a wrong video name) is not a pass; a line `INPUT` says the probe or the era could not be read. A finished video (its scene code does not say `people="2027"`) prints REPORT ONLY.
Also: `python tools/qa_world.py frame <picture...>` (EMPTY and DARK on stills), `python tools/qa_world.py cut <mp4> --out
<dir>` (one picture a shot, to look at), `python tools/qa_world.py --self-test`.
NOT in it: a thing that floats or passes through another (only `tools/qa_truemotion.py` sees that, and only for a thing
with a `<PhysMark>`), a shadow that reads as a person, a wrong date on a calendar, a held thing that is hidden by the hand.
Those were 50, 49 and 49 of the 224 shots: the eye is still the check.
