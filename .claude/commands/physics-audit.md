---
description: Run every motion and physics check on a draft (measured motion curves, poses, joints, frames, shots) and fix what fails
argument-hint: <draft.mp4> [Composition] [scenes.tsx]
---

Load `.claude/skills/motion-lab/SKILL.md`, `.claude/skills/animation-physics/references/06_CHECKLIST.md` and
`.claude/skills/frame-critic/SKILL.md`. Explain results in plain, simple sentences (the owner is a beginner).

0. Shortcut: `python3 tools/qa_all.py <draft.mp4> --scenes <scenes.tsx>` runs the measured checks below in one go (it also runs
   by itself after every render — the AUTO-QA hook). The steps below are the detail.
1. `python3 tools/qa_motion.py <draft.mp4> --plot out/motion_<name>.png` (pass deliberate impact shakes with `--shake` and
   freezes with `--freeze`). Look at the plot, then pull the flagged frames (the frame before, the frame, the frame after)
   and look at them before calling anything a bug — the tool can mistake a real punch-in for a pop.
2. `npx --yes tsx tools/qa_pose.ts <scenes.tsx>` and `npx --yes tsx tools/qa_biomech.ts`
   when the scenes use poses / explicit hand targets (check every explicit `hands` target with `ikLimited`).
3. `python3 tools/qa_frames.py <draft.mp4>` (picture/proportion) and `python3 tools/qa_shots.py <draft.mp4>` (coverage).
4. Full-size stills of every action beat: walk 06_CHECKLIST (hands ON objects, weight, contact, joints, arcs, secondary motion
   — anything hanging from a moving hand must be simulated with `chainAt`, not wobbling on a sine).
5. Print one table: check · result · time · cause · fix. Fix every FAIL, re-render ONLY the changed frame ranges, run the
   checks again, and report the before/after numbers.
