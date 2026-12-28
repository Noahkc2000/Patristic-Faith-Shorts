# Clarity and camera upgrade: state note (for whoever continues this work)

Brief: `docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md` (the owner's; read it in full). Started 2026-12-28 in the
session that also finished the faith video. The owner's words for this run: "Work one stage at a time and tell me what
is new after each stage."

## Stages
- A0 audit: DONE 2026-12-28 (`00_AUDIT.md`; raw tables in `raw/`). 318 misses, sixteen kinds, the plan is the hole.
- A1 research: three helpers write `raw/R1_learning_and_story.md`, `raw/R2_comparisons_and_definitions.md`, `raw/R3_depiction_and_craft.md`; then Claude writes `01_RESEARCH.md` and `02_LAWS.md`. The score tool's build spec is `raw/A3_SPEC.md`.
- A2 skill, A3 score tool, A4 calibration, A5 wiring, A6 proof: not started
- B0 to B3 (camera): not started

## Facts to keep
- `.claude/skills/` is blocked for this session in auto mode (LESSONS.md edit was denied 2026-12-28). The brief says: write
  the skill to `docs/skills_pending/clarity-master/` and say so; do not work around it. Hooks, commands and `CLAUDE.md`
  need the owner's own word naming the file.
- Helpers: Opus, high effort, two or three at most, never write under `.claude/`, never commit.
- Faith video is finished (final file `out/faith/faith_final_upload.mp4`); nothing of it is open except the owner's upload.

## The owner's follow-up (2026-12-28, after the first status), word for word
"yes after you are done with all of this prompt i want you to add or change everything in the video that needs what you
saying. or if you think so then do it. do what needs to be done for max improvement and retention. see and look through the
video and see how it rates on the clarity scale out of 100 and change every single thing that will improve that you know how
from todays prompt and research and skills you are about to learn"
- Claude's reading: (1) "yes" = add the faith lessons to LESSONS.md (done 2026-12-28). (2) AFTER the whole brief is carried
  out: score the faith video with the new clarity score, then change everything in the faith video that the score, the
  research and the new skills show would make it clearer and hold viewers better. (3) "or if you think so then do it" = the
  things Claude named as weak are Claude's to decide, including the opening (the question on screen gives away the hidden
  "not"). The voice is his recording: a change of spoken words needs a new recording from him, so prefer picture, label,
  caption, order and camera fixes, and list any line worth re-recording for him to decide.
- The faith video is NOT uploaded yet (as far as this session knows): it may change. Finished and uploaded videos never change.

## State at the end of 2026-12-28, afternoon (Claude)
- A0 DONE (`00_AUDIT.md`). A1: R1 and R2 are in `raw/`; R3 (depiction and craft) still running. Then write `01_RESEARCH.md`, `02_LAWS.md`.
- A3 FIRST BUILD DONE: `tools/qa_clarity.py` (self-test PASS, 20 planted faults). Its inputs: `docs/<video>/clarity.json` (the meaning
  sheet) and `docs/<video>/clarity_plan.json` (says / shows a row). Strangers: `pack` writes prompts to `out/clarity/<video>/<stage>/`,
  answers go to `docs/<video>/clarity/answers_<stage>_<persona>_<pack>.json`. Weights can be tried with `--weights <json>`.
- A4: the inventory of before / after pairs is `raw/A4_pairs_inventory.md` (8 script pairs, 7 plan pairs, 6 draft pairs; Christmas
  v3 / v4 is the only pair with script, plan and draft on both sides; in Forgive, Faith and Sin the WORDS are the same on both sides).
- Part B: two helpers write `docs/research/CAMERA_2027/raw/B0_measure.md` and `raw/B1_camera_craft.md`.
- Usage at 15:15: 5-hour 6 %, week 8 %, Fable week 9 %.
