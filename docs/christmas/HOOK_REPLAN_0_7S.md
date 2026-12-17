# Christmas — the first 7 seconds re-planned with the 0–7 s playbook (proof, 2026-12-16)

The uploaded video (`out/christmas_v4_final.mp4`, "Was Christmas Stolen From Pagans?") stays as it is. **Never delete and
re-upload a Short to test a new opening.** Use this re-plan only for a NEW Christmas video (next season, or a follow-up), or as
the model for the next video's opening. Rules: swipe-stopper `references/PLAYBOOK_0_7S.md`.

## Side by side
| Second | OLD (uploaded v4) | NEW (re-plan) |
|---|---|---|
| Frame 0 | a young man (a stranger) points at the Christmas tree; his sister doubts; "STOLEN FROM PAGANS?" | **the Christ Child in the manger**, lamp-lit, and the rayed shadow of the Sol statue already creeping across the stable wall toward Him (the world of the chosen thumbnail d); "STOLEN FROM PAGANS?" |
| 0–1 s | "Many think Christmas…" — the tree lights switch on, the cat swats a bauble | "**Christmas** was stolen from pagans… right?" — the shadow's rays slide onto the manger's edge at 0.8 s, the lamp flame dips |
| 1–2 s | "…was **stolen** (1.42 s) from pagans." | key word "**stolen**" at ~0.9 s; the push-in lands on the Child's opening hand |
| First cut | 3.4 s → **Rome**: three strangers at a Saturnalia dinner | ~2.1 s → **same manger**, closer: a December calendar page nailed to the stable post, 25 circled ("Check the calendar.") |
| 3–5 s | "Saturnalia." (dinner) · "The sun god." (Sol statue) — the ACCUSATION, listed | "**Saturnalia? Over by December twenty-third.**" — on the same calendar, Saturnalia's days 17–23 shade and are struck through, one per beat; 25 stays empty = **the first PROOF at ~3.6 s** |
| 5–7 s | "December twenty-fifth." (calendar) | "**The sun god's feast? First written down in three fifty-four.**" — the Sol shadow shrinks back; a 354 calendar page lands: CHRONOGRAPH 354, the Nativity line on the same page (the second proof) |
| First proof | 9.1 s ("Saturnalia ended on December twenty-third") | ~3.6 s |
| After 7 s | unchanged | joins the uploaded video at "In a Roman calendar that also lists Christ's birth that day." (everything after stays) |

## Scores (`tools/hook_scorecard.py`)
| Row | OLD | NEW | What changed |
|---|---|---|---|
| S1 frame-0 subject = line-1 subject (15) | 0 — the eye lands on a stranger's face | 15 — the manger IS Christmas | the subject |
| S2 familiar figure (10) | 10 (the tree) | 10 (the Christ Child) | — |
| S3 first cut keeps the subject (10) | 0 — cuts to Rome | 10 — same manger, closer | the cut |
| S4 concrete hook (5) | 5 | 5 | — |
| S5 first proof ≤ 7 s (10) | 0 — 9.1 s | 10 — ~3.6 s | the script order |
| S6 no answer before 8 s (5) | 5 | 5 | — |
| M1–M9 picture floors (45) | 42.5 (first cut 3.4 s = half) | 45 (planned; measure on the draft) | cut at ~2.1 s |
| **Total** | **62 / 100** (measured on the upload) | **100 / 100** (script stage; re-score the draft) | |

## Predicted effect — and why (honest)
- **Prediction for the uploaded v4: stayed ≤ ~60 %** (its score sits with Forgive v7/v10, 65/75 → 50/59 %). Log the real
  number when it comes; if it is ≥ 68 %, the meaning rules are weaker than we think (TESTING_PLAN §4).
- **Predicted for the re-plan: +6 to +10 points over v4.** Basis: Forgive v7 → v10 changed only the frame-0 subject
  (stranger → Jesus) and gained +9; Forgive v10's cut away from its subject cost −16 points of the curve at 4–6 s; Joseph's
  proof at 2.9 s held 95 % of stayers at 12 s. This re-plan fixes all three at once, so it can't say WHICH one moved the
  number — that is why the testing plan changes one thing per video.
- **Not proven:** n = 3 videos; no controlled test. The re-plan also keeps what Christmas did well (a familiar topic named at
  0.6 s, words on screen from frame 0, a clear event in the first second).

## What the new opening needs (when it is built)
- Voice: re-voice ONLY lines 1–4 with Marcus (Eleven v4), splice at the measured silence before "In a Roman calendar" with
  `tools/voice_edit_clean.py` (viral-polish VOICE_EDITING.md); never time-stretch.
- Picture: the thumbnail-d set (manger + Sol shadow) as frame 0; the calendar post insert; the strike-through on 17–23; the
  Chronograph 354 page (English readable, original small underneath — Christmas v3 rule).
- Sound: Marcus's first word + a straw rustle on frame 0; a soft pop on each struck day; no hits (Christian channel).
- Plan file: `docs/christmas/hook_plan_v5.json`; script: `docs/christmas/hook_v5_script.txt`.
