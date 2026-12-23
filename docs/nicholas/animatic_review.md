# Animatic review: nicholas ("Why Santa comes at night")

Made before any scene code, with the real voice (45.9 s). Files: `docs/nicholas/animatic.json` (version 3; versions 1 and 2
kept as `animatic_v1.json`, `animatic_v2.json`), render `out/animatic/nicholas_v3.mp4`, sheet `out/animatic/nicholas_v3_sheet.jpg`.
Tool: `npx tsx tools/make_animatic.ts docs/nicholas/animatic.json --render`. Result of version 3: **PASS, 0 fail, 7 warnings, 26 shots.**

## What each version found

**Version 1 (the script's shot table typed in as written): FAIL, 4 fails, 17 warnings.**
- The camera crossed the line between the father and Nicholas at "falls at his feet" (they swapped sides of the screen).
- Two shots asked for a low angle from far away: the camera would have stood under the floor.
- A zoom through the window started on a close shot of Nicholas (never a fast move on a holy figure), and the shot after it was 0.7 s.
- The watch and the third bag were two shots of the same view: a jump cut.
- "Next door" was carried by a camera move from his face: the father the line names was never in the picture.
- Nine words of text in the first two seconds; 22 words of verse in 1.7 s.

**Version 2: FAIL, 1 fail.** Changes: a new WIDE shot of the two houses side by side ("next door" in one picture, with the father
in his small window); hard cuts instead of the zoom; the watch and the third bag became ONE locked shot (the long stillness
is what makes the snap); the guess moved to the second shot; the verse cut to one faithful clause; the reverse angle kept on
the same side of the two men. The two-shot of the lift then had Nicholas in front of the father's face (the fail).

**Version 3: PASS.** The two-shot aims between the two men from the lane side. (The first render also crashed: a camera
target was typed as a list, the tool wants `{"at": [...]}`.)

## The seven warnings that stay, and why
1. **The headline sits on the face (shots 1 and 2).** The tool assumes the headline at 40 % of the height. In the build it sits
   at the top (above the hat) and Santa's eyes are near 36 %, as learned on Bury.
2. **The answer lands at 92 %.** On purpose: since 2026-12-20 the answer is the LAST line (the turn, the catch and the hood,
   is at 70 %).
3. **"SANTA CLAUS > SAINT NICHOLAS" repeats the caption.** The word captions are OFF until 5.65 s; the name line is the
   only text then.
4. **Shot 3 names the father and he is not in it.** He is in the picture 0.3 s later, in the wide shot.
5. **The verse is 14 words in a 1.7 s shot.** The card stays over the match cut into the last shot, in the same place:
   5.1 s on screen in all (it needs 3.2 s).
6. **The three daughters lie in a row.** They are asleep side by side on one mat; their heads are at three depths.

## Seen by eye on the sheet (each one is a note for the build)
- Shot 2: three texts would pile up. In the build they take turns: the headline from frame 0, the guess from 1.2 s, struck
  out at 2.7 s, both gone by 3.2 s, then the name line alone.
- Shot 4: at the tool's wide size Nicholas's window is cut by the left edge. The real shot is framed so that BOTH windows
  are whole, the warm one and the dark one.
- Shot 8 (the throw): the bag is small at full size. It is drawn larger than life by a quarter, with a pale rim from the
  moon, and its whole path stays inside the frame.
- Shot 23 (at his feet): Nicholas's near head covers a third of the frame. In the build only his shoulder and sleeve are in
  the corner, and the father has clear floor in front of him.
- Shots 25 and 26: the verse lies over the face in the rough. The card goes ABOVE the head (eyes near 44 %).
- The chase (shots 18 to 21) is four pictures in 2.5 s: the shortest is 0.55 s. Each is ONE thing that reads at once
  (a door, feet, a back ahead, a hand on a shoulder).

## Transitions planned here
Hard cuts on the word everywhere, except two MATCH cuts (Santa's face becomes young Nicholas's at "Legend"; Nicholas's
finger at his lips becomes Santa's at "Santa comes"): same size, same place, same eye line. A holy figure is never
morphed: both joins are plain cuts.

## Limits
Block figures do not act; the rough has no colour, light or sound. The cut score only finds bad cuts.
