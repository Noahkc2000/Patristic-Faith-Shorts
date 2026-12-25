**VERDICT: INSTALL WITH THESE CHANGES.** The code changes are already made. Use `02_skill_fixes/life.APPROVED.fix.txt`, not `life.fix.txt`.

Independent review of life stage 2, 25 December 2026. Pictures made for this review: `out/characters/stage2/review/`.

## 1. The promises, one by one

| Promise | Result | What I ran and saw |
|---|---|---|
| Finished videos do not change | **TRUE** | Golden on the work as I got it: `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.4 min`. Golden after my last source edit: `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.4 min` |
| The golden check was not weakened | **TRUE** | The tool gained six video names and nothing else. The manifest gained 18 hashes; no old hash changed. The stage made those 18 itself, so I drew the same 18 frames from the last commit: 18 of 18 the same |
| The checks run | **TRUE** | See section 2 |
| Nothing new reaches a video that does not say the word | **TRUE by reading** | I read the changed lines in all changed source files. `people="2027"` is said only by test sheets. `Root.tsx` gained four test compositions |
| Christ stays calm | **TRUE in the clip, FALSE as a promise; repaired** | Section 3, fault 2 |
| Only the speaker's mouth moves | **TRUE in the clips** | In shot 1 the two listeners' mouths stay shut. The plan blocks a listener's mouth. A mouth shape the scene types itself is not blocked |
| Skin does not change | **TRUE** | The main skin colour is the same number in old and new in shots 1, 2, 3 and 6. Christ: 232, 186, 144 in both |
| "Nobody is a statue", safe in the one word | **FALSE as I got it; repaired** | Section 3, fault 1 |

The 2 skipped golden frames are two pictures of the Fig video. Their background images are missing on this PC.

## 2. The checks, as printed after my repairs

```
npx tsc --noEmit:                       exit 0
node tools/qa_rig.mjs --self-test:      SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts:               ALL PASS: 110 passed, 0 failed
npx tsx tools/qa_shotlife.ts:           ALL PASS: 50 passed, 0 failed
npx tsx src/engine/face/qa_face.ts:     ALL PASS
python tools/qa_life.py --self-test:      SELF-TEST: PASS, 26 of 26
python tools/checklist.py nicholas:     38 done, 10 missing, 10 to look at by eye.
```

`qa_shotlife` had 49 cases when I got it. I added one.

## 3. Faults I found and repaired

1. **Own life moved the dead and the sleeping.** With the one word on, a man marked dead (`breathe={false}`, our own way to say
   it) still breathed, turned his head and shifted his weight. A sleeper turned his head. `alive={false}`, sold as the off switch,
   gave back the old automatic breath, blinks and sway. Found by reading. I did not film the old state.
   Repair in `src/engine/Lampstand.tsx`, and one opt-in field, `life.still`, in `src/characters/Person.tsx`:
   - `alive={false}` or `breathe={false}`: no breath, blink, eye move, sway or weight shift.
   - `alive="breath"` (new): breath, blinks and eyes only, for someone who lies, sleeps, sits or is carried.
   - Closed eyes quiet the head and the weight.
   Test: `src/sheets/stage2/OwnLifeBreakTest.tsx`, twelve people, picture `break_200.png` (taken before the last small edit).
   Over 8 seconds the dead man's head moves under 2 pixels at half size.
2. **A scene could make Christ grin with teeth.** The guard clamped His card, but a typed `joy` gave Him almost the same toothy
   smile as anyone. Repair in `src/engine/face/FaceLife.ts`: under a life plan a holy face has no teeth and a gentle smile at most.
   A test case guards it. The Christ clip looks the same before and after: `s6_was_now.png`.
3. **Too strong words.** Corrected in the report, the diagnosis, `docs/RULES_CURRENT.md`, `docs/decisions/PENDING_SWITCHES.md`,
   code comments and the skill text. The main ones:
   - "Every video" freezes for 2 to 4 seconds: seven of nine do.
   - "A guard that nothing can loosen": it covers the plan, not what a scene types.
   - "It cannot fight the acting", "nothing to remember": there are three things to remember.
   - "Most of the gap is closed": in seven test shots. No real video has been built this way.
   - A 0.4 second freeze rule that the new clips themselves break. Now about 1.5 seconds.
4. **The checklist** says DONE for step E2L when a report file exists, also when that report says DEAD (Baptism). The note now says
   that DONE means "was run". For a new, empty video it says "not used".

## 4. The pictures, by eye

- **Eyes:** open at rest in shots 1, 2, 3 and 6. The young man near frame 70 is a **blink**, five to six frames, but it falls
  on his first open-mouth word (`s1_youth_58_81.png`). Do not take a still there.
- **Shot 3, the dark shape at the girl's neck:** the top of her braid. It starts with a hard square corner. The old half has it too.
  The hands behind her are whole, and each person holds their own hands.
- **Shot 2:** eyes, head turn and folded hands are clean. The ear changes side with the turn.
- **Shot 1:** the talking hand stops just short of the woman. It does not touch her.
- **Walk:** from the side the knee and the rolling shoe are clearly better than the crossing sticks. No jump in the first ten
  frames of the soldier's walk. From the front I see almost no difference.
- **From behind:** better than twin arms, but still a stiff doll. The new side keeps one pose.
- **Christ:** calm, eyes open, no halo, one whole blink before He speaks.

## 5. Still wrong, not repaired

1. In a short tunic the thigh sticks out beside the hem for some frames of a step
   (`out/characters/stage2/clips/walk_knee_soldier_thigh_past_tunic.png`). The skirt would have to follow the leg: too large for a review.
2. A far crowd man changes in one frame from a big head to a pin head (`crowd_2027_pop_f113.png`). Easy to see if you look there.
   The size switch is older than this stage.
3. A person whom the scene lays down but does not mark still gets a head drift and weight shifts. The rig cannot see it.
4. `BodyActor` people (some kneeling, bowing and sitting plans) have no own life.
5. People without a `seed` move exactly alike.
6. The hard corner of the girl's braid, and the hair strand on the edge of Christ's face.
7. The chest does not turn, the back does not bend, robes do not swing, faces have a small range.

**Not checked:** I looked at frames and strips, not at playing clips, and I did not listen to the sound. I did not read
`tools/life_strip.py`, or `tools/qa_life.py` line by line: I ran it, read its limits and compared its results with the pictures.

## 6. The owner's question: how much more alive, and is it a very great improvement?

**No, not very great. Clear in a person who waits and in a side-view walk. Modest in a talk. Almost nothing from the front of a walk.**

The clips make the gain look larger than it will be. Their "today" side is plainer than your best work. Nicholas, animated by hand,
already has nothing moving only 25 % of the time. The new shots have 21 % to 41 %. Against Baptism, Daniel or Goliath (59 % to 72 %)
the gain is real. The true value is that a plan now gives every shot that level, and that listeners answer.
They are still the same simple dolls. The next large gain is in how the body and the face are drawn.
Nothing here shows that viewers stay longer.

## 7. Recommendations

- **(a) Own life: keep it inside the one word**, now that it stands down for the dead. It is a small, safe floor. It is not the
  improvement: the life plan is. In the group shot it only took "nothing moves" from 63 % to 58 %.
- **(b) The 172 step: per walk, not a default.** It was judged on test walks of healthy people. A child, an old person or a heavy load steps shorter.

## 8. Three clips for the owner

1. `out/characters/stage2/clips/shot2_both.mp4` : watch the waiting man look at the door and fold his hands, while the old one above only stands.
2. `out/characters/stage2/clips/shot4_walk_bare_both.mp4` : watch the knees bend and the heels lift below, against the crossing sticks above.
3. `out/characters/stage2/clips/shot3_both.mp4` : watch the people below turn at slightly different moments, while above all six turn at once.

## 9. For the coordinator

`python tools/apply_skill_fixes.py --check` reads all five blocks but refuses the five files: they are not on its ALLOWED list, as in
stage 1. I did not widen that guard. Nothing is committed.
