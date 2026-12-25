# Stage 1, the LOOK of the people: state (keep current; read first after a break)

Started 2026-12-25. Lead: this session. Nothing is committed by this stage (the coordinator commits).

## STATE: FINISHED (2026-12-25). The hand-over is `01_LOOK_REPORT.md`.

## Done, in order
1. Read what we have. Looked at our people in six finished videos (`out/characters/stage1/frames/`, `crops/`).
2. Research: `01_raw_look_research.md` (helper, 64 findings), plain summary `01_LOOK_RESEARCH.md`.
3. Diagnosis: `01_LOOK_DIAGNOSIS.md` (ranked, with crops, and what two blind checks found).
4. Built, all opt-in:
   - `Person.tsx`: `shadeLook: 'contact'`, `faceLook: 'grown'`, `shoulderLook: 'joined'`, `shoeLook: 'legs'`,
     `restLook: 'calm'`; look fields `hairLine`, `beardCut`; face fields `browY`, `mature`.
   - `Proportions.ts`: `grownFace(look)`. `RealHair.tsx`: three hairlines. `Casting.ts`: `castRig2027(p)`.
   - `Lampstand.tsx`: ONE word `<LampstandStyle people="2027">` (bundle `LAMPSTAND_PEOPLE_2027`, list `LAMPSTAND_2027`);
     the held stance in `LAMPSTAND_PER_SHOT`; `LAMPSTAND_PENDING` rewritten to what is really still off.
   - Sheets: comp `LookStage1Sheet` pages 0 to 9; `tools/look_stage1_sheets.mjs`; pictures `out/characters/stage1/sheets/`.
5. Two blind checks (Opus high, no notes, sides shuffled): `out/characters/stage1/blind_check/`, `blind_check2/`.
   Both picked the new look on every adult. Twelve faults they named were repaired (list in the diagnosis).
   The last five repairs were judged by eye only.
6. Decided the twelve waiting looks and the four new ones: `docs/decisions/PENDING_SWITCHES.md` (top),
   `docs/RULES_CURRENT.md` ("Added 2026-12-25"), checklist step D1L.
7. Skill text staged: `01_skill_fixes/look.fix.txt` (five blocks; the install tool refuses their paths: see the file's head).

## Checks on the final code
- `npx tsc --noEmit`: no output. `node tools/qa_rig.mjs --self-test`: PASS, 80 of 80. `npx tsx tools/qa_cast.ts`: 110 passed.
- Golden: run 1 PASS, run 2 PASS (85 identical, 0 changed, 2 skipped), run 3 on the FINAL code: `RESULT: PASS — 85 identical (3 within rounding noise), 0 changed, 2 skipped, 7.9 min`.

## Traps met (for whoever touches this next)
- `LAMPSTAND_APPROVED` must not grow: the golden sheet `LampstandSwitchTest` prints its length.
- `castRig`, `adultFace`, `PROPORTIONS` and the default `LampstandStyle` are drawn by golden sheets: add, never change.
- Not committed, not pushed. The coordinator commits.

## What I see by eye (before the sheets)
- Adults read as toddlers with beards: a head wider than the chest on a peg body (2.44 heads).
- Every man shares one head: same egg, same fringe down to the brows, same wide gap between eye and brow.
- Beards are one dark bib shape; only the length and colour change.
- The body is a bell: sleeves the colour of the robe, one shade stripe, nothing under the chin.
- Women with lashes look like dolls. A beardless young man reads as a boy of six.
- Good and to keep: clear faces at phone size, warm skin range, Christ's design, the flesh hands, period dress, age lines.

## Decisions so far (with reasons)
- New looks are switched on by ONE word on a new video (`people="2027"`), never by changing a default: the golden list
  holds sheets that use the defaults (LampstandSwitchTest, ProportionTest, CastSheet, DesignBible) and finished videos must
  not change.
- No body-shape (waist) look: with arms hanging, the arms ARE the upper outline; a waist would hide behind them. The gain
  goes to proportion, shade, hairline and beard outline instead.
- No coloured inner lines this stage (many strokes to touch, modest gain): named in the report as left.

## Work orders (04_RIG_WORK_ORDERS.md): which are LOOK (mine) and which are not
- 1 golden list (guard): mine, if time allows a `--make --only` run for new sheets only.
- 4 probe records shoes / held thing: look consistency; left unless time allows.
- 5 turned bodies, 8 kneel cloth, 9 later-period clothes: looks, but each waits for a video that needs it.
- 2, 3 (hands change shape over time), 6 (mouth), 7 (listener head): motion and mouths, stages 2 and 3.

## Files changed or created by this stage (exact paths)
The full list is in `01_LOOK_REPORT.md` ("Every file changed or created").
