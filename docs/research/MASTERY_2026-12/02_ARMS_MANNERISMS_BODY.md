# Mastery 2 of 7 — Arms, mannerisms and whole-body movement (2026-12-17)

Owner's ask: "Hand and arms positions also seem to not be correct or realistic at all or super awkward still … from the
viewer's perspective … I need these people to move how people move … and make sure of it afterwards."

This file says what we learned, what we measured, what was wrong, what was built, and how it was checked. Everything new
is OPT-IN: old videos render exactly as before (checked on 19 frames, section 6).

Skill for daily use: `.claude/skills/body-language/` (SKILL.md + MANNERISM_LIBRARY.md, GESTURE_TIMING.md,
ARMS_FROM_THE_VIEWER.md).

---

## 1. Sources (what each one gave us)

Gesture science
- Kendon, A. (1980) "Gesticulation and speech: two aspects of the process of utterance" — a gesture has phases:
  preparation → stroke → retraction, with holds; gestures group into "gesture units"; between close strokes the hands only
  go PART of the way home. Summary: Haviland, "Gesture" (https://pages.ucsd.edu/~jhaviland/Publications/HavilandGesture.pdf).
- McNeill, D. (1992) *Hand and Mind* — gesture kinds (iconic, metaphoric, deictic = pointing, beat) and GESTURE SPACE
  (centre-centre in front of the chest for most gestures; the periphery for big or confident ones).
  https://mcneilllab.uchicago.edu/pdfs/GESTURE-LANGUAGE.pdf
- Leonard & Cummins (2011) "The temporal relation between beat gestures and speech", Language and Cognitive Processes —
  the beat's apex lands inside the stressed syllable; the movement starts before it. (Already used in Gesture.ts.)
- Ekman, P. & Friesen, W. (1969) "The repertoire of nonverbal behavior", Semiotica 1(1):49–98 — five kinds of body
  movement: emblems, illustrators, affect displays, regulators and ADAPTORS (self-touch: face, beard, hair, hands,
  clothes). Adaptors rise with stress and boredom. https://www.paulekman.com/?p=50353
- Kwok, Gralton & McLaws (2015) "Face touching: a frequent habit that has implications for hand hygiene", American Journal
  of Infection Control 43(2):112–114 — people touched their faces about 23 times an hour.
- Quintilian, *Institutio Oratoria* 11.3 (Butler translation, Perseus:
  https://cts.perseids.org/read/latinLit/phi1002/phi001/perseus-eng2/11.3.110-11.3.120) — the period's own manual of
  gesture: hands work between the eyes and the chest; never above the eyes or below the breast; the hand moves to the left
  only within the shoulder line; the left hand does not gesture alone; gesture begins and ends with the thought; short
  gestures for gentle or sad words, longer ones for weighty words; FAULTS: an arm stretched so the side shows, elbows
  flapping, the arm thrown up to the roof, restless fingers. Hands raised in adoration, lowered in supplication.

Arm biomechanics
- Scapulohumeral rhythm (Inman 1944, 2:1; later studies 1.7–2.7:1): when the arm rises, the shoulder blade and collarbone
  move too, mostly after the first ~30°. https://www.physio-pedia.com/Scapulohumeral_Rhythm ;
  McClure et al. 2001 (https://pages.uoregon.edu/biomech/obl/articles/2001_mcclure_jses2001.pdf); PMC2841046; PMC3377910.
- Flash, T. & Hogan, N. (1985) "The coordination of arm movements" — reaching hands follow nearly straight paths with a
  bell-shaped speed curve (minimum jerk).

Motion capture (free)
- CMU Graphics Lab Motion Capture Database, http://mocap.cs.cmu.edu — free for any use including commercial; we only
  measure it (LICENSES.md). Raw files in git-ignored `assets/mocap/cmu/`.

---

## 2. How we measured (tools/mocap_curves.py)

`tools/mocap_curves.py` reads CMU ASF/AMC skeletons (forward kinematics), BVH and C3D marker files, turns them into the
body's own frame (x right, y up, z forward, feet at 0) and rescales so the upper arm = 98 rig units (our rig: 1 m ≈ 326
units). Commands:

    python tools/mocap_curves.py report --out out/mastery/mocap_report.json   # every number below
    python tools/mocap_curves.py curves 19_08                                  # 2D rig-unit curves for one clip
    python tools/mocap_curves.py reach 15_06 --side r                          # reach segments + bell shape
    npx tsx tools/rig_motion_curves.ts > out/mastery/rig_curves.json
    python tools/mocap_curves.py compare out/mastery/rig_curves.json --out out/mastery/rig_vs_mocap.png

The CMU clavicle joints are recorded as ~0, so SHOULDER RISE was measured from the C3D shoulder (acromion) markers against
the breastbone marker instead.

---

## 3. The numbers

Talking hands (illustrators)
| clip | who | hands busy | one move takes | speed peak at | where the hands are | L/R alike |
|---|---|---|---|---|---|---|
| 18_08 | calm explainer | 42 % | 0.34–0.39 s | 0.44 | mostly hanging (≈ 195 below the shoulder ≈ our rest) | 0.83 |
| 19_08 | animated explainer | 80–86 % | ≈ 0.7 s | 0.37–0.46 | chest/stomach height (35–55 below the shoulder), ≈ 100 FORWARD (toward camera), 24–38 outside the shoulder; elbow bend median 87° | 0.19 |
| 18_10 | quarrel | 70 % | 0.47 s | 0.5 | up to 23–47 ABOVE the shoulder; out to 175–185 | 0.67 |
| 80_48 | arguing | — | 0.25–0.33 s | — | — | 0.53 |
Lessons: a calm speaker's hands rest most of the time; an animated one keeps them at chest height, forward, elbows bent
~90°; the two hands are rarely mirror twins (0.19–0.83).

Reaching (15_06, 13_10, 143_19): one reach 0.6–0.9 s (clean ones 0.59–0.72 s); overhead / on tiptoe ≈ 1.2 s; speed peak at
0.47–0.58 of the move; shape error against minimum jerk 0.26–0.28 RMS (it IS bell-shaped).

Sit / stand (143_18, a normal chair): stand-up hip rise 0.35–0.37 s, trunk forward 10–15° peaking ≈ 0.25 s BEFORE the hips
finish; sitting down 0.46–0.53 s (slower: the legs brake); hips travel 0.31–0.35 m. High stool (13_01): ≈ 5° lean, ≈ 1 s.
Our MotionLibrary `sitDown` 1.0 s / `standFromSit` 1.4 s include the settle and a story pace; elders are slower.

Turning to look (77_01): the chest turns ≈ 52 % of the head's turn and peaks ≈ 0.17 s after it; the hips turn ≈ 42 %;
a big head turn ≈ 0.78 s. Walking 180° turns (36_02, ≈ 1.3 s): peaks head → chest +0.075 s → hips +0.15 s.

Standing still (140_06, 140_07, 141_20, 82_08, 40_10): the hands make 12–34 small movements a minute; the pelvis sways
±34–37 rig units at 0.1–0.3 Hz (slow, not a sine wobble).

Walking (36_02): elbow bend 24–37°, hand fore-aft travel ≈ 60 rig units.

Shoulder rise (acromion over breastbone, in upper-arm lengths; C3D 13_10, 13_26, 15_06, 18_08, 141_16, 141_21):
| arm raised | 25–70° | 70–95° | forward reach (lean) | shrug |
|---|---|---|---|---|
| rise | 0.04–0.07 | 0.07–0.09 | 0.12–0.14 | ≈ 0.2 |
→ on our rig: ≈ 7–9 units at 90°, ≈ 12–14 on a forward reach, ≈ 20 in a shrug (the old `shrug` = 16, consistent).
(Above 120° the markers slide on the skin; we kept the literature's "keeps rising" instead.)

Rig against mocap (out/mastery/rig_vs_mocap.png; speed over the movement, normalised):
| curve | peak at | RMS vs mocap |
|---|---|---|
| CMU reaches (14, mean) | 0.49 | — |
| new `reachAt` (BodyTiming) | 0.49 | 0.115 |
| CMU gesture strokes rest → apex (19_08) | 0.56 | — |
| old `gestureAt` (default) | 0.32 (TWO humps, a near-stop between preparation and stroke) | 0.759 |
| `gestureAt` with `fluid: true` (new) | 0.67 (one hump) | 0.197 |

---

## 4. Audit — what looked wrong (full-size stills, out/mastery/arms/base/)

1. Shoulders never move. When an arm rises the upper arm leaves a fixed point; real shoulders lift (measured above).
2. Twins: the rest pose, raiseArms, orans and the end of weep are exact mirror images; real hands never are.
3. Rest hands hang IN FRONT of the thighs (x ±92, inside the robe line) — measured hands hang at the SIDE (shoulder + 24).
4. `weep` 50 %: the forearms cross in an X on the way to the face; `embrace` 75–100 %: the near arm makes an X over the chest.
5. `point`: almost no body behind it; (the arm bend itself is fine, ≈ 45°).
6. `bless` (library target [−165, −470]): the upper arm goes LEVEL with the shoulder ("goal post") — a 2D arm cannot put the
   hand beside the head with the elbow down unless the elbow is given (foreshortened).
7. Legacy named poses `scroll`, `book`, `writing`, `praying`, `hold`, `talking` stack the forearms over the beard; avoid them
   (owner rules already say so) — not changed, old videos use them.
8. A skin "ball" shows in the armpit when an arm is raised (the round shoulder cap stays below the arm).
9. Crowds move only their heads: the idle events (glance, adjust, touchFace) never move an arm.
10. Gesture preparation and stroke are two separate eased moves with a near-stop between (the plot) — reads as robotic.
11. True hands (workstream 1) at FULL-BODY framing read a little small next to the storybook heads.

---

## 5. What was built (all opt-in)

Rig — `src/characters/Person.tsx`
- `CharacterStyleContext` `arms: 'real'` (or `armsReal` on one person):
  - the shoulder joint AND the robe's shoulder line rise with the upper arm (8.5 units at 90°, up to ≈ 17 overhead), come
    in a little when the hand crosses the body;
  - the elbow never locks straight (reach capped at 186 of 190);
  - resting hands at the SIDES of the thighs, one hand a little higher / more forward (seeded), each drifting on its own
    rhythm (`realRestHands(t, seed)`, `realRestDelta`);
  - the round shoulder cap slides up the arm as it rises (no armpit ball).
- `armsBehind={{l, r}}`: an arm goes behind the back — the upper arm stays in front at the side, the forearm and hand are
  drawn behind the body, the elbow sits just outside the torso.

Mannerisms — `src/engine/motion/Mannerisms.ts`
- 15 named self-adaptors with targets, hand shapes, durations and tags: touchChin, beardStroke, handsBehindBack,
  thumbsInBelt, handOnChest, rubHands, wringHands, claspFront, holdWrist, adjustMantle, handOnHip, scratchHead, smoothRobe,
  lookDownUp, shiftWeight. Holy-safe: handOnChest, claspFront, holdWrist, lookDownUp, shiftWeight.
- `mannerismPlan({seed, to, persona, situation, holy, beard, busy, avoid})` → a deterministic Poisson schedule
  (listening ≈ 4/min, waiting 5, speaking 1.5), golden-ratio start offsets, `avoid` so neighbours never do the same thing
  together; `groupMannerisms`, `auditMannerisms`; `mannerismAt(t, plan)` → hands / shapes / armsBehind / head / lean / dx,
  minimum-jerk in and out, the second hand 3 frames late, hands `undefined` when idle (no pop).
- NOT included: arms folded across the chest. The rig forearm (92) is far shorter than the cartoon torso is wide (≈ 200),
  so it always ends as two short forearms meeting in the middle ("puppy paws"). Use handsBehindBack / holdWrist / handOnHip.
- `<BodyActor mannerisms={plan}>` runs them only while the action plan leaves the hands at rest.

Gestures — `src/engine/motion/Gesture.ts` (new options, defaults unchanged)
- `fluid` (one continuous preparation → stroke, matches mocap), `space: 'closed'|'neutral'|'open'` (gesture space by
  feeling/status; apex never above the eyes except `raise`), `partial` (half-way retraction between near strokes),
  `asym` + `dominant` (the second hand of a two-handed gesture smaller, lower, 2 frames late), `roll` (forearm roll for
  true hands: palm-up 150°, beat 60°, point 40°).

Whole body — `src/engine/motion/BodyTiming.ts`
- `lookTurn` (eyes → head → chest 52 % at +0.12 s → hips 42 % at +0.15 s), `reachAt` / `reachDuration` (minimum jerk,
  0.5–0.9 s, nearly straight path), `SIT_STAND` measured constants. Use with Balance.reachLean / weightShift.

MotionLibrary (`Ctx.realArms`, set by BodyActor from `arms: 'real'`)
- gesture paths bow 6 % instead of 16 %; two-handed poses not twins (the right hand 8 in, 12 lower); `weep` hands come to
  the face from their own sides (no X).

QA
- `ArmRealismTest` (pages 0–2: old vs real, animated 3-s loop, frame 45 = hold) and `MannerismTest` (pages 0–2 library,
  page 3: five listeners for 12 s with the live mannerism names and the sync check). Registered in src/Root.tsx.
- `tools/rig_motion_curves.ts` + `mocap_curves.py compare` = the rig-vs-mocap plot.

---

## 6. Verification

- Looked at full size: ArmRealismTest pages 0–2 (several rounds; fixes for the armpit ball, the invisible arms behind the
  back, the blessing goal post), MannerismTest pages 0–2 (every mannerism) and the 12-s crowd (1-fps sheet).
- `npx tsx tools/qa_arm_targets.ts` on every mannerism target: the raw IK flags ELBOW-IN-TORSO on the chin / chest / beard /
  hip targets — `elbowsAtSides` (BodyActor's default; required with mannerisms) puts those elbows at the sides, as the
  stills show. scratchHead is a deliberate raised-elbow pose.
- `python tools/qa_motion.py`: arm loop PASS; crowd: no pops or snaps at mannerism starts/ends; it reports "all-stop" moments
  because the QA page uses the bare Person (no CharacterRig breathing, no camera) — a test-page artifact.
- `.claude/hooks/code_check.py` on every touched file: PASS. `npx tsc --noEmit -p .`: no errors in touched files.
- PIXEL-IDENTICAL with everything off: GoliathVideo 400 + 900, EngineTest 0, ArmSideTest 0, PoseTest 0 + 30,
  MotionLibrarySheet 0–8, MotionUpgradeTest 60 + 150 + 250, HandMasteryTest page 0 frame 0 — mean abs diff = 0 on all 19
  (before = out/mastery/arms/base, after = out/mastery/arms/after2).

---

## 7. Decisions and recommendations

- New Christian-channel videos: `arms: 'real'` in the style, `elbowsAtSides`, `roundShoulders`, `hands: 'defined'`,
  `handModel: 'true'`; gestures with `fluid: true, asym: true, partial: true` (+ `space` by character); every listener /
  waiting person gets a mannerism plan with their own seed and persona.
- TRUE HAND SIZE at full-body framing: `handSize: 1.15` reads right when the whole figure is ≈ 350–700 px tall (checked on
  HandMasteryTest page 2: at 1.0 the offering hand reads small next to the storybook head); keep 1.0 for close-ups where a
  hand is ≥ 60 px. Default unchanged.
- Blessing hand beside the head (icon): give the elbow: hands l [−132, −422] + `elbows={{l: [−152, −334]}}` — elbow down,
  forearm up (checked in ArmRealismTest page 1).
- Still open: `embrace` near-arm X (needs the far arm drawn behind the partner), `point` whole-body lean, a turned torso
  (the rig has no chest yaw; `lookTurn().chest` is ready for it), the legacy named poses.
