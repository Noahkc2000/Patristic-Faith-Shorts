# Independent check of the "hold the viewer" second pass (2026-12-24)

Checker: a separate agent that had not worked on it. The hand-over was read as claims to test. No video was rendered, nothing under
`.claude/` was changed, nothing was committed. Only this file and `03_APPROVED2.fix.txt` were written.

**Verdict: good to merge, with three corrections.** (1) Use `merge/03_APPROVED2.fix.txt`, not the `Z_pass2_leftovers` file: 31 blocks as
prepared, 7 reworded, 0 held. (2) `docs/ideas/WHAT_WE_KNOW.md` says too much in ten places; fix them before the owner reads it.
(3) The rules row "open a long skill only when section 4 sends you there" would have loosened two of the owner's mandatory rules; the
row below keeps them.

## 1. Claims

| Claim | Checked how | Result |
|---|---|---|
| All self-tests pass | Ran each: qa_firstcut 42 of 42, predict_log 26, idea_score 18, qa_story 139 of 139, qa_question 22 (0 wrong), qa_hook_lab 24, apply_skill_fixes 20 | TRUE, all exit 0. `hook_scorecard.py` and `plan_variation.py` have no self-test at all. Both idea lists check at 0 FAIL, 0 WARN |
| 1. The first-cut check runs on a plan | Animatic and shot table of Nicholas, Cana, Daniel, Bury | TRUE. PASS at 2.05 / 2.03, 2.14 / 2.13, 2.46 / 2.47 and 2.54 / 2.53 s. Goliath: NOT JUDGED until `--same goliath=coat`, then PASS, as stated |
| 1. A wrong first cut fails | Copies of the Nicholas plan with the first cut at 5.5 s, going to two new people (once in the shot table, once in the animatic) | TRUE: FAIL, exit 1, both times |
| 1. What it does not catch | Two more copies | A cut at 5.5 s that KEEPS the person passes (lateness belongs to row M6 of the hook score). A shot that NAMES the person as `subject` while they stand 30 m outside the frame also passes, with only a line that two sizes could not be compared |
| 1. The draft check answers from the plan when the picture cannot | Seven probes with `--plan` | TRUE. Cana, Daniel: PASS ON THE PLAN. Goliath v3 and v4: NOT MEASURED, NOT JUDGED. ForgiveKingRebuild: FAIL, exit 1 |
| 2. The prediction log knows each video's folder | `has` for six names, with and without `--scored`; `score` | TRUE. `score` still says NOT SHOWN YET (1 scored, 5 needed) |
| 3. 320 changes: 38 to apply, 282 in place, 0 misfits | `apply_skill_fixes.py --check` | TRUE (38 blocks, 18 files) |
| 4. The planning tool prints one turn band | `plan_variation.py --timing` for all 13 structures at 45 s; zoom-out and myth-bust also in the old code | TRUE: 27.0 to 33.8 s in every one (the old code gave zoom-out 33.8 to 39.6 s). A misspelt structure name is accepted without a word. A dead name, `ANSWER_AT = {}`, is left behind |
| 5. Hook scores move only for plans with a `hook_len` | Section 3 | TRUE. No plan on file has the field, so no score moved |
| "No longer takes points off a snap or a held hook" | Planted values | TRUE, with a cost to know: a plan marked snap or held but cut at 2.1 to 2.8 s now LOSES 5 points. A misspelt value ("heldd") silently counts as standard |

## 2. The 38 blocks

SAFE = as prepared. REWORDED = the text in `03_APPROVED2.fix.txt` differs. Numbers follow the order in the file.

| # | File | Verdict |
|---|---|---|
| 1, 2 | variation-engine DIMENSIONS | SAFE. Only the "Turn at" column goes; the 15 rows are otherwise the same text |
| 3, 5 | HOOK_TIMING | SAFE. "The answer is the LAST line" stays |
| 4 | HOOK_TIMING | REWORDED. "All three slots are optional and untested" would have loosened the owner's "re-hook at 35 to 60 %" (CLAUDE.md). Now: the re-hook stays, WHICH slot is best is untested |
| 6 to 10 | swipe-stopper SKILL | SAFE. The other channels' sound is named as theirs; the Christian line stays in front of it |
| 11 | FIRST_2_SECONDS | REWORDED. The card would have won over `HOOK_MASTER_SKILL.md`, which the owner makes mandatory. Now it wins over this file and section 1 of the skill only |
| 12, 13, 15 to 18 | FIRST_2_SECONDS | SAFE |
| 14 | FIRST_2_SECONDS | REWORDED. It deleted the two shorter example lines and ticked Trinity's line as if measured. Now both lines are allowed, the shorter forms stay as options, and Trinity is said to have no number |
| 19 | OPENER_FAMILIES | REWORDED. It told readers that the sound in the "was" notes (deep thud, stamp thud, sharp hit) is still in use. It now says "never the Christian channel" and "must not be brought back there" |
| 20 | OPENER_FAMILIES | SAFE, stricter |
| 21, 22 | PLAYBOOK_0_7S | SAFE. "Never speed up or time-stretch" stays |
| 23 | SCORECARD | SAFE, matches the code |
| 24, 25 | TESTING_PLAN | SAFE. Removes two promised percents |
| 26, 27 | instant-question SKILL | SAFE |
| 28 | storytelling-master SKILL | SAFE. "Never sped up or time-stretched" stays |
| 29 | SIGNATURE_VOICE | SAFE. Agrees with `qa_story.py` (12 to 16 words warns, over 16 fails) |
| 30 | SPONSOR_READY | SAFE, stricter |
| 31 | retention-script SKILL | SAFE |
| 32, 33 | SERIES_FORMATS | SAFE |
| 34 | PACKAGING_CHECKLIST | SAFE |
| 35 | ENGAGEMENT_SIGNALS | REWORDED. "Never the whole sentence" would have hit the verse card, where the words light as they are said (owner standard, T25). The card is now named as the exception |
| 36 | HOOKS | SAFE, stricter |
| 37 | HOOKS | REWORDED. It made the punch-in optional inside a recipe the owner approved. The punch-in stays as camera craft; only eye contact is optional (his rule of 2026-12-16) |
| 38 | ENGAGEMENT_PLAYBOOK | REWORDED in four spots: the narrator monk is an OPEN owner question, not settled; the loop into frame 0 stays; the re-hook stays; "never sped up or time-stretched" is added to the pace |

**Check of the approved file** (`--check`, last lines):

```
SKILL FIXES: PASS  38 changes in 18 files from 1 fix file(s): 38 to apply, 0 already in place; 0 do not fit
  03_APPROVED2.fix.txt                38 to apply ·   0 in place ·   0 do not fit
```

Rehearsed on a private copy: all 38 applied to 18 files, and a second check says 38 in place. **After applying, copy
`03_APPROVED2.fix.txt` over `03_skill_fixes/Z_pass2_leftovers.fix.txt`.** Then the check of the whole folder prints 320 in place, 0
misfits (tried). Without that copy it prints FAIL with 5 misfits and offers 4 changes "to apply" again, which would bring old words back or add a second version.

## 3. Hook scores, old code against new

Old = the version before the change (`07e7660^`). Script stage, with word times. No plan on file contains `hook_len`.

| Plan | Old | New | | Plan | Old | New |
|---|---|---|---|---|---|---|
| bury | 80 | 80 | | furnace | 95 | 95 |
| cana | 100 | 100 | | goliath | 100 | 100 |
| christmas | 30 | 30 | | goliath_v3 | 80 | 80 |
| christmas_v5 | 90 | 90 | | innkeeper (`--script`, no word times) | 98 | 98 |
| daniel80 | 100 | 100 | | joseph | 65 | 65 |
| forgive_v7 | 30 | 30 | | nicholas | 100 | 100 |
| forgive_v10 | 40 | 40 | | santa | 100 | 100 |

Fourteen plans, no score moved, no finding. On a draft (nicholas_v2_final.mp4): 100 and 100. Planted `hook_len`: unset, standard,
double and a misspelt value never change a score; snap cut at 1.2 or 1.5 s goes 95 to 100, at 2.1 s or later 100 to 95; held cut at 3.6 to
5.0 s goes 95 to 100, at 2.8 s or earlier 100 to 95.

## 4. `docs/ideas/WHAT_WE_KNOW.md`: sentences that claim more than the evidence

The sentence "a bigger first-second event holds more viewers" does not appear as a finding; the page says the opposite (lines 27 to 30). Good.

| Line | What it says | Why it is too much | Corrected sentence |
|---|---|---|---|
| 12 | "They held between 59 and 70 %" | Forgive's first version held 50 %, named only in line 22 | "The six held between 59 and 70 %. An earlier version of Forgive held 50 %." |
| 20 | closed before the last line, in "3" videos | Three different things. Canon answered too EARLY (4 s), Prayer SOUNDED finished, only Forgive answered just before the last line. `docs/what_holds_rules.md` lists them as three beliefs with one video each | "Three videos each lost viewers after closing something too soon, in three different ways. Only Forgive tests 'the answer is the last line': 1 video." |
| 21 | first cut left the person: "2" videos; "Forgive lost 16 points in two seconds. Joseph … lost nothing unusual" | One video shows the loss. And Joseph's own graph falls about 15 points in the same two seconds (130 to 116 between 4 and 6 s; Forgive went from 116 to 100), so the contrast is far weaker than it reads. Both graphs start above 100 % | "Forgive's first cut went to a stranger and it lost 16 points between 4 and 6 s. Joseph kept Joseph, but fell about 15 points in the same two seconds. So this is a direction from one video, and a weak one." |
| 24 | a turn with something new held: "2 graphs" | `what_holds_rules.md` gives one video (Forgive); the early Joseph findings were withdrawn | "1 graph (Forgive)" |
| 25 | "Joseph's last 40 % is almost flat"; the refrain "held the end" | It falls from 77 to 69 %. In the last 12 s it lost 4.8 points where 4.0 were expected | "Joseph falls slowly at the end: 77 to 69 % over the last 40 %. Whether the refrain did that, nobody can say." |
| 39 | "Good studies stand behind most of them" | The research page marks several weak or debated, and about 45 sources were read only as abstracts or not verified | "Some rest on good studies, some on weak or disputed ones; the research page says which." |
| 53 to 54 | "certain, because YouTube says it: … Posting more often is not a lever" | The page quoted says to put consistent quality before frequency. That is advice, not a statement that frequency has no effect | "YouTube says the posting hour does not matter in the long run and that there is no ideal length. It advises quality before posting more often." |
| 64 | "the only belief that three of our own videos stand behind" | Same fault as line 20. It also breaks the page's own rule: three that agree would already be a rule | "We chose it because Forgive's graph shows it most clearly and it costs nothing to do. One video stands behind it." |
| 66 | "Cana, Daniel, the furnace and Nicholas all end on their answer" | True for Daniel, the furnace and Nicholas. Cana answers HOW MUCH WINE in its last line, but its "why" about 2 s before that line begins | "Daniel, the furnace and Nicholas end on their answer. Cana does so for the question on screen, not for its 'why'." |
| 69 to 71 | "One upload is enough to read it"; "Forgive lost twice as much there" (the last 12 seconds) | One graph is one observation. Over the last 12 s Forgive lost 12.5 points where 8.0 were expected: 1.6 times. Twice is true only for the last 3 to 5 s | "One upload gives one observation. Forgive lost about one and a half times the expected share over its last 12 seconds, and twice in its last 4." |

The same wording as line 21 and line 25 stands in `docs/what_holds_rules.md` (rows 1 and 7 of its table) and is copied from there into
`docs/WHAT_HOLDS_OUR_VIEWERS.md`; correct the first and rebuild the second. NOT VERIFIED: the study behind "showing a thing at the moment it is named helps" (line 48).

## 5. MERGE ITEMS

Checked against today's files: none of these is in yet, and every anchor line below occurs exactly once. The patched copies were tried
outside the repo. The checklist runs and prints the new steps correctly for Nicholas, Goliath and Forgive. The final gate compiles, builds the
"first cut" command and prints the "prediction" row (its other rows were switched off, so no full run was made). These replace the
snippets of the same name in `03_verify.md`. "Old text" is the anchor line and stays; "new text" goes on the lines after it.

### `tools/checklist.py`

**C1.** Insert AFTER this line (the second line of step A1). Old text:

```python
     'a famous story anyone gets in one second; a hidden detail; one message'),
```

New text:

```python
    ('script', 'A1S', 'Score the idea before any script', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/idea_score.py --one --title ".." --hook ".." --ask ".." --guess ".." --last ".." --frame0 ".." --proof ".."', [r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"idea_score": \d'], False,
     'a checklist, NOT a forecast: on our six measured videos it did not rank them as viewers did (-0.43). Use it to find the weak row, never to choose between two close ideas. Goes into the ledger with --idea-score at step A7P'),
```

**C2.** Insert AFTER this line (the second line of step A7). Old text:

```python
     'never build the first idea; five candidates from four or more opener families, each with its device; the prediction is logged BEFORE the video is made'),
```

New text:

```python
    ('script', 'A7P', 'Log the prediction and the ONE change', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/predict_log.py add {v} --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score .. --factor question=on', [r'grep:docs/ideas/prediction_ledger.json::"folder": "{v}"'], True,
     'before the build, never edited after. The plain guess is 57 to 70 %: a narrower band needs a reason you can name'),
```

**C3.** Insert AFTER this line (the second line of step B3). Old text:

```python
     'continuity, the camera card, eye trace'),
```

New text:

```python
    ('plan', 'B3C', 'The first cut on the plan keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py docs/{v}/shots.json --json docs/{v}/firstcut_plan.json   (before shots.json exists: python tools/qa_firstcut.py docs/{v}/animatic.json)', [r'grep:docs/{v}/firstcut_plan.json::"verdict": "FIRST CUT[^"]*PASS'], True,
     'FAIL = shot 2 leaves the frame-0 person: change shot 2. NOT JUDGED = the cut goes to an insert or to nobody: say who it is (--same goliath=coat) or judge by eye. "The two sizes could not be compared" beside a PASS means the named person was never measured in the frame: look at shot 2. It does not judge a LATE cut: the hook score row M6 does'),
```

**C4.** Insert AFTER this line (the whole step E3, one line). Old text:

```python
    ('qa', 'E3', 'All checks in one', 'frame-critic', 'python tools/qa_all.py out/{v}_v1.mp4 --comp {c} --scenes src/{v}/<Scenes>.tsx', ['any:out/qa/{v}*_*.txt'], True, 'fix every FAIL and every real WARN; re-render only the changed frames'),
```

New text:

```python
    ('qa', 'E3C', 'The first cut keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py out/qa/{c}_probe.json --words src/data/{v}_words.json --plan docs/{v}/shots.json', ['look'], True,
     'FAIL = the cut leaves the frame-0 person: fix it. NOT MEASURED (a 2D opening, or no cut in the probe) is not a pass: judge the cut by eye. One person = one stage name in every shot'),
```

**C5.** Insert AFTER this line (the whole step G1, one line). Old text:

```python
    ('after', 'G1', 'The owner sends the numbers', '-', 'python tools/yt_stats.py manual {v} --stayed .. --avg-viewed .. --curve ..', ['file:docs/{v}/stats.json'], True, 'stayed to watch, average viewed, the curve'),
```

New text:

```python
    ('after', 'G1P', 'Score the prediction', '-', 'python tools/predict_log.py result {v} --stayed .. --avg-viewed .. --shown .. then python tools/predict_log.py page', [r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"stayed": \d(?!.*"folder": "{v}")'], True,
     'write down "Shown in feed" too: without it nobody can tell luck from a change'),
```

### `tools/qa_all.py`

**Q1.** Insert AFTER this line (the `acting share` row; same indentation, inside the `--comp` branch). Old text:

```python
    checks.append(('acting share', ['python3', 'tools/qa_acting.py', f'out/qa/{a.comp}_probe.json'], None))
```

New text:

```python
    # FIRST CUT (2026-12-24): does the first cut keep the person we opened on? When the picture cannot say (a 2D opening, no
    # camera in the probe) the shot table answers. "NOT MEASURED in the picture" stays a WARN row, never a pass.
    if christian and os.path.exists('tools/qa_firstcut.py'):
        fc = ['python3', 'tools/qa_firstcut.py', f'out/qa/{a.comp}_probe.json'] + (['--words', words] if words else [])
        if os.path.exists(f'docs/{name}/shots.json'): fc += ['--plan', f'docs/{name}/shots.json']
        checks.append(('first cut', fc, None))
```

**Q2.** Insert AFTER this line (the `else` of the `era of the video` row; same block, `if mode == 'final' and christian:`). Old text:

```python
        rows.append(('era of the video', 'SKIP', f'no {cf}'))
```

New text:

```python
    # PREDICTION (2026-12-24): logged before the upload? A miss is a WARN, never a FAIL, so it does not go through the loop above.
    if os.path.exists('tools/predict_log.py'):
        r = subprocess.run([sys.executable, 'tools/predict_log.py', 'has', name], capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'})
        rows.append(('prediction', 'PASS' if r.returncode == 0 else 'WARN', (r.stdout or '').strip()[:150]))
        if r.returncode != 0: problems.append('[prediction] WARN no prediction is logged for this video: python tools/predict_log.py add (before the upload)')
```

### `docs/RULES_CURRENT.md`

**R1.** Insert AFTER this line (the last row of the table "Added 2026-12-24 (top-tier upgrade)"). Old text:

```
| The file that is uploaded | the master itself | **the `_upload.mp4`** from `python tools/phone_view.py <final> --upload` |
```

New text:

```
| The path from idea to script | the engage command, the toolbox, the playbook, four skills | **One page first: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.** `HOOK_MASTER_SKILL.md` and the skill christian-storytelling-master are still read for every video (the owner's two mandatory rules); any other long skill when the card's section 4 sends you there |
| A target for "stayed to watch" | "70 % is the floor", "target 80 %" | **No outside benchmark exists. Our plain guess is 57 to 70 %** (six videos). Never promise a percent |
| A hook score or an idea score | read as a forecast | **A checklist.** Trusted as a forecast only after five scored predictions beat the plain guess (`tools/predict_log.py`) |
| Ranking opener families and structures | by one measured video | **Only with three or more measured videos**; until then rotation is for variety |
| The first cut | "at 2.0 to 2.8 s" for every video | **It keeps the person we opened on** (`tools/qa_firstcut.py`, on the plan and on the draft). Its TIME follows the hook length: write `"hook_len"` (snap, standard, held or double) in `docs/<video>/hook_plan.json` and row M6 of the hook score uses that window. Our evidence for it is one video (Forgive) |
| The TURN | thirteen positions, one per structure (55 to 88 %) | **About 60 to 75 % in every structure** (a planning default; no data exists for any position); the answer is the LAST line |
| The re-hook | early, mid or late slot | **Somewhere at 35 to 60 % (the owner's rule).** Which slot is best is untested |
| Eye contact, a push-in, the key word by 1.2 s, extra brightness | rules | **Optional.** Our own numbers support none of them. The floors stay (55 mean, 120 range) |
| Posting hour, weekday, frequency, first-hour replies | a fixed plan | **No fixed plan.** YouTube says the hour does not matter in the long run; we have no data for the rest. Post when the video is ready |
| The upload box for AI | "Altered or synthetic content" | **YouTube now calls it "AI use".** Tick yes for the score |
```

After the checklist items: `python tools/checklist.py --write-md`. Nicholas and the other finished videos will show B3C as MISSING until
the check is run once for them with `--json`.

## 6. STILL WEAK

- No upload has tested any of this. The only scored prediction (Goliath, 70 to 76 %, real 60 %) was wrong.
- "The first cut keeps the person" is now enforced at three points (plan, draft, final gate), but one video stands behind it and Joseph's
  graph weakens the contrast. Keep it as a craft rule; do not call it a finding.
- The first-cut check believes a plan that names a person who is outside the frame, and needs `--same` for every insert.
- `hook_len` is in no plan file yet, a misspelt value is ignored without a word, and neither `hook_scorecard.py` nor
  `plan_variation.py` has a self-test.
- One leftover the 38 blocks miss: `FIRST_2_SECONDS.md`, table row "Soft lead-in words; no gap word by 2.0 s", still names Joseph and
  Trinity as examples of the fault, while block 14 says both have the gap word inside 2.0 s. Take those two names out.
- The same rules still sit in many files (the session says so itself). Each new correction has to be made in several places.
