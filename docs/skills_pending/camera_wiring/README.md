# Camera wiring that waits for the owner's word (2026-12-28)

The app's safety check blocked these writes. Nothing here is in force until the edit is made. Everything else of stage B3 is live.

1. `.claude/skills/shot-design/references/CAMERA_FOR_UNDERSTANDING.md`: the page is ready at
   `docs/skills_pending/shot-design/CAMERA_FOR_UNDERSTANDING.md`. Move it in, and delete its first note.
2. `CLAUDE.md`, section E, ONE bullet (after the clarity bullet of `docs/skills_pending/clarity_wiring/README.md`):

- **The camera is planned.** `python tools/camera_pick.py plan <video>` drafts the whole camera plan: what the viewer must
  SEE on each key word, the energy map, one named sequence or more. No reason for a move means HOLD. The fast camera goes
  on the witness, never on a holy figure. `python tools/qa_cine.py plan <video>` scores the plan (80 or more, no gate);
  `draft` measures the picture. Skill shot-design.

3. `.claude/hooks/skill_router.py`, then `python tools/qa_router.py`: in the Christian channel's `idea` and `build` texts add
   `camera: python tools/camera_pick.py plan <video> (the whole plan, a sequence, the energy map), python tools/qa_cine.py plan <video>`;
   add the words dynamic, energy, sequence, "camera plan", "camera score" to the group that adds skill shot-design.
