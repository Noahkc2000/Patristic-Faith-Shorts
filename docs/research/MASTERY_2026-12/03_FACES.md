# Mastery 3 of 7 — Faces: every facial feature, and how to animate it smoothly (2026-12-17)

Owner's ask: "get a complete deep dive and dense research on how every facial feature works and how to code that
smoothly into my animations."

This file says what we learned (with sources), what was wrong with our faces, what was built, and how it was checked.
Everything new is OPT-IN: old videos render exactly as before (checked on 14 frames, section 7).

Rules for every video (short): `.claude/skills/face-acting/references/FACE_ANATOMY_FACS.md` and `EYES_AND_SPEECH.md`.
Code: `src/engine/face/AUFace.ts` (new), new optional `FaceX` fields in `src/characters/Person.tsx`, `au` option in
`src/engine/face/FaceLife.ts`, `applyMouth(..., {teeth: true})` in `Coarticulation.ts`. QA comps `FaceMasterySheet`,
`FaceMasteryTest` (src/engine/face/FaceMasteryTest.tsx). Self-test `npx tsx src/engine/face/qa_face.ts` (now 43 checks).

---

## 1. Sources (what each one gave us)

Anatomy and FACS
- Ekman, Friesen & Hager (2002) *Facial Action Coding System* manual; summary tables: Wikipedia "Facial Action Coding
  System" (https://en.wikipedia.org/wiki/Facial_Action_Coding_System) and iMotions' FACS guide
  (https://imotions.com/blog/learning/research-fundamentals/facial-action-coding-system/). Gave: every AU ↔ muscle, the
  A–E intensity scale, and the EMFACS emotion prototypes (happiness 6+12; sadness 1+4+15; surprise 1+2+5B+26; fear
  1+2+4+5+7+20+26; anger 4+5+7+23; disgust 9+15+17 / 10; contempt R12A+R14A — the only one-sided one).
- FACS manual excerpts on skin appearance: AU6 pulls cheek/temple skin toward the eye, lifts the cheek, narrows the eye
  from below, makes crow's feet; AU6 added to AU12 deepens the nasolabial furrow; AU4 pulls the inner brows down and
  together with vertical lines/bulge between them; strong AU1 needs central forehead wrinkling; AU17 pushes the chin
  boss and lower lip up (pebbled chin); strong AU10 parts the lips.
- Lewis, Anjum, Rhee, Pighin, Deng et al. (2014) "Practice and Theory of Blendshape Facial Models", Eurographics STAR,
  doi:10.2312/egst.20141042 — film face rigs are FACS-built sliders; when two shapes fight, studios add "corrective /
  combination" shapes that switch on only when both are on (Gollum had 675 targets). Our version: the grief brow kink
  and forehead lines are "combination" marks (they appear only when AU1 AND AU4, or AU1 AND AU2, are on).

Timing of expressions
- Schmidt, Ambadar, Cohn & Reed (2006) "Movement differences between deliberate and spontaneous facial expressions:
  zygomaticus major action in smiling", J Nonverbal Behav 30:37–52 (PMC2668537) — smile onset ≈ 0.56 s (posed) /
  0.59 s (felt), offset ≈ 0.64 / 0.56 s; posed smiles move faster and bigger; no left/right difference found.
- Schmidt, Bhattacharya & Denlinger (2009) "Comparison of deliberate and spontaneous facial movement in smiles and
  eyebrow raises", J Nonverbal Behav 33:35–45 (PMC2843933) — eyebrow raise onset 0.49 s posed vs 0.74 s spontaneous;
  smile onset 0.54 / 0.60 s.
- Krumhuber & Kappas (2005) "Moving smiles: the role of dynamic components for the perception of the genuineness of
  smiles", J Nonverbal Behav 29:3–24 (doi 10.1007/s10919-004-0887-x) — longer onsets and offsets look more genuine; a
  long frozen apex looks less genuine.
- Yan, Wu, Liang, Chen & Fu (2013) "How fast are the leaked facial expressions: the duration of micro-expressions",
  J Nonverbal Behav 37(4):217–230 — a micro-expression is < 0.5 s total or < 0.26 s onset.
- Eyebrow flash: about 1/5 s total, onset ≈ 0.1 s (Grammer et al. 1988; Wikipedia "Eyebrow flash").

Eyes and lids
- Bahill, Clark & Stark (1975) main sequence; used in `GazeEngine.ts` as duration = 2.2·deg + 21 ms (2026-12-18 work).
- Becker & Fuchs (1988) "Lid–eye coordination during vertical gaze changes", J Neurophysiol 60:1227–1252 — the upper
  lid makes "lid saccades" WITH the eye: look down → the lid comes down; look up → it lifts.
- Martinez-Conde, Otero-Millan & Macknik (2013) "The impact of microsaccades on vision", Nat Rev Neurosci 14:83–96
  (https://www.nature.com/articles/nrn3405) — microsaccades 1–2 per second, under ~0.3°, same main sequence.
- Trutoiu, Carter, Matthews & Hodgins (2011) "Modeling and animating eye blinks", ACM TAP 8(3)
  (https://la.disneyresearch.com/publication/modeling-and-animating-eye-blinks/) — real blinks are asymmetric in time
  (fast close, slow open) and the lids CLOSE FULLY; these looked more natural than textbook ease curves. Viewers did not
  notice the lower lid. Closing is 40–47 % faster than opening (https://pubmed.ncbi.nlm.nih.gov/18565090/).
- Bentivoglio et al. (1997) blink rates (rest ~17/min, talking ~26/min, reading ~4.5/min) — already in `BlinkModel.ts`.
- Doherty-Sneddon & Phelps (2005) "Gaze aversion: a response to cognitive or social difficulty?", Memory & Cognition
  33:727–733 (https://pubmed.ncbi.nlm.nih.gov/16248336/) — people look away mainly to think (cognitive load), also
  Glenberg, Schroeder & Robertson (1998) — already the `think` mode of `GazeEngine.ts`.

Speech and the face
- Flecha-García (2010) "Eyebrow raises in dialogue and their relation to discourse structure, utterance function and
  pitch accents in English", Speech Communication 52:542–554 (https://era.ed.ac.uk/items/c1dfbb39-7eef-4b4d-aec0-8102dcc50453)
  — brow raises START about 60 ms before a pitch accent, but MOST accents carry no brow raise.
- Krahmer & Swerts (2007) "The effects of visual beats on prosodic prominence", J Memory & Language 57:396–414 — a
  brow raise or head nod on a word makes it sound stressed; viewers dislike it on the wrong word.
- Munhall, Jones, Callan, Kuratate & Vatikiotis-Bateson (2004) "Visual prosody and speech intelligibility", Psych Sci
  15:133–137 — head motion follows pitch/loudness and helps people understand speech.
- Hadar, Steiner, Grant & Rose (1983) "Head movement correlates of juncture and stress at sentence level", Language and
  Speech 26:117–129 — fast head movements mark stressed syllables; stillness marks phrase boundaries.
- Benguerel & Cowan (1974) "Coarticulation of upper lip protrusion in French", Phonetica 30:41–55 — lip rounding starts
  up to several consonants ahead of the rounded vowel (already used as `REACH.round = 110 ms` in `Coarticulation.ts`).
- Edwards, Landreth, Fiume & Singh (2016) JALI (SIGGRAPH) — speech = JAw + LIp, two separate controls. (02_FACE.md.)

Asymmetry
- Ekman, Hager & Friesen (1981) "The symmetry of emotional and deliberate facial actions", Psychophysiology 18:101–106
  (https://pubmed.ncbi.nlm.nih.gov/7220762/) — deliberate actions are MORE asymmetric than felt ones; felt ones are
  near-symmetric. Schmidt 2006 found no difference for smiles. Decision: a small seeded difference (≈ 6 % amplitude,
  0–2 frames start time), never mirror twins, never big.

What looks fake (uncanny)
- Tinwell, Grimshaw, Nabi & Williams (2011) "Facial expression of emotion and perception of the Uncanny Valley in
  virtual characters", Computers in Human Behavior 27:741–749 — faces look most uncanny when the eyelids, brows and
  forehead do not move (worst for fear and surprise, and during speech).

Studio practice
- Osipa, J. (2010) *Stop Staring: Facial Modeling and Animation Done Right*, 3rd ed. — "the upper lids usually stay
  relative to the pupil and iris"; most emotion is in the upper face; work order sync → head → eyes → lids → brows →
  finesse; "the brow squeeze is in every expression".
- Keith Lango, eye/blink notes (summary: https://animationcd2.blogspot.com/2012/06/eyes-keith-lango.html) — in a blink
  mostly the UPPER lid moves and the lids meet BELOW the middle of the eye; the upper lid shape follows the brow angle;
  the lower lid moves with the cheek.
- Sony Imageworks on Spider-Verse (fxguide, https://www.fxguide.com/?p=246246) — 2D ink lines for "acting" (creases)
  were kept separate from form lines and drawn only when the expression needs them. Same choice here: skin lines appear
  only while their muscle works, in a soft skin-shade colour, never as hard ink.
- Fortiche / Arcane (Autodesk crowd interview; RedShark): hundreds of blendshapes per face, blinks/eye darts/expressions
  checked by hand, painted texture look — confirms "FACS rig + hand-checked timing", not procedural chaos.

Smoothing maths
- t3ssel8r (2022) "Giving personality to procedural animations using math" (video;
  https://www.patreon.com/posts/procedural-video-82487305; open port https://gist.github.com/Andicraft/ab605dda924a0321e755abf8f573ebd7)
  — a second-order system y'' = ω²(x − y) − 2ζω·y' follows a target with a chosen speed (ω), bounce (ζ) and
  anticipation. We use it with ζ = 1 (no bounce) on most of the face and ζ ≈ 0.78–0.8 (2–3 % overshoot) only on brows
  and jaw, and pick ω so the 90 % time equals the measured onset/offset times above.

Not verified (treated as convention only): "the brows drop a little in every blink"; reading fixation length
(~200–250 ms, Rayner 2009) was not used.

---

## 2. How a face works — the table we built from

| AU | What moves | Muscle | Skin sign we draw | Rig field |
|---|---|---|---|---|
| 1 | inner brow up | frontalis (medial) | centre forehead lines, bowed up (`foreheadC`); with AU4 the grief kink (`oblique`) | `bl/br[0]` |
| 2 | outer brow up | frontalis (lateral) | with AU1: full-width horizontal lines (`foreheadH`) | `bl/br[1]` |
| 4 | brows down + together | corrugator, depressor supercilii, procerus | vertical lines between brows (`glabella`), nose-root line when strong | `bl/br[0]`, `knit` |
| 5 | upper lid up (wide eyes) | levator palpebrae | more iris shows, eye looks bigger | `pupil`, `lid[0]` |
| 6 | cheek up | orbicularis oculi (orbital) | lower lid pushed up, crow's feet, cheek fold | `cheekL/R` |
| 7 | lid tightener | orbicularis oculi (palpebral) | flat, tense lower lid | `squintL/R` |
| 9 | nose wrinkle | levator labii sup. alaeque nasi | creases across the nose bridge (`noseWrinkle`) | `noseWrinkle`, `nasolabial` |
| 10 | upper lip up | levator labii superioris | deeper nasolabial fold, top lip lifts (`upperLip`) | `upperLip` |
| 12 | lip corners up/back | zygomaticus major | dimple tucks, nasolabial deepens | `m[1]`, `cornerL/R` |
| 14 | corners tucked in | buccinator | one-side dimple = contempt | `cornerL/R` |
| 15 | corners down | depressor anguli oris | down-turned mouth | `m[1]`, `cornerL/R` |
| 17 | chin up | mentalis | pebbled chin, ∩ mouth | `chin` |
| 18 | pucker | incisivii | rounded lips (an "oo" / "O") | `funnel` |
| 20 | lips pulled wide | risorius / platysma | wide flat mouth, teeth (fear) | `stretch` |
| 23 / 24 | lips tightened / pressed | orbicularis oris | thin lips, held-back feeling | `press` |
| 25 / 26 / 27 | lips part / jaw drops / jaw wide | depressor labii, jaw muscles | mouth opens — lower lip rides the jaw | `m[2]` |
| 43 | lids droop / close | levator relaxes | heavy lids (tired, sad, prayer) | `lid[0]` |

Couplings (things that move together in real faces and now do in the rig):
1. AU6 lifts the lower lid and narrows the eye from below (felt smile). 2. The upper lid follows the eye up and down
(`gazeLid`). 3. When the jaw drops, the lower lip goes with it and the upper lip mostly stays (smooth mouth). 4. Relaxed
lips part into an oval, not a grin (smooth mouth `relaxed`). 5. AU1+AU4 together make the grief brow and the omega
lines; AU1+AU2 make the full forehead lines (combination marks). 6. AU6+AU12 deepen the nasolabial fold. 7. A smile
narrows the eye (lower lid up), the AU6 cheek arriving ~4 frames after the lip corners.

## 3. Timing numbers used

| Region | Onset to 90 % | Offset to 90 % | Damping | Starts after cue | Why |
|---|---|---|---|---|---|
| Brows (AU1, 2, 4) | 0.50 s | 0.70 s | ζ 0.78 (tiny overshoot) | 0 f | brows lead; spontaneous brow raise 0.49–0.74 s |
| Upper lid (AU5, 7, 43) | 0.30 s | 0.45 s | 1 | +1 f | lids react fast |
| Mouth (AU12, 14, 15, 17, 18, 20, 23, 24) | 0.55 s | 0.70 s | 1 | +2 f | smile onset 0.54–0.6 s, offset slower |
| Jaw (AU25, 26, 27) | 0.30 s | 0.45 s | ζ 0.8 | +2 f | the jaw is quick |
| Nose (AU9, 10) | 0.40 s | 0.60 s | 1 | +2 f | |
| Cheeks (AU6) | 0.62 s | 0.80 s | 1 | +4 f | the Duchenne cheek follows the lip corners |
| Posed face (`posed: true`) | ×0.6 | ×0.6 | | symmetric | deliberate faces are faster |
| Micro-expression (`micro`) | ×0.25 (≈ 0.1 s) | | | | < 0.26 s onset |
| Eyebrow flash on a stressed word | 0.10 s up, 0.08 s hold, 0.30 s down | | | peak ≈ 60 ms before the word, ≥ 1.7 s apart | Flecha-García 2010 |
| Head nod on the same word | 0.36 s down-and-back | | | | Hadar 1983, Munhall 2004 |
| Blink (existing BlinkModel) | close fast, open ~2× slower; lids close fully | | | | Trutoiu 2011 |

Measured on the built track (qa_face): smile 90 % in 0.67 s, AU6 0.80 s, offset 0.83 s; worst face change 0.52 rig
units per frame (old EmotionSpace allowed 6.9); brow flash peak −33 ms (frame-rounded −60 ms).

## 4. Audit of today's faces (stills in out/mastery/faces/base/)

Looked at FaceActingSheet pages 1 and 4, FaceUpgradeTest frames 75/140/200, FaceActingDemo, EyeTurnTest at full size.
1. No skin signs at all: no forehead lines on raised brows, no lines between lowered brows (only the 'anguish' preset
   had a crease), no nose wrinkle. Many hope/worship/compassion faces look almost the same.
2. Brows are one smooth arc that only moves up/down — no grief kink; grief and worry read as "slightly surprised".
3. The mouth is drawn as SEPARATE shapes (closed line / parted lips / round O / open smile / grief dome) chosen by
   thresholds. While talking the picture jumps between them; anything open > 3 became a round "o" (the "whistling" O
   at viseme C in FaceUpgradeTest), anything below 3 a closed bar — so the mouth often looks shut while talking.
4. The upper lid sits inside the eye and moves WITH the pupil, so looking down never lowers the lid (no lid–eye coupling).
5. Blinks squash the whole eye, catchlights included — at the bottom of a blink a white highlight slit stays visible.
6. Brows hold perfectly still while a character talks unless a preset changes (the generic `browTalk` sine is only for
   `talking`), the #1 uncanny tell in Tinwell 2011.
7. Surprise mouths with the storybook built-in smile read as grins once open.
8. Good already: FaceLife gaze (main sequence, aversion, VOR), BlinkModel rates, coarticulated visemes, holy guard.

## 5. What was built (all opt-in)

1. `src/engine/face/AUFace.ts` — the action-unit layer. 28 channels (sided AU1/2/4/6/7/12/14/15 + centre AUs),
   37 recipes (EMFACS + Bible emotions) and an alias table for every PERF / Bible / rig emotion name, per-region
   second-order smoothing precomputed per frame (pure lookups), seeded spontaneous asymmetry, posed and micro options,
   `stressEvents` + eyebrow flash + head nod from word timings, `auToFace` (muscles → FaceParams + FaceX),
   `guardHolyAU` (reverence) and `masteryRender(f)` to switch the new drawing on for any old face.
2. `Person.tsx` new optional FaceX fields (read only when present): `smooth` (one continuous mouth shape: upper and
   lower lip edges are separate cubic curves; closed they coincide = the old line; the lower lip rides the jaw; relaxed
   lips open into an oval; funnel rounds it; teeth and tongue fade in), `teeth`, `gazeLid`, `lidWipe` (the lid sweeps
   down to a lash line below the middle, the eye squashes only 30 %), `oblique` (grief brow kink), `foreheadH`,
   `foreheadC` (drawn UNDER the hair), `glabella`, `noseWrinkle`, `upperLip`. The clean-beard lower lip fades and rides
   the jaw instead of vanishing at open = 3.
3. `FaceLife.ts`: `au: {cues, emphasis, …}` — the AU face becomes the base, the coarticulated mouth rides on it with
   teeth, the nod adds to pitch, and the rig draws the lid coupling (FaceLife's own `lidAdd` is skipped so it is not
   counted twice).
4. `Coarticulation.applyMouth(face, m, w, {teeth: true})` writes the viseme's teeth amount.
5. QA: `FaceMasterySheet` (12 emotions, old vs new, 2 characters each) and `FaceMasteryTest` (10 s talking + listening,
   old vs new side by side, HUD with mouth and brow curves and the stressed words); 11 new checks in `qa_face.ts`.

## 6. Use in a scene

```tsx
const life = makeFaceLife({facing: 1, gaze: {...}, blink: {...}, breath: {...},
  mouth: {cues, speaking, mode: 'continuous'},
  au: {seed: 'peter', until: 30, cues: [[-1, 'serene'], [T.dead, 'grief', 0.8], [T.rose + 0.3, 'joy']],
       emphasis: {words, stress: ['forgiven', 'never']}}});
const f = life.at(t);
<CharacterRig … aim={f.aim} turn={f.turn} pitch={f.pitch} tilt={f.tilt} headAdd={f.headAdd} life={f.life}
  facePost={f.facePost} {...life.rigFlags} />          // no `viseme` prop with the smooth mouth
```
Holy figures: pass `holy` to makeFaceLife (the AU guard caps the grief brow at 0.35, forehead lines at 0.25/0.4, no nose
wrinkle or upper-lip raise, no smirk, matching brows). Only the face — old FacePerformance scenes can switch the
drawing alone with `facePost={(f) => masteryRender(f)}`.

## 7. Verification

- Pixel-identical with the options off (mean abs diff 0, max 0) on 14 frames: GoliathVideo 400 + 900, FaceActingSheet
  0 + 3, EngineTest 0, FaceUpgradeTest 75/140/200, EyeTurnTest 0, FaceHairTest 0, FaceActingDemo 60/150,
  HandMasteryTest 0, ArmRealismTest 0 (before: out/mastery/faces/base, after: out/mastery/faces/after).
- By eye: FaceMasterySheet pages 1–2 at full size (v1 → v6, six rounds of fixes: brows too weak, surprise read as a
  grin, contempt read as a smile, O too small, tongue too early, forehead lines too faint) and at phone size
  (out/mastery/faces/v6/phone.png); FaceMasteryTest frames 30/45/75/140/200/262; a blink strip (blink_strip.png:
  old squash with a highlight slit vs new lid wipe to a lash line).
- Motion: mouth-region frame-diff over the 300-frame clip — isolated one-frame snaps 22 (old) → 7 (new), jerk lower,
  while the new mouth visibly moves more (it no longer sits shut under open = 3). `tools/qa_motion.py` flags 4 M4 "snaps"
  at 4.4/6.83/7.13/8.63 s: all are the eyes of BOTH panels (shared GazeEngine saccades, 1–2 frames, physically correct).
- `npx tsx src/engine/face/qa_face.ts` ALL PASS; `npx tsc` no errors in touched files; code_check hook clean.

## 8. Decisions

- Muscles first, pictures second: one AU vector feeds every drawn part, so brows, lids, cheeks, mouth and skin lines
  always agree (no preset can show a smiling mouth with grief brows by accident).
- Skin lines stay storybook: soft skin-shade marks, under the hair, only while the muscle works (Spider-Verse rule).
- Asymmetry small and seeded; contempt / doubt are the only big one-sided recipes.
- Overshoot only on brows and jaw. Everything else critically damped.
- Most stressed words get NO brow flash (sparse, ≥ 1.7 s apart); pass `stress: [...]` to choose the words yourself.

## 9. Not done yet

- The patches P1, P2, P3, P5–P9 from 02_FACE.md (CharacterRig blinks from `performance`, per-eye look split, …).
- Tears/sweat/flush are still FaceFx (not AUs); the AU sheet shows faces without them.
- A 3/4-view check of the new lines (they follow the face transform but were only reviewed front-on).
- Teeth/tongue colours are fixed; no per-character tooth shade.

## Round 2 — lead review fixes (2026-12-18)

Rule from the review: **realism must never cost readability.** Every NEW face was checked against the old one at phone size.

- **Joy:** in the new face the cheek (AU6) pushes the lower lid up much more (cap 0.70 instead of 0.62, push 0.62 instead of 0.3, only in the new drawing). The eyes become smiling crescents but stay open. The mouth corners lift more (+1.5 on both corners, stronger curve), and a soft line runs from the nose to the mouth (0.25 × AU12).
- **Surprise / fear / awe:** the brows rise higher and arch more (AU1 −24, AU2 −18, arch −9 × AU2). New field `lidRaise` (AU5): a thin strip of eye-white shows above the dark eye with the lid line above it. The jaw drop now opens a relaxed oval (open 21 × AU26, width only −2 × jaw), not a small whistle "o".
- **Disgust:** stronger nose wrinkle (AU9) plus "bunny lines" down the sides of the nose, the nose lifts 4 units, brows lower (AU4 0.6), the lower lids push up (AU7 0.55, AU6 0.4). AU10 is now one-sided (`10L`/`10R`): the upper lip lifts higher on one side (`upperLipSide`).
- **Grief / held-back tears / sadness:** new companion channel `W` (wet eyes). It is **not** a FACS action unit; it eases in and out like the face. Heavier lids (AU43) too.
- **3/4 turn (page 3 of `FaceMasterySheet`):** joy, surprise, grief, disgust, contempt and an open "ah" mouth at turn ±0.5 with `turnMode="threeQuarter"`. Mouth, lines, the eye-white strip and the nose lines all move with the face. Nothing broke.
- **The sheet is now fair:** the NEW column uses the same performance as the old one (head tilt, body, tears) and only swaps the FACE for the AU face. That is how a scene uses it.
- **Timing:** the jaw now waits 3 frames (was 2), so even a big, fast jaw drop starts after the brows. The QA check measures "start" as 5 % of each channel's own target. `qa_face.ts`: 43 PASS, 0 FAIL.
- **Pixel check:** today's renderer draws edges a little differently from yesterday's. That is true for the old code too: HEAD code rendered today differs from yesterday's stills by the same amount. So the old stills were rendered again today with the HEAD versions of Person.tsx, FaceLife.ts and Coarticulation.ts (`out/mastery/faces/base2`), then compared with the current code (`after3`). Result: 14 of 14 frames have mean difference 0 and max difference 0.
- Sheets: `out/mastery/faces/v10` (= v11), phone view `v11/phone.png`.
