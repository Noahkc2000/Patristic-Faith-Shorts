# Pro Look — what's new (plain English, 2026-12-16)

**The goal:** make the videos look like a big channel's without changing how they look at heart. Same characters, same sets,
same captions. Pro Look adds the finishing touches a top 2D studio adds.

## What it does
1. **Better outlines.** Each character's outer line is now thicker on the side away from the light and thinner toward it,
   the way a professional inker draws. Figures stop looking like paper cut-outs.
2. **Rounder bodies.** Every part (sleeve, arm, robe, hair) gets its own soft shadow on the side away from the light, plus a
   small shadow where one part overlaps another. Faces are protected, so there are no dark smudges on faces. Shading only
   makes things darker or lighter: **skin colour never changes** (a test, `tools/qa_skin_grade.py`, checks this).
3. **A colour grade per mood:** dawn, noon, golden, dusk, night, lamp, storm, holy, grief, hellfire, clean. These are gentle,
   like a film's colour pass.
4. **The subject pops.** The edges of the frame get slightly less colourful and the centre slightly more, with a soft pool of
   the scene's light colour on the subject. Your eye goes to the face first.

## Before / after
- Phone size, 10 shots from Christmas, Wise Men and Hell: `docs/research/pro_look/before_after_phone.jpg`
- Close-ups: `docs/research/pro_look/closeup_xm_0020.jpg`, `closeup_xm_0760.jpg`, `closeup_hell_0020.jpg`, `closeup_hell_1100.jpg`
- Watch it moving: open Remotion Studio (`npm run studio`), then **ProLookCompare**. The left half is the old look and the right
  half is Pro Look. Switch `video` between xm, wm and hell.

## Checks
- Old videos are **unchanged** unless Pro Look is switched on. Fresh renders were compared pixel by pixel with renders made
  before the change: 0 pixels differ.
- Skin colour test: PASS. The largest hue shift is 3.1° (the limit is 4°).
- "Subject pops" test (`qa_values`, colour hierarchy): 7 of the 10 shots warned before, 4 of 10 after.
- Honest note: the change is **subtle on a phone**. You feel it more than you see it. It makes the frame look more finished,
  but it can't fix an empty or brown-on-brown scene by itself.

## How to switch it on (for Claude)
Wrap a video in `<ProLook>` (from `src/engine/ProLook.tsx`). The rules are in `.claude/skills/pro-look/SKILL.md`. It is
**opt-in**: we turn it on for new videos after a full-size check.

## What would make the biggest difference next (from the audit of 30 stills)
1. **One accent colour per scene.** Almost every Christmas and Wise Men interior is brown on brown. Add a cool window, a blue
   night outside, or coloured clothing on the main person.
2. **Fill the empty dark floors and walls.** Many frames are more than half dark, empty mass. Frame tighter, or add what
   belongs there.
3. **No boxed text plates.** The Hell video's dark boxes behind words break our own no-boxes rule. Use outlined lettering.
4. **Finished far landscapes.** Some hills and mountains are still flat cards; use the nature kit.
5. **Fix the seam in the Hell opening sky** (a vertical line about 1/5 of the way across). It was already there before Pro Look.
6. Later builds: one matching label style, lines that thin with distance, and true 3/4 body turns.

Scores (12-point rubric, `.claude/skills/pro-look/references/RUBRIC.md`): about **13–15 / 24** before and about
**17–19 / 24** with Pro Look. The rest of the gap is in the scene design, not the rendering.
