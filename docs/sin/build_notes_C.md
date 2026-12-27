# sin: build notes, builder C (shots 29 to 33, 70.53 s to 84.47 s)

Files: `src/sin/SinShotsC.tsx` (the five shots), `src/sin/SinRootC.tsx` (the test clip `SinShotsCTest`).
Stills and clip: `out/sin/C/` (`s29_a.png` ... `s33_c.png`, the two sheets `sheet_29_31.png` and `sheet_31_33.png`,
`sin_C.mp4`). `out/sin/C/qa.sh` runs the four checks again (`bash out/sin/C/qa.sh`, or `noclip` to keep the clip).
All times come from `sinTimes.ts` (`CUT[n]`, `at('word')`). No typed seconds drive a picture.

## What each shot shows

One spot, one light for shots 29 to 32: Adam stands at `A = [-0.6, 0, 3.2]`. The light is the grey look's own key
(`[0.08, 0.27, -0.96]`, 15.6 degrees up). His shadow is 3.6 times his height and falls toward +z. Adam is in the fig-leaf
state in every shot. No hand is in any picture: both hands hang inside the bush.

- **29, "his back to the light"** (0 to 55 in the test clip). The lens is on the light's side, 28 degrees up and 12
  degrees off the light's own line. Adam from behind, low left: the back of his head and his neck, the fig bush solid from
  the base of the neck down. A pale lane of light runs from the lens past him. His long hard shadow starts beside the bush
  and ends up right in a plain head and shoulders. The lane brightens from the cut to "shadow"; his head sinks a little on
  "either". Locked camera.
- **30, "light, man, shadow"** (56 to 128). The lens is on the shadow's own line, 11 degrees up, facing the light. Top to
  bottom: warm broad rays from the upper right behind him, Adam small in the bush (leaves to the collarbone, face sad,
  eyes down), then the shadow coming toward the lens: shoulders, then the head, ending above the caption band. On
  "something" a dry leaf blows out of the light over his shoulder, lands inside the shadow and goes dark there; the rays
  flare on "blocks". Locked camera.
- **31, "that is sin"** (129 to 214). The lens looks along the shadow from his side, 24 degrees down: the shadow is an
  upright head and shoulders that fills the frame. Nobody is in the picture. On "sin" the word SIN pops in, lying flat on
  the ground inside the shadow (bold yellow capitals, mapped onto the ground in perspective). On "Not" the S empties, on
  "thing" the I, on "God" the N: by "created" only the outline is left. Locked camera.
- **32, "a good creature, turned"** (215 to 296). Adam close, from the front, the leaves to his collarbone and across the
  whole frame. Warm shafts of light stand behind his far shoulder (picture right), never round his head; they brighten on
  "creature". He first looks half toward them. On "turning ... back" his head turns away from them and down, and his eyes
  drop. Mouth shut. Locked camera.
- **33, "the cut branch"** (297 to 417). A few steps away (`A33 = [1.6, 0, 6]`), the lens on the light's side. Adam's back,
  small, low left, in the fig bush. In front of him on the ground lies a cut bough 1.8 m long, its pale cut end toward
  the trunk. Its leaves go from green to a dry grey and curl, from the tip inward, over the shot. On the right stands the
  lit trunk it came from, with a pale cut scar, a green shoot beside the scar and its green crown at the upper right edge.
  No blade, nobody cutting. The lens comes down once, slowly (1.53 m to 1.08 m). Card "You shall surely die." GENESIS 2:17
  from "death?" until "nobody"; small label ROMANS 5:12 from "nobody" to the cut.

## Numbers measured on the stills

- Shot 30 shadow, measured on `s30_c.png`: shoulders about 315 px wide at y 960, head about 229 px wide, the tip at about
  y 1175. That is 5 px lower than the brief's y 1170, and 15 px above the caption band (y 1190). It is 53 to 57 % darker
  than the pale ground beside it (drawn at `dark 0.63`; at the kit's 0.57 it measured 47 to 52 %).
- Shot 32: head 441 px wide. Shot 30: head 128 px wide. Shot 33: head about 85 px wide (a back view).
- Shot 32, the rig's dip before the second face cue (the coordinator's note): the top of the hair dropped 57 px and came
  back within 7 frames. With the lift (`dipLift`, the same as in SinShotsA and SinShotsD) it is 13 px.
- Shot 33: the card's lower edge is at y 520, the top of his hair at y 585 (65 px of air). The green shoot stays under
  the card with about 20 px of air at its closest (frame 376 of the clip).

## Differences from the brief, and why

1. **The ONE tree is not in these five shots** (`<Garden oneTree={false} fruit={false}>`). It stands at the origin, in the
   light's path to this spot. These shots need three things only: light, man, shadow.
2. **Shot 31 is seen from the man's side, looking along the shadow**, not from above. From above the shadow's head is a
   long oval and the whole thing read as a keyhole. From here it reads at once as a person's head and shoulders.
3. **The shadow is 1.5 times as wide as the body** (`wide 1.5` on `GroundShadow`), so its end is over 200 px wide in shot 30
   and reads as shoulders and a head. Its length and its direction are the light's.
4. **Drawn here, not in SinWorld** (all 2D, all in `SinShotsC.tsx`): the bare pale ground patch (`Bare`), the lane of light
   (`Lane`), the small stones (`Stones`), the fig bush Adam stands in and its shadow (`FigBush`, `BushShadow`), the blown
   leaf, the word on the ground (`GroundWord`), the warm shafts of shot 32 (`Shafts`), the bough and the shoot (`Bough`,
   `Sprig`), the ground mist of shot 33.
   - Why the bare patch: the 3D grass tufts stand everywhere, and from a low lens the nearest ones were as tall as the man
     and lay over the shadow. 2D art covers 3D, so the patch gives clean ground for the shadow.
   - Why the shafts: the world's `Rays` are a screen blend and vanish over a pale sky. Shot 32 uses both.
5. **Shot 33 does not use the world's cut tree (`CUT`) or `CutBranch`.** The world's scar and branch are on the side of that
   trunk that faces away from the light, and that trunk stands in the shade of the hiding trees. A back view of Adam needs
   the lens on the light's side. So a tree of the same kit (`GardenTree`, kind `tall`) stands at `[-0.2, 0, -3.4]`, in the
   lit strip, and only in shot 33's set. It is not in the frames of shots 29 to 32.
6. **The bough is 1.8 m and greys, it does not brown.** The brief asks for the same grey as Adam's turned back.
7. **The come-down in shot 33 is small** (0.45 m, 1.8 degrees). A bigger one puts his head under the card or the bough in
   the caption band.
8. **The trunk is lit and pale, not green.** The green is the shoot beside the scar and the crown at the frame's edge.
9. **Shot 32 is a front view with the head turning away**, which the brief allows. The fig-leaf look cannot use `turned=`.
10. **The verse card is lit whole** (`allLit`): the narrator does not say the verse.
11. **Captions.** `C_QUIET` in `SinRootC.tsx` keeps the captions quiet from the cut of shot 31 until "Not", while the word
    SIN on the ground says the word the voice says. The assembler can use the same window. In the test clip the shots and
    the captions sit inside `<Sequence from={-C_FRAMES[0]}>`: `LampCaptions` does not shift with its `t` prop.
12. **The word SIN has a thin dark line round the yellow.** Without it the outline measured 4.4:1 against the shadow.
    The outline is made from the whole letter minus the same letter worn down from its edge (two SVG filters). A plain
    stroke on see-through letters showed the lines where the N's own parts overlap.
13. **Shot 32 has two face cues** (sad, then concern on "turning"). The rig dips the body before the second one. The
    figure is lifted by `dipLift`, the same way as in SinShotsA and SinShotsD.

## Not done, or not good enough

- **Shot 33 is the weakest.** Adam is small (head 85 px). The bough is about 500 px long and its cut end about 45 px: clear,
  not large. The trunk reads pale, not green. The nearest grass is under a ground mist because the tufts were too big
  there. The tree is a local one.
- **In the wide shots Adam is a head above a mound of leaves.** That follows from the cover rule (no bare shoulder, nothing
  below the collarbone). No arm, hand or leg is seen in any of the five shots.
- **Shot 30's shadow reads as a bell and a ball**: the bush's own shadow joins the shoulders. It is a head and shoulders,
  but the body between is hidden.
- **Shot 31's shadow has straight sides** (the kit's body shape at this width). It reads as a person, a little like a coat.
- **Shot 32: the lower 45 % of the frame is leaves.**
- **The phone check warns on the word SIN once it is an outline** ("weakest part 1.3:1"): the inside of a hollow letter
  is the shadow itself. That is the picture the brief asks for. The outline's ring is about 7 px wide on screen and the
  check's strongest contrast in the box is 9.2:1. I looked at the crop: it reads.
- **"GENESIS 2:17" on the verse card is 31 to 32 px** and thin (the phone check's warning). That line is the shared verse
  card's own. I did not change the kit.
- No hand crops: no hand is seen. `out/sin/C/hands/all_hands_under_the_leaves.png` is the finger check's own picture of
  where each hand is (all under leaves).

## Checks (on the final clip, 418 frames, 13.95 s, with sound)

- `qa_all.py`: `QA RESULT: PASS (warnings: look at them)`. The warnings: SOFT at 4.5 to 6.5 s (shot 31 is a flat shadow
  on bare ground, by design); the "first 2 s" and "retention" rows judge an opening, and this clip is the middle of the
  video; shot 33 is 4.0 s long and changes inside (card, label, the leaves greying, the come-down); the file's colour
  labels (a draft clip); "GENESIS 2:17" 31 px (the shared verse card).
- rig audit (`probe_scene.mjs --every 3`, then `qa_rig.mjs`): `RESULT: PASS — 0 FAIL, 0 WARN`.
- `qa_phone.py`: `RESULT  PHONE CHECK: PASS  (0 to fix, 3 to look at)`: the colour labels, the hollow word SIN, the
  thin "GENESIS 2:17" line.
- `qa_fingers.mjs`: `RESULT: PASS  (0 fail, 10 warn)`. The 10 warnings are all "COVERED": the resting hands are behind the
  leaves, on purpose.
- The rig audit and the finger check ran before the last change (the green shoot of shot 33 moved down). That change
  touches no person and no word.
- `npx tsc --noEmit`: no error in `SinShotsC.tsx` or `SinRootC.tsx`.

The outputs are in `out/sin/C/`: `qa_all.txt`, `probe.txt`, `qa_rig.txt`, `qa_phone.txt`, `qa_fingers.txt`.

## After the coordinator's look (2026-12-26, night)
Both sheets and four stills at a larger size were opened. Kept as built. The strongest picture is shot 31 (the word SIN
emptying inside the shadow). To be judged again by fresh eyes on the full draft: in the wide shots 29, 30 and 33 Adam is
a head on a mound of leaves, which is the cover rule's price; shot 33's cut bough is small and the stub on the trunk
reads as a disc beside it. The caption window of shot 31 is in `SinVideo.tsx` (`QUIET`).
