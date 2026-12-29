# Is the camera score worth anything? (check of `tools/qa_cine.py draft`, 2026-12-28, two runs)

## The answer in ten lines

1. **As a judge: still no. As a measuring tool: now yes, with care.** After the mends it says so itself: "MEASURED ONLY", no verdict, no score out of 100.
2. The worst harm is gone. No old flat video gets a PASS any more, and a video without a probe is no longer ranked against one with a probe.
3. **Better:** close faces. The first run found none in five videos. Now it finds 23 of the 28 that are really there.
4. **Better:** walking people and moving hands are no longer read as the camera, where the probe has a camera.
5. **Partly better:** cuts. Missed cuts fell from 66 to 45 of 392. The Goliath re-cut went from 8 missed to 0. Nicholas still misses the same 5.
6. **Still wrong, mend first:** a probe with people but no camera (both Goliath videos) turns every camera move into "creeping": 0 real moves, where the audit saw 12.
7. **Still wrong, mend second:** a shot with no person in it loses its 3D camera. That hits 12 shots in sin, 3 in Moment, 1 in Cana.
8. The owner's pairs: bad and mended shots now come out EQUAL in all three. None is the wrong way round. None is told apart.
9. The Forgive rebuild: 9.0 against 8.1 of 10 points. That is only shot lengths. The clear lead of the first run (76 against 51) is gone, and rightly: it was not earned.
10. **A picture measurement will never see** whether the thing is in view, sharp, led up to or understood. `plan` mode was not tested in either run.

# AFTER THE MENDS (second run)

**How.** The mended tool (file of 16:24, the same file from start to end), always without saving. 26 videos and 15 short stretches. Same true cuts, same code list, same audit numbers as in the first run. Causes were looked up in the probe files, and faces in stills. Raw output: `out/cine_check/run2/`. Nothing crashed.

## 1. Cuts

| Video | True cuts | Missed: first run | Missed now | Extra now |
|---|---|---|---|---|
| goliath re-cut | 24 | 8 | **0** | 1 |
| goliath v3 | 23 | 5 | 1 | 2 |
| furnace | 21 | 1 | 0 | 3 |
| baptism | 16 | 2 | 1 | 1 |
| daniel | 14 | 0 | 0 | 0 |
| cana | 17 | 1 | 1 | 0 |
| moment | 15 | 1 | 1 | 3 |
| trinity | 14 | 1 | 1 | 1 |
| **nicholas** | 28 | 5 | **5** | 1 |
| goliath v2 (no probe) | 18 | 8 | 7 | 3 |
| all 20 videos with a code list | 392 | 66 | **45** | 31 (was 26) |

Sin finds 44 shots (audit 45, first run 39). Faith finds 31 (audit 31, first run 30). They have no code list, so only the counts are compared.

**Why Nicholas still misses five:**
- 0:25.6 and 0:26.6 (night 1, 2, 3): the camera jumps 1.0 m and the lens changes by exactly 6. The limits are "more than 1.2 m" and "more than 6".
- 0:31.5: a jump of 0.8 m, also under the limit.
- 0:35.4: the camera reader DOES find it, but writes it down at 35.5 s. The probe has one frame in three, and the tool only accepts a cut within one frame.
- 0:30.3: the probe has the camera there, but no person entry, so the tool does not look (fault B below).

**What a missed cut still does:** Nicholas 0:34.8 reads "pan 206 %, the camera travels 8.8 m". Baptism 0:17.5 reads "travels 3.7 m". Both are two shots read as one.

**Extra cuts** are flashes and flares (Goliath 0:40.9, furnace 0:02.6), a card that goes away (Nicholas 0:44.0), a figure who fades in (Moment 0:32.4).

## 2. Close faces

| | Code list | Found: first run | Found now |
|---|---|---|---|
| nicholas | 9 | 0 | 6 |
| furnace | 7 | 0 | 5 |
| cana | 5 | 0 | 5 |
| moment | 6 | 0 | 6 |
| daniel | 4 | 0 | 1 |

- **Daniel is right now, and the list was wrong.** Three of its four are the BACK of a head (0:11.4, 0:22.5, 0:33.4). So 28 real faces, 23 found.
- **Four real faces are missed for one reason.** The tool looks only at the LARGEST head. In an over-the-shoulder shot that is the back of the near person. Furnace 0:38.8 and 0:41.9, Nicholas 0:32.1 and 0:37.4: the front faces are 565 to 658 px, over the tool's own limit of 560. The fifth is lost in a missed cut (0:25.6).
- The extra faces I looked at are real faces (baptism 0:20.9 and 0:24.1, Daniel 0:25).
- **Sin is mended.** It now names three faces, and all three are faces (0:03.7, 1:26.9, 1:37.9). No fruit, no branch.

## 3. People walking, hands moving

- **Nicholas 0:29.6: mended.** The father walks at us. First run: "push in 61 %". Now: "drift 2.4 %, the camera travels 9 cm". The next shot, where the camera really follows his feet for 2.5 m, is still lost with its missed cut.
- **Sin: mended.** The fruit, the page, the hand's shadow and the still shadow are now "motion in a flat shot", not a camera move. Four of the six moves it lists are the real sideways moves of 0.7 to 1.3 m.
- **Faith 0:42.4: mended** (the hands and the bread).
- **Without a probe nothing changed.** People and flashes still count as the camera there. The shake in Goliath's hit is still called a "tilt 41 %".

## 4. Does held plus creeping still follow the audit?

| | Audit | First run | Now | Real moves: audit / first / now |
|---|---|---|---|---|
| faith | 92 % | 81 % | 89 % | 2 / 4 / 4 |
| sin | 82 % | 78 % | 85 % | 8 / 7 / 6 |
| baptism | 83 % | 84 % | **58 %** | 2 / 2 / 6 |
| nicholas | 59 % | 36 % | 37 % | 10 / 13 / 15 |
| furnace | 66 % | 47 % | 46 % | 7 / 11 / 12 |
| goliath re-cut, no probe | 51 % | 35 % | 69 % | 12 / 9 / 7 |
| goliath re-cut, with its probe | 51 % | - | **100 %** | 12 / - / **0** |

- **Five videos with a true camera in the probe: yes, as well as before.** Agreement 0.90 in both runs.
- **All six: no.** It falls from 0.94 to 0.54, and to 0.09 when Goliath's probe is given. Goliath is the whole reason: its probe has no camera.
- **The 0.94 of the first run was partly luck.** Goliath's 35 % came from missed cuts. With the true cuts the first tool gave 68 %.
- Baptism fell because four slow pushes now measure 6.2 to 7.3 %, just over the 6 % line. The camera reader and the audit do not use quite the same sum. Treat 5 to 8 % as "a small move", not as a fact.

## 5. The owner's shots again (Job 3)

"No probe" = both sides on the same 10 points. "Probe" = both sides on the same 60.

| Pair | Bad | Mended | Told apart? |
|---|---|---|---|
| Faith, the door, 0:57 (no probe) | 5 of 10; held 1.4 % | 5 of 10; held 0.7 % | no |
| Goliath, the brook, 0:22.5 (no probe) | 7 of 10; drift 3.6 % | 7 of 10; drift 3.6 % | no |
| Goliath, the hit, 0:40 (no probe) | 7 of 10 | 7 of 10 | no |
| Goliath, the hit (probe) | 47 of 60 | 47 of 60 | no |

- **The wrong-way-round result is gone** (it was 79 for the bad hit, 71 for the mended one).
- **The daughters' shot he likes:** still read rightly: a pan of 2.5 s from high up, 32 degrees down, four people in it. 50 of 60 for the stretch. One liked shot still makes no rule.
- **Moment v3.1, where he missed "depth":** it still gets 12.5 of 15 for depth (15 before). It counts a camera that travels a metre and heads of different sizes. He meant something else. Do not read this number as "the video has depth".

## 6. The Forgive rebuild again (Job 4)

The same twelve seconds, 15.9 to 27.9 s of the published video.

| | Points | Shots |
|---|---|---|
| Published (`king_old.mp4`) | 8.1 of 10 | 6 |
| **Rebuilt** (`king_new.mp4`) | **9.0 of 10** | 4 |
| Published, cut from `forgive_v10.mp4` | 8.2 of 10 | 6 |
| Rebuilt with its probe (nothing to compare it with) | 46 of 60 | 4 |

- Higher, but only because its shot lengths differ more. **Call it no result.** The brief's test cannot be met by measuring a picture. It needs a camera plan for both versions.
- With the probe the tool says "only 1 shot size". That is wrong. The wide hall is called a medium close shot, because the back of the king's head in the corner (759 px) is the largest head. The servant is 315 px.

## 7. What is still wrong, in the order to mend

| | Fault | Where to see it | The likely mend (not tried) |
|---|---|---|---|
| **A** | A probe with people but no camera marks ALL shots flat, so all moves become "drift" | Goliath v3 and re-cut: 0 real moves | If the probe has no camera at all, keep its people but take the moves from the picture, and say so |
| **B** | Cameras are read only on frames where the probe also lists a person. A shot with nobody in it becomes "INSERT, flat" | sin 12 shots (the path at 0:30.4 has a real camera), Moment 3, Cana 1 | Use the frames of both lists together |
| **C** | Cut limits: "over 1.2 m", "over 6", and one frame of slack | Nicholas, all five | Accept a jump up to three frames away; judge a jump against the frames beside it |
| **D** | Size and face come from the largest head, also when it is a back | furnace, Nicholas, the Forgive hall | Take the largest FRONT head; call the near back a foreground |
| **E** | `--json` still gives "score 70" for 7 of 10 points with no plan, and the saved file uses the same number | any draft without a plan | Give no score there, only the points |
| **F** | A stretch that starts just before a cut glues the two shots | faith 54 to 60 s with probe: "push in 333 %" | Begin a stretch on a cut, or drop the first piece |
| **G** | Rhythm separates nothing: 14 of 18 videos without a probe get exactly 9 of 10, the other 4 get 7 | all | Print the lengths, give no points |

The "LOOK, the camera looks down on a person" notes work. They name baptism 0:12.4 (Jesus), Nicholas 0:14.1 and Moment 0:16.1 and 0:18.1 (Paul). They do not say WHO it is, so a person must look.

## 8. How to use it now

- **Yes:** the shot list as places to look; how long the picture stands; how many close faces; which planned moves were never made. (The last was not tested: no video has a plan.)
- **Only between two cuts of the SAME video, with the same kind of probe on both sides.**
- **No:** as a gate, as a grade, or to say one video is filmed better than another.
- **Never from a picture:** is the thing in view, is it sharp, was it led up to, was it understood, is the angle beautiful. That is the clarity score's work and the eye's.

**What I did not check:** whether the seven videos with viewer numbers relate to the new points. All seven have no probe, so only rhythm is left, and all seven get the same 9. The code list is not perfect either (see Daniel).

# THE FIRST RUN (the record, before the mends)

This is the page as it was written before the tool was mended. Its scores, its PASS marks and its fault list are about the OLD tool. One correction: in Daniel, three of the four "close faces" of the code list are backs of heads.

## The answer in ten lines

1. **No, not as a number out of 100.** Do not put a draft score in a delivery or use it as a gate yet.
2. Our oldest, flattest videos score best (Christmas 98, Jonah 95, War 90). Nicholas, which holds the one shot he clearly liked, scores worst (45).
3. The main cause: a video WITHOUT a probe file is judged on 45 of the 100 points, one with a probe on 60 or 75. The extra points are lost points. Same picture, furnace: 98 without the probe, 63 with it. On average the probe costs 22 points.
4. One wrong cut can move the score by 46 points (Trinity 52 or 98).
5. On the owner's own shots it separates nothing. The bad door and the mended door: 66 and 66. The blurred brook and the clear brook: 67 and 67. The Goliath hit he disliked scores HIGHER (79) than the mended one (71).
6. The Forgive rebuild does score higher: 76 against 51. The gain comes from one 1.5 s shot, not from what was improved.
7. Against viewers: no relation (seven points, agreement 0.11). Seven points prove nothing either way.
8. **What it is good for:** saying which of two videos stands still more. Its order for held plus creeping time follows the audit closely (0.94, six videos). Read the `--shots` list as a list of places to LOOK, never as a verdict.
9. **What it cannot see:** whether the thing is in view, sharp, clear, led up to, or understood. That is most of what he objects to.
10. `plan` mode was not tested here. Purpose and sequence (25 points) were never judged, because no video has a camera plan.

## How it was checked

- 26 videos measured, plus the two Forgive clips. `score_draft` and `report` of the tool were called by a small script (`out/cine_check/run.py`) to keep all the numbers. Checked on faith: the normal command gives the same 53.
- Tool version: the commit `3134298`. The file was changed at 16:18 by someone else, after the last measurement. That change only adds saving of results. It does not touch the scoring.
- "True cuts" = the cut list read from the scene code on 25 December (`docs/research/CHARACTERS_2026-12/05_measure.json`). The tool's own measuring was run again with those cuts.
- "Agreement" = rank agreement, from -1 (opposite) through 0 (none) to 1 (same order).
- Shots named below were looked at as stills. All raw output: `out/cine_check/`.

# JOB 1. All finished videos

| Video | mp4 | Probe | Shots / mean s | Held / creeping % | Real moves | Clear frame /20 | Variety /15 | Depth /15 | Energy /15 | Rhythm /10 | **Score** (of points judged) | Gates | Same ruler, no probe | With the true cuts |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| christmas | `christmas_v4_final.mp4` | no | 21 / 2.6 | 9 / 20 | 12 | 20.0 | 15.0 | - | - | 9.0 | **98** (45) | - | 98 | 98 |
| jonah | `jonah_code_drawn_v5.mp4` DL | no | 8 / 7.17 | 0 / 5 | 7 | 20.0 | 13.8 | - | - | 9.0 | **95** (45) | - | 95 | 98 |
| war | `war_v2.mp4` DL | no | 20 / 2.69 | 2 / 25 | 11 | 16.7 | 15.0 | - | - | 9.0 | **90** (45) | - | 90 | 89 |
| prayer | `prayer_v3.mp4` DL | no | 17 / 3.06 | 8 / 6 | 12 | 15.0 | 15.0 | - | - | 9.0 | **87** (45) | - | 87 | 83 |
| goliath v3 | `goliath_v3_final.mp4` | no | 21 / 2.39 | 17 / 32 | 9 | 13.3 | 15.0 | - | - | 9.0 | **83** (45) | - | 83 | 84 |
| forgive v7 | `forgive_v7.mp4` DL | no | 21 / 2.31 | 2 / 27 | 13 | 13.3 | 14.5 | - | - | 9.0 | **82** (45) | - | 82 | not tested |
| wisemen | `wisemen_final.mp4` | no | 18 / 2.49 | 3 / 20 | 11 | 16.0 | 13.4 | - | - | 7.0 | **81** (45) | - | 81 | 83 |
| goliath recut | `goliath_hook8_final.mp4` | no | 17 / 2.95 | 4 / 31 | 9 | 11.4 | 15.0 | - | - | 9.0 | **79** (45) | - | 79 | 79 |
| joseph | `joseph_v2.mp4` | no | 21 / 1.98 | 2 / 27 | 14 | 11.4 | 15.0 | - | - | 9.0 | **79** (45) | - | 79 | 80 |
| goliath v2 | `goliath_v2_final.mp4` | no | 14 / 3.58 | 2 / 27 | 8 | 10.0 | 15.0 | - | - | 9.0 | **76** (45) | - | 76 | 98 |
| santa | `santa_v2_final.mp4` | no | 17 / 2.92 | 2 / 37 | 9 | 10.0 | 15.0 | - | - | 7.0 | **71** (45) | - | 71 | 91 |
| forgive v10 | `forgive_v10.mp4` DL | no | 22 / 2.24 | 6 / 17 | 15 | 8.0 | 14.3 | - | - | 9.0 | **69** (45) | - | 69 | 67 |
| hell | `hell_v3_4.mp4` DL | no | 23 / 2.27 | 3 / 34 | 13 | 8.0 | 13.6 | - | - | 9.0 | **68** (45) | - | 68 | 70 |
| daniel | `daniel80_v8.mp4` | yes | 15 / 3.05 | 0 / 31 | 10 | 6.7 | 10.0 | 15.0 | - | 8.1 | **66** (60) | - | 96 | 66 |
| unforgivable | `unforgivable_v4.mp4` DL | no | 27 / 2.0 | 1 / 16 | 20 | 8.9 | 13.9 | - | - | 7.0 | **66** (45) | - | 66 | 71 |
| sin | `sin_v5_final.mp4` | yes | 39 / 2.56 | 47 / 31 | 7 | 20.0 | 8.9 | 8.3 | 5.0 | 6.0 | **64** (75) | 4 | 76 | not tested |
| figtree | `figtree_v4.mp4` DL | no | 22 / 2.43 | 0 / 6 | 20 | 6.7 | 12.9 | - | - | 9.0 | **64** (45) | - | 64 | not tested |
| furnace | `furnace_v4_final.mp4` | yes | 23 / 2.08 | 12 / 35 | 11 | 6.7 | 13.5 | 15.0 | 2.0 | 10.0 | **63** (75) | - | 98 | 61 |
| moment | `moment_v3_1.mp4` DL | yes | 16 / 2.58 | 0 / 10 | 13 | 3.3 | 12.3 | 15.0 | - | 7.0 | **63** (60) | 2 | 68 | 67 |
| baptism | `baptism_v1_final.mp4` | yes | 16 / 2.19 | 17 / 67 | 2 | 6.7 | 9.6 | 15.0 | 5.0 | 10.0 | **62** (75) | 1 | 81 | 61 |
| faith | `faith_final.mp4` | yes | 30 / 3.08 | 29 / 52 | 4 | 6.7 | 7.5 | 13.4 | 5.0 | 7.0 | **53** (75) | - | 75 | not tested |
| manger | `manger_v3 tonight.mp4` DL | no | 15 / 2.0 | 0 / 26 | 11 | 3.3 | 13.2 | - | - | 7.0 | **52** (45) | - | 52 | not tested |
| trinity | `trinity_v3.mp4` DL | no | 15 / 3.49 | 0 / 17 | 11 | 0.0 | 14.5 | - | - | 9.0 | **52** (45) | - | 52 | 98 |
| canon | `canon_v3 vid friday night.mp4` DL | no | 20 / 2.51 | 0 / 15 | 16 | 0.0 | 14.4 | - | - | 8.0 | **50** (45) | - | 50 | not tested |
| cana | `cana_v5.mp4` | yes | 17 / 2.87 | 13 / 51 | 5 | 4.4 | 8.6 | 6.2 | - | 9.0 | **47** (60) | - | 72 | 47 |
| nicholas | `nicholas_v5_final.mp4` | yes | 24 / 1.91 | 11 / 25 | 13 | 3.3 | 13.0 | 6.2 | 3.3 | 8.0 | **45** (75) | - | 76 | 49 |

DL = the file is only in `C:/Users/user/Downloads/`. "Held" and "creeping" are the tool's own words (under 2 %, 2 to 6 %).
"Same ruler, no probe" = every video judged on the same 45 points. "With the true cuts" is compared with the bold score.

**Which of the 21 are here.** 20 of 21. **Not found: the Ark** (`ArkCode`). `noahs_ark_baptism_short_music.mp4` in Downloads is a different, older video with painted AI backgrounds. It scored 53 and is left out. Added beyond the 21: sin, faith, canon, fig tree, manger, Forgive v7.

**Probe files, how sure:**
- Faith, sin, baptism, furnace: same video.
- Nicholas: made at 1377 frames, the final has 1374.
- Daniel: nobody has proved it belongs to v8. It holds a camera for only half the video (6.0 to 31.1 s).
- Cana: stops at 42.5 s, so the last shot is read as "no camera".
- Moment: made on 20 December from the code; the mp4 is from 9 December.
- Both Goliath probes hold NO camera, so they were not used. With one, the re-cut falls from 79 to 33 (fault 3).

## Does the order agree with the audit?

| | Audit: held + drift | Tool: held + creeping | Audit: real moves | Tool: real moves | Audit / tool shots | Score |
|---|---|---|---|---|---|---|
| goliath re-cut | 51 % | 35 % | 12 | 9 | 25 / 17 | 79 |
| nicholas | 59 % | 36 % | 10 | 13 | 29 / 24 | **45** |
| furnace | 66 % | 47 % | 7 | 11 | 22 / 23 | 63 |
| sin | 82 % | 78 % | 8 | 7 | 45 / 39 | 64 |
| baptism | 83 % | 84 % | 2 | 2 | 16 / 16 | 62 |
| faith | 92 % | 81 % | 2 | 4 | 31 / 30 | 53 |

- **The measurement: mostly yes.** The order of the stillness is right. The amount is too low in five of six, by 4 to 23 points.
- **The score: no.** Agreement with the audit's movement is 0.37. On the same ruler it is 0.26.
- **Nicholas is the big miss.** Second most varied in the audit, last in the score. Three reasons:
  1. The tool finds "0 close shots of a face". The code list has 9 close shots of 29. His face at 0:09.6 fills half the width.
  2. Five of its ten short shots have a move, and that costs almost all of "a clear frame".
  3. Five cuts are missed. Night 1, 2 and 3 (24.9 to 29.6 s) are read as one shot.
- **Sin's count of 7 moves looks right and is not.** At least four are not the camera: 0:07.5 (a still fruit, "push in 33 %"), 1:05.8 and 1:07.9 (a hand and its shadow over a still page), 1:14.8 (a still shadow, "push in 31 %"). So about 3 of the 8 real moves in the audit were found.
- **Faith 0:42.4** ("pull out 11 %") is hands and bread moving. The camera stands.

# JOB 2. Beside the viewers

| Video | Stayed to watch | Camera score | Clear frame /20 |
|---|---|---|---|
| Joseph v2 | 70.3 % | 79 | 11.4 |
| War | 64.5 % | 90 | 16.7 |
| Canon v3 | 64.0 % | 50 | 0.0 |
| Prayer v3 | 63.3 % | 87 | 15.0 |
| Goliath v3 | about 60 % | 83 | 13.3 |
| Forgive v10 | 59.1 % | 69 | 8.0 |
| Forgive v7 | 50 % | 82 | 13.3 |

**No relation.** Agreement 0.11 (0.20 without Forgive v7). The video most people swiped away from (Forgive v7) gets a PASS. Canon, third best, gets 50.
Seven points prove nothing. They could not have proved the score right either. All seven were judged on the same 45 points, so the ruler is fair here. It is not written which War version is live.

# JOB 3. The shots he liked and disliked

The score is for the short stretch. "The shot" is what the tool says about that one shot.

| Shot | He said | The shot, by the tool | Stretch score |
|---|---|---|---|
| Nicholas v5, 0:09.5 to 0:12, the sleeping daughters | **LIKED** "i like the angle you had" | pan, 93 %, 2.5 s, wide, HIGH, looks down 32 degrees, energy 8.0. All correct | **57** (7.5 to 14 s, with probe) |
| Goliath as published, 0:40, the hit | **DISLIKED** "it just feels it goes straight to that" | held 0.8 s, then "tilt 65 %", energy 8.0 | **79** (36 to 44 s) |
| Goliath re-cut, the same moment, mended (the sling is shown first) | mended | drift, then "tilt 41 %", energy 8.0 | **71** |
| Faith draft 2, 0:57, the door | **DISLIKED** "you can still see the man" | held, 1.4 % | **66** (54 to 60 s) |
| Faith final, the same door, mended | mended | held, 0.7 %; with probe: wide, eye height | **66** (53 with probe) |
| Goliath hook5, 0:22.5, the brook | **DISLIKED** "unblur and make it alot more clear" | drift, 3.6 % | **67** (20 to 28 s) |
| Goliath hook6, the same brook, made sharp | mended | drift, 3.6 % | **67** |
| Moment v3.1, the whole video | **DISLIKED** "the way the camera pans ... depth" | 13 real moves in 16 shots | **63**, with **15 of 15 for DEPTH** and 12.3 of 15 for variety |

Only the first row has a probe among the short stretches, so its 57 cannot be put beside the 79. Among the like-for-like pairs:

- **Two pairs come out exactly equal. One comes out the wrong way round.** None comes out right.
- For Moment, it gives full marks for the very thing he named.
- **Is there ANY signal?** One hint only: the liked shot is a large pan from high up, and the tool reads both facts correctly. But the disliked hit has the same energy, 8.0. One liked shot cannot make a rule.
- **Said honestly: the camera score cannot see most of what he dislikes.** The man still in view, the blurred grass, the missing lead-up: none of them is in any number here. That belongs to the clarity score and to a person's eye.
- **Not testable, files gone:** the Sack of 1204 first frame (liked), Nicholas v1 at 0:26, the Nicholas draft with the changed angle, fig tree v3. The weak like (the run in Nicholas v1) is gone too. In v5 the run scores 58.

# JOB 4. The Forgive rebuild

**The rebuilt part is not the opening.** It is the king's story, 15.9 to 27.9 s of the published video (`docs/research/ULTRA_2026-12/34_PROOF.md`). So the same twelve seconds were compared.

| Twelve seconds | Clear frame | Variety | Rhythm | Score |
|---|---|---|---|---|
| Published, `out/ultra/t34/king_old.mp4` | 0.0 | 15.0 | 8.1 | **51** |
| **Rebuilt, `out/ultra/t34/king_new.mp4`** | 10.0 | 15.0 | 9.0 | **76** |
| Published, cut from `forgive_v10.mp4`, 15.9 to 27.87 s | 0.0 | 14.1 | 8.2 | 49 |
| Rebuilt, with its probe (no probe exists for the old one, so do not compare) | 3.3 | 12.5 | 9.0 | 57 |

- **The brief's expectation is met: 76 against 51.**
- **But for a poor reason.** 10 of the 11 points gained are one question: "does a shot under 1.5 s have a move in it?" Old: 1 short shot, and it moves 34 %. New: 2 short shots, one moves. That is all.
- The real gains (his face and not his back, one pull-back that shows the heap, one place entered once) earn nothing by name.
- For the record, the openings (0 to 12 s): v10 published 89, v7 before it 89. Those openings are different, and 59 % against 50 % of viewers stayed. The score sees no difference.

# JOB 5. Faults in the tool

Nothing crashed. In order of harm:

1. **Scores on different rulers look alike.** 45, 60 and 75 judged points all print as "x/100". PASS is given on 45 points (seven of the table's videos). A video is punished for having a probe.
2. **"A clear frame" without a probe is one question blown up to 20 points** (do shots under 1.5 s move?). Trinity and canon get 0 because of two shots. Jonah gets 20 because it has no short shot. This one item nearly decides the no-probe score (agreement 0.87).
3. **A probe with no camera in it is taken as "all flat pages".** Goliath re-cut: 79 becomes 33, with "17 flat shots in a row: nobody to look at". It should say "not measured". The same happens to single shots the probe does not cover (Cana from 42.6 s).
4. **Shot size is wrong for our people.** The limits fit real bodies, but our heads are very large. Close shots of a face found in nicholas, furnace, daniel, cana, moment: **0 in all five**. The code list has 9, 7, 4, 5 and 6. The audit's eye found 22 to 23 % of the time in nicholas and furnace.
5. **Things are counted as people.** In sin all seven "close shots of a face" are a branch, a hand or a bitten fruit (0:00, 0:05, 0:26, 0:33, 0:38, 0:58, 1:39). That gives sin 20 of 20. A real close face at 1:27 is not counted. In depth, a sheet of rain (faith), water jars (Cana) and a statue (furnace) count as people. With things left out: sin 64 to 44, faith 53 to 46, Cana 47 to 42.
6. **Cuts are missed between pictures of like colour.** Against the code list, 20 videos: 392 cuts, **66 missed (17 %)**, 26 extra. Goliath re-cut finds 17 shots of 25, Goliath v2 14 of 19. A few in Jonah are soft fades, not hard cuts. Extra ones come from flashes (Goliath v3 0:40.8, Trinity 0:00.9) and the whip at the end (Santa 0:49.4). With the true cuts: Trinity 52 to 98, Goliath v2 76 to 98, Santa 71 to 91. A missed cut also makes a false "move" and false depth (Nicholas 0:34.8: "the camera travels 8.8 m").
7. **People and hands are read as the camera.** Nicholas 0:29.6: the camera moves 9 cm, the father walks at us, the tool says "push in 58 %" (measured with the true cut). See also sin and faith in Job 1. The help text calls this a "small" error. It is not small. The kind (pan, tilt, push) is unsure too: Goliath's hit is a shake and is called a tilt.
8. **The holy gate goes by the name in the file.** It misses `nick` (St Nicholas, looked down on by 26 degrees at 0:14), `fourth` (the fourth man in the furnace) and `risen` (the risen Christ in Moment). It wrongly takes `st1` and `st2` (two men at the furnace) for saints. Its list of names is wide: 4 of the 7 gates are Adam and Eve in sin, 2 are Paul in Moment. Whether the "no high angle" rule covers them is a rule question, not a measuring one. One gate is plainly right: baptism 0:12.4, 21 degrees down on Jesus.
9. **A small push and a bigger push count as two kinds of move.** So Christmas, 88 % push-in by the code list, gets 15 of 15 for variety. "Movement alone earns nothing" is not true in draft mode.
10. **A cut-out stretch is judged as if it had an ending** ("the last shot is 0.4 s: the answer has no time to be read").

## Criteria that separate nothing

| Criterion | What it gives | Verdict |
|---|---|---|
| Rhythm | 6 to 10; half of the videos have exactly 9 | separates almost nothing |
| Energy fits the story | 2.0 to 5.0 of 15 in all five videos that could be judged; agreement -0.25 to 0.02 | everyone fails. The story side is counted from words in the beat sheet, so nobody can tell if the camera or the counting is wrong |
| Variety, no probe | 12.9 to 15.0 | separates almost nothing |
| Depth | 15 of 15 in four of eight videos | too easy, and counts things as people |
| Purpose, sequence | never judged | unknown |
| Phone gate | never fired | working, nothing to catch |
| Wall and crossed-line gate | never read: the folder `out/qa/camera/` did not exist | not tested |

## What I would mend first (not done: I was asked not to touch the tool)

1. No total and no PASS under a fixed number of judged points. Print "not enough to score".
2. Take the cuts from the shot list or the code when there is one. In a bare picture, look for a sudden jump against the frames beside it. (An idea, not tested.)
3. Count only real people in the probe, by a list. Take size from the HEAD on screen, as the 25 December measure did.
4. When the probe has a camera, take the move from the camera and not from the picture.
5. Then run this page again. The pairs in Job 3 are the test: the mended shot should never score below the broken one.

**What I did not check:** the true cut list is from the code, not from the eye. Sin, faith, canon, fig tree, manger and Forgive v7 have none. Stills were looked at for the shots named here, not for every shot.
