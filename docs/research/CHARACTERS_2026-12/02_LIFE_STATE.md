# Stage 2 (how alive the people are): state

Last update: 25 December 2026, the stage is finished. The lead keeps this page current.

## Done

- Step 1, read what exists: `02_raw_inventory.md` (the floor, the kits, BUILT BUT NOT USED).
- Step 2, measure: tool `tools/qa_life.py` (`--self-test` 26 of 26), every-frame probes of nine finished videos in
  `out/qa/life/`, numbers in `out/characters/stage2/numbers/`. Picture tool `tools/life_strip.py`.
- Golden guard first (work order 1): the six newest videos were added to the golden set before any rig edit.
- Step 3, research: `02_raw_life_research.md` (75 sources), the page for the owner `02_LIFE_RESEARCH.md` (42 cited).
- Step 4, diagnosis: `02_LIFE_DIAGNOSIS.md`.
- Step 5, build:
  - the life engine `src/engine/life/` (`LifeCard.ts`, `ShotLife.ts`, `OwnLife.ts`), `LampRig alive=`;
  - work order 7 (the listener's head): `mirrorHead` in `Conversation.ts`, used by the plan;
  - a walking bare leg with a knee (`legs: 'jointed'`, `FootRoll.ts`);
  - the back view: arms that differ, thumbs toward the body (the calm rest now works from behind);
  - the crowd kit draws the people of 2027;
  - the proof comp `LifeStage2Clip` (7 shots, TODAY / AUTO / NEW), `LifeStage2Walk`.
- Step 6, blind check 1: a reviewer who did not know the sides picked NEW in 5 of 6 pairs; found sleepy, square eyes
  on NEW in three shots and preferred TODAY's Christ (two sample frames were blinks).
- Step 7, decided and switched on: bundle `LAMPSTAND_PEOPLE_2027` gained `life: 'own'` and `legs: 'jointed'`;
  lists in `Lampstand.tsx`; `LAMP_STEP_2027 = 172`; `docs/decisions/PENDING_SWITCHES.md`; `docs/RULES_CURRENT.md`;
  checklist step E2L (`tools/checklist.py`, `docs/BUILD_CHECKLIST.md`).
- Skill text prepared: `02_skill_fixes/life.fix.txt` (five blocks; the coordinator installs).

## Running

- Nothing.

## Finished at the end

- Repairs after blind check 1 (three rounds): open resting eyes for everyone (nothing narrows the eyes except a blink),
  whole blinks and no forehead lines for holy people, `seenAt`, one held gesture a short sentence, people moved so no
  hand crosses another person.
- Blind check 2: NEW picked in 5 of 5 pairs, Christ included ("clear, not large").
- Blind check 3 (the three repaired shots): NEW picked in 3 of 3 ("small to clear").
- Final checks run by the lead: golden PASS (103 identical, 0 changed, 2 skipped; log `golden_7_final.log`), tsc 0 errors,
  qa_rig 80 of 80, qa_cast 110, qa_shotlife 49, qa_face ALL PASS, qa_life 26 of 26, checklist nicholas runs.
- The report: `02_LIFE_REPORT.md`. Nothing is committed.

## Open (for the coordinator)

- Install the skill text: `02_skill_fixes/life.fix.txt` (five blocks).
- Commit: the file list is in the report, section 10.
- To stage 3: mouth work order 6, the cloth `feet` fault, the shut-eye glint.

## Decisions (one reason each)

- Work orders: 7 done. 1 done for the six newest videos (the golden guard). 2 and 3 NOT done as written (the touch
  planner's resting hand; the back-view hand that changes over): the back view got resting arms another way.
  6 (mouths) goes to stage 3. 4, 5, 8, 9 are not this stage's.
- "Before" in every comparison = `people="2027"` as stage 1 left it, with typed acting as in the newest videos.
- The life score is a warning only. Every number was checked by eye on a strip.
- Step: 172 on the grown body (150 shuffles, 186 over-reaches on bare legs).
- Cloth: per shot only (invisible in a calm walk on a phone; `feet` in the cloth track buckles the skirt: open fault).
- Own life joins the word (quiet layer only, the scene's typing wins); the life plan is per shot (it needs to know who
  speaks and who looks where).
- A head turn from behind (`yaw`) stays off: it does not draw cleanly.
- Three hand habits are out of the pool until redrawn.
