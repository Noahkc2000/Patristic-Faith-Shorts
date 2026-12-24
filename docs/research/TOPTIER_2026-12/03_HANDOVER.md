# 03 HAND-OVER: HOLD THE VIEWER (task 3 of 5)

Session `hold-viewer`. **STATUS: FINAL AFTER THE SECOND PASS, 2026-12-24.**
Commits, first pass: `787cca7`, `f2aa18c`, `4654333`, `841cbe3`, `9a4d826`, `85ec2a3`. Second pass: `07e7660` and the
commits that follow it (named at the top of the session's final message). Nothing is pushed: the coordinator pushes.
The section **SECOND PASS** below is the current state. Where an older section disagrees with it, a dated note says so.

---

## FOR THE OWNER

**What is new**
1. One honest page: `docs/ideas/WHAT_WE_KNOW.md`. What our six videos showed, what is only borrowed from studies, and the one thing to test next.
2. One page for every script: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Ten steps from idea to recording, with every number that wins.
3. What to work on, in order, and what to stop working on: `docs/research/TOPTIER_2026-12/03_LEVERS.md`.
4. A prediction before every upload, scored when your number comes: `docs/ideas/PREDICTIONS.md`.
5. A check on WHO is on screen after the first cut. It now runs on the PLAN, before anything is drawn, where a wrong cut costs nothing to fix.
6. An idea score before any script. It is a checklist, not a forecast: `docs/ideas/IDEA_SCORES.md`.
7. The script and hook skills now agree with the card. 282 fixes were put in on your request. 38 small ones more are prepared.

**What is proven, and what is not**
- Seen in our own graphs (one to three videos each, so a direction, not a law): the answer belongs on the last line; the first cut should keep the first person; a line that only announces loses viewers.
- NOT proven: that a question on screen helps. That a bigger opening movement helps (nothing shows it). That any score of ours predicts a number: the hook score was tested once and missed (it said 70 to 76 %, the real number was 60 %).
- YouTube itself says posting hour, posting often, length and hashtags are not levers.
- Your ordinary range is 57 to 70 % stayed to watch. Nobody can promise a percent, and I do not.

**The one thing to test on the next upload:** the answer is the last line, then the video stops. It can be read in that one
video's own graph. So with its numbers we need the retention graph and "Shown in feed".

**What you must decide** (my pick first; nothing waits on these)
1. **Put in the 38 small skill fixes of the second pass?** Yes. Like the first 282 they need your own word, for example "apply the second-pass skill fixes".
2. **Send "Shown in feed" and the retention graph with every video's numbers?** Yes. Without them we cannot tell luck from a real change.
3. **May half of the next twelve uploads open WITHOUT the question on screen**, so we learn whether it helps? Yes. Until you say so, every video keeps its question.

---

## SECOND PASS (2026-12-24, after the owner lifted the time limit)

The coordinator's list had four items. All four are done. While testing the independent check's claims
(`merge/03_verify.md`) three more faults in my own tools turned up, and they are fixed too.

### 1. What was done

| # | Asked | Done |
|---|---|---|
| 1 | `qa_firstcut.py` should read a hand-kept shot table, so it runs on the PLAN | It reads three kinds of file and says which: THE TYPED PLAN (`docs/<video>/animatic.json`, names only), THE CAMERA PLAN (`docs/<video>/shots*.json`: every listed head through the shot's own start and end camera) and THE PICTURE (a probe). A probe that cannot answer (a 2D opening, no camera recorded, no cut) is helped by `--plan`. A cut to an insert or to a shot with nobody is NOT JUDGED, never a pass. `--json` leaves the verdict in a file. Self-test 42 checks (was 16). |
| 2 | `predict_log.py`: names that do not match the folders | Every row carries `folder` beside `id` (`goliath-v3` and `goliath-hook2` → `goliath`, `christmas-v4` → `christmas`). The ids stay. `has` and `result` take a folder name; `has <video> --scored`; a new command `folders`. The nine real rows got their folder and nothing else in them changed. Self-test 26 checks (was 19). |
| 3 | Leftovers in my own skills, as a new small fix file, not applied | `03_skill_fixes/Z_pass2_leftovers.fix.txt`: 38 changes in 18 files, PREPARED, NOT APPLIED. What it does in plain words: `03_skill_fixes/README.md`. The fix tool now knows a change that is ALREADY IN PLACE, so the folder checks clean (282 in place, 38 to apply, 0 that do not fit) and nothing can be put in twice. The first-pass files now hold the wording that was really applied; the four changes held back are in `HELD_BACK.txt`. |
| 4 | One honest page for the owner | `docs/ideas/WHAT_WE_KNOW.md`: what our six videos showed, what is only borrowed from studies, the ONE change to test on the next upload (the answer is the last line; read it in that video's own graph). No new tool. |
| + | Found while testing | `tools/plan_variation.py` printed the TURN at thirteen positions from 55 to 88 %: now one band, 60 to 75 %, for every structure; its bonus for "proven" elements (two videos) is a tie-breaker now. `tools/hook_scorecard.py` took points off a snap or a held hook for cutting when its own plan said: row M6 now follows the plan's `hook_len` (no field = scored exactly as before). `HOOK_MASTER_SKILL.md`: six dated pointer lines beside the owner's own lines (his words are unchanged). |

### 2. Files of the second pass

- Changed tools: `tools/qa_firstcut.py`, `tools/predict_log.py`, `tools/apply_skill_fixes.py`, `tools/plan_variation.py`, `tools/hook_scorecard.py`.
- New: `docs/ideas/WHAT_WE_KNOW.md`; in `03_skill_fixes/`: `Z_pass2_leftovers.fix.txt`, `README.md`, `HELD_BACK.txt`.
- Changed pages: `HOOK_MASTER_SKILL.md`, `docs/ideas/SCRIPT_AND_HOOK_CARD.md`, `docs/ideas/prediction_ledger.json`, `docs/ideas/PREDICTIONS.md`, `docs/what_holds_rules.md`, `docs/WHAT_HOLDS_OUR_VIEWERS.md` (rebuilt), `03_LEVERS.md`, `03_AUDIT.md`, this file, and the five first-pass fix files (brought in line with what was applied).
- Nothing under `.claude/` was changed by this session. Downloads: none.

### 3. For the coordinator (exact text)

**(a) `tools/checklist.py`.** A new step after `B3`, and folder-based evidence for the three ledger steps (the patterns in
`merge/03_verify.md` use `"id": "{v}"`, which prints MISSING for Goliath and Christmas):

```python
    ('plan', 'B3C', 'The first cut on the plan keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py docs/{v}/shots.json --json docs/{v}/firstcut_plan.json   (before shots.json exists: python tools/qa_firstcut.py docs/{v}/animatic.json)', [r'grep:docs/{v}/firstcut_plan.json::"verdict": "FIRST CUT[^"]*PASS'], True,
     'a wrong first cut costs nothing to fix on the plan. FAIL = shot 2 leaves the frame-0 person: change shot 2. NOT JUDGED = the cut goes to an insert or to a shot with nobody: say who it is (--same goliath=coat) or judge by eye. The typed plan knows names only; the shot table measures every head through the camera'),
```
- `A1S` evidence: `[r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"idea_score": \d']`
- `A7P` evidence: `[r'grep:docs/ideas/prediction_ledger.json::"folder": "{v}"']`
- `G1P` evidence (the NEWEST upload of that folder has its result): `[r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"stayed": \d(?!.*"folder": "{v}")']`
- `E3C` command: `python tools/qa_firstcut.py out/qa/{c}_probe.json --words src/data/{v}_words.json --plan docs/{v}/shots.json`

Tried on the real ledger text: `A7P` is true for nicholas, goliath and christmas and false for forgive and a made-up name;
`A1S` is false today (no idea score is logged) and true after a planted one; `G1P` is false today for every folder (Goliath's
newest upload has no result) and true after planted results. Tried on real files: the `B3C` pattern matches Nicholas and Cana
and does not match Goliath (NOT JUDGED until `--same goliath=coat` is given).

**(b) `tools/qa_all.py`**, the "first cut" row with the plan beside the picture:

```python
    # FIRST CUT (2026-12-24): does the first cut keep the person we opened on? When the picture cannot say (a 2D opening,
    # no camera in the probe), the shot table answers. Not measured in the picture stays a WARN line, never a pass.
    if christian:
        fc = ['python3', 'tools/qa_firstcut.py', f'out/qa/{a.comp}_probe.json'] + (['--words', words] if words else [])
        if os.path.exists(f'docs/{name}/shots.json'): fc += ['--plan', f'docs/{name}/shots.json']
        checks.append(('first cut', fc, None))
```
The tool exits 1 only on FAIL. Its last line is one of: `FIRST CUT: PASS` · `FIRST CUT: FAIL` · `FIRST CUT: PASS ON THE PLAN.
The picture's own first cut was not measured ...` · `FIRST CUT: NOT MEASURED in the picture, NOT JUDGED on the plan ...` ·
`FIRST CUT: NOT MEASURED (judge by eye)`. Every line with "NOT MEASURED" is a WARN row, never a pass. The "prediction" row is as in
`merge/03_verify.md`; `python tools/predict_log.py has <name>` now takes the folder name.

**(c) `CLAUDE.md`.** In the block of `merge/03_verify.md` (c), change check (3) to:
`(3) EVERY PLAN and EVERY draft: python tools/qa_firstcut.py docs/<video>/animatic.json, then docs/<video>/shots.json; on the draft out/qa/<Comp>_probe.json --plan docs/<video>/shots.json (FAIL = the first cut leaves the person we opened on; NOT JUDGED or NOT MEASURED = judge by eye)`
and add: `What is proven, what is borrowed and the ONE change to test next, in plain words: docs/ideas/WHAT_WE_KNOW.md.`
In the VARIATION ENGINE block, "13 structures with their answer position" → "13 structures (the TURN sits at about 60 to 75 %
in every one; the answer is the LAST line)". One line for the corrections log:

```
* [2026-12-24] HOLD THE VIEWER, SECOND PASS: the first-cut check now runs on the PLAN (the animatic, then the shot table), where a wrong first cut costs nothing to fix; the prediction log knows each video's folder; the planning tool printed turn positions (55 to 88 %) that no rule page gives any more, and the hook score took points off a snap or a held hook for following its own plan (both fixed). Learned: a check that reads only the finished picture is run too late; when a rule changes, look for it in the TOOLS as well as in the pages (two tools still acted on the old rule); a fix made for one channel must say what the other channel does (eleven sound lines had become Christian-only in a skill the Jobs channel also uses); a list of prepared changes must be able to say "already in place", or the next check of it prints FAIL. One page says what is proven: docs/ideas/WHAT_WE_KNOW.md.
```

**(d) `docs/RULES_CURRENT.md`**, two lines for the section "Added 2026-12-24: hold the viewer":
- `The TURN: about 60 to 75 % in every structure (a planning default; no data exists for any position). The thirteen per-structure positions (55 to 88 %) are gone from tools/plan_variation.py; the same column in variation-engine DIMENSIONS.md goes with the second-pass fix file.`
- `The first cut's TIME follows the hook length (snap, standard, held, double). Write it in docs/<video>/hook_plan.json as "hook_len": the hook score's row M6 then uses that window. WHO is on screen after the cut is what the first-cut check judges.`

**(e) Skill router words** (hooks are the owner's): `first cut on the plan`, `what is proven`, `what do we really know`,
`one change to test` → name `docs/ideas/WHAT_WE_KNOW.md` and `python tools/qa_firstcut.py docs/<video>/shots.json`.
`apply the second-pass skill fixes` → `python tools/apply_skill_fixes.py --check`, then
`--apply docs/research/TOPTIER_2026-12/03_skill_fixes/Z_pass2_leftovers.fix.txt` (only on the owner's own request).

**(f) Files I do not own, seen while sweeping:**
- `.claude/skills/apostolic-shorts/SKILL.md` lines 69, 97, 106: name `docs/ideas/SCRIPT_AND_HOOK_CARD.md` first and the playbook second.
- `.claude/skills/master-director/SKILL.md` line 50 (Jobs): a command says `python3 tools/pick_opener.py`.
- `docs/bury/animatic.json` (the next planned video): the shot table passes its first cut (2.53 s keeps Jesus, closer), then brings in NEW people at 6.07 s (the son) and again at 6.93 s (the funeral). Two new sets of people inside one second is the Forgive pattern. Worth a look before Bury is built.
- `docs/goliath/shots.json`: its first cut (1.80 s) goes to an insert of the coat. Run it with `--same goliath=coat` (PASS, closer).
- The owner prefers online docs to files. `docs/ideas/WHAT_WE_KNOW.md` is written to be pasted into one as it stands. I did not
  make an online doc: nobody asked this session for one, and the coordinator hands the work to the owner.

### 4. The independent check's claims, tested

| Claim | What I found | What was done |
|---|---|---|
| N1: the shortened playbook lost "few names: 3 to 4 at most" and the micro-hook examples | True. I had not checked each dropped line for another home. | Accepted. The file stays whole (`HELD_BACK.txt`). The second pass only widens the dated pointer at its top, from 4 topics to 15. |
| N2: "shows in subscriptions" has no support | True. | Accepted; the fix files carry the reworded lines. One more place said it (a heading in `PACKAGING_CHECKLIST.md`): in the second-pass file. |
| N3: the research links were not opened again; about 45 sources are abstract-only or unverified | True, and unchanged. | Not done. Each such source is marked in `03_sources/`. Opening 200 links again would not change a script or an opening. |
| (d) 1: no evidence that any of this holds a viewer | True. | `docs/ideas/WHAT_WE_KNOW.md` says so in its first section. No scoring tool was added. |
| (d) 2: the first-cut check sees only 3D openings | True: 4 of 7 probes. | Done. Nine probes tried: 4 are measured in the picture, as before. Of the 5 that are not, 4 are now answered from their shot table (Cana and Daniel at once; Goliath v3 and the re-cut once `--same goliath=coat` is given). The fifth is a camera test with no plan. And a plan can be checked before any picture exists. |
| (d) 3: the winners sit in too many places | True. | NOT done, on purpose. Giving each rule one home means deleting text from 30 instruction files. This session may not change them, and a blind rewrite is what N1 caught. Proposal: file by file, with the owner's yes, starting with `HOOKS.md`. |
| (d) 4: `idea_score.py` reads words, not ideas | True. | Unchanged. "Not wanted: more scoring tools." Its pages call it a checklist. |
| (d) 5: ledger names do not match the folders | True. | Done. |
| (d) 6: leftovers in the skills | True, and there were more: 17 clear lines outside the playbook, plus the Jobs sound gap. | Done as a prepared fix file (38 changes). A helper read all 39 files; I checked every line I changed against the live text. |
| (d) 7: `python3` in 26 lines of `CLAUDE.md` | Not my file. | In part (e) of the first pass, and one more place in (f) above. |

### 5. Proof (all run after the last change)

- Self-tests: `qa_story.py` 139 of 139 · `qa_question.py` 22, 0 wrong · `qa_opening.py` 19 · `qa_event.py` 5 of 5 · `qa_script_engine.py` 40 ·
  `qa_hook_lab.py` 24 · `qa_voice_tools.py` 28 · `predict_log.py` 26 · `qa_firstcut.py` 42 · `idea_score.py` 18 · `apply_skill_fixes.py` 20.
  Beat sheets: furnace 88 (3 WARN, as before), nicholas 100. Idea lists: 0 FAIL, 0 WARN in both.
- `qa_firstcut.py` on real files. Six shot tables: Nicholas PASS (2.03 s keeps Santa, 1.21 times closer; a WARN at 5.70 s that
  `--same santa=nicholas` clears) · Cana PASS (2.13 s keeps Jesus) ·
  Daniel PASS (2.47 s keeps Daniel; a WARN at 6.00 s that `--same daniel=teen` clears) · Bury PASS with the two WARNs named above ·
  Goliath and Goliath v3 NOT JUDGED until `--same goliath=coat`, then PASS. Nine typed plans (Nicholas, Cana, Daniel, Bury and their older
  versions): PASS, no crash. Nine probes: the same verdicts and exit codes as before the change (Nicholas, the furnace and Moment
  PASS; ForgiveKingRebuild still FAILS, exit 1; five NOT MEASURED). With `--plan`: Cana and Daniel go from NOT MEASURED to
  "PASS ON THE PLAN"; Goliath v3 and the re-cut do so once `--same goliath=coat` is given, and say "NOT MEASURED in the
  picture, NOT JUDGED on the plan" until then.
- `predict_log.py`: `has goliath` 0 · `has goliath --scored` 1 (the newest upload has no result) · `has goliath-v3 --scored` 0 ·
  `has christmas` 0 · `has nosuchvideo` 1. `score` gives the same verdict as before (NOT SHOWN YET: 1 scored, 5 needed).
- `apply_skill_fixes.py --check`: 320 changes in 30 files: 38 to apply, 282 already in place, 0 do not fit. On a private copy of the
  30 files (never the real ones): the 38 applied; then 320 in place and 0 that do not fit; applied a second time, no file changed.
  `git status -- .claude` is empty.
- `hook_scorecard.py`: nine real hook plans print exactly what they printed before. Planted: a held hook cut at 4.2 s scores full
  with `"hook_len": "held"` and 0 without it; a snap hook at 1.5 s the same.
- `plan_variation.py --timing`: 27.0 to 33.8 s for a 45 s video in every structure (zoom-out was 33.8 to 39.6 s; myth-bust 24.8 to 29.2 s).

### 6. Honest limits of the second pass

- No upload has happened. Nothing here is evidence that a viewer stays.
- The typed plan knows NAMES only. It cannot see whether a named person is really in the frame. The shot table can, but it
  measures the plan's cameras, not what will be drawn.
- A cut to an insert of a thing that stands for the person (Goliath's coat) is NOT JUDGED until someone says so with `--same`.
- The 38 fixes are prepared, not applied. Until the owner asks, the skills still hold those lines.
- The sweep for leftovers was done by a helper that read 39 files in full. A rule in unusual wording could still have escaped.
- "The ONE change" needs the retention graph. The owner has sent a graph for two of six videos.
- `plan_variation.py --suggest` now leans less toward the elements our two better videos used. That is on purpose
  (one or two videos rank nothing), but its suggestions differ from yesterday's.

### 7. Lines the sweep found that are left alone on purpose

None would change a script or an opening. The three `#Shorts first` lines (the owner's rule of 2026-12-05) · "one image post a
week" and "Thu: one Post" (posts, not videos) · "re-hooks every 60 to 90 s" (a long video) · "rotate so each series gets an
episode every 2 to 3 weeks" · "nothing unchanged > 3 s" in the steady rhythm (stricter than the card, not against it) ·
"7 words or fewer" without "5 is the aim" in seven places (the limit is right) · "write 3, pick 1" in the toolbox (the hook lab's
five first frames is the path; the playbook's pointer says so) · the narrator monk as one of three example characters · the
scorecard's rows M2 and S6 (they describe what the tool measures) · dated history notes that state a guess as it was made.

---

## FILES

**New tools** (each has a self-test and was proved on finished videos)
- `tools/predict_log.py`: the prediction ledger (baseline, add, result, score, margin, plan, effects, has, page).
- `tools/qa_firstcut.py`: who is on screen before and after every cut, from the probe file (second pass: and from the plan).
- `tools/idea_score.py`: eight rows, 100 points, before any script; ranks both idea lists; `--grid`, `--backtest`.
- `tools/apply_skill_fixes.py`: checks and (only on the owner's request) applies the prepared skill fixes (second pass: it knows what is already in place).

**New pages**
- `docs/ideas/SCRIPT_AND_HOOK_CARD.md` (the one-page card).
- `docs/ideas/PREDICTIONS.md`, `docs/ideas/prediction_ledger.json`, `docs/ideas/IDEA_SCORES.md`.
- `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`, `03_LEVERS.md`, `03_AUDIT.md`, this file.
- `docs/research/TOPTIER_2026-12/03_sources/A_first_two_seconds.md`, `B_staying_and_story.md`, `C_platform_2026.md`,
  `D_channel_patterns.md`, `E_christian_audience.md` (about 3,300 lines, every source marked read, abstract or not verified).
- `docs/research/TOPTIER_2026-12/03_skill_fixes/`: `00_BRIEF.md` and five fix lists (`C_engage`, `E_engage`, `H_hooks`,
  `S_script`, `T_top_and_tail`): 285 exact changes for 30 files. (Second pass: 282 of them were applied by the coordinator;
  the folder now also holds `README.md`, `HELD_BACK.txt` and `Z_pass2_leftovers.fix.txt`.)

**Changed**
- `HOOK_MASTER_SKILL.md`: a "read this first" list, corrections in Claude's own sections, two new audit lines (`IDEA`, `PREDICTION`).
- Tools: `qa_script.py`, `plan_variation.py`, `pick_opener.py`, `diagnose_retention.py`, `qa_pacing.py`, `hook_lab.py`,
  `hook_scorecard.py`, `qa_first2s.py`, `qa_question.py`, `qa_claims.py`, `qa_retention.py` (what and why: `03_AUDIT.md` section 3).

**NOT changed by this session, and why:** the 30 skill, reference and command files under `.claude/`. Auto mode refused the
first two changes there with no rule named. I did not try again in any form. The fixes are prepared and checked instead.
(2026-12-24: the coordinator session applied 282 of them on the owner's request for skill changes, commit `8948fc6`.)

---

## FOR THE COORDINATOR (exact text)

### (a) Block for `CLAUDE.md` (12 lines)

```
# ★★ HOLD THE VIEWER: WHAT WE KNOW, MEASURED HONESTLY (top-tier task 3, 2026-12-24). The ONE page a script follows from idea
#   to recording, with every number that wins and why we believe it: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. The ranked levers
#   and the "do not spend time here" list: `docs/research/TOPTIER_2026-12/03_LEVERS.md`; every old line that lost:
#   `03_AUDIT.md`; the research with sources: `03_HOLD_VIEWER_RESEARCH.md`. THREE NEW CHECKS: (1) BEFORE any script:
#   `python tools/idea_score.py --one --title ".." --hook ".." --last ".."` (eight rows, 100 points; a checklist, NOT a
#   forecast: on our six measured videos it did not rank them as viewers did); (2) BEFORE the build: `python tools/predict_log.py
#   add <video> --lo .. --hi .. --why ".." --change ".."`; when numbers come: `... result <video> --stayed .. --shown ..`,
#   then `score`. The PLAIN GUESS for any video is 57 to 70 % stayed; a method is trusted only after five scored predictions
#   beat it (the hook score: scored once, missed: Goliath said 70 to 76, real 60); (3) EVERY draft: `python tools/qa_firstcut.py
#   out/qa/<Comp>_probe.json --words src/data/<name>_words.json` (FAIL = the first cut leaves the frame-0 person). WHAT WINS
#   NOW: the answer is the LAST line (the TURN sits at 60 to 75 %); line 1 is 8 words (11 at most); the voice alone under the
#   hook sentence; "average viewed" counts only viewers who stayed; posting hour and frequency are not levers. Never promise a percent.
```

The hook audit in `HOOK_MASTER_SKILL.md` now has two more lines (`IDEA` first, `PREDICTION` before `STORY`). `CLAUDE.md`'s
mandatory pre-video rule already sends every video through that file, so no extra line is needed for them.

### (b) Words that should make the skill router suggest this work

`idea score`, `score this idea`, `rank the ideas`, `which idea next`, `predict`, `prediction`, `what will it get`,
`stayed to watch`, `the numbers came in`, `shown in feed`, `first cut`, `why did viewers leave`, `levers`, `what holds viewers`,
`apply the task 3 skill fixes`
→ name: the card `docs/ideas/SCRIPT_AND_HOOK_CARD.md`, tools `idea_score.py`, `predict_log.py`, `qa_firstcut.py`, and for the
last phrase `python tools/apply_skill_fixes.py --check` then `--apply <the fix file>` (second pass: a bare `--apply` is refused;
the file to name today is `docs/research/TOPTIER_2026-12/03_skill_fixes/Z_pass2_leftovers.fix.txt`).

### (c) Steps for the build checklist
(Second pass: use the folder-based evidence patterns and the new PLAN step in the section SECOND PASS, part 3.)

| Stage | Step | What to run | The file it leaves |
|---|---|---|---|
| Idea and script (before the question plan) | Idea score | `python tools/idea_score.py --one --title ".." --hook ".." --ask ".." --guess ".." --last ".."` | the score goes into the ledger row (`--idea-score`) |
| Plan the picture (with the hook lab) | Prediction logged | `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score ..` | a row in `docs/ideas/prediction_ledger.json`; `python tools/predict_log.py has <video>` exits 0 |
| Check and finish | First cut | `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words src/data/<name>_words.json` | printed; exit 1 on FAIL |
| After the upload | Result logged | `python tools/predict_log.py result <video> --stayed .. --avg-viewed .. --shown ..` then `python tools/predict_log.py page` | `docs/ideas/PREDICTIONS.md` |

### (d) Rows for `qa_all.py`

| Row | Command | When | Level |
|---|---|---|---|
| first cut | `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words <words.json>` | FULL and FINAL, when `--comp` is given and the probe has camera data | exit 1 = FAIL (the first cut leaves the frame-0 person); its other lines are WARN; a 2D-only opening prints NOT MEASURED and must be shown as "not measured", never as a pass |
| prediction | `python tools/predict_log.py has <video>` | FINAL | WARN when no prediction is logged |

### (e) Changes proposed for files I do not own

1. `CLAUDE.md` (26 places) and `docs/VIDEO_PIPELINE.md` (8 places) say `python3` in commands. On this PC that is the Store stub. Use `python`.
2. `CLAUDE.md`, RETENTION MAX block, "floor 70 %, strong 75–80 %, 85 % rare" → "no outside benchmark exists (the 70 % figure is one consultant's 2023 sample of 33 hand-picked large channels); our ordinary band is 57 to 70 %".
3. `CLAUDE.md`, SWIPE-STOPPER block: "14 ROTATING opener families" → 16; "motion + sound on frame 0" → "motion on frame 0; the narrator's first word is the frame-0 sound"; "prefers families that measured ≥ 70 % stayed" → "a family is ranked by results only when three or more measured videos used it".
4. `CLAUDE.md`, RETENTION SCRIPT block: "re-hook at 35–60 %, answer at 60–75 %, second turn" → "the TURN at 60 to 75 %, the answer is the LAST line" (the STORY LAYER block of the same file already says this; the older line contradicts it).
5. `CLAUDE.md`, corrections log 2026-12-10 "FIRST 2 SECONDS" ("eye contact by frame 3–6, camera pushing in, key word heard by ~1.0–1.2 s, a sound hit on frame 0"): add "superseded 2026-12-24, `03_AUDIT.md` rows W5, W7, W8, W10".
6. `CLAUDE.md` T35 line and `docs/research/ULTRA_2026-12/35_CHANNEL_PLAN.md`: "channels already in keep their place if the new terms are accepted by 31 Jan 2027" is imprecise. Status is kept either way; not accepting only pauses earning from the features concerned (`03_sources/C_platform_2026.md`, section 13, row 2).
7. `.claude/skills/apostolic-shorts/SKILL.md` lines 69, 97 and 106 call `ENGAGEMENT_PLAYBOOK.md` "READ FIRST" and cite its sections 1, 2 and 4. (Second pass: the playbook was kept whole, so the three lines still land. Name `docs/ideas/SCRIPT_AND_HOOK_CARD.md` first and the playbook second.)
8. `tools/qa_package.py` (thumbnail task): A1 fails a pack without the words "Altered or synthetic" (the box is now "AI use": accept either); D1 wants `#Shorts` first (no YouTube page asks for it); T2 warns over 50 characters (YouTube's limit is 100 and it publishes no visible length).
9. `tools/make_score_plan.py`: its default acts put `answer` at 0.62 with a turn after it. Rename that act `turn`; the answer is the last line.
10. `docs/CHANNEL_DIRECTION.md`, section 8 (the owner's direction; proposals only): "Line 1 ≤ 15 words" → 8 the aim, 11 the limit · "SECOND TWIST" after an answer at 60–75 % → the answer is the last line · "viewed vs. swiped away" → "Stayed to watch" · the ≥ 70 % target → "our ordinary band is 57 to 70 %; no outside benchmark exists".
11. Older research files `docs/research/FIRST_2_SECONDS_RESEARCH.md`, `RETENTION_MAX_RESEARCH.md` (and its area files) and `2026-12-20_INSTANT_QUESTION.md`: add one line at the top of each, "2026-12-24: checked again in `TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`; the lines that no longer hold are listed in `03_sources/A_first_two_seconds.md` and `E_christian_audience.md`".
12. Scene code habit: give one person ONE stage name in every shot (Nicholas' father is `father`, `a5f`, `a6f`, `a11f`). It makes the first-cut check exact without `--same`.
13. `docs/opener_log.md`: predictions now live in `docs/ideas/PREDICTIONS.md` (one place, scored). The hook lab's `--log` line can stay as a pointer.

---

## RULES THAT LOSE

The full table, with the reason for each, is `03_AUDIT.md` section 2 (26 rows). The ten that matter most:
1. The answer at 55 to 90 % with a "second turn" after it → the TURN sits there; the answer is the LAST line.
2. Line 1 "≤ 15 words" → 8 the aim, 11 the limit.
3. A sound hit, thud or whoosh under the hook (Christian channel) → the voice alone; the first word is the frame-0 sound.
4. Line 1 shown as the headline → the QUESTION on screen, 5 words the aim, 7 the limit, never line 1 again.
5. Eye contact, a push-in, brightness past the floor, the key word by 1.2 s, as rules → optional; our numbers support none.
6. "Never still for more than 1.0 s" → something changes every 1.5 to 3 s, with one hold-then-snap.
7. "70 % is the floor", "target 80 %+", "1 in 3 decide in the first second", "69 % watch muted", Zeigarnik → no primary source.
8. "3 Shorts a week, same days and hour", "answer comments in the first hour" → not levers, in YouTube's own words.
9. A family or structure ranked on one measured video → three measured videos before any ranking.
10. A hook score read as a forecast → a checklist; the plain guess (57 to 70 %) is printed beside it.

---

## DOWNLOADS

None. No program, package, model or media file was downloaded. Web pages were read for the research only.

---

## PROOF (first pass; the second pass has its own proof above)

Self-tests, all run after the last change of the first pass:
`qa_story.py` 139 of 139 · `qa_question.py` 22 checks, 0 wrong · `qa_opening.py` 19 · `qa_event.py` 5 of 5 ·
`qa_script_engine.py` 40 · `qa_hook_lab.py` 24 · `qa_voice_tools.py` 28 · `predict_log.py` 19 · `qa_firstcut.py` 16 ·
`idea_score.py` 18 · `apply_skill_fixes.py` 12. The beat sheets still pass: `qa_story.py furnace` 88 (3 WARN, as before),
`qa_story.py nicholas` 100. Both idea lists still check clean (`make_top50.py --check`, `make_question50.py --check`: 0 FAIL).

The new checks on real videos:
- `qa_firstcut.py`: Nicholas PASSES (first cut at 2.10 s keeps Santa and goes closer). The furnace PASSES with a WARN (the first cut goes wider). A real clip that leaves its opening person (ForgiveKingRebuild, 1.47 s) FAILS. A planted fault on the Nicholas probe FAILS.
- `predict_log.py`: the one real scored prediction (Goliath v3) is marked a MISS by 13 points while the plain guess holds. Planted cases: a prediction edited after its result is refused; a planted 8-point effect is found; one video each way is called an anecdote.
- `idea_score.py`: back-test on our six measured videos gives a rank agreement of -0.43 with "stayed to watch". So it is a checklist of what we believe, not a predictor, and every page that shows it says so.
- `apply_skill_fixes.py --check`: PASS, 285 changes in 30 files, 0 do not fit. Nothing was written.
- `qa_first2s.py` after its change, on `out/nicholas_v2_final.mp4`: the sound row passes (first word at 0.16 s).

---

## HONEST LIMITS, AND WHAT I WOULD DO NEXT

- (First pass) The skill fixes are prepared, not applied. (Second pass: 282 are applied; 38 more are prepared. Until the owner asks, a chat that loads a skill still reads those 38 old lines. `HOOK_MASTER_SKILL.md` and the card carry the winners in the meantime.)
- The 285 changes were written by three helpers from one winners table and checked by the tool for exact fit. I read every platform and "no source" change (47) and the one whole-file replacement; the rest I sampled.
- The research report was assembled by a helper from the five source files under my outline. Its checks were scripted (every link is in a source file; every number matches). About 20 papers in file A and 25 items in file E were seen only as abstracts or not verified, and are marked so.
- Six measured videos. None has "shown in feed" written down, so the margin of every "stayed" number is unknown.
- The first-cut check needs camera data in the probe (second pass: or a plan, see above). A person given a new stage name in a later shot looks new.
- The idea score reads the WORDS of an idea card. A clever card can score well for a dull idea.
- Nobody has published what holds viewers of faith Shorts, and almost no study measures staying on any short video. Every "use" in the research is a prediction to test.
- Next, in order: log a prediction for the next video before it is built; run `qa_firstcut.py` on its PLAN and then on its first draft; when its numbers come, read the last 12 seconds of its graph (`docs/ideas/WHAT_WE_KNOW.md`, section 3); after three uploads read `python tools/predict_log.py score` and `effects`.
