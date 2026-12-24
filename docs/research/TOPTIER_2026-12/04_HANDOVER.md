# Task 4 of 5: PEOPLE. Hand-over

Session `people`, 2026-12-24. Final version. Nothing was pushed: the coordinator pushes.

**Timing, for the coordinator.** The message with the 03:00 PST deadline reached this session at 03:42 PST, when its long
turn ended; the work was already committed. Decision, made without asking the owner: the last two rig edits stay in.
Both are in `src/characters/Person.tsx`, both are opt-in and switched off, and both are proven: the golden check printed
PASS at 03:08 PST for `a391301` and at 03:33 PST for `dd90783`, which is the final rig (0 type errors; no rig file was
edited after that run began). They were proven after 03:00, not before it. Taking them out now would need one more
golden run and would bring back a fault I saw in the eye look (a smiling eye that turns white). If you want the rig
as it was last proven before 03:00 (`16c6e87`): `git revert dd90783 a391301`, then the golden check. The first revert
also removes the sixth test page; nothing else depends on either commit.

---

## 1. FOR THE OWNER

1. I looked at full-size frames of your four newest videos and counted every correction you ever gave. About 45 of every
   100 are about the drawn people. In the newest four videos it is about 68 of every 100.
2. Most are arms and elbows, and hands that do not really hold what they touch. A new kind began three days ago: bodies
   that kneel, bow, fall, or are seen from behind.
3. The ten weakest things about our people, with pictures: `04_PEOPLE_DIAGNOSIS.md`. They are not mistakes. They are
   dullness: each one passed the checks we had.
4. I built four new looks, all switched OFF: eyes that show where they look · arms that rest like a person's · a shoe with
   a sole · an arm with an elbow. No finished video changed (85 saved reference frames are the same as before).
5. Eight older looks were already built and OFF, so twelve now wait for your yes. ONE page asks you:
   `docs/decisions/PENDING_SWITCHES.md`. Each look has one picture: a frame of your own video as published, and the same
   frame with the look on. Two looks only show when people move, so they also have a short clip.
6. My advice: yes to 3 (people turned toward each other), 9 (eyes) and 6 (a full cast) first. For the step pick B. Try
   "grown" proportions on one video. Not yet to Pro Look: it softens your crisp line. A yes only changes NEW videos.
7. Four new checks run on every draft: a body tipped like a board, a kneeling body that is a box, a closed hand with
   nothing in it, a man drawn wrongly from behind. Two new numbers: how long a person's two arms are mirror images, and
   how long he looks at the viewer while someone stands beside him.
8. The checks found small leftovers in two finished videos (for example a thumb on the outer side of a hanging hand seen
   from behind, in Nicholas). I did not touch finished videos. The list is in section 3 (f).
9. I prepared 128 small changes to the eight people skills, and one page to walk on every draft (the people card). They
   are NOT applied: this session was not allowed to edit skill files. One command applies them if you ask for it.
10. Not proven: nobody has watched any of this in a video, and three of the four new looks are small in finished shots.
    Whether people watch longer because of it, only an upload can say.

**You decide:** yes or no for each of the twelve (which one for 1 and 7), and whether to apply the 128 skill changes.

---

## 2. FILES

All new behaviour is opt-in. Defaults draw the same pixels as before.

### Changed

| File | What |
|---|---|
| `src/characters/Person.tsx` | three opt-in looks read from the style (`gazeLook: 'read'`, `shoeLook: 'formed'`, `limbLook: 'formed'`); the probe now records where the scene aims the eyes (`lx`, `ly`, `gaze`), the rear beard (`brear`) and mirrored hands (`mirL`, `mirR`) |
| `src/engine/Lampstand.tsx` | `<LampstandStyle gaze shoes limbs rest>`; `<LampRig rest>`; `LampstandPreviewContext` (turn any switch on from OUTSIDE a finished shot, for pictures only); `LAMPSTAND_PEOPLE2`; four new entries P1 to P4 in `LAMPSTAND_PENDING` |
| `src/Root.tsx` | only my own lines: two imports and two `<Composition>` entries (`PeopleUpgradeSheet`, 600 frames; `PeopleDecisionShots`) |
| `tools/qa_rig.mjs` | four new WARN rows: BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW; they follow a person by seed and robe, not by rig id; `--jumps` keeps its exit code; self-test 36 cases |
| `tools/qa_acting.py` | two new rows: A5 twin arms, A6 eyes on the lens beside someone; self-test 17 cases |

### New

| File | What |
|---|---|
| `src/engine/motion/RestAttitudes.ts` | three ways free arms rest (hang, a hand at the belt, a hand in the fold of the mantle), chosen by seed, never twins, held 12 to 20 s, changed with one slow eased move; holy figures only hang |
| `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | test sheet, six pages: each new look, today against with the switch (pages 0 to 5 are frames 0, 100, 200, 300, 400, 500; page 5 is the eye look under a smile) |
| `src/sheets/toptier/people/decisionShots.ts` | the list of 50 stills for the decision page (frame N = entry N) |
| `src/sheets/toptier/people/PeopleDecisionShots.tsx` | plays ONE frozen frame of a finished video per frame, as published or with one switch on |
| `docs/decisions/PENDING_SWITCHES.md` | **the owner's page**: twelve looks, one picture each, what it does, my advice, the risk |
| `docs/decisions/make_decision_sheets.py` | builds the thirteen pictures in `out/decisions/` from the stills (`--self-test`, `--only NN`); its header gives the render commands |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md` | part A: what I looked at, the count, the ten weakest things, what the new checks measured |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_CORRECTIONS_COUNT.md` | the ledger of 167 corrections about people, row by row |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md` | part B: ten findings that change what we do, with sources and a confidence word; where the evidence disagrees with our rules |
| `docs/research/TOPTIER_2026-12/04_raw_A_design.md`, `04_raw_B_motion.md` | the two raw research reports (53 and 58 findings) |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md` | THE ONE-PAGE PEOPLE CARD |
| `docs/research/TOPTIER_2026-12/04_skill_fixes/` | the prepared skill changes: `A_blocks.fix.txt`, `C_card.fix.txt`, `P_pointers.fix.txt`, `Z_python.fix.txt`, and `check_people_fixes.py` (`--check`, `--list`, `--make-card`, `--apply`) |

### Not in git (made on this PC, never committed)

`out/decisions/00_ten_weakest.jpg`, `01_step_T13.jpg` to `13_all_four_new.jpg`, `01_step_T13_clip.mp4`, `08_cloth_T12_clip.mp4`;
the stills in `out/toptier/people/`; the two probes `out/qa/NicholasVideo_people2_probe.json` and `out/qa/FurnaceVideo_people2_probe.json`.

### Commits (all by exact path, none pushed)

`8865873` first hand-over · `5633ad5` the four looks, the preview switch, the diagnosis · `5754a09` rest attitudes held 12 to 20 s,
the new check rows · `16c6e87` the eye look fades out under a lowered lid · `e8ebf2b` research, people card, decision page,
prepared skill changes · `a391301` the lid that follows a look down fades the same way · `dd90783` the eye look fades out as
the eye closes from either lid, and the sixth test page · `ab7414a` the check rows refined on real videos, the final decision
page and its picture builder, the measured results · and the commit that holds this page.

---

## 3. FOR THE COORDINATOR (paste-ready)

### (a) One block for `CLAUDE.md` (12 lines)

```
#   PEOPLE, ROUND THREE (top-tier task 4, 2026-12-24; four new looks, all OFF until the owner's yes): about 45 % of all the owner's
#   corrections are about the drawn people (68 % in the newest four videos); the ten weakest things, with pictures:
#   docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md. TWELVE looks now wait for a yes (the eight older ones and P1 to P4), ONE page with
#   a picture each: docs/decisions/PENDING_SWITCHES.md (pictures: `python docs/decisions/make_decision_sheets.py`). The four new ones, on the
#   one switch: `<LampstandStyle gaze="read">` (a clear look aside or up, aim 0.2 or more, opens a sliver of eye-white; it fades out as the
#   eye closes, from either lid), `rest="natural"` (free arms take a rest attitude by seed, hold it 12 to 20 s, never twins; `<LampRig rest>`),
#   `shoes="formed"` (a sole and a heel), `limbs="formed"` (a bent arm is ONE outline with a soft elbow). To SEE any waiting switch inside a
#   finished shot without editing the video: comp `PeopleDecisionShots` (`LampstandPreviewContext`; the composition must be as long as the
#   latest frozen second, or every still shows the same frame). On EVERY draft with people walk the ONE-PAGE PEOPLE CARD
#   (docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md): `qa_rig.mjs` now also warns BOARD-TILT, KNEEL-BOX, EMPTY-GRIP and BACK-VIEW (only
#   what is IN the picture counts); `qa_acting.py` prints A5 twin arms (WARN over 50 %; the furnace 73 %) and A6 eyes on the lens. The eight
#   people skills have 128 prepared changes that are NOT applied (04_skill_fixes/, one command). Sheet: comp `PeopleUpgradeSheet`. Limits: 04_HANDOVER.md.
```

### (b) Words for the skill router

In an owner message about a Christian video, any of these words: `puppet`, `stiff`, `wooden`, `robot`, `mirror`, `twin arms`,
`staring`, `eyes`, `where he looks`, `looking at`, `elbow`, `shoes`, `feet`, `kneel`, `kneeling`, `bow`, `bowing`, `from behind`,
`back view`, `standing there` should add this line to the router's answer:

```
PEOPLE: load animation-physics (with real-hands, body-language, face-acting as the shot needs) and walk the ONE-PAGE PEOPLE CARD
(docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md): five decisions before building, six tool runs on the draft, then head to feet by eye.
```

And a message with `yes to`, `switch on`, `turn on` together with a number from 1 to 12 or one of the words `step`, `pro look`,
`turned`, `stance`, `age lines`, `cast`, `proportion`, `grown`, `cloth`, `gaze`, `rest`, `shoes`, `limbs`:

```
A YES TO A WAITING LOOK: read docs/decisions/PENDING_SWITCHES.md, section "For Claude: what a yes turns on". Change ONE place
(src/engine/Lampstand.tsx: LAMPSTAND_PENDING to LAMPSTAND_APPROVED and the default), pin every finished video to its old look,
then GL=angle node tools/qa_golden.mjs must print PASS.
```

### (c) Steps for the build checklist

Stage "check and finish", after step E2 (the audit of the solved rig). One new step:

```
    ('qa', 'E2P', 'The people card', 'animation-physics (PEOPLE_CARD)', 'python tools/qa_acting.py out/qa/{c}_probe.json; then docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md part 3 on a full-size crop of every person at every change of pose', ['look'], True,
     'every WARN of qa_rig.mjs (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and of qa_acting.py (A1, A2, A3, A5, A6) is looked at as a picture, then fixed or answered in one line'),
```

(The form is the one of step E2 in `tools/checklist.py`: stage, id, title, skill, command, evidence, on by default, note.)

Stage "plan the picture", inside the step that writes the shot table: add the card's part 1 as five columns or five lines per shot
(who looks at whom · nobody is a mirror · every hand has a job or is declared resting · one leading part per move · a body that
folds or is seen from a new side is its own drawing).

### (d) Rows for `qa_all.py`

No new row is needed. Both tools already run inside `qa_all.py --comp` as "rig audit" and "acting share", and the new rows ride
inside them as WARN. If you want them counted apart in the TO-FIX list, the lines to grep in their output are:
`WARN BOARD-TILT`, `WARN KNEEL-BOX`, `WARN EMPTY-GRIP`, `WARN BACK-VIEW`, `A5  WARN`, `A6  WARN`.
Keep the probe at `--every 3`: at `--every 5` one furnace row (a face covered by flames while the man falls) turns from PASS to
FAIL, with the audit as it was before this task and as it is now.

### (e) Changes proposed for files I do not own, each with its evidence

1. **`.claude/skills/` (the eight people skills are mine by the plan, but the app refused edits there).** The changes are a
   checked package. `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` prints
   `SKILL FIXES: PASS 128 changes in 23 files`. To apply, on the owner's own request only:
   `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply` (it writes nothing if one change does
   not fit). It can name only the eight people skills. Evidence for the need: 42 contradictions inside those skills (section 4).
2. **`.claude/hooks/code_check.py`, two new warnings.**
   - A typed resting pair that is an exact mirror: `hands={{l: [-x, y], r: [x, y]}}` with the two x within 12 units and the two y
     within 10, on a figure that holds nothing. Text: `resting hands typed as a mirror pair: a resting pair is never a mirror image
     (leave the arms free and use rest="natural", or move one hand)`. Evidence: A5 measures mirror arms for 73 % of the furnace's
     screen time and 55 % of Cana's; animation-physics 07 line 44 still teaches the mirror target `l [-104, -218] r [104, -218]`.
   - A `back` figure with a hand in view and no `trueHand ... mirror`, or with a beard longer than short and no `beardRear` on the
     look. Text: `back view: give every hand in view trueHand {mirror: true}, and a bearded look beardRear: 'full'`.
     Evidence: BACK-VIEW found both in two finished videos (section 3 f); the owner corrected this fault in Nicholas v3 and v5.
3. **`docs/RULES_CURRENT.md`, four rows** (each is a newer rule that today lives only in CLAUDE.md or in a lesson):

   ```
   | Standing | a small sway every 4 to 6 s stays (it is life). A CHANGE of the supporting leg comes about every 30 s: inside one shot of 3 to 5 s nobody changes leg unless the story asks | body-language "How people really stand" (2026-12-24); 04_PEOPLE_RESEARCH.md section 3 |
   | Folded bodies | a bow past about 25 degrees, a prostration, a crawl, a kneel in a robe and a back view are their OWN drawing with the same head; never the standing figure tipped or squashed | CLAUDE.md 2026-12-22 (Nicholas v2), 2026-12-23 (v5); animation-physics 03 "FOLDED BODIES AND BACK VIEWS"; qa_rig.mjs BOARD-TILT, KNEEL-BOX, BACK-VIEW |
   | A look that matters | is a HEAD turn; eyes alone are read only on the face the viewer is already watching | face-acting "Where a person looks" (2026-12-24); Loomis 2008 |
   | Expression timing | the tempo table of face-acting references/TIMING.md (it is what the code plays); biomechanical-acting's 3 to 5 frames is the BROW in a quick reaction | face-acting TIMING.md "Tempo" |
   ```
4. **`.claude/skills/frame-critic/references/RIG_AUDIT.md`**, add to the list of rows:

   ```
   WARN BOARD-TILT   the whole body leans 14 to 75 degrees as one straight piece for 0.4 s or more (not a figure lying on the floor, not a body drawn in pieces, not a body whose shoulders have left the picture)
   WARN KNEEL-BOX    the lower piece of a kneeling body is the standing robe squashed (height over width under 0.8): use the drawn lap (kneelSoft) or drawn legs (kneelLegs)
   WARN EMPTY-GRIP   a gripping hand shape with nothing passed in `hold`, no planned touch within reach and nobody near: the scene drew the thing by itself, so the fingers do not wrap it
   WARN BACK-VIEW    a back view whose hands in the picture are front-view hands (no `mirror`), or a beard longer than short with no `beardRear`, the jaw in the picture and no hood over it
   ```
   and one row in `OWNER_EYE_CHECKLIST.md`: `The people card walked, head to feet, on every person at every change of pose (04_PEOPLE_CARD.md part 3)`.
5. **`.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`, proof 2 (hands have a job)**, one sentence:
   `Also printed: A5 twin arms, the share of screen time in which the main person's two arms are mirror images with empty hands (WARN over 50 %; measured: Goliath re-cut 6 %, Nicholas 36 %, Cana 55 %, the furnace 73 %).`
6. **Task 5 (`worlds`), sets and occluders.** Ask: a set-kit helper that returns, for any window or door, the TWO nested clip
   shapes (the wall's outer face and its inner face), so a person inside is never painted over the sill; and a probe mark for
   each opening, so the rig audit can warn when a body crosses a sill unclipped. Evidence: five blind reviewers named "a person
   painted over a sill" in Nicholas; the owner corrected it in v5; today the two clips are hand-built in one video only
   (`NICK_WALL`, `LOW_WALL` in `src/nicholas/NicholasWorld.tsx`).

7. **Showing the page to the owner.** The thirteen pictures in `out/decisions/` each carry their own title, what the look
   does, my advice and the risk, so they can be shown as they are, in order, or dropped into an online doc (the owner
   reads online docs, not Word files). `docs/decisions/PENDING_SWITCHES.md` holds the same words with a table on top.

### (f) Found by the new checks in finished videos, NOT fixed (finished videos are not changed)

| Video | Where | What |
|---|---|---|
| Nicholas v5 | 31.0 to 34.8 s, the father from behind | his hanging hand is a front-view hand: the thumb is on the outer side (the fault of v3, fixed then on the reaching hand only) |
| Nicholas v5 | 14.2 to 17.8 s, the hooded Nicholas from behind | his hands have no `mirror` (small on screen) |
| The furnace v4 | 2.3 to 3.0 s and 22.2 to 25.0 s, the soldiers from behind | raised palms are front-view hands; a bare jaw under the helmet on men who are bearded from the front |
| The furnace v4 | 12.5 to 15.3 s, the three friends from behind | hands with no `mirror` (small: 92 px across the shoulders) |
| The furnace v4 | 22.2 to 24.5 s | the soldier's shovel is drawn by the scene, not passed with `hold`: the fingers do not wrap it |
| The furnace v4, Cana v5 | whole video | a person's two arms are mirror images for 73 % and 55 % of screen time |

---

## 4. RULES THAT LOSE

Nothing was changed silently. In the prepared package every losing line gets a pointer in front of it (89 pointers). A rule
the owner gave himself is marked SEE ALSO, never REPLACED.

### From the new evidence (full table: `04_PEOPLE_RESEARCH.md` section 3)

| Rule today | Which should win |
|---|---|
| "a weight shift every 4 to 6 s" | BOTH, with exact words: the small sway stays; a change of the supporting leg is about every 30 s |
| "start each joint later than the one above: 0, +2, +4, +6 frames" (the owner's rule) | BOTH: keep the stagger; add one leading part and one in-between pose that is not halfway |
| Pro Look thickens and softens the OUTER line | UNDECIDED; on our own close shot it reads slightly out of focus, so Pro Look stays off until a version without the outer band has been seen |
| a look is given with the eyes (`lookX`) | THE EVIDENCE: a look that matters is a head turn |
| a walk always swings the arms against the legs | THE EVIDENCE, for solemn walks under about 0.5 m/s only; a proposal, not built |
| "a bow ROTATES the torso about the hips"; a kneel squashes the robe | THE NEWER RULE of 2026-12-22: a folded body is its own drawing |

### Inside the eight people skills (42 contradictions found; the ten that do most harm)

| Loses | Wins |
|---|---|
| animation-physics 07: "every new video sets `hands: 'defined'`" (ink lines between fingers) | real-hands: the flesh look, on by default |
| pro-look: "wrap every NEW video in `<ProLook>`", hand-set `light.angle` | RULES_CURRENT: Pro Look's shading is OFF; one light plan through `<Lit>` |
| animation-physics 05: praying hands "low at the waist" | the hand planner: palms together at the upper chest; low at the belt is `foldedHands`, not prayer |
| tool-handling: a staff steps "on the same side as the stepping foot" | animation-physics 04 and the owner (2026-12-18): the opposite foot |
| biomechanical-acting: "jaw openness from voiceover RMS"; animation-physics 02: Rhubarb visemes | face-acting EYES_AND_SPEECH: the continuous mouth, on his own words only |
| biomechanical-acting: "walk 24 f"; animation-physics 01 and 03: 15 to 16 f a step | animation-physics 03 (2026-12-19): 16 to 19 frames a step; `planRoute` |
| biomechanical-acting: sitting AND kneeling in 10 to 14 frames (the owner's line, marked SEE ALSO) | animation-physics 03 (2026-12-19): sitting 2 to 2.8 s, kneeling about 4 s for a young adult |
| animation-physics 01 and 02: fidgets every 1 to 4 s | body-language MANNERISM_LIBRARY: every 8 to 20 s a person |
| face-acting CHECKLIST: "the face reacts BEFORE the word, never after" | face-acting STORY_BEATS: a feeling the person brings lands on the word; a REACTION lands about 0.2 s after it |
| tool-handling, motion-lab: "the rig's hands are oversized", props sized in fists | animation-physics 09: hands are sized to the forearm; measure props again |

Lines proposed to be CUT or MOVED (proposals only, not in the package): animation-physics 05 lines 8 to 62 and 64 to 126,
03 lines 9 to 51, 07 lines 89 to 98 and 124 to 147; pro-look's rubric lines 22 to 49. Each repeats a newer file.

---

## 5. DOWNLOADS

None into the repo. No sound, picture, font or model was fetched. Two research papers were opened as PDF by the web tool,
which keeps its copy in the session's own results folder outside the repo; both were read as untrusted data only.

---

## 6. PROOF

| Check | Result |
|---|---|
| `npx tsc --noEmit -p .` on the final tree | 0 errors (ten runs over the task; the last after the last edit to a TypeScript file) |
| `GL=angle node tools/qa_golden.mjs` | `RESULT: PASS` five times, the last on the final rig: 85 identical (3 of them within rounding noise), 0 changed, 2 skipped (a video whose picture files are not on this PC) |
| `node tools/qa_rig.mjs --self-test` | PASS, 36 of 36 cases |
| `python tools/qa_acting.py --self-test` | PASS, 17 of 17 planted cases |
| `python docs/decisions/make_decision_sheets.py --self-test` | PASS |
| `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` | PASS, 128 changes in 23 files, nothing written; `git diff -- .claude/skills` is empty |
| Old audit results unchanged | the audit as it was before this task against the new one, on 32 probes in `out/qa` (and seven word-kit pages one edit earlier): no old line lost, the same exit codes. Then this turn's refinements against the committed version, on all 42 probes: every other row and every exit code identical |
| Sheets and stills LOOKED AT | all six pages of `PeopleUpgradeSheet`; all thirteen decision pictures at full size; both clips, frame by frame at the moments that differ most |
| The last eye fix changed no decision picture | the twelve decision stills that have the eye look on, before and after it: 0 pixels differ |

### Each new check on real videos (one that passes, one it must fail)

| Row | Passes on | Fires on | Planted fault |
|---|---|---|---|
| BOARD-TILT | Nicholas, Goliath, Cana | the furnace 2.4 to 3.0 s (right for that story: a bound man falls) | a standing figure turned 25 degrees in copies of Nicholas and Goliath: fires |
| KNEEL-BOX | Nicholas, the furnace, Cana, Goliath | the Forgive king rebuild 6.1 to 8.5 s, the hero-moment test 5.5 to 7.9 s (both real) | a lower piece halved in copies of Nicholas and Goliath: fires |
| EMPTY-GRIP | Nicholas, Goliath | the furnace (4), Cana (1) | one hand set to grip in copies of Nicholas and Goliath: fires; with `hold`: quiet |
| BACK-VIEW | copies of Nicholas and Goliath with the rear beard and the mirrored hands set (no finished video has them all); older probes print "not recorded" | Nicholas v5 (2 rows), the furnace v4 (4 rows), all real and looked at | rear beard and mirror removed in the copies: fires |
| A5 twin arms | Goliath 6 %, Nicholas 36 % | Cana 55 %, the furnace 73 % | every pair mirrored in a copy: 98 % |
| A6 eyes on the lens | Nicholas 15 %, the furnace 28 % (real, new probes) | no real video yet | aim set to the lens in a Goliath copy: 73 %, WARN |

---

## 7. HONEST LIMITS, and what I would do next

**Limits of the work**

- **The skill changes are not applied.** The app's auto mode refused edits under `.claude/skills/`, so part E is a checked
  package, not changed skills. Until someone applies it, the eight skills still contain the 42 contradictions.
- **The eye look shows in one of the three finished shots I tried.** It needs an aim of 0.2 or more, and a half-shut lid
  hides it on purpose. In the furnace shot of the king and in the close shot of Nicholas the aim is too small, so nothing
  changes. It is clear on the test page and in the Nicholas doorway shot.
- **In an eye that is between a fifth and two fifths shut a part of the look remains.** On the crying father (Nicholas
  38.5 s) it is about a quarter: a lid line moves by one pixel. I judged that invisible and left it.
- **A6 measures the aim in the DATA, not what a viewer sees.** It passes on both videos (15 % and 28 %) although today no
  viewer can see where those eyes look. It will mean more once the eye look is on.
- **Three of the four new looks are small in finished shots.** The shoe and the elbow are a few pixels. The rest attitudes
  act only on arms the scene left free, and finished shots place most arms themselves; for the picture I handed the parked
  arms to the new rest, and the page says so.
- **BOARD-TILT has not yet caught a true fault in a real video.** Its one real find is right for its story. Its proof is
  planted cases. No probe exists of the early Nicholas bow that the reviewers named.
- **Nobody has watched any of it in motion.** I judged stills and frame pairs. The two clips were made for the owner; I
  looked at their frames, not at them playing.
- **Found late and fixed: the eye look under a felt smile.** On a new test page (page 5) a thankful or joyful eye, narrowed
  from below by the smile, turned mostly white with the look on and read as rolled. The look now fades out as the eye
  closes from either lid (off when two fifths of the eye are hidden). A warm smile keeps it (97 %), a faint smile of
  peace keeps most (76 %), the tender face keeps a trace (19 %), the thankful and the joyful face keep none. This was
  seen on test faces only: no finished shot has a smiling person who looks aside.
- **A resting hand at the chest can read as a hand on the heart.** There is no drawn fold of the mantle around the forearm.
- **KNEEL-BOX cannot see a long robe that kneels through CharacterRig** (it is drawn as a separate pool shape, and the probe
  records a ratio near 1). Daniel's kneeling figures are not caught.
- **Rig ids are not stable between the frames of a probe** (the furnace: the same person's id changed in 680 of 1,155
  neighbouring frame pairs). The NEW rows follow a person by seed and robe. The OLD rows still follow the id and can cut a
  held fault into pieces too short to report. Fixing that changes old results, so I left it.
- **An old row has a false alarm:** a soft-lap kneel has an arms piece that the old pairing does not know, so TWIN-POSE can
  count one kneeling person as two (likely Nicholas 19.9 to 20.9 s).
- **Goliath does not draw its people through the one switch,** so none of the looks can be previewed inside it.
- **`mediapipe` is not installed on this PC,** so the act-it-out tool (`tools/ref_motion.py`) cannot run here.
- **Nothing here is proven to hold viewers.**

**What I would do next, in this order**

1. After the owner's yes or no: move each approved entry in `src/engine/Lampstand.tsx`, pin finished videos, golden PASS.
2. Pro Look without the outer band and without the pale floor plate (`src/engine/ProLook.tsx` is in this task's files), then
   show the two side by side. That is what stands between Pro Look and a yes.
3. The listener in `conversation()`: repeat the speaker's big head move smaller about 18 frames later, and a small nod
   about a fifth of the time (the research is strong; today the listener only watches and blinks).
4. The mouth filter: no shape shorter than 3 frames, and the mouth stays open 2 to 3 frames after a phrase.
5. Solemn walks under about 0.5 m/s: no arm swing against the legs, no shoulder twist.
6. Use the person key (seed and robe) for the OLD audit rows too, once someone agrees that old results may change.
7. A probe mark for the kneeling pool, so KNEEL-BOX can see long robes.
