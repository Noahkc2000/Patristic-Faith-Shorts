# sin: shots 34 to 40 (builder D), notes for the assembler

Written 2026-12-26. Time in the video: 84.47 s to 99.03 s (frames 2534 to 2970). Shot 41 is not here.

## Files

| File | What it is |
|---|---|
| `src/sin/SinShotsD.tsx` | exports `SinShotsD: React.FC<{frame: number}>` (frame of the WHOLE video; null outside its frames) and `D_FRAMES: [number, number]` |
| `src/sin/SinRootD.tsx` | registers `SinShotsDTest` (the seven shots with the voice, 437 frames) and `SinDHands` (a 2-frame sheet used to choose the hands by eye; not part of the video) |
| `src/sin/sin_phones_D.json` | the phoneme track of Adam's quoted line (91.0 to 93.6 s), made with `tools/mouth_track.py`. It lies in `src/sin/` because `src/data/` was outside this builder's folders. Move it if you like; change the import in `SinShotsD.tsx`. |
| `out/sin/D/sin_D.mp4` | the test clip |
| `out/sin/D/s34_a.png` ... `s40_c.png` | stills, three or four a shot |
| `out/sin/D/hands/` | full-size crops of every hand of 40 px or more (twice the size), and the pointing arm at eight moments |

In the assembly: `<SinShotsD frame={frame} />` under the captions and the sound. No captions, no sound, no headline inside.

## What each shot shows

| Shot | Time | Picture |
|---|---|---|
| 34 | 84.47 | Wide, a slow sideways move. Blue evening. The two crouch behind the fig bush; only heads show. Two long hard shadows lie toward the lens. Far behind them broad gold rays come walking between the trunks toward the hiding place. On "first" both sink lower. |
| 35 | 86.93 | Adam close, behind the leaves. The rays take their last steps and STOP behind him on "Where". His eyes move first, then his head comes up an inch and turns to the light. No mouth moves. Small label GENESIS 3:9. |
| 36 | 88.63 | Two-shot. Adam's forearm comes up out of the leaves; his INDEX finger points at Eve by "blamed" and is held, with one small jab on "wife". On "and God" the same finger goes straight up, toward the rays that stand between and behind the two. His head is turned away. Eve looks at him, then lowers her head. No mouth moves. |
| 37 | 91.23 | Adam alone, close (a step in from the two-shot). His mouth moves on his own words (phoneme track). The finger is still up on "The"; it comes down and folds while he says "woman whom", with a glance toward her (she is beside him, out of the picture on the right). On "You gave" his face turns up to the rays; on "to be with me" it sinks. Small label GENESIS 3:12. |
| 38 | 93.80 | The first full-length sight: both in tunics of skin, out in front of the bush. The rays stand right behind them and lie on the cloth; the ground at their feet is gold. He lifts his forearm and looks at the hide on it; she lays her hand on the hide over her heart and looks up. Small label GENESIS 3:21. |
| 39 | 95.63 | Wide, a little above. The light comes over the two and round to their faces. Tree shadows, the gold on the ground, the light on the people and both long shadows follow ONE moving light: the shadows run back to a small shape at the feet. Nothing fades. |
| 40 | 97.93 | Adam close, where Eve's face sits in frame 0 (eyes y 650, face x 700). His eyes come up on "looking", then his head lifts and turns to the light from the upper right. He is still rising at the cut. |

## What differs from the plan, and why

1. **The quoted words are not on cards.** Shots 35, 37 and 38 carry a small `Label` with the reference only (GENESIS 3:9, 3:12, 3:21), as shot 9 does with GENESIS 2:17. The brief says "small"; the captions carry the words. So the captions must NOT be quiet in these shots. The labels sit above the heads with 45 px of air or more (label y 318, 318, 292).
2. **Shot 34 and 36: the two are 1.25 m apart**, not shoulder to shoulder. The rig's arm is short: with the heads closer, the pointing finger ended in her hair. Both shots use the same places, so nothing jumps.
3. **Shot 36: the second point goes straight UP**, not at a slant. At a slant the hand read as a thumb. Straight up, back of the hand to us, it is the skill's own safe view (`point: -86, palm: [180, -85]`). The point at Eve is seen from the palm side (`palm: [90, 85]`): the index is the top edge of the hand and the three folded fingers are under it. From the back the thumb lay under the index and `qa_rig` warned POINT-FINGER (folded fingers on both sides).
   **`P_EVE` is a tried place.** With the hand 14 units nearer his body the rig drew the same pointing hand as a closed fist. Do not move it without a still.
4. **Shot 37 is Adam alone, not a two-shot.** The two heads together fill the width only at the size of shot 36, so a two-shot here was a jump between two look-alike frames (qa_all called it camera jitter at 6.5 s) and Adam's hair was cut by the left edge. Alone he is half as large again, his mouth reads, and nobody else's mouth can be in doubt. Eve's small reaction (her eyes go to him, then down) is whole in shot 36.
5. **Shot 38: no hand smooths a sleeve.** The rig's hand reaches only to its own centre line, so one hand cannot reach the other forearm, and the `smoothRobe` habit is switched off (people card, section 5). Adam lifts his forearm and looks at the hide on it; Eve's hand lies on the hide over her heart (`handOnChest`).
6. **Shot 39: the light goes over on the right side**, on one arc, from low behind them to high in front. With the light going round at a low height the shadow turned into a thin line seen from the side; on this arc it gets short before it swings.
7. **Shot 39 camera: elevation 14**, not 12, so the ground opens and the shadows read as long.
8. **Shot 35: Eve is out of frame.** No cheat: with the places above she is right of the frame edge.

## Things drawn or mixed in `SinShotsD.tsx` because the shared files lack them

- **`Shafts3D`**: the rays as flat sheets of light standing IN the 3D set (additive, depth-tested). A trunk or crown in front hides them, so they really pass between the trunks. Shots 34 to 40.
- **`WarmPool`**: gold light added to the ground itself where the rays stand (3D, additive). The ground warms only there.
- **`eveningLook(warm, key)`**: SinWorld's evening lifted to the colour script's value 44 (it was too dark to read on a phone) and my own warm palette; `toDawn` mixes the end of shot 39 and shot 40 toward SinWorld's dawn.
- **Shot 40's gold wash**: one soft-light gold gradient in the `ground` layer (under the people, over the 3D set), so the garden behind Adam carries the gold of shot 39's end. The people are painted over it: skin is not touched.
- **`InRays`**: a person in the rays is drawn a second time inside the ray shapes with CSS `brightness` only. Hue and saturation of skin stay as they are.
- **`Bush`**: SinWorld's `FigBushCover` is always full green; here it is muted and cooled for the evening with a CSS filter.
- **`BushShadow`**, **`cutBelow`**: the bush's own flat shadow; a crouching body is cut off inside the bush.
- **The crouch**: the rig cannot crouch in the bare look. The figure's place is let down 0.45 m (`SINK`) and the 2D bush hides everything below the collarbones.
- **`eyesOf`**: `lookX` / `lookY` in a shot are passed to the rig as `aim`.

## Limits and weak points (honest)

- **Eyes that look DOWN are weak.** The rig's `aim` moves the dark of the eye up and sideways clearly, down hardly. Adam's "eyes stay down" in shot 36 is carried by his head turned away and pitched down, not by the eyes.
- **Shots 35, 36 and 37: the leaf wall and dark ground fill the lower half.** In 36 the faces are small in the upper middle; a tighter frame put Eve under the buttons and Adam's hair off the left edge.
- **Shot 36: the pointing hand is about 90 px wide.** It reads as a pointing fist; the index is short. The fingertip stops about 15 px short of her hair.
- **Shot 37: Eve is not drawn.** She would stand half in the frame at the right edge; she is cheated 0.4 m out. Nobody sees her place change, but it is a cheat.
- **Shot 38: Adam's raised hand lies flat on the front of his tunic.** `qa_rig` reads it as "a hand on the hip" (FREE-ARM). By eye it is a hand laid on the garment while he looks down at it; it does not grip a fold.
- **Shot 35: the 3D fig bush fills the background** behind Adam. The rays there are 2D rays over the bush plus the 3D shafts above it. It reads as light arriving behind him; it is not as strong as shot 36.
- **The gold of shot 39's end and of shot 40 is a yellow gold**; in shot 40 the fig bush behind Adam turns yellow-green. Not the deeper gold of frame 0. Shot 41 has to carry the rest.
- **The hands in shot 40** hang at y 1500 to 1650, under the caption band and partly under the app's text. They are resting hands (backs shown, thumbs to the body).
- Skipped by this builder: `python tools/checklist.py sin --comp Sin` (the coordinator runs it) and the fresh-eyes pass.

## Check results (word for word)

Clip: `out/sin/D/sin_D.mp4`, 437 frames, 14.57 s, rendered 2026-12-26 19:26. `npx tsc --noEmit`: no error (0 in the whole project).

### `python tools/qa_all.py out/sin/D/sin_D.mp4`

```
QA FULL · out/sin/D/sin_D.mp4 · 14.6 s
  motion            WARN   WARN M3 camera jitter at s [13.5]
  frames            WARN   WARN DULL at 0.0, 0.5, 1.0, 1.5, 2.5 s (5 frames) — see the qa_frames rows in the log
  static/crossfade  PASS   VIDEO QA: PASS
  first 2 s         FAIL   FAIL — 3 fail, 1 warn
  event size        PASS   PASS: first shot runs to 2.0 s, camera zoom over it x1.092
  UI zones          PASS   RESULT  UI-ZONE CHECK: PASS  (0 to fix, 0 to look at)
  flicker           PASS   FLICKER: PASS (no part of the picture flashes for single frames)
  shots             WARN   WARN CAPFACE a face (eyes to chin/beard) sits in the caption band at 14.0–14.0 s
  retention         FAIL   76/100 · FAIL  R2 frame-1 contrast: 0.12 (target > 0.20: a dark crisp subject on a bright ground or the reverse)
  phone             WARN   WARN  FILE     colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for (tv, bt709, bt709, bt709)
QA RESULT: FAIL — fix these, re-render only the changed frames, run again
```

The two FAIL rows, opened:

- **first 2 s: `F1 FAIL frame-0 brightness 46`, `F2 FAIL value range p5-p95 105`, `F5 FAIL headline pixels on frame 0 0.00 %`.** This check judges the first two seconds of a VIDEO as its hook. Frame 0 of this clip is frame 2534 of the video (84.47 s): shot 34, the blue evening, the darkest picture of act 5 by the colour script (value 44; measured 46). No headline belongs there. The check is the wrong one for a clip cut from the middle; on the whole video it will look at the real frame 0. What is true in it: shot 34 is a quiet, dark picture for its first 1.5 s (the DULL row). I brightened the two faces, widened the far rays and the gold on the ground under them; the range went from 0.40 to 0.43, the check's line is about 0.45. Left as it is: the light is meant to be small and far here, and to grow.
- **retention: `FAIL R2 frame-1 contrast: 0.12`**, with `WARN R4 first visual change at 2.47 s`, `WARN R7 mute test ... captions visible in 1% of frames`, `WARN R9 loop: last frame vs frame 1 similarity 1/100`. The same reason: all four judge frame 1, the captions and the loop of a whole video. This clip has no captions by the brief and does not loop.

The WARN rows, opened:

- **`M3 camera jitter at s [13.5]`**: the half second after the hard cut from the wide shot 39 to the close shot 40 (frame 404 = 13.47 s). The camera of shot 40 is one slow eased push (2.20 m to 2.12 m); the pixels that move are Adam's head lifting in a close shot and the rays. No shake is in the code. (An earlier draft also had 6.5 s: that one was real, a jump between two look-alike two-shots; fixed by making shot 37 a single.)
- **`DULL at 0.0 to 1.5 s`** (shot 34) and **2.5 s** (the first frame of shot 35, before the rays arrive): see above. From 2.0 s and from 3.0 s the rows are clean.
- **`CAPFACE ... at 14.0 s`**: false. At 14.0 s (shot 40) the face is at y 300 to 990, eyes at y 650. The band y 1152 to 1420 holds only the cream tunic between two dark sleeve lines (`out/sin/D/_cap40.png`), which the detector takes for a face. No face and no hand is in the caption band in any shot.
- **`FILE colour labels`**: a draft render; `phone_view.py --upload` is for the final file.
- An earlier draft had `REPEAT shot #2 and #4 look like the same framing (corr 0.82)`: shots 35 and 37 were both Adam on the left with the light on the right. Fixed: shot 37 is seen from 30 degrees round, Adam in the middle, the light on his LEFT. The row is gone.

### `GL=angle node tools/probe_scene.mjs SinShotsDTest --every 3`

```
probed SinShotsDTest: 146 frames with people, 1549 reports, 1.8 min -> out/qa/SinShotsDTest_probe.json
cameras: 146 frames with a 3D set
on-screen text: 61 frames (check: python tools/qa_text_size.py out/qa/SinShotsDTest_probe.json)
```

### `node tools/qa_rig.mjs out/qa/SinShotsDTest_probe.json`

```
RIG AUDIT SinShotsDTest: 146 frames with people (every 3), 347 figure-frames
    1  WARN FREE-ARM

WARN FREE-ARM         0:09.6-0:10.1 (0.5 s in all, look at frame 297, 289 px wide)
       left figure (robe #C9B08A, bearded) — screen-left arm: empty hand at belt height with the elbow bent 92° — reads as a hand on the hip (2 figure-shots like this)

RESULT: PASS with warnings — 0 FAIL, 1 WARN
```

Looked at (frame 297, `out/sin/D/x38_mid.png`, `hands/38_adam_hand_on_tunic.png`): Adam's hand lies flat on the front of the tunic and he looks down at it. It is not on the hip. Left, and named under the weak points. (An earlier draft had `WARN POINT-FINGER`: fixed, see change 3.)

### `python tools/qa_phone.py out/sin/D/sin_D.mp4 --probe out/qa/SinShotsDTest_probe.json`

```
WARN  FILE     colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for (tv, bt709, bt709, bt709): when this is the final, make the file to upload: python tools/phone_view.py out/sin/D/sin_D.mp4 --upload
WARN  YOUTUBE  label "GENESIS 3:21" at 11.3 s (40 px): only 18 % is left in the 608 stream even at the scale of its own strokes (about 6 px), though the picture is calm: look at it
RESULT  PHONE CHECK: PASS  (0 to fix, 2 to look at)
```

The label warning is false: the label ends at the cut to shot 39 (frame 335 = 11.17 s; the probe's last text report is frame 333). At 11.3 s the check measured a place where no label is. In shot 38 the label is white with a dark edge and reads (`out/sin/D/s38_b.png`). Other rows: 3 labels, capitals 40 px, weakest contrast 10.1:1; a head is in the picture for all 14.6 s, typically 245 px wide.

### `GL=angle node tools/qa_fingers.mjs sin --every 45 SinShotsDTest`

```
FINGER COUNTER · sin · 10 picture(s)
  hands looked at: 44  (44 are 40 px or bigger, where every finger must count)
  finger pairs with a line between them: 63 of 65
  fingers the model shows that are skin in the picture: 91 of 168
  WARN MITTEN   SinShotsDTest f180 · right hand (point) at 404,688: no line between middle+ring, ring+little
  evidence: out\qa\fingers\sin\evidence_00.png
  RESULT: PASS  (0 fail, 24 warn)
```

The other 23 warnings are `WARN COVERED ... a resting hand is out of sight ... it is behind something`: the hands of the two behind the fig leaves in shots 34 to 37. They are meant to be hidden. MITTEN at frame 180 is the finger pointing up: the three folded fingers show as three knuckles with no line drawn between two of them (`hands/36_point_up.png`); by eye it reads as a fist with the index up. (An earlier draft had `FAIL HIDDEN f135 right hand (point)`: the pointing hand was still under the leaves with its finger out. Fixed: the finger comes out only when the hand has cleared the leaves.) Note: the tool writes to `out/qa/fingers/sin/`, a folder the other builders' runs share.

## The hands, one by one (`out/sin/D/hands/`)

| Crop | Honest line |
|---|---|
| `36_point_at_eve.png`, `36_point_at_eve_jab.png` | Index out along the top of the hand, three fingers folded under it with skin-dark lines, forearm with a shade tone, no wrist line. Reads as a pointing fist. The index is short and the whole hand is small in the frame (about 90 px). |
| `36_point_up.png` | The clearest hand of the seven shots: index straight up with nail and knuckle crease, three knuckles beside it, forearm from the elbow. |
| `36_arm_in_motion_8_moments.png` | The arm rising, pointing at her, the small jab, turning up. No moment shows a mitten or a second finger. |
| `37_finger_up.png`, `37_arm_coming_down_3_moments.png` | The same raised finger, larger (shot 37 is closer). It stays an index while it sinks, then is gone behind the leaves. |
| `38_start_four_hanging_hands.png` | Both hands of both people at the start of shot 38: backs shown, thumbs toward the body, fingers curled unevenly. Adam's two hands are not the same; Eve's two are close to mirror images. |
| `38_adam_hand_on_tunic.png` | Flat hand on the cloth, four fingers with nails and knuckle lines, thumb up. A little stiff: it lies on the cloth, it does not hold it. |
| `38_adam_hanging_hand.png`, `38_eve_hanging_hand.png` | Relaxed, back of the hand, uneven curl. Fine. |
| `38_eve_hand_on_chest.png` | From the `handOnChest` plan. Fingers spread a little, laid over the heart. Reads well. |
| `39_four_hanging_hands.png` | About 35 px each in the wide shot: under the 40 px line, they read as hands with fingers, not as paddles. |
| `40_adam_left_hand.png`, `40_adam_right_hand.png` | Large (about 110 px), at y 1500 to 1650, under the caption band. Finger lines, a nail, a shade tone. They are darker than the face (shade only, same hue) and the two are near mirror images of each other. |

## For the assembly

- Label times (so the captions can step aside if you want, they need not): GENESIS 3:9 from "Where" to the cut to 36; GENESIS 3:12 from "The" to the cut to 38; GENESIS 3:21 from "clothed" to the cut to 39. All three at y 292 to 318, centred near x 540 to 600.
- The last frame of shot 40 is still moving (the head is still lifting, the camera still pushing). Shot 41 must begin on the very next frame.
- Adam ends shot 40 with his face at x 700, eyes at y 650, looking up and to the picture's right; the light comes from the upper right.
- `SinDHands` in `SinRootD.tsx` is a 2-frame sheet for choosing hand poses. Remove it when the video is assembled if you want a clean composition list.

## After the coordinator's look (2026-12-26, evening)
- Every still and hand crop was opened at full size. The pointing hand is clearly the index finger in both directions; the
  hanging hands have their thumbs toward the body; nothing was sent back.
- ONE change: shot 40's gold was an acid yellow-green on the bush behind Adam (additive orange rays over green leaves). The
  3D ray sheets are now at 0.42 of their strength and the ground pool at 0.55 in that shot only. It now cuts softly into
  frame 0's pale green garden. Stills: `out/sin/D/v2_40_*.png`.
- Shot 39's hard-edged patch of light on the ground is the big tree's own cast shadow drawing back as the light goes over.
  In motion it reads as the dark leaving; kept.
- Still open for the hands sweep on the full draft: Adam's flat hand on the tunic (38) is a little stiff; the elbow of the
  pointing arm (36) is a sharp corner at 90 px.
- THE RIG'S DIP (found by measuring the clip): at the second `acting` cue of shot 40 the top of Adam's hair went 62 px down
  in 4 frames and back in 3 (the "M3 camera jitter at 13.5 s" of qa_all). `dipLift` / `liftOf` in `adamAt` and `eveAt` now
  take four fifths of it back for every later cue of every shot in this file. Measured again on shot 40: 12 px.
