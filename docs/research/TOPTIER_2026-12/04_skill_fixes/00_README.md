# The prepared changes to the eight people skills (top-tier task 4, 2026-12-24)

**Where it stands (11:15 PST).** The first 128 changes are INSTALLED in `.claude/skills/` (the coordinator, commit
`d2b5519`; two labels were reworded there as the reviewers asked). ROUND TWO waits here: seven small changes in
`R_round2.fix.txt` and two changed lines of the people card in `C_card.fix.txt`. This session did not write under
`.claude/`: the app's auto mode refused that earlier, and the rule is not to try again.

| Round two | File it changes | What it says |
|---|---|---|
| R01 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | a kneeling robe is `kneelSoft="dressed"` (the lap in the person's own cloth), also on `StoryScene`, `FloorActor`, `TouchScene`, `TouchActor`; when the rig's own `pose="kneel"` (the pool) is still right; proof pages `PeopleUpgradeSheet` frames 600 and 700 |
| R02 | the same file | a procession or a burial walks the plain style `procession` (measured on this figure: a step every 21 frames, 0.51 m a second, the arms still; why the arms are still; a bearer's load; DO NOT GO SLOWER: a mood `solemn` was built, seen, called slow motion by the walk check and taken out the same day), and WHO walks in it: mourners (`castPerson({role: 'mourner'})`, `mourning(look)`: the torn neckline, bare feet, the covered head, dust, never black), with the sources |
| R03 | `animation-physics/SKILL.md` | the procession walk named where the planned walk is named |
| R04 | `pro-look/SKILL.md` | only the outer line (`PRO_LOOK_CRISP`) is still on offer; the advice to the owner is no |
| R05 | `pro-look/SKILL.md` | what was measured on six finished shots; the pale plate under a figure is fixed |
| R06 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | how to read the walk check: one line each time a person is on screen, the recorded camera taken out, and what CARRIED, RUN and a plain slide mean |
| R07 | `motion-lab/SKILL.md` | one sentence made exact: on a 3D set the walk check takes the recorded camera out; in a 2D shot it still takes out the ground's middle movement |
| C01 | `animation-physics/references/PEOPLE_CARD.md` | two lines: a kneel shows knees and feet (`kneelSoft="dressed"` for a robe, `kneelLegs` for a short tunic); a walk-check line that says CARRIED or RUN names a frame to look at |

The changes wait in two forms that say the same thing.

| Form | Where | How to install |
|---|---|---|
| **Whole files, ready to copy** | `skills/` in this folder, in the layout of `.claude/skills/` (23 files in 8 skills; five of them differ from the live files today: the five named above) | copy `skills/*` over `.claude/skills/` |
| Exact replacements | `R_round2.fix.txt`, `C_card.fix.txt` (and the installed `A_blocks`, `P_pointers`, `Z_python`) | `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply` |

Before either, run the check:

```
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check
```

Today it prints `SKILL FIXES: PASS 135 changes in 23 files from 5 fix file(s): 8 to apply, 127 already in place; 0 do not
fit` and `STAGED TREE skills/: IN STEP, 23 files`. Since 09:20 the check also fails on a change block that is not closed
with its END line (such a block swallows the next change, and the shared tool does not see it; one of mine did, the count
was one short, and nothing else said so). IN STEP means: each file in `skills/` is today's live skill file with its changes made, and nothing
else. If a live skill file was edited after the tree was made, the check says OUT OF STEP: then do not copy the tree,
make it again with `--stage`. Once everything is installed the check says the tree is not needed any more.

What the first 128 changes were: a short WHAT TO DO start and an HONEST LIMITS end for each skill, new sections from the
research, a pointer in front of every line that loses to a newer rule (89 pointers; nothing is deleted), the one-page
people card as a new file (`animation-physics/references/PEOPLE_CARD.md`), and `python3` to `python` on five lines. One
line per change: `check_people_fixes.py --list`. Why each line loses: `04_HANDOVER.md` section 4.

The tree is made by `--stage`, never by hand. To change a skill text, change the fix file, then run `--stage` again.
