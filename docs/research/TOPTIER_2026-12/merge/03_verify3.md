**INSTALL WITH THESE CHANGES** (area 03, hold the viewer, round 3; independent check, 2026-12-24)

The new curves are real and the tools are sound. Five rows of the rules page say more (or less) than their numbers. The page the
owner reads repeats one of them. Fix the texts in section 2, then use `merge/03_APPROVED3.fix.txt`, not `round3.fix.txt`.

I changed nothing except this file and `03_APPROVED3.fix.txt`. No render, no probe, no commit.

## 1. Re-run table

| Proof | Result |
|---|---|
| `retention_sheet.py --self-test` | same: PASS, 15 |
| `qa_script_engine.py` | same: PASS, 41 |
| `hook_scorecard.py --self-test` | same: PASS, 13 |
| `plan_variation.py --self-test` | same: PASS, 8 |
| `qa_firstcut.py --self-test` | same: PASS, 48 |
| `qa_story.py --self-test` · `qa_question.py` · `predict_log.py` · `qa_hook_lab.py` · `yt_stats.py` | same: 139 · 22 · 26 · 24 · 7, none failed |
| Real plans keep their first-cut verdict | same. I ran the old and the new tool on ten plans; only one message text differs |
| `WHAT_HOLDS_OUR_VIEWERS.md` is built from the files | same: I rebuilt it in memory and it is identical |
| Numbers per stretch in the four `stats.json` | same: all recomputed identically |
| `apply_skill_fixes.py --check round3.fix.txt` | same: PASS, 21 changes in 7 files |

**The curves.** Prayer comes from `RecordIt-1796793598.MP4` and Canon from `RecordIt-1796793699.MP4` (the owner's screen recordings,
in Downloads), read with `tools/retention_from_recording.py`. I read both again. Every value is the same, also at four different
moments of each recording. One pixel is 0.31 points, but the drawn line is 4 to 5 pixels thick, so the honest error is about
1 point. The average of each curve agrees with YouTube's own "average viewed" (Canon 73 against 72, Prayer 81 against 81).

**Prayer's 23 points: the correction is right.** The curve is level from 48 to about 51 s, through "It didn't." The fall starts at
about 51.0 s. The loss is 21 to 25 points, all in the final second.

**The Joseph strip is right.** I compared all 42 frames with every 30th frame of `out/joseph_v2.mp4`; they match. The owner's recording
of the live video shows the same v2 opening. It can be made again with this command (tested; no render needed):
```
ffmpeg -y -i out/joseph_v2.mp4 -vf "select='not(mod(n\,30))',scale=162:288,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text='%{eif\:t\:d} s':x=6:y=6:fontsize=22:fontcolor=white:box=1:boxcolor=black,tile=10x5" -fps_mode passthrough -frames:v 1 -q:v 3 docs/joseph/retention_strip.jpg
```
Without `fontfile=` this ffmpeg crashes. The Canon and Prayer strips are right too.

## 2. Faults, worst first

**F1. The jump to a new place (`docs/what_holds_rules.md`, third row).** "2 videos lost, 1 held" rests on Canon at "1.7 times". Our two
tools draw two different trends. `script_curve.py` gives Canon 1.7 times. The sheet's own trend gives 1.1 times (7.0 points lost, 6.4
expected), and Canon's sheet does not mark those seconds. Forgive's number in the same row uses the sheet's trend, so the row mixes two
rulers. "Because he was in the same trouble" is a guess. A curve says where people left, never why. Paste:
```
| Do not jump to a new place with new people on a line that only sets up. | Forgive 16 to 20 s ("Jesus told this story", a new street, then a new hall a second later): 8.6 points lost where 4.7 is expected. Canon 16 to 21 s (a map, then Justin at a desk): unclear, 1.1 or 1.7 times what is expected, depending on which of our two trends is used. Prayer 17 to 22 s jumped to Paul in a new room and held (about 0.6 times by both). Perhaps because the new man was in the same trouble; that is a guess. | 1 video lost, 1 unclear, 1 held |
```
The same claim must change in:
- `docs/ideas/WHAT_WE_KNOW.md` line 24: `Forgive lost viewers there. Canon is unclear. Prayer did the same thing (from Jesus to Paul) and held them.` Last cell: `mixed: 1 lost, 1 unclear, 1 held`.
- `docs/ideas/SCRIPT_AND_HOOK_CARD.md` line 41: `OURS mixed: Forgive lost viewers on such a jump, Canon is unclear, Prayer held`.
- `docs/research/TOPTIER_2026-12/03_LEVERS.md` line 25: `Set-up jumps are mixed: Forgive lost, Canon is unclear, Prayer held.`

**F2. New information (sixth row) leaves out the video that disagrees.** Prayer's turn "Instead, God told him..." (24 to 31 s) lost 8.3 points
where 6.7 is expected, 1.2 times by both trends. Prayer's own sheet marks 27 to 29 s. Add to the row:
`Prayer 24 to 31 s ("Instead, God told him..."), also new information, lost 1.2 times what is expected.` Strength: `1 video for, 1 against`.
In `SCRIPT_AND_HOOK_CARD.md` line 45 and `03_LEVERS.md` line 30 write: `OURS mixed: held in Forgive, not in Prayer`.

**F3. Nothing ending-shaped (fourth row).** The only ending-shaped line, "It didn't.", held level. The 4 points went on "Let this cup pass from me.",
a repeated line, not an ending. So "1 video, a small loss" is too strong. One thing is too weak: the other three videos lost only 1 to
3.5 % of those watching in their final second, and Prayer lost 38 %. That difference is real; its cause is unknown. Paste as strength:
`a craft rule; our curves do not show it` and add to the row: `The other three videos lost 1 to 3.5 % of those watching in their final second, Prayer 38 %. That is a real difference and we do not know its cause.`
In `tools/qa_script.py` line 167 the message ends: `(a craft rule; our curves do not show it)`.
In `SCRIPT_AND_HOOK_CARD.md`, row "The answer", the end becomes: `for "ending-shaped": HOUSE`.

**F4. The refrain (seventh row).** Joseph lost 8.0 points where 7.2 is expected: nothing beyond its own trend. "1 video, weak" is too strong. Strength:
`a craft rule; our curves do not show it`.

**F5. The early answer (fifth row).** The numbers are right, and the row itself names a second cause (a cut to a new hall at 4.7 s). Strength:
`1 video, a clear loss; the cause is not clear`.

**F6. A question on screen (eighth row)** leaves out three measured openings. Add: `No question on screen: Joseph 70.3, War 64.5, Prayer 63.3, Goliath 60.0 %.`

**F7. `03_HOLD_VIEWER_RESEARCH.md` line 314** still says "a line that only announces a story lost more than its neighbours (two curves)". It is one curve (Forgive).

**F8. Small.** Canon's answer is given at 3.7 s and at 3.9 s. The sentence starts at 3.7 s, the word "didn't" at 3.9 s. Use 3.7 s.

**Rows that are right as written:** 1 (first cut), 2 (last line), 9 (known story), "What our curves do NOT show", "How sure the curves are".
After the edits run `python tools/retention_sheet.py --page`, so `WHAT_HOLDS_OUR_VIEWERS.md` follows.

Nothing on the page says "proven" or that a bigger event holds more viewers.

## 3. Breaches

None in `.claude/**`, `CLAUDE.md`, `src/**`, `tools/qa_all.py`, `tools/checklist.py` or `docs/RULES_CURRENT.md`. No commit of theirs.
Every changed file is on their list. One slip, which they reported: an older `docs/joseph/retention_strip.jpg`, not in git, was written
over. The new strip is the correct one. Changed, but not theirs: `src/Root.tsx` (the baptism video),
`package-lock.json` and `assets/LICENSES_polyhaven.txt` (both from 21 December).

## 4. The 21 skill blocks

| Blocks (order in the file) | Verdict |
|---|---|
| 1, 2, 4, 5 (story skill) | SAFE |
| 3 (story skill, jump to a new place) | REWORD: F1 and F2. The block now also replaces the sentence before it, which claimed "new information held" from one video |
| 6 (story skill, ending row) | REWORD: adds that Canon also cut to a new hall in those seconds |
| 7 (retention-script, "nothing ending-shaped") | REWORD: `[craft rule; our curves do not show it: Prayer stayed level through "It didn't."]` |
| 8 to 12 (retention-script) | SAFE |
| 13, 14 (swipe-stopper) | SAFE |
| 15, 16 (FIRST_2_SECONDS) | SAFE |
| 17, 18 (PLAYBOOK_0_7S) | SAFE |
| 19, 20 (HOOK_TIMING) | SAFE |
| 21 (instant-question) | SAFE |

None is held. None names a look that is switched off. None contradicts `docs/RULES_CURRENT.md`, once merge item 2 below is in.
`python tools/apply_skill_fixes.py --check docs/research/TOPTIER_2026-12/merge/03_APPROVED3.fix.txt` printed:
`SKILL FIXES: PASS  21 changes in 7 files from 1 fix file(s): 21 to apply, 0 already in place; 0 do not fit`

**Two lines the helper missed** in `retention-script/SKILL.md`. They would then contradict the new blocks. They are mine, so nobody has
checked them; they are not in the approved file:
```
### replace | .claude/skills/retention-script/SKILL.md | R3-2
<<<<<<< OLD
- The ending rule rests on three of our own videos (each lost viewers after an early answer) and
======= NEW
- The ending rule rests on two of our own videos (Canon and Forgive lost viewers after an early answer) and
>>>>>>> END

### replace | .claude/skills/retention-script/SKILL.md | R3-7
<<<<<<< OLD
- On our two curves (24 sentences) sentence length and the number of picture words explained none of the losses. What cost viewers was an early answer, and a line that only announces a story over a new place.
======= NEW
- On our four curves (45 sentences) sentence length and the number of picture words explained none of the losses. Viewers were lost after an early answer (Canon, Forgive) and on a line that only announces a story over a new place (Forgive).
>>>>>>> END
```

## 5. Merge items

1. **`tools/checklist.py`, step G2: APPLY as written.** The old text is there once. New text:
   `write `shots` by eye from the strip; read "The same stretches" table (last 12 s, and the final second by itself); ONE change for the next video; a rule only after three videos agree`
   Then `python tools/checklist.py --write-md`.
2. **`docs/RULES_CURRENT.md` line 136, row "The first cut": APPLY.** Replace `Our evidence for it is one video (Forgive)` with
   `It is a craft rule: our four curves do not show it (docs/what_holds_rules.md)`
3. **`docs/RULES_CURRENT.md`, a new row under line 136: APPLY**, slightly shorter:
   `| "Prayer lost 23 points after It didn't" | used as proof for "nothing ending-shaped" | **Wrong, corrected 2026-12-24.** The curve is level there; the loss is in the final second, cause unknown. "Nothing ending-shaped before the payoff" stays as a craft rule |`
4. **`docs/rules/UPGRADES_2026-12.md`: DROP.** That folder keeps the older rules word for word. Add one line at the end of `docs/rules/CORRECTIONS_LOG.md` instead:
   `* [2026-12-24] PRAYER'S CURVE READ AGAIN: "Our strongest signal is three videos that each closed their question early" is now two (Canon, Forgive). Prayer was level through "It didn't."; its loss is in the final second. The first cut keeping the person is a craft rule; our four curves do not separate on it. Numbers: docs/what_holds_rules.md.`
5. **`tools/qa_all.py`:** nothing, agreed.

## 6. STILL WEAK

- Two tools draw two different trends (`retention_sheet.py`, `script_curve.py`) and disagree on Canon. Pick one, or print both. Until then "times expected" needs its tool's name.
- Four curves. No rule here has three videos behind it.
- What was on screen was written by eye by one reader.
- War and Goliath have no graph on file. I found none in Downloads.
- Trinity screenshots in Downloads (54.7 to 58.5 % average viewed) are in no table.
- "Stayed" differs by about a point between two screens of Studio (Joseph 69.4 and 70.3 %). Read it from the same screen every time.

## APPLIED (2026-12-24, by the same checker, on the coordinator's word)

- F1 to F8 are in. In the rules page I reworded rows 3 to 8; rows 1, 2 and 9 stay. `WHAT_HOLDS_OUR_VIEWERS.md` was built again with
  `python tools/retention_sheet.py --page`.
- The owner's page, the script card and the levers page now say "Forgive lost, Canon is unclear, Prayer held". A search finds the old claim in none of them.
- `docs/rules/UPGRADES_2026-12.md`: nothing to undo. The helper had only proposed that edit and never made it. The correction line is in `CORRECTIONS_LOG.md`.
- Merge items 1, 2 and 3 are in. `docs/BUILD_CHECKLIST.md` was written again from the tool.

Checks after the edits: retention_sheet 15 of 15 · qa_script_engine 41 of 41 · hook_scorecard 13 of 13 · qa_story 139 of 139 · predict_log 26 of 26 ·
qa_router 31 messages, 0 wrong · `python tools/checklist.py nicholas` runs (37 done, 9 missing, 9 to look at).

Not done: section 2 of `WHAT_HOLDS_OUR_VIEWERS.md` still lists Canon's "Around the year 155..." as a line that cost viewers. The tool writes that
list from one of the two trends. It goes away only when one trend is chosen (section 6). The two extra blocks for `retention-script` in
section 4 are under `.claude/`, so they are not in.

Files I changed:
- docs/what_holds_rules.md
- docs/WHAT_HOLDS_OUR_VIEWERS.md
- docs/ideas/WHAT_WE_KNOW.md
- docs/ideas/SCRIPT_AND_HOOK_CARD.md
- docs/research/TOPTIER_2026-12/03_LEVERS.md
- docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md
- docs/rules/CORRECTIONS_LOG.md
- docs/RULES_CURRENT.md (row "The first cut" and the new row under it)
- docs/BUILD_CHECKLIST.md (written by the tool)
- tools/checklist.py (step G2)
- tools/qa_script.py (two messages, S9 and S12; no rule changed)
- docs/research/TOPTIER_2026-12/merge/03_verify3.md
