# 03 VERIFY: hold the viewer (task 3), checked by a second session

2026-12-24. Every result below was seen by the checker, not copied from the hand-over. Commands run from the repo root with
`PYTHONUTF8=1`. No render, no bundle, no commit; `.claude` was not changed by this check. The fixes were applied only to scratch copies.

**Verdict: the tools and commits are as claimed. The 285 skill fixes are SAFE EXCEPT four to hold back and three to reword.**
The new scores do not predict anything yet, and the hand-over says so honestly.

## (a) CLAIMS

| # | Claim | What was run | Result | Verdict |
|---|---|---|---|---|
| 1 | Commits 787cca7, f2aa18c, 4654333, 841cbe3, 9a4d826, 85ec2a3 | `git cat-file`, `git log main` | all exist, all on main, none pushed | VERIFIED |
| 2 | Nothing of the task uncommitted | `git status` at the start of the check | only files of other work | VERIFIED |
| 3 | `qa_story.py` | `--self-test` | "PASS 139 of 139 checks" | VERIFIED |
| 4 | `qa_question.py` | `--self-test` | "22 checks, 0 wrong" | VERIFIED |
| 5 | `qa_opening.py` | `--self-test` | "19 checks passed" | VERIFIED |
| 6 | `qa_event.py` | `--self-test` | "PASS: 5 of 5 planted cases" | VERIFIED |
| 7 | `qa_script_engine.py`, `qa_hook_lab.py`, `qa_voice_tools.py` | run | "PASS 40 checks", "PASS 24 checks", "PASS 28 checks", 0 failed each | VERIFIED |
| 8 | `predict_log.py`, `qa_firstcut.py`, `idea_score.py`, `apply_skill_fixes.py` | `--self-test` | "PASS" 19, 16, 18 and 12 checks, 0 failed each | VERIFIED |
| 9 | The two beat sheets still pass | `qa_story.py furnace`, `qa_story.py nicholas` | 88/100 (0 FAIL, 3 WARN) and 100/100 | VERIFIED |
| 10 | Both idea lists check clean | `make_top50.py --check`, `make_question50.py --check` | 50 ideas, 0 FAIL, 0 WARN, twice; no file written | VERIFIED |
| 11 | First cut: Nicholas passes at 2.10 s; the furnace passes with "goes WIDER"; ForgiveKingRebuild fails at 1.47 s | `qa_firstcut.py` on the three probes | the same three answers (exit 0, 0, 1) | VERIFIED |
| 12 | The idea score does not rank our six videos: -0.43 | `idea_score.py --backtest` | -0.43. Its best score (Forgive, 83) is our weakest video | VERIFIED |
| 13 | The one scored prediction missed, the plain guess held | `predict_log.py` | method off by 13.0 points, plain guess off by 4.2; "NOT SHOWN YET" | VERIFIED |
| 14 | 285 changes, 30 files, 0 do not fit | `apply_skill_fixes.py --check`, twice; the second time after other skill files had changed on disk | PASS both times | VERIFIED |
| 15 | First word counted as the frame-0 sound | `qa_first2s.py` on `nicholas_v5_final.mp4` (the hand-over used v2) | first word 0.16 s, F10 PASS | VERIFIED on v5 |
| 16 | The fixes touch no other task's file | paths compared with the task list, `04_skill_fixes/` and `05_skills_proposed/` | no overlap | VERIFIED |
| N1 | "The full old text is in git history", so shortening the playbook loses nothing | the 255 changed lines read against the files they point to | many rules have a home elsewhere; I did not find one for "few names: 3 to 4 at most" or the micro-hook examples | **NOT** |
| N2 | A thumbnail shows "in subscriptions" (channel-growth, line 7 of the new top block) | compared with this task's own GROWTH_RESEARCH fix and with `02_THUMBNAIL_RESEARCH.md` | the two fixes contradict each other; task 2 measured search and the channel page, and marks Subscriptions NOT FOUND | **NOT** |
| N3 | Links and papers in the research report were checked by script | links not opened again | not checked here; about 45 sources are marked abstract-only or unverified by the session itself | **NOT** checked |

### Each new tool, once, on Nicholas

| Tool | What it said | Useful or noise? |
|---|---|---|
| `qa_firstcut.py` | The first cut (2.10 s) keeps Santa and goes closer: PASS. New people at 4.7 s; twice at 8.6 and 9.5 s | **Useful.** The two WARNs name real cuts, though both are right for this story. The 8.6 and 9.5 s one is partly noise: the father has a new stage name in each shot. **It covers few of our videos:** of 7 probes tried it measured 4. Cana and Daniel have a 2D opening, and both Goliath probes show no cut. It says NOT MEASURED, which is honest |
| `predict_log.py` | `has nicholas`: 67 to 75 %, logged 2026-12-22. Plain guess 57 to 70 %. 1,200 people shown = give or take 2.7 points | **Useful**, the best of the three: it stops us believing a score. `effects` is empty until results come in |
| `idea_score.py` | Nicholas 67 without, 79 with a first picture typed in. A bad idea (a doctrine lecture) got 16 | **Half useful.** It separates a card from a lecture. "Worth telling" gave Nicholas 0 of 10 although a secret giver is very tellable: the row reads words, not the idea. Never rank close ideas with it |

## (b) INSTALL THE SKILL FIXES

**SAFE EXCEPT.** All 285 were read, and applied to a copy: 30 files, 676 lines in, 542 out. The winners agree with
`docs/RULES_CURRENT.md`: the answer is the last line, the voice alone under the hook, no thuds, no time-stretch, no label.
Changed lines keep a dated "was ..." note. Skill headers and tables stay whole.

Every change that deletes real text is in hold-back 1. The others swap one wording for another.

| Hold back or reword | Why | How |
|---|---|---|
| 1. HOLD: `E_engage`, `write ENGAGEMENT_PLAYBOOK.md` (row SHORT) | It replaces a whole working file with a short table. The rule is never to delete what works, and `apostolic-shorts/SKILL.md` lines 69, 97 and 106 still send people to its sections | The file stays whole; a dated pointer goes under its title: the card wins |
| 2 to 4. HOLD: the three `#Shorts` changes (row W22): `YOUTUBE_RULES.md`, `PACKAGING_CHECKLIST.md`, `AUDIENCE_FIT.md` | `CLAUDE.md` (2026-12-05), `docs/channel/UPLOAD_CHECKLIST.md` and `tools/qa_package.py` (D1, a WARN) all say `#Shorts` first. It is harmless, so one rule everywhere is better | Leave as is, or change all six places in one go |
| 5. REWORD: `C_engage` row 20 | It says the playbook "was shortened", untrue once 1 is held | "is the older process ... they win" |
| 6 and 7. REWORD: `E_engage` GROWTH_RESEARCH (W22) and `T_top_and_tail` channel-growth line 7 | N2 above | "channel page and in search (measured); subscriptions: not known" |

The script below makes a corrected copy of the five fix files. It was tested on a fresh copy of the skills: **282 changes in 30 files, 0 do not
fit, applied** (285, minus 4, plus the pointer). It stops if any text is not found exactly once.

Save it as `hold03.py` in a temp folder outside the repo, then run, from the repo root:

```bash
export PYTHONUTF8=1
H=<temp folder>
python $H/hold03.py $H/held                                  # $H/held must not exist yet
python tools/apply_skill_fixes.py --check $H/held/*.fix.txt  # must say: PASS  282 changes in 30 files ... 0 do not fit
python tools/apply_skill_fixes.py --apply $H/held/*.fix.txt
git diff --stat -- .claude HOOK_MASTER_SKILL.md
```

Three warnings. (1) Never run a bare `--apply`: with no file names it takes the original 285, hold-backs included. (2) A
second `--check` after applying prints FAIL (246 did not fit in my trial): that only means it is already done. (3) The tool's own text says it is for the
owner's own request. This check is not that permission.

```python
import os, re, sys
src, out = 'docs/research/TOPTIER_2026-12/03_skill_fixes', sys.argv[1]
os.makedirs(out)                                   # stops if the folder is already there
T = {f: open(f'{src}/{f}', encoding='utf-8').read() for f in sorted(os.listdir(src)) if f.endswith('.fix.txt')}
E, C, H, TT = 'E_engage.fix.txt', 'C_engage.fix.txt', 'H_hooks.fix.txt', 'T_top_and_tail.fix.txt'
K = '.claude/skills/'
def drop(f, head, has):
    ops = [m for m in re.finditer(r'^### \w+ \|.*?^>>>>>>> END\n?', T[f], re.S | re.M) if m.group(0).startswith(head) and has in m.group(0)]
    assert len(ops) == 1, (f, head, len(ops)); T[f] = T[f][:ops[0].start()] + T[f][ops[0].end():]
def swap(f, a, b):
    assert T[f].count(a) == 1, (f, a, T[f].count(a)); T[f] = T[f].replace(a, b)
drop(E, f'### write | {K}apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md', 'Shortened on 2026-12-24')
drop(E, f'### replace | {K}variation-engine/references/YOUTUBE_RULES.md', '3 hashtags (#Shorts first); no keyword lists.')
drop(E, f'### replace | {K}channel-growth/references/PACKAGING_CHECKLIST.md', '3 hashtags with #Shorts first\n')
drop(H, f'### replace | {K}swipe-stopper/references/AUDIENCE_FIT.md', 'specific hashtags (#Shorts #Bible #Jesus).')
swap(C, 'was shortened on 2026-12-24 (its process lives in this\n   command and on the card).',
     'is the older process (2026-12-03): where it differs\n   from this command or the card, they win.')
swap(E, 'channel page tabs (reported) and in Shorts series [O]; for search and subscriptions there is no YouTube source.',
     'channel page tabs and in search (measured 2026-12-24: 02_THUMBNAIL_RESEARCH.md) and in Shorts series [O]; subscriptions: not known.')
swap(TT, 'shows on the channel page, in search and in subscriptions.', 'shows on the channel page and in search (measured); subscriptions: not known.')
T[E] += f"""
### insert_after | {K}apostolic-shorts/references/ENGAGEMENT_PLAYBOOK.md | SHORT
<<<<<<< ANCHOR
# ENGAGEMENT PLAYBOOK
======= TEXT

> 2026-12-24: this is the older process file, kept whole. The path and the numbers that win are on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Where this file differs from it (line 1 of 12 to 15 words, where the answer goes, the endings, hashtags), the card wins.
>>>>>>> END
"""
for f, t in T.items(): open(f'{out}/{f}', 'w', encoding='utf-8', newline='\n').write(t)
```

After installing: run the self-tests of rows 3 to 8 again, then point `apostolic-shorts/SKILL.md` lines 69, 97 and 106 at
`docs/ideas/SCRIPT_AND_HOOK_CARD.md` first and the playbook second (that file is not in the tool's allowed list, so by hand).

## (c) MERGE ITEMS

### Steps for `tools/checklist.py`

The evidence patterns were run through the real `check()`: Nicholas has a prediction, no idea score and no result;
goliath-v3 has a result; a made-up name has nothing.

After `A1`:
```python
    ('script', 'A1S', 'Score the idea before any script', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/idea_score.py --one --title ".." --hook ".." --ask ".." --guess ".." --last ".." --frame0 ".." --proof ".."', [r'grep:docs/ideas/prediction_ledger.json::(?s)"id": "{v}"(?:(?!"id": ").)*?"idea_score": \d'], False,
     'a checklist, NOT a forecast: on our six measured videos it did not rank them as viewers did (-0.43). Use it to find the weak row, never to choose between two close ideas. Goes into the ledger with --idea-score at step A7P'),
```
After `A7`:
```python
    ('script', 'A7P', 'Log the prediction and the ONE change', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/predict_log.py add {v} --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score .. --factor question=on', [r'grep:docs/ideas/prediction_ledger.json::"id": "{v}"'], True,
     'before the build, never edited after. The plain guess is 57 to 70 %: a narrower band needs a reason you can name'),
```
After `E3`:
```python
    ('qa', 'E3C', 'The first cut keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py out/qa/{c}_probe.json --words src/data/{v}_words.json', ['look'], True,
     'FAIL = the cut leaves the frame-0 person: fix it. NOT MEASURED (a 2D opening, or no cut in the probe) is not a pass: judge the cut by eye. One person = one stage name in every shot'),
```
After `G1`:
```python
    ('after', 'G1P', 'Score the prediction', '-', 'python tools/predict_log.py result {v} --stayed .. --avg-viewed .. --shown .. then python tools/predict_log.py page', [r'grep:docs/ideas/prediction_ledger.json::(?s)"id": "{v}"(?:(?!"id": ").)*?"stayed": \d'], True,
     'write down "Shown in feed" too: without it nobody can tell luck from a change'),
```
Then `python tools/checklist.py --write-md`. The ledger id must be the video's short name, or A7P and G1P print MISSING (Goliath is
logged as `goliath-v3`).

### Rows for `tools/qa_all.py`

| Label | Command | When | PASS / WARN / FAIL |
|---|---|---|---|
| first cut | `qa_firstcut.py out/qa/<Comp>_probe.json --words <words>` | FULL and FINAL, with `--comp`, Christian videos | FAIL: the first cut leaves the frame-0 person. WARN: goes wider, new people early, or NOT MEASURED. PASS: none of these |
| prediction | `predict_log.py has <name>` | FINAL, Christian videos | PASS: one is logged. WARN: none. Never FAIL |

First cut, right after the `acting share` line. The existing loop reads its output correctly (tried on its rules: Nicholas WARN,
ForgiveKingRebuild FAIL, Cana WARN "NOT MEASURED"):
```python
    # FIRST CUT (2026-12-24): does the first cut keep the person we opened on? Not measured = WARN, never a pass.
    if christian: checks.append(('first cut', ['python3', 'tools/qa_firstcut.py', f'out/qa/{a.comp}_probe.json'] + (['--words', words] if words else []), None))
```
Prediction must NOT go through that loop: its exit 1 would print FAIL. Put it inside `if mode == 'final' and christian:`:
```python
    r = subprocess.run([sys.executable, 'tools/predict_log.py', 'has', name], capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'})
    rows.append(('prediction', 'PASS' if r.returncode == 0 else 'WARN', (r.stdout or '').strip()[:150]))
    if r.returncode != 0: problems.append('[prediction] WARN no prediction is logged for this video: python tools/predict_log.py add (before the upload)')
```
Neither snippet has been run inside `qa_all.py` itself: that would have meant editing it.

### Lines for `docs/RULES_CURRENT.md` (new section "Added 2026-12-24: hold the viewer")

```
| Topic | Before | Now (this wins) |
|---|---|---|
| The path from idea to script | the engage command, the toolbox, the playbook, four skills | **One page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.** Open a long skill only when its section 4 sends you there |
| A target for "stayed to watch" | "70 % is the floor", "target 80 %" | **No outside benchmark exists. Our ordinary band is 57 to 70 %.** Never promise a percent |
| A hook score or an idea score | read as a forecast | **A checklist.** Trusted as a forecast only after five scored predictions beat the plain guess (`tools/predict_log.py`) |
| Ranking opener families and structures | by one measured video | **Only with three or more measured videos**; until then rotation is for variety |
| The first cut | "at 2.0 to 2.8 s" | **It keeps the person we opened on.** The time comes from the chosen hook length |
| Eye contact, a push-in, the key word by 1.2 s, extra brightness | rules | **Optional.** Our own numbers support none of them. The floors stay (55 mean, 120 range) |
| Posting hour, weekday, frequency, first-hour replies | a fixed plan | **Not levers.** Post when the video is ready |
| The upload box for AI | "Altered or synthetic content" | **YouTube now calls it "AI use".** Tick yes for the score |
```

### Words for the skill router (`.claude/hooks/skill_router.py`, only with the owner's word: hooks are his)

- `base`, add: ` · docs/ideas/SCRIPT_AND_HOOK_CARD.md = ONE page from idea to recorded script, with every number that wins`
- `idea`, put in front: `score the idea first (python tools/idea_score.py --one ..: a checklist, not a forecast) · log the prediction before the build (python tools/predict_log.py add <video> ..; plain guess 57 to 70 %) · `
- `idea`, correct: `python3` to `python`; "ENGAGEMENT_TOOLBOX + PLAYBOOK" to "the card first, ENGAGEMENT_TOOLBOX for devices".
- Trigger words, `idea`: `idea score, score this idea, rank the ideas, which idea next, predict, prediction, what will it get`
- Trigger words, `numbers`: `the numbers came in, shown in feed, why did viewers leave, what holds viewers, levers`
- Trigger words, `qa`: `first cut`

### Block for `CLAUDE.md` (10 lines)

```
# ★★ HOLD THE VIEWER, MEASURED HONESTLY (2026-12-24, Christian channel): ONE page from idea to recorded script, with every number
#   that wins and why: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`; ranked levers and what NOT to spend time on: `docs/research/
#   TOPTIER_2026-12/03_LEVERS.md`. Three tools: (1) before a script `python tools/idea_score.py --one ..` (finds the weak row of an
#   idea); (2) before the build `python tools/predict_log.py add <video> --lo --hi --why --change`, and `result` when the numbers
#   come, with "Shown in feed"; (3) on every draft `python tools/qa_firstcut.py out/qa/<Comp>_probe.json --words <words.json>`
#   (FAIL = the first cut leaves the person we opened on; NOT MEASURED = judge by eye). THE PLAIN GUESS for any video is 57 to 70 %
#   stayed to watch. HONEST LIMITS: six measured videos, none with "shown in feed". The idea score did not rank them as viewers did,
#   and the one hook prediction ever scored missed by 13 points, so both are checklists, never forecasts. Never promise a percent.
#   This wins over older lines here: "floor 70 %", "14 opener families" (16), "answer at 60-75 %" (the TURN; the answer is the last
#   line), eye contact, the key word by 1.2 s, and a sound hit on frame 0 (the narrator's first word is that sound).
```

### Corrections log

```
* [2026-12-24] HOLD THE VIEWER (top-tier task 3): four files gave four numbers for the same rule, and several "facts" had no source (69 % watch muted, 70 % is the floor, the first second decides). One card now holds the winners (docs/ideas/SCRIPT_AND_HOOK_CARD.md), every video gets a prediction before it is built, and the first cut is checked in the picture. Learned: the hook score and the idea score have not predicted a real number yet; one video cannot rank anything (ours differ by about 4 points by themselves); a "stayed" number without "shown in feed" cannot be judged; the clearest losses on our own curves were an early answer and a cut to new people. Details: docs/research/TOPTIER_2026-12/03_LEVERS.md.
```

### The three decisions left open

1. Apply the skill fixes: **yes, with the hold-backs of part (b)** (the hand-over's pick was yes, all 285).
2. Send "Shown in feed" with every video's numbers: **yes**. It takes the owner a minute, and nothing else can replace it.
3. May half of the next twelve videos open without the question on screen: the hand-over's pick is **yes**, the owner's word is needed; until then every video keeps its question.

Also worth merging from hand-over part (e): item 8 (`tools/qa_package.py` A1 FAILS a pack without the old words "Altered or synthetic": accept "AI use" too)
and item 9 (`tools/make_score_plan.py` still calls its act at 62 % "answer").

## (d) NOT DONE / WEAK, most valuable first

1. **No evidence that any of this holds a viewer.** Six videos, one scored prediction, no "shown in feed". The next real step is an
   upload with its numbers, not another tool.
2. **The first-cut check sees only 3D openings with a cut in the probe** (4 of 7 tried). It should also read a hand-kept shot table
   (`docs/<video>/shots*.json` or `animatic.json`). That would let it run on the PLAN, before anything is drawn, where a wrong cut costs nothing to fix.
3. **The winners sit in too many places.** The fixes add text (about 300 lines net with the hold-backs), and HOOKS.md, the toolbox and the playbook stay long.
   A second pass should give each rule one home and leave pointers, checking rule by rule that nothing is lost.
4. **`idea_score.py` reads words, not ideas.** The row "worth telling" needs a person's or a fresh reader's judgement; the weights have no support.
5. **`predict_log.py` holds names that do not match the video folders** (`goliath-v3`, `christmas-v4`), so its rows cannot be joined to `docs/<video>/` by themselves.
6. **Small leftovers in the skills after the fixes:** `DIMENSIONS.md` still lists turns at 55 to 88 % beside a note saying 60 to 75 %; several swipe-stopper
   sound lines became Christian-only in a skill the Jobs channel also uses (its own `master-director` still states "sound on frame 0", so nothing breaks).
7. **`python3` is still in 26 lines of `CLAUDE.md`** and in the skills outside this task. On this PC it is a dead stub.
