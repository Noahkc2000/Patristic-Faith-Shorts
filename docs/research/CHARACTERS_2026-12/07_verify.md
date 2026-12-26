# Stage 7, turned views: the independent review (2026-12-26)

**VERDICT: INSTALL WITH THESE CHANGES.**

1. Install `07_skill_fixes/turn.APPROVED.fix.txt`. Do not install `turn.fix.txt`.
2. Change the old skill lines in part 8 in the same go.
3. It stays a choice per person, for new videos only: a medium or wide shot, for a short time. The main person of a close, long
   shot stays at the front.
4. The owner sees the shoulder sheet before the first video uses it. His rule is that no body part looks like a
   puppet's. That rule is **not fully met**.

In one line: the new drawing is clearly better than the old turned body, and no single picture of it was free of a named fault.

## 1. Finished videos did not change

- My last edit under `src/`: 2026-12-26 09:56 (`src/engine/Lampstand.tsx`).
- Golden started 09:57:03 and ended 10:09:28. No file under `src/` is newer than its result.
- The line as printed: `RESULT: PASS — 103 identical (3 within rounding noise), 0 changed, 2 skipped, 11.7 min`
- Not touched by me: `qa/golden/manifest.json`, `.claude/`, `CLAUDE.md`, `tools/checklist.py`.
- The full print: `out/characters/stage7/work/review/golden.txt`

## 2. Every check, with its last line as printed

All 24 ended without an error code. Full print: `out/characters/stage7/work/review/checks.txt`

```
npx tsc --noEmit
    (prints nothing)   (exit 0)
node tools/qa_rig.mjs --self-test
    SELF-TEST: PASS, 90 of 90 cases   (exit 0)
npx tsx tools/qa_cast.ts
    ALL PASS: 110 passed, 0 failed   (exit 0)
npx tsx tools/qa_shotlife.ts
    ALL PASS: 50 passed, 0 failed   (exit 0)
npx tsx src/engine/face/qa_face.ts
    ALL PASS   (exit 0)
npx tsx src/engine/physics/qa_truemotion.ts
    ALL PASS: 77 cases   (exit 0)
python tools/qa_life.py --self-test
    SELF-TEST: PASS, 26 of 26   (exit 0)
python tools/qa_mouth.py --self-test
    SELF-TEST: PASS, 17 cases   (exit 0)
python tools/qa_truemotion.py --self-test
    SELF-TEST: PASS   (exit 0)
python tools/mouth_track.py --self-test
    SELF-TEST: PASS   (exit 0)
python tools/picture_pick.py --self-test
    picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures   (exit 0)
python tools/qa_story.py --self-test
    qa_story self-test: PASS  142 of 142 checks   (exit 0)
npx tsx src/engine/camera/qa_recipes.ts
    qa_recipes: PASS: 76 checks passed, 0 failed   (exit 0)
python tools/camera_pick.py --self-test
    camera_pick --self-test: PASS: 78 checks passed, 0 failed · 22 situations, 68 views   (exit 0)
npx tsx tools/qa_camera_draft.ts --self-test
    qa_camera_draft --self-test: PASS: 38 checks passed, 0 failed   (exit 0)
npx tsx src/sheets/stage5/qa_stage5.ts
    qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN   (exit 0)
npx tsx src/engine/physics/qa_worldmotion.ts
    WORLD MOTION: PASS - 83 checks, 0 failed   (exit 0)
npx tsx src/engine/world/qa_clearground.ts
    CLEAR GROUND: PASS - 20 checks, 0 failed   (exit 0)
npx tsx src/sheets/stage6/qa_stage6.ts
    STAGE 6 SHOTS: PASS - 6 shots, every camera check ok, every held thing within reach   (exit 0)
npx tsx tools/qa_props.ts
    RESULT: PASS - 30455 checks, 0 failed, 0 warnings   (exit 0)
python tools/qa_world.py --self-test
    QA WORLD SELF-TEST: PASS - 47 checks   (exit 0)
python tools/checklist.py nicholas --comp NicholasVideo
    NEXT: B3C The first cut on the plan keeps the person we opened on  ->  python tools/qa_firstcut.py docs/nicholas/shots.json --json docs/nicholas/firstcut_plan.json   (before shots.json exists: python tools/qa_firstcut.py docs/nicholas/animatic.json)   (exit 0)
npx tsx src/characters/qa_turn.ts
    RESULT: PASS (17 of 17 checks pass)   (exit 0)
python tools/qa_turn_frames.py --self-test
    SELF-TEST PASS: a smooth run passes, a planted jump is found, a still picture and a smooth start pass   (exit 0)
```

`tools/checklist.py` is byte for byte the file from before stage 7.

**The frame check on the finished clips** (`python tools/qa_turn_frames.py`):

| Clip | Result |
|---|---|
| slow turn of people, Christ turns, woman and boy turn, holding a thing, walk away | PASS, no jump |
| two people talk | FAIL, 8 frames, the worst 6.5 times its neighbours. The OLD clip fails too: 7 frames, 6.2 times. The jumps sit at the same moments. They come from the acting, not from the turn. |
| side walk | FAIL, 3 frames, the worst 4.2 times. The OLD clip fails at the same 3 frames with 4.2. It comes from the walk plan. |

These two are not repaired. They are older than this stage.

## 3. What I found, what I did, what is open

**Repaired by me** (turned path only):

| Fault | What I did |
|---|---|
| At 5 to 11 and at 152 to 165 degrees the far arm was cut by a straight black line, sometimes with no hand | The body's own edge cuts it now |
| A torn scrap of mantle on the shoulder at 8 to 15 degrees | It comes in whole between 9 and 14 |
| A pale ball on top of the shoulder from the side | The arm fades into the cloth |
| A black spike on a short beard | The beard ends at the edge of the head |
| Blush painted over the hair | It stays on the face |
| Dark smudges at the armpits | Crisp line ends from the front and from behind. From the side the soft end stays: a viewer liked it better |
| A hole in the outline of long hair from behind | The line is closed |
| The white hair of the bald man read as a beard on a man with no face | It sits higher and more level. Better, still "a bit like a mask" |
| A broken number or an unknown word drew a bald ball or, silently, the front | It draws the front and prints a warning |
| Mixes that are not allowed, and clothes it cannot turn, gave no warning | They print a warning in the render log |
| The frame check could pass a clip of one frame | Under 10 frames it says "FAIL: too short to judge" |
| Three captions on sheets said more or other than the picture showed | Corrected, sheets made again |

**Tried and taken back:** the red sliver above Christ's mantle at 56 to 69 degrees. My repair looked worse. It is in the range nobody may hold.

**Still open:**

1. The shoulder and the arm. The round cap is gone. The arm still reads as laid on, the mantle as a stiff flap. This is the fault viewers name most.
2. A far arm that is LIFTED shows its shoulder on the chest or on the beard. The talk clip shows it. The front drawing has it too.
3. No neck. The head sits on the shoulders. The front drawing has it too.
4. Hair is a smooth helmet. Long hair has a step where it leaves the skull, on Christ too.
5. Beard and mouth from the side are a small unclear lump. At about 45 degrees the far corner of a full beard sticks out.
6. The tassel of a robe hangs from nothing. The front drawing has it too.
7. From the side only one foot or leg shows on a person who stands still.
8. A braid is missing, a stub or a thread between about 40 and 115 degrees.
9. A veil or a head cloth cuts the eye past about 95 degrees. At 34 degrees a small torn piece shows.
10. The old man has a square-cut strip of hair on the far side of his face, at the front too.
11. `armsBehind=` on a turned person still draws the old stump arms with the round cap. No scene of stage 7 uses it, but nothing stops a scene from doing so. The skill text forbids it.
12. Modern clothes, armour, a kilt, vestments, a chlamys, a sheepskin, an imperial robe and a loincloth fall back to the old narrow body. It now warns.
13. A thing held in two hands stays at its front place. A staff crosses the old man's face. A cup arm reads as a stump.
14. A walker in depth who turns round snaps to the other way in ONE frame. Cut there.
15. Praying, pointing and raised arms do not read from the side.

**The points the coordinator asked about:**

- The mantle flap on Christ and on the bearded man: from the side it reads as cloth to me. Fresh viewers still said "stiff cap" and "a piece of armour". It is reverent. It is not beautiful.
- The fisherman's short sleeves from behind: the smudges are crisp creases now. Small bumps are left.
- Christ from behind: the blue over one shoulder and the red sleeve on the other agree with the front view.
- Long hair between 60 and 75 degrees, one degree at a time: it fades in between 64 and 69. No flash and no hole. In the clip of Christ turning, a patch of hair is see-through for a moment at about 68.
- A turn in steps of 1 degree from 0 to 180 on nine people (before my last small repairs): no part flashes. Small steps stand out where the hand comes round (152 to 153) and where the far hair leaves (39 to 41). Only one, at 176 on the child, lies where a shot may rest. It is small.
- Left and right turns agree in outline within 5 percent on plain figures and 10 percent on long hair. The bigger differences are real: a mantle lies on one shoulder and a braid hangs on one side.

## 4. The verdicts

**Per angle**

| Degrees | Verdict | Note |
|---|---|---|
| 0 to 38 | **USE** | No rest at 9 to 14 |
| 40 to 70 | **REMOVE** as a place to hold. Pass through only | One eye, ragged far edge |
| 75 to 100 | **USE** for a walk and for a short look | Veil or head cloth to about 95 only |
| 105 to 135 | **REMOVE** as a place to hold. Pass through only | A strip of cheek with no eye |
| 140 to 180 | **USE**, short | No rest at 152 to 158. The bald man with white hair: **DOUBTFUL** |

**Per piece**

| Piece | Verdict | Note |
|---|---|---|
| `turned=`, a person who stands | **AVAILABLE** | Medium or wide, short. A fault was named in every single still |
| `turnedHead` | **AVAILABLE** | Within 4 degrees of the body while two people talk. With `turned="away"`: **DOUBTFUL** |
| Two people talking | **USE** | 34 degrees each, hands low |
| The side walk | **USE** | |
| The walk away | **USE** | |
| `followWalker({turned})` | **USE** beside him and straight behind him | Three quarters behind: **AVAILABLE**, the head is a smooth dark ball |
| `turnedFor` | **USE** | It gives an angle, not a picture |
| A thing held in one hand | **DOUBTFUL** | Look at every one |
| Christ turned | **AVAILABLE** at 0 to 30 and from behind | His profile for a short look only. Never held at 40 to 70 |

No viewer called Christ goofy. Nobody named a halo or a ring, and I see none at any angle.

USE rests on the clips I looked at as rows of frames, and on stills. Fresh viewers did not see a moving clip.

## 5. The fresh eyes, counted

All viewers were AI viewers who had seen nothing before. Each looked at pictures at phone size under neutral names.

| Test | Result |
|---|---|
| Old turned body beside the new one, 9 pairs | The new one is the better picture in **9 of 9**. In three of them only just (Christ from behind, the child at 34, the veiled woman from the side). It is clearer in 7, the same in 2 |
| Single stills, first ten | Direction right 10 of 10 (one: "I had to work this out"). **Free of any named fault: 0 of 10.** Shoulder, sleeve, arm or armpit named: 10 of 10. The words doll or puppet: 6 of 10 |
| Single stills, ten of the FINAL drawing | Direction right 10 of 10. **Free of any named fault: 0 of 10.** Shoulder, sleeve or arm named: 8 of 10. The word doll: 2 of 10, both times about the legs. Puppet: 0 |
| My first repairs, 10 pairs | The repaired one won 10 of 10. Kept |
| My second repairs, 8 pairs | The repaired one won 6, lost 1 (the lines of a sleeve from the side: taken back there), 1 no difference |

Two warnings about these numbers. The nine pairs and the first ten stills were made before my second small repairs. And the
two sets of ten are not the same ten pictures, so the drop from 6 to 2 does not prove that the puppet look is cured.

"Shoulder, sleeve or arm named" counts every complaint about them, also a far arm that is only a thin sliver.

## 6. What to show the owner

**Show first:**

1. `out/characters/stage7/sheets/7_shoulder_was_now.png`: the ball at the shoulder is gone, and viewers still named the shoulder or the arm in 18 of 20 pictures.
2. `out/characters/stage7/sheets/4_christ_every_angle.png`: He is known at every angle, and 40 to 70 degrees is weak.
3. `out/characters/stage7/clips/2_side_walk.mp4`: a man who walks across the picture now faces the way he goes.
4. `out/characters/stage7/clips/4_talk.mp4`: two people now face each other, and the shoulder of his lifted arm still lies on his beard, as it did before.
5. `out/characters/stage7/clips/6_follow_beside.mp4`: the camera can go beside a walker, which it could not do before.

**Do not show as progress:**

- `out/characters/stage7/clips/now_hold_a_thing.mp4`: the staff crosses the old man's face and the cup arm looks like a stump.
- `out/characters/stage7/sheets/1_turnaround_5_old.png`: from behind his white hair still looks a bit like a mask.
- `out/characters/stage7/sheets/6_black_shapes.png`: a person in a robe who stands still is a bell with a ball on it, before and now.
- `out/characters/stage7/clips/now_follow_three_quarter_behind.mp4`: the head is a smooth dark ball.
- `out/characters/stage7/clips/5_follow_behind.mp4`: true, but before and now look nearly the same.

## 7. What I could not check

- Real viewers. No number here says that a turned person holds anybody longer.
- A real video. None has been built with a turned person.
- Moving clips in front of fresh viewers. They saw stills only. I looked at the clips as rows of six frames.
- The very last drawing beside the one before it, in pairs. Fresh viewers saw it as single stills only.
- More clothes and more people than the nine I used.
- `turned="away"` with `turnedHead=` in front of fresh viewers.
- `tools/apply_skill_fixes.py --check` says "not a file this fix set may touch" for all six blocks. That is its own list of allowed files, as in stages 1 to 6. The text is read without a format error. Add the files to the list, or paste by hand.

## 8. Old lines to change

All of the lead's twelve are there. Some run over two or more lines or were quoted in part, so here is the exact text of today. A line break in
"old" is a line break in the file. My edits are nowhere under `.claude/` or in `CLAUDE.md`: the coordinator makes them.

**1. `.claude/skills/animation-physics/references/PEOPLE_CARD.md`, line 69** (lead 1)

Old:

```
turned bodies (`yaw`)
```

New:

```
the FIRST turned body (`yaw`; a new video uses `turned=`, see "A TURNED person")
```

**2. `.claude/skills/animation-physics/SKILL.md`, line 145** (lead 2)

Old:

```
- There is no true profile head in the 3/4 mode; a profile needs its own drawing.
```

New:

```
- A true profile comes with `turned="right"` or `"left"` on `<LampRig>` (stage 7, new videos). The older 3/4 mode (`turn`) has no profile.
```

**3. `.claude/skills/apostolic-shorts/LESSONS.md`, line 1286** (lead 3)

Old:

```
cause of sameness is that bodies cannot turn until `yaw` is approved); and point 3 above.
```

New:

```
cause of sameness was that bodies could not turn; since stage 7 a new video can turn them with `turned=`); and point 3 above.
```

**4. `.claude/skills/apostolic-shorts/LESSONS.md`, line 2060** (lead 4, new words corrected)

Old:

```
A head turn on a person seen from behind does not draw cleanly (`yaw`).
```

New:

```
A head turn on a person seen from behind does not draw cleanly with `yaw`. With `turned="away"` and `turnedHead=` it drew without damage in a few stills; no fresh viewer has judged it: LOOK first.
```

**5. `.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`, line 83 to 85** (lead 5, full text)

Old:

```
**Honest note.** Until `yaw` (turned bodies) is approved by the owner, every BODY faces the lens; only heads turn. That is
why about half of all screen time reads front-on whatever the camera does. The cure inside today's rig: over-the-shoulder
shots, back views, inserts, and people placed at different depths.
```

New:

```
**Honest note.** In a NEW video a body can turn with `turned=` (stage 7, 2026-12-26): people who talk face each other, a
walker faces the way he goes. In finished videos every BODY faces the lens and only heads turn. That is why about half of
their screen time reads front-on. Over-the-shoulder shots, back views, inserts, and people placed at different depths
still help in both.
```

**6. `.claude/skills/body-language/references/ARMS_FROM_THE_VIEWER.md`, line 29** (lead 6)

Old:

```
no chest yaw (use `turn` + `lookTurn().chest` for a body x-shift / `widthK`);
```

New:

```
for a person drawn WITHOUT `turned=` no chest yaw (use `turn` + `lookTurn().chest` for a body x-shift / `widthK`); a new video turns the whole person with `turned=`;
```

**7. `.claude/skills/body-language/SKILL.md`, line 136 to 137** (lead 7, full text)

Old:

```
- The chest cannot turn by itself; use the head turn and a small body shift. The turned body (`yaw`) is OFF until the owner's
  yes: do not use it in a video. Its picture and its limits: `docs/decisions/PENDING_SWITCHES.md`, look 3.
```

New:

```
- In a NEW video the whole person turns with `turned=` on `<LampRig>` (stage 7, 2026-12-26). Its angles and limits: "Turned
  views" in the skill apostolic-shorts. Without `turned=` the chest cannot turn by itself: use the head turn and a small body
  shift. The first turned body (`yaw`) stays OFF.
```

**8. `.claude/skills/body-language/SKILL.md`, line 100** (NEW)

Old:

```
for the rig's true turnaround.
```

New:

```
for the FIRST turned body, which stays OFF. A new video uses `turned=` (skill apostolic-shorts, "Turned views").
```

**9. `.claude/skills/shot-design/SKILL.md`, line 60 to 66** (lead 8, full text (the old "50 to 70 for two people" is now wrong))

Old:

```
**True turnaround (Ultra T05, 2026-12-18, opt-in until the owner says yes):** `yaw` (degrees) on `LampRig` / `Person` turns the
WHOLE figure through every angle with no jump: 0 front, 30 three-quarter, 60 near side, 90 profile (one eye, nose and chin
on the outline, ear mid-head), 135 from behind, 180 back. `bodyYaw` lets the body turn less than the head (a look over the
shoulder). For a turn that moves like a person, take both from `turnAt()` in src/engine/motion/Turn.ts (eyes first, head,
then body; a blink on big turns; holy figures unhurried). Use ±50…70 for two people facing each other; true profile only
for a deliberate two-shot or a walk-on, never for the speaker of a key line; no walking near 90° yet. QA comp
`TurnaroundTest` (pages 0–3). Limits: docs/research/ULTRA_2026-12/07b_TURNAROUND_BUILD.md §4.
```

New:

```
**True turnaround (stage 7, 2026-12-26, new videos only):** `turned=` on `LampRig` turns the WHOLE figure, by a word or by
degrees. Use 0 to 38, 75 to 100 (the side) and 140 to 180 (from behind), in a medium or wide shot, for a short time. Never
hold 40 to 70 or 105 to 135, and do not rest at 9 to 14 or 152 to 158. Two people who talk: 34 each toward the other, not
more than 38. A walk near 90 is allowed. A profile is for a walk or a short look, not for the speaker of a key line. How to
ask, clothes and limits: "Turned views" in the skill apostolic-shorts. The first turnaround (`yaw`, `bodyYaw`, Ultra T05)
stays OFF.
```

**10. `.claude/skills/shot-design/SKILL.md`, line 172** (lead 9)

Old:

```
**Arc, 15° at most round our flat people (a set or an object: up to 40°)**
```

New:

```
**Arc, 15° at most round a person drawn without `turned=`, and round every holy figure (a set or an object: up to 40°). A person with `turned=` can be seen from any side: do not stop in the weak angles**
```

**11. `.claude/skills/shot-design/SKILL.md`, line 280 to 281** (lead 10, full text)

Old:

```
- Turned bodies are not approved yet, so film a walker from in front or from behind. From the side only when the wall
  he passes is the point, and short (stage 5: the side view is the rig's weak view).
```

New:

```
- A walker drawn with `turned: true` (stage 7) may be filmed from the side and from three quarters behind. A walker without
  it: from in front or from behind, and from the side only when the wall he passes is the point, and short.
```

**12. `.claude/skills/shot-design/SKILL.md`, line 318 to 319** (NEW)

Old:

```
The people are flat cards: from the side the rig is weak, round a person never more than
15 degrees.
```

New:

```
A person drawn without `turned=` is a flat card: from the side he is weak, and the camera goes round him
15 degrees at most.
```

**13. `.claude/skills/staging-logic/SKILL.md`, line 179** (lead 11)

Old:

```
- The 2D people face the camera or turn their backs. Lying round a table at a meal is not built, and turned bodies wait for the owner's yes.
```

New:

```
- In a new video a person can face any way (`turned=`, stage 7). People in armour, vestments or modern clothes still face the camera or turn their backs. Lying round a table at a meal is not built.
```

**14. `.claude/skills/animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md`, line 146 to 147** (NEW)

Old:

```
A true profile view would need its own head drawing — never fake
  it with a bump on the 3/4 head.
```

New:

```
A true profile comes with `turned="right"` or `"left"` (stage 7, new videos). Never
  fake it with a bump on the 3/4 head.
```

**15. `docs/rules/UPGRADES_2026-12.md`, line 252** (NEW)

Old:

```
TRUE TURNAROUND (Ultra T05 part 1, 2026-12-18, opt-in, waiting for the owner's yes)
```

New:

```
TRUE TURNAROUND (Ultra T05 part 1, 2026-12-18, stays OFF; since 2026-12-26 new videos use `turned=`, RULES_CURRENT "Added 2026-12-26 (stage 7)")
```

**16. `docs/rules/UPGRADES_2026-12.md`, line 301** (NEW)

Old:

```
Side and three-quarter walking needs the yes for `yaw`.
```

New:

```
Side and three-quarter walking: `turned: true` (stage 7, 2026-12-26).
```

**17. `CLAUDE.md`, line 178 to 179** (lead 12, first half)

Old:

```
turned views
(`yaw`) ·
```

New:

```
the FIRST turned views
(`yaw`) ·
```

**18. `CLAUDE.md`, line 181** (lead 12, second half)

Old:

```
LOOK needs a sample sheet and his yes.
```

New:

```
LOOK needs a sample sheet and his yes. **Turned views are allowed in new videos since 2026-12-26:** `turned=` on `LampRig`, at 0 to 38, 75 to 100
and 140 to 180 degrees, in a medium or wide shot, for a short time (skill apostolic-shorts, "Turned views").
```

Lines that look old and are still right: `face-acting/references/STORY_BEATS_AND_CONVERSATION.md:85` (nothing may stick out past the edge
of a turned face), and every `yaw` that means the angle of the CAMERA in the shot-design files. In `docs/RULES_CURRENT.md` the older
lines are named as beaten in the stage 7 section.

What I changed in the lead's skill text, and why: the rests at 9 to 14 and 152 to 158 were missing; the braid, the bald man, the veil
past 95, `armsBehind` and the arm gestures from the side were missing; the counts were from before the last drawing; the inner headings
did not fit the tool.

## 9. The answers, word for word

### Single stills of the final drawing (last01 to last10)

Key (the viewers did not see it):

```
last01: bare at 34
last02: christ at 180
last03: man at 90
last04: veil at 90
last05: old at 34
last06: hair at 160
last07: christ at 20
last08: child at 160
last09: christ at 90
last10: man at 160
```

**last01.png**
1. Three-quarter view, turned to the right of the picture.
2. Standing still. The near arm is bent with the hand in front of the hip; it holds nothing.
3. Yes. The beard is lopsided: a thick dark mass on the near jaw, then a mostly bare chin, so it looks like a strap slipped to one side. The hair on the far side hangs down like a separate flap. The head sits on the collar with almost no neck. The lower legs are straight posts with a line at the ankle, a little doll-like.

**last02.png**
1. Directly away from us (back view).
2. Standing still, arms hanging.
3. Yes. The hair is in two pieces: a smooth egg for the head, then a narrower slab below, with a visible step and broken outline on both sides at neck height. It looks like a helmet with a cloth attached. The bottom edge is a stiff zigzag. On the left shoulder the red sleeve fades into a blurry smudge beside the hair. The arms look like stuck-on tubes.

**last03.png**
1. Side view, facing right.
2. Standing still, near arm slightly forward, hand open and empty.
3. Yes. The moustache and mouth are a small tangled curl; I cannot read a mouth. The beard is a flat slab stuck on the jaw. The hair ends in a hard diagonal behind the ear with a bare skin patch below it, like a cap. The short sleeve's outlines stop in mid-cloth, so the arm looks pinned on. The white beads and tassel hang from nothing. Only one foot shows.

**last04.png**
1. Side view, facing right.
2. Standing still, arm down, mostly under the veil.
3. Yes. The veil is a stiff, flat board, with no shoulder or arm shape under it. The hand pokes out below its edge with no visible wrist or sleeve, so it looks unattached. There is a small black wedge and a loose-looking scrap of cloth at the forehead, where the veil does not join cleanly. The jaw is flat underneath and no neck shows. Only one foot shows. The face itself is fine.

**last05.png**
1. Three-quarter view, turned to the right.
2. Standing still, arms hanging.
3. Yes. The white hair on the far side is a hard strip with a square-cut bottom, stuck over the edge of the face beside the eye. The near-side hair is a thin spike above the ear and another sharp spike below it. A small loop sits on top of the bald head like a knob. The beads hang by the hand, attached to nothing. The far arm is a thin sliver. The face and hand look fine.

**last06.png**
1. Away from us, turned slightly to the right.
2. Standing still. The left arm is bent with the hand near the hip; the right arm hangs.
3. Yes. The head is a round ball and the long hair is a separate slab under it, shifted to the left. There is a notch in the outline on the left, and on the right the ball cuts in sharply. Both shoulders have blurry smudges where sleeve meets hair or back. The hair ends in a stiff zigzag. The bent left arm looks posed for no reason.

**last07.png**
1. Three-quarter view, turned slightly to the right.
2. Standing still, arms hanging, looking to the right.
3. Yes, mostly the hair. The locks on both sides start with a hard step at about eye or cheek height, as if separate pieces were clipped onto the hair above. The parting is a small open notch in the top outline. The near shoulder cloth is a stiff cap with an outline that stops in mid-cloth. The stare is a little blank. The face, beard and hands otherwise look fine.

**last08.png**
1. Away from us, turned slightly to the right.
2. Standing still, arms hanging. It looks like a child.
3. Yes. The head is a smooth dark egg, like a helmet, with no hair edge or nape. A thin crescent of skin shows under it, and it sits on the shoulders with no neck. The right ear is stuck flat on top of the hair. The head looks too heavy for the small body, even for this style. The legs are straight pegs with a line at the ankle, like a doll's.

**last09.png**
1. Side view, facing right.
2. Standing still, near arm slightly forward, hand open and empty.
3. Yes. The long hair is one flat slab that ends in a single point behind the back, like a hood or board. No ear shows. The beard is a separate rounded lump hanging off the jaw, and the moustache and mouth are a small unclear curl. A small skin patch and messy lines show where the neck meets the collar. The upper sleeve's outlines stop in mid-cloth. Only one foot shows.

**last10.png**
1. Away from us, turned slightly to the right.
2. Standing still, arms hanging.
3. Yes. The head is a smooth dark egg, like a helmet, with a thin skin crescent under it and no real neck, so it looks set on top of the body. The right ear is stuck flat on the hair. The right shoulder cloth is a stiff cap, like a piece of armour. The beads hang at the edge of the robe, attached to nothing. The arms are stiff and nearly mirrored. The hands and the diagonal cloth look fine.

### Single stills, first ten (one01 to one10), and the key of the nine pairs (two01 to two09)

Key (the viewers did not see it):

```
one01: christ at 30
one02: old at 180
one03: hair at 90
one04: man at 34
one05: christ at 160
one06: child at 90
one07: veil at 30
one08: bare at 160
one09: christ at 90
one10: girl at 34
two01: christ at 90: new = A
two02: man at 135: new = A
two03: bare at 60: new = B
two04: christ at 180: new = B
two05: old at 135: new = B
two06: hair at 160: new = A
two07: man at 90: new = A
two08: child at 34: new = A
two09: veil at 90: new = B
```

**one01.png**
1. Three-quarter view, turned to the right of the picture.
2. Standing still, arms hanging. A long-haired, bearded man.
3. Yes. The two side locks of hair look like separate pieces stuck on: there is a hard step at ear height where each one starts, and they end in jagged points. The near sleeve is a stiff bent tube coming out of a cape-like flap, a bit like a doll's arm. The far arm is a thin strip pressed to the body. The robe is a stiff bell with only the shoe tips showing. The face is fine.

**one02.png**
1. Away from us, back view (I had to work this out).
2. Standing still, arms hanging, elbows slightly out.
3. Yes, strongly. At first sight it is a front view of a man with no face: a blank skin egg with a big white beard. The white hair at the back of the head has a beard's shape and place. The head has no neck and sits on the body like an egg. There is a dark smudge at the left armpit, and the left shoulder outline is broken and lumpy. The right shoulder cap looks like a separate plate. The left arm is bent like a jointed puppet's.

**one03.png**
1. Exact side view, facing right.
2. Standing still, arm hanging. A long-haired person in a grey robe.
3. Yes. The hair is like a helmet: a smooth shell, then a step at the neck and a flat plank ending in a point down the back. A small dark wedge of hair sits oddly on the forehead. There is almost no neck, and the jaw is a flat line resting on the robe. The arm looks laid on top of the body, with no real shoulder and blurry line ends at the top. The body is a narrow column with only one foot showing.

**one04.png**
1. Three-quarter view, turned to the right.
2. Standing still, arms hanging. A black-bearded man with a belt and a tassel.
3. Some things. The near shoulder cap is a separate plate that sits beside the body, so the arm looks hung on like a puppet's. The far arm is a thin sliver. The beard is one big flat slab with two pale lines. The hair on the right side bulges out past the face, and there is no ear there. The tassel floats on the skirt, not hanging from anything. The face and near hand are fine.

**one05.png**
1. Away from us, back view. Clear at once.
2. Standing still, arms hanging. A long-haired person in a blue and red robe.
3. Yes. The hair has a notch and a step at the left where the round head part meets the hanging part, so it looks like two pieces. The hanging hair is pushed to the left and cut in a zigzag. The left shoulder has a blurry dark smudge where red meets hair, and that arm looks stuck on. Both arms are straight, stiff tubes, like a doll's. The right shoulder flap looks like a plate.

**one06.png**
1. Exact side view, facing right.
2. Standing still, arm hanging. A child in a short tunic.
3. Yes. Only one leg shows, so the child seems to stand on one thin peg. The large head sits straight on the body with no neck, tipping forward past the chest. The jaw is a long flat shelf, and bare skin runs far back under the hair to the back of the head. The ear sits quite far back. The arm is laid on the body with open lines at the top and no shoulder. The bump of hair on top looks like a lid.

**one07.png**
1. Three-quarter view, turned to the right.
2. Standing still with a small smile, arms hanging. A woman in a blue head cloth.
3. Small things. The right end of the head cloth has a hard line and a step, so its lower part looks like a separate tab hung on. The left end is a stiff board that covers the arm; the hand comes out from under it, so the arm is hard to follow. The far arm is a thin sliver. The mouth is a small thick mark, set toward the right. Otherwise the most natural of the robed figures.

**one08.png**
1. Away from us, back view, very slightly turned. Clear at once.
2. Standing still, arms hanging, right elbow bent out. A child or short man in a tunic.
3. Yes. The head is a ball resting on the body with no neck; a thin crescent of skin under the hair looks like a gap. Dark blurry smudges at both armpits look like drawing errors. The short sleeves are puffy caps with the arms pushed into them, like a doll's. The legs are straight pegs with a line round each ankle. The two ears differ in size: left a sliver, right full.

**one09.png**
1. Exact side view, facing right.
2. Standing still, arm hanging. A long-haired, bearded man.
3. Yes. The beard is a rounded lump that sticks forward and hangs from the jaw like a stuck-on bag. The moustache is a small separate piece, and the mouth is nearly lost, with a pale spot there. The hair is a helmet, with a step at the neck and a flat pointed plank behind. A wedge of hair sits on the forehead. The nose is very pointed. The sleeve comes out of a flap like a puppet's arm. Only one foot shows.

**one10.png**
1. Three-quarter view, turned to the right.
2. Standing still, small smile, arms hanging. A girl with a braid.
3. Yes. The braid is not joined to the hair: it starts with a flat cut top just below the hair on the right and hangs in the air beside the face, clear of the shoulder. The hair on the left ends in a blunt lump with a sharp point across the cheek, like a cap. The far eyebrow is almost gone, only a dot. There is a dark smudge at the near armpit. The far arm barely shows. There is no neck.

### Old turned body beside the new one (two01 to two09)

**two01.png**
1. Clearer: A, slightly. Both clearly face right, but A has a readable shoulder and body under the robe.
2. Better: A. The arm comes out of a sleeve, and head, beard and body all agree on a side view.
3. Worst fault of A: the hair is lumpy, with a notch at the back and a hard pointed tail, and the neck/collar join is messy. Worst fault of B: the arm is a tube with a round top stuck over the hair, not joined to any shoulder. (B also has a front-view moustache on a side face and a hair spike sticking out over the forehead.)

**two02.png**
1. Clearer: A, slightly. Both read as turned away to the right; A's two arms and overlapping robe make the turn easier to follow.
2. Better: A. The hair covers the back of the head properly and the near arm sits in a sleeve.
3. Worst fault of A: the head is a smooth egg with an ear stuck on it, and a strip of bare skin where the jaw should be, so it looks faceless. Worst fault of B: a big bare skin area under the hair looks like a blank face with no features. (B also has stray hair spikes and a stuck-on arm.)

**two03.png**
1. Clearer: B, slightly. Both face right; B's feet also point right, while A's feet look nearly front-on.
2. Better: B. The sleeve joins the shoulder, the legs have believable thickness and the hair is clean.
3. Worst fault of A: the near arm is broken at the shoulder; the sleeve is a loose box with bare skin showing above it. (Also stick-thin legs.) Worst fault of B: the far hand is only a few finger bits poking out from behind the tunic, which looks like a mistake.

**two04.png**
1. Clearer: the same. Both are plainly seen from behind.
2. Better: B, narrowly. It has one clean head shape and the robe drapes over one shoulder, though it has its own errors.
3. Worst fault of A: the hair looks like a second wig or hood laid over a wider one, with odd bulges on both sides. (The arms are also round-topped tubes pasted on.) Worst fault of B: the hair has a visible break at neck height, with a gap in the outline, and there are blurry smudges where the hair meets the shoulders.

**two05.png**
1. Clearer: B. Both read as turned away to the right, but A's white band makes the head confusing.
2. Better: B. The white hair looks like hair around a bald head, and the arm sits in a sleeve.
3. Worst fault of A: the hair is a flat white strip that looks like a bandage or blindfold, with skin below it, so the head reads as a blank face. (Also a stray bump on top and loose white slivers.) Worst fault of B: the white hair hangs low like a face mask or beard, so for a moment it looks like a face with no eyes.

**two06.png**
1. Clearer: A. Back view with both arms visible; B is mostly a block of hair with one arm.
2. Better: A. It has a recognisable head, shoulders and two arms.
3. Worst fault of A: the hair is pinched in and shifted to the left below the head, with a jagged notch in the outline, and the shoulder joins are smudged. Worst fault of B: the hair is made of separate slabs that do not join, with side pieces sticking out and a spike on top. (The one arm is pasted over the hair.)

**two07.png**
1. Clearer: A. Both face right, but A is a consistent side view; B mixes a side outline with a front-view mouth.
2. Better: A. Head, beard, sleeve and robe fit together.
3. Worst fault of A: the over-sleeve is a boxy flap whose top edges fade out, so it does not quite join the shoulder. Worst fault of B: the arm is a round-topped tube stuck on the front of the chest. (Also a front-on moustache, a loose hair spike behind the neck and tassels cut in half at the robe's edges.)

**two08.png**
1. Clearer: A, slightly. Both face three-quarters right; A's feet and body turn agree a little better with the head.
2. Better: A, by a small margin. The differences are small; B has more stray bits.
3. Worst fault of A: a black smudge at the near armpit, where the arm line stops suddenly. (The far arm is also almost hidden, leaving a sliver of hand.) Worst fault of B: the far cheek blush spills outside the face outline. (Also a stray black spike under the ear and a smudge at the armpit.)

**two09.png**
1. Clearer: the same for direction, both face right. A shows the arm a little better; B has the cleaner face.
2. Better: B, slightly. The profile is clean, with the mouth on the edge of the face where it belongs.
3. Worst fault of A: the mouth is a small dark mark on the cheek separate from the lips in the outline, so it seems to have two mouths. (Also a dark shadow stripe down the face and a veil point sticking out at the forehead.) Worst fault of B: the arm is hidden by the veil, so a hand pokes out from under the cloth with no arm visible.

### My first repairs, before and after (r01 to r10)

Key (the viewers did not see it):

```
r01 old160: repaired = B
r02 christ15: repaired = B
r03 bare90: repaired = B
r04 hair90: repaired = A
r05 man90: repaired = A
r06 bare34: repaired = B
r07 christ90: repaired = B
r08 girl38: repaired = B
r09 old8: repaired = A
r10 child90: repaired = B
```

**r01.png** (seen from behind)
1. In A the left arm is cut by a long black vertical spike, sits behind the body and has no hand. In B the arm is whole, lies in front of the body, and has a cuff and a hand.
2. B is better: its arm reads as a real arm, while A's looks like a drawing error.
3. Worst fault of A: the black spike running down the left arm to below the belt, with the hand missing. Worst fault of B: a smudgy, blurred black mark at the left armpit where the outline breaks off. The bent arm also looks odd from behind.

**r02.png**
1. The blue cloth on the near shoulder. In A it is a tiny cap; in B it is a longer, wider sleeve reaching almost to the elbow. I see no other difference.
2. B is better: the cloth reads as a garment draped over the arm, while A's looks like a stuck-on scrap.
3. Worst of A: the small puffed blue cap sits on the red arm like a doll's joint cover, cut off from the robe. Worst of B: the sleeve is a stiff, flared bell with a hard corner sticking out at the left, and it does not flow into the robe.

**r03.png** (side view, short tunic)
1. A's beard juts forward to a sharp point with a thin stray spike at the tip; B's beard is short and rounded at the chin. A also shows a pale round disc on the shoulder; in B it is mostly blended away.
2. B is better: clean chin edge and a calmer shoulder.
3. Worst fault of A: the torn-looking beard tip with the loose spike. Worst fault of B: the sleeve outline fades out before the shoulder, so the short sleeve looks stuck onto the chest.

**r04.png**
1. The top of the near shoulder. In A it fades into the dress and the shadow under the chin. In B a pale round disc shows on top of that shadow. B also seems to have a very faint pink tint by the nose.
2. A is better: the shoulder belongs to the dress, while B's disc looks like a ball joint.
3. Worst of A: the arm's thick outlines fade out abruptly at the shoulder, so the arm looks laid on the body. Worst of B: the pale round patch at the shoulder looks like a puppet joint or a layering mistake.

**r05.png** (side view, long beard, blue under-sleeve)
1. Only the shoulder differs. In A the sleeve top melts into the robe under the neck shadow. In B a pale, rounded sleeve cap sits on top, covering part of the shadow and the blue cloth edge.
2. A is slightly better: the shoulder joins the body, while B's cap looks pasted on.
3. Worst fault of A: the sleeve's side lines fade to nothing, so the shoulder has no clear shape. Worst fault of B: the pale cap with no outline at the top, cutting across the shadow like a sticker.

**r06.png**
1. The beard on the far side of the jaw. In A a dark pointed spike sticks out past the face at the lower right, with a thin pale line on it. In B the beard follows the jaw and ends cleanly. The shoulders, arms and hands look the same.
2. B is clearly better: the jaw and beard make one clean shape.
3. Worst of A: the beard spike pokes into empty air like a thorn and is an obvious drawing error. Worst of B: a dark smudge at the near armpit, where the sleeve line ends in a blur (A has it too).

**r07.png** (side view, long hair, blue robe)
1. A very small difference at the shoulder. In A a lighter blue rounded sleeve cap shows against the neck shadow. In B the shadow runs across it and the sleeve top blends into the robe.
2. B is slightly better: the shoulder looks like part of the body. At normal size it is almost no difference.
3. Worst fault of A: the lighter shoulder patch looks like a separate piece laid on. Worst fault of B: the sleeve outlines stop abruptly in mid-cloth below the shoulder. In both, the lower hair is a stiff slab with a hard step at the back of the head.

**r08.png**
1. The far cheek. In A the pink blush spills over the black hair as a see-through brownish-pink patch beside the far eye. In B that patch is gone. The rest looks the same.
2. B is better: the hair edge is clean and nothing shows through.
3. Worst of A: the blush is painted on top of the hair, a plain layering mistake. Worst of B: the far eye is a thin sliver cut off by the hair, so it looks like a leftover scrap (A has it too).

**r09.png** (front view, old man)
1. A has two whole arms with two hands and clean cream shoulders. B has a jagged brown patch on the left shoulder. Its right arm is behind the body, cut by a black vertical line, with no hand.
2. A is clearly better: B is visibly broken in two places.
3. Worst fault of A: the arms are stiff and tube-like, and the right one bends at a sharp elbow. Worst fault of B: the missing right hand with the black spike down that arm. The torn brown patch poking out of the left shoulder is nearly as bad.

**r10.png**
1. Two things. At the near shoulder, A has a pale round disc over the neck shadow, while B's shoulder top blends in softly. At the nose, A has a pink patch and a dark reddish smear under the tip; B's nose is clean.
2. B is better: the shoulder joins the tunic and the nose has no stain.
3. Worst of A: the reddish-brown smear under the nose looks like a nosebleed or dirt, with the ball-like shoulder disc close behind. Worst of B: the arm's outlines still fade out before the shoulder, so the arm looks laid on top of the tunic.

### My second repairs, before and after (v01 to v08)

Key (the viewers did not see it):

```
v01: christ at 160: second repair = A
v02: old at 180: second repair = B
v03: bare at 160: second repair = B
v04: child at 34: second repair = A
v05: hair at 90: second repair = A
v06: old at 135: second repair = B
v07: hair at 160: second repair = A
v08: man at 20: second repair = A
```

I judged these by eye at the size supplied, with no zoom. Where a difference is tiny, I say so.

**v01.png**
1. The difference is where the head meets the hanging hair. On the left, A has a small square step in the outline; B has a pale nick where the outline breaks. On the right, A has a small dark spur; B runs smoothly into the neck.
2. A, very slightly. Its outline stays closed, while B's nick looks like a hole. B's right side is cleaner.
3. Worst of A: the hair looks like a separate piece stuck under an egg-shaped head, with a step at the join. Worst of B: the broken outline on the left. In both, the left shoulder smears blurrily into the hair.

**v02.png**
1. A's bald patch dips far down the back of the head, leaving a low bowl of white hair. B's hair starts higher, in a nearly level line, with more strands. A's left armpit line ends in a blur; B's ends in a sharper point.
2. B, clearly. It reads more like a bald man's ring of hair.
3. Worst of A: the white shape looks like a beard or face mask on a blank face. Worst of B: the hair is still a flat band with a hard, straight top edge, a bit like a mask.

**v03.png**
1. Only the armpits differ. A's lines end in fuzzy dark smudges; B's end in short, sharp points.
2. B, slightly. Crisp ends match the rest of the ink; A's look like dirt.
3. Worst of A: the blurry black smudges at both armpits. Worst of B: the armpit marks are still thick little hooks that stop abruptly on the shirt. In both, the strip of skin under the hair looks like the edge of a cap.

**v04.png**
1. Only the near armpit differs. A's line ends in a small sharp tip; B's ends in a soft blur. It is tiny.
2. A, barely. The clean tip fits the line style; most people would see no difference.
3. Worst of A: the armpit line ends in a small barb in the middle of the shirt. Worst of B: the same line ends in a smudge. In both, the far arm is a thin sliver.

**v05.png**
1. The tops of the two sleeve lines differ. A's stop hard, with small barbs; B's fade out softly.
2. B, slightly. The arm seems to grow out of the shoulder, while A's looks cut off and stuck on. B's fade is a bit blurry for this style.
3. Worst of A: the sleeve lines stop dead with hooked ends, so there is no real shoulder. Worst of B: the smoky ends of the sleeve lines, and still no shoulder shape. In both, the hair hangs as a stiff slab with a step at the back of the head.

**v06.png**
1. A's hair edge sags low across the back of the head and meets the bottom of the ear. B's is higher and flatter and meets the ear about halfway. The line end by the near sleeve also looks slightly crisper in B.
2. B, slightly. There is more hair and it sits more naturally at the ear.
3. Worst of A: the low white shape looks like a chin mask or sling. Worst of B: it still looks like a mask. In both, a bare strip of skin under the hair and a separate white patch at the far left make the head hard to understand.

**v07.png**
1. Where the head meets the hanging hair on the left, A has a small square step; B has a sharp spike with a pale nick. On the right, A has a small notch; B is smooth. The right armpit is a dark mark in A and a softer grey smear in B.
2. A, very slightly. Its left outline is less broken, though B is better on the right.
3. Worst of A: the step and notch make the hair look like two pieces joined together. Worst of B: the spike and gap in the left outline look like a drawing error. In both, the left shoulder blurs into the hair.

**v08.png**
1. I can see no difference in the hair, head outline, shoulders or armpits.
2. No difference.
3. Worst of A: the beard is a huge, flat, near-black slab that hides the neck and chest, with jagged bits sticking out on the right side. Worst of B: exactly the same.
