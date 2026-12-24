# The prepared changes to the eight people skills (top-tier task 4, 2026-12-24)

The app's auto mode refused this session's edits under `.claude/skills/`. So nothing there was changed. The changes wait
here in two forms that say the same thing.

| Form | Where | How to install |
|---|---|---|
| **Whole files, ready to copy** | `skills/` in this folder, in the layout of `.claude/skills/` (23 files in 8 skills) | copy `skills/*` over `.claude/skills/` |
| Exact replacements | `A_blocks.fix.txt`, `C_card.fix.txt`, `P_pointers.fix.txt`, `Z_python.fix.txt` (128 changes) | `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply` |

Before either, run the check:

```
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check
```

It must print `SKILL FIXES: PASS 128 changes in 23 files` and `STAGED TREE skills/: IN STEP, 23 files`. IN STEP means: each
file in `skills/` is today's live skill file with its changes made, and nothing else. If a live skill file was edited
after the tree was made, the check says OUT OF STEP (exit code 1): then do not copy the tree, make it again with `--stage`.

What the changes are: a short WHAT TO DO start and an HONEST LIMITS end for each skill, new sections from the research,
a pointer in front of every line that loses to a newer rule (89 pointers; nothing is deleted), the one-page people card as
a new file (`animation-physics/references/PEOPLE_CARD.md`), and `python3` to `python` on five lines. One line per change:
`check_people_fixes.py --list`. Why each line loses: `04_HANDOVER.md` section 4.

The tree is made by `--stage`, never by hand. To change a skill text, change the fix file, then run `--stage` again.
