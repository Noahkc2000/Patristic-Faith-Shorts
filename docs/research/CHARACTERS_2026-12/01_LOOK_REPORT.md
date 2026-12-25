# How your people look: what I found, what I changed

Stage 1 of the character upgrade. 25 December 2026.

You asked me to analyze your characters and make the most appealing improvements I could.
You said to use my best judgment and not to wait for permission. So I decided, built it, and this page shows you.

**No finished video has changed.** Every new look is off until a NEW video says one word.

**Honest limit.** Nothing here is proven to hold viewers. It is craft judgement. I had it checked twice by a reviewer who did not know which side was new.

---

## The three biggest changes

1. **Your adults now look like adults.** The body is longer and the head smaller (2.8 heads tall, it was 2.44). A bearded man no longer reads as a toddler in a costume.
2. **Men stop sharing one head.** There are three new hairlines and three new beard outlines. Crowd men get their own when they are drawn with `castRig2027`. The ready-made street crowd does not have them yet.
3. **The head sits ON the body.** The head throws a soft shadow on the chest. The hem darkens toward the ground. The shoulder is no longer a ball stuck on the side.

A new video gets all of it with ONE word: `<LampstandStyle people="2027">`.

---

## The four best pictures to look at

Open them on your phone. In each pair the left is today and the right is new.

1. `out/characters/stage1/sheets/p0_nine_people.png`
   Nine people, today beside new. This is the one to look at first.
2. `out/characters/stage1/sheets/p5_cast_together.png`
   The whole cast standing together, today above and new below. The boy now looks like a child among grown people.
3. `out/characters/stage1/sheets/p8_crowd_of_eight.png`
   Eight men of a crowd. On top they share one fringe. Below, each has his own hairline, beard and width.
4. `out/characters/stage1/sheets/p4_christ.png`
   Jesus on His own sheet, step by step. He gets what everyone gets and nothing else.

More, if you want them:

- Hairlines and beard outlines on one man: `out/characters/stage1/sheets/p6_hair_and_beards.png`
- Each change by itself: `out/characters/stage1/sheets/p1_one_change_1.png` and `p2_one_change_2.png`
- Faces close: `out/characters/stage1/sheets/p3_faces_close.png`
- Phone size: `out/characters/stage1/sheets/p0_nine_people_phone_390.png`
- Black shapes: `out/characters/stage1/sheets/p7_black_shapes.png`
- The new look turning, pointing and seen from behind: `out/characters/stage1/sheets/p9_in_use_check.png`

All ten pages are in `out/characters/stage1/sheets/`.

---

## What is already appealing. I kept all of it.

- **Faces read on a phone.** Big clear eyes, a thick line, one shadow tone.
- **Warm skin in a real range.** Light never changes it.
- **Jesus is known at once.** Long parted hair, a red robe under a blue mantle. No halo is needed.
- **Old men look right.** Grey hair and a long beard already read as an elder.
- **The hands.** The flesh look fixed the wooden hands.
- **Period dress.** Tunics, mantles, head cloths and tassels are researched and right.
- **One family.** Everyone is clearly from one world. The new look keeps that.

---

## What was weak, biggest first

The full list with pictures is in `docs/research/CHARACTERS_2026-12/01_LOOK_DIAGNOSIS.md`.

1. **Grown people read as small children.** The head was wider than the chest. Every adult, every shot.
2. **A child's face on a grown person.** Brows far above the eyes, very large eyes, pink cheeks, a dot nose, no jaw.
3. **Every man had the same head.** One fringe, one beard outline. Only length and colour changed.
4. **As black shapes, people cannot be told apart.** Every robed person is nearly the same shape.
5. **The body was a flat bell.** Nothing threw a shadow on anything. On Jesus, red fold lines showed on top of His blue mantle.
6. **Women as dolls.** Lashes, pink cheeks and very large eyes.
7. **Toy colours on some casts.** Bright robes with gold bands side by side (the furnace).
8. **Arms hung as mirror twins, and the shoulder was a ball.**

---

## What I changed and switched on

All of these come on together with `people="2027"`. Each has one line in the file `src/engine/Lampstand.tsx`.
Delete that one line and the look is off again.

| The look | What it does | Was it waiting for your yes? |
|---|---|---|
| The grown body | 2.8 heads tall. Same height on screen. | Yes, number 7 |
| The grown face | Brows nearer the eye and level. A slightly smaller eye. A drawn nose. A jaw. Less blush. | New |
| The contact shade | The head's shadow on the chest. The belt's shadow. A darker hem. Folds that widen from the belt. | New |
| Joined shoulders | No outlined ball at the shoulder. Front view only, and not on a soldier's bare arm. | New |
| Hairlines and beard outlines | Three more of each. | New |
| Arms that hang like a person's | Never mirror twins. | Yes, number 10, in a calm form |
| Eyes that show where they look | A sliver of eye-white on the far side. | Yes, number 9 |
| An arm with an elbow | Small. | Yes, number 12 |
| A shoe with a sole | Only where the legs show. | Yes, number 11 |
| The full cast, without lashes | Crowd people with their own faces. Real children. Women's hair. | Yes, number 6 |
| Age lines | From about 58 years. | Yes, number 5 |

Two things are used shot by shot, not by the one word:

- **A held stance.** A robed main person who stands still can put the weight on one leg (number 4).
- **A hand at the belt, or in the mantle.** Only when a shot asks for it, on one person of a group.

**Jesus.** He gets the same grown body and grown face as everyone. I gave Him nothing special and I did not touch His design. His hair, His beard, His eyes and His small smile are as you corrected them. Both reviewers said He looks more dignified in the new look and not stern.

**A child** keeps the big round head and a child's face. On the grown body a boy looked like a small adult.

---

## What you will see differently in the next video

- A man looks like a man from the first frame. So does a soldier.
- Two men in one shot no longer look like brothers.
- A crowd looks like different people.
- People stand more firmly: there is shadow under the head and at the hem.
- A woman looks like a calm grown woman, not a doll.
- The figure's head is about 13 % smaller and the body about 9 % longer. So every shot will be framed again for it.

---

## What I left off, and why

| The look | Why it stays off |
|---|---|
| Number 1, a longer step | The grown body has longer legs. The step must be picked again on it. Passed to the next stage (how people move). |
| Number 8, cloth that behaves | It is a look of movement. It has to be judged on a clip. Passed to the next stage. |
| Number 3, turned bodies | It still has drawing faults, and the new looks are not tested on a turned body. Try it on one new video first. |
| Number 2, Pro Look | Only a heavier outer line is left of it. Our line is already heavy. |
| Lashes | A woman with lashes read as a doll, and the lashes as scratches. |
| Teeth | Our people are never toothy. |
| The "adult" and "tall" bodies | They look like another channel's people. |
| The swaying stance, and any stance on bare legs | On bare legs a soldier looked as if he was tipping over. |

Things I chose not to build:

- **A waist or new body shapes.** With arms hanging, the arms are the outline. A waist would hide behind them.
- **Coloured inner lines.** Many strokes to change for a small gain.
- **A new head shape with a jaw.** Hair, beards and head cloths are all fitted to the round head. Too much could break.

---

## What I am unsure of

- **It is not proven.** Only an upload can say whether viewers stay longer.
- **No real video uses the new look yet.** The first one will show what sheets cannot.
- **The face change is small.** Both reviewers said so. It is clear on a man with no beard. On a bearded man a phone viewer may not see it. The body does most of the work.
- **Black shapes are still poor.** Both reviewers said so. The grown body makes each shape a person. But two robed men who only stand are still alike. That needs a pose, a prop and a height. It is work for the next stages and for casting.
- **The last repairs were not seen by a reviewer.** After the second check I repaired five small things. I judged those by eye.
- **Not tested:** the new looks on turned bodies, and on people who lie down. (The reviewer looked at kneeling people. They are fine.)
- **The eye style, the bar eyebrow and the small mouth are the same on everyone.** Both reviewers named it. The eye style is your own pick, so I did not touch it.
- **St Basil's eyelids look heavy.** A reviewer read him as a little weary. It is his look today as well. I do not change a saint's face without you.
- **Jesus looks dignified but "rather blank"** to one reviewer. The calm face is the one you asked for. More feeling in a face is acting, which is the next stage.
- **The checklist step D1L shows MISSING on a finished video.** That is expected. Finished videos do not say the word.

---

## The checks, as printed

```
GL=angle node tools/qa_golden.mjs   (run on the final code, after the last repair)
RESULT: PASS — 85 identical (3 within rounding noise), 0 changed, 2 skipped, 7.9 min
```
(The 2 skipped pictures are the fig tree video's missing background plates. They were missing before this stage.)

```
npx tsc --noEmit                    -> no output (0 errors)
node tools/qa_rig.mjs --self-test   -> SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts            -> ALL PASS: 110 passed, 0 failed
```

---

## For the next stages

- **Stage 2 (how people move):** pick the longer step again on the grown body. Judge cloth on a clip. Give people different stances and poses: both reviewers said everyone stands the same way.
- **Faces in action:** both reviewers called the faces blank. That is acting, not the look.
- **A fault in today's look, not repaired:** the shade over deep-set eyes reads as a second eyebrow on some men.
- **A fault in today's look, not repaired:** dark hair shows above a head cloth's cord, so the cloth looks like a frame.
- **Small, not repaired:** on St Basil the head is now smaller, so a cross of his vestment peeks out under the tip of his beard.
- **Small, not repaired:** a head cloth cuts a long beard off flat at the collar (crowd man 5). In today's look too.
- **Housekeeping, not mine:** twelve old temporary render folders (16 to 21 December) sit in the PC's Temp folder, named `remotion-webpack-bundle-...`. My renders left none. I did not delete other sessions' folders.
- **The rig work orders** (`docs/research/TOPTIER_2026-12/04_RIG_WORK_ORDERS.md`). I did none of them. Numbers 1, 4, 5, 8 and 9 touch looks; each waits for a video that needs it. Numbers 2, 3, 6 and 7 are motion and mouths.

---

## The skill text, staged and not installed

The file is `docs/research/CHARACTERS_2026-12/01_skill_fixes/look.fix.txt`. It holds five blocks, each added at the end of a file.

**One thing to know.** The install tool reads all five blocks but refuses all five files. Its list of allowed files holds only the script and hook skills. I did not widen that guard. The coordinator must add the five files to the tool's list, or paste the blocks by hand.

- LOOK-1, apostolic-shorts SKILL.md: every new video says `people="2027"`, and what the word turns on.
- LOOK-2, object-truth CASTING_PROTOCOL.md: how to tell people apart (outline, colour, age, women, children).
- LOOK-3, frame-critic OWNER_EYE_CHECKLIST.md: eleven by-eye questions about grown people and look-alikes.
- LOOK-4, apostolic-shorts LESSONS.md: what was wrong, what was learned, what two blind checks found.
- LOOK-5, real-hands SKILL.md: the formed arm, the joined shoulder and the formed shoe are on for new videos.

---

## Every file changed or created

Not committed. Not pushed.

```
src/characters/Person.tsx
src/characters/Proportions.ts
src/characters/RealHair.tsx
src/characters/Casting.ts
src/engine/Lampstand.tsx
src/Root.tsx
src/sheets/stage1/LookStage1Sheet.tsx
tools/look_stage1_sheets.mjs
tools/checklist.py
docs/BUILD_CHECKLIST.md
docs/RULES_CURRENT.md
docs/decisions/PENDING_SWITCHES.md
docs/research/CHARACTERS_2026-12/01_LOOK_STATE.md
docs/research/CHARACTERS_2026-12/01_LOOK_RESEARCH.md
docs/research/CHARACTERS_2026-12/01_LOOK_DIAGNOSIS.md
docs/research/CHARACTERS_2026-12/01_LOOK_REPORT.md
docs/research/CHARACTERS_2026-12/01_raw_look_research.md
docs/research/CHARACTERS_2026-12/01_skill_fixes/look.fix.txt
```

Pictures and logs, in the `out` folder (not part of the code):

```
out/characters/stage1/sheets/
out/characters/stage1/sheets_v1/
out/characters/stage1/sheets_v2/
out/characters/stage1/sheets_v3/
out/characters/stage1/sheets_v4/
out/characters/stage1/blind_check/
out/characters/stage1/blind_check2/
out/characters/stage1/crops/
out/characters/stage1/frames/
out/characters/stage1/look/
out/characters/stage1/golden_run1.log
out/characters/stage1/golden_run2.log
out/characters/stage1/golden_run3.log
```

What each code file got:

- `Person.tsx`: the contact shade, joined shoulders, the brow height, hairlines and beard outlines, the shoe rule. All off by default.
- `Proportions.ts`: the grown face (`grownFace`).
- `RealHair.tsx`: the three hairlines.
- `Casting.ts`: `castRig2027`, which gives each crowd man his own hairline, beard, width and height.
- `Lampstand.tsx`: the one word `people="2027"`, its bundle, and the lists of what is on and off.
- `Root.tsx` and `LookStage1Sheet.tsx`: the proof sheets (comp `LookStage1Sheet`, pages 0 to 9).
- `look_stage1_sheets.mjs`: renders the sheets. `GL=angle node tools/look_stage1_sheets.mjs`
- `checklist.py` and `BUILD_CHECKLIST.md`: a new step, D1L, that looks for the word in a new video.
