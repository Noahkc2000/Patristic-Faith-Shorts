# Task 33: skills, rules and prompts in order

Date: 2026-12-20. Goal: the current rule is easy to find, and an old rule cannot mislead.

## 1. What was made

| What | Where | How to use it |
|---|---|---|
| ONE build checklist, idea to upload (39 steps, 7 stages) | `docs/BUILD_CHECKLIST.md` | read it |
| The same list as a tool that looks at a video's files | `tools/checklist.py` | `python tools/checklist.py <video> --comp <Comp>` prints DONE / MISSING / LOOK and the NEXT step; `--upto plan --strict` before starting to build |
| The router test (22 sample messages) | `tools/qa_router.py` | `python tools/qa_router.py` (`--say` shows each answer) |
| The router now names the newer tools and has a "numbers came in" stage | `.claude/hooks/skill_router.py` | runs by itself on every message |
| The current-rules table, brought up to date | `docs/RULES_CURRENT.md` (new section, 23 rows, plus the list of switches that are OFF) | read before a video |
| A shorter CLAUDE.md, as a PROPOSAL | `docs/proposals/CLAUDE_SHORT_PROPOSAL.md` | the owner reads it; nothing is replaced |
| The prompt library (14 prompts in plain words) | `docs/PROMPT_LIBRARY.md` | copy, change the capitals, send |
| The golden check no longer fails on one rounding pixel | `tools/qa_golden.mjs` | as before |

The checklist page is written FROM the tool (`python tools/checklist.py --write-md`), so the page and the tool cannot
disagree. To change a step, change the list in the tool and run that command.

## 2. The skill map (36 skills)

**Christian channel, in the order they are used**

| Stage | Skill | Its one job | Overlaps with | Who wins where they touch |
|---|---|---|---|---|
| always | channel-vision | the feeling: "step into the video"; the immersion pass | apostolic-shorts | channel-vision says WHAT it should feel like; the others say how |
| always | apostolic-shorts | the working method, the lessons from every video | every skill below | the specialised skill wins on its own subject; LESSONS.md is the memory |
| idea | variation-engine | no two videos alike; YouTube's rules | swipe-stopper (opener family) | variation-engine picks the shape, swipe-stopper the first 3 seconds |
| idea | retention-script | the script's structure | scholar-script, CLARITY_PASS | truth (scholar) beats clarity beats structure |
| idea | scholar-script | accuracy, sources, the claim ledger | object-truth (era) | scholar for what is SAID, object-truth for what is SHOWN |
| idea | swipe-stopper | the first 0 to 7 seconds | HOOK_MASTER_SKILL.md | swipe-stopper's numbers; HOOK_MASTER's audit format |
| plan | shot-design | coverage, angles, camera language | staging-logic, creative-visuals | shot-design for the camera, staging-logic for where people are, creative-visuals for WHICH picture |
| plan | creative-visuals | a non-literal picture per line | pro-vfx | creative-visuals chooses the idea, pro-vfx builds the effect |
| plan | staging-logic | common sense: facing, where people would be | scene-detail | staging for people, scene-detail for the place |
| build | object-truth | what a thing really looks like; casting | tool-handling, scene-detail | object-truth for the object, tool-handling for the hand on it |
| build | scene-detail | clean, accurate places | painted-light, living-world | scene-detail builds, painted-light lights, living-world fills |
| build | painted-light | light and texture of backgrounds | pro-look | painted-light for sets, pro-look for characters and grade |
| build | pro-look | line, shading, grade of figures | face-acting | pro-look draws, face-acting acts |
| build | living-world | how much background life | sound-design | the same density plan feeds both |
| build | animation-physics | how bodies really move (the big reference) | biomechanical-acting, body-language, motion-lab | see section 3 |
| build | biomechanical-acting | timing numbers for faces and joints | animation-physics | animation-physics where they differ (it is newer and measured) |
| build | body-language | arms, shoulders, mannerisms | animation-physics 09 | body-language for standing and listening, 09 for hands |
| build | face-acting | faces at close range | biomechanical-acting (FACS) | face-acting |
| build | tool-handling | hands computed FROM the tool | animation-physics 04 | the hand planner (`TwoHands.ts`) is the code for both |
| build | motion-lab | reference clips, simulated chains, the motion check | animation-physics | motion-lab measures, animation-physics explains |
| build | illustrated-maps | every map | none | |
| build | pro-vfx | effects and the one spectacle | creative-visuals | see above |
| finish | sound-design | the world's sound | viral-polish, channel-growth | sound-design wins on this channel (no thuds; voice alone under the hook) |
| finish | viral-polish | the finishing layer for both channels | sound-design, shot-design (safe zones) | its Christian exceptions are marked inside it |
| finish | frame-critic | the picture review, the rig audit, the owner's eye | every build skill | frame-critic decides if a draft is done |
| upload | channel-growth | series, packaging, upload | variation-engine (YouTube rules) | channel-growth for packaging, variation-engine for policy |

**Other channels (their rules never cross over):** jobs-channel with master-director, human-biomechanics-physics,
wardrobe-and-environments, occupations-database, animation-commands · zack-style-3d with viral-idea-hunter ·
stickman-videos with original-shorts-storyteller (paused).

## 3. Overlap that matters: three skills teach body movement

animation-physics (11 references), biomechanical-acting and body-language all give timing numbers. They mostly agree.
Where they did not, the older number has been marked:

- **Walk timing.** biomechanical-acting said "24 frames per cycle". Measured walking is 32 to 38 frames a cycle; 24 is
  a hurried walk. The line now says so and points to the walk planner.

Nothing was merged. Merging three skills would be a bigger change than this task should make by itself; the map above
says which one wins.

## 4. Contradictions found and what was done

| # | Old line, still written | Newer rule | Done |
|---|---|---|---|
| 1 | swipe-stopper: vary "the first sound (clank, page slam, thunder ...)" | the voice alone under the hook sentence (owner, 12-14) | a marked exception added in the skill; row in RULES_CURRENT |
| 2 | swipe-stopper opener table: a number "stamps ... with a thud" | no thuds on this channel (owner, 12-12) | reworded |
| 3 | apostolic-shorts audio paragraph: "thuds on impacts, 1-2 risers" | same | reworded, with the two dates |
| 4 | biomechanical-acting: 24-frame walk | 16 to 19 frames a step (T13) | marked |
| 5 | shot-design: camera written as `frameOn` | `frameExact` and the camera standard (T23) | pointer added |
| 6 | hook line length: 15 words (CHANNEL_DIRECTION), 11 (HOOK_MASTER), 8 (swipe-stopper) | 8 as the aim, 11 as the limit | row in RULES_CURRENT; the three files left as written (they do not truly clash: each newer one is stricter) |
| 7 | "8 to 12 effects a minute" (CLAUDE.md, v2 section 10) against automatic foley | steps are texture; action sounds are capped by the foley merger | row in RULES_CURRENT |
| 8 | one piano and strings score for every video (12-05) against its own score per video (12-11) | its own score | row in RULES_CURRENT |
| 9 | hand size "about a third of the head width" (CLAUDE.md, v2 section 5) | sized to the forearm (12-18) | row in RULES_CURRENT |
| 10 | viral-polish description still lists thuds and risers | it serves two channels; its Christian exception is in the body | left; noted here |

Not changed: `CLAUDE.md` itself keeps its old lines (it is the owner's file; the shorter version is a proposal).

## 5. The router: what was wrong and what the test covers

The router's Christian rows named none of the tools built on 18 to 20 December. A chat that followed the router alone
would have built a video with no animatic, no hook lab, no stranger test, no one-switch and none of the kits.
Now: every Christian message gets the checklist line; the idea, voice, build and check rows name the new first steps;
and a message with numbers in it ("70 % stayed", "my numbers", "the retention curve") goes to the analytics loop
instead of being treated as a build request.

The test gives 22 messages to the real hook: 9 Christian (idea, voice, fix, render, thumbnail, reference clip, script,
upload text, plan the next video), 2 with numbers, 3 that must stay silent (a settings question, a question about
skills, small talk), 2 Jobs, 3 Hard to Fathom, 1 Stickman, 2 mixed. Result: PASS, 22 of 22.

## 6. The dry run (a new idea through the checklist)

The idea used: Bury ("Let the dead bury their own dead"), the next planned video. The first run of the checklist found
**four steps that had been missed**, although tasks 24, 27, 28 and 31 had all worked on this video:

| Missed | What it was | Done in this task |
|---|---|---|
| A3 | no row in the variation log (the shape was never checked against the last videos) | row added. The check itself FAILS on one thing: this would be the fifth "long" video of the last six |
| A6 | no hook plan file (the hook lab had picked B, but the plan the scorecard reads did not exist) | `docs/bury/hook_plan.json` written from pick B; score 95 |
| B5 | no colour script | five acts written and checked (`docs/bury/colour_script.json`); warm share 49 % |
| B6 | no hero moment and no spectacle planned | both planned and checked (`docs/bury/hero_spectacle.md`, `make_plans.ts`); the first spectacle plan failed (2.4 s, under the 2.5 s floor) and was fixed |

After that, stages A and B show nothing missing. Two honest notes:

- The script gate still says NOT YET for Bury. Three strangers lost the thread in the last 12 seconds. That is the
  owner's open decision from task 27, and the checklist shows it as the step only a person can pass (A8).
- Stage C stops at the recording, which only the owner can make.

## 7. The flaky picture check, settled

`TurnaroundTest` passed and failed on identical code. Measured: the two pictures differ in ONE pixel out of 518,400,
by 4 parts in 255. That is the graphics card rounding one edge differently from run to run. The old check only knew
"the biggest difference", so one pixel at 4 failed a limit of 2. It now counts pixels: up to 12 single pixels that
differ by no more than 12 in 255 are rounding noise. A real change (a line moved by one pixel) changes hundreds of
pixels by 30 or more, so nothing real can hide under this. Three runs in a row: PASS.

## 8. Limits

- The checklist looks for FILES and words in files. It cannot tell a good animatic from a bad one; the LOOK steps and
  the tools' own scores do that.
- Steps D2 to D4 (kits, planners, camera standard) are marked "if needed": a video with no walker needs no walk plan.
  The tool cannot know which a video needs.
- The shorter CLAUDE.md has not been tried in a real chat, and the 130 corrections have not been checked one by one
  against the skills. Both are named in the proposal as the work to do before switching.
- The router matches words. A message it has never seen can still be routed wrongly; add it to the test when that happens.
