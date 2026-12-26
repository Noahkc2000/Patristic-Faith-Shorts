# Animatic review: sin ("Where did sin come from?")

Made before any scene code, with the real voice (100.0 s, the times of `docs/sin/timing.md` after the pauses of the first
ten seconds were shortened). Files: `docs/sin/animatic.json` (version 3; versions 1 and 2 kept as `animatic_v1.json` and
`animatic_v2.json`), film `out/animatic/sin_v3.mp4`, sheet `out/animatic/sin_v3_sheet.jpg`.
Tool: `npx tsx tools/make_animatic.ts docs/sin/animatic.json --render`.
Result of version 3: **FAIL, 1 fail, 6 warnings, 41 shots, mean shot 2.44 s, average cut score 100.** The one fail is
the length (the tool allows 55 s; the owner allowed up to two minutes for this video). All three versions were rendered
and looked at: the sheet, and eight frames at full size.

## What each version found

**The first typed list (40 shots, never rendered): FAIL, 1 fail, 25 warnings.**
- Adam or Eve fell out of the picture in four two-person shots (the tall frame is narrow).
- The caption band crossed a face in six shots.
- The cut from the back view of the two to the front view crossed the line. Fixed by plan: a shot of the rays alone
  (what they look at) stands between the two views.
- The last cut was called a match cut but matched nothing: a wide shot of Adam against a close shot of Eve.
- Four shots in a row of about 2.7 s (a metronome) round St Basil.
- The frame-0 picture came three times the same way.

**Version 1 (41 shots, rendered): FAIL, 1 fail, 5 warnings.** Changes against the first list:
- The ending is three shots: the shadow shrinks (wide), ADAM'S FACE LIFTS into the light (close), then the match cut
  to Eve's face in frame 0. Now the two halves of the match are the same thing in the same place: a lit face.
- The three shadow shots are WIDE, with the people in the top quarter, so the lower frame is free for the shadow.
- St Basil's first shot runs on over "God made" (3.4 s) and the drawn eye gets 2.1 s: no metronome.
- Beat 12 (the reach finished) is turned 14 degrees from frame 0, so the picture comes back as a callback, not a copy.

**Version 2 (rendered): FAIL, 1 fail, 5 warnings.** Fixed by eye from the version 1 sheet and frames:
- "Turned to the light" (beat 4) was too close: Adam's back filled the frame and Eve was cut by the edge. It is a WIDE
  shot from behind and a little above: both in frame, the rays filling the top, their soft shadows behind them.
- "Two open paths": the caption lay right over the two small figures. They stand higher; the caption is below them.
- "The cool of the day": the same fault, the same fix.
- "Something left" (the spectacle): only Adam's back was in the frame. Both backs are in it now.
- "They saw themselves", "among the trees", "clothed anyway", "their eyes opened": one of the two was cut by the edge.
  Both are inside the frame.
- Shots 13 to 18 were six big heads in a row. "The serpent" now starts on the SNAKE on its branch (an insert), with
  only a woman's ear at the frame edge; the head shots after it are a two-shot, a close single and a tight two-shot.
- St Basil's lamp is the small bronze lamp ON the table (the era card), not a tall floor stand; his name tag reads
  ST BASIL THE GREAT, Caesarea, about AD 370 (he became bishop in 370; the homily is dated 369).

**Version 3 (rendered): FAIL, 1 fail, 6 warnings.** After the other checks:
- Every picture is now said in 30 words or fewer (the picture board gave 10 of 100 for long descriptions; now 100).
  The long descriptions are kept in each shot under `detail`, and in `docs/sin/build_brief.md`.
- "Like God" is filmed from the snake's side (22 degrees left), so the cut to "the reach finished" is not a jump cut.
- "God walking" is a point-of-view shot (Adam's eyes): the rays ARE what the two look at.
- Shot 2 says it is about Eve (it is her hand), so the first-cut check can judge it.
- Seen on the version 3 frames and fixed, then rendered once more under the same version: in "Adam knows" Eve's
  face was cut by the frame edge. Both faces are inside the frame now.
- Seen on the version 3 frames and left to the build (the animatic cannot place a card): the 1 TIMOTHY 2:14 card lies
  on Adam's hair in the hero shot, and the two cards of "the cut branch" lie on the back of his head. The brief says
  where the cards go (section 3).

## The one fail and the six warnings that stay, and why
1. **FAIL: "the video is 100.0 s", "55 s at most".** The tool's limit for a Short. The owner set this video's length
   (up to two minutes). Nothing in the plan can change it; the tool still renders and writes the shot table.
2. **"the headline sits on the face" (the reach).** The animatic always draws the headline at 40 % of the height. In
   the build the question sits BELOW Eve's chin, over the leaves (y 1040 to 1290), and her face and the fruit are above
   it. On the sheet the words cover the block face; in the video they will not.
3. **"the first cut is at 3.67 s" (wanted 2.0 to 2.8).** On purpose: the hook is one spoken line of two sentences, held
   on one picture in which something new happens at 0.85, 2.0 and 3.0 s (hook plan: `hook_len: held`).
4. **"the first cut drops the subject (Eve)".** The cut goes closer on HER hand; her face leaves the frame. The
   first-cut check passes it as an insert that is part of Eve (below). Look at the draft: it must be plainly her hand.
5. **"nobody in the first picture is named in line 1".** Line 1 names God, who is never drawn. The picture shows
   the person the question is about.
6. **"something comes after the payoff" (the shadow shrinks).** What comes after it is the lifting face and the match
   cut into frame 0, under the same last sentence: that is the loop the hidden ending asks for.
7. **"the head is wider than the frame" (fingers stop short).** It is a shot of a hand; no head is in it.

## The other checks on version 3
- `python tools/picture_board.py check docs/sin/animatic.json`: PICTURE BOARD: PASS, score 100/100, 41 pictures for
  41 lines, 26 not literal (rungs: comparison 5, evidence 9, example 1, literal 15, metaphor 5, symbol 3, time 3).
- `python tools/qa_camera_plan.py --name sin`: CAMERA PLAN: PASS with 0 warnings (continuity: 0 failures, 0 warnings).
  It also prints "camera card: none": no `camera_card.json` was written (the last two videos have none either).
- `python tools/qa_firstcut.py docs/sin/shots.json --json docs/sin/firstcut_plan.json`: FIRST CUT ON THE PLAN: PASS
  ("the first cut (3.67 s, 02 fingers stop short) goes to an insert the plan says is PART of eve").
- **Two marks made by hand in `docs/sin/shots.json`:** in "02 fingers stop short" and "13 the serpent" Eve is marked
  `"offscreen": true`, because in those two inserts her face is outside the frame (true to the plan). Without the marks
  the camera check reads the inserts as "the subject is outside the frame". If the animatic tool is run again it
  rewrites `shots.json`: run it with `--no-shots`, or put the two marks back.

## What the animatic cannot show (to check on the first real stills)
- Hands. The block figures have none: the reach, the fingers that stop, the taking, the pointing finger and St
  Basil's pen are words on the sheet. They are the heart of five shots.
- The shadow. The ground under the people is empty on the sheet. Its size is planned in the brief (section 3).
- Modesty. The block figure is a whole body in every shot. In the build nothing below the collarbone is seen before
  the fig leaves: the leaf and grass layers do that, and the brief says how.
- Light. The spectacle and the draining glow are only described.
