# 06: Backgrounds, objects and every shot: the report of stage 6

> **Checked on 2026-12-26 by an independent checker: `06_verify.md`.** The checker drew again: the Babylon cap, the Philistine
> headdress, the sealed stone, the fire's foot, the niche's colours and the hanging cord. Where this page and that one differ,
> that one is right. Lines the checker changed here are marked (checker).

Written 2026-12-26 by the lead of stage 6. For the owner. Plain words. Nothing in a finished video was changed.

## 1. The honest answer first

You asked that "no shot looks crappy, unrealistic or unable to be made out or understood".

- **That is not reached.** I built six of the worst shots again with the new pieces. A fresh viewer looked at each one.
  **Not one of the six passed, in two tries.**
- **What did work:** every fresh viewer could say who is in the picture and what happens. The king at the sealed den, the
  servant who fills the jar, the father and the bag: all were understood. So "unable to be understood" is much better.
- **What did not work:** every viewer still named 5 to 8 faults. About half are the flat people (not this stage). The
  other half are mine: a stone nobody could name, a fire that looks cut out, a lamp too small to read.
- The new check for drafts is weak. It finds a floor that flashes and a wrong helmet. It misses most of what an eye finds.
- The pass over your finished videos is real and useful: 224 shots looked at, one by one. See section 2.

So this stage gives you: a true list of what is wrong today, some better pieces for new videos, and proof that the
pieces alone do not make a shot good. The biggest thing left is the people themselves.

## 2. The pass over every shot

- 10 finished videos with a final file on this PC. 224 shots. Each looked at in still frames by a helper.
- The marks: **3 GOOD, 102 FINE, 104 WEAK, 15 BAD.** Weak or bad: 119 of 224, that is 53 %.
- I looked again at 15 rows at full size. Every fact was true. 10 marks stayed. 5 became one step kinder.
- (checker) "The marks are strict" stood here. That was too much. A helper who had not seen the marks looked at 24 shots: 13 the
  same, 4 one step kinder, 7 one step STRICTER. So 53 % is an estimate, not an upper figure.
- The faults that come most often (shots touched): a bare background 97, words on the thing the line is about 85, flat
  people 80, wrong physics 76, a thing that floats, sinks or passes through 50, a held thing that cannot be made out 49,
  a wrong shadow 49, something in a zone the phone covers 49.
- One cause does a lot of harm: in Furnace the floor flashes in 11 of 24 shots. In its code the ground and the paving
  have their tops at one height (`src/furnace/FurnaceWorld.tsx`, lines 123 and 124). (checker) Now proven on a copy: the same
  two-second clip fails the flicker check as it is (14 flashes, up to 25 % of the picture) and passes with the ground 2 cm lower.
- **Flat people: 80 of 224 shots (36 %), in all ten videos.** This was not mine to repair. It is counted as its own kind.
- 11 older videos have no final file on this PC. Nobody looked at them.
- The full page: `06_WORLD_DIAGNOSIS.md`. Every row: `06_rows/<video>.json`. The frames: `out/characters/stage6/shots/`.
- **Your list: `06_FINISHED_VIDEOS_LIST.md`.** It names what a viewer would notice, video by video, and says for each
  whether a re-render is worth it. Nothing on it was repaired. Three have the most to gain: Furnace, Cana, Daniel.

## 3. What was already good

- The subject is found at once in 184 of 224 shots.
- Some sets are rich and right: the harbour of Myra, the Temple court, the camp in Goliath, the hill town in Wise Men.
- The teaching pictures work: the verse cards, the six jars full of wine, HE GOT UP three times.
- Light is strong where it was planned: the shaft of light in the pit, the moonbeam on the gold.
- Small true physics exist already: the bag in Nicholas falls, hops once and lies still.
- The good shots have three things: things that belong in the place, one planned light, nothing on top of the subject.

## 4. What I built (all of it opt-in, for new videos only)

**Object physics** (`src/engine/physics/WorldMotion.ts`, drawn with `src/engine/world/WorldFx.tsx`):
- Water that pours: it leaves the lip, falls in a curve, lands in a ring, and the level rises.
- Fire that is born at its foot, rises and breaks off. Smoke with soft puffs. A lamp flame that is nearly still.
- A heavy thing that is set down: it slows, the shadow closes, a round foot rocks once.
- A thing that hangs: it swings as fast as its cord is long.

**Set pieces** (`src/engine/sets/KitWorld.tsx`):
- A real niche in the wall with a lamp in it (`DeepNiche`). Use it lit only.
- Window light on a floor in the shape of the window (`LightPatch`).
- One number for "two surfaces never at one height": 2 cm (`APART`).
- The Synagogue set has two floors at one height too, and an option to part them: `opts={{floorApart: 1}}`. (checker) It is not
  needed: three moving clips of that set do not flash, with or without it. Both floors have the same colour there.

**Period pieces:**
- Three headdresses for a person (`src/characters/Person.tsx`): the pointed cap of a king of Babylon, the crown of a king
  of Persia, the ribbed Philistine headdress. Nobody wears one unless a new cast asks for it.
- Three kit cards (`src/props/kit/PropCards.ts`): a round shield, a plain bronze cap, a clay drinking bowl.
- Where they come from, and how sure each is: the table below.

| Piece | In one sentence | How sure | Source |
|---|---|---|---|
| `head: 'babylonCap'` | a tall pointed cap with a small tip (drawn again by the checker) | shape A (stele of Nabonidus, British Museum 90837), size, colour and ribbon C | Reade, https://journal.fi/store/article/view/52465/16275 ; the Tower of Babel stele, https://www.schoyencollection.com/history-collection-introduction/babylonian-history-collection/tower-babel-stele-ms-2063 |
| `head: 'persianCrown'` | a gold band with stepped battlements and rosettes | shape A (Darius at Behistun), size C | Araujo, https://periodicos.pucpr.br/pistispraxis/article/download/33033/27798/84777 |
| `head: 'featherBand'` | a closed brush of thin upright ribs on a patterned band (drawn again by the checker) | shape A (the captives at Medinet Habu), height and colour C | https://ancmed.ulb.be/details.php?row=319 |
| `roundShield` | round, 60 cm, wood and hide | round: A; the size is my choice | https://library.biblicalarchaeology.org/images/bsba080402400ljpg/ |
| `bronzeCap` | a plain round bronze cap | C: the text gives no shape | 1 Samuel 17:5 and 17:38 |
| `drinkingBowl` | a small clay bowl, no handle, no stem | C: no measured clay cup was found | a stone cup of the time: https://ibiblio.org/expo/deadsea.scrolls.exhibit/Community/stone.html |
| the lamp in the niche | a small flat clay lamp, the flame at the tip of the nozzle | shape B | https://www.levantineceramics.org/wares/936-wheel-made-knife-pared-herodian-lamps |

- The stage itself looked at no real picture for the headdresses, the shield, the cap or the bowl. (checker) I looked at photos of
  the reliefs for the three headdresses. Not for the cap, the bowl and the shield.
- I made one reference board, for the lamp, at the very end (`out/refs/oil-lamp-roman-judea/sheet.jpg`). The size fits
  ours. The type does not: the board shows Roman lamps with pictures on them, not the plain lamp of a house in Judea.
  One picture on that board is Chinese and one shows an indecent scene. Please do not open that sheet unprepared.

**Numbers for a clear picture** (`src/engine/world/ClearGround.ts`): does a robe stand out from the wall, where is the
quiet area round a head, where may small things lie on a bare floor. It has a number test (20 checks). **No picture was
made with it.** It is unproven.

**The check for drafts** (`tools/qa_world.py`): six checks, one picture a shot. Section 7 says what it catches.

## 5. How to use it in one minute (a new video only)

1. Write the period in the cards: `ERA: <id>` (as before, from `python tools/era_card.py find "<story>"`).
2. Build with the pieces of section 4 where the story needs them. Six worked shots to copy from:
   `src/sheets/stage6/WorldStage6.tsx`.
3. Run the check on the draft:
   `python tools/qa_world.py check out/<video>_v1.mp4 --video <video> --probe out/qa/life/<Comp>_probe.json --json out/qa/world/<video>_world.json`
4. Read every line it prints as "look here". Then look at the picture yourself. The check is not a verdict.

The checklist shows two new steps, D3W and E2W. On a finished video both say "not used".

## 6. What to look at first

In `out/characters/stage6/sheets/` (each sheet: the old shot, the new shot, and a fresh viewer's own words):
1. `C_king_dawn.jpg`: the king at the den. The old one was marked BAD. The new one is understood, and nobody could name the stone.
2. `A_cana_fill.jpg`: the servant fills the jar. The water now leaves the jug and the level rises.
3. `D_furnace_fire.jpg`: the furnace. Look at the fire's foot: this is the "cut-out" a viewer named.
4. `B_night_room.jpg`, `E_elah_two.jpg`, `F_steward_bowl.jpg`.
5. `G_new_pieces.png`: the three headdresses and the three kit cards on one sheet. No fresh viewer saw this one.

In `out/characters/stage6/clips/` (old on top, new below):
1. `phys_pour.mp4`: water. 2. `phys_fire.mp4`: fire. 3. `phys_weight.mp4`: a jar set down and a bag that swings on its cord (its top half is "without" the new motion).
4. `shot_cana_fill.mp4` and `shot_furnace.mp4`: two of the six shots, moving.

The soft edge of the light kit is ON in all six shots. Every sheet says so.

## 7. What the checks catch and miss

`python tools/qa_world.py measure` compares the tool with the 224 shots marked by eye. As printed:

```
MEASURE: 224 shots of 10 finished videos, marked by eye on 2026-12-26 (GOOD 3, FINE 102, WEAK 104, BAD 15)
  "catches" = shots where the eye named that kind of fault and the check has a line. "false alarms" = shots the eye marked
  GOOD or FINE with no fault of that kind, where the check has a line anyway.
  EMPTY     catches 23 of 97 shots with the fault "empty"; false alarms on  3 of  66 clean GOOD or FINE shots
  DARK      catches  5 of 12 shots with the fault "muddy"; false alarms on  9 of 100 clean GOOD or FINE shots
  STANDOUT  catches  2 of  7 shots with the fault "figure_ground"; false alarms on  4 of  65 clean GOOD or FINE shots (only the 132 shots of the six videos that have a probe)
  ZONE      catches  4 of 21 shots with the fault "forbidden_zone"; false alarms on  7 of  55 clean GOOD or FINE shots (only the 132 shots of the six videos that have a probe)
  FLICKER   catches  9 of 13 shots with the fault "flicker"; false alarms on  4 of 103 clean GOOD or FINE shots
  ERA       scene code of 10 finished videos read with the era the pass wrote down: traps found in 4 (daniel80 (persia): 1; furnace (babylon): 1; goliath (judges_early_kings): 1; wisemen (roman_judea): 1)
  ALL       of the 119 shots marked WEAK or BAD, 44 have at least one line; so do 39 of the 105 shots marked GOOD or FINE
MEASURE: done. Read it plainly: these checks point at a small part of what an eye finds, and they also point at good shots. A line means LOOK.
```

In plain words:
- **It catches well:** a floor that flashes (9 of 13) and thirteen period traps that it knows by name (three added by the checker).
- **It catches poorly:** an empty place (23 of 97), a dark picture (5 of 12), a person who blends in (2 of 7), something in
  a covered zone (4 of 21).
- **It cannot see at all:** a thing that floats or passes through another, a held thing hidden by the hand, a shadow that
  reads as a second person, a wrong date, anything drawn by hand in a scene. Those are most of what the pass found.
- It also prints a line on 39 of the 105 good shots. So a line means "look", never "wrong".
- While I ran every command once, the period check called a far soldier's helmet in Goliath a Roman kit helmet. That was
  a false alarm. I repaired the check and added a test for it.
- On a finished video the tool only reports. It never fails one.

## 8. What the fresh eyes said

Twelve fresh helpers. Each saw ONE picture and got two questions: "What is in this picture? Is anything hard to make
out, unreal or wrong?" A picture passes only if the viewer names the subject and names no fault.

| Shot | Look 1 | Look 2 (after the one repair) | In the viewer's own words (look 2) |
|---|---|---|---|
| A, the servant fills the jar | fail, 6 faults | fail, 6 | "The water does not touch the jug: it starts in the air" (repaired after this look, seen by nobody) |
| B, the father and the bag at night | fail, 7 | fail, 7 | "The lamp is a vague brown lump, and its flame is nearly lost in the yellow." |
| C, the king at the sealed den | fail, 6 | fail, 8 | "I can't tell what the pale block is: parcel, chest, closed book or stone." |
| D, the furnace | fail, 8 | fail, 6 | "The fire looks like a flat cut-out, sliced off straight at the floor, with no fuel." |
| E, Goliath and his shield bearer | fail, 7 | fail, 7 | "The headdress is unclear: feathers, leaves or a paper crown." |
| F, the steward and the bowl | fail, 6 | fail, 5 | "The cup rests on the fingers of a flat hand, not gripped, so it looks ready to tip." |

- **0 of 6 passed, both times.** 40 faults in the first look, 39 in the second.
- All twelve named the subject. In the second look all six also said what happens.
- Of the 39 faults of the second look I count about 18 as the people themselves: "The ear sits too far forward, on the
  cheek", "The head is very large and sits on the body with no neck", "The legs are stiff, straight posts".
- About 21 are objects, place or light. Those are this stage's own and they are not solved.
- The rule was "repair once, then report as it is". I kept it. After the second look I changed two small things in shot A
  (the stream now starts at the jug's lip; the floor has one pattern). No fresh viewer has seen them.
- Every answer word for word: `out/characters/stage6/fresh/answers_round1.txt` and `answers_round2.txt`.

## 9. What I am not sure of

- **Whether the new shots are better than the old ones for a viewer.** (checker) A fresh AI viewer then saw all six pairs, not
  told which was new. The new one was clearer in 3 of 6 (servant, king, steward) and the better picture in 3 of 6 (room, king,
  steward; two of them narrowly). For the furnace and for Goliath the OLD shot won both times. So: not better as a whole.
- **My own six shots are plainer than the old ones.** In the repair I took things out, because each half-clear thing was
  read as a fault. But the pass says a bare background is the most common fault of all (97 shots). My own check warns
  EMPTY on two of my six pictures (the servant and the steward, both in the Cana room), and one fresh viewer wrote "The
  place is nearly empty, so I can't tell where he is." So this stage did not show how to make a place rich AND easy to
  read. It showed only that a plain place is understood.
- The fresh viewers were AI helpers. Each saw one still, with no sound and no motion. They were new helpers, but like
  every helper here they could read this project's rules file. They were not real viewers on a phone.
- The Synagogue floor option: (checker) tested, there is no flashing to stop.
- `ClearGround.ts`: numbers only, no picture.
- The period pieces: no measured object stands behind any size. The Philistine headdress is a century older than Goliath on the
  reliefs; on him it is a choice.
- The marks of the pass are one helper's judgement of one shot from still frames. Movement and sound were not judged.
- The pass says Joseph is "best left alone" because it is already up and holds viewers (70 % stayed). It also has 4 BAD
  shots, the most of any video. Both are true. You decide.
- The upload notes in your list come from `docs/joseph/stats.json`, `docs/goliath/stats.json` and (checker) for Christmas
  `docs/christmas/hook_plan.json`: "christmas_v4_final.mp4 (54.5 s, as uploaded 2026-12-16)".
- I did not run `qa_all.py` on the test clips. They are test pieces with no voice and no story, not video drafts.

## 10. Every check, as printed

(checker) These are the lines before the check. After the repairs two lines changed: `WORLD MOTION: PASS - 83 checks, 0 failed`
and `QA WORLD SELF-TEST: PASS - 47 checks`. Every line as it stands now, golden too: `06_verify.md`, section 2.

```
npx tsc --noEmit
    (prints nothing when it is clean; exit code 0)
node tools/qa_rig.mjs --self-test
    SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts
    ALL PASS: 110 passed, 0 failed
npx tsx tools/qa_shotlife.ts
    ALL PASS: 50 passed, 0 failed
npx tsx src/engine/face/qa_face.ts
    ALL PASS
npx tsx src/engine/physics/qa_truemotion.ts
    ALL PASS: 77 cases
PYTHONUTF8=1 python tools/qa_life.py --self-test
      SELF-TEST: PASS, 26 of 26
PYTHONUTF8=1 python tools/qa_mouth.py --self-test
    SELF-TEST: PASS, 17 cases
PYTHONUTF8=1 python tools/qa_truemotion.py --self-test
    SELF-TEST: PASS
PYTHONUTF8=1 python tools/mouth_track.py --self-test
    SELF-TEST: PASS
PYTHONUTF8=1 python tools/picture_pick.py --self-test
    picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures
PYTHONUTF8=1 python tools/qa_story.py --self-test
    qa_story self-test: PASS  142 of 142 checks
npx tsx src/engine/camera/qa_recipes.ts
    qa_recipes: PASS: 76 checks passed, 0 failed
PYTHONUTF8=1 python tools/camera_pick.py --self-test
    camera_pick --self-test: PASS: 78 checks passed, 0 failed · 22 situations, 68 views
npx tsx tools/qa_camera_draft.ts --self-test
    qa_camera_draft --self-test: PASS: 38 checks passed, 0 failed
npx tsx src/sheets/stage5/qa_stage5.ts
    qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN
npx tsx src/engine/physics/qa_worldmotion.ts
    WORLD MOTION: PASS - 77 checks, 0 failed
npx tsx src/engine/world/qa_clearground.ts
    CLEAR GROUND: PASS - 20 checks, 0 failed
npx tsx src/sheets/stage6/qa_stage6.ts
    STAGE 6 SHOTS: PASS - 6 shots, every camera check ok, every held thing within reach
npx tsx tools/qa_props.ts
    RESULT: PASS - 30455 checks, 0 failed, 0 warnings
PYTHONUTF8=1 python tools/qa_world.py --self-test
    QA WORLD SELF-TEST: PASS - 37 checks
GL=angle node tools/qa_golden.mjs
    RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.5 min
```

The checklist: the old tool and the new tool were run on `nicholas --comp NicholasVideo`. The only difference is two new
lines, both "not used" (D3W and E2W).

```
60a61
>   not used D3W  Fire, water, a thing that hangs or is set down: from WorldMotion; a niche lamp and window light from KitWorld
73a75
>   not used E2W  World check: empty, dark, a person who blends in, zones, flicker, period
```

(checker) Repaired since: E2W now stays "not used" on a finished video, also when a result file lies there. Before:
a step shows DONE as soon as its result file exists. When I tried the world check on Nicholas with
the `--json` file in `out/qa/world/`, the checklist showed E2W as DONE for Nicholas. I moved my trial file away
(`out/characters/stage6/work/world_check_nicholas/`) and it shows "not used" again. The video itself never changed.

Golden's 2 skipped pictures are the fig tree video's background plates. They are not on this PC
(`public/figtree/plates/*.png`, not kept in git). Stage 1 reported the same two.

Golden is the proof that no finished video changed. It was started after my last edit of a code file.

## 11. Every file changed or created

**Existing files I edited** (all were clean before; copies from before are kept in the scratchpad folder `before/`):
- `src/characters/Person.tsx`: three new values of `head`, 102 new lines, one type line widened. Nothing else.
- `src/props/kit/PropCards.ts`: a new list `PROP_CARDS_WORLD` (3 cards). The 71 old cards and their sheet are untouched.
- `src/props/kit/PropArt.tsx`: takes in the three new drawings.
- `src/engine/sets/places/Synagogue.tsx`: the option `floorApart`.
- `src/Root.tsx`: ten test comps (`Stage6...`). Used by no video.
- `tools/qa_props.ts`: checks the new cards too.
- `tools/checklist.py` and `docs/BUILD_CHECKLIST.md`: steps D3W and E2W.
- `docs/RULES_CURRENT.md`: the section "Added 2026-12-25 (stage 6)".

**New code files:**
- `src/engine/physics/WorldMotion.ts`, `src/engine/physics/qa_worldmotion.ts`
- `src/engine/world/WorldFx.tsx`, `src/engine/world/ClearGround.ts`, `src/engine/world/qa_clearground.ts`
- `src/engine/sets/KitWorld.tsx`, `src/props/kit/ArtWorld.tsx`
- `src/sheets/stage6/Stage6Place.tsx`, `WorldStage6.tsx`, `PhysicsClips.tsx`, `PiecesSheet.tsx`, `qa_stage6.ts`
- `tools/qa_world.py`

**New pages** (all in `docs/research/CHARACTERS_2026-12/`):
- `06_WORLD_REPORT.md` (this page), `06_WORLD_DIAGNOSIS.md`, `06_WORLD_RESEARCH.md`, `06_FINISHED_VIDEOS_LIST.md`,
  `06_WORLD_STATE.md`
- `06_rows/` (ten files), `06_raw_shot_rows.md`, `06_raw_world_research.md`, `06_raw_kit_inventory.md`
- `06_skill_fixes/world.fix.txt`: six blocks of text for six files of four skills (object-truth, scene-detail,
  frame-critic, apostolic-shorts). **Prepared, not installed.**

**Not in git** (under `out/`): `out/characters/stage6/` (shots, stills, sheets, clips, fresh, work) and
`out/refs/oil-lamp-roman-judea/`.

Not touched: `Kit.tsx`, `PropKit.tsx`, `PropKitSheet.tsx`, every scene file of a finished video, `CLAUDE.md`, `.claude/`,
`public/`, `voiceover/`, `projects/`, `setup/`, `package-lock.json`. No commit was made.

## 12. What I left out, and why

- **The people.** Not this stage. 80 shots. The biggest thing left.
- **A thing that stands in front of a person and hides part of him.** People are drawn over the set. It needs a new way to
  cut a person's drawing. Too big for this stage. For now: use a flat kit prop, or keep the thing behind.
- **A hand that closes round a bowl, and a hand that shows on a shield.** Both were named twice. They belong to the hands.
- **Depth in the mouth of the big fire.** (checker) The bed of fuel is there now (`fuel="logs"`); the mouth is still a flat yellow.
- **A sealed stone everybody can name.** (checker) Drawn again. A fresh viewer said "a stone lid", but also "table, drum or cake".
- **A check for floating things.** It stays with the motion check of stage 3, which sees only marked things.
- **Trees for the valley of Elah, a shovel card, a sheet inside the prop kit's own sheet for the new cards.** Fewer things
  well, as the brief asked.
- **The stepped edge of shade on people.** It is the light kit's own. I switched its soft edge on and said so. It was still
  called jagged.
- **Any repair of a finished video.** By rule. The list is yours.
