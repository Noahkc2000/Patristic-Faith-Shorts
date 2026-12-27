# sin: shots 13 to 25 (builder B), notes for the assembler

Written 2026-12-26. Time in the video: 32.97 s to 62.33 s (frames 989 to 1869). The serpent, the reach finished, the
hero moment (Adam's bite, shot 17) and the one spectacle (the light leaves, shot 25).

## Files

| File | What it is |
|---|---|
| `src/sin/SinShotsB.tsx` | exports `SinShotsB: React.FC<{frame: number}>` (frame of the WHOLE video; null outside its frames), `B_FRAMES: [number, number]` = `[989, 1870]`, `B_QUIET`, `B_CUTS`, `SPECTACLE_B`, `HandSheetB` |
| `src/sin/SinShotsBParts.tsx` | the 2D pieces of these shots: the arm, the hand wrapper, the snake, the limb, the beams and shafts, the grass, the bush wrapper, the pale ground, the fly |
| `src/sin/SinRootB.tsx` | registers ONE test composition, `SinShotsBTest` (881 frames, with the voice and captions). Prop `sheet` 1 or 2 shows the sheet of hands instead (a builder's aid, not part of the video). Export name `SinCompsB` |
| `out/sin/B/sin_B.mp4` | the test clip (881 frames, 29.37 s): the full render of 22:07 with shots 14, 16, 23 and 25 rendered again on their own and joined in by `out/sin/B/splice.sh`; `splice_check.py` shows that no frame slipped |
| `out/sin/B/stills/s13_f002.png` ... `s25_f878.png` | 44 stills, three or more a shot, cut at full size out of the clip by `out/sin/B/stills.py` (the number is the frame of the test clip) |
| `out/sin/B/hands/` | full-size crops of every hand of 40 px or more, cut out of the clip (name: shot, frame, whose hand), made by `out/sin/B/handcrops.py`; `sheet1.png` and `sheet2.png` are the sheets of hand candidates |
| `out/sin/B/qa.sh`, `qa_*.txt`, `probe.txt` | the checks and what they printed (`colour_script_B.json` is the colour script's act 2 alone, its times moved by 32.97 s, for `qa_hue.py`) |

In the assembly: `<SinShotsB frame={frame} />` under the captions and the sound. No captions and no sound inside. The
words on the picture are the cards of shots 14, 17, 21 and 23, drawn here with `Label`.

## For the captions and the sound

- `B_QUIET` (seconds): `[41.61, 42.79]` (the card NOT DECEIVED says the voice's words) and `[51.67, 52.87]` (NOT
  ASHAMED). Keep the caption quiet there.
- `B_CUTS`: every cut of these shots, and one cut INSIDE shot 19 (`CUT19B`, 47.62 s: Eve alone, then Adam alone).
  Clear a finished caption at each.
- The bite is on frame 1295 (43.16 s, the word "ate"): the fruit covers his mouth from 43.15 s; the bite shows 2 frames
  later. The stem snaps at 38.65 s (shot 15, 0.62 s after its cut). The fig leaf tears at 49.82 s (shot 20). The fly
  lands at 59.02 s and leaves at 59.48 s (shot 24).
- `SPECTACLE_B`: `{kind: 'transformation', at: 61.54, turn: 1.2, hold: 0.8, flash: 0, shake: 0, holy: true}`. Quiet
  beat from 59.84 s, the turn from 60.34 s, all grey at 61.54 s, held to the cut at 62.33 s.

## What each shot shows

| Shot | Time | Picture |
|---|---|---|
| 13 | 32.97 | The light is a step cooler from here on: the leaf shade of the one tree (see the differences, 1). The low branch of the one tree, close, with its one fruit. A real snake lies coiled round the branch in the tree's shade (three fat turns, dark lozenges, a thin tail toward the trunk). On "serpent" the coils draw together; on "offered" the head comes down beside the fruit, slowly; the tongue tastes the air once on "shortcut". No face, no fangs, no strike. No person is in the frame. A slow push. |
| 14 | 35.13 | Eve close, from the collarbone up in the leaves, with the branch, the fruit and the snake at her left; all of her hair stands inside the frame. The snake's head hangs at the left, well clear of her hair. Her eyes are on the rays at the cut; on "like" they leave the rays (eyes first, then the head turns to the voice). On "without God" the rays slide out of the picture and her face goes into shade; the snake draws back up; her right hand comes up out of the leaves to an inch under the fruit. Card GENESIS 3:5, small, top right. |
| 15 | 38.03 | The opening's close frame of hand and fruit. The hand rises the last inch, the fingers close round the fruit, the branch bows, the stem lets go, the branch springs back and one leaf falls; the hand carries the fruit down. |
| 16 | 39.30 | Two-shot from the collarbone up in the leaves, Adam at the right, nearer and larger. Eve holds the fruit out on her cupped left hand in the gap between them. Adam's eyes are on it; on "didn't" they go UP to the light at the upper right and his head follows; on "Scripture" they come back down and his face sets. On "he was" his right hand comes up out of the leaves beside the fruit, open for it. |
| 17 | 41.63 | THE HERO MOMENT. Adam alone, close, level lens. He holds the fruit up in his right hand beside his face. Card NOT DECEIVED / 1 TIMOTHY 2:14 over his head. His eyes go up to the rays once more and come back to the fruit; a breath; the hand brings the fruit across to his mouth; on "ate" the fruit covers the mouth; the hand comes down an inch and a clean round bite is gone from the top of the fruit. No teeth, no chewing, no juice. From "anyway" the gold starts to leave the light. One slow push of 3 in 100 that arrives 3 frames before the bite. |
| 18 | 44.27 | Both faces again, without the fruit: wider than shot 16, lower in the frame and from the other side, so more of the garden is seen losing its light. The garden round them runs from the leaf shade to grey and the rays thin to nothing. On "opened" both pairs of eyes widen; Adam's head sinks between his shoulders, Eve's eyes drop and her head turns from him. Mouths shut. |
| 19 | 45.83 | Eve alone in the grey light: she looks toward him, then down at herself; her left forearm comes up across her chest and the hand closes on her far shoulder, over her hair; her head turns away and down. At 47.62 a hard cut to Adam alone, a step looser and left of the middle: eyes down, his right forearm comes up across his chest, the hand on his far shoulder beside the beard; his head turns away. Nothing below the collarbone is seen: the leaves stand to the collar line and each forearm lies over them. |
| 20 | 48.93 | Eve at the fig bush (lobed fig leaves, not the tree's oval leaf), her face in the frame with her hand. Her right hand closes round the foot of a leaf of a fig sprig (four fingers over the leaf, the hand of shot 15), pulls on "ran", the stalk tears on "leaves", the sprig whips back; the hand takes the leaf down behind the bush. Pale low rays stand between the trunks behind her. |
| 21 | 50.63 | The two come in low behind the fig bush between the trunks and look back the way they came; on "ashamed" both heads go down and they sink lower. Card NOT ASHAMED / GENESIS 2:25. Grass at our feet. One slow sideways move. |
| 22 | 52.87 | Wide, from a little above. The two small in the top quarter behind the bush, the low rays behind them. On "hid" two long hard shadows run down the pale ground toward the lens, each ending in a head and shoulders just above the caption band. |
| 23 | 55.10 | BEFORE / AFTER, side by side, one long lens from one place. Each half's picture is moved toward the middle, so the outer heads and the thin frames stand clear of the 50 px a tall iPhone cuts off each side. Left: the gold morning, the two turned to the light, no long shadow. Right: grey, the two hidden, faces down, their shadows before them. A thin frame runs round each half in turn on "changed". |
| 24 | 57.97 | The bitten fruit on the ground, very close, grey light, dark grass behind. A fly comes in on "didn't", is down on the fruit on "create", walks a step and leaves before the cut. Nothing comes out of the fruit. |
| 25 | 59.83 | THE ONE SPECTACLE. Locked, from the side of the light: two backs, leaves to their shoulder blades, grass before us. Two broad gold rays lie on the two, on the leaves and on the grass. The rays lift off, back up their own line; one soft front travels from the far trees to the bottom of the frame, gold before it, grey behind. Held grey 0.8 s. No flash, no shake, no edge light. |

## What differs from the brief or from hero.md, and why

1. **The light of shots 13 to 17 is the leaf shade of the one tree, not the gold dawn of the opening.** The colour script
   starts its second act at shot 13 ("leaf shade at the one tree when the serpent speaks", neutral with green). These
   shots use builder A's morning with its grass turned half way from gold-green to leaf green (`SHADE`) and 10 to 30 % of
   the grey garden mixed in (`lightOf`). So shots 14 and 15, which repeat the opening's picture, are greener and cooler
   than the opening. The first build used the opening's dawn look; measured the way `qa_hue.py` measures, shots 13 and 15
   led yellow at 71 to 82 %; they now lead green at 70 to 78 %. Skin is untouched (`Lit` changes brightness only).
   **Shot 13 has no person in the frame.** It is the branch she stands under, with the frame-0 fruit. The snake has one
   plain dark eye bead and one tongue flick; no face, no mouth line.
2. **Shot 16: the fruit on Eve's palm shows no bite.** hero.md says "the bitten fruit". On a fruit this small (46 px
   radius) the kit's bite read as a white dot, like an eye. Her bite is taken to be on the side turned from the lens.
   The only bite seen in these shots is Adam's (shots 17 and 24).
3. **Shot 16 to 17: the take is finished across the cut.** Shot 16 ends as his fingers reach the fruit; shot 17 starts
   with it in his hand. Eve is not in shot 17.
4. **Shot 17: the fruit is held up beside his face, not at chest height.** His chest is under the leaves. The hand, the
   wrist and the forearm are drawn OVER the leaf cover (in his own light), so the whole hand is seen; a row of the
   cover's own dark leaves lies where the arm comes out, above the caption band. After the bite the hand comes down
   57 px ("an inch" at this size).
5. **Shot 15: the hand is drawn with right-hand anatomy** (`side: -1`). The opening's `HandShot` draws the same hand
   with `side={1}`, so the thumb lies on the other side there (see "Found in other files").
6. **Shot 19 is two singles with a hard cut inside it** (`CUT19B`), not one two-shot: each of them is alone in a frame
   for the first time. "Arms crossing to cover" is one arm each, drawn over the leaf cover: the forearm rises across the
   chest and the hand lies level on the far shoulder, half in the leaves. (The rig's head is large and its neck short: a
   hand laid higher read as a hand at the cheek, and a hand out at the shoulder with the fingers up read as a wave.)
7. **Shot 20 shows one tearing hand (Eve's), with her face.** Adam is not in it.
8. **Shot 23 is a left / right split of one long-lens camera** (fov 25), each half 540 px wide. The picture of the left
   half is moved 13 px to the right and that of the right half 31 px to the left; the thin frames run from x 58 to 522
   and from x 558 to 1022; BEFORE and AFTER sit at x 290 and x 790.
9. **Shots 21 to 25: the two crouch 0.95 m apart,** 0.15 m nearer each other than in builder D's shots 34 to 37, so both
   shadows stay inside one frame.
10. **Shot 24: the fly lands on "create"** as the brief says; it comes in on "didn't".
11. **Shot 25: leaves to the shoulder blades, not "from the waist up in grass"** (the modesty rule of the build brief).
    The rays lean from the upper LEFT here: this lens stands on the side of the light, so they come over our shoulder.
    They are laid under the two and, a second time, over the leaves and grass only: no paint of light lies on skin.
    Both pictures of the turn are the grey garden; only the rays, their pool on the grass and the glow on the leaves
    leave.
12. **The rig's dip before a change of face** (the coordinator's note): every person here is drawn through `EveL` /
    `AdamL`, which lift the figure by four fifths of that dip (`0.8 * 25 * scale * sin(...)`, from 4 frames before the
    cue to 3 after). The top of the hair was measured frame by frame round every later cue; what is left is under
    "Limits and weak points".
13. **Sides of the frame.** A tall iPhone cuts about 50 px off each side, so the two-shots and Eve's close shot are
    framed a little wider than first built: no head or hair comes nearer than 59 px to a side (shot 14: 59 to 73 px;
    shot 16: 64 px; shot 18: 71 px; shot 23: 74 px and 70 px). In shot 15 the arm leaves the frame at the right, as in
    the opening's shot 2. In shots 20 and 21 the people come in from the right during the first half second.
14. **Faces:** `realization` and `afraid` open the mouth, so `wonder` and `worried` are used instead. No mouth opens
    in these shots.

## Things drawn or wrapped locally because the shared files lack them

All in `SinShotsBParts.tsx` unless said. Nothing shared was changed.

- **`Arm`**: one bare arm as one tapering piece of skin. Its outline is a filled shape that thins to the hand's own line
  at the wrist; the shade thins away before the wrist; nothing crosses the wrist. `fleshHand` / `wristFor` / `handPose`
  / `tipsOf`: the rig's own hand model (`drawTrueHand`) with the flesh look, placed FROM the thing it holds.
- **`LitOver`** (in `SinShotsB.tsx`): an arm and hand drawn in the stage's `over` layer, wrapped in the same
  `LampstandStyle` + `Lit` + `lightPlan3` as the person's own figure (imports from `src/engine/Lampstand`,
  `src/engine/light/LightKit`, `src/engine/light/LightPlan3`).
- **`LeafRow`**: a short row of the leaf cover's own leaves over the place where a drawn arm comes out.
- **`snakeOn`**: the snake. **`LimbArt`**: the low limb of the one tree as flat art from the trunk to the drawn branch,
  so a close lens sees one limb (the 3D limb ends in a square cut and `FruitBranch`'s `root` bar read as a plank).
- **`Beams`**, **`Shafts`**, **`LightPool`**: the gold rays strong enough for a bright ground; hand-placed shafts for
  shot 25. **`TallGrass`**, **`Tufts`**, **`bladeD`**: this file's own copies of builder A's grass.
- **`Bush`**: SinWorld's `FigBushCover` muted for the grey light with a CSS filter. **`cutBelow`**, **`BushShadow`**,
  **`PaleGround`**: as in builder D's file. **`TrunkArt`**, **`Fly`**.
- **The crouch**: the figure's place is let down 0.45 m (`SINK`) behind the 2D bush, as in D's shots.
- **Shot 25, the quiet beat carried through the turn.** The kit's `Transformation` lays its quiet beat (12 % of black) over
  the picture only before the turn and drops it on the first frame of the turn: the whole picture jumped 12 % brighter in
  one frame (measured on the clip: mean 95.7 to 107.7 of 255 at frame 823). `Shot25` lays the same beat on through the
  turn, on the kit's own curve (`s.hush`), so nothing flashes. The kit file was not changed; whoever owns
  `src/fx/spectacle/Spectacle.tsx` may want the same two lines there.
- **Shot 25, one stage seed.** `SinStage` drifts the whole picture slowly, keyed by its `seed`. The two pictures of the turn
  (gold, grey) must share one seed, or the grey one stands 10 px beside the gold one inside the travelling front and every
  leaf is drawn twice (found by `qa_all`'s motion row, 28.0 s of the clip). Both use `seed="sB25"`; each has its own sky id.
- **`GROUND24`**: the grey garden's ground a hair cooler, for shot 24 only: this close the shared grey ground read olive.
- **`FAR24`**: dark far grass behind the fallen fruit. This close, the garden's small 3D flowers are large yellow and
  white boxes; the far grass hides them.

## Found in other files (not changed; for whoever owns them)

- `src/sin/SinOpen.tsx`, `HandShot` (shot 2): Eve's right hand is drawn with `side={1}`, which is the hand model's LEFT
  hand (the thumb comes out on the near side). `OpenReach` uses `side={-1}`. With `side={-1}` and roll -44 the same
  geometry holds and the thumb goes behind the fruit, as in shot 15.
- `src/sin/SinOpen.tsx`, `OpenReach`: `aim={[-lx, ly]}` looks sign-reversed (in this rig aim x positive = picture
  right).
- `src/sin/SinOpen.tsx`, `ReachArm`: a heavy outline of one width and a shade band that ends in a straight line at the
  hand. That is the wrist seam taken out of `Arm` here.

## Limits and weak points

- **Weakest shot: 19.** One arm each, not two arms crossing. The hand lies level on the far shoulder, half in the leaves;
  Adam's shoulder is under the leaves, so his fingers end over the leaves beside his beard.
- **Weakest hand: Adam's reaching hand at the end of shot 16** (`hands/shot16_f258_adam_right_reaching.png`): it is laid
  flat against the side of the fruit for the last 8 frames before the cut and does not yet close on it.
- Shot 16: the fruit on Eve's palm shows no bite (differences, 2).
- Shot 17: after the bite the fruit stays in front of his mouth to the cut, so his closed mouth is not seen again.
- Shot 23: BEFORE and AFTER are on screen with the caption: three words to read at once, for 2.9 s.
- Shot 15: a faint edge of shade shows on the forearm a hand's length behind the knuckles
  (`hands/shot15_f158_eve_right_open_under_fruit.png`).
- Shot 24: the ground under the fruit is a plain grey with little texture.
- Shot 25: the light is read on the leaves and the grass. Nothing is painted on skin or hair, so the two backs themselves
  only grow a little darker as the rays lift.
- The rig's dip before a later change of face is lifted by four fifths, not all of it. Measured on the clip, the top of the
  hair still goes down and back by 7 to 12 px on a close head (shot 14 Eve 10 px, shot 16 Adam 7 px and Eve 7 px, shot 17
  Adam 12 px, shot 18 Eve 8 px and Adam 9 px). In shot 21 Adam's head goes down 10 px and then on down: he sinks there.

## Checks

Run on the final clip, 2026-12-26 23:13 to 23:24, by `bash out/sin/B/qa.sh noclip`. What each tool printed is in
`out/sin/B/` (`qa_all.txt`, `qa_rig.txt`, `qa_fingers.txt`, `qa_phone.txt`, `qa_text_size.txt`, `qa_hue.txt`,
`qa_motion_probe.txt`); the full log of `qa_all` is `out/qa/sin_B_231301.txt`.

| Check | Its result line, word for word |
|---|---|
| `qa_all.py` | `QA RESULT: FAIL — fix these, re-render only the changed frames, run again` |
| rig audit (`probe_scene.mjs --every 3`, `qa_rig.mjs`) | `RESULT: PASS — 0 FAIL, 0 WARN` (240 frames with people, 455 figure-frames) |
| `qa_phone.py --probe` | `RESULT  PHONE CHECK: PASS  (0 to fix, 1 to look at)` |
| `qa_fingers.mjs sinB --every 45` | `RESULT: PASS  (0 fail, 60 warn)` |
| `qa_text_size.py` | `TEXT SIZE: PASS  64 texts in 294 frames, 0 fail, 0 warn` |
| `qa_hue.py --script out/sin/B/colour_script_B.json` | `PASS — 0 warning(s)` |
| `qa_motion.py --probe` | `RESULT: PASS with warnings` |

The rows of `qa_all`:

| Row | Printed | What it is |
|---|---|---|
| motion | `WARN M3 camera jitter at s [9.0, 22.0]` | 9.0 s is the hero shot: Adam's head fills half the frame and it acts there (eyes up, head up, the hand starts). The garden behind him was measured frame by frame from 268 to 290: it moves 0.25 px a frame at most, so the camera does not shake. 22.0 s is the hard cut from shot 22 to 23, which the tool does not see as a cut: both sides are the same grey place. |
| frames | `PASS — 0 FAIL, 0 WARN` | |
| static/crossfade | `VIDEO QA: PASS` | |
| first 2 s | `FAIL — 1 fail, 2 warn` | A hook check of frame 0 of a video. Frame 0 of this clip is shot 13, 33 s into the video. Does not apply. |
| event size | `E1  WARN world motion by 1.0 s (swept)       2.9 %` and `WARN: first shot runs to 2.0 s, camera zoom over it x1.108` | Hook checks. Do not apply. |
| UI zones | `RESULT  UI-ZONE CHECK: PASS  (0 to fix, 0 to look at)` | |
| flicker | `FLICKER: PASS (no part of the picture flashes for single frames)` | |
| shots | `WARN REPEAT shot #4 (6.3 s) and #6 (11.3 s) look like the same framing (corr 0.89) — change size or angle` | Shots 16 and 18: the same two in the same leaves, before the bite and after it. Shot 18 is wider, lower and from the other side; the tool compares small grey pictures, where the dark crown, the sky and the leaf cover lie alike. Open. |
| retention | `87/100 · WARN  R2 frame-1 contrast: 0.17`, `WARN  R4 first visual change at 2.2 s`, `WARN  R9 loop: last frame vs frame 1 similarity 53/100` | Checks of the first frame, the first change and the loop of a whole video. Do not apply. |
| phone | `WARN  FILE     colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for` | About the file to upload. Does not apply to a test clip. |

- `qa_fingers`: all 60 warnings are `WARN COVERED`. The tool finds only the rig's own hands, and in these shots every one of
  them hangs under the leaf cover. The hands that are seen are drawn with `fleshHand` and the tool does not see them: they
  were looked at by eye in `out/sin/B/hands/` (14 crops).
- `qa_hue` has no clip offset, so it was run with the colour script's act 2 alone, moved by 32.97 s
  (`out/sin/B/colour_script_B.json`). It printed: `leads green 43% (plan neutral/green) · warm 53% (plan 24) · brightness
  36 (plan 46) · neutral 46%`. The warm share stays above the plan: in the grey shots the few coloured pixels are skin.
- `qa_phone`: captions 64 px capitals, labels 33 px capitals (floor 26 px); the weakest label contrast is 6.2:1
  ("1 TIMOTHY 2:14").
- `npx tsc --noEmit`: no error in `SinShotsB.tsx`, `SinShotsBParts.tsx`, `SinRootB.tsx`.
- The card GENESIS 3:5 stands at y 314 (its capitals from y 271): at y 300 `qa_all` printed `label "GENESIS3:5" (read off
  the picture) at 2.4 s is only 9 px from the search and menu icons (keep 12 px clear)`; now the row passes.
- Measured by hand: in the two-shots the hair stands 64 px or more from both sides of the frame (shot 16) and 71 px or
  more (shot 18); in shot 14 her hair stands 59 to 73 px from the right side; in shot 23 the outer heads stand 74 px
  and 70 px from the sides; the card of shot 17 ends 62 px or more above his hair; shot 25's turn starts without a jump in
  brightness (mean 95.7, 95.4, 94.8 of 255 over frames 822 to 824; before the fix 95.7, 107.7).

## The coordinator's look (2026-12-26, night)

Looked at all 44 stills on four sheets, four of them larger, and all 14 hand crops. Accepted as built.
- Hands: the closing and carrying hand of shot 15, the offering palm of 16, the hand at the mouth in 17 and the hand on the
  fig leaf in 20 are fleshy, jointed and closed on what they hold. Weakest: Adam's reaching hand at the end of 16 (flat).
- Shot 22: the two shadows are wider at the far end (the heads) than at the bush; they read as two people.
- Shot 23: BEFORE shows the two from behind, facing the light; AFTER shows their faces, the light behind them.
- In the close shots the leaf wall fills the lower half of the frame. That is the price of the cover rule; the blind
  reviewers judge it on the full draft.
- In the assembly: `SinShotsB` is drawn by `SinVideo.tsx`, the captions are quiet in `B_QUIET` and clear at `B_CUTS`.
