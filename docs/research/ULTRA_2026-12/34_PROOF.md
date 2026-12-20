# Task 34: the proof (part 1: twelve weak seconds rebuilt)

**In one line:** the twelve seconds of *Forgive* where the most viewers left were rebuilt with the new tools, and the old
and the new now play side by side in one clip. The published video is not changed.

- The reel: `out/ultra/t34/forgive_king_before_after.mp4` (12 s, old on the left, new on the right, the narrator's voice).
- The new clip alone: `out/ultra/t34/king_new.mp4`. One picture a second of both: `out/ultra/t34/before_after_sheet.jpg`.
- The code: `src/forgive/v11/KingRebuild.tsx` (comp `ForgiveKingRebuild`). Its numbers: `npx tsx tools/qa_king_rebuild.ts`.
- To make a reel of any two clips: `python tools/side_by_side.py OLD.mp4 NEW.mp4 OUT.mp4`.

## 1. Why these seconds

The retention sheet (`docs/forgive/retention_sheet.md`) shows the video falling from 85 % to 72 % of viewers between 16 and
26 s. Seconds 16 to 19 lost 1.5 to 2.1 times what the video's own trend expects. On screen in those seconds: a cut to a new
place with three new people on the line "Jesus told this story", and 1.5 s later a second new place where the servant is
seen only from behind and never moves.

## 2. What changed

| Line | Before (published) | After (rebuilt) | Tool that did it |
|---|---|---|---|
| "Jesus told this story." | a new street, three people | ONE person, the one from frame 0, close, an open hand | the one switch, a hand plan |
| "A servant owes a king 10,000 talents," | his back for 3 s, he never moves | he walks up to us, stops, looks up; his face the whole time; the camera settles on "10,000" | planned walk, camera standard spring, key word |
| "a mountain of silver, 60 million days of wages." | a cut to the heap alone, a cut to a small kneeling man | ONE pull-back: the wall behind him turns out to be the heap, the king's crowned head comes into the corner, and on "million" he falls to his knees | the spectacle plan (scale reveal), the hero plan, the story-pose shelf |
| "The king forgives all of it" | close, two fists at his sides | a little wider, his hand opens toward the man on "forgives" | a hand plan |
| "and takes the whole loss himself." | the hall, heap gone, nobody there | the SAME wide frame, heap gone, daylight in the doorway, the man gets up | the same camera, the story-pose shelf |

Counted: 7 shots became 4. The hall is entered by one cut instead of three. The heap is at true size for the first time
(10,000 talents is about 340 tonnes of silver: a loose pile some 4 m high).

## 3. Caught and fixed on the way (each by a picture or a check, before you saw anything)

1. First try: a high wide shot looked DOWN on the heap. It became a floor of coins and the man seemed to stand in it.
   Fixed: the camera is low and behind the king, so the heap towers.
2. The king was named but not in the picture for seven seconds. Fixed: his head and shoulder come into the corner as the
   camera pulls back past him.
3. The kneeling man's face was under the caption, then under YouTube's buttons. Fixed: the wide view was lowered and
   widened until his face sits above the caption band.
4. The "after" wall was a dull grey card. Fixed: daylight in the doorway (not shaded by the hall), pilasters, a dado.
5. The king's close shot cut his opening hand off at the frame edge and put the verse label on his crown. Fixed.
6. The foot check found the walker's planted feet drifting 2.9 px a frame. Cause: this rig carries a front walker's feet
   with the body. Fixed: a walk toward the lens is framed from the knees up (and the check no longer counts feet that are
   outside the picture).
7. The motion check found a one-frame jump where the man is handed from the walking rig to the kneeling rig. Fixed: both
   rigs get the same face plan and head turn, his glance back at the heap ends before the fall, and the hand-over sits on
   the first frame of the fall. One optional setting was added to the story-pose stage for this (`acting`).
8. The first plan of the one spectacle was 0.1 s too short for its recipe. Fixed in the numbers before any drawing.

## 4. The checks on the final clip

| Check | Result |
|---|---|
| Hero moment and spectacle as numbers (`qa_king_rebuild.ts`) | PASS |
| Rig audit, every frame (elbows, crossed arms, things over faces, rows) | PASS, 0 fail, 0 warn |
| Pose jumps | 0 |
| Finger counter, 10 pictures, 24 hands | PASS; a line between every pair of fingers (47 of 47); 7 warnings: resting hands partly behind the robe |
| Foot slide | PASS (the feet are outside the picture during the walk) |
| Text size and time | PASS; 1 warning: "MATTHEW 18" is up 0.7 s and a first read needs 0.8 s |
| Golden frames (finished videos unchanged) | see PROGRESS.md row T34 |
| Motion check on the picture | **FAIL as printed, examined:** it reports camera jumps at 2.9 s and 6.0 s and jitter. The camera path recorded by the probe has no jump and no jitter at all. What the check sees is the key word slamming in (2.9 s), the first frame of the fall (6.0 s) and a close figure that fills the frame while it walks and turns. The published stretch fails the same check at three seconds. |

## 5. What this does NOT show (plainly)

- **Nobody has watched it.** Whether these seconds now hold more viewers can only be learned from a real upload. It is a
  proof of craft, not of retention.
- **The sound is not rebuilt.** Both sides of the reel carry the narrator only (the music file is not on this PC).
- **Not used:** the one light plan (you approved it on 2026-12-20, after this clip was made; the clip does not have it),
  and cloth, turned bodies and the new proportions, which still wait for your yes.
- **Lost on purpose:** the old count-up number (43,510,000 rising to 60,000,000). The new clip says "60 MILLION DAYS'
  WAGES" once. The king's face is first seen 8.5 s into the clip (before that, his crown from behind).
- **Still weak:** the king's brows read a little stern while he forgives (the look is the published one). The heap is the
  old set's grey coin mound; it does not shine like silver.

## 6. Part 2 (the next new video, start to finish) is waiting for you

The next video is *Bury*. Two things only you can do stop it: (1) the script gate says NOT YET, because three cold readers
were lost in the last 12 seconds, so the ending needs your decision; (2) there is no recording yet. Everything before the
recording is done and on file: animatic (four versions), hook lab (pick B, prediction 64 to 72 %), hook plan (95 of 100),
colour script, hero moment and spectacle plans, performance sheet. `python tools/checklist.py bury` shows the next step.

## 7. Lessons (now rules)

- A wall can be the reveal: stand the person in front of the big thing, close, and pull back.
- A crowd of coins seen from above is a floor. Something huge is filmed from low down.
- A walk toward the lens is framed from the knees up.
- When one person is drawn by two rigs in one shot, give both the same face plan and head turn, and put the hand-over on
  the first frame of a big movement.
- The motion check reads a big close figure and a slamming word as camera movement. When it fails on a 3D shot, read the
  camera path the probe recorded before changing anything.
