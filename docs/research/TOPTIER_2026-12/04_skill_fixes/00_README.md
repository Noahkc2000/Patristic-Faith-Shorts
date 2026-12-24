# The prepared changes to the eight people skills (top-tier task 4, 2026-12-24)

**Where it stands (15:00 PST).** The first 128 changes are INSTALLED in `.claude/skills/` (the coordinator, commit
`d2b5519`; two labels were reworded there as the reviewers asked). Do not stage or apply those again.
TWENTY-THREE NEW CHANGES wait here, in three fix files: ROUND TWO (`R_round2.fix.txt`, ten changes), AFTER THE REVIEW
(`V_review.fix.txt`, twelve changes) and five changed lines of the people card (`C_card.fix.txt`, one change).
This session did not write under `.claude/`: the app's auto mode refused that earlier, and the rule is not to try again.
**Installing them is done only on the owner's own request.**

| Round two | File it changes | What it says |
|---|---|---|
| R01 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | a kneeling robe is `kneelSoft="dressed"` (the lap in the person's own cloth), also on `StoryScene`, `FloorActor`, `TouchScene`, `TouchActor`; when the rig's own `pose="kneel"` (the pool) is still right; proof pages `PeopleUpgradeSheet` frames 600 and 700 |
| R02 | the same file | a procession or a burial walks the plain style `procession` (measured on this figure: a step every 21 frames, 0.51 m a second, the arms still; why the arms are still; a bearer's load; DO NOT GO SLOWER: a mood `solemn` was built, seen, called slow motion by the walk check and taken out the same day), and WHO walks in it: mourners (`castPerson({role: 'mourner'})`, `mourning(look)`: the torn neckline, bare feet, the covered head, dust, never black), with the sources; a mourner's hands come from the hand planner |
| R03 | `animation-physics/SKILL.md` | the procession walk named where the planned walk is named |
| R04 | `pro-look/SKILL.md` | only the outer line (`PRO_LOOK_CRISP`) is still on offer; the advice to the owner is no |
| R05 | `pro-look/SKILL.md` | what was measured on six finished shots; the pale plate under a figure is fixed |
| R06 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | how to read the walk check: one line each time a person is on screen, the recorded camera taken out, and what CARRIED, RUN and a plain slide mean |
| R07 | `motion-lab/SKILL.md` | one sentence made exact: on a 3D set the walk check takes the recorded camera out; in a 2D shot it still takes out the ground's middle movement |
| R08 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | a walk toward the camera or away from it: plant the feet in depth, `locoRig(f, {place: routePlace3(cam, at)})` (`src/engine/motion/WalkPlace3.ts`); what changes in the picture; the measured slide (0.1 to 0.2 px a frame against 5.1 on carried feet); the limits; proof comp `DepthWalkTest` |
| R09 | the same file | the CARRIED line of the walk check has a cure now (R08), and the check measures in depth |
| R10 | the same file | several people carry one thing: `carryParty` (`src/engine/motion/CarryParty.ts`) and the six things the proof page taught (size the thing to this figure; draw it through the drawn shoulders; all on the leading shoulder; the order of drawing; a high camera at 45 degrees; the carrying hand from the hand planner, a piece of the pole passed as `hold`); proof comp `BierProcessionTest` |

| After the review | File it changes | What it says |
|---|---|---|
| V01 | `real-hands/SKILL.md` | a figure seen from behind: `mirror` only the hand that REACHES, HOLDS or is LAID on something; a hand that HANGS keeps the front-view drawing (its thumb is toward the body); in between, look at the thumb. The line used to say "mirror both hands", which turns a hanging thumb away from the body (the owner on Nicholas v5: "his thumb should be facing his body") |
| V02 | `animation-physics/SKILL.md` | BOARD-TILT: the legs must be in the picture; a tipped body falling past is a note, not a count |
| V03 | the same file | EMPTY-GRIP: two closed hands low at both sides that mirror each other are a note, not a count |
| V04 | the same file | BACK-VIEW: which hand it names now |
| V05 | `animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md` | a man seen from behind: his hands (the same rule as V01) |
| V06 | the same file | the checks, in one sentence |
| V07 | `animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` | the pointer says which hand |
| V08 | `tool-handling/SKILL.md` | a closed hand that is MEANT takes the shape `fist` (the check never counts a fist) |
| V09 | `real-hands/SKILL.md` | the elbow crease of the formed limb is ONE short soft line (two lines that met read as a stray tick) |
| V10 | the same file | the formed shoe is drawn shorter from behind; a video pinned to the classic hands keeps its older legs, so it is never used as the shoe's proof |
| V11 | `body-language/SKILL.md` | a body that STANDS turned: `yaw` always with `yawStyle="clean"`; what it repairs; up to about 30 degrees, long loose hair about 20; look for one-pixel lines; proof comp `TurnedStandTest` |
| V12 | the same file | the honest limit names the option |
| C01 | `animation-physics/references/PEOPLE_CARD.md` | five lines: the BACK-VIEW row says which hand; a walk-check line that says CARRIED or RUN names a frame to look at and has a cure; a hanging hand's thumb is toward the body from the front AND from behind; a kneel shows knees and feet (`kneelSoft="dressed"` for a robe, `kneelLegs` for a short tunic); turned bodies always with `yawStyle="clean"` |

The changes wait in two forms that say the same thing.

| Form | Where | How to install (only on the owner's own request) |
|---|---|---|
| **Whole files, ready to copy** | `skills/` in this folder, in the layout of `.claude/skills/` (23 files in 8 skills; nine of them differ from the live files today: every file named above) | copy `skills/*` over `.claude/skills/` |
| Exact replacements | `R_round2.fix.txt`, `V_review.fix.txt`, `C_card.fix.txt` (and the installed `A_blocks`, `P_pointers`, `Z_python`) | `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply` |

Before either, run the check:

```
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check
```

Today it prints `SKILL FIXES: PASS 150 changes in 23 files from 6 fix file(s): 23 to apply, 127 already in place; 0 do not
fit` and `STAGED TREE skills/: IN STEP, 23 files`. Since 09:20 the check also fails on a change block that is not closed
with its END line (such a block swallows the next change, and the shared tool does not see it; one of mine did, the count
was one short, and nothing else said so). IN STEP means: each file in `skills/` is today's live skill file with its
changes made, and nothing else. If a live skill file was edited after the tree was made, the check says OUT OF STEP: then
do not copy the tree, make it again with `--stage`. Once everything is installed the check says the tree is not needed
any more.

What the first 128 changes were: a short WHAT TO DO start and an HONEST LIMITS end for each skill, new sections from the
research, a pointer in front of every line that loses to a newer rule (89 pointers; nothing is deleted), the one-page
people card as a new file (`animation-physics/references/PEOPLE_CARD.md`), and `python3` to `python` on five lines. One
line per change: `check_people_fixes.py --list`. Why each line loses: `04_HANDOVER.md` section 4.

The tree is made by `--stage`, never by hand. To change a skill text, change the fix file, then run `--stage` again.
