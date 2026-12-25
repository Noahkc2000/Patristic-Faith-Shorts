# TASK 5 OF 5: WORLDS. HAND-OVER (final)

Written 24 December 2026, finished before the 03:00 deadline, by session `worlds`.
The research is in `05_WORLDS_RESEARCH.md`. Nothing was pushed. No finished video was rendered or changed.

## AFTER THE SECOND CHECK (24 December 2026, 15:45 to about 16:15 PST)

An independent check of the second pass (`merge/05_verify2.md`) accepted the work. It found two sentences on the owner's
page that were not true of their pictures, and one picture that showed a look at its worst. The coordinator sent these as
three corrections. I tested each on my own stills first. Each is right, and all three are made. This section is the
newest. The second pass stands below as it was written; the lines of it that this section changes are marked there.

### FOR THE OWNER (after the second check)

1. Your page for the four looks for places said two things that its pictures do not show. Both are corrected, on the page and inside the pictures.
2. W3 said the lamp throws each person's shape "on the wall". It does not. In the picture the shadows fall on the floor only, and the three shadows run together into one dark band. I have no picture of a lamp shadow on a wall.
3. The pictures of W3 and W4 said "nothing but the switch is changed". That was not true. In the right-hand pictures the people are dimmed more as well. The page and both pictures now say by how much.
4. The W3 picture is made again. Before, the people in it were dimmed all the way, and the far man's face looked muddy. Now they are dimmed three quarters of the way, which is what I advise. His face is 59 % bright today, was 37 % in the first picture, and is 47 % now.
5. Your four looks for places are now also listed on the one page of looks that wait for your yes (`docs/decisions/PENDING_SWITCHES.md`).
6. Nothing else changed. No engine file was touched, so no finished video can have changed. The first versions of the two pictures are kept in `out/decisions/first_version/`.

### FILES (after the second check)

Commits (not pushed): `f5373ad` (the page of pending looks), and one more with everything else in this list.
- `05_DECISIONS_WORLDS.md`: W3 says what the shadow picture shows; W3 and W4 each have a new part "What else differs in the picture: the people are dimmed more"; the head of the page says which two pictures differ by more than the switch.
- `05_make_decision_pics.py`: the words printed inside the W3 and W4 pictures are corrected (the line under the title, the head of W3's second row, the two risk texts). New: the script READS the far man's face in the W3 still, so the words on the sheet always fit the still that is on disk (the first still gets words that say the picture is to be made again; a still it does not know is refused). Self-test 35 of 35 (26 before).
- `src/sheets/toptier/worlds/WorldsLampSheet.tsx`: pages 1 and 5 (the two in the owner's picture) draw the people at `LAMP_DIM` = 0.75, as pages 7 and 8 always did; their labels say so. Pages 2, 3 and 6 keep the full dimming, as first rendered.
- `05_upgrades_build.md` (U3) and `05_skills_proposed/SECOND_PASS_LINES.md` (block 1, which waits for the owner's yes): the same two facts, with the numbers.
- `docs/decisions/PENDING_SWITCHES.md`: the part "Four more looks, for PLACES".

Not in git, on this PC only: the new `out/decisions/W3_lamp.jpg` and `W4_room_shade.jpg`; `out/decisions/first_version/` (their first versions);
the new stills `out/toptier/worlds/lamp/WorldsLampSheet-0001.png` and `-0005.png`; `out/toptier/worlds/lamp_first/` (the first two).

### FOR THE COORDINATOR (after the second check)

- **Two stills were remade, not one.** You asked for the main W3 still (lamp page 1). The last row of the same picture
  (lamp page 5, the painted room with rings) had the same over-dimmed far face, 37 %. I remade it too, so that every
  right-hand panel of the owner's picture shows the dimming the picture's own words name. The render lock was held twice,
  for 45 and 43 seconds (from 15:59:14 and from 16:02:22 PST). My first try, at about 15:50, found the lock held by another
  session's pixel run and did not wait in the queue; I tried again when the lock was free and no render was running.
- **One cell of your text for the pending page is changed.** Section 8 B of the check wrote for W3 "YES, with the people
  dimmed less than in the picture". The picture is now made at that dimming, so the cell reads "YES, with the people
  dimmed three quarters of the way". The rest is your text, word for word.
- **Block 1 of the proposed skill lines changed after the check read it** (it waits for the owner's yes): the lamp-room
  line now says never to dim people all the way, and that the flame's shadows fall on the floor and join when people
  stand in a row. Whoever installs blocks 1 to 4 and 7 after a yes should take the file as it is now.
- **If the owner says yes to W3:** people in a lamp room take `<Lit dim={0.75}>`. It is in block 1.
- **The Cana cut:** agreed, 65. The two lines of the second pass that said 64 are marked.
- **From the check's list "STILL WEAK", still open:** (1) no look has been seen in motion; (3) the joined shadow is now
  SAID everywhere, but it is not cured: that needs people staged apart, or a test page that shows three separate shadows;
  (4) the see-through helper still has no convincing picture (a man half behind the door frame: one new sheet page and
  one still would do it; not asked for, so not made); (5) to (8) as the check wrote them. Item (2) is done.

### PROOF (after the second check)

| Check | Result |
|---|---|
| The check's numbers for W3, measured again by me on the same skin patch of the far man (11 by 11 pixels) | today 59.2 % bright; the first still (all the way) 37.3 %; three quarters 47.1 %. The check said 59, 37 and 47 |
| The other two faces in the W3 still | the woman 68.6 % today, 58.0 % now (49.0 % in the first still); the near man 80.8 %, 77.3 % (74.1 %) |
| Skin colour in W3 | the hue moves by 0.7 of a degree at most, the saturation by 0.6 of a point |
| The check's numbers for W4, two of nine measured again by me (Upper Room) | the man's forehead 65.1 % to 50.2 %, the woman's 71.8 % to 56.5 %; hue within 0.4 of a degree. The check said 65 to 50 and 72 to 56 |
| "0 pixels of the wall darken" with the shadow switch | agreed by eye on the still at full size: one band on the floor, from the first man's feet to the right edge; nothing on the back wall |
| The new still of page 1 against the first one | they differ only in the rows of the people and in the label: 0 pixels differ in the wall above the heads, 143 below the feet (at the shoes' edges). Page 5: 0 and 145 |
| `npx tsc --noEmit -p .` | exit 0 after each of the two edits to the sheet |
| `python docs/research/TOPTIER_2026-12/05_make_decision_pics.py --self-test` | 35 of 35 |
| Pixel check of the finished videos | not run by me: no engine file changed (only my test sheet, the reports and the picture maker). Another session's run finished at 15:59 PST with PASS (`out/qa/golden_2026-12-24_pm.log`: 85 identical, 0 changed, 2 skipped) |
| Looked at, full size | the first stills of pages 0, 1 and 7; both new stills; every part of the new W3 picture; the words of the new W4 picture |

What I got wrong, so nobody trusts it more than it deserves:
- "On the wall": I wrote what the code does (every person is a shadow caster for the flame), not what the picture shows. A sentence about a picture is written with the picture open.
- The main W3 still was rendered with the people dimmed all the way, although my own build notes already said three quarters looks best. Nobody compared the still with the note.
- "Nothing but the switch is changed" was written once and copied onto all four pictures. It was true of two.
- My first edit to the test sheet was saved at 15:50:28, while another session's pixel run was bundling (it began at 15:49:14). I had found the lock free at 15:46 and did not look again. That run printed PASS, the sheet is not one of its frames, and the file compiles before and after the edit, so nothing came of it. I now look at the lock right before saving a file under `src/`.

## SECOND PASS (24 December 2026, 07:40 to about 11:10 PST)

The owner lifted the time limit ("you can continue if there's more to do ... do it until it is finished"), and the
coordinator gave five jobs in order. All five are done. After them, two gaps that the people session had noted for
this area were closed: a planned crowd of a LATER period, and a person seen through a door or a window. Nothing was pushed. No finished video was rendered or changed.
This section is the current state. Below it the first pass stands as it was written; where a line of it is no longer
true it is marked.

### FOR THE OWNER (second pass)

1. Four new looks for PLACES are built. All four are switched OFF. Your finished videos are unchanged: 85 of their frames were compared before and after, three times.
2. W1. A person's shadow now has the person's own shape: standing, kneeling, sitting or lying. Until now everyone stood on the same soft oval.
3. W2. Far people now fade into the haze of their street, the way far walls already did.
4. W3. In a night room with plain walls the light now comes from the lamp and falls away into the corners.
5. W4. In our ready-made places (the Upper Room, the room at Nazareth, the cave at Bethlehem) the walls now go dark away from the lamps, by the same rule that already dims the people.
6. You decide each one. One page with four pictures: `docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`. My advice is yes to all four. If only one: W1.
7. The period cards are stricter. The letter A now needs a real dated object. 108 lines rested on an encyclopedia page alone: 66 are now B, 19 were split in two, 23 keep their A with a dated source added. The tool now fails a card that breaks this rule.
8. The camera check now finds a cut between two similar camera places. It had missed one cut in each of three videos. Two are now found. The third cannot be seen in the camera's record at all, so that kind of cut is typed into a small file.
9. A planned crowd can now be people of a later time: Byzantium, the Middle Ages, the Reformation, the 1700s and 1800s, the 1900s, or today. Until now a planned crowd could only be people of Bible times.
10. A person seen through a door or a window is now cut by the doorway itself. Before, such a person was painted over the door frame (the fault you saw at the Nicholas window). Any new shot can use it.

NOT DONE, said plainly:
11. No video uses any of the four looks yet. They are proven on test pages and on four frozen frames of Nicholas, not in a whole video.
12. W3 does not work on the painted walls of the ready-made places: a real flame draws rings there. W4 is the answer for them, and it is a darkness, not real light: nothing throws a shadow from the lamp.
13. Shaped shadows work near the middle of a set, about 14 metres each way. On the biggest sets people keep the oval.
14. The later crowd is the PEOPLE only. The street they stand in and what they do (a well, a led donkey, goods on a mat) are still those of Bible times. A street of 1350 or of today has to be built first.
15. Still no costume, building or object was drawn from the period cards by me (the people session dressed its cast from them).

I DECIDED THESE (tell me if you want any of them another way):
16. I built W4 although the order for the lamp said: if painted walls make rings, stop there and say so. The real lamp does stop there. W4 is another way to the same picture. It is its own switch, so you can refuse it alone.
17. In the cave the room shade uses half its strength, and in the room at Nazareth 60 %. At full strength both were too dark for a phone.
18. The darkness is warm brown, not grey. Grey turned the cream walls olive.
19. The five draft files of the first pass are deleted. The real code replaces them.
20. Lines 9 and 10 need no yes from you: they change nothing until a new shot asks for them.

### FILES (second pass)

Commits, oldest first (none pushed): `c1b787f` (cards, shot table), `e74d58f` (W1, W2, W3), `afaf4c7` (W4 and its checks),
`73be1ae` (later-period crowds, the see-through helper), and one last commit with these reports.

New code, all off by default, in `src/engine/light/`:
- `ShapedShadow.ts`, `ShapeCaster.tsx`: W1. · `DepthAir.ts`: W2. · `LampRoom3.tsx`: W3. · `RoomShade.tsx`: W4.
- `WorldSwitches.tsx`: one line that turns W1, W2 and W4 on for a whole video.

Changed engine files (all in my row):
- `src/engine/Stylized3DEnvironment.tsx`: props `shapeShadows`, `air`, `lights`; per person `shadowPose`, `shadowHead`, `shadowHeight`, `noShadow`, `noAir`; on the light `flameShadows`.
- `src/engine/sets/HeroSet.tsx`: props `shapeShadows`, `air`, `roomShade`; a place may list its `lamps` and its `room`; helpers `setLampPlans`, `roomShadeAmount`, `roomShadeReport`; five new checks in `checkHeroSet` (a room with no lamp list, a skipped angle that does not exist, a lamp outside its room, an opening that does not touch the room, an opening that does not stand in a wall).
- `src/engine/sets/places/UpperRoom.tsx`, `Nazareth.tsx`, `Bethlehem.tsx`: their lamps, room boxes and openings (data only).
- `src/engine/light/LitContext.ts`, `LightKit.tsx`: with the room shade on, `<Lit>` takes the place's own strength when the scene says no `dim` (`RoomDimContext`; with no room shade round it, `<Lit>` is as it was).
- `src/engine/world/World3D.tsx`, `Crowd3D.tsx`: shaped shadows on the second stage and in the crowd; animals and props are marked to keep the oval.
- `src/engine/sets/SeenThrough.tsx` (new), one export line in `src/engine/sets/index.ts`: a person seen through a door or a window (`<SeenThrough>`, `seenThrough`, `throughClip`, `holeQuads`, `checkSeenThrough`).
- `src/engine/world/Crowd.ts`: `planCrowd` takes `era` = one of the six later period cards, and `year`. `CrowdTest.tsx`: optional props `era`, `year` (for a look; the default page is unchanged).

Proof sheets (new): `src/sheets/toptier/worlds/WorldsUpgradeSheet.tsx` (17 pages), `WorldsLampSheet.tsx` (20 pages; 18 and 19 are the see-through pair),
`WorldsDecisionShots.tsx` (4 frozen frames of Nicholas, before and after); six lines in `src/Root.tsx`.

Tools: `tools/qa_light.ts` (sections 10 to 13 are new), `tools/qa_sets.ts` (`--shade`; row "seen through"), `tools/qa_crowd.ts` (six later periods), `tools/era_card.py` (rule ENCYCLOPEDIA),
`tools/shots_from_probe.ts` (`findCuts`, `--cuts`), `tools/qa_camera_plan.py` (`--cuts`, and it reads `docs/<video>/cuts.txt`).

Cards: 15 of the 18 cards in `src/lore/eras/`, `src/lore/eraCards.ts`, `src/lore/eras/README.md`.

Reports in `docs/research/TOPTIER_2026-12/`: `05_DECISIONS_WORLDS.md` (new: the owner's page), `05_make_decision_pics.py`
(new: makes the four pictures, with a self-test), `05_upgrades_build.md` (rewritten: what was built, how to use it, limits),
`05_cards_recheck.md` (new), `05_skills_proposed/SECOND_PASS_LINES.md` (new). Removed: `05_upgrades_wip/` (five drafts).

Not in git, on this PC only: `out/decisions/W1_shadows.jpg`, `W2_air.jpg`, `W3_lamp.jpg`, `W4_room_shade.jpg`, and the
stills under `out/toptier/worlds/` (`sheet/`, `shots/`, `lamp/`, `lamp_h/`, `crowd_default/`, `crowd_medieval/`, `crowd_today/`, `six/`).

### FOR THE COORDINATOR (second pass)

**(a) The reviewer's check (`merge/05_verify.md`), tested as claims.**
- Section (a), "card lines to change": all eleven lines and the three missing never-draw lines were right, and all are
  taken. `constantine_fathers`: line 27 buttons is B; lines 37 and 39 date the pearl band (326 on; a laurel wreath or a
  helmet at the Milvian Bridge); lines 52 and 54 say the early text does not speak of crosses and that a plain band or
  none is the safe picture for Nicaea; line 61 reads "Basil advises"; line 73 uses the Cirta list of 303 for shoes.
  `roman_judea`: line 49 (the "so" is B), lines 61 and 62 (the Masada ramp lies on a natural spur of rock), lines 74 and
  75 (lamp size A, owners B), lines 100 and 101 (the boat's hull A, its crew B), lines 151 to 153 (the high table, the
  quill, a round stone at every tomb).
- "89 of 1,264 A lines rest on Wikipedia alone": with the stricter rule (any encyclopedia, not only that one) the count
  was 108. All are settled: `05_cards_recheck.md`.
- "Wording too strong" on two camera numbers: agreed. The first-pass line 8 below is corrected.
- Section (d): 1 is built (this pass). 2 was fixed by the merge helper; "AD 33" and "2000 BC" give the right cards
  today. 3 is done. 4 is done as far as the record allows (table in (e)). 7: the golden check ran twice in this pass.
  STILL OPEN: 5 (nothing drawn from the cards) and 6 (about 18 older notes that disagree with newer rules are listed in
  `05_skills_notes.md` section 5 and are still not marked in the notes themselves).

**(b) Rows for `docs/decisions/PENDING_SWITCHES.md`** (that page is the people session's; mine is separate so that the
two never collide). Paste-ready, with W1 to W4 as the next numbers if you want one list:
(DONE on 24 December, 15:57 PST, commit `f5373ad`: on the coordinator's word the four looks stand on that page as a
part of their own, "Four more looks, for PLACES". See the section AFTER THE SECOND CHECK at the top.)

```
| W1 | NEW: a shadow in the shape of the person | **YES** | clear, wherever the sun or the moon is low |
| W2 | NEW: deeper air (far people sit in the haze) | YES | small, in streets and courts |
| W3 | NEW: a lamp that lights the room (plain walls) | YES | large, in a night room built for one video |
| W4 | NEW: a lamp-lit room that goes dark away from its lamps (ready-made places) | YES | large in the Upper Room, gentle in the cave |
```

The four sections under them can be copied whole from `05_DECISIONS_WORLDS.md` (picture paths become `../../out/decisions/`).

**(c) One line for the code check** (`.claude/hooks/code_check.py`, not mine): in a file that turns `shapeShadows` on, a
`Char3` whose `render` is not one standing person (an animal, a prop, a group, a kneeling, sitting or lying person)
needs `shadowPose` (`'kneel' | 'sit' | 'lie' | 'ellipse'`) or `noShadow`. Without it the thing throws a standing man's shadow.

**(d) Skill lines:** `05_skills_proposed/SECOND_PASS_LINES.md`, ten blocks. Blocks 1 to 7 (painted-light 3c and its
limits line, the World Card's light step, staging-logic, shot-design, object-truth, living-world) describe switches
that are off, so install them with the owner's yes to the looks, or mark them "off until the yes". Blocks 8 to 10
(a person seen through an opening, crowds of later periods, one stage name per person) are tools and a habit: they
wait for no yes.

**(e) The shot table.** `findCuts` replaces the old cut rule. Run on the real recordings today:

| Video | Shots before | Shots now | The cut the reviewer named |
|---|---|---|---|
| Nicholas | 28 | 29 | frame 945: found |
| Furnace | 20 | 21 | frame 964: found (at the probed frame 966) |
| Cana | 11 | 11, or 12 with `--cuts 65` | the camera does not change at all, so it must be given by hand. CORRECTED by the second check: the first frame of the close picture is 65, not 64 as I wrote |

`python tools/qa_camera_plan.py --name <video>` reads `docs/<video>/cuts.txt` by itself (one frame number a line).
For Cana that file should hold `65` (I first wrote 64: one frame early). I did not write it: `docs/cana/` is a finished
video's folder. The coordinator has written it with 65 (commit `cf77624`).
Not done from the reviewer's list: flat insert shots still print as gaps and not as rows; Goliath still has no table.

**(f) For the people session** (it extends the cast pack from the cards). Two dress lines changed their letter from A
to B: `medieval_west` (the tail of the hood) and `reformation` (shoe buckles). In `byzantium` no dress line changed its
letter (sources were added, some lines were split). In `constantine_fathers` the card now says a plain band or none is
the safe picture for a bishop at Nicaea in 325 (B); the channel's rule that named saints keep their icon looks stands
(line 56 of the card says so).

**(g) Two things I noticed and did not touch** (not my files): `docs/cana/cuts.txt` (above); and the golden check's two
skipped frames are `FigVideo` frames whose plate pictures are not on this PC, as in every run today.

**(h) The people session's notes for this area** (its status note in the shared folder, read as information), each answered:
1. "`planCrowd` cannot cast the later periods": done. `planCrowd({era: 'medieval_west', year: 1350, ...})`; details in
   `05_upgrades_build.md`, T2. With no `era` the plan is the same to the last digit (twelve plans compared).
2. "`SixShotTest` fails the new walk check at 16.8 to 17.6 s": I looked at seven frames of those seconds
   (`out/toptier/worlds/six/`). Shot 5 looks over the back of the near man's head. The walker is a blurred figure far
   behind him, seen from the waist up at most; his feet are hidden behind the near man's shoulders. So the feet that the check
   counts cannot be seen. The example is unchanged (its frame 470 is a golden frame). PROPOSAL for `tools/qa_walk.ts`
   (not mine): do not count a foot that a nearer person's box covers, nor a person the lens blur has taken out of focus.
3. "A helper that cuts a person seen through a window or a door by BOTH faces of the wall, and a probe mark": the
   helper is built (`src/engine/sets/SeenThrough.tsx`, T1 in the build page). The probe mark is NOT built:
   `src/engine/qa/RigProbe.tsx`, `tools/probe_scene.mjs` and `tools/qa_rig.mjs` are not mine. What is ready for it:
   `<SeenThrough>` writes `data-seen-through="<id>"` on its group, and `holeQuads(cam, hole)` gives the two outlines in
   frame pixels. With them the rig audit could (i) pass "a face covered by the set" when the person is wrapped, and
   (ii) name a person who stands beyond a hero set's `room.open` hole and is NOT wrapped.
4. The hold-viewer session asks that one person keeps ONE stage name in every shot (its first-cut check then needs no
   `--same`). That is a habit for whoever builds a shot: block 10 of the proposed skill lines.

### DOWNLOADS (second pass)

No tool, package or program was installed. The card helper read web pages only. One 21 MB PDF from UNESCO was saved
with curl into the scratch folder and deleted unread (too big to open). The page reader saved four PDFs into this
session's own tool-results folder. Several museum sites refused automatic reading and were not worked round. Some of the
new sources are not museum pages (a digger's own account, a library's text of an ancient list); each is named on its
card with its date. On a few lines the helper made one lookup more than the limit I had set it.
Nothing from the web was committed, and the owner's name, channel and project went into no request.

### PROOF (second pass)

| Check | Result |
|---|---|
| Golden check after W1 to W3 (`out/toptier/worlds/golden_pass2.log`, bundled 08:56, done 09:08), on the tree that became `e74d58f` | RESULT: PASS. 85 identical (4 within rounding noise), 0 changed, 2 skipped (the two FigVideo frames with no plate pictures) |
| Golden check after W4 (`out/toptier/worlds/golden_pass3.log`, done 10:22), on the tree that became `afaf4c7` | RESULT: PASS. 85 identical (2 within rounding noise), 0 changed, 2 skipped (the same two), 11.7 min |
| Golden check after the crowd edit and the see-through helper (`out/toptier/worlds/golden_pass4.log`), on the tree that became `73be1ae` | RESULT: PASS. 85 identical (3 within rounding noise), 0 changed, 2 skipped (the same two), 7.9 min |
| `npx tsc --noEmit -p .` | exit 0 before each commit |
| `PYTHONUTF8=1 npx tsx tools/qa_light.ts` | PASS, 3,415 checks, 0 failed, 1 old warning |
| `npx tsx tools/qa_sets.ts` | PASS, 9 sets, 0 failures, 0 warnings; row "seen through": 25 checks (2,995 seeded points from three cameras are drawn exactly as the two outlines say; 78 of them pass the near end alone and are cut by the far end) |
| `PYTHONUTF8=1 npx tsx tools/qa_crowd.ts` | PASS, 600 checks, 0 failed, 0 warnings (466 before; the new ones: six later periods on three floors) |
| Default crowds before and after the crowd edit | 12 plans (three floors, four seeds), every person and everybody's state at four moments: identical |
| `python tools/era_card.py --self-test` · `check --all --quiet` | 28 of 28 · 18 of 18 cards PASS |
| `npx tsx tools/shots_from_probe.ts --self-test` | 17 of 17 |
| `python docs/research/TOPTIER_2026-12/05_make_decision_pics.py --self-test` | 26 of 26 |
| A person and a wall at the same distance from one lamp (W4) | 1 m 71.3 % and 71.4 %; 2 m 52.7 % and 53.0 %; 3 m 44.0 % and 44.2 %; 4 m 38.6 % and 38.8 %; 6 m 36.0 % and 36.0 % |
| W1 on a frozen frame of Nicholas (17.0 s) | 2.4 % of the picture changes, all of it on the ground beside the figure; the figure and the top 700 rows are the same pixel for pixel |
| W4 on the still of the Upper Room's door | wall 64 % of its brightness, the door's side 60 %, the threshold 58 %; the night sky through the door is the same pixel (25, 34, 70) |
| Looked at, full size | every page of both sheets, the four frozen frames, the four decision pictures; the room shade pages three times (grey, warm, the doorway); the see-through pair; the market crowd three ways (as today, medieval, people of today); seven frames of the camera example |

What I got wrong on the way and fixed, so nobody trusts it more than it deserves:
- The first room shade was plain black over the picture. It made cream walls olive, and a 35 cm glow round the flame read as a pale disc. Both were seen on the stills, not by a check.
- The first doorway was a patch on the wall. The side of the open door stayed day-bright at night. Now it is a hole as deep as the wall.
- A test of mine could not fail (`... || true`). It was replaced by two that can.
- I broke the type check for about a minute with a missing `;` in `Stylized3DEnvironment.tsx` while a render of mine was waiting in the queue. It was fixed before that render started. Lesson: an edit to a shared file is followed by the type check at once.
- The lamp's first shadows were a hard black wedge. They are now 55 % dark and soft.
- The title of the W4 picture ran off the sheet. The picture maker now shrinks a long title, and its self-test fails one that does not fit.
- Three of my first test points for the see-through helper were wrong; worked out by hand, the helper was right each time. One of them found a true thing: a man 25 cm nearer the jamb has his face cut by 2 mm from that camera, and the check says so.
- My first crowd test read a field the crowd check does not have, so it crashed instead of testing.

### HONEST LIMITS (second pass)

- W1: only inside the set's shadow area (14 m each way unless the light says more); a kneeling, sitting or lying person must be marked; from a high camera the shadow leans a little away from the feet, because the hidden body is 3D and the drawn person is flat; a seat, a staff or a raised arm throws nothing; render time was not measured.
- W2: one haze colour per shot; the ink lines of far walls stay dark; of no use in a small room.
- W3: plain walls only; its strength was tuned by eye on one room; people do not receive each other's shadows; a person beside the flame throws a very large shadow; people who stand near each other throw one joined shadow, and the only picture of these shadows shows them on a floor, none on a wall; people are to be dimmed three quarters of the way, never all the way (the far face goes muddy).
- W4: the room is taken as a box, so furniture takes the shade of the wall behind it; nothing throws a shadow from the flame; a thing inside the room seen in front of an open door stays as bright as the doorway; it only darkens; steady, no flicker; three places only; tuned by eye on one angle of each.
- The see-through helper: a straight box only (an arch is cut as its box); one opening per wrap; it cuts and does not shade; nothing calls it by itself and no check reads the picture for it yet, so a shot that forgets it has the old fault.
- Later-period crowds: the casting only. The planner's places, roles, business and small stories are the ancient world's (in 2026 a woman still draws water at the well unless the shot leaves that story out). The three ready floors are ancient places. Looked at on one floor, two periods, one frame each.
- None of the four looks has been in a real video. Nothing here is proven to hold a viewer.
- The cards: the letters are now honest about what they rest on, but most lines were re-read by a helper, not by me. I read the two cards the reviewer read.

---

## FOR THE OWNER (first pass, as written at 03:00; lines 12, 13 and 19 are no longer true: see the second pass above)

1. Any time period you pick now has a CARD. There are 18, from Abraham to today. A card says what people wore, their houses, lamps, books, weapons, food and money, and what we must never draw.
2. Every line on a card is marked A (a real dated object shows it), B (likely) or C (our guess). The cards rest on 1,004 named real things and hold 239 "never draw" lines.
3. Six periods are new to us: Byzantium, the medieval West, the Reformation, the 1700s and 1800s, the 1900s, and today. Our notes used to stop at the year 500.
4. One tool finds the right card from a story or a year ("wedding at Cana", "Luther", "year 1000"). All four newest videos find their own card.
5. A second tool gathers real museum objects for one thing (a lamp, a seal, a censer), with their real sizes in centimetres. It was tried on seven things.
6. A warning: a board is not safe unseen. Six of the seven boards had a wrong picture on them. I fixed four causes tonight. Someone must still look at the sheet.
7. The cards found 25 places where our older notes are wrong or too sure. Example: the king of Babylon wore a tall POINTED cap, not a rounded one. The list is below. No finished video was changed.
8. I measured the four newest videos. The camera hardly travels (two shots in three move less than half a metre), bodies always face the lens flat, and half of all camera moves are a push in. (Corrected in the second pass after the reviewer's check: the pushes are not all small, and bodies could not have been turned, because the turned body is still switched off.)
9. A new measure marks frames that are one flat tone. It is a "look here" light, not a pass or a fail.
10. There is a one-page World Card: place, hour, light, camera, things, in that order, each with its tool.

NOT DONE, said plainly:
11. A card is knowledge, not drawings. No new costume, building or object was drawn. The first video in a new period still needs its people and places designed from the card.
12. The picture upgrades (shadows with a true shape, a lamp that lights the room, air that thickens with distance) are designs only. Nothing was built into the engine. Nothing is proven.
13. The nine skill files were NOT changed. The app's safety mode stopped me from writing there. The new versions wait in a folder.
14. Two of the three boards I made at the end are too thin to draw from. A picture library was refusing requests tonight.

I DECIDED THESE (tell me if you want any of them another way):
15. Bishops before the year 400: the white band with crosses is not proven that early. Named saints keep the look people know. Unnamed bishops wear a plain tunic and cloak in new videos.
16. The tomb of Christ keeps its round rolling stone. Most tombs had a square plug, and the sources page will say so.
17. The Last Supper is drawn on mats and cushions round a low table, never at a high table with chairs.
18. Where a card line marked A disagrees with an older note, the card wins for NEW videos.

ONLY YOU CAN DO THIS ONE:
19. Say "yes, copy the skill files in" and the nine proposed skill files replace the old ones. I suggest yes.

## FILES

Commits, oldest first (none pushed): `24700ef`, `9385f1a`, `dcccf16`, `eb2c182`, `ce30343`, `2bf1b26`, `bec1445`, and one last commit that only adds this list of hashes.

New tools:
- `tools/era_card.py`: look up, show, list traps, check, link-check, template and code index for the period cards. Self-test.
- `tools/ref_board.py`: a board of real museum objects for one thing, public domain only. Self-test.

Changed tool (old commands unchanged):
- `tools/qa_values.py`: added `--tall` (the tall-frame picture measure), `--patch`, `--ratio`, `--every`, `--self-test`.

Period cards (new), all in `src/lore/eras/`:
- `README.md`: the card format and what counts as evidence.
- `patriarchs.md`, `egypt_new_kingdom.md`, `wilderness.md`, `judges_early_kings.md`, `assyria.md`, `babylon.md`, `persia.md`, `greek_maccabees.md`, `roman_judea.md`, `apostles_world.md`, `early_church.md`, `constantine_fathers.md`, `byzantium.md`, `medieval_west.md`, `reformation.md`, `c18_c19.md`, `c20.md`, `today.md`: one card each.

Code (new, imported by nothing yet):
- `src/lore/eraCards.ts`: written by `python tools/era_card.py index --write`. Card ids, years, keywords and traps for code. Never edit by hand.

Changed note:
- `src/lore/README.md`: one table row added for `eras/`.

Reports, all in `docs/research/TOPTIER_2026-12/`:
- `05_HANDOVER.md`: this page.
- `05_WORLDS_RESEARCH.md`: the research report.
- `05_WORLD_CARD.md`: the one-page World Card.
- `05_boards_proof.md`: the seven proof boards, tile by tile, and the tool faults found.
- `05_camera_numbers.md`: the camera of the four newest videos, measured.
- `05_measure_notes.md`: the tall-frame measure, its limits and its table.
- `05_picture_research_notes.md`: 64 outside findings with links and confidence words.
- `05_used_or_not.md`: every engine and kit against the 28 finished videos.
- `05_upgrades_build.md`: the design note for the picture upgrades (not built). SECOND PASS: now the page of what was built.
- `05_upgrades_wip/`: five draft files saved as `.txt` so they cannot run. SECOND PASS: removed; the real files are in `src/engine/light/`.
- `05_skills_proposed/`: nine proposed `SKILL.md` files and three proposed shot-design references.
- `05_skills_notes.md`: what the proposal changes, and what it leaves.

Not in git, on this PC only: `out/refs/` (247 board folders: small preview pictures, `board.md`, `sheet.jpg`) and `out/toptier/worlds/` (proof outputs, camera raw files).

Files I did NOT touch although my row lists them: everything under `src/engine`, `src/props`, `src/fx`, `src/creative`, `src/lore/eraPresets.ts`, and every `qa_*` tool except `qa_values.py`.

## FOR THE COORDINATOR

### (a) One block for CLAUDE.md (12 lines)

```
#   ANY TIME PERIOD: ERA CARD + REFERENCE BOARD FIRST (Top Tier T5, 2026-12-24): before any person, object or place of a
#   period is drawn, (1) `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>` (18 cards in
#   src/lore/eras/, patriarchs to today: sixteen fixed parts, every line marked A, B or C and resting on a named real
#   object; `check --all` must PASS; a period with no card gets one from `template` first; code reads them through
#   src/lore/eraCards.ts, written by `index --write`); (2) for every object on screen for a second or more,
#   `python tools/ref_board.py "<thing>" --era <id>` (real museum objects, public domain only, with date, museum, link
#   and real size in cm) and LOOK at out/refs/<slug>/sheet.jpg before the object card is written: cross out the wrong
#   tiles, then quote the real sizes. A board is never used unseen, and DID NOT ANSWER means run it again later.
#   Films, stock art, AI pictures and later paintings of an earlier time are never evidence. Where a card line marked A
#   disagrees with an older note in src/lore, the card wins for NEW videos (list: TOPTIER_2026-12/05_HANDOVER.md).
#   A card is knowledge, not drawings: a new period still needs its people and places designed from it. Plan a place
#   with docs/research/TOPTIER_2026-12/05_WORLD_CARD.md; `python tools/qa_values.py <mp4> --tall` marks flat frames (WARN only).
```

### (b) Words for the skill router

Send a message to `object-truth` (and name `tools/era_card.py` and `tools/ref_board.py`) when it has any of:
time period, era, century, medieval, Middle Ages, Byzantine, Reformation, Victorian, 1700s, 1800s, 1900s,
"what did they wear", "what did it look like", period accurate, historically accurate, look up, reference,
comparison, museum, real object, "any time period".
Send a message to `scene-detail` (and name the World Card) when it has: place, setting, background, set, "where is it", hour, time of day.

### (c) Steps for the build checklist (stage: plan the picture, before the object cards)

- ERA CARD. Run `python tools/era_card.py find "<story or year>"`, then `traps <id>`. DONE when `docs/<video>/cards.md`
  holds a line `ERA: <card id>` and the copied traps list. If no card fits: `template`, fill, `check`.
- REFERENCE BOARDS. For each object on screen for a second or more run `python tools/ref_board.py "<thing>" --era <id>`.
  It leaves `out/refs/<slug>/board.md` and `sheet.jpg`. DONE when the object's card in `docs/<video>/cards.md` holds a line
  `BOARD: <slug>, tiles used: R01 R03 ...` (which shows somebody looked) and quotes the real sizes. This is a LOOK step.
- WORLD CARD. One filled copy of `05_WORLD_CARD.md` per place, in `docs/<video>/cards.md`. A LOOK step.

### (d) Rows for qa_all.py

- "era cards": `python tools/era_card.py check --all --quiet`. FAIL when any line of its output starts with FAIL. About one second, offline.
- "era of the video": WARN (never FAIL) when `docs/<video>/cards.md` exists and has no `ERA:` line.
- "values, tall frame": `python tools/qa_values.py <video.mp4> --tall --every 1.5`. WARN only, never FAIL: its limits were set on four videos.

### (e) Changes proposed for files I do not own, or did not touch tonight, with the evidence

1. THE NINE SKILLS (mine, but blocked). Auto mode refused my write to `.claude/skills/scene-detail/references/WORLD_CARD.md`
   and refused a helper that would edit the nine skill folders. I did not go round it. To apply, with the owner's yes:
   copy `05_WORLD_CARD.md` to `.claude/skills/scene-detail/references/WORLD_CARD.md`, then copy each file under
   `05_skills_proposed/<skill>/` over the same path under `.claude/skills/<skill>/` (12 files; the steps are in
   `05_skills_notes.md`, section HOW TO APPLY). Line counts grow by about 15 %.
2. `src/lore/eraPresets.ts` (mine; imported by `src/characters/Casting.ts` and `src/engine/world/Crowd.ts`, so by finished
   videos). The brief asked for added entries there. I did NOT edit it, so that no file a finished video uses changed and no
   golden run was needed in the last hour. The cards live in the separate `src/lore/eraCards.ts`. If one import place is
   wanted, add these two lines at the end of `eraPresets.ts` and run the golden check:
   `export {ERA_CARDS, eraCardsForYear, eraCardForText, eraCardTraps} from './eraCards';`
   `export type {EraCardId, EraCardIndex} from './eraCards';`
3. `src/characters/Casting.ts` (not mine). `castPerson` takes an `EraKey`, and the keys stop at AD 500. Nobody can be cast for
   Byzantium, the medieval West, the Reformation or later. Evidence: `EraKey` in `eraPresets.ts`; the six new cards say
   `preset: none`. Proposal: when the first such video is planned, add the period's dress to the cast pack from part 1 of its card.
4. `src/engine/PaintedLight.tsx` (not mine). The painted wall material keeps one light in three flat steps, ignores its colour
   and measures it against the main light. A lamp cannot visibly light a painted wall. Evidence: `05_upgrades_build.md`.
   Proposal: an opt-in input for one near light with a colour and a fall-off; default unchanged.
5. `CLAUDE.md`, the CINEMATIC block, "3.5 % grain". Proposal: add "for NEW videos pass a grain of 1.5 % or less; the default
   stays 3.5 % so finished videos do not change". Evidence: task 1's `01_raw_B_picture_pipeline.md` and finding 2.3 of
   `05_picture_research_notes.md` (compression takes grain first). Confidence: weak; not measured on our own uploads.
6. `.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md` (coordinator's). Four rows from the Nicholas blind review:
   - Is anyone painted OVER a sill, a table or a wall he stands behind? (clip him to both faces of the opening)
   - Is every prop drawn as its kind? (a teddy bear has ears, arms, legs and a muzzle)
   - Do a door, its step and the floor look the same in every shot that sees them?
   - Does every street, path and corridor END in something? (a wall, a gate, a house, a turn)
7. `docs/RULES_CURRENT.md` (coordinator's). A section "Added 2026-12-24 (worlds)":
   "Period facts: the era card wins over src/lore 01 to 09 and eraPresets for NEW videos when its line is marked A.
   Named saints keep their icon looks (owner's choice). A board is looked at before it is used. Over-the-shoulder camera:
   3 m back (`otsShot` with `back`), not 0.6 to 0.9 m. People are lit by the light plan, never by hand."
8. My own tool `tools/shots_from_probe.ts` misses cuts (28, 20 and 11 shots found where the videos have 29, 22 and 18; it stops
   on Goliath). The "camera plan" row of `qa_all.py` reads its table. Not fixed tonight. Until it is, trust a hand-kept
   `docs/<video>/shots*.json` over the probe's table. Evidence: `05_camera_numbers.md`, last section.

## RULES THAT LOSE

Older notes in `src/lore` and `CLAUDE.md` against the cards. "Card wins" always means: for NEW videos. Nothing finished changes.
I did not edit the older notes tonight. Each row should be corrected in its note when that note is next opened.

| # | Older note (where) | What the evidence says | How sure | Decided |
|---|---|---|---|---|
| 1 | Fourth-century bishops wear the white band with crosses (CLAUDE.md "Historical accuracy" and "PERIOD ACCURACY NOTES"; 07 section 8; preset `imperialChurch`) | First written about around 400, first pictured in the 400s; in 428 the bishop of Rome still scolded bishops for special clothes. https://en.wikipedia.org/wiki/Omophorion , https://en.wikipedia.org/wiki/Pope_Celestine_I | debated | named saints keep the icon look; unnamed bishops before 400 wear a plain tunic and cloak |
| 2 | The many-cross cloak has "no reliable date" (CLAUDE.md) | Pictured from about 1100, on patriarchs and the highest bishops first (card `byzantium`) | weak (an encyclopedia page) | a date is added; never before 1100 |
| 3 | Desert monks: a sleeveless tunic and a sheepskin (CLAUDE.md; 07 section 8) | Sleeves to about the elbow, a goatskin, usually no shoes; Antony owned two sheepskins. https://www.newadvent.org/fathers/350701.htm , https://www.newadvent.org/fathers/2811.htm | strong (texts of the time) | card wins; either skin is right |
| 4 | Dura is a "house church", about 240 (02 section 4.2; 07 section 8) | After the rebuilding it was no longer a home; the change is dated about 234. https://news.yale.edu/2024/08/12/house-call-new-study-rethinks-early-christian-landmark | debated (one new study) | say "a house rebuilt as a church"; draw no household things in it |
| 5 | Early church halls: a low marble screen and a front court as standard (02 section 4.4) | Tyre, about 315, had a carved WOODEN lattice round the altar. https://www.newadvent.org/fathers/250110.htm . One account puts Old St Peter's front court in the 500s | strong for Tyre, weak for the court | wood is right for the 300s; marble later |
| 6 | The king of Babylon wears a rounded tall cap (05 section 8; preset `babylonExile`) | The stone of Nabonidus shows a tall pointed cap and a long staff. https://artsandculture.google.com/asset/stela-of-nabonidus/-AEcCIf0_dXhTg | strong (one stone, a later king) | card wins |
| 7 | Persian-period lamps have a high disc base (05 section 9) | That foot belongs to Judah in the 600s BC. https://library.biblicalarchaeology.org/images/bsba120205300ljpg/ | weak (one picture) | needs a second source; until then a plain open lamp with a low base |
| 8 | Yehud coins show the owl (05 section 9; 06 section 8; preset `persian`) | There is also a lily and falcon type. https://www.harvardartmuseums.org/collections/object/322098 | strong | added |
| 9 | Gold darics are "4th century BC" (06 section 8) | They begin under Darius I, about 500 BC | weak (search results only) | needs a source |
| 10 | The tower of Babylon had seven stages (05 section 8; presets) | Six terraces and a temple, on a stone some doubt | debated | say "a stepped tower"; give no count |
| 11 | The Black Obelisk is dated 841 BC (05 section 7; preset `dividedKingdoms`) | The stone was set up in 825 BC; 841 is the year of Jehu's tribute (card `assyria`) | strong | card wins: "825 BC, showing the tribute of 841" |
| 12 | Assyrian soldiers wear iron pointed helmets throughout (05 section 7) | Bronze in the 800s BC; iron spreads from the late 700s (card `assyria`, the Dezso study) | strong | card wins |
| 13 | Hezekiah's tunnel is certain, marked A (05 section 7) | Its date is argued (late 800s or early 700s BC); the Broad Wall is now carbon-dated before Hezekiah | debated | mark B; scripts say "the tunnel linked with Hezekiah" |
| 14 | A four-room house must have stone pillars (05 section 5) | Common, not required | strong | soften the note |
| 15 | Philistines: banded corslet, tasselled kilt, central-grip shield (05 section 5) | The helper's pages support only a breastplate, a short kilt, a round shield and an upright headdress; the Penn link in the note is dead (404) | weak (the Egyptian reliefs were not opened) | the old note stays; replace the dead link |
| 16 | Beni Hasan: "a group of 37", men in ankle robes, children in panniers (05 section 2) | The text says 37 but 15 are drawn (8 men, 4 women, 3 children); men's robes reach the knee; two children sit on top of the bundles | strong (a study and the museum copy; the painting itself not seen) | card wins |
| 17 | The patriarchs' lamp has one pinched corner (05 section 2; presets) | The dated early lamp, about 1900 BC, has FOUR; one corner comes later | debated | four for Abraham's time, one for Jacob's sons; both are our guess for a given story |
| 18 | Shechem's gate has three pairs of piers (05 section 2) | Not confirmed by the helper; Dan's gate has three brick arches | weak | the old note stays |
| 19 | Egyptian men are clean-shaven (05 section 3) | A stela and a statue show a short chin beard | strong | "mostly clean-shaven; a short chin beard on some" |
| 20 | Trap: never a chariot wheel with 8 or more spokes (05 section 3) | Six is right for most of the period; four came first; one royal chariot had eight | strong | keep six as the rule; drop "never" |
| 21 | Closed moulded lamps in the Greek period (05 section 10 and its trap table) | Judeans under the Hasmoneans went back to simple folded open lamps | strong | folded lamps in Maccabee homes; closed lamps for Greeks |
| 22 | The kausia is a flat felt hat (05 section 10; presets) | A figurine shows a round cap with a thick band; felt is unproven; the "Greek hat" of 2 Maccabees 4:12 is wide-brimmed | strong | card wins |
| 23 | Stone vessels start in the Hasmonean age (05; presets) | Sources give the early or the late first century BC, to AD 70 | debated | "from Herod's time to AD 70; a few earlier" |
| 24 | The Erastus paving at Corinth is certain, with Romans 16:23 (07 section 5) | Its date, and whether he is the same man, are argued | debated | mark B; scripts say "an Erastus" |
| 25 | Ephesus theatre: 20,000 to 25,000 seats (07) | Sources run from about 17,000; the stage was still being rebuilt until about AD 66 | strong | give the range; show scaffolding on the stage in Paul's day |

Rules inside the skills that lose (fixed in the PROPOSED skill files only):

| Older rule | Loses to |
|---|---|
| shot-design line 115: an over-the-shoulder camera 0.6 to 0.9 m back | about 3 m back with a long lens (`otsShot`, always pass `back`; its default is still 0.75 so finished videos do not change). Rule of 2026-12-20, `23b_CAMERA_R2_BUILD.md` |
| painted-light lines 195 and 209: light each person by hand | the light plan, owner's yes of 2026-12-20 |
| my own note that the furnace frame at 26.0 s is the fire | it is the king on his throne |

Left for a later decision, listed in `05_skills_notes.md` section 5B: head-turn time in a talk (0.35 to 0.6 s or 0.25 to 0.45 s), camera height for a group (2.5 m or 1.9 m), the flash limit, how many special transitions, far people soft or sharp, how many map labels.

## DOWNLOADS

- No program, package, model or font was installed. `package.json` and `package-lock.json` were not touched by me.
- Small preview pictures (480 px copies) of museum objects, public domain or CC0 only, into `out/refs/` (247 folders). Never committed.
- Services asked, all open, none needing an account or a key: The Met Open Access API, the Art Institute of Chicago API, the Cleveland Museum of Art Open Access API, the Wikimedia Commons API.
- Requests carried the search words only. The owner's name, email, channel and project were never sent.
- Pages read for the cards are listed in each card's RESTS ON part (1,004 rows).
- One web page (about Jason's Tomb) held text aimed at an AI. It was treated as text, not as an instruction.

## PROOF

| Check | Result |
|---|---|
| `python tools/era_card.py --self-test` | 21 of 21 checks passed (02:01). Eleven of them are planted faults that must fail, among them: a missing part, a line with no letter, a thing that is not listed, eleven real things, a real thing with no link, lines that rest on nothing, seven traps, dress that leaves out women, 800 years with no phases |
| `python tools/ref_board.py --self-test` | 27 of 27 checks passed (02:04). Planted faults: a CC BY-SA licence, a file that is not a picture, a Roman coin offered as a Roman helmet, a Chinese censer on a Byzantine board |
| `python tools/qa_values.py --self-test` | 12 of 12 passed |
| `python tools/era_card.py check --all --quiet` | 18 cards, 18 PASS, no FAIL, no WARN (02:00) |
| Lookups for the four newest videos | Nicholas finds `constantine_fathers`; the furnace finds `babylon`; Goliath finds `judges_early_kings`; Cana finds `roman_judea` (it found NO card before tonight's fix) |
| Lookups for two periods never done | "Justinian builds Hagia Sophia" finds `byzantium`; "Luther nails theses" finds `reformation`; years 1000, 1611 and 1850 find the right cards |
| 20 more lookups | all right; "Noah's ark" correctly finds no card and says why |
| Link check, after the fix | byzantium 99 answer, 0 dead; roman_judea 30, 0 dead; apostles_world 46 answer, 3 refuse robots, 0 dead; reformation 99 answer, 2 refuse robots, 2 unreachable (a Science Museum page that drops in and out, and one more) |
| Link check, by the helpers, before the fix | no dead link on 11 cards; on assyria one PDF was marked unreachable though it had just been read; 7 false "dead" marks on Art Institute pages across 5 cards (the check now asks the museum's record service). Egypt, wilderness, patriarchs, c18_c19 and assyria were not run again after the fix |
| Seven proof boards | made, opened and judged tile by tile: `05_boards_proof.md`. Six of seven had a wrong tile |
| Three boards with `--era`, after the fixes | censer and byzantium: 8 objects, the Chinese censer gone, one weak tile. Printing press and reformation: 1 object. Roman helmet and roman_judea: 1 object, coins and busts gone. Commons "DID NOT ANSWER" each time, and the tool said so |
| The measure on two videos | Nicholas 3.0 s PASS, 12.0 s WARN; Goliath 28.5 s PASS, 19.5 s WARN (`05_measure_notes.md`) |
| `npx tsc --noEmit -p .` | exit 0, no errors (02:03) |
| `GL=angle node tools/qa_golden.mjs` | NOT RUN. No file that a finished video uses was changed by me: only Python tools, card files, reports and the new `src/lore/eraCards.ts`, which nothing imports |
| Renders | none. The render lock was never taken by this session |
| Disk | 26 GB free at 02:01 |

## HONEST LIMITS, and what I would do next (first pass, as written at 03:00)

Since then: limit 1 (the people session's cast pack now dresses people after AD 500 from these cards; "Joseph in Egypt"
now finds the Egypt card), limit 3 (the letter A), limit 6 (four looks built), limit 8 (the coordinator installed the
nine skills) and limit 10 (the missed cuts) are closed or changed, and so are next steps 3, 4 and 5. Limits 2, 4, 5, 7, 9,
11 and 12 and next steps 1, 2 and 6 still stand as written.

Limits:
1. The cards are knowledge. Nothing was drawn from them. The cast pack cannot yet cast anyone after AD 500.
2. I read two cards line by line and every helper's report. I did not check each of the 1,864 lines.
3. Many lines marked A rest on an encyclopedia page about an object, not on the object's own record. They are really B.
4. The boards let wrong things in. The fixes cut the worst cases; they do not make a board safe unseen.
5. Wikimedia Commons limited our requests for the last two hours, and the Met refused at times. Boards made tonight are thinner than they should be. Too many boards were asked for at once: that was my doing.
6. The three picture upgrades were never rendered. The brief asked for three to five built, each with a sheet and a check. None is built.
7. The three most useful unused engines were not made easier. They are only named.
8. The nine skills are unchanged. Only a proposal exists.
9. The tall-frame measure was tuned on the same four videos it was tried on.
10. `tools/shots_from_probe.ts` misses cuts. Found, not fixed.
11. Stories before Abraham have no card. "Joseph in Egypt" falls between two cards.
12. Nothing here is proven to hold a single viewer.

Next, in this order:
1. Run every board again on a quiet day, one at a time, and keep the good sheets.
2. Correct the 25 older notes, one note file at a time, each from its card.
3. For the first video in a new period: design its people from part 1 of the card and add them to the cast pack.
4. Build the true-shape shadow first, behind an opt-in switch, with a before and after sheet and a golden run. Then the lamp, which needs the painted wall material changed.
5. Fix `shots_from_probe.ts` so the camera checks see every cut.
6. Use one unused engine in the next video on purpose: a hero set, most likely the Galilee shore.
