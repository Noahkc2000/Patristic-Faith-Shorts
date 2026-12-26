**VERDICT: INSTALL WITH THESE CHANGES** (the changes to tools, table, clips, report and rules page are made; still to do by hand: the old skill lines in section 7 and the three decisions in section 8).

# Stage 5 (the camera): the independent review, 2026-12-25

The idea is sound and opt-in: a table that says WHEN, one call for each move, two checks. As delivered it was not safe: the guard
on holy figures leaked, the checks could be fooled or crashed, some rows asked for moves faster than our own limit, and the marks
were too kind. That is repaired. What it is worth: planning help. No video has been made with it and no row has a viewer number.

## 2. What changed, proven
- `git status`: under `src/engine` only two NEW files (`camera/Recipes.ts`, `camera/qa_recipes.ts`). New: `src/sheets/stage5/`,
  `tools/camera_pick.py`, `tools/qa_camera_draft.ts`, `docs/ideas/camera_when.json`, `docs/ideas/picture_bank/_view_camera.json`.
- Changed old files of this stage: `src/Root.tsx` (one import, ten test comps), `tools/checklist.py`, `tools/picture_pick.py` (6 lines),
  `docs/BUILD_CHECKLIST.md`, `docs/RULES_CURRENT.md`. No finished video's scene file, no old engine or rig file, `qa/golden/manifest.json` not touched.
- The checklist before and after, on Nicholas, Baptism, Furnace and Goliath: the only difference is two rows, both "not used" (B3W, E2C).

## 3. Every check, last line, after my last edit
| Check | Last line |
|---|---|
| `npx tsc --noEmit` | prints nothing, exit 0 |
| `node tools/qa_rig.mjs --self-test` | `SELF-TEST: PASS, 80 of 80 cases` |
| `npx tsx tools/qa_cast.ts` | `ALL PASS: 110 passed, 0 failed` |
| `npx tsx tools/qa_shotlife.ts` | `ALL PASS: 50 passed, 0 failed` |
| `npx tsx src/engine/face/qa_face.ts` | `ALL PASS` |
| `npx tsx src/engine/physics/qa_truemotion.ts` | `ALL PASS: 77 cases` |
| `python tools/qa_life.py --self-test` | `SELF-TEST: PASS, 26 of 26` |
| `python tools/qa_mouth.py --self-test` | `SELF-TEST: PASS, 17 cases` |
| `python tools/qa_truemotion.py --self-test` | `SELF-TEST: PASS` |
| `python tools/mouth_track.py --self-test` | `SELF-TEST: PASS` |
| `python tools/picture_pick.py --self-test` | `picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures` |
| `python tools/qa_story.py --self-test` | `qa_story self-test: PASS  142 of 142 checks` |
| `npx tsx src/engine/camera/qa_recipes.ts` | `qa_recipes: PASS: 76 checks passed, 0 failed` (54 before) |
| `python tools/camera_pick.py --self-test` | `camera_pick --self-test: PASS: 78 checks passed, 0 failed · 22 situations, 68 views` (49 before) |
| `npx tsx tools/qa_camera_draft.ts --self-test` | `qa_camera_draft --self-test: PASS: 38 checks passed, 0 failed` (23 before) |
| `npx tsx src/sheets/stage5/qa_stage5.ts` | `qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN` |
| `npx tsx tools/qa_camera_draft.ts` on the six real probes | six times `RESULT  camera draft: PASS`, 0 FAIL (pull_out: 1 WARN, ENTERS 0.5 s) |
| `python tools/checklist.py nicholas --comp NicholasVideo` | `39 done, 9 missing, 10 to look at by eye.` then `NEXT: B3C ...` |
| `python tools/qa_story.py` furnace, baptism, nicholas | 88, 96, 100, all PASS (as before) |
| `npx tsx tools/qa_walk.ts` on the two redrawn walks | `PASS` (worst slide of a planted foot 0.10 px a frame) |

## 4. What I tried to break, and what broke
**The picker, 125 beats with no flag:** 24 about a holy (or possibly holy) person were not held as holy ("the lord sleeps in the storm",
"two men in white", "the boy with the sling"). After longer lists, 15 of 25 FRESH hidden lines still slipped past ("the tentmaker writes
a letter"). Lists cannot win this, so the rule changed: no forbidden camera until somebody has said who is in the picture.
**The plan check, 38 rows:** a holy name that stood only in `why`, `id` or `subject` passed from above. `roll`, `elev`, `speed`, `sweep` and
`shake` fields were ignored on Christ. A pan, tilt, arc or doorway of 0.3 s passed. Seconds as text, an empty list, a row that is
no row, a move that is a list: stack traces. A wrong file name printed "not used" and passed.
**The draft check, 16 rows:** after the repair all 15 holy or unsaid rows filmed from above are caught, and the one honest `"holy": "none"` passes.
Before: only five scene names counted as holy (not peter, nicholas); when only the plan said holy, only the main person was
measured; a plan that failed on paper could still pass the draft; bad JSON crashed.
**The recipes, called directly:** `holy: false` cleared a holy subject; a subject named "Jesus" without the flag had no guard; a pull-out that
STARTS from above, a tilt, a rack and any shot with no subject were never checked for looking down; a crane up over Christ passed;
an arc of 24.9 degrees passed on Him; times that were not numbers passed; `t1` before `t0` passed; `t1` = Infinity ran until the
memory was full; a walker coming toward the camera in `behind`, and a follow of nobody, passed.
**Held up well:** speed limits, walls, the lens under the floor, the person cut by the edge, the empty plan, the "no reason" rule.

## 5. What I repaired
- `tools/camera_pick.py`: the guard (names in any field, extra fields, short moves, wide lens at a holy face, "nobody said"), plain messages, 29 new checks.
- `src/engine/camera/Recipes.ts`: one `holyOf` for all recipes, looking down measured in every frame, crane and arc refused on holy,
  bad numbers refused in plain words, columns in the way named, safe part y 260 to 1490 (was 250 to 1500). 22 new checks (net).
- `tools/qa_camera_draft.ts`: 15 new checks, two new lines (PLAN, UNSEEN).
- The table and the views: **11 entries** (5 rows, 6 views). Most were too fast: a pull-out from a coin at 85 mm in 3.5 s is 5.8 m/s, the limit
  with a holy figure is 2.0. Two put a 24 mm lens near a holy face. One size word was wrong: 1.65 m shows a 2027 person to the THIGHS, not the knees.
- Three clips drawn again (of four allowed): `follow_behind` and `way_behind` (the lit door stood round the walker's head like a halo; now
  beside it), `holy_speaks` (His open hand was half dark, "like a dirty glove"; the feet were too low). `four_ways` put together again.
- Cut again with ffmpeg: `cmp_follow` (the old half ran into the next shot of Goliath and held it) and `cmp_holy`. `sheets/angles.png`: three rows new.
- The report, the state note and the rules section: overclaims reworded ("no off switch", "PASS" for clips with plain faults).
- NOTE for the owner: `holy_speaks` uses the light kit's soft edge (`edge`), a look he has not seen. It is on in this proof clip only.
- The lead's measurement is honest: I counted Cana and Nicholas again from the probes. Mine gives 12 and 17 pushes, the lead's 10 and 13:
  the difference is closing by 1 to 7 % that the lead counted as still or as another move. The 72 % is, if anything, low.

## 6. My marks, and what to show
PASS = a stranger gets the point and nothing is plainly wrong. PART = the point lands and something is plainly wrong. One fresh AI viewer
(every 10th frame, no opinion given) marked the behind, lead, beside and holy clips first; I had read those marks when I set mine, and they are the same.

| Clip | Mark | Why |
|---|---|---|
| follow_behind | PART | halo gone, the door is the goal. Ball shoulders, no neck, arms that hardly swing |
| follow_lead | PASS, weak | her face holds. The robe walk nearly glides; a lamp like bread cut at the left edge |
| follow_beside | PART | front mouth on a side face, ball shoulder, one arm; a column hides him |
| pull_out | PART | crude lamp and blank yellow niche first; he comes in sliced for half a second |
| holy_speaks | PART | reverent, level, no ring. Background shows between beard and hair; the speaking is faint |
| door_enter | PART | school photo pose, pale ovals under the feet, an ear changes sides |
| four_ways | PART | the idea reads at once. Panel D is the weak side view |
| way_behind, way_lead, way_hold, way_beside | PART | the four parts of `four_ways` |
| cmp_follow, cmp_pullout, cmp_holy | not marked | old and new show different things: not a fair test |

**Show first, in this order:**
1. `follow_behind.mp4`: the camera walks with a servant to a lit door, and stops when he stops.
2. `follow_lead.mp4`: the camera walks backwards in front of a woman, so we keep her face.
3. `four_ways.mp4`: the same walk filmed four ways, so you can say which one you like.
4. `pull_out.mp4`: from one small lamp back to the old man who waits beside it.
5. `holy_speaks.mp4`: Christ speaks, and the camera only comes a hand nearer.

**Do not show:** `follow_beside`, `way_beside`, `door_enter`, the three `cmp_` clips, the single `way_` clips.

## 7. Older skill lines to change (by hand, with the approved text)
Approved text: `05_skill_fixes/camera.APPROVED.fix.txt` (4 blocks, all append). Then these old lines:

1. `.claude/skills/shot-design/SKILL.md` 151. Old: "For this big-headed figure a close-up is 1.9 m of picture height (MCU 2.3, MS 3.0, FS 3.8). Closer cuts the head."
   New: "For the OLDER big-headed figure a close-up is 1.9 m of picture height (MCU 2.3, MS 3.0, FS 3.8). For a 2027 person: CU 1.35, MCU 1.65, MS 2.2, FS 3.0 to 3.4 (times `heightK`). Closer cuts the head."
2. Same file, section 3 table, the H column (FS "2.4–3.0", MS "1.4–1.8", MCU "1.0–1.2", CU "0.6–0.8"). Add above the table: "The H numbers of FS, MS, MCU and CU below fit neither figure of ours: use the line 'close-up is ...' in section 3b."
3. Same file, 48. Old: "| Smallness, loss, death | **HIGH angle** (elev +25…+50°), subject small". New: "| Smallness, loss, death | **HIGH angle** (elev +25…+50°; never on a holy figure: a level pull-out instead), subject small".
4. Same file, section 3 table, row "HIGH (small/alone)". Old: "death, loss, a crowd seen from above". New: "death, loss, a crowd seen from above; never a holy figure".
5. Same file, 167. Old: "**Arc / orbit 15–40°**". New: "**Arc, 15° at most round our flat people (a set or an object: up to 40°)**".
6. Same file, 220. Old: "≥ 1 LOW and ≥ 1 HIGH angle used for their meaning". New: "≥ 1 LOW and ≥ 1 HIGH angle used for their meaning (HIGH never on a holy figure)".
7. Same file, 275. Old: "Turned bodies are not approved yet, so a walker is filmed only from in front or from behind." New: "Turned bodies are not approved yet, so film a walker from in front or from behind. From the side only when the wall he passes is the point, and short."
8. Same file, 280. Old: "Its 68 VIEW entries are STILL frames: the move, the lens and the reason come from this skill." New: "Its 68 VIEW entries are still frames; `python tools/camera_pick.py view <id>` proposes a move, a lens and a reason."
9. `.claude/skills/scene-detail/references/WORLD_CARD.md` 46. Old: "Picture heights: full 3.8 m, medium 3.0 m, medium close 2.3 m, close 1.9 m." New: the same, then "(older figure). A 2027 person: full 3.0 to 3.4, medium 2.2, medium close 1.65, close 1.35."
10. `.claude/skills/shot-design/references/LENS_AND_MOVE_MEANING.md`, rows "+8 … +25°" and "+30 … +90°". Old last cells: "context (grief)" and "context (icon frames, the empty tomb)". New: "NO in new videos from 15° up" and "NO (a place with nobody holy in it: yes)".
11. `.claude/skills/apostolic-shorts/SKILL.md` 222. Old: "Never static (2–4% drift); punch-ins 8–15% over 6–10 f on key words (expo); shake 6–15 f on impacts." New: "Never dead: a held frame keeps its calm breath. Punch-ins 8–15% over 6–10 f once or twice a video, never on a holy figure; shake 6–15 f on real impacts."
12. `.claude/skills/variation-engine/references/DIMENSIONS.md`, row "held". Old: "camera never stops". New: "the camera breathes or moves for a reason".

## 8. The three open points: my recommendation
**1. The size words.** RECOMMEND one table for new videos, by what is IN the frame. I checked it on crops of the final `follow_behind`
(a man of 1.92 m to the hair): 1.35 = belt, 1.65 = thighs, 2.2 = feet at the bottom edge, 3.2 = whole in the safe part.
Wording: "New videos (2027 people): CU = head to belt, 1.35 m of picture height. MCU = head to thighs, 1.65. MS = the person, feet at the very
bottom, 2.2. FS = whole in the safe part, 3.0 to 3.4. Times `heightK`. Finished videos keep 1.9, 2.3, 3.0, 3.8."
**2. The high angle in `ShotPresets.ts`.** RECOMMEND leaving the file alone (finished videos use it) and forbidding it by rule. The new recipes refuse
`HOLY.crossFar` (tried: "looks DOWN on a holy figure (22 degrees)"); the plan and the draft check refuse the same. The older tools that read
`reverenceIssues` still let it through. Wording is in the approved text, CAM-1: "NEVER A HIGH ANGLE ON A HOLY FIGURE in a new video ...".
**3. Push in less?** RECOMMEND yes, as a habit to break and not as a proven gain. The older line is `docs/RULES_CURRENT.md`, row "Camera energy": "Always
moving: drift, punch-ins on key words, whips, impact shake, handheld drift". The table does not contradict it as long as a held frame keeps
its breath. Wording for that row: "**Never dead, and never moving without a reason**: a held frame breathes (`camShake` calm); a push, follow, pull-out or
crane is spent where the story gives a reason; no move on more than 40 % of the shots. Punch-ins, whips and shake: never on a holy figure."

## 9. What is still wrong
- The people are flat cards. Side view, ball shoulders from behind, stiff arms: rig matters for stage 6.
- `"holy": "none"` written about a holy person whose name stands nowhere passes. A recipe whose `r.check()` is never run guards nothing.
- The draft check cannot see a tilted camera, and does not judge whether a move helps.
- The table was judged by reading and by numbers. Only seven moves were filmed; the views were not filmed.
- `cmp_pullout` holds a frame with the next caption on it. Left as it is: do not show.
- The holy words now stand in two places (`picture_pick.py` and `Recipes.ts`); a self-test fails when they differ.
- Smoothness was judged from frames and numbers only. Nobody watched the clips in motion.

## 10. Golden
**Not needed, not run.** No old engine or rig file changed; no finished video imports the two new engine files.
