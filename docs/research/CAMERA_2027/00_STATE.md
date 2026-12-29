# Camera upgrade: where it stands (written 2026-12-28, for whoever continues)

Done and pushed: B0 audit (`00_AUDIT.md`), B1 research (`01_RESEARCH.md`), and of B2: the sequence data
(`docs/ideas/camera_sequences.json`, page `docs/ideas/CAMERA_SEQUENCES.md`, code `src/engine/camera/Sequences.ts`), the planner
(`python tools/camera_pick.py plan <video>`, library `tools/cine_lib.py`), the camera score (`tools/qa_cine.py`, plan and draft),
skill pages `SEQUENCES.md` and `DYNAMIC_WITH_REVERENCE.md` in shot-design, the new last section and description of shot-design,
checklist steps B3W (now for every new video), B3S, E2C, E2S, the rules section in `docs/RULES_CURRENT.md`, the pipeline page.

Waiting for the owner's word (the app blocked the write): `docs/skills_pending/shot-design/CAMERA_FOR_UNDERSTANDING.md` belongs in
`.claude/skills/shot-design/references/`. Also not done, each needs his word for that file: the router hook
(`.claude/hooks/skill_router.py`: add `camera_pick.py plan` and `qa_cine.py` to the Christian `idea` and `build` texts, and the words
dynamic, energy, sequence) and ONE bullet in `CLAUDE.md` section E:
"- **The camera is planned.** Every new video: `python tools/camera_pick.py plan <video>` drafts the whole camera plan (what the viewer
must SEE on each key word, the energy map, one named sequence or more); no reason for a move means HOLD; the fast camera goes on the
witness, never on a holy figure. `python tools/qa_cine.py plan <video>` scores it (80 or more, no gate) and `draft` measures the picture.
Skill shot-design."

Running when this was written: a helper re-testing the mended draft measure (it rewrites `02_SCORE_CHECK.md`); a helper building the
angle sheet (`src/sheets/camera/`, two lines in `src/Root.tsx`, `03_ANGLE_SHEET.md`). After the angle sheet: `GL=angle node
tools/qa_golden.mjs` must print PASS (Root.tsx was touched), then commit those files.

Still to do: B3's proof clip (the finished 10 to 15 s stretch that scores lowest, planned again with the new pieces, built beside
the old one with `tools/side_by_side.py`, both scored; candidate: faith 0:28 to 0:52, six flat shots in a row and no face); the
end report in the order of the brief's section 10; then the owner's follow-up: score the faith video with strangers and improve it.

What the check of the camera score found (first run): the draft measure put our flattest old videos on top and did not separate
the owner's liked and disliked shots. It was mended: no verdict without a plan, moves read from the 3D camera, people from the rig
heads, three cut readers. The plan score is the score; the draft mode is a measurement.

## Closed, 2026-12-28 (late)

B3 is done: the proof clip and its page (`04_PROOF.md`: plan score 51 to 56, both weak; the measure sees no difference),
the angle sheet (`03_ANGLE_SHEET.md`), and all the wiring, also the three edits the app had blocked (the owner named the
files): the camera bullet in `CLAUDE.md` section E, `shot-design/references/CAMERA_FOR_UNDERSTANDING.md`, the skill router.
Open, for the owner to pick, nothing built: the angle sheet's proposal to warn at 15 degrees and refuse at 30 for a full
or medium shot from above, and a mend of the engine's `overShoulder()` (it hides the speaker). The first full use of the
planner is the next new video.
