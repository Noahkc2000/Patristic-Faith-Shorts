# Animatic review — daniel80 (2026-12-20)

`npx tsx tools/make_animatic.ts docs/daniel80/animatic.json --voice daniel80/voice.mp3 --render`
Real voice timings (45.8 s). Three versions; the older shot lists are kept as `animatic_v1.json` and `animatic_v2.json`.

| Version | Result | What changed |
|---|---|---|
| v1 | PASS, 17 warnings | the shot table typed in as written |
| v2 | PASS, 2 warnings (rendered: `out/animatic/daniel80_v2.mp4` + contact sheet) | one cast entry for Daniel in the storybook shots (the hook check could not find the named person); the "A YOUNG MAN?" label cut (it repeated the caption); "HIS RIVALS" became DANIEL 6:4; the second rival moved out of the sight line; the verse shot became an insert of his hands (two back views in a row were the same picture); the dusk-to-dawn cut marked as a time cut; the re-hook tag moved to "But Daniel went home" (40 %) |
| v3 | PASS, 2 warnings (review and camera checks only; not rendered again) | from looking at the v2 sheet: the storybook lions were cut off by the frame edges (moved in and back); "babylon falls" was all back and no city (now wide, soldiers on the sight line); a lion's head touched Daniel's head in the last shot (lions lower and further out); the stone shot showed no stone (wide, the king behind it, guards to the sides) |

## The two warnings kept on purpose
1. **"the headline sits on the face" (shot 1).** The animatic tool always draws the headline at 40 % of the height. In the
   build the headline sits ABOVE his head (8 to 16 %), as the hook lab learned on Bury.
2. **"the answer lands at 91 %".** The tool's default is 60 to 75 %. Our own curves say the opposite for this channel:
   Forgive lost viewers in the seconds that ran on after the answer (docs/WHAT_HOLDS_OUR_VIEWERS.md), so here the answer is
   the last line and nothing follows it.

## Seen by eye on the rendered sheet, for the build
- Shot 5 (the rivals): in the block version Daniel reads large. In the build he is SMALL and far, framed by a bright
  doorway, with the rival's dark shoulder close to the lens.
- Shot 12 (the call): the king's head must fill most of the opening; in the block version he is a dot.
- Shot 15: the three lions stay below Daniel's shoulder line and clear of his head on both sides.
- Camera plan check (`python tools/qa_camera_plan.py --name daniel80`): PASS, one warning (average shot 3.05 s against a
  target of 1.8 to 2.8). Kept: seven of the fifteen shots have an event inside them, so something changes every 1.5 to 3 s.

Limits: block figures do not act, there is no light, colour or sound, and v3 was not rendered.
