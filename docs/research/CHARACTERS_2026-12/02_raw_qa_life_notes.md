# 02 RAW NOTES: tools/qa_life.py (2026-12-25)

Tool: `tools/qa_life.py`. Standard library only, no numpy. Self-test: `SELF-TEST: PASS, 24 of 24`. Warnings only, exit 0 (2 when a file cannot be read).

## How it follows people, and how well that works
- One person = seed + robe, nearest place when two share both. Pieces ('body', 'arms', 'all') are joined: 5 % of the figure's height apart, 35 % when an arms piece is involved (a kneeling body hangs from another root than its legs; before that fix the servant of ForgiveKingRebuild counted twice from frame 182).
- For the cast lists, the same seed + skin + beard + head cover in another robe shade is ONE person, if the two are never on screen together (Baptism: Jesus is #8C2A24, then #74201E).
- No person was found twice at one moment in Goliath, Furnace, Cana, Daniel, Moment, ProcessionWalk, BaptismWalk9 and 16. That checks for splits. It cannot prove that two men with the same seed and robe were never merged.
- A body drawn twice "covers" its own face in the probe. The tool takes that out; before the fix John had 0.7 s of readable face in 25 s, now 19.3 s.
- Shots come from the recorded 3D camera, from jumps of the people, and from a change of everybody on screen. A cut in a 2D shot to nearly the same picture is missed.

## The camera
- Hands are read in the rig's own units, so no camera is in them. Body and head are read against the feet and divided by the size of the figure in that frame. Where the figure is drawn at its own scale (most records; not in parts of Cana and Daniel) the exact scale is used.
- DepthWalkTest has a camera that stands still while people walk at the lens (size x 1.8), so it tests the change of size, not a moving camera. Its people read still only in the first 15 to 39 frames. In those frames their feet do not move in the file.
- Moving cameras were tested on Baptism: frames 525 to 627 (camera travels 3.7 m, figures grow x 1.16 to 1.7) still show holds of 36 to 78 frames on three of the four people; frames 756 to 879 show John still all through. The inventory saw the same by eye in the mp4 (nothing changes in frames 756 to 879).
- A planted push-in on a frozen person stays 100 % still.
- NOT taken out: a picture that ROLLS or shakes by rotation reads as a leaning body. While the camera changes a person's size, "any change at all" ignores less than 0.8 px (0.15 px otherwise).

## Every 1 against every 3 (the same files thinned out)
Still share: 64/62, 61/60, 8/7, 49/48 %. ForgiveKing 55/46 % and hold 80/57 (slow moves right at the limit). Head moves equal except ForgiveKing (1.2 / 2.4). TouchTest weight shifts 12 / 2.5. So stillness from an every-3 file is good to a few points, single events less so.

## Choices the brief did not fix
- Window: 5 frames either side. A HOLD is given in real frames, so 5 frames are added back at each end that was not a cut.
- Travel over the floor of a 3D set counts as BODY; above 0.4 m a second it is a walk, and arm swing is then no gesture. In 2D shots a figure that glides without its feet moving reads as still.
- Pose rate = 1 + extra poses for each 10 s. Otherwise a 1 s stint with one pose would read 10 in 10 s.
- "Same frame" = within 1 frame; in an every-3 file that is the same picture, so up to 2 frames apart. Marked coarse.
- Eye-looks used for "together" are the scene's looks only, never darts.
- Eyes held shut for more than 1 s, or lids at 0.85 or more, are not blinks, and that time is left out of the rates.
- Rows for face stillness, sameness, hand moves and move-making have verdict limits made up here: section E has no figure in those units. See `SCALE` in the file.
- Score = weighted mean of the rows: full points in the good range, falling in a straight line to 0 at the dead or frantic end. Weights: still 15, hold 15, face 10, eyes 10, blinks 8, head 8, hands 8, weight 6, poses / making / twins / sameness 5 each. An old probe gets NO score: with only the body rows Baptism came out at 99 and Nicholas at 90, which would mislead.

## Doubts
- The new fields (`bk`, `ex`, `ey`, `dt`, `bl`, `br`, `mo`, `vis`, `bth`, `sw`, `bob`, `holy`) were tested on made-up probes only. No `out/qa/life/*_e1_probe.json` existed by the time these notes were written. The field names and units were compared with the uncommitted change in `src/characters/Person.tsx` (`mo` is 0 to 1 and is drawn x 20). Blink, eye, wind-up and score numbers on a real video are therefore still unseen.
- The "longest dead hold" of the whole video can belong to an extra in the background (heads from 40 px count). The line "the main person of each shot alone" is there for that.
- Rows 11 and 12 rest on few events: Nicholas has 10 starts, Cana 10, Moment 1. Read the count beside the share.
- Sway of 18 s cannot be measured in shots of 2 to 4 s: the sway dial is empty in most videos.
- Breath on old probes is read from the head against the neck, on people whose head makes no move. Few qualify.
- A weight shift is any sideways move of the hips that stays, so a crouch or a lean counts (Baptism: 58, 61 and 131 px).
- `person 21` in Nicholas is printed twice, by robe (#E8DCC2 and #4A3A2E). Whether that is one man at two ages was not checked.
- At most "still" can be wrong by a mouth: an older probe has no talking mouth in it.

## The printed summaries (old probes, 2026-12-25)

### BaptismVideo --words src/data/baptism_words.json
```
HOW ALIVE ARE THE PEOPLE: BaptismVideo
  350 pictures read, frames 0 to 1047. 6 people, 87 person-seconds, 16 shots.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 61 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 96 f = 3.2 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 61 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    2.0                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                5.4                     3 to 4                 2 to 4, holy 0 to 1     OK
   8 Gestures in a spoken sentence         0.33                    1 to 2                 1 to 2, holy 0 to 1     LOW
   9 Different poses in 10 s               2.6                     under 1 body shift     2 to 4                  OK
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   26 % of 42              rare, 12 to 21 f apart 4 to 45 f apart         LOW
  12 People who move alike                 37 %                    very different         20 to 50 % apart        OK
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 57 % of the time, longest dead hold 66 frames.
  Counting even moves too small to see: nothing moves 18 % of the time.
  Eyes: only the looks the scene asks for are in this file: 2.1 in 10 s.
  Head moves: about 13 degrees in 18 frames.
  People together: 29 % of the moves are answered by someone else, 9 frames later as a rule.
  Everybody is still at once 26 % of the time they share the screen (longest 45 frames). Everybody moves at once 15 %.
  The same for the whole cast: breath, seconds (2 people), hand drift at rest (5 people).

  SHOT BY SHOT (the worst number of each)
    1. frames    0 to 63   ( 0.0 to  2.2 s)  3 people (21, 33, 61): LOW?, nothing moves 56 % of the time in body and mouth (blinks and eyes not recorded)
    2. frames   66 to 123  ( 2.2 to  4.2 s)  4 people (21, 22, 33, 61): DEAD?, nothing moves 85 % of the time in body and mouth (blinks and eyes not recorded)
    3. frames  126 to 207  ( 4.2 to  7.0 s)  3 people (21, 22, 61): DEAD?, nothing moves 87 % of the time in body and mouth (blinks and eyes not recorded)
    4. frames  210 to 324  ( 7.0 to 10.9 s)  2 people (33, 61): DEAD?, nothing moves 69 % of the time in body and mouth (blinks and eyes not recorded)
    5. frames  327 to 369  (10.9 to 12.4 s)  1 person (61): LOW?, nothing moves 53 % of the time in body and mouth (blinks and eyes not recorded)
    6. frames  372 to 447  (12.4 to 15.0 s)  2 people (33, 61): DEAD, 80% of the starts fall on the same frame
    7. frames  450 to 495  (15.0 to 16.6 s)  2 people (33, 61): LOW?, nothing moves 38 % of the time in body and mouth (blinks and eyes not recorded)
    8. frames  498 to 522  (16.6 to 17.5 s)  nobody big enough or long enough
    9. frames  525 to 627  (17.5 to 21.0 s)  4 people (21, 22, 33, 61): LOW, 44% of the starts fall on the same frame
   10. frames  630 to 663  (21.0 to 22.2 s)  1 person (61): DEAD?, nothing moves 100 % of the time in body and mouth (blinks and eyes not recorded)
   11. frames  666 to 723  (22.2 to 24.2 s)  2 people (33, 61): DEAD, 75% of the starts fall on the same frame
   12. frames  726 to 753  (24.2 to 25.2 s)  1 person (61): OK, nothing stands out
   13. frames  756 to 816  (25.2 to 27.3 s)  4 people (23, 24, 33, 61): DEAD?, nothing moves 80 % of the time in body and mouth (blinks and eyes not recorded)
   14. frames  819 to 879  (27.3 to 29.4 s)  2 people (33, 61): DEAD?, nothing moves 81 % of the time in body and mouth (blinks and eyes not recorded)
   15. frames  882 to 951  (29.4 to 31.8 s)  3 people (21, 22, 23): LOW?, nothing moves 38 % of the time in body and mouth (blinks and eyes not recorded)
   16. frames  954 to 1047 (31.8 to 35.0 s)  3 people (21, 33, 61): DEAD?, a dead hold of 96 frames in body and mouth (blinks and eyes not recorded)

  THE 5 WORST DEAD HOLDS (look at these frames)
   - frames 954 to 1047: person 33, 96 frames = 3.2 s (body and mouth; blinks not recorded)
   - frames 126 to 207: person 21, 84 frames = 2.8 s (body and mouth; blinks not recorded)
   - frames 525 to 600: person 22, 78 frames = 2.6 s (body and mouth; blinks not recorded)
   - frames 144 to 207: person 61, 66 frames = 2.2 s (body and mouth; blinks not recorded)
   - frames 756 to 816: person 33, 63 frames = 2.1 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### NicholasVideo --words src/data/nicholas_words.json
```
HOW ALIVE ARE THE PEOPLE: NicholasVideo
  452 pictures read, frames 0 to 1374. 10 people, 56 person-seconds, 28 shots.
  7 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 32 %            0 %                    10 to 35 %              OK
   2 Longest dead hold                     at most 60 f = 2.0 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 34 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    3.7                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                3.5                     3 to 4                 2 to 4, holy 0 to 1     OK
   8 Gestures in a spoken sentence         0.41                    1 to 2                 1 to 2, holy 0 to 1     LOW
   9 Different poses in 10 s               3.7                     under 1 body shift     2 to 4                  OK
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   50 % of 10              rare, 12 to 21 f apart 4 to 45 f apart         DEAD
  12 People who move alike                 22 %                    very different         20 to 50 % apart        OK
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 7 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 24 % of the time, longest dead hold 60 frames.
  Counting even moves too small to see: nothing moves 7 % of the time.
  Head moves: about 9 degrees in 12 frames.
  People together: 20 % of the moves are answered by someone else, 12 frames later as a rule.
  Everybody is still at once 31 % of the time they share the screen (longest 27 frames). Everybody moves at once 46 %.

  SHOT BY SHOT (the worst number of each)
    1. frames    0 to 60   ( 0.0 to  2.1 s)  1 person (11): OK, nothing stands out
    2. frames   63 to 138  ( 2.1 to  4.7 s)  1 person (11): DEAD?, nothing moves 69 % of the time in body and mouth (blinks and eyes not recorded)
    3. frames  141 to 207  ( 4.7 to  7.0 s)  1 person (21 (#E8DCC2)): LOW?, nothing moves 48 % of the time in body and mouth (blinks and eyes not recorded)
    4. frames  210 to 255  ( 7.0 to  8.6 s)  2 people (21 (#E8DCC2), 41): DEAD?, nothing moves 72 % of the time in body and mouth (blinks and eyes not recorded)
    5. frames  258 to 282  ( 8.6 to  9.5 s)  nobody big enough or long enough
    6. frames  285 to 360  ( 9.5 to 12.1 s)  4 people (41, 61, 62, 63): LOW?, nothing moves 50 % of the time in body and mouth (blinks and eyes not recorded)
    7. frames  363 to 420  (12.1 to 14.1 s)  1 person (21 (#E8DCC2)): OK, nothing stands out
    8. frames  423 to 474  (14.1 to 15.9 s)  1 person (21 (#4A3A2E)): OK, nothing stands out
    9. frames  477 to 498  (15.9 to 16.7 s)  nobody big enough or long enough
   10. frames  501 to 531  (16.7 to 17.8 s)  1 person (21 (#4A3A2E)): OK, nothing stands out
   11. frames  534 to 549  (17.8 to 18.4 s)  nobody big enough or long enough
   12. frames  552 to 594  (18.4 to 19.9 s)  4 people (41, 61, 62, 63): LOW?, nothing moves 40 % of the time in body and mouth (blinks and eyes not recorded)
   13. frames  597 to 630  (19.9 to 21.1 s)  1 person (41): OK, nothing stands out
   14. frames  633 to 669  (21.1 to 22.4 s)  3 people (41, 62, 63): LOW?, nothing moves 44 % of the time in body and mouth (blinks and eyes not recorded)
   15. frames  672 to 702  (22.4 to 23.5 s)  1 person (31): LOW?, nothing moves 36 % of the time in body and mouth (blinks and eyes not recorded)
   16. frames  705 to 744  (23.5 to 24.9 s)  1 person (31): OK, nothing stands out
   17. frames  747 to 765  (24.9 to 25.6 s)  nobody big enough or long enough
   18. frames  768 to 798  (25.6 to 26.7 s)  1 person (33): OK, nothing stands out
   19. frames  801 to 885  (26.7 to 29.6 s)  1 person (33): OK, nothing stands out
   20. frames  888 to 906  (29.6 to 30.3 s)  nobody big enough or long enough
   21. frames  930 to 942  (31.0 to 31.5 s)  nobody big enough or long enough
   22. frames  945 to 960  (31.5 to 32.1 s)  nobody big enough or long enough
   23. frames  963 to 1041 (32.1 to 34.8 s)  2 people (21 (#4A3A2E), 31): OK, nothing stands out
   24. frames 1044 to 1062 (34.8 to 35.5 s)  nobody big enough or long enough
   25. frames 1065 to 1119 (35.5 to 37.4 s)  1 person (21 (#4A3A2E)): OK, nothing stands out
   26. frames 1122 to 1221 (37.4 to 40.8 s)  2 people (21 (#4A3A2E), 35): DEAD, 50% of the starts fall on the same frame
   27. frames 1224 to 1272 (40.8 to 42.5 s)  1 person (21 (#4A3A2E)): LOW?, nothing moves 47 % of the time in body and mouth (blinks and eyes not recorded)
   28. frames 1275 to 1374 (42.5 to 45.9 s)  1 person (11): OK, nothing stands out

  THE 5 WORST DEAD HOLDS (look at these frames)
   - frames 81 to 138: person 11, 60 frames = 2.0 s (body and mouth; blinks not recorded)
   - frames 210 to 255: person 21 (#E8DCC2), 48 frames = 1.6 s (body and mouth; blinks not recorded)
   - frames 1158 to 1194: person 21 (#4A3A2E), 39 frames = 1.3 s (body and mouth; blinks not recorded)
   - frames 327 to 360: person 63, 36 frames = 1.2 s (body and mouth; blinks not recorded)
   - frames 330 to 360: person 61, 33 frames = 1.1 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### GoliathVideoV4 
```
HOW ALIVE ARE THE PEOPLE: GoliathVideoV4
  449 pictures read, frames 0 to 1500. 44 people, 152 person-seconds, 23 shots.
  52 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 77 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 102 f = 3.4 s   about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 80 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.3                     near always, talking   1 to 2, talking 4 to 8  LOW
   7 Weight shifts a minute                5.0                     3 to 4                 2 to 4, holy 0 to 1     OK
   8 Hand moves in 10 s                    0.5                     about 4, talking       1 to 2 a sentence       LOW
   9 Different poses in 10 s               1.3                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   10 % of 20              rare, 12 to 21 f apart 4 to 45 f apart         OK
  12 People who move alike                 59 %                    very different         20 to 50 % apart        LOW
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 37 % of the time, longest dead hold 60 frames.
  Counting even moves too small to see: nothing moves 65 % of the time.
  Eyes: only the looks the scene asks for are in this file: 2.2 in 10 s.
  Head moves: about 7 degrees in 15 frames.
  People together: 10 % of the moves are answered by someone else, 21 frames later as a rule.
  Everybody is still at once 29 % of the time they share the screen (longest 51 frames). Everybody moves at once 3 %.
  The same for the whole cast: breath, seconds (2 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 573 to 672: person 31, 102 frames = 3.4 s (body and mouth; blinks not recorded)
   - frames 573 to 672: person 33 (#E2D6BC), 102 frames = 3.4 s (body and mouth; blinks not recorded)
   - frames 573 to 672: person 30 (#C4B08A), 102 frames = 3.4 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### FurnaceVideo 
```
HOW ALIVE ARE THE PEOPLE: FurnaceVideo
  452 pictures read, frames 0 to 1431. 9 people, 108 person-seconds, 21 shots.
  26 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 45 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 81 f = 2.7 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 45 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    1.8                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                6.7                     3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    1.7                     about 4, talking       1 to 2 a sentence       OK
   9 Different poses in 10 s               2.9                     under 1 body shift     2 to 4                  OK
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   46 % of 28              rare, 12 to 21 f apart 4 to 45 f apart         LOW
  12 People who move alike                 41 %                    very different         20 to 50 % apart        LOW
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 38 % of the time, longest dead hold 57 frames.
  Counting even moves too small to see: nothing moves 13 % of the time.
  Head moves: about 6 degrees in 12 frames.
  People together: 36 % of the moves are answered by someone else, 21 frames later as a rule.
  Everybody is still at once 20 % of the time they share the screen (longest 57 frames). Everybody moves at once 33 %.
  The same for the whole cast: head tilt (8 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 462 to 540: person 52, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 462 to 540: person 53, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 0 to 66: person 71, 69 frames = 2.3 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### CanaVideo 
```
HOW ALIVE ARE THE PEOPLE: CanaVideo
  266 pictures read, frames 0 to 1275. 8 people, 40 person-seconds, 11 shots.
  160 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 65 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 81 f = 2.7 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 65 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    1.5                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                13.6                    3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    1.5                     about 4, talking       1 to 2 a sentence       OK
   9 Different poses in 10 s               2.5                     under 1 body shift     2 to 4                  OK
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   0 % of 10               rare, 12 to 21 f apart 4 to 45 f apart         OK
  12 People who move alike                 32 %                    very different         20 to 50 % apart        OK
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 57 % of the time, longest dead hold 78 frames.
  Counting even moves too small to see: nothing moves 12 % of the time.
  Head moves: about 10 degrees in 9 frames.
  People together: 30 % of the moves are answered by someone else, 24 frames later as a rule.
  Everybody is still at once 47 % of the time they share the screen (longest 33 frames). Everybody moves at once 11 %.
  The same for the whole cast: breath, seconds (2 people), hand drift at rest (5 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 1197 to 1275: person 71, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 1197 to 1275: person 73, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 444 to 519: person 11, 78 frames = 2.6 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### DanielVideo 
```
HOW ALIVE ARE THE PEOPLE: DanielVideo
  408 pictures read, frames 0 to 1371. 14 people, 69 person-seconds, 13 shots.
  50 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 70 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 126 f = 4.2 s   about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 70 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.6                     near always, talking   1 to 2, talking 4 to 8  LOW
   7 Weight shifts a minute                8.4                     3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    0.2                     about 4, talking       1 to 2 a sentence       DEAD
   9 Different poses in 10 s               1.1                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   0 % of 4                rare, 12 to 21 f apart 4 to 45 f apart         OK
  12 People who move alike                 70 %                    very different         20 to 50 % apart        LOW
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 63 % of the time, longest dead hold 126 frames.
  Counting even moves too small to see: nothing moves 23 % of the time.
  Head moves: about 7 degrees in 15 frames.
  People together: 0 % of the moves are answered by someone else.
  Everybody is still at once 50 % of the time they share the screen (longest 78 frames). Everybody moves at once 7 %.
  The same for the whole cast: breath, seconds (4 people), head up or down (6 people), left arm unlike right (6 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 1131 to 1254: person 22, 126 frames = 4.2 s (body and mouth; blinks not recorded)
   - frames 267 to 342: person 23, 78 frames = 2.6 s (body and mouth; blinks not recorded)
   - frames 267 to 342: person 52, 78 frames = 2.6 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### MomentVideo 
```
HOW ALIVE ARE THE PEOPLE: MomentVideo
  343 pictures read, frames 0 to 1236. 6 people, 52 person-seconds, 15 shots.
  70 pictures in that stretch hold no person at all, or were not probed.
  This file holds every 3rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 43 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 81 f = 2.7 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 45 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    1.1                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                8.7                     3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    0.2                     about 4, talking       1 to 2 a sentence       LOW
   9 Different poses in 10 s               1.8                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      needs every 1           always a small one     most moves              -
  11 Starts on the same frame as another   too few starts          rare, 12 to 21 f apart 4 to 45 f apart         -
  12 People who move alike                 26 %                    very different         20 to 50 % apart        OK
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 5 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 31 % of the time, longest dead hold 81 frames.
  Counting even moves too small to see: nothing moves 16 % of the time.
  Head moves: about 12 degrees in 16 frames.
  People together: 0 % of the moves are answered by someone else.
  Everybody is still at once 33 % of the time they share the screen (longest 39 frames). Everybody moves at once 33 %.

  TOO BUSY:
   - person 81: at rest only 4 % of the time (under 5 % never lets the eye rest)

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 66 to 144: person 71, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 66 to 144: person 61, 81 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 66 to 144: person 62, 81 frames = 2.7 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### BaptismWalk9 
```
HOW ALIVE ARE THE PEOPLE: BaptismVideo
  73 pictures read, frames 525 to 597. 5 people, 12 person-seconds, 1 shots.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 64 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 73 f = 2.4 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 64 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.8                     near always, talking   1 to 2, talking 4 to 8  LOW
   7 Weight shifts a minute                6.2                     3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    1.0                     about 4, talking       1 to 2 a sentence       OK
   9 Different poses in 10 s               1.8                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      too few moves           always a small one     most moves              -
  11 Starts on the same frame as another   0 % of 4                rare, 12 to 21 f apart 4 to 45 f apart         OK
  12 People who move alike                 too few people          very different         20 to 50 % apart        -
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 5 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 0 % of the time, longest dead hold 0 frames.
  Counting even moves too small to see: nothing moves 46 % of the time.
  Eyes: only the looks the scene asks for are in this file: 0.8 in 10 s.
  Head moves: about 17 degrees in 15 frames.
  How moves are made (2): top speed is 1.3 times the mean (1.0 is mechanical, 1.5 to 2 is soft), settle 0 frames. The hand and the elbow start together.
  People together: 75 % of the moves are answered by someone else, 11 frames later as a rule.
  Everybody is still at once 0 % of the time they share the screen (longest 0 frames). Everybody moves at once 0 %.

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 525 to 597: person 22, 73 frames = 2.4 s (body and mouth; blinks not recorded)
   - frames 541 to 597: person 25, 57 frames = 1.9 s (body and mouth; blinks not recorded)
   - frames 525 to 572: person 33, 48 frames = 1.6 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### ForgiveKingRebuild 
```
HOW ALIVE ARE THE PEOPLE: ForgiveKingRebuild
  359 pictures read, frames 0 to 358. 3 people, 17 person-seconds, 4 shots.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 55 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 80 f = 2.7 s    about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 55 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    1.2                     near always, talking   1 to 2, talking 4 to 8  OK
   7 Weight shifts a minute                7.9                     3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    2.6                     about 4, talking       1 to 2 a sentence       OK
   9 Different poses in 10 s               3.4                     under 1 body shift     2 to 4                  OK
  10 Moves with a wind-up / overshoot      17 % / 83 %             always a small one     most moves              OK
  11 Starts on the same frame as another   too few starts          rare, 12 to 21 f apart 4 to 45 f apart         -
  12 People who move alike                 17 %                    very different         20 to 50 % apart        OK
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 45 % of the time, longest dead hold 63 frames.
  Counting even moves too small to see: nothing moves 9 % of the time.
  Head moves: about 20 degrees in 66 frames.
  How moves are made (6): top speed is 1.8 times the mean (1.0 is mechanical, 1.5 to 2 is soft), settle 7 frames. The hand and the elbow start together.
  People together: 0 % of the moves are answered by someone else.
  Everybody is still at once 59 % of the time they share the screen (longest 52 frames). Everybody moves at once 0 %.
  The same for the whole cast: left arm unlike right (2 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 175 to 254: person 91, 80 frames = 2.7 s (body and mouth; blinks not recorded)
   - frames 296 to 358: person 91, 63 frames = 2.1 s (body and mouth; blinks not recorded)
   - frames 198 to 254: person 92, 57 frames = 1.9 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### TouchTest_p2 
```
HOW ALIVE ARE THE PEOPLE: TouchTest
  280 pictures read, frames 0 to 279. 4 people, 37 person-seconds, 1 shots.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 49 %            0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 187 f = 6.2 s   about 2 to 4 s         20 to 45 f              ?
   3 Face still / body still               not recorded / 49 %     not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.0                     near always, talking   1 to 2, talking 4 to 8  DEAD
   7 Weight shifts a minute                12.0                    3 to 4                 2 to 4, holy 0 to 1     BUSY
   8 Hand moves in 10 s                    1.6                     about 4, talking       1 to 2 a sentence       OK
   9 Different poses in 10 s               1.8                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      17 % / 17 %             always a small one     most moves              LOW
  11 Starts on the same frame as another   50 % of 6               rare, 12 to 21 f apart 4 to 45 f apart         DEAD
  12 People who move alike                 65 %                    very different         20 to 50 % apart        LOW
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 7 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 75 % of the time, longest dead hold 187 frames.
  Counting even moves too small to see: nothing moves 19 % of the time.
  How moves are made (6): top speed is 1.8 times the mean (1.0 is mechanical, 1.5 to 2 is soft), settle 1 frames. The hand and the elbow start together.
  People together: 0 % of the moves are answered by someone else.
  Everybody is still at once 14 % of the time they share the screen (longest 36 frames). Everybody moves at once 18 %.
  The same for the whole cast: head moves in 10 s (4 people), head tilt (4 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 93 to 279: person 71, 187 frames = 6.2 s (body and mouth; blinks not recorded)
   - frames 93 to 279: person 72, 187 frames = 6.2 s (body and mouth; blinks not recorded)
   - frames 217 to 279: person 81, 63 frames = 2.1 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### ProcessionWalkTest 
```
HOW ALIVE ARE THE PEOPLE: ProcessionWalkTest
  300 pictures read, frames 0 to 299. 6 people, 52 person-seconds, 1 shots.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 1 %             0 %                    10 to 35 %              ?
   2 Longest dead hold                     at most 20 f = 0.7 s    about 2 to 4 s         20 to 45 f              OK
   3 Face still / body still               not recorded / 1 %      not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.4                     near always, talking   1 to 2, talking 4 to 8  LOW
   7 Weight shifts a minute                0.0                     3 to 4                 2 to 4, holy 0 to 1     DEAD
   8 Hand moves in 10 s                    0.0                     about 4, talking       1 to 2 a sentence       DEAD
   9 Different poses in 10 s               1.2                     under 1 body shift     2 to 4                  LOW
  10 Moves with a wind-up / overshoot      too few moves           always a small one     most moves              -
  11 Starts on the same frame as another   too few starts          rare, 12 to 21 f apart 4 to 45 f apart         -
  12 People who move alike                 75 %                    very different         20 to 50 % apart        LOW
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 6 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 2 % of the time, longest dead hold 12 frames.
  Counting even moves too small to see: nothing moves 0 % of the time.
  Eyes: only the looks the scene asks for are in this file: 0.0 in 10 s.
  Head moves: about 6 degrees in 6 frames.
  How moves are made (2): top speed is 1.4 times the mean (1.0 is mechanical, 1.5 to 2 is soft), settle 1 frames.
  People together: 0 % of the moves are answered by someone else.
  Everybody is still at once 2 % of the time they share the screen (longest 7 frames). Everybody moves at once 95 %.
  The same for the whole cast: head tilt (6 people).

  THE 2 WORST DEAD HOLDS (look at these frames)
   - frames 0 to 19: person 47, 20 frames = 0.7 s (body and mouth; blinks not recorded)
   - frames 0 to 11: person 31, 12 frames = 0.4 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```

### DepthWalkTest 
```
HOW ALIVE ARE THE PEOPLE: DepthWalkTest
  570 pictures read, frames 0 to 569. 5 people, 48 person-seconds, 2 shots.
  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.

                                           this video              a real person          good animation          in a word
   1 Nothing at all moves (share of time)  at most 8 %             0 %                    10 to 35 %              OK
   2 Longest dead hold                     at most 39 f = 1.3 s    about 2 to 4 s         20 to 45 f              OK
   3 Face still / body still               not recorded / 8 %      not in the table       70 % or less*           -
   4 Blinks a minute                       not recorded            17 to 26               12 to 26, holy 8 to 12  -
   5 Eye shifts in 10 s                    not recorded            about 30, most tiny    3 to 5                  -
   6 Head moves in 10 s                    0.0                     near always, talking   1 to 2, talking 4 to 8  DEAD
   7 Weight shifts a minute                0.0                     3 to 4                 2 to 4, holy 0 to 1     DEAD
   8 Hand moves in 10 s                    0.0                     about 4, talking       1 to 2 a sentence       DEAD
   9 Different poses in 10 s               1.0                     under 1 body shift     2 to 4                  DEAD
  10 Moves with a wind-up / overshoot      too few moves           always a small one     most moves              -
  11 Starts on the same frame as another   too few starts          rare, 12 to 21 f apart 4 to 45 f apart         -
  12 People who move alike                 100 %                   very different         20 to 50 % apart        DEAD
     * worked out by us from the blink and eye rows; the research table has no figure for it

  LIFE SCORE: not given. This file answers only 7 of the 12 lines, and stillness is not one it can settle.

  The main person of each shot alone: nothing moves 10 % of the time, longest dead hold 39 frames.
  Counting even moves too small to see: nothing moves 5 % of the time.
  Eyes: only the looks the scene asks for are in this file: 0.0 in 10 s.
  Everybody is still at once 6 % of the time they share the screen (longest 22 frames). Everybody moves at once 90 %.
  The same for the whole cast: head moves in 10 s (5 people), head up or down (5 people), head tilt (5 people), left arm unlike right (5 people).

  THE 3 WORST DEAD HOLDS (look at these frames)
   - frames 285 to 323: person 32, 39 frames = 1.3 s (body and mouth; blinks not recorded)
   - frames 0 to 26: person 22, 27 frames = 0.9 s (body and mouth; blinks not recorded)
   - frames 0 to 26: person 23, 27 frames = 0.9 s (body and mouth; blinks not recorded)

  This is a warning, not a fail. A still person can be right for the story.
```
