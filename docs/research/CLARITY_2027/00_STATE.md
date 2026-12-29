# Clarity and camera upgrade: where it stands (2026-12-28, late; for whoever continues)

DONE and pushed: clarity A0 to A6; camera B0, B1, B2 (planner, 14 sequences, camera score, angle sheet), B3 wiring that needs no
permission. All of A5 and B3 is wired, also the edits the app had blocked (the owner named the files).

THE FAITH VIDEO, clarity round: DONE (2026-12-28). The new final is v19 (`out/faith/faith_final.mp4`; the old final is
`out/faith/faith_v13.mp4`). Voice untouched. Scores with strangers: script 82; finished video 73 (v13, one wall) ->
79 (v15, no wall) -> 77 (v17, one wall at "Even Luther wrote this") -> 79 (v19, no wall). A gap of 3 means nothing: the
honest reading is "high seventies, the walls gone, 85 not reached". Answer sheets: `docs/faith/clarity/` (the last round),
`before/` (v13), `v15/`, `v17/`.
What changed (labels and one new shot): the gloss JUSTIFIED MEANS: MADE RIGHT WITH GOD; A GERMAN MONK for the year;
APOSTLE PAUL on the Romans card; NEW close shot of Luther's face with his own words "...the word ... is not in the Greek...";
PAUL, IN ANOTHER LETTER: EPHESIANS 2:8-9 and THE NEXT LINE OF THAT LETTER: EPHESIANS 2:10; A FAMOUS EARLY PREACHER /
1,100 YEARS BEFORE LUTHER; LUTHER ADDED "ALONE". YET HE ALSO WROTE:; THE LAST DAY / WHEN JESUS JUDGES THE WORLD;
JESUS' WORDS: MATTHEW 25:35. Checks on v19: the same rows fail as on the delivered v13 and no new one (the text check's
six things at 0:30, the change cadence, the colour family, the first cut leaving the page): `out/faith/Y/qa_all_v19.log`.
What only a new recording can mend (the owner decides): "Even Luther, who added the word, wrote this:"; "On judgment
day, Jesus tells us plainly..."; "made right with God" once for "justified"; name the letter for "his very next line";
five words on who Chrysostom is. The lessons are in `.claude/skills/apostolic-shorts/LESSONS.md` (last section).
All wiring that waited is made (the owner named the files, 2026-12-28): `docs/skills_pending/README.md`.

CAMERA PROOF (B3): `out/faith/camera_proof_28_52.mp4` (before | after, 0:28 to 0:52; remake it from v15) and the two as-built
plans `docs/research/CAMERA_2027/proof/faith_28_52_{old,new}.json`: plan score 51 (old) and 56 (new), both WEAK. Honest
reading: one face shot was added; the stretch is still pages and hands, one height, no depth, no designed sequence. Write
`docs/research/CAMERA_2027/04_PROOF.md` with this, and the measured facts
(`python tools/qa_cine.py draft faith --mp4 <file> --probe out/qa/Faith_probe.json --plan <plan> --from 28.367 --to 52.167 --no-save`).
Angle sheet: `docs/research/CAMERA_2027/03_ANGLE_SHEET.md`, code `src/sheets/camera/` + two lines in `src/Root.tsx`;
`qa_golden` printed PASS with them (2026-12-28). Second run of the camera measure check: `02_SCORE_CHECK.md` (usable as a
measuring tool, not as a judge); two of its mends are in `tools/qa_cine.py` (cameras read on every probe frame; a probe with
no camera no longer marks shots flat; the largest FRONT head; no score in --json without a plan).

The end report was given to the owner on 2026-12-28. Nothing of the brief is open.
