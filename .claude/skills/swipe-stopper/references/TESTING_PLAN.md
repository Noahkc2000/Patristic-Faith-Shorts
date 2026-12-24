# TESTING PLAN — how a hook idea becomes a rule (Christian channel, 2026-12-16)

Our five meaning rules (PLAYBOOK_0_7S.md §0) come from 3 videos. That is a hypothesis. This is how we prove or drop it.

## 1. One change per video
- Each new video changes ONE thing in its first 7 s against the last video that worked (Joseph is the baseline today).
  Example: "same cold-open recipe, but the proof is a verse card instead of a ledger".
- Write the change and the PREDICTION before upload, in the log row: `test: <the one change> · predict: stayed <x> %`.
- Everything else follows the playbook. The opener FAMILY still rotates (variation-engine); the meaning rules don't.

## 2. What to log (docs/opener_log.md — one row per video, newest at the bottom; pick_opener.py reads it)
Keep the 6 existing columns (Date | Video | Family | Frame-0 framing | First sound | Stayed %). Put the new facts INSIDE the
Frame-0 cell, in this order, so the table never breaks:

`<frame-0 picture> · hook <score>/100 (S1 ✔ S2 ✔ S3 ✔ S4 ✔ S5 2.9 s) · key word 1.8 s · first cut 2.2 s · test: <change> · predict: <x> %`

and in the Stayed % cell, when the numbers come: `<stayed> (APV <x> %, curve 4–6 s <Δ>, verdict <HOOK/COHERENCE/BLEED/CLIFF/END>)`.

## 3. When a result counts
- Wait for **≥ 1,000 "Shown in feed"** and read at the same checkpoint (48 h after upload).
[2026-12-24: the prediction ledger now carries this: python tools/predict_log.py (baseline, margin, plan, effects). Our videos differ from each other by about 4 points anyway, so one change tested once cannot be told from noise; twelve uploads in the order "predict_log.py plan" prints can show a difference of about 6 points.]
- A single video moves the belief, never the rule. A rule changes only when **3 videos point the same way**.
- Differences under **±4 points** of stayed % are noise until repeated.
- Never delete and re-upload a Short to retest it (YouTube can treat it as spam).

## 4. Steps when the owner sends numbers
1. Run `python tools/diagnose_retention.py --stayed <%> --dur <s> --curve "t:%,…"` (or `--csv` from
   `tools/retention_from_recording.py` if he sends a screen recording). Note the verdict.
2. Only a **HOOK** verdict is about frames 0–60: compare the hook score and the stayed %.
   An **EARLY BUMP / COHERENCE** verdict is about 2–15 s: check S3 (first cut) and S5 (first proof).
   A **CLIFF / BLEED / END** verdict is about the body: retention-script, not the hook.
3. Add the row (§2). Every 3 rows, re-check: does the hook score still rank the videos like their stayed %?
   (`python tools/hook_scorecard.py` on each). If two in a row disagree by > 10 points, look for the meaning rule that
   separates them and write it into PLAYBOOK §0 as a hypothesis.
4. After **6 logged videos**, re-weight the scorecard rows by how well each separated the high and low stayed % videos.

## 5. The tests queued next (in this order — each keeps everything else from the Joseph recipe)
| # | Change | Why it's the next most useful | Predict |
|---|---|---|---|
| T1 | Christmas re-plan opening (docs/christmas/HOOK_REPLAN_0_7S.md) — ONLY if a new Christmas video is made; never re-upload | S1 + S3 + S5 all flipped at once on a known topic | +6–10 vs the v4 upload |
| T2 | the next video: proof as a VERSE CARD (words lit) at 3–5 s instead of a ledger | tests whether "Scripture on screen" is the proof format this audience trusts most [A2] | 57 to 70 % (the plain guess; log your own band: `python tools/predict_log.py add`) |
| T3 | `hidden-detail` family with NO headline, word captions only (Joseph style) | isolates the headline question | same as with headline (±4) |
| T4 | `three-way` comparison opener on a personal topic (prayer, forgiveness) | one strong video in the teardown (one hit of 45: the topic mattered more than the template) [A8] | 57 to 70 % (the plain guess) [changed 2026-12-24, second pass: the two cells said "≥ 68 %" and "≥ 70 %"; audit W19, W21] |
| T5 | the owner screen-records 6 top faith Shorts (RETENTION_MAX §5) → run hook_scorecard on them | fills the teardown gap (frame 0 of other channels) | — |

## 6. Predictions on record
A hook score does not predict "stayed to watch". The plain guess for any video is 57 to 70 %. New predictions go in
`python tools/predict_log.py`. [changed 2026-12-24: was "score → expected stayed %"; audit W21]

| Video | Hook score | Predicted | Actual |
|---|---|---|---|
| Joseph (baseline) | 100 | — | 70.3 |
| Forgive v10 | 75 | — | 59.1 |
| Forgive v7 | 65 | — | 50 |
| Christmas v4 (uploaded 2026-12-16) | 62 | ≤ 60 | — |
| Unforgivable, Hell | (fill their hook_plan.json when numbers arrive) | | |
| Goliath v3 (label over a standing giant) | 100 on the rows; 80 under the gap gate G1 | — | about 60 (average viewed about 105; verdict HOOK) |
| Goliath hook 2 (re-cut 2026-12-21: same voice; question on screen + the stone stopped in the air; cold-open / frozen-peak) | 100 (G1 PASS; hook lab total 96) | 65 to 73 | — |

**The Goliath re-cut is a clean test (2026-12-21).** Same voice, same script, same video from 6.65 s on; only 0 to 6.65 s
changed (a question on screen, an unfinished event on frame 0, a first cut that keeps him whole). It is uploaded as a NEW
video (never delete the first). If it lands 8 points or more above the first, the gap + event rules are supported once; a
rule needs three videos. If it does not, the topic or the feed's audience is the limit and the opening is not.
