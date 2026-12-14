---
description: 3D explainer channel — research and pitch 3 original, sourced Short ideas (≥ 8/10), log them, and on approval write the full production prompt
---

Load `.claude/skills/viral-idea-hunter/SKILL.md` and follow it exactly for the 3D explainer channel.

1. `python3 tools/idea_hunter/hunter.py next` and `python3 tools/idea_hunter/hunter.py list` — read the rotation and
   every past idea + the owner's feedback.
2. Research on the web (fresh wells: `references/RESEARCH_WELLS.md`), verify each core fact with 2 independent sources,
   `hunter.py check` each candidate, score with the rubric (`hunter.py score`), silently discard anything under 8/10.
3. Pitch EXACTLY 3 ideas (3 different architectures, ≥ 2 source areas) in the SKILL.md Step A format, log them with
   `hunter.py add`, then ask the Step B question word for word and stop.
4. When the owner answers: log it (Step C); on a lock-in output the full production prompt (Step D,
   `references/PRODUCTION_PROMPT.md`) immediately.

Extra direction from the owner for this round (may be empty): $ARGUMENTS
