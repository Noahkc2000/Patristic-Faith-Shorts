# Task 3, round 3: hold the viewer

Written 2026-12-24. Nothing was rendered, committed or posted. No skill file was changed.

## The main thing found

Four videos have a retention graph now, not two. The owner's own screen recordings of the Canon and Prayer graphs were still
in the Downloads folder, so both graphs were read again and kept as files. That changed four beliefs:

- **The first cut.** Our graphs do not show that keeping the first person matters. From 2 to 7 s, of the people still watching:
  Prayer lost 18.6 % and Joseph 21.5 % (they kept the person). Forgive lost 20.6 % and Canon 24.0 % (they cut away).
  It stays a craft rule.
- **"Prayer lost 23 points after 'It didn't.'" was wrong.** The graph is level from 48 to 51 s. 21.5 points go in the final second.
- **The jump to a new place is mixed.** Forgive and Canon lost viewers on one. Prayer held through one.
- **The early answer is still our best sign.** Canon lost 25.8 % of the people watching from 4 to 8 s. The other three lost
  15.0 to 18.2 %. But Canon also cut to two new places in those seconds. So it is one video, not proof.

## 1. What was done, with the proof

1. **The named job: rows 1 and 7 of `docs/what_holds_rules.md`.** Both now carry their numbers. Row 1 is "a craft rule; our curves
   do not show it". Row 7 is "1 video, weak" (Joseph falls 77 to 69 % over the last 40 %; 8.0 points lost, 7.2 expected).
   Rows 2 to 6 were checked and corrected the same way. The page was rebuilt.
   `python tools/retention_sheet.py --page` printed: `WHAT HOLDS OUR VIEWERS · 6 videos with numbers, 4 with a curve`.
   A comparison of the two files said: `rules carried over word for word: True`.
2. **Canon and Prayer: graph, sheet, strip of real frames, and what was on screen (written by eye).** Read with
   `tools/retention_from_recording.py`. Check on the method: Joseph's recording, read the same way, agrees with the Joseph file
   to within 2 points. "Average viewed" (72 and 81 %) is worked out from 0:36 of 0:50 and 0:42 of 0:52.
3. **Joseph: which file is live is settled.** The owner's recording plays the v2 opening (eyes closed, dark, no headline).
   `stats.json` said v3. The real shots and a strip replace the old plan.
4. **`tools/retention_sheet.py`:** the same stretches of every video side by side (first 2 s, 2 to 7 s, last 12 s, final second and
   others). This is the reader for the next upload's one test. `--help` works. A sudden fall in the final second no longer bends
   the trend. `--self-test`: `PASS  15 checks passed, 0 failed` (it had none).
5. **`tools/script_curve.py`:** a line is COSTLY only when the difference is two steps of the graph or more (was one and a half).
   Joseph's page contradicted itself before. Forgive's marks did not change. `qa_script_engine.py`: `PASS  41 checks, 0 failed` (was 40).
6. **`tools/hook_scorecard.py`:** a missing or misspelt `hook_len` is said out loud. Its self-test is new: `PASS  13 checks passed, 0 failed`.
7. **`tools/plan_variation.py`:** a misspelt hook length, slot or structure is refused. Its self-test is new: `PASS  8 checks passed, 0 failed`.
8. **`tools/qa_firstcut.py`:** a plan that names a person its own camera misses is NOT SURE, not a pass. An insert the plan says is
   part of the person passes. Pairs can be written once as `"same": ["santa=nick"]` in `hook_plan.json`.
   Self-test: `PASS  48 checks, 0 failed` (was 42). The nine real plans I ran give the same verdicts as before.
9. **Over-claims corrected** in the owner's page, the script card, the levers list, the research page, the engagement log, the
   winners analysis, and the messages of `qa_script.py` and `qa_story.py` (words only; `qa_story.py`: `PASS  139 of 139 checks`).

Also run, unchanged: `qa_question.py` 22 checks, 0 wrong · `predict_log.py` 26, 0 failed · `qa_hook_lab.py` 24, 0 failed ·
`yt_stats.py selftest` 7, 0 failed.

## 2. What was skipped, and why

- War and Goliath have no graph. I found no recording of them. They need one from the owner.
- `hook_len` was not written into the plans of videos already planned: their scores would not change.
- `docs/baptism/hook_plan.json` was not touched (another session).
- `docs/rules/UPGRADES_2026-12.md` still says "three videos that each closed their question early". The rules folder is kept word for
  word, so I left it. It is a merge item below.
- Reading limits: what was on screen was written by eye, to the nearest frame of a one-a-second strip plus the measured cut
  times. A graph says where people left, never why.

## 3. Every file created or changed

docs/what_holds_rules.md
docs/WHAT_HOLDS_OUR_VIEWERS.md
docs/canon/stats.json
docs/canon/retention_curve_2026-12-09.csv
docs/canon/retention_sheet.md
docs/canon/retention_sheet.csv
docs/canon/retention_strip.jpg
docs/prayer/stats.json
docs/prayer/retention_curve_2026-12-09.csv
docs/prayer/retention_sheet.md
docs/prayer/retention_sheet.csv
docs/prayer/retention_strip.jpg
docs/joseph/stats.json
docs/joseph/retention_sheet.md
docs/joseph/retention_sheet.csv
docs/joseph/retention_strip.jpg
docs/forgive/stats.json
docs/forgive/retention_sheet.md
docs/ideas/WHAT_WE_KNOW.md
docs/ideas/SCRIPT_AND_HOOK_CARD.md
docs/engagement_log.md
docs/assessment/2026-12-14_WINNERS_ANALYSIS.md
docs/research/TOPTIER_2026-12/03_LEVERS.md
docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md
docs/research/TOPTIER_2026-12/03_skill_fixes/README.md
docs/research/TOPTIER_2026-12/03_skill_fixes/round3.fix.txt
docs/research/TOPTIER_2026-12/03_ROUND3.md
tools/retention_sheet.py
tools/script_curve.py
tools/qa_script_engine.py
tools/hook_scorecard.py
tools/plan_variation.py
tools/qa_firstcut.py
tools/qa_script.py
tools/qa_story.py

**My mistake:** a `docs/joseph/retention_strip.jpg` was already there, not in git, made by someone else before this round. I wrote
over it without looking at it or keeping a copy. The new one is a labelled strip from `out/joseph_v2.mp4`. No page pointed at the
old one. If it is wanted, OneDrive's version history for that file may still hold it.

## 4. Staged skill blocks (prepared, NOT applied)

`python tools/apply_skill_fixes.py --check docs/research/TOPTIER_2026-12/03_skill_fixes/round3.fix.txt` printed:
`SKILL FIXES: PASS  21 changes in 7 files from 1 fix file(s): 21 to apply, 0 already in place; 0 do not fit`

1. `christian-storytelling-master/SKILL.md`, R3-1: the first cut is a craft rule (starts "Six videos have numbers. Two have a curve.")
2. `christian-storytelling-master/SKILL.md`, R3-1: the first cut is a craft rule (starts "Two videos agree on one thing: keep the first")
3. `christian-storytelling-master/SKILL.md`, R3-3: the jump to a new place is mixed (starts "A restart over a new place with new people co")
4. `christian-storytelling-master/SKILL.md`, R3-7: Joseph falls slowly, not flat; 45 sentences, not 24 (starts "in the 24 sentences we can measure")
5. `christian-storytelling-master/SKILL.md`, R3-7: Joseph falls slowly, not flat; 45 sentences, not 24 (starts "Joseph's refrain kept its last 40 % almost fl")
6. `christian-storytelling-master/SKILL.md`, R3-4: Prayer's loss is in the final second (starts "/ 6 ending / Three videos each show one form")
7. `retention-script/SKILL.md`, R3-4: Prayer's loss is in the final second (starts "[O: prayer −23 points]")
8. `retention-script/SKILL.md`, R3-4: Prayer's loss is in the final second (starts "/ Prayer / 63.3 / −23 points after "It didn't")
9. `retention-script/SKILL.md`, R3-7: Joseph falls slowly, not flat; 45 sentences, not 24 (starts "last 40 % almost flat (−0.43 points/s), end 6")
10. `retention-script/SKILL.md`, R3-7: Joseph falls slowly, not flat; 45 sentences, not 24 (starts "a refrain the viewer predicts + a late promis")
11. `retention-script/SKILL.md`, R3-7: Joseph falls slowly, not flat; 45 sentences, not 24 (starts "- A refrain the viewer predicts + a promised")
12. `retention-script/SKILL.md`, R3-1: the first cut is a craft rule (starts "- Keep the hook's subject on screen through t")
13. `swipe-stopper/SKILL.md`, R3-1: the first cut is a craft rule (starts "/ [O] Forgive v10 −16 at 4–6 s /")
14. `swipe-stopper/SKILL.md`, R3-4: Prayer's loss is in the final second (starts "- **Payoff right after the peak.** Prayer los")
15. `swipe-stopper/references/FIRST_2_SECONDS.md`, R3-1: the first cut is a craft rule (starts "→ −16 points between 4 and 6 s (Joseph, which")
16. `swipe-stopper/references/FIRST_2_SECONDS.md`, R3-1: the first cut is a craft rule (starts "audit W10] / Canon, Joseph, Trinity /")
17. `swipe-stopper/references/PLAYBOOK_0_7S.md`, R3-1: the first cut is a craft rule (starts "[O: Forgive v10 −16]")
18. `swipe-stopper/references/PLAYBOOK_0_7S.md`, R3-2: the early answer: Canon and Forgive, not Prayer (starts "/ [O] Canon, Prayer, Forgive lost viewers aft")
19. `variation-engine/references/HOOK_TIMING.md`, R3-1: the first cut is a craft rule (starts "canon answered at 3.9 s → −30 points 4–8 s; F")
20. `variation-engine/references/HOOK_TIMING.md`, R3-4: Prayer's loss is in the final second (starts "/ prayer −23 pts after "It didn't." (false en")
21. `instant-question/SKILL.md`, R3-2: the early answer: Canon and Forgive, not Prayer (starts "/ our own curves (Forgive) / a direction, two")

## 5. Merge items for the shared files (paste-ready)

**`tools/qa_all.py`:** none. The first-cut row calls the same tool the same way.

**`tools/checklist.py`:** one, step G2. Replace its last text
`write `shots` by eye from the strip; ONE change for the next video; a rule only after three videos agree`
with
`write `shots` by eye from the strip; read "The same stretches" table (last 12 s, and the final second by itself); ONE change for the next video; a rule only after three videos agree`
then run `python tools/checklist.py --write-md`.

**`docs/RULES_CURRENT.md`:** two.
1. In the row "The first cut", replace `Our evidence for it is one video (Forgive)` with
   `It is a craft rule: our four curves do not show it (docs/what_holds_rules.md)`
2. Add this row under it:
   `| "Prayer lost 23 points after It didn't" | a finding, used as proof for "nothing ending-shaped" | **Wrong, corrected 2026-12-24.** The curve is level there; the loss is in the final second. "Nothing ending-shaped before the payoff" stays as a craft rule |`

**`docs/rules/UPGRADES_2026-12.md`, if the coordinator allows a correction there:** `Our strongest signal is three videos that each closed their question early.`
becomes `Our strongest signal is two videos (Canon, Forgive) that lost viewers right after they answered early.`
