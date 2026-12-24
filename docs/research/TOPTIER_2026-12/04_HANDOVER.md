# Task 4 of 5: PEOPLE. Hand-over

Session `people`, 2026-12-24. Kept current after every item. Nothing was pushed: the coordinator pushes.

**Where it stands.** The core (parts A to E) was done and committed by 03:42 PST. After the stop was lifted at 07:00 PST
I worked down my own "not done" list in order of value for the next videos. Section 0 below is that second round, done
by 09:45 PST. I stopped where what was left would not change a video, and section 7 says what that was.

**Timing of the first round, for the record.** The message with the 03:00 PST deadline reached this session at 03:42 PST,
when its long turn ended; the work was already committed. The last two rig edits of that round (`a391301`, `dd90783`) were
proven after 03:00, not before it: golden PASS at 03:08 and 03:33 PST.

---

## 0. THE SECOND ROUND (after the stop was lifted)

Ten things. The first seven I ranked when the stop was lifted. The last three came out of proving the first seven: each
was a fault in one of my own checks, found by running it on real videos once more. Each decision here was mine; nobody
was asked.

| # | What | Result |
|---|---|---|
| 1 | The prepared skill changes also as whole files | done (`5f2232e`); the coordinator installed all 128 in `d2b5519`. Round-two skill text (7 small changes and two changed lines of the people card) waits in `04_skill_fixes/`: section 3 (e) 1 |
| 2 | Pro Look made fair to judge | measured on six finished shots. Its shading shades a second time over the light plan, so it is no longer offered. What is left is a clean heavier outer line (`PRO_LOOK_CRISP`). My advice to the owner is no. The pale plate under figures is fixed |
| 3 | The rig audit follows the PERSON | every row of `qa_rig.mjs`, old and new, now follows a person by seed and robe, not by a rig id that changes between frames. `--by-id` gives the old way. Before and after on 42 probes: section 6 |
| 4 | A kneeling robe is a lap everywhere, in the person's own cloth | `kneelSoft` now also works in story poses, floor actions and touches, and `kneelSoft="dressed"` draws the lap in the outer robe's colour with the stripes, the hem border or the pattern |
| 5 | People after the year 500 | `castPerson` and `castCrowd` now take the six later period cards (`byzantium`, `medieval_west`, `reformation`, `c18_c19`, `c20`, `today`). Each such person says how honestly the rig can draw them. Details below |
| 6 | A slow solemn walk | `style: 'solemn'` for a procession or a burial: the slowest walk, upright, the arms all but still (the research said arms stop swinging under half a metre a second) |
| 7 | The listener who echoes the speaker's head | NOT built. No video uses the conversation planner yet, so it would change no video. It stays a proposal |
| 8 | The walk check follows the PERSON and takes the camera out | `tools/qa_walk.ts` was blind on whole videos: it followed rig ids, and on the Daniel probe it printed "nobody walks". It also read a camera push-in as a slide. Now it prints one line each time a person is on screen; on a 3D set the recorded camera is taken out exactly; a run is named, not judged; feet that travel with the body are named and graded by what the eye can see. Details below |
| 9 | A kneeling man is one person | the rig audit counted a man who kneels with the drawn lap as two people (his arms are drawn a second time over the lap), so every such kneel got a false TWIN-POSE row. Fixed. 38 of 42 probe reports are identical; the 4 that changed lost only that false row |
| 10 | The skill package check catches an unclosed change block | found on my own text: a block without its END line swallowed the next change, the count was one short, and nothing said so. The check now fails on it (proved on a planted fault) |

**Looked at afterwards, for item 4 (test sheet page 7): the rig's own kneel beside the lap.** `<LampRig pose="kneel">` is
how the older videos kneel (Daniel, Forgive, Christmas): the robe spreads on the floor as a pool. I put it beside the lap,
the same five people. Both read as a kneel and neither is a box, so the audit's KNEEL-BOX row is right to leave the pool
alone (an earlier line of mine called that a gap; it is not one). The pool is plain cloth from the hips down: stripes, a
pattern and a hem border stop at the belt, and both arms hang as a mirror pair. The lap keeps the person's cloth, turns
with the body and can act. So: the lap for a kneel that matters, the pool only for a far, plain-robed figure seen from
the front. I did not change the pool, because finished videos use it.

### The cast after the year 500 (item 5)

- **How to use it.** `castPerson({era: 'today', sex: 'f', age: 34, seed: 7})`,
  `castPerson({era: 'medieval_west', year: 1230, sex: 'm', age: 40, role: 'monk', order: 'franciscan', seed: 3})`,
  `castCrowd(20, {era: 'today'}, 5)`. New optional fields: `year` (it picks the card's phase; with no year the helper takes
  the phase where the card says most and the rig is closest, and prints that on the casting card), `order`
  (benedictine, cistercian, franciscan, dominican), `church` (east, catholic, protestant); new roles `monk`, `nun`,
  `clergy`, `bishop`, `soldier`; new peoples `european`, `eastAsian`, `southAsian`.
- **Choices I made, without asking.** (1) I did not touch `src/lore/eraPresets.ts` (not my file): the six periods are a
  second list inside the cast helper (`CastEra` = an older era or a later period), so nothing that loops over the fifteen
  older eras changes. (2) The year used when none is given: 2026 for today, 600 for Byzantium, 1350 for the medieval
  West, 1630 for the Reformation, 1816 for 1700 to 1900, 1990 for the 1900s. Each is where the card says most about
  ordinary people and the rig is closest. A year outside a card is drawn at the card's edge, and the casting card says
  so. (3) People of today are a mix of peoples by default, like `crowdLook`, the present-day crowd of the finished videos
  (six skin tones); the three
  oldest later periods take one people each. A scene can always name its own with `people`. (4) A role that cannot be
  (a child bishop, a woman soldier where the card has only men) is dressed as an ordinary person and the card says so;
  a woman asked for as a monk is a nun. (5) On this rig a "medium" beard already reaches the chest, so before 1700 men
  under 30 get short beards and nobody under 19 a beard at all.
- **Where the rules come from.** Every dress line is taken from the worlds session's period cards (`src/lore/eras/<id>.md`)
  and keeps the card's own letter: [A] an object or picture of the time, [B] scholars agree, [C] our choice because the
  card is silent. Each cited line names one word of the card, and the self-test looks that word up in the card file, so a
  rule cannot outlive the line it came from (137 words, all found).
- **Honesty.** The rig has no coat, collar, breeches, hose, brimmed hat or bonnet. So every later person carries `fit`:
  `true` (drawn as the card says), `near` (the outline is right, something smaller is missing) or `stand-in` (a MAIN
  garment is not in the rig: a crowd or a far figure only, never a named person, never a close shot). Each thing that is
  only approximated is written on the casting card as a line that starts with `APPROX:`.

  | Period | true | near | stand-in | In plain words |
  |---|---|---|---|---|
  | Today, 2022 to 2026 | 100 % | 0 | 0 | jumpers, hoodies, straight jeans, white trainers. Ready for close shots |
  | Today, 2000 to 2021 | 39 % | 61 % | 0 | every grown person is near (the rig has one trouser cut; no face masks for 2020 and 2021); children are true |
  | Byzantium | 90 % | 10 % | 0 | tunics, shoulder bands, veiled women, bishops, monks, soldiers. Ready |
  | The medieval West | 74 % | 23 % | 3 % | tunics, gowns and veils, monks by order, nuns, a knight of 1066. No hose, no mitre |
  | The Reformation | 16 % | 50 % | 34 % | women, scholars, ministers, friars are near. A layman in doublet and breeches is a stand-in |
  | 1700 to 1900 | 22 % | 52 % | 26 % | women and clergy are near. A gentleman in a coat is a stand-in |
  | 1900 to 2000 | 13 % | 58 % | 29 % | from the 1950s on mostly near. A man in a suit is a stand-in |

  (Shares are of everyday people over every phase, age and class: `npx tsx tools/qa_cast.ts --say`. The same command lists
  what the rig lacks most often. That list is the order in which to build garments: a suit jacket with a collar first.)
- **Built for it in the rig, opt-in:** the look field `wimple` (white linen round the face and under the chin, inside a
  veil). It is what makes a nun a nun at a glance. The medieval period card had "a linen veil with a wimple" on its own
  list of things to build first.
- **Tried and dropped:** a monk's ring of hair made by joining the side hair with a band in the hair's colour. On dark
  hair it read as a fringe; on fair or grey hair it read as a gold or silver circlet on a friar. Monks keep the bald crown
  with hair at the sides, and the casting card says the ring is missing. Also tried for a woman's cap of 1500 to 1900:
  the Roman felt cap, the skullcap and a hair band in white. None read as a cap. The white head-cloth stays the stand-in.
- **No older person changed.** A finished video (Cana) casts its guests with this helper. Three fingerprints of 1,260
  people, 17 crowds and 200 rig bundles of the fifteen older eras are the same as before, and the self-test now checks
  them on every run.
- **The same waiting switch.** Women's hair, lashes and child bodies are item 6 on the decision page (the full cast). The
  later periods use them like the older eras do. There is nothing new to decide.
- **Looked at:** five proof pages, comp `CastSheetLate` (frames 0 to 4 = `CastSheet` pages 7 to 11): today, Byzantium, the
  medieval West and the Reformation, 1700 to 2000, and a close look at nuns, monks, more decades and young men's beards.

### The walk check (item 8)

It runs on every draft with a walker (`qa_all.py --comp`, the row "walk audit"), so a blind spot here is a blind spot in
every new video.

- **What was wrong.** (1) It followed a walker by his rig id. In a whole video the probe's browser tabs give the same
  person a different id from frame to frame, so his steps fell apart and were never measured: on the Daniel probe the id
  changed in 26 of 27 neighbouring steps and the check printed "nobody walks". (2) With the person followed, two older
  faults showed. A camera push-in on a man who stands still read as a slide of 3.4 px a frame (Daniel 18.5 s). And a
  walker who skates at one steady speed was taken for "the camera travels with this walker" and passed, with a camera
  that did not move (the bride in Nicholas at 18.4 s: "ok 0.40" on one probe, FAIL 9.54 on another probe of the same video).
- **What it does now.** One line each time a person is on screen, with the frames. Where the probe recorded the 3D camera,
  the floor point under a planted foot is found in one frame and its place in the next frame is worked out through that
  frame's camera: only what the foot does besides that is a slide. Shots drawn in 2D are measured as before.
  `--by-id` gives the check exactly as it was, to compare. `--steps` lists every step that slid. `--self-test` runs 18
  planted cases (each built from a small world: a camera, a body, two feet).
- **A run is not a walk.** Above about 2.4 m/s nobody can walk on this figure's legs (Froude number 1; the textbook
  limit, strong). Steps taken that fast are not judged as a slide. They get a RUN line, a warning, so somebody looks.
- **CARRIED: the decision I made.** This rig cannot plant a foot in depth. In a walk toward or away from the lens, and
  when a front-view walker is moved across the floor, the planted foot travels with the body. The check now says so in
  words. How bad is it? I looked at the real frames of the two Nicholas shots it names (the bride at 18.4 to 19.3 s, and
  Nicholas from behind at 31.0 to 31.4 s; both about 10 px a frame). Under a floor-length robe the feet are slivers at
  the hem, and I could not read a skate in either. So: **with the legs in view** (a short tunic, trousers) it is a FAIL,
  and the line says to frame the walk from the knees up or stage it side-on with the planned walk (the lesson of the
  Forgive rebuild). **Under a long robe**, seen from the front or from behind, it is a WARN that names the frame to look
  at. A robed figure that is moved while it does not walk at all (it glides) stays a FAIL, and so does a walker drawn
  side-on whose feet are dragged. For this the rig's probe now says what the legs wear (one probe-only field, `legs`).
  A probe file made before today does not say it; there a carried slide is a FAIL that asks for a new probe.
- **A swish pan is not judged.** While the floor itself streams through the picture faster than 40 px a frame nobody can
  see a foot slide, so those steps are left out and counted in a note.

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
   "grown" proportions on one video. No to Pro Look: I measured it on six of your shots. Its shading shades people a
   second time, now that every new video has the light plan. Only a slightly heavier outer line is left of it, and that
   is too small to be worth slower renders. A yes only changes NEW videos.
7. Four new checks run on every draft: a body tipped like a board, a kneeling body that is a box, a closed hand with
   nothing in it, a man drawn wrongly from behind. Two new numbers: how long a person's two arms are mirror images, and
   how long he looks at the viewer while someone stands beside him.
8. The checks found small leftovers in two finished videos (for example a thumb on the outer side of a hanging hand seen
   from behind, in Nicholas). I did not touch finished videos. The list is in section 3 (f).
9. I prepared 128 small changes to the eight people skills, and one page to walk on every draft (the people card). The
   coordinator has installed them. Eight more small changes for the newest pieces wait the same way.
10. New since the morning: people of later times. The cast helper could only make people up to about the year 500. It
    now also makes people of Byzantium, the Middle Ages, the Reformation, 1700 to 1900, the 1900s and today. People of
    today and of Byzantium are ready for any shot. For the times between, the helper says on each person's card when a
    garment is only a stand-in (our figures have no coat, collar or hat yet), so nobody is passed off as right.
11. Also new: a kneeling person in a robe is now a drawn lap in his own cloth everywhere (it used to be a squashed box in
    story poses), a slow solemn walk for a procession or a burial, and a nun's white linen round the face.
12. One check was blind and is fixed: the check that looks for sliding feet. In a whole video it lost track of people
    and said "nobody walks". It now follows each person, takes the camera's own movement out, and says in plain words
    when feet are carried along with the body. On your Nicholas video it finds three such moments. I looked at them:
    under the long robes they do not show. With bare legs they would, and the check then fails the draft.
13. Not proven: nobody has watched any of this in a video, and three of the four new looks are small in finished shots.
    Whether people watch longer because of it, only an upload can say.

**You decide:** yes or no for each of the twelve (which one for 1 and 7).

---

## 2. FILES

All new behaviour is opt-in. Defaults draw the same pixels as before.

### Changed

| File | What |
|---|---|
| `src/characters/Person.tsx` | three opt-in looks read from the style (`gazeLook: 'read'`, `shoeLook: 'formed'`, `limbLook: 'formed'`); the probe now records where the scene aims the eyes (`lx`, `ly`, `gaze`), the rear beard (`brear`) and mirrored hands (`mirL`, `mirR`) |
| `src/engine/Lampstand.tsx` | `<LampstandStyle gaze shoes limbs rest>`; `<LampRig rest>`; `LampstandPreviewContext` (turn any switch on from OUTSIDE a finished shot, for pictures only); `LAMPSTAND_PEOPLE2`; four new entries P1 to P4 in `LAMPSTAND_PENDING` |
| `src/Root.tsx` | only my own lines: three imports and three `<Composition>` entries (`PeopleUpgradeSheet`, one page per 100 frames; `PeopleDecisionShots`; second round `CastSheetLate`). In the second round the working copy also held lines of the worlds session; I committed my four lines alone (`99c1db4`) and left theirs for them |
| `tools/qa_rig.mjs` | four new WARN rows: BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW. Second round: EVERY row, old and new, follows a person by seed and robe, not by rig id (`--by-id` = the old way); `--jumps` keeps its exit code; self-test 40 cases |
| `tools/qa_acting.py` | two new rows: A5 twin arms, A6 eyes on the lens beside someone; self-test 17 cases |
| second round: `src/characters/Person.tsx` | one more opt-in look field, `wimple` (white linen round the face inside a veil) |
| second round: `src/characters/Casting.ts` | `era` may be one of six later period cards; `year`, `order`, `church`; roles monk, nun, clergy, bishop, soldier; peoples european, eastAsian, southAsian; each later person carries `fit`, `approx`, `source`; `castCrowd` takes a list of peoples |
| second round: `src/characters/CastSheet.tsx` | pages 7 to 11 (the later periods) and the comp `CastSheetLate` (one page per frame) |
| second round: `src/engine/ProLook.tsx` | `ink.crisp` (a hard-edged outer line), the preset `PRO_LOOK_CRISP` (the outer line alone), and the fix for the pale plate under a figure on a dark floor |
| second round: `src/engine/BodyActions.tsx` | `kneelSoft="dressed"`: the drawn lap in the person's own cloth |
| second round: `src/engine/acting/StoryStage.tsx`, `src/engine/motion/Transitions.tsx`, `src/engine/contact/TouchStage.tsx` | `kneelSoft` passed through `StoryScene`, `FloorActor`, `TouchScene`, `TouchActor` |
| second round: `src/engine/motion/Locomotion.ts` | one new walking mood, `solemn` |
| second round: `tools/qa_cast.ts`, `tools/qa_locomotion.ts` | 84 checks (was 35) and 49 checks (was 48) |
| second round: `tools/qa_walk.ts` | follows the person, one line each time he is on screen; takes the recorded camera out exactly on a 3D set; RUN and CARRIED lines; `--by-id` (the old way), `--steps`, `--self-test` (18 planted cases) |
| second round: `src/characters/Person.tsx` (probe data only) | the feet report says what the legs wear: `legs: 'bare' | 'trousers' | 'robe'` |
| second round: `tools/qa_rig.mjs` | a kneeling person's second arms piece is paired with the person (no false TWIN-POSE); self-test 41 cases |
| second round: `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | page 7: the rig's own `pose="kneel"` beside the drawn lap (eight pages now) |
| second round: `04_skill_fixes/check_people_fixes.py`, `R_round2.fix.txt`, `C_card.fix.txt`, `00_README.md` | two more skill changes (how to read the walk check) and one more card line; the check fails on an unclosed change block |
| second round: `docs/decisions/PENDING_SWITCHES.md`, `docs/decisions/make_decision_sheets.py` | item 2 (Pro Look) rewritten with what was measured; its picture rebuilt |

### New

| File | What |
|---|---|
| `src/engine/motion/RestAttitudes.ts` | three ways free arms rest (hang, a hand at the belt, a hand in the fold of the mantle), chosen by seed, never twins, held 12 to 20 s, changed with one slow eased move; holy figures only hang |
| `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | test sheet, eight pages: each new look, today against with the switch (pages 0 to 7 are frames 0, 100, ... 700; page 5 is the eye look under a smile, page 6 the kneeling lap: today, first build, in the person's own cloth; page 7 the rig's own kneel beside the lap) |
| `src/sheets/toptier/people/decisionShots.ts` | the list of 70 stills for the decision page and the Pro Look comparison (frame N = entry N) |
| second round: `src/characters/CastingLate.ts` | the dress rules of the six later periods, each line with the period card's own letter and a word of the card that backs it |
| second round: `docs/research/TOPTIER_2026-12/04_skill_fixes/R_round2.fix.txt` | seven small skill changes for the second round (not applied) |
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

Second round: `5f2232e` the skill changes also as whole files · `9893498` Pro Look made fair to judge, the decision page ·
`6397c43` the rig audit follows the person · `3abdd0b` the kneeling lap everywhere, in the person's own cloth · `cd9a566`
the cast after the year 500, the wimple, the proof pages · `bd5730d` the solemn walk · `99c1db4` my four lines of
`src/Root.tsx` · `256a8a0` the probe says what the legs wear · `26d6a32` the walk check · `ca4fa2f` a kneeling man is one
person in the rig audit · `41a208b` test sheet page 7 · `c78e101` the skill text of the second round as a checked
package · and the commit that holds this page.

First round:

`8865873` first hand-over · `5633ad5` the four looks, the preview switch, the diagnosis · `5754a09` rest attitudes held 12 to 20 s,
the new check rows · `16c6e87` the eye look fades out under a lowered lid · `e8ebf2b` research, people card, decision page,
prepared skill changes · `a391301` the lid that follows a look down fades the same way · `dd90783` the eye look fades out as
the eye closes from either lid, and the sixth test page · `ab7414a` the check rows refined on real videos, the final decision
page and its picture builder, the measured results · and the commit that holds this page.

---

## 3. FOR THE COORDINATOR (paste-ready)

### (a) One block for `CLAUDE.md` (13 lines)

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
#   people skills took 128 changes from this task (installed 2026-12-24); eight more wait in docs/research/TOPTIER_2026-12/04_skill_fixes/
#   (`check_people_fixes.py --check`). Sheet: comp `PeopleUpgradeSheet` (eight pages, one per 100 frames). Limits: 04_HANDOVER.md.
```

### (a2) A second block for `CLAUDE.md`, for the second round (19 lines)

```
#   PEOPLE, SECOND PASS (top-tier task 4, 2026-12-24, all opt-in): (1) PEOPLE AFTER THE YEAR 500: `castPerson` / `castCrowd` also take the six
#   later period cards as `era` ('byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' | 'today') with `year` (the card's phase),
#   `order` (a monk's or nun's order), `church`, the roles monk / nun / clergy / bishop / soldier and the peoples european / eastAsian /
#   southAsian (src/characters/CastingLate.ts; every dress line keeps the period card's own letter A / B / C). READ `p.fit` BEFORE A CLOSE
#   SHOT: 'true' = drawn as the card says; 'near' = the outline is right; 'stand-in' = a MAIN garment is not in the rig (no coat, collar,
#   breeches, hose or brimmed hat): a crowd or a far figure only, never a named person. Each approximation is a line `APPROX:` on the casting
#   card (`p.card`). Today (2022 on) and Byzantium need no stand-in; a layman in a doublet, a coat or a suit (1500 to 1950) always is one.
#   What to build first: `npx tsx tools/qa_cast.ts --say` (84 checks). Proof pages: comp `CastSheetLate` (frames 0 to 4). A nun takes the look
#   field `wimple`. (2) A KNEELING ROBE is `kneelSoft="dressed"` (a drawn lap in the person's own cloth) on `<BodyActor>`, `<StoryScene>`,
#   `<FloorActor>`, `<TouchScene>`. (3) A PROCESSION OR A BURIAL walks `style: 'solemn'` (under half a metre a second the arms do not swing).
#   (4) `qa_rig.mjs` follows the PERSON (seed and robe) in every row; `--by-id` is the old way. (5) PRO LOOK: its shading shades a second time
#   over the light plan and is no longer offered; only `<ProLook {...PRO_LOOK_CRISP}>` (a heavier outer line) is left, OFF, advice no.
#   (6) THE WALK CHECK (`npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`; self-test `--self-test`, 18 planted cases) prints one line each
#   time a PERSON is on screen and, on a 3D set, takes the recorded camera out exactly (a push-in on a man who stands is no slide; a skate
#   under a travelling camera is found). Three things it can say: CARRIED = the planted foot travels with the body (this rig cannot plant a
#   foot in depth: a walk toward or away from the lens, or a front-view walker moved across the floor): with the legs in view a FAIL (frame
#   from the knees up, or stage it side-on with the planned walk), under a long robe a WARN (look at the hem at the frame it names); RUN =
#   faster than anyone can walk (about 2.4 m/s): the feet are not judged, a run needs its own drawing or the feet out of the picture; a
#   slide with neither word = the plain skate (the step cycle and the travel disagree: use `planRoute`). `--steps` lists the steps,
#   `--by-id` is the check as it was. (7) A man who kneels with the drawn lap is ONE figure in the rig audit (41 self-test cases).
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

1. **`.claude/skills/`, the eight people skills.** The first 128 changes are INSTALLED (the coordinator, `d2b5519`).
   ROUND TWO waits: seven small changes in `04_skill_fixes/R_round2.fix.txt` (the kneeling lap in the person's own cloth,
   the solemn walk in two places, how to read the walk check in two places, what is left of Pro Look and what was
   measured) and two changed lines of the people card (`C_card.fix.txt`).
   `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` prints
   `SKILL FIXES: PASS 135 changes in 23 files ...: 8 to apply, 127 already in place; 0 do not fit` and
   `STAGED TREE skills/: IN STEP, 23 files`. To install: copy the five files of `04_skill_fixes/skills/` that differ from
   the live ones over `.claude/skills/` (animation-physics `SKILL.md`, `references/03_LOCOMOTION_FALLS_LIFTING.md` and
   `references/PEOPLE_CARD.md`; motion-lab `SKILL.md`; pro-look `SKILL.md`; the tree is today's live files with the eight
   changes made, nothing else), or run the same script with `--apply`. I did not try to write under `.claude/` again. My checker crashed for a while this morning because
   the shared tool `tools/apply_skill_fixes.py` gained a third return value; it now reads both forms and knows the
   installed state.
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
   And one paragraph for the same file, for the second round:

   ```
   WHO A ROW IS ABOUT (2026-12-24). Every row follows a PERSON (the seed and the robe colour), not the rig id: in some videos the id of the
   same person changes between frames (the furnace: in 680 of 1,155 neighbouring frame pairs), and a held fault was cut into pieces too short
   to report. So a fault that is held is now ONE row with its true length, and a few rows are new or longer than in an old report.
   `node tools/qa_rig.mjs <probe> --by-id` gives the old way, to compare an old report line for line.
   A man who kneels with the drawn lap (`kneelSoft`) is ONE figure: his arms are drawn a second time over the lap, and until 2026-12-24
   that second piece was counted as another person ("2 of 2 people hold the same arm pose" on one kneeling man).
   ```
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

8. **`.claude/skills/object-truth/references/CASTING_PROTOCOL.md` (not mine), one paragraph:**

   ```
   PEOPLE AFTER THE YEAR 500 (2026-12-24). The cast helper also dresses people from the six later period cards:
   castPerson({era: 'medieval_west', year: 1230, sex: 'm', age: 40, role: 'monk', order: 'franciscan', seed: 3}). Read the person's `fit` first.
   'true' and 'near' may come close to the camera. 'stand-in' means a main garment is not in the rig: keep that person in a crowd or far away,
   and build the garment before a close shot. The casting card (p.card) gives every line with the period card's letter, and every
   approximation as a line that starts with APPROX.
   ```
9. **Task 5 (`worlds`), `src/engine/world/Crowd.ts`.** `planCrowd` takes `era?: EraKey` (line 89), so a planned crowd of
   today's people or of Byzantium is refused by the type check. Ask, three small things: accept `CastEra` (exported by
   `src/characters/Casting.ts`); pass a `year` through to `castPerson` in `bodyFor`; and when the era is a later period,
   leave out the Judean lore figures that `bodyFor` can mix in. I did not edit that file: it is not mine.

10. **Type-check the tool scripts by themselves** (a line for `CLAUDE.md` or the checklist, your choice).
    `npx tsc --noEmit -p .` covers `src/` only, so a tool under `tools/` can read a field that does not exist and still
    run: my new solemn-walk check did (`so.t1`; the route has `tEnd`), sampled at no time at all and passed for the wrong
    reason. The command that found it:

    ```
    npx tsc --noEmit --target ES2020 --module ES2020 --moduleResolution bundler --jsx react-jsx --strict --esModuleInterop --skipLibCheck --resolveJsonModule --types node tools/<file>.ts
    ```

    Run on my eleven TypeScript tools: that one real error, one harmless typing gap, both fixed. I did not run it on the
    tools of other sessions.
11. **The camera standard's worked example (`src/engine/camera/SixShotTest.tsx`, not mine).** Its walker is a fisherman
    in a short tunic who is led toward the lens. His planted feet travel with his body: 3.1 px a frame at 16.8 to 17.6 s
    and 1.2 to 1.3 px a frame in two other shots (the new walk check, on the saved probe). The rule of 2026-12-20 already
    says to frame a walk toward the lens from the knees up; the example that every new scene copies does not. Ask the
    owner of that file: frame those shots from the knees up, or give the walker a long robe.
12. **`tools/qa_all.py` (not mine): nothing to change.** The row "walk audit" runs the same command. Know only that a
    draft with a bare-legged walk toward the lens now FAILS that row with the word CARRIED, where it used to pass or
    print nothing. That is intended.

### (f) Found by the new checks in finished videos, NOT fixed (finished videos are not changed)

| Video | Where | What |
|---|---|---|
| Nicholas v5 | 31.0 to 34.8 s, the father from behind | his hanging hand is a front-view hand: the thumb is on the outer side (the fault of v3, fixed then on the reaching hand only) |
| Nicholas v5 | 14.2 to 17.8 s, the hooded Nicholas from behind | his hands have no `mirror` (small on screen) |
| The furnace v4 | 2.3 to 3.0 s and 22.2 to 25.0 s, the soldiers from behind | raised palms are front-view hands; a bare jaw under the helmet on men who are bearded from the front |
| The furnace v4 | 12.5 to 15.3 s, the three friends from behind | hands with no `mirror` (small: 92 px across the shoulders) |
| The furnace v4 | 22.2 to 24.5 s | the soldier's shovel is drawn by the scene, not passed with `hold`: the fingers do not wrap it |
| The furnace v4, Cana v5 | whole video | a person's two arms are mirror images for 73 % and 55 % of screen time |
| Nicholas v5 | 18.4 to 19.3 s, the bride walks in the lane | the walk check, second round: her planted feet travel with her body, about 10 px a frame (a front-view walker moved across the floor). I looked: under her long robe, partly behind the caption, it does not read as a skate |
| Nicholas v5 | 31.0 to 31.4 s, Nicholas from behind | the same, about 10 px a frame, followed by the camera. I looked: not readable under the robe |
| Nicholas v5 | 29.6 to 30.2 s, the father bursts out of the door | he moves at about 5 m/s on walking feet: a run drawn as a walk, for half a second, past the lens |
| Moment v3.1 | 22.4 to 24.9 s, the thief goes in | the step cycle runs while the body eases in and out (3.6 px a frame at the start), and he moves at up to 3.6 m/s in depth. The old check failed this shot too |
| Daniel | 18.5 to 19.4 s and 29.3 to 31.1 s | small slides of 0.9 and 1.3 px a frame (warnings). The old check saw nobody walk in this video |

---

## 4. RULES THAT LOSE

Nothing was changed silently. In the prepared package every losing line gets a pointer in front of it (89 pointers). A rule
the owner gave himself is marked SEE ALSO, never REPLACED.

### From the new evidence (full table: `04_PEOPLE_RESEARCH.md` section 3)

| Rule today | Which should win |
|---|---|
| "a weight shift every 4 to 6 s" | BOTH, with exact words: the small sway stays; a change of the supporting leg is about every 30 s |
| "start each joint later than the one above: 0, +2, +4, +6 frames" (the owner's rule) | BOTH: keep the stagger; add one leading part and one in-between pose that is not halfway |
| Pro Look shades figures and thickens the OUTER line | DECIDED BY MEASURING (section 0, item 2): the shading loses to the light plan and is no longer offered; the outer line alone is left, hard-edged, OFF, advice no |
| a look is given with the eyes (`lookX`) | THE EVIDENCE: a look that matters is a head turn |
| a walk always swings the arms against the legs | THE EVIDENCE, for solemn walks under about 0.5 m/s only; BUILT in the second round as the walking mood `solemn` |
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
| `npx tsc --noEmit -p .` on the final tree | 0 errors. Ten runs in the first round. Second round: after every edit to a file under `src/`, the last at 09:11 PST (nothing under `src/` was edited after it) |
| `GL=angle node tools/qa_golden.mjs` | `RESULT: PASS` five times in the first round. Second round: PASS at 08:40 PST (85 identical, 3 of them within rounding noise, 0 changed, 2 skipped) after every shared-file edit of the round, and PASS at 09:21 PST (85 identical, 2 within rounding noise, 0 changed, 2 skipped) after the last rig edit, the probe field. The 2 skipped are stills of a video whose picture files are not on this PC |
| My tool scripts type-checked by themselves | 0 errors in `qa_walk.ts`, `qa_locomotion.ts`, `qa_cast.ts` after the fixes (section 3 e 10 says what it found) |
| `node tools/qa_rig.mjs --self-test` | PASS, 41 of 41 cases (36 in the first round) |
| `npx tsx tools/qa_walk.ts --self-test` | PASS, 18 of 18 planted cases (new) |
| `npx tsx tools/qa_cast.ts` | ALL PASS, 84 checks (35 before); the three fingerprints of the older eras unchanged |
| `npx tsx tools/qa_locomotion.ts` | ALL PASS, 49 checks (48 before) |
| `python tools/qa_acting.py --self-test` | PASS, 17 of 17 planted cases |
| `python docs/decisions/make_decision_sheets.py --self-test` | PASS |
| `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` | PASS, 135 changes in 23 files: 8 to apply, 127 already in place, 0 do not fit; the staged tree is in step. A change block without its END line is caught (planted: FAIL, exit 1). This session wrote nothing under `.claude/` |
| Old audit results unchanged, first round | the audit as it was before this task against the new one, on 32 probes in `out/qa` (and seven word-kit pages one edit earlier): no old line lost, the same exit codes |
| The rig audit by person, old against new | 42 probes: 35 reports identical; FAIL 36 to 35, findings 203 to 200 (held faults became one row with their true length) |
| A kneeling man is one person, old against new | 42 probes: 38 reports identical; 4 changed (two Nicholas probes, two pages of the touch test) and lost only the false TWIN-POSE row or its figure count; every exit code the same |
| The walk check, old against new | 13 probes with walkers: 7 identical line by line (the Forgive king rebuild, the Goliath re-cut, both hero-moment tests, two pages of the touch test, the stride test); 6 differ and each was read: the table below |
| The new probe field, end to end | a fresh probe of Nicholas frames 495 to 948 with today's rig: all three walkers report `legs: robe`; the walk check prints two WARN lines with CARRIED, one ok and one RUN, exit 0. The old way on the same probe: two lines, both ok |
| Sheets and stills LOOKED AT | all eight pages of `PeopleUpgradeSheet` (pages 6 and 7 in the second round); the five pages of `CastSheetLate`; all thirteen decision pictures at full size, the Pro Look picture again after it was rebuilt; both clips, frame by frame at the moments that differ most; the real frames of the Nicholas walks the walk check names |
| The last eye fix changed no decision picture | the twelve decision stills that have the eye look on, before and after it: 0 pixels differ |

### The walk check, old against new, on the six probes that differ

| Probe | The old way | The new way | Why |
|---|---|---|---|
| Daniel | nobody walks | two lines, WARN 0.86 and WARN 1.32 px a frame | the rig id changed in 26 of 27 neighbouring steps |
| Moment | FAIL 3.73 | FAIL 3.56 and a RUN line (15 steps at up to 3.6 m/s) | the same fault, now measured against the floor |
| Nicholas, old probe (every 5 frames) | FAIL 9.54 and ok 0.26 | FAIL 9.58 with CARRIED and ok 0.46 | an old probe does not say what the legs wear, so the carried slide stays a FAIL that asks for a new probe |
| Nicholas, old probe (every 3 frames) | three lines, all ok | four lines: two FAIL with CARRIED, one ok, one RUN | the old way took the bride's slide for camera travel and lost Nicholas and the father where their ids changed |
| Nicholas, new probe (frames 495 to 948) | two lines, both ok | four lines: two WARN with CARRIED, one ok, one RUN; exit 0 | the same shots; the probe now says the legs are under robes |
| The six-shot camera test | six lines, three of them 21 to 206 px a frame | four lines: FAIL 3.06 with CARRIED, WARN 1.22, WARN 1.27, ok 0.11 | the old numbers were cuts and a swish pan measured as slides; the FAIL that is left is real (section 3 e 11) |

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

- **The first 128 skill changes are installed; round two is not.** Five small changes and one line of the people card
  wait in `04_skill_fixes/` (section 3 e 1). Until they are in, the skills do not name `kneelSoft="dressed"`, the solemn
  walk or what was measured about Pro Look.
- **The later-period people were looked at as still figures on five pages, front view, standing.** Nobody has seen one
  walk, turn, kneel or stand in a set. The wimple is a front-view drawing: I did not look at it on a turned head.
- **In four of the six later periods many people are stand-ins.** A layman of 1500 to 1950 has a coat, a collar, breeches
  or a suit that the rig cannot draw. He is dressed in the nearest thing and says so. That is honest, and it is not a
  costume: build the garment before such a person comes close (the order: `npx tsx tools/qa_cast.ts --say`).
- **Colours, skin and hair of the later periods are our choice.** The period cards give colour words and no values, and
  say nothing about what the people looked like. Each such line is marked [C] on the casting card.
- **The planned crowd cannot take a later period yet** (`planCrowd` in the worlds session's file takes the older eras
  only, and can mix in Judean figures: section 3 e 9). `castCrowd` can, and its people can be placed by hand.
- **`kneelSoft="dressed"` was looked at in the held pose only** (five looks, one page), not while the body goes down.
- **The solemn walk is proven by numbers only** (speed, arm swing, no foot slide in the self-test). I did not render it.
- **The heavier outer line of Pro Look was judged on six stills,** not in motion.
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
- **KNEEL-BOX does not look at a kneel made with `pose="kneel"`**, the rig's own pool. I looked at that drawing in the
  second round (test sheet page 7): it is not a box, so that is right. It is plain cloth below the hips, though, and no
  check says so.
- **The walk check measures only the sideways part of a slide** (as before). A foot that slides straight toward or away
  from the lens moves little in the picture and is not counted; what the eye sees there is the body growing while the
  feet stay under it, which the CARRIED line names when the body also drifts sideways.
- **The walk check's robe allowance rests on three shots of one video** (Nicholas: the bride, Nicholas from behind, the
  father). I judged stills and neighbouring frames, not the shots playing. If a robed walk toward the lens ever reads as
  skating, change one line of `tools/qa_walk.ts` (`excused`) and the self-test case g.
- **In a shot drawn in 2D the walk check still cannot tell a steady skate on every step from a travelling camera.** There
  is no camera record to take out. It is measured as before.
- **A cut between two shots that show the same person at almost the same place with almost the same camera** is read as
  one shot by the walk check, and a one-step punch-in is read as a cut. Neither came up in thirteen probes.
- **Fixed in the second round: rig ids are not stable between the frames of a probe** (the furnace: the same person's id
  changed in 680 of 1,155 neighbouring frame pairs). Every row now follows the person by seed and robe. Old results
  changed a little, as expected (section 6); `--by-id` gives the old way.
- **Fixed in the second round: an old row had a false alarm.** A man who kneels with the drawn lap was counted as two
  people (his arms are drawn a second time over the lap), so TWIN-POSE fired on one man (Nicholas 19.9 to 20.9 s).
- **Goliath does not draw its people through the one switch,** so none of the looks can be previewed inside it.
- **`mediapipe` is not installed on this PC,** so the act-it-out tool (`tools/ref_motion.py`) cannot run here.
- **Nothing here is proven to hold viewers.**

**What I would do next, in this order**

Done in the second round: Pro Look made fair to judge, the solemn walk, the person key for every audit row, the walk
check, the kneeling pool looked at.

Why I stopped here: what is left below either needs the owner's yes first (1), or is for periods and shots that no
planned video has yet (2 to 4). None of it would change the next video.

1. After the owner's yes or no: move each approved entry in `src/engine/Lampstand.tsx`, pin finished videos, golden PASS.
2. Garments for the later periods, in the order the cast self-test prints: a jacket or coat front with a collar over the
   trousers figure (it turns the suits of 1800 to 2000, the coats and the clerical collar from stand-in to near); knee
   breeches with stockings (a coloured lower leg) for men of 1500 to 1800; a brimmed hat and a close cap as head shapes; a
   second, narrow trouser cut for 2005 to 2019; a real ring of hair for a tonsure.
3. The listener in `conversation()`: repeat the speaker's big head move smaller about 18 frames later, and a small nod
   about a fifth of the time (the research is strong). Not built: no video uses the conversation planner yet, so it
   would change no video. Build it with the first video that does.
4. The mouth filter: no shape shorter than 3 frames, and the mouth stays open 2 to 3 frames after a phrase. Not built
   for the same reason: it changes pictures only where a person speaks his own words in a close shot, and I had no
   finished shot to judge it on.
5. If a striped, patterned or bordered person must kneel with the rig's own `pose="kneel"`: draw the pool in the
   person's cloth too, opt-in, as the lap now is. Today the answer is to use the lap.
