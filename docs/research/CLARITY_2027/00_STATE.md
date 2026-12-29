# Clarity upgrade: where it stands (written 2026-12-28 evening, for whoever continues)

DONE and pushed: A0 audit, A1 research, A2 skill clarity-master, A3 tool `tools/qa_clarity.py`, A4 calibration
(`03_CALIBRATION.md`, `calib/RETENTION.md`), A5 wiring that needs no permission, A6 proof (`04_PROOF.md`).
Waiting for the owner's word, file by file (the app blocks them): `docs/skills_pending/clarity_wiring/README.md` (five edits) and
`docs/skills_pending/camera_wiring/README.md` (three edits). An edit to `CLAUDE.md` was tried again on 2026-12-28 after his
"allow all things" message and was blocked again: do not do it another way.

THE OWNER'S FOLLOW-UP (after the brief): score the faith video on the clarity scale, then change everything that improves
clarity and retention. The voice is his recording: prefer picture, label, caption, order and camera fixes; list any line worth
re-recording for him.

Faith scoring, state:
- script strangers: three were started (answers land in `docs/faith/clarity/answers_script_*_listen.json` or the path the
  prompt names; prompts in `out/clarity/faith/script/`). Then: `python tools/qa_clarity.py script faith --log`.
- draft strangers: nine prompts in `out/clarity/faith/draft/` (mute, full, listen x three people), ONE fresh agent a prompt,
  three at a time. Then `python tools/qa_clarity.py draft faith --mp4 out/faith/faith_final.mp4 --probe out/qa/Faith_probe.json --log`
  (check `--help` for the exact options).
- plan strangers (six prompts in `out/clarity/faith/plan/`) were NOT run: the plan sheet was written by the maker from memory.
- counted so far: script 90 provisional, plan 84 provisional.
- known weak points of the final video (candidates for the fix round): "justified" never explained (B02); the year printed
  PAINTED 1528 while the caption says IN 1522 (B05); Luther seen from behind while the line is about his troubled conscience
  (B06); six flat shots in a row with no face, 0:28 to 0:52; no tag for Paul (B08); two years and five texts at once (B10);
  jumps with no device (B12, B14); Chrysostom and "salvation" untagged (B19); text too small on cards at 30.5, 44.1, 47.6 s;
  the opening question gives away the hidden "not"; the last shot is 1.1 s.
- camera: `docs/faith/camera_plan.json` is the planner's raw draft (78, WEAK, every reason borrowed). The measured picture:
  stands 29 %, creeps 60 %, four real moves, two close faces in 92 s.
- faith render method and shot times: see the session summary / `out/faith/X5/render.sh`, `join2.py` (next tag v14).

The proof clip of the camera stage (B3) is the same work: rebuild faith 0:28 to 0:52 with the new plan (a face between the
pages, the proof shot locked, one sequence), put it beside the old stretch with `tools/side_by_side.py`, measure both.
