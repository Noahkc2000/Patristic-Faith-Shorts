# The angle sheet for our rig (2026-12-28)

52 stills of one ordinary man of 2027 in the open court of the stage 5 test place. Comp `CameraAngleCell`
(`src/sheets/camera/AngleSheet.tsx`). The sheets: `out/camera_sheet/*.png`. The single full-size stills: `out/camera_sheet/cells/`.

1. **From the front, at eye level, every size from EWS to CU is good.** ECU is not: the light edge on the face goes ragged.
2. **From below he always draws well**, down to 25 degrees. But he gets no under-chin view: only the background says "low".
3. **From above he goes wrong early.** Up to 12 degrees is good. 13 to 25 is careful. Over 25 with a whole or close person: do not.
4. **Why:** the stage makes the whole figure smaller, not only shorter. He is 8 % too small at +12, 18 % at +25, 33 % at +40, 71 % at +70.
5. A high camera is for a very wide shot with small people (EWS): good at +25, careful at +40. **Straight down: never.**
6. **He never shows as a thin card.** The stage draws him facing the lens from every side. He turns with the camera like a weather vane.
7. So a camera that goes round him needs him DRAWN AGAIN for that side: `turned={turnedFor(cam, place, dir)}`.
8. Drawn again, these are good: 0 to 38 (front), 90 (side), 150 to 180 (back). 45 and 60: do not hold.
9. **Over the shoulder works** when the near person stands to one side. The engine's own `overShoulder()` hides the speaker behind the near head.
10. **The code limits agree in part.** Two are too loose or too strict, and one gives the wrong reason (see "The limits in the code").

## Every view

"Above / below" is the angle of the camera from his EYES, the same measure `Recipes.ts` checks. H = metres of picture height at him.

| View | Verdict | Why (what the picture shows) | File in `out/camera_sheet/` |
|---|---|---|---|
| EWS, H 24, eye level | GOOD | He is about 160 px tall. A place shot: the face cannot act | `1_sizes.png` |
| WS, H 7 | GOOD | Whole person, the place reads | `1_sizes.png` |
| FS, H 3.4 | GOOD | Whole person, feet on the floor, inside the safe part of the screen | `1_sizes.png` |
| MS, H 2.2 | GOOD, face and hands | His feet sit on the bottom edge, under the app's buttons. Need the feet? Use FS | `1_sizes.png` |
| MCU, H 1.65 | GOOD | Head to thighs, both hands in the picture | `1_sizes.png` |
| CU, H 1.35 | GOOD | The head is half the picture. The hands are cut at the edge | `1_sizes.png` |
| ECU, H 0.75 | CAREFUL | The hair is cut. The edge of the shade on his cheek is a ragged line. Ask for softer light (`edge` on `Lit`) and look | `1_sizes.png` |
| FS, 25 below | GOOD | Strong against the sky. The lens is 16 cm above the floor and had to be wider. Not on a holy figure (the code refuses it) | `2_height_FS.png` |
| FS, 12 below | GOOD | Weight, no fault | `2_height_FS.png` |
| FS, 12 above | GOOD | 8 % too small; not seen | `2_height_FS.png` |
| FS, 18 above | CAREFUL | 12 % too small. The floor starts to stand up behind him | `2_height_FS.png` |
| FS, 25 above | CAREFUL | The floor fills the picture, he still stands upright and looks straight at us. The shadow holds him down | `2_height_FS.png` |
| FS, 32 above | DO NOT | A front drawing laid on a map of the floor. 24 % too small | `2_height_FS.png` |
| FS, 40 above | DO NOT | The same, worse. He looks like a small doll. 33 % too small | `2_height_FS.png` |
| FS, 70 above (overhead) | DO NOT | A tiny man seen from the front, on a floor seen from above | `2_height_FS.png` |
| MCU, 35 below | CAREFUL | The drawing is clean, but it is the plain front face with sky behind. 35 degrees of camera give no more than 12 do | `3_height_MCU.png` |
| MCU, 25 and 12 below | GOOD | Clean. The low feeling comes from the sky and the wall line | `3_height_MCU.png` |
| MCU, 12 above | GOOD | A little smaller, no fault | `3_height_MCU.png` |
| MCU, 25 above | DO NOT | It is no longer an MCU: he has shrunk until his feet are in the picture | `3_height_MCU.png` |
| MCU, 40 and 70 above | DO NOT | A whole small man, then a doll | `3_height_MCU.png` |
| WS, 25 above | CAREFUL | Reads as "small and alone". The shadow holds him to the floor | `8_high_wide.png` |
| WS, 40 above | DO NOT | Upright on a floor seen from above | `8_high_wide.png` |
| EWS, 25 above | GOOD | The place and the pattern read; he is small enough | `8_high_wide.png` |
| EWS, 40 above | CAREFUL | The place is good. He is a small figurine: never the one the line is about | `8_high_wide.png` |
| Camera 15 round, front drawing | GOOD | Only the background has turned | `4_round_flat.png` |
| Camera 25 round, front drawing | CAREFUL | As a still it looks right. It is wrong the moment something shows which way he faces | `4_round_flat.png` |
| Camera 45 and 90 round, front drawing | DO NOT | He looks at us, though the arrow says he faces away to the side. At 90 it is simply another shot | `4_round_flat.png` |
| Camera 15 and 25 round, drawn again | GOOD | Body, face and arrow agree | `5_round_redrawn.png` |
| Camera 45 round, drawn again | DO NOT HOLD | One eye is gone and the nose does not stand out yet. Pass through only | `5_round_redrawn.png` |
| Camera 90 round, drawn again | GOOD | A clean side view | `5_round_redrawn.png` |
| Camera 180 round, drawn again | GOOD | A clean back | `5_round_redrawn.png` |
| Turned 0 | GOOD | Not the same drawing as the plain front: the robe folds, the arms and the tassels differ. Do not switch `turned` on inside a shot | `6_turned.png` |
| Turned 30 and 38 | GOOD | Both eyes, a clear direction | `6_turned.png` |
| Turned 60 | DO NOT HOLD | One eye, the beard comes loose from the face, the moustache floats, a bit of the far hand sticks out | `6_turned.png`, `9_turned_close.png` |
| Turned 90 | GOOD at FS, CAREFUL at MCU | Close, the mouth is a tiny mark: he should not speak a line from here | `6_turned.png`, `9_turned_close.png` |
| Turned 30 at MCU | GOOD | The best view for a talk between two people | `9_turned_close.png` |
| Turned 150 and 180 | GOOD | A clean back. There is no face: use it for "we go with him" | `6_turned.png` |
| Over the shoulder, `overShoulder()` as it is | DO NOT | The near head covers the speaker's face | `7_ots.png` |
| Over the shoulder, near person to one side | GOOD | The near person fills the left quarter, the speaker is whole and clear | `7_ots.png` |

**The numbers of the good over-the-shoulder shot.** The speaker: H 2.4, eyes at y 640 and x 730, camera 4 degrees up, lens 40. The near person
stands 1.4 m in front of the lens and 0.47 m to the left of it. He is drawn with `turnedFor`, so we see his back.

## The limits in the code (`Recipes.ts`)

| Limit | Do the pictures agree? |
|---|---|
| Round the side: 15 is fine | Yes |
| Round the side: 25 is refused | For a FRONT drawing that has a direction: yes. The reason written there, "the card shows", is not what happens. He turns to follow us. For a person who is drawn again it is too strict: up to 38 is good. `arcSmall` has no `turned` option yet |
| A held camera round the side | `lockOff` does not ask which way he faces. So nobody warns when a front drawing is filmed from 60 degrees |
| Height: warn at 25, refuse at 40, the same above and below | Not the same. From ABOVE it is too loose: warn at 15, refuse at 30 (whole and close sizes). From BELOW it fits |
| Height and size | Not in the code. A close size from 25 above is a different size. An EWS can take 40 |
| Holy: never 15 or more above, never 25 or more below | Not tested here (an ordinary man). Nothing in the pictures speaks against it |

These are proposals. No engine file was changed.

## Not proven / limits

- One man in one long robe, standing still. Not tested: women, children, bare legs, sitting, kneeling, lying, crowds, a holy figure.
- Stills only. No moving arc was filmed. "He turns with the camera" comes from the stills and from how the stage code places people.
- The verdicts are one maker's eye. No fresh viewer has looked at the sheets.
- The proposed 15 and 30 lie between tested angles (12, 18, 25, 32). They are a judgement, not a measurement.
- "Too small" is worked out: his drawn size against the true width of a person at that distance, at FS. MCU is a little worse.
- Our code has four size tables that do not agree: `SIZE` (`ShotPresets.ts`), `RIG_H` (`Rigs.ts`), the brief's own numbers, and the 2027 numbers in
  `docs/ideas/camera_when.json`. This sheet uses the last one for MS, MCU and CU, 3.4 m for FS, and `SIZE` for WS and EWS. ECU is `RIG_H`.
- Under the passage roof (3.4 m) a high camera has no room. That is why he stands in the open court.
- The yellow arrow is a mark on the sheet. It is not part of the picture.
- Not filmed: `pov` (it is an eye level shot) and `INSERT` (no person).

## Make it again

`python out/camera_sheet/make_sheet.py jobs`, then `GL=angle node out/sin/tools/shoot.mjs out/camera_sheet/jobs.json`, then
`python out/camera_sheet/make_sheet.py join`. About ten minutes.
