# Animatic review: baptism ("Why was Jesus baptized?")

Made before any scene code, with the real voice (35.0 s). Files: `docs/baptism/animatic.json` (version 4; versions 1 to 3 kept
as `animatic_v1.json`, `animatic_v2.json`, `animatic_v3.json`), film `out/animatic/baptism_v4.mp4`, sheet
`out/animatic/baptism_v4_sheet.jpg`. Tool: `npx tsx tools/make_animatic.ts docs/baptism/animatic.json --render`.
Result of version 4: **PASS, 0 fail, 4 warnings, 16 shots, mean shot 2.19 s.** Versions 2, 3 and 4 were rendered; version 1 was
only reviewed (no film).

## What each version found

**Version 1 (the beat sheet typed in as written, 15 shots): FAIL, 1 fail, 17 warnings.**
- The camera crossed the line between Jesus and the tax collector just before the last shot (they swapped sides).
- John fell out of the picture in the second shot, at the water line and when the sky opens. The first cut has to keep him.
- In the over-the-shoulder shot John's head was in front of Jesus's face.
- The caption band crossed a face in two shots; the people on the bank stood in rows; three people jumped places at a cut.

**Version 2: PASS, 0 fail, 4 warnings.** Changes: everyone in the line has one fixed place; the light on the line is seen from the
river, close on the tax collector (no line crossed); going under is two shots (above the water, then below it); the low shot of
the sky moved to the side so it is not a jump cut. An unrendered try at version 2 also had a fail: John stood in front of Jesus.

**Version 3: PASS, 0 fail, 4 warnings.** Fixed by eye from the version 2 sheet:
- Shot 1: the bowed man covered Jesus, who is the point of the shot. The bowed man is lower and Jesus higher up the bank.
- Shot 8: the tax collector stood right against Jesus. Jesus is alone in that shot.
- Shots 7 and 12: John had his back to us at the moment his face matters. He is turned to the side.
- Shot 14: a child stood in front of John.

**Version 4: PASS, 0 fail, 4 warnings.** In version 3's last picture Jesus's head slid over one of the tax collector's eyes. He
stands a step higher; his face is clear from the first frame of that shot to the last.

## The four warnings that stay, and why
1. **The answer lands at 91 %.** On purpose: the answer is the last line.
2. **The Matthew 3:15 card has 27 words in a 2.6 s shot.** It stays on through the next shot, 4.1 s in all. The tool wants 5.8 s,
   so it is still too long to read in full. The build lights only the words the voice says, or shortens the card.
3. **The caption band is close to a face in "john gives way".** On the sheet the words sit under the chin, not on the face.
4. **The same in "light on the line".** The same answer.

## The other checks on version 4
- `qa_camera_plan.py`: PASS, 0 failures, 1 warning (no high angle). Kept: Jesus is in almost every shot and the camera never
  looks down on Him.
- `qa_firstcut.py` on the shot table: PASS (the cut at 2.20 s keeps John and goes closer). On the typed plan it prints NOT JUDGED,
  because names alone cannot tell; it asks for the shot table.

## Still weak, for the build
- **Going under is not proved here.** The block figure only sinks to show the framing. With the water at 0.6 m on this figure,
  kneeling will not cover His head: the build needs a deeper place there, or a deeper bend. Decide it on a pose sheet first.
- **Shot 6 is tight.** The card ends just above John's hair. Check it with the real card.
- **Shot 15:** the words AN OLD READING touch the tax collector's hair. Frame him a little wider, or put the words beside him.
- **Shot 5 is long (5.5 s) with one framing.** John's hand has to carry it: up, back to his chest, then toward Jesus.
- **Shot 2:** John is a big soft shoulder at the left edge. Keep his cheek or beard in view, or nobody will know it is him.
- **The last picture is crowded** (three faces close together, three more behind). Keep the people behind soft and dim.
- Hands, faces, light, water and sound are not in an animatic. Nothing here says they work.
