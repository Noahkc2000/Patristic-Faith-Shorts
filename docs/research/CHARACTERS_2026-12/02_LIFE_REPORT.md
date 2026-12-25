# Stage 2: how alive your people are. The report

Checked and corrected by an independent reviewer on 25 December 2026. What was corrected: `02_verify.md`.

25 December 2026. Stage 2 of six. No finished video changed.

## 1. The answer to your question

You asked: how lively are my people, how much better could they be, and would it be a very great improvement?

**They were much stiller than we thought.** I measured every frame of nine finished videos.

| What I measured | Your nine videos | What it should be |
|---|---|---|
| Time when NOTHING on a person moves | 25 % to 72 %. The middle video: 38 % | 10 % to 35 % |
| Longest time a person is a frozen drawing | 1.3 s to 4.0 s | 0.4 s, up to 1.5 s with a slow drift |
| The face stands completely still | 43 % to 79 % of the time | no fixed number; a held face still breathes and blinks |
| Hand gestures in a spoken sentence | 0.00 to 0.43 | 1 to 2. For Christ and the saints 0 to 1 |
| Head moves in 10 seconds | 0.4 to 3.7 | 4 to 8 for a speaker, 1 to 2 for a listener |
| Moves that get ready first (a small wind-up) | 0 % to 4 % | most big moves |
| A listener who answers the speaker | built in no video | the face answers within about half a second |
| How alike the people in one shot move | 24 % to 65 % alike | each person their own tempo |

The right column is partly from studies of real people and partly the craft rules of animators.
Which is which: `docs/research/CHARACTERS_2026-12/02_LIFE_RESEARCH.md`, section 6.

**How much more do they need?** A lot, in five things: people freeze, faces hold one look, nobody listens,
everybody moves the same way, and hands do not talk.

**Would it be a very great improvement?** No. It is a clear improvement over your middle video, in a person who waits
and in a walk. In a talk it is modest. Your best video, Nicholas, was animated by hand and is already about as alive as
the new test shots (nothing moves 25 % of the time there, 21 % to 41 % here). So the new part is mostly this: that level
now comes from one plan a shot, and listeners answer.

- I made the same seven shots twice, the old way and the new way. "The old way" is plain: automatic life off and little
  typed acting. It is weaker than Nicholas.
- A reviewer who did not know which side was new picked the new side in 5 of 6 pairs.
- His words: "small to clear: obvious in pairs 2 and 6, modest elsewhere; a casual viewer would still see the same
  stiff cartoon." Pair 2 is a man who waits. Pair 6 is a walk.
- In the sixth pair, Christ speaking, he preferred the OLD side. The new Christ's eyes read as sleepy to him.
  He was right about the eyes: see section 7.
- I repaired it and asked a second reviewer, who also did not know the sides. He picked the new side in 5 of 5 pairs,
  Christ included. His words on Christ: "calm, kinder, slightly blank ... Nothing irreverent in either."
- His words for the size of the gain: "Clear, not large: the better version has people who shift and react, but they
  are still simple cartoon dolls."
- After the last repairs a third reviewer saw the three repaired shots. He picked the new side in 3 of 3, and for
  Christ again. His size: "Small to clear: obvious in pair 1, modest in 2 and 3; a casual viewer might miss the
  last two."

**What is still stiff after this stage** (his list, and I agree):

1. Faces: nearly one expression, tiny mouths.
2. Bodies: rigid boxes under big heads. The chest does not turn with the head. Robes do not swing.
3. Arms and hands: tube arms, hands parked in one pose.

These three are drawing work on the body. Timing cannot fix them. They are the next large gains.

Nothing here is proven to make viewers stay longer. It is measurement plus craft judgement. I promise no percent.

## 2. What is already alive

- **Nicholas is your liveliest video.** Nothing moves only 25 % of the time. Longest freeze 1.3 s. 14 blinks a minute.
  It is close to the target. The way it was animated is the model.
- **Moment** is close behind (26 %).
- Blink rates are right in seven of nine videos. Eye shifts are right in all.
- Hands that hold things are right. Planned walks do not slide.
- Christ is calm in every video. That stays.

Two surprises:

- **Baptism has no blinks at all.** They were switched off by hand in 39 places, to make room for typed acting.
- **Goliath stands still 72 % of the time**, and its blinks run on an even timer.

## 3. What was weak, most important first

1. People freeze for 2 to 4 seconds in seven of the nine videos (Nicholas and Moment: 1.3 to 1.4 seconds).
2. A face holds one look between two typed moments. In Baptism one face does not change for 4 seconds.
3. Nobody listens. The others do not answer the speaker.
4. Everybody is the same person: one breath tempo, one blink timer, one way to stand.
5. Hands do not talk. Five of nine videos have almost no gestures.
6. Moves start and stop like a machine. In a group, everyone starts on the same frame.
7. Heads hardly move.
8. Bare legs walk as two sticks that cross like scissors.
9. From behind, a person is a peg with twin arms.
10. The body is a stiff box. NOT solved in this stage.

The full list with pictures: `docs/research/CHARACTERS_2026-12/02_LIFE_DIAGNOSIS.md`.

## 4. What I built and switched on

**ON with your one word** (`people="2027"`), for every new video:

- **Own life.** Nobody is a statue. A person the scene forgot breathes at their own tempo, blinks their own way,
  rests the weight on one leg and shifts it now and then. It never moves a hand and never nods.
  Three things to remember: the dead and statues get `alive={false}`; someone who lies, sleeps, sits or is carried gets
  `alive="breath"`; every person gets their own `seed`. A person drawn with `BodyActor` (some kneeling, bowing and sitting
  plans) has no own life.
- **A walking leg with a knee.** Bare legs had no knee. Now: thigh, knee, shin, and the shoe rolls from heel to toe.
  A leg that stands, kneels or sits is unchanged (0 pixels differ).
- **From behind, arms that differ.** One elbow bent, one hand at the side, thumbs toward the body.
- **The street crowd** now wears the new look, each man his own hairline.

**ON shot by shot** (the rule for every new video, checked by the checklist):

- **The life plan.** One for each shot. I tell it who speaks, who listens, and where each person looks. It gives:
  - each person a character card (elder, youth, child, king, servant, soldier, mother, scholar, labourer, plain);
  - a face that changes a little between the typed moments;
  - listeners who answer the speaker a few frames later, one after another;
  - a talking hand on the important word;
  - a nod after the thought lands; a weight shift at a new thought.
- **Christ and the saints** are held to calm by a guard inside the plan: open eyes, a slow head, whole soft blinks,
  no startle, no fidget, no teeth, a gentle smile at most, one slow gesture that is held. The guard covers the plan.
  What a scene types straight on the figure is still the scene's duty.
- **The longer step** (your waiting look 1): the middle one, 172, about 0.43 m. The short step shuffles on the new
  longer legs. The longest over-reaches.
- **Cloth that behaves** (your waiting look 8): only in a shot where the cloth is the subject. See section 6.

**New tools:**

- `python tools/qa_life.py`: measures how alive the people of a draft are. It warns: DEAD, LOW, TOO BUSY.
- Checklist step **E2L** asks for it on every new video. "Done" there means the check was run, not that the people are alive.
- `python tools/life_strip.py`: makes a picture strip and a "what moved" map from a clip.

## 5. What you will see differently in the next video

- A person who waits is alive: he breathes, blinks, looks at the door, folds his hands.
- When one person speaks, the others look at him and answer a moment later. Not all at once.
- The old man is slower than the young man. The child is quickest. They are different people.
- Christ turns His head slowly to the person He speaks to. His eyes are open and calm. One hand opens and stays.
- A man in a short tunic walks on legs with knees.
- Nobody should stand as a frozen drawing for 3 seconds. In the test shots the longest freeze was 0.7 to 1.7 seconds.

The same shots, old way against new way (frames out of 210; 30 frames are 1 second):

| Shot | Nothing moves: old, own life, life plan | Longest freeze: old, own life, life plan |
|---|---|---|
| A young man speaks to an old man | 59 %, -, 21 % | 65, -, 30 frames |
| A servant waits | 74 %, 48 %, 22 % | 97, 36, 20 frames |
| A group turns to look | 63 %, 58 %, 31 % | 85, 72, 33 frames |
| Christ speaks | 79 %, -, 41 % | 210, -, 52 frames |
| A man from behind | 88 %, 87 %, 41 % | 97, 97, 49 frames |

"Own life" is what the one word gives without any plan. "Life plan" is the full work on a shot.
A dash means I did not render that side. Christ's shot stays stiller on purpose.
Own life alone helps a person who simply waits. It does little where the scene already types the acting (the group)
and nothing for the man from behind in that test, because his head turn was typed. The life plan is what counts.
The full table: `out/characters/stage2/numbers/clips_today_vs_new.md`.

## 6. What I left off, and why

- **Cloth in every shot: off.** In a calm walk you cannot see it on a phone. It is for wind, a run, a fall.
  It also has an open fault: with the feet in its track the skirt buckles
  (`out/characters/stage2/clips/shot5_fault_feet_in_track.png`).
- **A head that turns on a person seen from behind: off.** An ear floats in the hair.
- **Three hand habits: off** until redrawn (hand to chin, smoothing the robe, hands behind the back).
  An elbow flips, or the arms end in stumps.
- **A chest that turns and a back that bends: not built.** The largest thing still missing.
- **Rig work orders 2 and 3** (a touching hand that goes back to rest; a back-view hand that changes over): not done.
  The back view got resting arms another way.

## 7. What I am not sure of

- No real video has been built this way yet. The first one will show what seven test shots cannot.
- A life plan is new work on every shot. I do not know yet how long it takes in a full video.
- Own life went into the one word after I saw it on three test shots. If it ever fights typed acting,
  `alive={false}` on that person turns it off.
- The reviewer found that own life also moved the dead and the sleeping, and that a scene could give Christ a toothy smile
  by typing `joy`. Both are repaired.
- The life score can be gamed. One helper tuned against it. So I checked every number on a picture. Read the score
  as a warning, never as proof.
- The first new version made eyes sleepy: lids hung over the eyes of Christ and of two other people. A blind reviewer
  caught it. It took three rounds to repair. Now nothing narrows the eyes except a blink. But it shows how close
  "alive" sits to "tired". Watch the eyes on every draft, and never take a still or a thumbnail from a blink.
- The reviewers judged still pictures, not moving clips. They said so. I looked at the strips and single frames
  myself, not at the clips playing. Please play the five clips: your eye on a phone is the real test.
- Small faults the last reviewer still named on the new side: the young man's talking hand comes near the woman;
  the group's reaction looks late and weak at phone size; a hair strand crowds the edge of Christ's face.
- The knee: clean in side view. From the front it hardly differs from before. In a three-quarter view the near shoe
  is hard to read. A person who stands at the start of a planned walk has slightly different legs than a person
  who simply stands.
- The weight-shift count on old videos is too high (leaning and crouching count as shifts). Do not trust that row.
- In the street crowd a far man changes in one frame from a big-headed to a small-headed figure (an older fault,
  not repaired): `out/characters/stage2/clips/crowd_2027_pop_f113.png`.

## 8. Look at these first

All are mp4 files of 1 to 3 MB. Top half: the old way. Bottom half: the new way.

1. `out/characters/stage2/clips/shot2_both.mp4` : a servant waits. The clearest one.
2. `out/characters/stage2/clips/shot4_walk_bare_both.mp4` : the walk, legs with knees, the longer step.
3. `out/characters/stage2/clips/shot3_both.mp4` : a group turns to look.
4. `out/characters/stage2/clips/shot6_both.mp4` : Christ speaks (with sound).
5. `out/characters/stage2/clips/shot1_both.mp4` : a young man speaks to an old man (with sound).

Pictures, if a clip will not play:

- `out/characters/stage2/strips/shot2_today_auto_new.png` : the servant: old, own life, life plan.
- `out/characters/stage2/clips/shot4_walk_bare_both_legs.png` : the legs, old against new.
- `out/characters/stage2/strips/shot6_face_pair_v4.png` : Christ's face, old row over new row.

## 9. The checks, as printed

I ran these myself at the end, after the last code change. The golden line is from the last run's log.

```
golden (GL=angle node tools/qa_golden.mjs):  RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.2 min
npx tsc --noEmit:                            exit 0, no errors
node tools/qa_rig.mjs --self-test:           SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts:                    ALL PASS: 110 passed, 0 failed
npx tsx tools/qa_shotlife.ts:                ALL PASS: 49 passed, 0 failed   (50 after the review: one case added)
npx tsx src/engine/face/qa_face.ts:          ALL PASS
python tools/qa_life.py --self-test:         SELF-TEST: PASS, 26 of 26
python tools/checklist.py nicholas:          38 done, 10 missing, 10 to look at by eye.
```

- Golden ran eight times in this stage, before the first edit and after every round of rig or engine edits.
  Every run: 0 changed.
  Logs: `out/characters/stage2/golden_0_before.log` to `golden_7_final.log`.
- The 2 skipped pictures are two frames of the Fig video whose background images are missing on this PC.
  They were skipped before this stage too.
- Nicholas in the checklist: before this stage "37 done, 10 missing". The new step E2L counts as done there,
  because Nicholas has a life report. The 10 missing are the same 10 as before.
- The reviewer changed four source files afterwards and ran golden again: see `02_verify.md`.

## 10. Every file changed or created

Nothing is committed. Changed (existed before):

```
docs/BUILD_CHECKLIST.md
docs/RULES_CURRENT.md
docs/decisions/PENDING_SWITCHES.md
qa/golden/manifest.json
src/Root.tsx
src/characters/Person.tsx
src/engine/FacialActingController.tsx
src/engine/Lampstand.tsx
src/engine/PhysicsEngine.ts
src/engine/face/AUFace.ts
src/engine/face/BlinkModel.ts
src/engine/face/Breath.ts
src/engine/face/Conversation.ts
src/engine/face/FaceLife.ts
src/engine/face/GazeEngine.ts
src/engine/face/HeadMoves.ts
src/engine/face/faceMath.ts
src/engine/face/qa_face.ts
src/engine/motion/Locomotion.ts
src/engine/motion/Mannerisms.ts
src/engine/motion/RestAttitudes.ts
src/engine/world/Crowd3D.tsx
src/engine/world/CrowdTest.tsx
tools/checklist.py
tools/qa_golden.mjs
```

Created:

```
docs/research/CHARACTERS_2026-12/02_LIFE_REPORT.md
docs/research/CHARACTERS_2026-12/02_LIFE_DIAGNOSIS.md
docs/research/CHARACTERS_2026-12/02_LIFE_RESEARCH.md
docs/research/CHARACTERS_2026-12/02_LIFE_STATE.md
docs/research/CHARACTERS_2026-12/02_raw_inventory.md
docs/research/CHARACTERS_2026-12/02_raw_life_research.md
docs/research/CHARACTERS_2026-12/02_raw_qa_life_notes.md
docs/research/CHARACTERS_2026-12/02_skill_fixes/life.fix.txt
src/engine/life/LifeCard.ts
src/engine/life/ShotLife.ts
src/engine/life/OwnLife.ts
src/engine/life/index.ts
src/engine/life/LifeEngineTest.tsx
src/engine/motion/FootRoll.ts
src/sheets/stage2/LifeStage2Clip.tsx
src/sheets/stage2/LifeStage2Specs.ts
src/sheets/stage2/LifeStage2Backs.tsx
src/sheets/stage2/LifeStage2Walk.tsx
src/sheets/stage2/print_life.ts
src/sheets/stage2/OwnLifeBreakTest.tsx   (by the reviewer)
tools/qa_life.py
tools/qa_shotlife.ts
tools/life_strip.py
```

Also new, outside git: 18 golden pictures in `out/qa/golden/`, the clips, strips and numbers under
`out/characters/stage2/`, and the every-frame probes in `out/qa/life/`.

The golden check grew: it now also guards the six newest videos (Goliath V4, Daniel, Furnace, Nicholas, Cana, Baptism).
18 new hashes were added to `qa/golden/manifest.json`. No old hash changed.

Skill text is prepared, not installed: `docs/research/CHARACTERS_2026-12/02_skill_fixes/life.fix.txt`
(five blocks for apostolic-shorts, its LESSONS, the people card, face-acting and channel-vision).

## 11. What goes to stage 3 (mouths and the physics of things)

- **Rig work order 6:** the mouth must not flicker and should close a little late.
- **Finding:** the probe's mouth-open value is 0 in all nine videos. Mouths are driven by mouth shapes only.
  Stage 3 should measure from those.
- **The mouth rule is now also guarded in the life plan:** nothing it adds can open a listener's mouth.
- **Cloth:** the skirt buckles when the feet are in the cloth track. Cloth in wind, a run and a fall is yours to judge.
- **A shut eye still shows a small white glint.**

For a later stage (the drawing of the body):

- A chest that turns with the head, a back that bends, robes that swing.
- Turned heads: an ear floats from behind; a side view has a hard hair edge and a bald nape.
- The three hand habits to redraw. Hands that change shape while they rest.
- The far crowd figure that pops at small size.
- Work orders 2 and 3.
