# Stage 3 (mouths and physics): the state

25 December 2026. Written by the stage 3 lead for the coordinator. Nothing is committed.

## Done

1. **Read**: the rig's mouth (`Person.tsx`, `mouthSmooth`), the life layer of stage 2, the physics kits, the hooks, the rules.
2. **Research**: `03_MOUTH_PHYSICS_RESEARCH.md` (two helpers' raw notes beside it: `03_raw_mouth_physics_research.md`,
   `03_raw_physics_inventory.md`).
3. **Measured the finished videos** before choosing a cause: `03_MOUTH_PHYSICS_DIAGNOSIS.md`. Numbers in
   `out/characters/stage3/numbers/` (`mouths_finished_videos.txt`, `mouths_rhubarb_cue_files.txt`,
   `motion_finished_videos.txt`).
4. **Built**, all opt-in:
   - `tools/mouth_track.py` (the sounds of a voice file, with times), `src/engine/face/PhonemeMouth.ts` + `src/data/mouth_shapes.json`
     (the mouth), `<LampRig says={...}>` (plays it).
   - `src/engine/physics/TrueMotion.ts` (`dropAt`, `tossAt`, `heavyAt`, `bodyMoveAt`, `jetAt`, `kneelFramesFor`), `PhysMark.tsx`.
   - Per shot: a kneel that takes the time the age needs, in two moves (`kneelFrames={kneelFramesFor(age)}`). It came with
     the word `people="2027"` at first; the independent review took it off (a "small" gain, "only less bad").
   - Two checks: `tools/qa_mouth.py`, `tools/qa_truemotion.py`. Four checklist steps: D3M, D3P, E2M, E2X.
5. **Proved on clips**, old way on top, new way below: `out/characters/stage3/clips/` (6 mouth clips with sound and their
   strips, 6 physics clips).
6. **Blind reviews**: three rounds, six fresh reviewers. Mouths: the new way picked on 18 of 18 lines; the third
   reviewer: "yes with small faults". Physics: the new way picked on 5 of 6 (the OLD bag preferred), 5 of 6 (the OLD
   kneel preferred) and 6 of 6 shots; the kneel only by a "small" margin, "only less bad". After each round I repaired
   what the reviewer named. Their words are in the report's appendix. Packs: `out/characters/stage3/review/blind_1/`, `blind_2/`, `blind_3/`.
   The keys are outside the packs (scratchpad).
7. **Written**: this page, the research page, the diagnosis, the report, the skill text
   (`03_skill_fixes/mouth_physics.fix.txt`, NOT installed), the section "Added 2026-12-25 (stage 3)" in
   `docs/RULES_CURRENT.md`, "Added by stage 3" in `docs/decisions/PENDING_SWITCHES.md`, the checklist.

## Finished at the end (the last run of every check is in the report, section 9)

- The golden check after the LAST edit to a shared file (`src/hooks/useBiomechanics.ts`, 16:48): `golden_run6.log`
  in `out/characters/stage3/numbers/`. Its last line is in the report, section 9.
- `golden_run5.log` printed FAIL with 1 changed: GoliathVideoV4 frame 676, 8 pixels in a block of 8 by 4, turned green.
  The same code rendered again (`--only GoliathVideoV4`) printed PASS, 3 identical. Run 6 is the whole set again. I read
  it as a one-off fault of the render, not a change of the video. The coordinator may want its own run.
- Earlier golden runs, all PASS with 0 changed: `golden_run1.log` to `golden_run4.log`.

## Open for the coordinator

1. **Install the skill text.** `python tools/apply_skill_fixes.py --check docs/research/CHARACTERS_2026-12/03_skill_fixes/mouth_physics.fix.txt`
   reads 4 blocks and refuses the paths, as it did for stages 1 and 2 (the tool's list of allowed files does not hold
   them). I did not write under `.claude/`.
2. **Commit.** I did not. Not for git: everything under `out/`, the sound files. New files to add: see the report, section 10.
3. **`tools/qa_motion.py` is NOT changed.** I had written my new check over it by mistake, found it, put the committed
   file back (same hash as HEAD) and named mine `tools/qa_truemotion.py`. `git status` no longer lists `qa_motion.py`.
4. **`package-lock.json` and `assets/LICENSES_polyhaven.txt`** were modified before this stage. Not by me.
5. **On this PC, outside the repo:** `pip install pocketsphinx cmudict` (seven packages from PyPI).
6. **A folder to ignore:** `out/characters/stage3/review/blind_1p/` is a discarded first try (files are not deleted).
7. **The hook asks for `qa_all.py` after every render.** I did not run it on the 3 to 6 second test clips: they have no
   captions, hook or master. The same choice as stage 2.

## Decisions I made (the owner is away; "decide, don't ask")

- The mouth needs to be told who speaks which words, so it cannot go on with the one word. It is per line, and it is
  the rule for every new video (checklist D3M, E2M).
- Teeth in the talking mouth: built, OFF. A line can ask (`teeth: true`). Never on a holy figure.
- A holy figure's mouth: small and calm (`holy` on the rig is enough: true only since the review's repair in `PhonemeMouth.ts`).
- The kneel times are the real times halved, for a Short.
- No finished video was changed, also where its mouths are plainly off.
- Rhubarb was not downloaded. The new mouth track uses PocketSphinx from PyPI.

## Not done (in the report, sections 6 and 7)

- A kneel with a visible lean, one knee first in the DRAWING, a hand to the ground; the robe that changes its drawing
  on the first frame of a kneel.
- Flames that rise, a splash, smoke that travels, cloth in wind or in a run or a fall.
- Legs that bend when a body sinks or rises behind nothing.
- The motion check sees feet, necks and marked things only.
- I did not listen to anything.
