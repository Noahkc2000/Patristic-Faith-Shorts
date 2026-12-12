---
description: Jobs: the worker gets dirtier, sweatier and slower across cuts (k 0 → 1)
argument-hint: <which beat / words / options, e.g. "3 hits on 'dig', pickaxe">
---

JOBS CHANNEL command `/shift-progression`. Load `.claude/skills/animation-commands/SKILL.md` (and, for a scene, the routing set in
CLAUDE.md: jobs-channel, master-director, human-biomechanics-physics, wardrobe-and-environments, the occupation's
profile in occupations-database). Use the `shiftProgression + withShift` command from `src/jobs/engine/commands.ts` for this beat:

$ARGUMENTS

Map the words to the command's options (key times from the word timings, load class / tool / side from the occupation
profile), layer it with `combine()` over the idle, draw its prop from `act.prop`, send `act.cues` to the sound plan, then
check stills at full size and `python3 tools/qa_motion.py <draft> --shake <impact times>`. Explain what you did in plain,
simple sentences (the owner is a beginner). Never use it on the Christian or Stickman channels.
