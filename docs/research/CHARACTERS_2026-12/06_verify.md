**VERDICT: INSTALL WITH THESE CHANGES.** Use the physics, the Persian crown and the 2 cm rule in new videos. Keep the Babylon cap and the Philistine headdress off until the owner has seen them. Copy the pieces, not the six test shots: beside the old shots they are no better as a whole. The changes to code, tools, sheets and pages are made. Still to do by hand: the old skill lines in section 9 and the skill text `06_skill_fixes/world.APPROVED.fix.txt`.

# Stage 6 (backgrounds, objects, object physics, every shot): the independent check, 2026-12-26

The owner's aim was that no shot looks cheap or cannot be made out. **That is not reached.** The honest worth of this stage: a true
list of what is wrong in the finished videos, water, fire and weight that move truly, and a weak pointer tool. Nothing is proven with real viewers.

## 1. Finished videos: unchanged
- Every changed old file read line by line. No scene file of a finished video is among them.
- `Person.tsx`: three new `case` blocks and one type line. They run only for `babylonCap`, `persianCrown`, `featherBand`.
- `Synagogue.tsx`: without the option the ground is passed `y = 0`, which is also the default of `Ground`. Same picture.
- `PropCards.ts` / `PropArt.tsx`: the 71 old cards are untouched, only new ids are added. `Root.tsx`: ten test comps, nothing else.
- Checklist, old tool against new, on nicholas, baptism, furnace, goliath: only two new rows, both "not used" (D3W, E2W).
- Not from this stage and not touched by me: the changes in `package-lock.json` and `assets/LICENSES_polyhaven.txt`.
- **Golden, after my last edit under `src/`:** `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 12.0 min`

## 2. Every check, last line, after my last edit
| Check | Last line |
|---|---|
| `npx tsc --noEmit` | prints nothing, exit 0 |
| `node tools/qa_rig.mjs --self-test` | `SELF-TEST: PASS, 80 of 80 cases` |
| `npx tsx tools/qa_cast.ts` | `ALL PASS: 110 passed, 0 failed` |
| `npx tsx tools/qa_shotlife.ts` | `ALL PASS: 50 passed, 0 failed` |
| `npx tsx src/engine/face/qa_face.ts` | `ALL PASS` |
| `npx tsx src/engine/physics/qa_truemotion.ts` | `ALL PASS: 77 cases` |
| `python tools/qa_life.py --self-test` | `SELF-TEST: PASS, 26 of 26` |
| `python tools/qa_mouth.py --self-test` | `SELF-TEST: PASS, 17 cases` |
| `python tools/qa_truemotion.py --self-test` | `SELF-TEST: PASS` |
| `python tools/mouth_track.py --self-test` | `SELF-TEST: PASS` |
| `python tools/picture_pick.py --self-test` | `picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures` |
| `python tools/qa_story.py --self-test` | `qa_story self-test: PASS  142 of 142 checks` |
| `npx tsx src/engine/camera/qa_recipes.ts` | `qa_recipes: PASS: 76 checks passed, 0 failed` |
| `python tools/camera_pick.py --self-test` | `camera_pick --self-test: PASS: 78 checks passed, 0 failed · 22 situations, 68 views` |
| `npx tsx tools/qa_camera_draft.ts --self-test` | `qa_camera_draft --self-test: PASS: 38 checks passed, 0 failed` |
| `npx tsx src/sheets/stage5/qa_stage5.ts` | `qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN` |
| `npx tsx src/engine/physics/qa_worldmotion.ts` | `WORLD MOTION: PASS - 83 checks, 0 failed` |
| `npx tsx src/engine/world/qa_clearground.ts` | `CLEAR GROUND: PASS - 20 checks, 0 failed` |
| `npx tsx src/sheets/stage6/qa_stage6.ts` | `STAGE 6 SHOTS: PASS - 6 shots, every camera check ok, every held thing within reach` |
| `npx tsx tools/qa_props.ts` | `RESULT: PASS - 30455 checks, 0 failed, 0 warnings` |
| `python tools/qa_world.py --self-test` | `QA WORLD SELF-TEST: PASS - 47 checks` |
| `GL=angle node tools/qa_golden.mjs` | `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 12.0 min` |
| `python tools/qa_story.py` furnace, baptism, nicholas | 88, 96, 100, all PASS (as before) |

21 of 21 fast checks pass. The 2 pictures golden skips are the fig tree plates that are not on this PC (as before). No file under `src/` was changed after golden started.

## 3. What I broke, and what I repaired
| Where | What was wrong | Now |
|---|---|---|
| `WorldMotion.ts` | `smokeAt` at an endless time never came back (memory full). A vessel of radius 0, a weight below 0, a cord length that is no number gave non-numbers | guarded; 6 new self-test cases (83) |
| `WorldFx.tsx` | thin hairs beside the big fire (a short tongue folded over itself); the foot of the fire cut straight | hairs gone in the frames I looked at; new option `fuel="logs"` (logs and coals) |
| `PhysicsClips.tsx` | the KINK in the hanging cord: a fixed line was drawn above the point it swung from. A fault of the test clip, not of `swingAt` | one straight cord of 1 m from the top edge |
| `Stage6Place.tsx` | the sealed stone read as a parcel | a rough grey slab, a cord over the edge, a flat clay seal across the joint. (My first seal mark looked like a small cross, five centuries too early. I saw it and changed it to three wedges) |
| `KitWorld.tsx` | the back of the lamp niche was one flat bright yellow | darker, the light gathers at the flame. The lamp itself is still a small pale lump |
| `Person.tsx` | `featherBand` read as a feather bonnet or paper crown, `babylonCap` as a gnome | both drawn again from photos of the reliefs. Better, not solved (section 4) |
| `ClearGround.ts` | `standsOut` with no colours crashed | says "nothing to compare" |
| `qa_world.py` | a missing film or a wrong video name was not stopped with a clear word; a broken probe crashed it; an unknown era was skipped in silence; traps in comments were counted; `head: x ? 'crown' : ..` and `helm="roman"` were missed | `RESULT: NOT RUN` (exit 2), `INPUT` lines, comments skipped, three new traps by name (book with pages, glass, church cross). 47 self-tests. `measure` prints the same numbers as before |
| `checklist.py` | E2W said DONE on a finished video after a trial run | stays "not used" there |

**Physics, measured.** A 1 m pendulum swings in 2.006 s: exactly 2 pi sqrt(L/g). A stream from a lip 75 cm up lands after 0.366 s, as the
formula says, and it narrows as it speeds up. The set-down never goes through the table and slows to nothing. No `Math.random()`; one frame does not depend on another.

**Two floors at one height.** I copied the plain of Furnace and lowered the ground by 2 cm. As it is: `FLICKER: FAIL`, 14 flashes in 2 seconds,
up to 25 % of the picture. With 2 cm: `FLICKER: PASS`. So the cause in Furnace is **proven** (on a copy, one camera move).
**The Synagogue option does not help, because nothing flashes there:** three moving clips (bench, door, reader) pass with and without
`floorApart`, and the pixels that flash are the same to 0.001 %. Both floors have one colour there.

**The world check, by hand.** `measure` run twice by me: the report quotes it truly. On chosen pictures: EMPTY warns on `daniel80_s15`, marked
FINE (one flat area is 64 % of it), and says nothing on `baptism_s09` that an eye called empty. DARK warns first of all on `joseph_s10`, a night shot marked FINE that reads
well. FLICKER stayed silent on seven moving clips with no fault and found the one real fault. It never fails a finished video.

## 4. The verdict on each piece
USE = a new video should use it. AVAILABLE = works, unproven as a picture. DOUBTFUL = stays off. REMOVE = wrong.

| Piece | Verdict | When, or why |
|---|---|---|
| pour (`pourAt`, `fillAt`) | USE | whenever a liquid is seen leaving a lip. Clearly truer than the old strip |
| big fire (`RisingFire`) | USE | a hearth, furnace, torch. `fuel="logs"` where its foot is seen. Its mouth still needs depth |
| smoke (`smokeAt`) | AVAILABLE | soft and calm. A fresh viewer: "from nowhere clear". Start it at the fire |
| lamp flame | AVAILABLE | true (nearly still), but too small to carry a story |
| set-down (`setDownAt`) | USE | a heavy thing put down in view |
| swing (`swingAt`) | USE | a bag, a lamp, a censer. The pivot must be where the cord really hangs from |
| `DeepNiche` | AVAILABLE | lit only, never right behind a head (it could read as a halo). The lamp stays hard to read |
| `LightPatch` | AVAILABLE | truer in shape than a round spot, not proven better |
| `APART` (2 cm) | USE | always. Proven on the Furnace copy |
| `babylonCap` | DOUBTFUL | shape A (stele of Nabonidus), size, colour and ribbon C. Fresh viewer: "Fairly serious, but the cap hints at a wizard, gnome or garlic bulb". Settled by: the owner's look |
| `persianCrown` | USE | a king of Persia. Shape A (Darius at Behistun: band, rosettes, low stepped points, hair above), size C. "The clearest of the three" |
| `featherBand` | DOUBTFUL | shape A (captives at Medinet Habu), colour and height C. Now guessed as "Philistine", but also "a broom head or a cupcake case". Settled by: the owner's look, on a grown, stern soldier's face |
| `roundShield` | AVAILABLE | round: A (from the text of the sources, I did not see the relief of a shield). 60 cm: C. On an arm it hides the hand: let it stand on the ground or turn the man |
| `bronzeCap` | AVAILABLE | C: the text gives no shape. Plain, not silly |
| `drinkingBowl` | AVAILABLE | C. Clear at phone size. On a flat palm it "looks ready to tip" |
| Synagogue `floorApart` | DOUBTFUL | harmless and not needed: no flashing to stop. The advice to use it is taken out |
| `ClearGround.ts` | AVAILABLE | numbers only, no picture made with it |
| `qa_world.py` EMPTY | AVAILABLE | a reminder: 23 of 97 caught |
| DARK | DOUBTFUL | 5 of 12 caught, 9 false alarms in 100: it says more about nights than about mud |
| STANDOUT | DOUBTFUL | 2 of 7 caught, 4 false alarms in 65 |
| ZONE | DOUBTFUL | 4 of 21 caught. `qa_phone.py` stays the check for this |
| FLICKER | USE | 9 of 13 caught, and it proved the Furnace cause |
| ERA | USE | 13 traps by name. It cannot see what is drawn by hand |
| step D3W | USE | names the pieces |
| step E2W | USE | as a pointer: DONE means "was run", not "is good" |

DOUBTFUL checks still print: they only WARN and never fail a draft.

## 5. Are the new shots better than the old ones?
A fresh AI viewer saw the six pairs side by side, not told which was new. (Its first look at pair A had a wrong frame of the new shot by my
mistake; another fresh viewer saw the right one and answered the same.)

| Pair | Clearer | Better picture |
|---|---|---|
| A servant fills the jar | new | OLD |
| B room at night | OLD | new |
| C king at the den | new | new, narrowly |
| D furnace | OLD | OLD |
| E Goliath and bearer | OLD | OLD |
| F steward and bowl | new | new, narrowly |

New clearer 3 of 6, better picture 3 of 6. Another fresh viewer saw C, D and E alone after my repairs: **0 of 3 passed** (8, 9 and 9 faults).

On the coordinator's points: **agree** that 0 of 6 passed, that the new shots are plainer, that C read as a parcel, that the new man in B is built
badly (ear inside the face, mouth at the edge of the chin, no beard), that the shield hides the hand, that the giant is only a head taller, that the bowl lies on flat
fingers, that `phys_pour` and `phys_fire` are truly better. **Not agree, in part:** the niche in B stands clear of the head and does not read as a halo; and B as a whole was
preferred by the fresh viewer, for the warm lamp in the cool room. **New:** in D both men look as if they wave hello.

## 6. The marks of the pass
24 rows marked again, from all ten videos. Same mark: me 12, a helper who had seen no mark 13. One step kinder: 7 and 4. One step stricter: 5 and 7. Two steps
off: none. I had read the lists of GOOD and BAD before, so the helper's numbers count more. No false fact found in a row. "The marks are strict" was too much and is
taken out: a mark can be one step off either way. None of the 3 GOOD rows got a GOOD from either of us.

## 7. Is the owner's list true?
- **Christmas dates: TRUE.** In `out/christmas_v4_final.mp4` April (38.4 s), June (38.8 s) and September (39.4 s) plainly show a 31. November too, but the caption
  covers it: it is open for one frame at 40.0 s. Cause: `src/christmas/XmSets.tsx` line 372 draws 31 days for every month. The count of nine months is right.
- Furnace blinks: TRUE, cause proven (section 3). Furnace 0:32, Cana 0:21, Daniel 0:33, Christmas 0:45: TRUE, seen. Joseph 0:36: TRUE, the manger hangs and
  its shadow lies on the clothes. Wise Men 0:17: TRUE, the sleeve and hand cover one eye and part of the mouth.
- "Already up": Joseph and Goliath from their `stats.json`; Christmas from `docs/christmas/hook_plan.json` ("as uploaded 2026-12-16"). The report had said there was no such file.
- Corrected in the list: the line about strict marks, the cause of the blinking, November. The other lines I did not open again.

## 8. Still wrong, for the owner, and what to show
**Still wrong:** the flat people (80 of 224 shots) · a rich place that is also easy to read (not shown by any test shot) · a hand that closes round a bowl or shows on a
shield · the flat yellow mouth of the furnace · the lamp in the niche · the soft shade edge (`edge`) is still jagged, is ON in all six test shots and has no yes from the owner.

**Only the owner can decide:** the Babylon cap and the Philistine headdress, yes or no · the soft shade edge · whether Furnace is made again (if it is not up yet).

**Show first**
1. `out/characters/stage6/clips/phys_pour.mp4`: water now falls and the jar fills.
2. `out/characters/stage6/clips/phys_fire.mp4`: fire now rises instead of swaying.
3. `out/characters/stage6/clips/phys_weight.mp4`: a jar is put down with weight, a bag swings.
4. `docs/research/CHARACTERS_2026-12/06_FINISHED_VIDEOS_LIST.md`: what a viewer would notice in each finished video.
5. `out/characters/stage6/sheets/C_king_dawn.jpg`: the one pair where the new shot won twice.

**Do not show as progress**
- `D_furnace_fire.jpg` and `E_elah_two.jpg`: the old shots are better.
- `B_night_room.jpg`: the face is badly built. `A_cana_fill.jpg`, `F_steward_bowl.jpg`: clear but empty.
- `G_new_pieces.png`: only for the question "yes or no" about the two headdresses.
- `out/refs/oil-lamp-roman-judea/`: do not open. The stage says it holds an indecent picture. I did not open it.

## 9. Older skill lines to change (7)
| File | Old words, as they stand | New words |
|---|---|---|
| `.claude/skills/animation-physics/SKILL.md` | `big flames sway and do not rise; a stream is one even line with no splash. Say these in the delivery when a shot shows` | `(big flames that rise and a stream with a splash exist since stage 6: RisingFire, pourAt + SplashArt.) Say these in the delivery when a shot shows` |
| `.claude/skills/apostolic-shorts/LESSONS.md` | ``  `Ground` whose top is at 0. Lower its ground 2 cm before that set is used in a video, then run the golden check.`` | ``  `Ground` whose top is at 0. Tested 2026-12-26: three moving clips do not flash (both floors have one colour). Nothing to do.`` |
| `.claude/skills/object-truth/SKILL.md` | ``Build headwear INSIDE the rig (`Look.head`: 'crown', 'phrygian', 'turban',`` | ``Build headwear INSIDE the rig (`Look.head`: 'crown' (never before the Middle Ages), 'persianCrown' for Persia, 'phrygian', 'turban',`` |
| `.claude/skills/object-truth/references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` | `Philistine feathered headdress + banded corslet` | `Philistine ribbed headdress (reeds, leather or feathers: not known) + banded corslet` |
| `.claude/skills/motion-lab/SKILL.md` | ``\| water poured, a basin filling \| a formula of time \| `pourStream`, `BasinWater` in `Fluids.tsx` \|`` (without the backslashes) | the same row, ending ``… `Fluids.tsx`; NEW videos: `pourAt`, `fillAt` (`WorldMotion.ts`) \|`` |
| `.claude/skills/pro-vfx/SKILL.md` | `braziers, lamps (small w), burning bush (holy). Drawn on 12 fps like hand-drawn FX` | `burning bush and holy fire (palette holy). Drawn on 12 fps like hand-drawn FX. NEW videos: a common fire is RisingFire, a lamp is LampFlame (WorldFx.tsx)` |
| `.claude/skills/pro-vfx/references/RECIPES.md` | ``small `Flame` (w 18–26, h 40–60) at the lamp NOZZLE`` | ``small `LampFlame` (new videos; older: `Flame` w 18–26, h 40–60) at the lamp NOZZLE`` |

## 10. What I did not check
- Real viewers: nobody. The fresh eyes were AI helpers on stills, without sound or motion.
- No photo looked at for the round shield, the cup, the cap of 1 Samuel or the plain Judean lamp. The shape of the lamp was checked against our own lamp card only.
- The list for the owner: about 10 of its 58 lines opened again, not all.
- Holy figures with the new pieces: no test shot has one. The two-floor proof used one camera move.
- `qa_world.py` was not tried on a real new draft: none exists.

My working files: `out/characters/stage6/work/review/` (copies from before in `before/`, clips of the floor tests in `new/`).
