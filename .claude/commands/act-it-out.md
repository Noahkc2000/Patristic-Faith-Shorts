---
description: Turn a phone video of someone acting a beat into rig animation (video reference → timing, arcs, hand targets)
argument-hint: <uploaded clip path> <beat name> [which take / which line]
---

The owner uploaded a reference clip of himself (or someone) acting a beat. Load `.claude/skills/motion-lab/SKILL.md` and
`.claude/skills/animation-physics/SKILL.md` first. Explain each step in plain, simple sentences (the owner is a beginner).

1. Check the clip: whole body visible, one person, the take(s) he named. If it can't work (body cut off, two people), say
   exactly what to re-film using `references/FILMING_REFERENCE.md` — don't guess.
2. Run `python3 tools/ref_motion.py <clip> --name <beat> [--start s --end s] [--mirror] --sheet out/ref_<beat>.png` (in a new
   container first: `pip install --break-system-packages mediapipe` and `apt-get install -y libegl1 libgles2`).
3. Look at the sheet at full size: the yellow skeleton must sit on the body in every tile and the rig stick figure must match
   the pose. Report the moves it found (anticipation / move / overshoot frames) in plain words.
4. Wire it into the scene with `refAt()` from `src/engine/RefMotion.ts` (`holy` for holy figures, `exaggerate` 0.1–0.2,
   `speed` to fit the words, `mix` to blend in from the current pose); land the peak frame on the stressed word.
5. Render the changed range, check full-size stills (hands ON what they hold, elbows down, joints in limits — 06_CHECKLIST),
   run `python3 tools/qa_motion.py` on it, and send the owner the before/after clip.
