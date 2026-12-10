# Moment v3.1 — director's review against top animated Shorts (2026-12-10)

Owner's ask: find the small and big things that top animated channels never miss and we do: structural accuracy of
objects, shapes, angles, camera moves, depth, lighting, physics, and "common sense" about how things look and are worn.
Then turn the findings into working rules and prompts (new skills `shot-design` + `object-truth`, tool `tools/qa_shots.py`).

Video: `moment_v3_1.mp4`, 41.3 s, 1080×1920. Automated checks run on the posted file:
- `qa_frames.py`: PASS, 11 WARN. **DULL at 0.0 s and 0.5 s (the hook)**, DULL 30–32 s (tomb), MURKY/SOFT 40 s.
- `qa_video.py`: **FAIL**, crossfade at 32.2 s (the risen Christ fades in like a ghost).
- `qa_shots.py` (new): 22 shots, average 1.9 s (the pace is good). Shots over 3.5 s: 18.1–21.7, 21.7–25.4, 30.0–34.3.
  REPEAT: the thief close-up framing returns (7.2 s ≈ 14.5 s, and also 0.0, 9.8 and 40.2 s by eye); the tomb-row wide is used
  twice (34.3 ≈ 38.4 s). CAPFACE: a caption sits on a face at 0–1.5, 7.5–9.5, 11–14.5 (Christ's mouth during the promise),
  15.5–16 and 28.5–29.5 s.

**What is already good (keep it):** the pace (cuts every ~1.9 s), clean toon look, consistent characters, the wrist ropes,
the good thief holding his cross in paradise (true to the icon tradition), Scripture cards, the loop back to the first
face, and the darkening midday sky idea.

---

## 1. The big pattern: everything is filmed like a school photo

Almost every shot is **eye level, frontal and centred**. The 3D camera keys in `src/moment/MomentScenes.tsx` sit at yaw
10–28° and elevation −6° to +20°, and the characters face the lens. Top channels (Kurzgesagt-style explainers, the big Bible
animation channels, Rick's-Clips-style story channels) use the camera to **say something**:
- a low angle on the one with power;
- a high angle on the one who is small;
- an over-the-shoulder when two people talk;
- an insert when a detail matters;
- a camera that moves to *reveal* something.

| What top channels do | What moment v3.1 does |
|---|---|
| The two people in a conversation are framed TOGETHER, with eyelines: a two-shot, then over-the-shoulder each way | The thief and Christ talk across the whole video, but are only together in one flat wide. Each close-up looks at the lens or at nothing |
| The strongest line gets the strongest angle | "Today you will be with Me in paradise" is a flat frontal CU at eye level, with the caption across His mouth |
| Inserts (ECU details): hands, ropes, the pen nib, the stone in its channel | Zero inserts |
| Staging in depth: the nearest object big and cut by the frame edge, the subject in the middle, the world far behind | Golgotha (2.2–6 s): five figures in ONE line parallel to the lens |
| Foreground parallax: something passes close to the lens during moves | None (no branch, beam, spear or arch edge crosses the lens) |
| Moves that reveal: crane up from the empty tomb to the garden; pan from the cross to the city | Moves are slow push-ins only |
| A framing is never repeated; a callback uses a new angle | The thief's frontal CU is used 5 times at the same size and angle |

## 2. Shot-by-shot findings

| Time | Shot | Problem | Why it reads wrong | Fix (rule) |
|---|---|---|---|---|
| 0.0–2.2 | Hook: thief CU | Dim face on a grey city (qa DULL); caption on his forehead/beard; frontal talking head | The swipe frame has no bright subject and no graphic idea | Low-angle 3/4 of the thief looking UP toward Christ, a crack of light in the storm behind His cross, the face the brightest value. Eyes at y 30–36 % (shot-design §5, §7) |
| 2.2–6.0 | Golgotha wide | Row staging; crosses all one depth; witnesses front-on like a photo; dark triangle artifacts on the clouds (0:01–0:03) | Reads as a stage set, not a place | Diagonal staging: the near cross big at frame left (cut by the edge), Christ mid, the third far; Mary and John as a group at the side, turned in 3/4 toward the cross; the road with passers-by (Mark 15:29). Fix the cloud artifact |
| 2.2–16 | Christ's cross | The titulus (John 19:19) is in the code (`MomentSets.tsx` Cross `titulus`) but is hidden behind His oversized toon head | One of the best-known details of the scene is missing on screen | Raise the board above the top of the hair (rig heads are ≈ 1.3× real) and check it in every shot |
| 2.2–16 | All crucified figures | Straight T-pose arms; bodies stand upright on the footrest; stiff loincloth like a towel/diaper | A hanging body sags. Viewers know this without knowing why | Object card "crucified body" (object-truth): thieves hang in a shallow Y, shoulders up, knees bent, head forward. Christ keeps the icon posture (level arms, gentle S-curve sag, head bowed after death). Perizoma = wrapped cloth knotted at the hip, with drape folds |
| 7.2–16 | Thief / Christ CUs | Same framing ×5; captions across mouths (7.5–9.5, 11–14.5); they never look at each other | Repetition kills novelty; the relationship isn't shown | Coverage: two-shot → OTS thief→Christ → OTS Christ→thief → POV up at Christ → CU reaction. Each callback gets a new angle |
| 16–18.1 | Gate "TODAY" | Gate doors are boards with no thickness or pivots; their tips poke in at the frame edges (33–35 s too) | Doors have to hang on something | Object card "door": thickness 6–10 cm, pivot pins top + bottom in sockets, iron/bronze studs, a frame and threshold. No stray shapes at frame edges |
| 18.1–21.7 | Paul writing | Medieval feather QUILL (1st-century writers used a split REED pen); a modern table desk; the lamp flame in the middle of the lamp (it burns at the NOZZLE); the lamp glow is a hard-edged circle on the wall; Paul's contact shadow floats on the desk front; an unmotivated diagonal light wedge; the Scripture card text spills past the card's left edge ("and at home"); the card touches his head | Five "a viewer who knows would laugh" details in one shot | Object cards "reed pen + papyrus", "Herodian lamp", "writing posture"; a lamp glow as a gradient that fades inside its box; no character shadow when the feet are hidden behind furniture; a motivated window for the light shaft; text wrapped inside the card |
| 21.7–25.4 | Paradise walk | Plain gradient sky; the canopy tree has a pink ring "skirt"; the field is flat; the shot is long (3.7 s) | Paradise should be the richest place in the video, but it is the emptiest | A sky with cloud form, layered garden depth (path, water, varied trees, light through leaves), a crane-up reveal mid-shot |
| 25.4–28.1 | Thief dead at dusk | Body upright, head tilted BACK; the sunset doesn't light his skin; **a soft disc behind his head at 27.6 (reads as a halo)** | Death slumps forward; the light must match; no disc behind a head (CLAUDE.md §11) | Head forward on the chest, knees bent; a warm rim on the sun side; delete the disc |
| 28.1–34.3 | Tomb + resurrection | Cliff = uniform shelves; the stone a flat "coin" stuck to the wall (no thickness, no channel, no slot); the door a pure black rectangle; the bloom washes the frame (DULL) and Christ fades in as a ghost (crossfade FAIL); "3 DAYS LATER" | The most important reveal is the weakest picture | Object card "rolling-stone tomb": disc 1.2 m+, ~0.4 m thick, in a cut channel, rolled into a slot; a low door with a sill and a depth gradient; Christ STEPS out, stooping under the lintel, inside a light kept BEHIND Him; label "THE THIRD DAY" (Luke 24:7; Friday→Sunday is not 72 h) |
| 34.3–41 | Cemetery row | Three identical disc stones in a flat wall, like portholes; framing repeated | Round stones were rare (Kloner: 4 of 900+ tombs); most tombs used square blocking stones | A real rock-cut cemetery: square stopper stones, varied facades, one rolling stone at most, a hillside with terraces; a new angle for the second use |

## 3. Lighting, depth and physics in one paragraph each

**Lighting.** Golgotha is one flat mid-grey; the characters carry no key side, no rim and no bounce from the set, so they read
as stickers. "Darkness at noon" is a grey filter, not a light event. The fix is a backlit storm: the sun failing behind
thin cloud, so the crosses go dark against a bright break, with a hard rim on the shoulders and the face the brightest
value in close-ups. Paradise needs a key direction (warm sun from one side, light through leaves). See painted-light §4–§8.

**Depth.** Most shots have 2 planes (character + backdrop). Top channels use 3–4: a foreground occluder (blurred, cut by the
frame), the subject, a midground with life, and the haze-coloured far world. Every move needs something near the lens to
create parallax.

**Physics and movement.** The crucified figures should heave slowly to breathe (push up, then sag). The risen Christ should
step out, not appear. The storm should move the olive trees and the cloth. The man walking into paradise needs weight shifts
and a path that curves (an arc, not a straight line). Contact shadows must sit where the feet are, never on furniture in
front of them.

## 4. What was added so this stops happening
- `.claude/skills/shot-design/` — coverage planning, staging in depth, the angle and lens table for our 3D camera (`fr()`,
  `camAt`), the camera-move library with reasons and code, composition with the caption band, the hook frame, and the
  copy-paste PROFESSIONAL PROMPTS (`references/PRO_PROMPTS.md`).
- `.claude/skills/object-truth/` — "know it before you draw it": the OBJECT CARD protocol (silhouette, parts, structure,
  sizes, materials and wear, how it is used and worn, physics, period traps), the fidelity ladder, and a card library for
  the objects this channel keeps drawing (`references/OBJECT_CARDS.md`).
- `tools/qa_shots.py` — shot lengths, dead-camera stretches, repeated framings, hook numbers, captions over faces.
- frame-critic §5 now lists these v3.1 weak spots.

## Built after this review (2026-12-10, same day)
The four code gaps named at the end of the analysis are now built (all opt-in, old videos pixel-identical):
true 3/4 heads (`turnMode="threeQuarter"`), the hanging crucifixion body (`hang`, `hangStyle`, `hangHeave`, Look `perizoma`),
darkness at noon (`src/engine/DarkNoon.tsx`: `darkNoonPreset`, `backlitKeyDir`, `darkNoonCharLight`, `DarkeningSky breakAt`),
no floating shadows (`feetHidden` on CharacterRig) — plus `ReedPenHeld`, `HerodianLamp`/`LampGlow` (src/props/Period1st.tsx) and
`<OtsShoulder>` (src/engine/OtsShoulder.tsx). QA sheet: composition `RigUpgradeTest`.
