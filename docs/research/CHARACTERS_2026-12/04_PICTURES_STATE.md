# Stage 4 (picture ideas): running state

The lead writes here after every step, so a break loses nothing. Newest at the bottom.
Brief: scratchpad `stage4_brief.md` (the coordinator's). Nothing is committed by this stage.

## Plan (in order)
1. Read what exists (creative-visuals, shot-design ladder, picture_board.py, budget). DONE 2026-12-25.
2. Two helpers in the background (Opus, high): A = web research, raw notes in `04_raw_pictures_research.md`;
   B = measure the finished videos, raw notes in `04_raw_measure.md` + `04_measure.json`.
3. The bank: `docs/ideas/picture_bank/*.json` (kinds: action, meaning, view, time, humour).
4. The picker: `tools/picture_pick.py` (for / check / stats / --self-test).
5. Sheets: comps under `src/sheets/stage4/`, stills in `out/characters/stage4/`.
6. The one-second test with fresh helpers (one picture each).
7. Wire in: checklist step, BUILD_CHECKLIST, RULES_CURRENT, VIDEO_PIPELINE.
8. Skill text (not installed): `04_skill_fixes/pictures.fix.txt`.
9. Report: `04_PICTURES_REPORT.md`. Checks printed.

## Decisions so far
- Device words (one per bank entry, used to count repeats): see the bank's `_devices.json`.
- Every bank entry also carries a `rung` of the picture ladder, so the new tool agrees with `tools/picture_board.py`.
- The picker CALLS picture_board for an animatic and adds the device checks; picture_board is not changed.

## Log
- 2026-12-25 18:45: brief read, existing skill and tools read, state file made.
- 2026-12-25 19:05: both helpers reported. Research raw notes: `04_raw_pictures_research.md` (98 devices, sources marked
  P = page read, S = search summary only). Measure: `04_measure.json` + `04_raw_measure.md` (17 finished videos, 413 rows,
  all from frames; `whole` 39.0 %, eye level 83.8 %, never used: reflection, toolpov, ordinary). `bury` is not finished.
- Bank location chosen: `docs/ideas/picture_bank/` (JSON by kind + `_devices.json` + `_kits.json` + `channel_log.json`).
  The entries are written in a short line form in the scratchpad (`bank_src/*.txt`) and turned into JSON by
  `bank_src/build_bank.py`; the JSON in the repo is the truth afterwards.
- Checklist step planned: B2P, asked only where the beat sheet has `PIC:` lines (old videos show "not used").
- 2026-12-25 20:10: BANK WRITTEN and built: `docs/ideas/picture_bank/` (actions, meanings, views, time, humour +
  `_devices.json`, `_kits.json`). Counts after merging eight near-twins: see the build line (the picker's `stats` is the
  truth). Source lines: scratchpad `bank_src/*.txt`; builder `bank_src/build_bank.py <repo>`.
  NEXT: `tools/picture_pick.py` (for / check / stats / log / --self-test), then the channel log from `04_measure.json`.
- 2026-12-25 21:00: bank rebuilt after merging near-twins: 823 pictures (action 414, meaning 285, view 68, time 38,
  humour 18), 192 subjects. PICKER WRITTEN: `tools/picture_pick.py` (for / check / stats / subjects / show / log /
  --self-test); self-test prints PASS (77 checks). Channel log seeded: `docs/ideas/picture_bank/channel_log.json`
  (17 measured videos). No existing repo file changed so far. NEXT: the drawn proof (comps under `src/sheets/stage4/`).
- (The clock times above were written by guess and run about an hour ahead of the PC clock. From here on: PC clock.)
- 2026-12-25 19:59: PROOF DRAWN AND TESTED. Comps `src/sheets/stage4/` (Stage4Kit, Stage4Lines: 18 shots, Stage4Views:
  12 views, PicturesStage4), registered in `src/Root.tsx` as `PicturesStage4`. All 30 stills rendered under the lock,
  looked at, at least 14 repaired before the test. Stills: `out/characters/stage4/stills/`. Sheets (7):
  `out/characters/stage4/sheets/` (line1_baptism … line6_daniel, views_twelve). One-second test: 30 fresh helpers, one
  picture each, plus 4 after a repair; answers word for word in `out/characters/stage4/onesec_answers.json`.
  Lines: 12 pass, 2 part, 4 fail on the first try; after one repair each: L4B pass, L2C part, L3C and L5C still fail.
  Views: 11 pass, 1 part (from inside the jar). Ten bank entries carry "TESTED 2026-12-25" in their risk line.
- BANK FINAL: 831 pictures (action 419, meaning 288, view 68, time 38, humour 18), 192 subjects. Rebuild from the
  scratch sources only if they still exist; the JSON in the repo is the truth.
- PICKER FINAL: self-test PASS, 79 checks. It now reads only the spoken words of a beat (not the sheet's key lines)
  and the sheet's own `holy:` key. `stats` says that two devices (hidden, continuous) were never looked for.
- WIRED IN: checklist step B2P (opt-in; nicholas shows "not used"), `docs/BUILD_CHECKLIST.md` regenerated (one new
  row), `docs/RULES_CURRENT.md` section "Added 2026-12-25 (stage 4)", one clause in row C3 of `docs/VIDEO_PIPELINE.md`.
- FOUND WHILE TESTING: `tools/qa_story.py` warned "a key the sheet does not know" for `- PIC:` and took 4 points
  (88 to 84, under the pass mark). Fixed by adding `pic` and `tone` to its known keys (2 lines). Its self-test still
  prints PASS 139 of 139; furnace 88, baptism 96, nicholas 100 as before.
- EXISTING FILES CHANGED (6): src/Root.tsx, tools/checklist.py, tools/qa_story.py, docs/BUILD_CHECKLIST.md,
  docs/RULES_CURRENT.md, docs/VIDEO_PIPELINE.md. No shared rig or engine file. Golden not needed and not run.
- SKILL TEXT: `04_skill_fixes/pictures.fix.txt`, seven append blocks, not installed. The installer's --check parses
  it; it refuses five paths (its ALLOWED list), as in stages 1 to 3.
- WRITTEN: 04_PICTURES_RESEARCH.md, 04_PICTURES_DIAGNOSIS.md. NEXT: all checks, then 04_PICTURES_REPORT.md, then the
  hand-back.
- 2026-12-25 20:02: ALL CHECKS RUN after the last code edit, all pass (the lines are in the report, section 8).
  The checklist on nicholas prints the same as before this stage plus one row "not used B2P" (compared with the copy
  of the tool from before the edit). REPORT WRITTEN: `04_PICTURES_REPORT.md`. Render lock free. Nothing committed.
  STAGE 4 IS FINISHED on the lead's side. Open for the reviewer: the qa_story.py edit (two keys), the skill text
  (not installed), a one-second test by a person on a phone.
