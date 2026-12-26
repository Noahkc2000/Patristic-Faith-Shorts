# 06: Stage 6 state (backgrounds, objects, every shot): running notes

The lead's own notes, kept current so a break loses nothing. Newest at the bottom.

## Started 2026-12-26, about 00:00

- Brief: scratchpad `stage6_brief.md` (the section "ADDED AFTER STAGE 5" wins).
- Rules held: no commit, no writes under `.claude/`, no finished video touched, everything new opt-in, golden after the
  LAST edit to a shared file (render lock `out/.render_lock`).
- Read: coordinator state (end), 03 report sections 6 and 11, 04 report section 11, 05 report sections 2, 7, 8, 11,
  05_verify section 9.

## The finished videos taken for the pass (10 with a final mp4)

| Video | Final file taken | Frames |
|---|---|---|
| baptism | `out/baptism/baptism_v1_final.mp4` | 1050 |
| cana | `out/cana/cana_v5.mp4` | 1462 |
| daniel80 | `out/daniel80/daniel80_v8.mp4` | 1373 |
| furnace | `out/furnace/furnace_v4_final.mp4` | 1433 |
| goliath | `out/goliath/goliath_hook8_final.mp4` | 1503 |
| nicholas | `out/nicholas/nicholas_v5_final.mp4` | 1374 |
| joseph | `out/joseph_v2.mp4` (top level of out/) | 1247 |
| wisemen | `out/wisemen_final.mp4` (top level) | 1344 |
| christmas | `out/christmas_v4_final.mp4` (top level) | 1636 |
| santa | `out/santa_v2_final.mp4` (top level) | 1488 |

Not in the pass: the 11 older comps with no mp4 on this PC (Ark, Jonah, Prayer, War, Trinity, Moment, Forgive,
Unforgivable, Hell, and the two older Goliath cuts). The brief asks for videos with a final mp4.

## Plan

1. Cut every mp4 into shots (hard cuts found from the frames, cross-checked with stage 5's list), one full-size frame and
   one strip a shot: `out/characters/stage6/shots/<video>/`.
2. Helpers (opus, high, two at once) look; I check a sample at full size.
3. Research (web) in parallel.
4. Checks: `tools/qa_world.py` with `--self-test`.
5. Repairs, opt-in. 6. Six rebuilt shots, sheets, clips, fresh eyes. 7. Wire in, owner's list, skill text, report.
8. Golden LAST.

## Log
- 00:10 to 00:55. Shots cut: 224 in the ten videos (script in the scratchpad: `cut_shots.py`; frames and strips in
  `out/characters/stage6/shots/<video>/`, `shots.json` in each). The cuts agree with stage 5's list from the code except
  where a scene has a hard cut inside it or two scenes share one camera.
- Ten look helpers (opus, high, two at once), one video each. Rows: `docs/research/CHARACTERS_2026-12/06_rows/<video>.json`.
  Totals: GOOD 3, FINE 102, WEAK 104, BAD 15. Shots touched by kind: empty 97, other 90, text 85, flat_people 80,
  physics 76, float_sink_pass 50, shadow 49, held 49, forbidden_zone 49, unclear 48, size 38, period_place 34, light 33,
  flat 21, busy 19, figure_ground 13, flicker 13, muddy 12.
- My own check at full size: 15 rows (the six BAD of cana 6, cana 10, daniel80 14, furnace 17, goliath 23, joseph 19, and
  nine by a fixed rule: every 14th row from the 8th: baptism 8, cana 5, christmas 15, daniel80 15, furnace 13, goliath 17,
  nicholas 13, santa 10, wisemen 19). The facts in every row were true in the frame. My mark was the same in 10 and one
  step kinder in 5 (goliath 23 and joseph 19: WEAK not BAD; cana 5, christmas 15, santa 10: FINE not WEAK). The helpers
  are strict by a part of a step; none was too kind.
- Web research helper done: `06_raw_world_research.md` (485 lines; about 80 sources, most through a summarising tool).
- Code inventory helper done: `06_raw_kit_inventory.md` (562 lines): where every kit piece is, what is safe to add.
- NEXT: helpers write the diagnosis, the owner's list and the research page from the rows and the raw notes; I build.

- 01:10 (26 Dec) The three helper pages are written: `06_WORLD_DIAGNOSIS.md`, `06_FINISHED_VIDEOS_LIST.md`, `06_WORLD_RESEARCH.md`.
- 01:10 to 02:00 BUILD, part 1 (all opt-in; tsc clean; prop kit check PASS 30455 checks):
  - NEW `src/engine/physics/WorldMotion.ts` (swingAt, setDownAt, pourAt, fillAt, fireTongues, lampFlameAt, smokeAt) and its
    self-test `src/engine/physics/qa_worldmotion.ts` (PASS, 77 checks).
  - NEW `src/engine/world/WorldFx.tsx` (RisingFire, LampFlame, PourArt, SplashArt, LiquidTop, Hang, ContactShade, SmokeArt).
  - NEW `src/engine/sets/KitWorld.tsx` (nicheOpening + DeepNiche, FlamePoint, APART). Kit.tsx itself NOT edited.
  - NEW `src/engine/world/ClearGround.ts` (valueOf, standsOut, groundFor, quietZone, keepQuiet, dressNear).
  - EDITED shared `src/characters/Person.tsx`: three new values of `Look.head` only ('babylonCap', 'persianCrown',
    'featherBand'), new `case` blocks before 'pilleus'. No other line touched. Golden needed.
  - EDITED `src/props/kit/PropCards.ts`: new array `PROP_CARDS_WORLD` (roundShield, bronzeCap, drinkingBowl) merged into
    `PROP_BY_ID` only; `PROP_CARDS` (the sheet's pages, the scatter) untouched. `PropArt.tsx` merges NEW `ArtWorld.tsx`.
    `tools/qa_props.ts` loops both arrays.
  - Copies of every file from BEFORE my edit: scratchpad `before/` (Person.tsx, checklist.py, PropCards.ts, PropKit.tsx,
    PropArt.tsx, PropKitSheet.tsx, Synagogue.tsx, Root.tsx, qa_props.ts, BUILD_CHECKLIST.md, RULES_CURRENT.md, VIDEO_PIPELINE.md).
- NEXT: the stage 6 test set and six shots in `src/sheets/stage6/`, stills, then `tools/qa_world.py`, the Synagogue floor option,
  the sheets, the fresh eyes, the wiring, the skill file, the report, golden LAST.

- After 02:00 (26 Dec; times here are the PC clock as the files show it: round 1 answers 02:13, round 2 answers 02:26)
  BUILD, part 2 and the PROOF:
  - NEW `src/sheets/stage6/Stage6Place.tsx` (one test set, six places by `opts.place`), `WorldStage6.tsx` (six shots, 2027
    people, each with a seed), `PhysicsClips.tsx` (three clips, old on top, new below), `qa_stage6.ts` (camera and reach
    of every shot). Nine test comps in `src/Root.tsx`, later a tenth (`Stage6Pieces`, see below). Used by no video.
  - The six: A cana 0:22 (BAD) = Stage6CanaFill f78; B nicholas 0:20 (WEAK) = Stage6NightRoom f45; C daniel80 0:30 (BAD) =
    Stage6KingDawn f45; D furnace 0:24 (WEAK) = Stage6Furnace f60; E goliath 0:36 (marked FINE, taken for the period pieces,
    said on the sheet) = Stage6Elah f45; F cana 0:24 (WEAK) = Stage6Steward f45.
  - Left out of the six and said on the sheets: the second servant and the wine moment (A shows John 2:7), the kneeling and
    the falling bag (B), the guards and the run (C), the shovel and the step back (D), the spear (E), the tasting (F).
  - The soft edge of the light kit (`edge` on `<Lit>`) is ON in all six, written on every sheet.
- FRESH EYES, round 1: six fresh helpers (opus, high), one picture each, the two questions. 0 of 6 pass. All six named the
  subject. 40 faults. Word for word: `out/characters/stage6/fresh/answers_round1.txt`.
- THE ONE REPAIR: Cana: the unlit niche, the mat, the door leaf and the back jars out; the head turned to the work; the
  jug drawn by the kit in a stretched arm. Night: coins out, arms hang, a calmer niche (`glow={0.4}`) with a bigger lamp,
  the two jars as 2D kit props, NEW `LightPatch` (KitWorld) for the window light. Dawn: a thicker stone with the cord all
  round, a plain ring (the `InkCylinder` left a black wedge), the crown's far rim hidden. Furnace: soft smoke, the two men
  apart with a hand against the heat, one floor pattern. Elah: the feather band drawn again, the shield arm shown, a
  narrower Goliath, the brook out. Steward: the bowl over the palm (`grip: [-0.5, 0]`).
- FRESH EYES, round 2: six NEW helpers. 0 of 6 pass. All six named the subject and what happens. 39 faults:
  `answers_round2.txt`. My sorting: about 18 are the people, about 21 the objects, the place or the light.
  Rule kept: "Repair once, then report as it is."
- AFTER round 2, seen by no fresh viewer: the stream starts at the jug's lip (`LIP_FIX`, measured on a 4x crop), and the
  Cana floor has one pattern (`tex="plaster"`). Written on sheet A and in `answers_round2.txt`.
- Sheets `out/characters/stage6/sheets/A..F` (was / now / the viewer's own words, "0 of 6 pictures passed" in the footer).
- NEW `tools/qa_world.py` (check, frame, era, cut, measure, --self-test). `measure` against the 224 marked rows is the
  honest size of it: weak. Text kept in the scratchpad file `measure.txt`.
- EDITED `src/engine/sets/places/Synagogue.tsx`: `opts={{floorApart: 1}}` lowers the ground under the paving by 2 cm.
  Without the option nothing changes. NOT proven by a clip that it stops the flashing.

- After round 2, to 02:50 by the PC clock, THE WIRING AND THE END:
  - NEW `src/engine/world/qa_clearground.ts` (20 checks, PASS). ClearGround is still used by no picture.
  - `qa_worldmotion.ts`: one silly line tidied. Still 77 checks, PASS.
  - Clips rendered again after the repairs: `phys_fire.mp4`, `shot_cana_fill.mp4`, `shot_furnace.mp4` (exit 0, looked at).
  - `tools/checklist.py`: two rows, D3W (the pieces) and E2W (the world check). `--write-md` rebuilt the page: 70 steps.
    Old tool against new tool on `nicholas --comp NicholasVideo`: the only difference is two lines, both "not used".
  - `docs/RULES_CURRENT.md`: the section "Added 2026-12-25 (stage 6)". `docs/VIDEO_PIPELINE.md`: not changed (it names
    skills, not single checks).
  - NEW `src/sheets/stage6/PiecesSheet.tsx` + comp `Stage6Pieces`: the three headdresses and the three kit cards on one
    sheet: `out/characters/stage6/sheets/G_new_pieces.png`. No fresh viewer saw it.
  - `tools/qa_world.py` tightened while every command was run once: a kit card is now found only where the kit is called
    with it. Before, `headKind: 'helmet'` of a far figure in goliath v3 was called a Roman kit helmet: a false FAIL. Self-test
    now 37 checks. `measure` must be run again for the ERA line.
  - Quotes checked against the kept answers: four of my own lines had words no viewer wrote ("a broken window", "a sheet",
    "bread, a hand, an egg", "a hat with a hole"). All four corrected or taken out in RULES_CURRENT and the skill file.
  - `06_skill_fixes/world.fix.txt`: six append blocks. `python tools/apply_skill_fixes.py --check` reads all six and refuses
    them only for the known reason (the paths are not in its ALLOWED list). Not installed.
  - All shared files were clean in git before my edits (HEAD = the copy in `before/`). Mine: Person.tsx +102 lines and one
    type line, PropCards.ts, PropArt.tsx, Synagogue.tsx, qa_props.ts, Root.tsx, checklist.py.
  - Golden started under the lock at 02:36:29 by the PC clock, after the LAST src edit (`PiecesSheet.tsx`, 02:35). No file
    under `src/` was edited since. Only `tools/qa_world.py` (02:38, a Python tool no render uses) and pages under `docs/`.
  - GOLDEN: `RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 11.5 min`. The 2 skipped are the
    fig tree video's background plates that are not on this PC (`public/figtree/plates/*.png`, ignored by git; stage 1
    reported the same two).
  - One reference board made and looked at: `python tools/ref_board.py "oil lamp" --era roman_judea` (out/refs/). Right
    size, wrong type (Roman picture lamps), one Chinese lamp, one indecent scene. Written in the report and the lamp card.
  - My six proof pictures against my own check: EMPTY warns on two (CanaFill, Steward). Written in the report.
- No permission was refused in the whole stage. No commit. Nothing under `.claude/` written.
- 02:50 to 03:00 ALL LISTED CHECKS run after golden, one after another (the lines word for word: the report, section 10).
  All 21 exit 0 and print PASS. `measure` run again after the period check was tightened: goliath now 1 trap, not 2.
- Found while comparing the checklist: a step shows DONE as soon as its result file exists. My trial run of the world check
  on Nicholas had written `out/qa/world/nicholas_world.json`, so E2W showed DONE for Nicholas. I moved my two trial files to
  `out/characters/stage6/work/world_check_nicholas/`. Old tool against new tool again: only two new lines, both "not used".
- `06_WORLD_REPORT.md` written. `out/.render_lock` is gone. Nothing committed. DONE: the hand-back is the last step.

- 2026-12-26, THE INDEPENDENT CHECK: done, see `06_verify.md`. Repairs by the checker: `WorldMotion.ts` (bad input), `WorldFx.tsx` (`fuel="logs"`, no thin
  hairs), `KitWorld.tsx` (niche colours), `ClearGround.ts` (empty list), `Person.tsx` (two headdresses drawn again), the stone, the cord, `qa_world.py`,
  `checklist.py` (E2W). Statements above that differ from `06_verify.md` are out of date. The skill text to install is
  `06_skill_fixes/world.APPROVED.fix.txt`, NOT `world.fix.txt`.
