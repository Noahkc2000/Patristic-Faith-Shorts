# THE 0–7 s HOOK SCORECARD — out of 100, every script and every draft (Christian channel, 2026-12-16)

Tool: `tools/hook_scorecard.py`. Rules: `PLAYBOOK_0_7S.md`. Evidence: `docs/research/RETENTION_MAX_RESEARCH.md` §2.

## When to run it
1. **Script stage (before recording)** — fill `docs/<video>/hook_plan.json` honestly, then
   `python tools/hook_scorecard.py --script voiceover/scripts/<video>.txt --plan docs/<video>/hook_plan.json`
   (word times are estimated at 157 wpm, Marcus's measured pace; picture rows are scored from what the plan promises).
2. **Every draft** — `python tools/hook_scorecard.py --video out/<video>.mp4 --words src/data/<video>_words.json --plan docs/<video>/hook_plan.json`
   (real word times; picture rows measured from the video). `qa_all.py` runs it automatically through `qa_first2s.py --plan`
   and blends it into `qa_retention.py --plan` when `docs/<video>/hook_plan.json` exists.

## The bar
| Score | Verdict |
|---|---|
| **≥ 85** | animate / ship |
| **70–84** | rewrite the weakest rows first (usually S1/S3/S5), then re-score |
| **< 70** | rewrite the hook before anything is animated (the tool exits 1) |

**A score is not a forecast (2026-12-24, audit W21).** It is a checklist of practices. Scored once against a real number, it
missed (Goliath: predicted 70 to 76 %, real 60 %). The plain guess for any video is 57 to 70 % stayed, whatever its score.
Log every prediction: `python tools/predict_log.py`.

## The gate (2026-12-21): G1, THE GAP
Before the rows are added up the tool asks one thing: **by 2.0 s, has a question been opened?** It passes when the plan has a
`question` of 7 words or fewer that is on screen from frame 0, or when a gap word (never, missed, only, wrong, hidden, why,
how ...; the plan may name its own as `gap_word`) is heard by 2.0 s (2.3 s when only an estimated script is given). When it
fails, **the score is capped at 80**, whatever the rows say, and the tool prints `G1 FAIL`.
Why: Goliath v3 scored 100 and held about 60 %. Every row was true: a bright, close, familiar giant, named at once, a proof
by 3 s. But frame 0 was a LABEL ("GOLIATH: 125 LB OF BRONZE") over a man standing still, and the first word that opened a
gap ("missed") came at 6 s. A label is not a hook. With the gate the same plan scores 80 and would have been rewritten.
The plan also names its `device` (the first-2-second device; `FIRST_2_DEVICES.md`), printed with the score.

## The rows (weights)
| Row | Pts | Check | How it is judged |
|---|---|---|---|
| S1 | 15 | frame-0 subject = line-1 subject | plan: `subject_match` (honest: would a stranger looking at frame 0 say "that's who line 1 is about"?) |
| S2 | 10 | familiar figure shown on frame 0 (5) + named by 1.5 s (5) | plan `familiar_shown`; the word `familiar_named` found in the words by 1.5 s |
| S3 | 10 | first cut keeps / escalates the subject | plan `cut1_keeps_subject` |
| S4 | 5 | concrete, checkable hook | plan `hook_kind` = concrete / abstract |
| S5 | 10 | first instalment of PROOF by ≤ 7 s (half points ≤ 9 s) | the phrase `first_instalment` found in the words |
| S6 | 5 | no answer before 8 s | the phrase `answer` found at ≥ 8 s |
| M1 | 5 | first word ≤ 0.3 s | words |
| M2 | 3 | sound on frame 0 (first 100 ms ≥ −40 dBFS) | video |
| M3 | 7 | a visible event by 1.3 s (picture change ≥ 5, text masked) | video |
| M4 | 5 | picture alive in second 1 (mean change ≥ 1.0) | video |
| M5 | 5 | words on screen by 0.5 s (headline or captions) | video |
| M6 | 5 | first cut inside the window of the chosen hook length: standard 1.8–3.2 s (half ≤ 4 s), snap 1.0–2.0 s, held 3.2–5.4 s (plan field `hook_len`; no field = standard); a cut = the layout changes, not just the light [changed 2026-12-24, second pass: a snap or a held hook used to lose points for following its own plan; audit W11] | video |
| M7 | 5 | ≥ 2 new shots/beats in 2–7 s | video |
| M8 | 5 | frame-0 light floor (luma ≥ 55, range ≥ 120) | video |
| M9 | 5 | key word heard by 2.0 s (half ≤ 3 s) | words |

[2026-12-24, audit W11: row M6 is what the tool measures, not the rule for every video. The time of the first cut comes from
the chosen hook length; a held hook may lose these points on purpose. What matters is row S3: the cut keeps the subject.]

**Calibration (2026-12-16, real numbers):** Joseph 100 (70.3 % stayed) · Forgive v10 75 (59.1 %) · Forgive v7 65 (50 %) ·
Christmas v4 62 (uploaded, no numbers yet). The order fits on these three, but the rows were written from these same videos, so
that proves nothing about the next one. [changed 2026-12-24: was "the meaning rows are why the order matches reality"; audit W21]
The picture rows were nearly identical on all three. **Re-weight only when ≥ 6 logged videos disagree** (`TESTING_PLAN.md`).
**Added 2026-12-21:** Goliath v3 100 on these rows, about 60 % stayed (verdict HOOK): the rows alone ranked it level with
Joseph. The gap gate G1 (above) puts it at 80. Joseph, Christmas, Santa, Cana and Daniel pass the gate; the old Goliath plan
and the planned Bury opening do not.

## Honesty rules for the plan file
- Fill it BEFORE building the opening, from the picture and the words, not from what would score well.
- If you're unsure whether frame 0 = the subject, ask: what does the eye land on first, at 180 px wide? That is the subject.
- A "proof" is something the viewer can check on screen (a ledger, a verse with its words, a date on a calendar). A set-up,
  a role-play, a background fact, or "Many think…" is not.
- The score never overrides reverence, honesty or clarity: a hook that scores 100 but over-promises is rewritten anyway.
