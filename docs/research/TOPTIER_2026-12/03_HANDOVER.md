# 03 HAND-OVER: HOLD THE VIEWER (task 3 of 5)

Session `hold-viewer`. **STATUS: FINAL, 2026-12-24.** Commits: `787cca7`, `f2aa18c`, `4654333`, `841cbe3`, `9a4d826`,
and the small commit that carries this line (named at the top of the session's final message).

---

## FOR THE OWNER

**What is new**
1. One page for every script: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Ten steps from idea to recording. Every number that wins, with why we believe it.
2. A ranked list of what to work on, and what to stop working on: `docs/research/TOPTIER_2026-12/03_LEVERS.md`.
3. The research, with a source and a confidence word on every line: `03_HOLD_VIEWER_RESEARCH.md` (short) and five full files.
4. A prediction page: `docs/ideas/PREDICTIONS.md`. Before each upload we write down the band we expect and the ONE thing that video changes. Your real number then scores the guess.
5. An idea score: every idea is judged in eight rows before any script is written. Your 100 listed ideas are ranked in `docs/ideas/IDEA_SCORES.md`.
6. A check that looks at WHO is on screen after the first cut (`tools/qa_firstcut.py`). Our clearest early loss was a cut away from the person the video opened on.
7. The old tools no longer disagree with the newer rules. The hook master file has a dated list at its top that says which of its lines lost. Your own words in it are unchanged.

**What is proven, and what is not**
- Seen in our own curves (one to three videos each, so a direction, not a law): the answer belongs on the last line; the first cut should keep the first person; a line that only announces loses viewers.
- NOT proven: that a question on screen helps. That a bigger opening movement helps (nothing shows it). That any score of ours predicts a number: the hook score was tested once and missed (it said 70 to 76 %, the real number was 60 %).
- YouTube itself says posting hour, posting often, length and hashtags are not levers.
- Your ordinary range is 57 to 70 % stayed to watch. Nobody can promise a percent, and I do not.

**What you must decide** (my pick first; nothing waits on these)
1. **Apply the 285 prepared skill fixes?** Yes. I could not apply them: the app blocks changes to Claude's own instruction files unless you ask yourself. Say "apply the task 3 skill fixes". Until then the skills still hold the old lines, and the card wins where they differ.
2. **Send "Shown in feed" with every video's numbers?** Yes. Without it we cannot tell luck from a real change.
3. **May half of the next twelve uploads open WITHOUT the question on screen**, so we learn whether it helps? Yes. Until you say so, every video keeps its question.

---

## FILES

**New tools** (each has a self-test and was proved on finished videos)
- `tools/predict_log.py`: the prediction ledger (baseline, add, result, score, margin, plan, effects, has, page).
- `tools/qa_firstcut.py`: who is on screen before and after every cut, from the probe file.
- `tools/idea_score.py`: eight rows, 100 points, before any script; ranks both idea lists; `--grid`, `--backtest`.
- `tools/apply_skill_fixes.py`: checks and (only on the owner's request) applies the prepared skill fixes.

**New pages**
- `docs/ideas/SCRIPT_AND_HOOK_CARD.md` (the one-page card).
- `docs/ideas/PREDICTIONS.md`, `docs/ideas/prediction_ledger.json`, `docs/ideas/IDEA_SCORES.md`.
- `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`, `03_LEVERS.md`, `03_AUDIT.md`, this file.
- `docs/research/TOPTIER_2026-12/03_sources/A_first_two_seconds.md`, `B_staying_and_story.md`, `C_platform_2026.md`,
  `D_channel_patterns.md`, `E_christian_audience.md` (about 3,300 lines, every source marked read, abstract or not verified).
- `docs/research/TOPTIER_2026-12/03_skill_fixes/`: `00_BRIEF.md` and five fix lists (`C_engage`, `E_engage`, `H_hooks`,
  `S_script`, `T_top_and_tail`): 285 exact changes for 30 files.

**Changed**
- `HOOK_MASTER_SKILL.md`: a "read this first" list, corrections in Claude's own sections, two new audit lines (`IDEA`, `PREDICTION`).
- Tools: `qa_script.py`, `plan_variation.py`, `pick_opener.py`, `diagnose_retention.py`, `qa_pacing.py`, `hook_lab.py`,
  `hook_scorecard.py`, `qa_first2s.py`, `qa_question.py`, `qa_claims.py`, `qa_retention.py` (what and why: `03_AUDIT.md` section 3).

**NOT changed, and why:** the 30 skill, reference and command files under `.claude/`. Auto mode refused the first two
changes there with no rule named. I did not try again in any form. The fixes are prepared and checked instead.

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
last phrase `python tools/apply_skill_fixes.py --check` then `--apply`.

### (c) Steps for the build checklist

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
7. `.claude/skills/apostolic-shorts/SKILL.md` lines 69, 97 and 106 call `ENGAGEMENT_PLAYBOOK.md` "READ FIRST" and cite its sections 1, 2 and 4. The prepared fix shortens that file to a pointer table. Once it is applied, point those three lines at `docs/ideas/SCRIPT_AND_HOOK_CARD.md` and `/engage`.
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

## PROOF

Self-tests, all run after the last change:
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

- The skill fixes are prepared, not applied. Until the owner asks, a chat that loads a skill still reads the old lines. `HOOK_MASTER_SKILL.md` and the card carry the winners in the meantime.
- The 285 changes were written by three helpers from one winners table and checked by the tool for exact fit. I read every platform and "no source" change (47) and the one whole-file replacement; the rest I sampled.
- The research report was assembled by a helper from the five source files under my outline. Its checks were scripted (every link is in a source file; every number matches). About 20 papers in file A and 25 items in file E were seen only as abstracts or not verified, and are marked so.
- Six measured videos. None has "shown in feed" written down, so the margin of every "stayed" number is unknown.
- The first-cut check needs camera data in the probe. A person given a new stage name in a later shot looks new.
- The idea score reads the WORDS of an idea card. A clever card can score well for a dull idea.
- Nobody has published what holds viewers of faith Shorts, and almost no study measures staying on any short video. Every "use" in the research is a prediction to test.
- Next, in order: apply the fixes once the owner asks; log a prediction for the next video before it is built; run `qa_firstcut.py` on its first draft; after three uploads read `python tools/predict_log.py score` and `effects`.
