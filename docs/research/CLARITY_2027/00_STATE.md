# Clarity and camera upgrade: where it stands (2026-12-28, late; for whoever continues)

DONE and pushed: clarity A0 to A6; camera B0, B1, B2 (planner, 14 sequences, camera score, angle sheet), B3 wiring that needs no
permission. Waiting for the owner's word, file by file (the app blocks them, also after his "allow all" message; never do them
another way): `docs/skills_pending/clarity_wiring/README.md` (five edits), `docs/skills_pending/camera_wiring/README.md` (three).

THE FAITH VIDEO, clarity round (his follow-up: score it, then change everything that makes it clearer; voice untouched):
- Scores BEFORE (final v13): script 82 FAIL (wall: "Even Luther wrote this"); finished video 73 FAIL with nine strangers
  (wall: "On the last day, Jesus tells us plainly..."); plan 84 provisional. Answers in `docs/faith/clarity/`.
- Changes made in `src/faith/` (labels and one new shot, no voice change):
  shot 3 gloss JUSTIFIED = RIGHT WITH GOD · portrait caption A GERMAN MONK (the year 1528 is gone) · shot 10 card head
  APOSTLE PAUL · ROMANS 3:28 · shot 12 loses its source box and ends at GREEK_AT (37.77 s); NEW shot 12b (FaithShotsB `Shot12b`):
  Luther's face, close, eyes lift on "himself", label LUTHER, IN A LATER LETTER: and the card "…the word … is not in the Greek…"
  · shots 15/16 labels PAUL · EPHESIANS 2:8-9 / A GIFT. NOT EARNED. and NEXT LINE · EPHESIANS 2:10 / MADE FOR GOOD WORKS ·
  shot 23 label 2 is 1,100 YEARS BEFORE LUTHER · shot 25 label THE SAME LUTHER WROTE: (source inside the card) ·
  shot 26 labels THE LAST DAY, then WHEN JESUS JUDGES THE WORLD · shot 27 label JESUS' WORDS: / MATTHEW 25:35.
  `docs/faith/clarity_plan.json` is updated to match (plan 89 provisional).
- Renders: patches `out/faith/X5/p_*.mp4` (new ones: 146-284, 473-568, 851-978, 1078-1188, 1273-1488, 1928-2028, 2128-2461,
  2128-2253), script `out/faith/Y/render_p.sh <tag> <ranges>`, join `python out/faith/X5/join2.py <tag>`. v14 = first pass;
  v15 = after the text fixes (was rendering + checking when this was written: `out/faith/Y/qa_v15.sh`, logs in `out/faith/Y/`).
  The old final is kept: `out/faith/faith_v13.mp4` (= the delivered `faith_final.mp4`), old patch `out/faith/Y/old_p_1078-1188.mp4`.
- Known false alarms in qa_all on v14 (not from this round; the old final's run had no rig probe so they were hidden):
  motion M1 at 44.37 and 71.1 s = labels popping in; M3 windows in shots this round did not touch. LOOK before saying so.
- STILL TO DO: read v15's checks (`out/faith/Y/qa_*_v15.log`), compare FAIL lines with `out/faith/W/qa_all_final.log`;
  make a new draft pack (`python tools/qa_clarity.py pack draft faith --mp4 out/faith/faith_v15.mp4 --tag v15`, check the
  option names) and run NEW strangers (mute and full, three each; the sound is unchanged, so the three listen sheets stand);
  score; if it is good: copy v15 to `faith_final.mp4` / `_phone.mp4`, make the upload file
  (`python tools/phone_view.py out/faith/faith_final.mp4 --upload`), send it; commit `src/faith`, `docs/faith`.
- Lines worth re-recording, for the owner to decide (not done; his voice): "Even Luther, who added the word, wrote this:";
  "On judgment day, Jesus tells us plainly what He'll be looking for."; "…are made right with God by faith" once for "justified".

CAMERA PROOF (B3): `out/faith/camera_proof_28_52.mp4` (before | after, 0:28 to 0:52; remake it from v15) and the two as-built
plans `docs/research/CAMERA_2027/proof/faith_28_52_{old,new}.json`: plan score 51 (old) and 56 (new), both WEAK. Honest
reading: one face shot was added; the stretch is still pages and hands, one height, no depth, no designed sequence. Write
`docs/research/CAMERA_2027/04_PROOF.md` with this, and the measured facts
(`python tools/qa_cine.py draft faith --mp4 <file> --probe out/qa/Faith_probe.json --plan <plan> --from 28.367 --to 52.167 --no-save`).
Angle sheet: `docs/research/CAMERA_2027/03_ANGLE_SHEET.md`, code `src/sheets/camera/` + two lines in `src/Root.tsx`;
`qa_golden` printed PASS with them (2026-12-28). Second run of the camera measure check: `02_SCORE_CHECK.md` (usable as a
measuring tool, not as a judge); two of its mends are in `tools/qa_cine.py` (cameras read on every probe frame; a probe with
no camera no longer marks shots flat; the largest FRONT head; no score in --json without a plan).

THEN: the end report in the order of the brief's section 10.
