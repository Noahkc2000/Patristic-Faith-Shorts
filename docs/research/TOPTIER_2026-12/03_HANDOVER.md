# 03 HAND-OVER: HOLD THE VIEWER (task 3 of 5)

Session `hold-viewer`. **STATUS: FIRST VERSION, written 2026-12-24 at about the half-way point.** It is kept current as work
lands. Parts marked NOT DONE YET are honest gaps, not promises.

---

## FOR THE OWNER

**What is new**
1. A prediction page: `docs/ideas/PREDICTIONS.md`. Before each upload we write down the "stayed to watch" band we expect, and why. When your numbers come in, the tool scores the guess. A guess cannot be changed afterwards.
2. An honest starting point. Your six measured videos average 64 %. For the next video the plain guess is **57 to 70 %**. Any method must beat that plain guess five times before we trust it.
3. Our hook score has now been tested once. It said 70 to 76 % for Goliath. The real number was 60 %. The plain guess was right. So a high hook score is not yet a reason to expect a good number.
4. A first-cut check (`tools/qa_firstcut.py`). It fails a draft whose first cut leaves the person the video opened on. Our clearest early loss (Forgive, 16 points in two seconds) was exactly that.
5. An idea score (`tools/idea_score.py`, page `docs/ideas/IDEA_SCORES.md`). All 100 ideas in your two lists are scored the same way before any script is written.
6. Research with a source and a confidence word for every claim: what YouTube itself says (file C), what studies say about staying and story (B), what the strongest channels visibly do (D), what Christian viewers know and trust (E). The first-two-seconds file (A) is NOT DONE YET.
7. One fact that changes how to read your numbers: "average viewed" counts only the people who stayed. So 60 % stayed with 105 % viewed (Goliath) is about as good, taken together, as 70 % stayed with 87.5 % viewed (Joseph).

**What is proven, and what is not**
- Seen in our own curves (two or three videos each, so "a direction, not a law"): keep the first person through the first cut; do not answer the question before the last line; stop when the answer has landed.
- NOT proven: that a question on screen helps. That any hook score predicts the number. That the idea score ranks ideas well (on our six videos it did not).
- YouTube says in its own Help pages that posting hour, posting often, length and hashtags are not levers.
- Nobody can promise a percent. I do not.

**What you must decide** (my pick first)
1. Write down "Shown in feed" with every video's numbers? **Yes.** Without it we cannot tell luck from a real change.
2. Follow a fixed order for the next 12 uploads, changing ONE named thing each time? **Yes.** It is the only way one-change-per-upload can teach us anything.
3. May half of those uploads open WITHOUT the question on screen (the voice makes the claim alone), so we learn whether the on-screen question helps? **Yes.**

---

## FILES

New (all mine, none existed before):
- `tools/predict_log.py`: the prediction ledger (add, result, sync, margin, plan, effects, has, page). Self-test: 19 checks.
- `tools/qa_firstcut.py`: reads a probe file; who is on screen before and after every cut. Self-test: 16 checks.
- `tools/idea_score.py`: scores an idea card in eight rows; ranks both idea lists; stories-against-doors grid; back-test. Self-test: 18 checks.
- `docs/ideas/prediction_ledger.json`: 6 measured videos, 9 predictions exactly as they were written at the time.
- `docs/ideas/PREDICTIONS.md`: the owner's page (generated).
- `docs/ideas/IDEA_SCORES.md`: the owner's page (generated).
- `docs/research/TOPTIER_2026-12/03_sources/B_staying_and_story.md`, `C_platform_2026.md`, `D_channel_patterns.md`, `E_christian_audience.md` (E part 2 and file A are being written).
- This file.

NOT DONE YET: `03_HOLD_VIEWER_RESEARCH.md` (the report), `03_AUDIT.md` (the table), `03_LEVERS.md` (the ranked page), the
script and hook card, the fixes inside the seven skills, `HOOK_MASTER_SKILL.md`, the four reference files and `engage.md`,
and the wording fixes inside the older tools. No existing file has been changed so far.

Commits: see the top of the final message (first commit made with this version).

---

## FOR THE COORDINATOR (exact text; DRAFT until the last commit)

### (a) Block for `CLAUDE.md` (12 lines)

```
# ★★ HOLD THE VIEWER: WHAT WE KNOW, MEASURED HONESTLY (top-tier task 3, 2026-12-24). The ranked levers and the "do not spend
#   time here" list: `docs/research/TOPTIER_2026-12/03_LEVERS.md`; every old line that lost: `03_AUDIT.md`; the ONE page a script
#   follows from idea to recording: `.claude/skills/christian-storytelling-master/references/SCRIPT_AND_HOOK_CARD.md`.
#   THREE CHECKS: (1) BEFORE any script: `python tools/idea_score.py --one --title ".." --hook ".." --last ".."` (eight rows, 100
#   points; a checklist, NOT a forecast: on our six measured videos it did not rank them as the viewers did); (2) BEFORE upload:
#   `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change ".."`, and when numbers come
#   `python tools/predict_log.py result <video> --stayed .. --shown ..` then `page`. The ledger scores every prediction against
#   the PLAIN GUESS (57 to 70 % for the next video). A method is trusted only after five scored predictions beat it; the hook
#   score has been scored once and missed (Goliath: said 70 to 76, real 60); (3) EVERY draft: `python tools/qa_firstcut.py
#   out/qa/<Comp>_probe.json --words src/data/<name>_words.json` (FAIL = the first cut leaves the frame-0 person; give one person
#   ONE stage name in every shot, or pass `--same a=b`). "Average viewed" counts only viewers who stayed: read it WITH "stayed".
#   Never promise a percent. Say "a direction, not a law" for anything resting on fewer than three of our videos.
```

### (b) Words that should make the skill router suggest this work

`idea score`, `score this idea`, `rank the ideas`, `which idea next`, `predict`, `prediction`, `what will it get`,
`stayed to watch`, `the numbers came in`, `shown in feed`, `first cut`, `why did viewers leave`, `levers`, `what holds viewers`
→ name: skill `christian-storytelling-master` (the card), tools `idea_score.py`, `predict_log.py`, `qa_firstcut.py`.

### (c) Steps for the build checklist

| Stage | Step | What to run | The file it leaves |
|---|---|---|---|
| Idea and script | Idea score (before the question plan) | `python tools/idea_score.py --one --title ".." --hook ".." --last ".." --frame0 ".."` | the score goes into the ledger row (`--idea-score`) |
| Plan the picture | Prediction logged (with the hook lab) | `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score ..` | a row in `docs/ideas/prediction_ledger.json`; `python tools/predict_log.py has <video>` exits 0 |
| Check and finish | First cut | `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words src/data/<name>_words.json` | printed; exit 1 on FAIL |
| After the upload | Result logged | `python tools/predict_log.py result <video> --stayed .. --avg-viewed .. --shown ..` then `python tools/predict_log.py page` | `docs/ideas/PREDICTIONS.md` |

### (d) Rows for `qa_all.py`

| Row | Command | When | Level |
|---|---|---|---|
| first cut | `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words <words.json>` | FULL and FINAL, when `--comp` is given and the probe has camera data | exit 1 = FAIL (the first cut leaves the frame-0 person); its other lines are WARN; a 2D-only opening prints NOT MEASURED and must be shown as "not measured", never as a pass |
| prediction | `python tools/predict_log.py has <video>` | FINAL | WARN when no prediction is logged |

### (e) Changes proposed for files I do not own

NOT DONE YET in full. Known so far:
- `CLAUDE.md` and `docs/BUILD_CHECKLIST.md` say `python3` in many commands. On this PC `python3` is the Store stub. Use `python`.
- `CLAUDE.md`, RETENTION MAX block: "floor 70 %, strong 75–80 %, 85 % rare". The source is one consultant's 2023 sample of 33 hand-picked large channels, older than the March 2025 change to how Shorts views are counted (file C, section 10). Proposed: "no outside benchmark exists; compare with Studio's 'typical' line and with our own videos".
- `CLAUDE.md`, T35 line "channels already in keep their place if the new terms are accepted by 31 Jan 2027": imprecise. Status is kept either way; not accepting only pauses earning from the features concerned (file C, section 13 row 2).
- Scene code: give one person ONE stage name in every shot (Nicholas' father is `father`, `a5f`, `a6f`, `a11f`). It makes the first-cut check exact.

---

## RULES THAT LOSE

NOT DONE YET as a table (`03_AUDIT.md`). The groups found so far, each with what wins:
1. Line 1 "≤ 15 words" / "12–15 words" (`HOOKS.md` §1, §2.7, §9; `ENGAGEMENT_PLAYBOOK.md` §2.1; `ENGAGEMENT_TOOLBOX.md` 2A; `engage.md` step 5; `qa_pacing.py` check 2) → 8 the aim, 11 the limit.
2. "The answer at 60–75 %" / "55–88 %" / "70–90 %" (`PLAYBOOK_0_7S.md`, `retention-script` §2, `variation-engine` SKILL §1, `DIMENSIONS.md` §4, `HOOK_TIMING.md`, `ENGAGEMENT_TOOLBOX.md` 2C/2D, `ENGAGEMENT_PLAYBOOK.md` §2.2, `HOOKS.md` §7, `plan_variation.py`, `qa_script.py` S11, `diagnose_retention.py`) → the TURN sits there; the answer is the LAST line.
3. Last line "25 words or fewer" (`instant-question` §6) → 10 words or fewer.
4. Frame-0 "hit", "thud", "whoosh on the cut" under the hook (`swipe-stopper` rule 1, `FIRST_2_SECONDS.md`, `HOOK_MASTER` Phase A, `variation-engine`, `plan_variation.py`) → the narrator's first word is the frame-0 sound; nothing else under the hook sentence but one soft real recording.
5. Eye contact, a push-in, brightness above the floor, the key word by 1.2 s, as rules → optional; our numbers do not support any of them.
6. First cut "≤ 1.5 s", cuts "every 0.8–1.5 s" (`HOOKS.md`, `engage.md` step 6, `ENGAGEMENT_PLAYBOOK.md` §3.1) → the hook length comes from the variation engine; the supported part is WHO is on screen after the cut.
7. "End on a short honest question", "a held final image" (`ENGAGEMENT_PLAYBOOK.md` §2.3, §3.4; `ENGAGEMENT_TOOLBOX.md` 3B) → the hidden ending.
8. "3 Shorts a week, the same days and hour", "answer comments in the first hour" (`channel-growth`, `GROWTH_RESEARCH.md`, `ENGAGEMENT_SIGNALS.md`) → YouTube's own Help: publish time is not known to matter; quality before frequency.
9. Zeigarnik, "69 % watch with the sound off", "1 in 3 decide in the first second", "statistically proven", "target 80 %+" → no primary source; removed or marked.
10. Options ranked on ONE measured video each (`pick_opener.py`, `plan_variation.py`) and a prediction line re-fitted after it missed (`hook_lab.py`) → three measurements before a ranking; the plain guess printed beside every prediction.

---

## DOWNLOADS

None.

---

## PROOF

- `python tools/predict_log.py --self-test`: PASS, 19 checks. Real history: Goliath v3 is the one scored prediction (method missed by 13.0 points, plain guess held, 4.2 points from the middle). Planted cases inside the self-test: a prediction edited after its result is refused; five high guesses give "the plain guess is as good or better"; a planted 8-point effect is found; one video each way is called an anecdote.
- `python tools/qa_firstcut.py --self-test`: PASS, 16 checks. Two-video proof: Nicholas PASSES (first cut at 2.10 s keeps Santa and goes closer; with the four `--same` declarations, 22 of 26 cuts keep someone on screen and none brings only new people). The furnace PASSES with a WARN (the first cut goes wider). A real clip that leaves its opening person (ForgiveKingRebuild, 1.47 s) FAILS, exit 1. A planted fault on the real Nicholas probe (the person after the first cut renamed) FAILS, exit 1.
- `python tools/idea_score.py --self-test`: PASS, 18 checks. Back-test on our six measured videos: rank agreement with "stayed to watch" is -0.43. Read it as: the score is a checklist of what we believe, not a predictor.
- Unchanged and passing at the start of the task: `qa_story.py --self-test` 139, `qa_question.py --self-test` 22, `qa_opening.py --self-test` 19, `qa_event.py --self-test` 5, `qa_script_engine.py` 40, `qa_hook_lab.py` 24, `qa_voice_tools.py` 28; `qa_story.py furnace` 88 PASS, `qa_story.py nicholas` 100 PASS. To be run again after the skill and tool fixes.

---

## HONEST LIMITS, AND WHAT I WOULD DO NEXT

- Six measured videos. None has "shown in feed" written down, so the margin of every "stayed" number is unknown.
- The idea score reads the WORDS of an idea card. A careless card scores badly; a clever card can score well for a dull idea.
- The first-cut check needs camera data in the probe. A person who is given a new stage name in a later shot looks new.
- No study anywhere measures what holds viewers of faith Shorts (file E). Almost no study measures staying on any short video (file B). Every "use" in the research is a prediction to test, not a result.
- Next: finish the report, the audit table, the levers page, the card and the skill fixes; then the 12-upload plan.
