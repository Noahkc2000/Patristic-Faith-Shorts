# 05 worlds, second pass: independent check

Made 2026-12-24 by a reader who did not build it. Commits checked: c1b787f, e74d58f, afaf4c7, 73be1ae, 8c813d9 (the worlds files have not
changed since, committed or uncommitted). Nothing was rendered, no source file was edited.

**Verdict: the work can stay in.** All four looks are really off, the counts are true, and no skin colour changes. One number is wrong
(the Cana cut is 65, not 64), one sentence on the owner's page is not true of its picture (W3, shadows "on the wall"), and five of
the ten skill blocks must wait for the owner.

## 1. Claims

| Claim | How it was checked | Result |
|---|---|---|
| Type check 0 errors | `npx tsc --noEmit` | TRUE, exit 0 |
| Light 3,415 checks | `npx tsx tools/qa_light.ts` | TRUE: "PASS  3415 checks, 0 failed, 1 warning(s)" |
| Sets 9, plus 25 new | `npx tsx tools/qa_sets.ts` | TRUE: "RESULT: PASS - 9 sets, 9 without a failure, 0 failures, 0 warnings"; row "seen through" 25 checks |
| Crowd 600 | `npx tsx tools/qa_crowd.ts` | TRUE: "qa_crowd: 600 checks, 0 failed, 0 warnings. PASS" |
| Period cards 28 | `python tools/era_card.py --self-test`; `check --all` | TRUE: "28 of 28 checks passed"; 18 of 18 cards PASS |
| Shot table 17 | `npx tsx tools/shots_from_probe.ts --self-test` | TRUE: "17 of 17 checks passed" |
| Pixel check PASS three times | the three logs were read | logs say 85 identical, 0 changed, 2 skipped. NOT RERUN here (the coordinator runs it) |
| All four looks off by default | every changed shared file read as a diff | TRUE, section 2 |
| Finds the missed cuts in Nicholas and the furnace | the tool was run again on both probe files | TRUE: Nicholas 945 and furnace 966 (known cut 964, probe step 3) are in the tables |
| Cana's cut cannot be seen in the camera record | the tool on the Cana probe; frames of the finished video | TRUE, but the frame is **65**, not 64 (section 7) |
| 108 A lines rested on encyclopedias: 66 / 19 / 23 | the table was added up; a script read every A line of the 18 cards | TRUE: 66 + 19 + 23 = 108; 1,199 A lines, 0 rest only on encyclopedia pages, 0 name no source |
| No finished video uses the looks | search for the switch names and for who imports the ready sets | TRUE: only test and sheet pages |
| The see-through helper cuts a person by the doorway | self-test read; pages 18 and 19 compared | The maths is tested. The PICTURE proves almost nothing: the two pages differ in 99 pixels, because the man already stood inside the doorway |

## 2. Gate table: what switches each branch, and what runs without it

| File | Gate (prop, or the context `WorldSwitches`) | Default | Path when it is absent |
|---|---|---|---|
| `src/engine/Stylized3DEnvironment.tsx` | `shapeShadows` | off (`sw.shapeShadows ?? false`, context `{}`) | the same `light` object goes in; the soft oval as before |
| the same | `air` | undefined | the fog is the old one, no filter on people |
| the same | `lights` | undefined | nothing drawn |
| the same | `light.mapSize` | 2048 | the old fixed number |
| the same | `shadowPose`, `shadowHead`, `shadowHeight`, `noAir` on a person | undefined | read only when a switch is on |
| `src/engine/light/LightKit.tsx` (`<Lit>`) | `RoomDimContext` | undefined | `dim = dimSaid ?? roomDim ?? true`: gives `true`, as before |
| `src/engine/sets/HeroSet.tsx` | `shapeShadows`, `air`, `roomShade` | undefined | the stage comes back unwrapped; the new lamp and room data are read by the shade and the checks only |
| `src/engine/world/World3D.tsx` | `shapeShadows`, `air` | undefined | as before; `place3D` now marks its things `shadowPose: 'ellipse'`, read only with the switch on |
| `src/engine/world/Crowd3D.tsx` | the same two | undefined | pose marks are written always and read only with the switch on |
| `src/engine/world/Crowd.ts` | `era` | undefined | `isCastPeriod(era)` is false: as before |
| `src/engine/sets/SeenThrough.tsx`, `light/RoomShade.tsx`, `ShapedShadow.ts`, `ShapeCaster.tsx`, `DepthAir.ts`, `LampRoom3.tsx` | new files | not called | nothing |
| `tools/shots_from_probe.ts`, `tools/qa_camera_plan.py`, `tools/era_card.py`, the cards | tools and text | | no pixels |

- **Is the old path the same code byte for byte? No. Is it the same picture? Yes, by reading.** The files gained empty hooks and `undefined`
  children on the old path. The values that reach the renderer are the same.
- **Change that is NOT behind an opt-in: none found.** The pose marks in `World3D.tsx` and `Crowd3D.tsx` are always written, but do nothing.
- In the same commit range but from the PEOPLE session, not this one: `Person.tsx` (a legs field in the probe marks), `Casting.ts`, `CastingLate.ts`.

## 3. The four pictures, at full size

| Look | After against before | Faults seen |
|---|---|---|
| W1 shaped shadows | **Better** | The shadow meets the feet. The old pale oval still shows round the feet. The edge is hard. Nicholas's head shape runs to the frame edge with no neck. On the father's wall the shape hides behind the daughter and reads as a dark lump at her shoulder, with a thin pale fringe |
| W2 deeper air | **Better, small** | Far people are now paler than the black ink of the stalls beside them, so they look a little see-through. The lane wall turns grey-mauve |
| W3 lamp on plain walls | **Better walls, faces too dark in the main picture** | No rings on plain walls. The third man's face falls from 59 to 37 % brightness and reads muddy. The version with people dimmed three quarters of the way (47 %) is the better one |
| W4 room shade | **Upper Room and door better, Nazareth a little better, cave the same** | No rings, no bands. The Upper Room wall by the lamp stays a little olive. A soft dark strip lies on the night ground just outside the open door |

Two sentences to correct in `05_DECISIONS_WORLDS.md` before the owner reads it:

- W3 says "the flame throws each person's own shape on the wall". In the picture it does not: 0 pixels of the wall darken, only the floor
  (18 % of it), and the three shadows run into one dark wedge. Say "on the floor".
- W3 and W4 say "nothing but the switch is changed". The people are dimmed more as well (from 0.45 to the full amount). Say so.

## 4. W4 and the rule SKIN-HUE PROTECTION

**Verdict: W4 KEEPS the rule for people.** The warm darkness lies only over the set. It is drawn inside the two 3D canvases; the people are a
separate layer between them. People are only dimmed, by a brightness filter. The same skin patch, 11 by 11 pixels (three shade-side patches are smaller):

| Patch | Hue | Saturation (relative) | Brightness |
|---|---|---|---|
| Upper Room, man's forehead | -0.3° | 0 % | 65 to 50 |
| Upper Room, man's cheek | -0.5° | -1 % | 66 to 51 |
| Upper Room, woman's forehead | +0.1° | +1 % | 72 to 56 |
| Nazareth, woman's forehead | +0.1° | +1 % | 65 to 58 |
| Nazareth, woman's shade side | -0.5° | 0 % | 64 to 58 |
| Upper Room door, man's brow | -0.5° | 0 % | 68 to 57 |
| Upper Room door, man's shade side | -0.1° | 0 % | 57 to 48 |
| Cave, woman's forehead | +0.3° | -1 % | 70 to 68 |
| Cave, man's brow | -0.1° | +1 % | 57 to 55 |

Worst skin change: 0.5° and 1 %. The rule allows 5° and 10 %. W3 was measured too: worst 0.7° and 1 %.
The SET does change colour, on purpose: walls and floor turn by up to 3.4° and gain 7 to 20 % saturation (relative). CLAUDE.md also says "darkness overlays
are hue-neutral black". A warm overlay on the set departs from those words, though not from what they protect. If the owner says
yes to W4, add the line in section 8.

## 5. Period cards: 24 A lines sampled at random

- 12 of the 48 A lines the re-read touched (byzantium 7, constantine_fathers 2, roman_judea 3): **12 of 12 pass.** Each names a dated object or text and a
  second source that is not an encyclopedia.
- 12 of all 1,199 A lines (8 cards): **12 of 12 pass** (museum records, reliefs, a dig-site thesis, Scripture).
- Four of the new sources were opened: the Great Palace mosaics, the Galilee boat, the year 2 coin, the Magdala stone. All four say what the card says.
  The other links were NOT opened.
- Weak but true: some byzantium lines lean on one private website (The Byzantine Legacy), not on a museum record. It says scholars date the
  Great Palace floors anywhere from the 400s to about 700, so the card's "500s" for R100 is tighter than its source.

## 6. The ten skill blocks

| # | Block | Mark | Why, or what changed |
|---|---|---|---|
| 1 | painted-light 3c: shadows, air, lamp rooms | HOLD | how to use W1 to W4, all OFF; it also replaces the installed `dim` 0.4 to 0.5, which is right while W4 is off |
| 2 | painted-light, limits line | HOLD | true only after a yes to W4; the installed line is true today |
| 3 | WORLD_CARD step 3 | HOLD | tells the reader to use W1 to W4 |
| 4 | staging-logic, `shadowPose` | HOLD | only means something with W1 on |
| 5 | shot-design, cuts.txt | REWORD | "does not move at all" was too narrow; says which frame to write and that the probe step limits it |
| 6 | object-truth, letter A | REWORD | it left out dated texts and pictures, which the cards' own README allows; Scripture lines would have looked wrong |
| 7 | living-world, crowd shadows | HOLD | only means something with W1 on |
| 8 | staging-logic, `<SeenThrough>` | REWORD | moved from 4c to 4d, where the window rule already is; shorter; one pointer line in shot-design; the claim "seen" dropped (section 1) |
| 9 | living-world, later periods | REWORD | an old person still has a stick in the last hundred years, the code says |
| 10 | staging-logic, one stage name | SAFE | shortened |

SAFE 1, REWORD 4, HOLD 5. The five are in `05_APPROVED2.fix.txt` as six changes in four files.
`python tools/apply_skill_fixes.py --check` on it prints **FAIL, 6 do not fit**, for one reason only: the tool's ALLOWED list does not hold
`shot-design`, `object-truth`, `staging-logic` or `living-world`. With those four added in memory (the tool itself was not changed) the same check
prints **PASS, 6 to apply, 0 do not fit**: every anchor is in today's files exactly once.

## 7. `docs/cana/cuts.txt`

- **What it is for.** Some cuts change the picture while the 3D camera stays still (here: a flat zoom from the medium shot to the close one).
  The camera record cannot show them. `tools/qa_camera_plan.py` reads the frame numbers from this file and passes them to
  `tools/shots_from_probe.ts`, so its table made from the picture gets that row.
- **What the video shows** (`out/cana/cana_v5.mp4`, frames 60 to 68 looked at, frames 0 to 139 measured): frames 60 to 64 are the medium shot, frame 65 is the first
  close one. The code agrees: the shot starts at 2.14 s, which is frame 64.2, so 65 is the first frame that shows it.
- **HOLD the number 64. GO with 65.** With 64 the table cuts at frame 63, with 65 at frame 66 (the probe step is 3). Content for the file:

```
# frames where the picture cuts but the 3D camera does not move (first frame of the new picture, counted from 0)
65   # shot 1 to shot 2: the medium shot of Jesus to the close one
```

- Low stakes: Cana has a table by hand (`docs/cana/shots.json`), which is used first. The hand table says 64.0 for this cut; one frame early, harmless.

## 8. MERGE ITEMS (exact text)

**A. `docs/RULES_CURRENT.md`**, after the line "(Stepped bodies "on twos", T14, is not in that list and is also still OFF.)":

```
**Four looks for PLACES, also OFF until the owner's yes (2026-12-24).** Pictures and advice:
`docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`. Do not use them in a video.

- W1, a shadow in the shape of the person (`shapeShadows`): in place of the soft oval on a 3D set.
- W2, deeper air (`air={{subject, deepest}}`): far people sit in the haze of the wall beside them.
- W3, a lamp that lights the room (`lampRoom3`): plain walls only; on painted walls it draws rings.
- W4, a lamp-lit ready set that goes dark away from its lamps (`roomShade`).

Until a yes: keep `<Lit dim>` at 0.4 to 0.5 in an evenly bright ready set. These are tools, not looks, and may be used now:
`<SeenThrough>` (a person beyond a door or window), `planCrowd({era})` for later periods, `docs/<video>/cuts.txt`.
```

**B. `docs/decisions/PENDING_SWITCHES.md`**, a new part just before "## What is not on this page" (that file has another session's uncommitted
changes: merge by hand):

```
## Four more looks, for PLACES

They have their own page, with one picture each: `docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`. Answer with the letters.

| # | The look | Advice | How big is the change |
|---|---|---|---|
| W1 | A shadow in the shape of the person | YES | clear, wherever the sun or the moon is low |
| W2 | Deeper air: far people sit in the haze | YES | small |
| W3 | A lamp that lights a plain-walled room | YES, with the people dimmed less than in the picture | large |
| W4 | A ready-made lamp-lit room goes dark away from its lamps | YES | large in the Upper Room, gentle elsewhere |

All four are OFF. No finished video uses them. Faces get darker in W3 and W4, but the skin keeps its colour (measured).
```

**C. Only after a yes to W4**, in `docs/RULES_CURRENT.md`:

```
| Darkness overlays | "hue-neutral black" | **Still so for anything that lies over a PERSON.** The room shade of a ready set (W4) may be warm, because it lies on the set only |
```

**D.** `docs/cana/cuts.txt` with the text in section 7. **E.** The two sentences on the owner's page (section 3).

## 9. STILL WEAK

1. No look has been seen in motion. The proof is stills and one set of test pages. A shadow that swims or a shade that crawls would not show.
2. W3's main picture shows it at its worst (muddy third face). Make it again with the people at `dim={0.75}`.
3. With W1 and W3 together, people near each other throw one joined wedge, not three people.
4. The see-through helper has no convincing picture. A man half behind the door frame would show what it does.
5. W4 treats the room as a box, and only three of the nine places know their lamps.
6. A later-period crowd still stands in an ancient market. Only the dress is right.
7. A cut the 3D camera takes no part in must still be typed by hand. Reading it from the video's own pictures would find it (here the step at frame 65
   was 53 levels against 1 to 3 for its neighbours).
8. NOT VERIFIED: the pixel check (not rerun), render time with the switches on, the A-line links other than the four opened.
