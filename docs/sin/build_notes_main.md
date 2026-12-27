# sin: build notes of the main builder (cast, garden, opening)

For the builders of shots 4 to 41. Read this and `docs/sin/build_brief.md`. Nothing else is needed.
Files: `src/sin/SinCast.tsx`, `src/sin/SinWorld.tsx`, `src/sin/SinOpen.tsx`, `src/sin/SinSheets.tsx` (proof pages).
Compositions (in `src/sin/SinRootMain.tsx`): `SinCastSheet`, `SinSetTest`, `SinOpenB`, `SinOpenA`, `SinOpenC`.
Stills to look at first: `out/sin/cast/cast_1.png` to `cast_8.png`, `out/sin/set/set_00.png` ..., `out/sin/open/B_f000.png` ...
Render helper (one bundle, holds `out/.render_lock`, deletes its bundle): `node out/sin/tools/shoot.mjs <jobs.json>`,
jobs = `[{comp, out, frame}]` for stills, `[{comp, out, frames: [a, b]}]` for a clip.

## 1. One shot, copied

```tsx
const look = gardenLook('morning');                                   // 'dawn' | 'morning' | 'grey' | 'evening'
const cam = frameExact(0, [x, 1.47, z], 2.4, 650, 0, 0, 34, 640) as Cam3;   // head point, metres of picture height, eye y
const pe = place(cam, EVE_AT_TREE);                                   // {x, y (feet), ppm, scale, depth}
const people: SinP3[] = [{id: 'eve', pos: EVE_AT_TREE, draw: (p) => <Eve state="bare" {...p} t={t} seed={12} />}];
return <SinStage t={t} cam={cam} look={look} seed="s4" people={people}
  ground={<RaysAt id="r" cam={cam} at={RAYS_HOME} t={t} look={look} />}                       // 2D, UNDER the people
  over={<LeafCover id="c" top={collarY(pe, EVE_BODY.heightK)} look={look} t={t} leaf={0.2 * pe.ppm} rise={30 * pe.scale} />} />;
```

- `SinStage` draws the sky, the whole 3D garden, ONE light plan, every person inside `<LampstandStyle people="2027">`
  and `<Lit>`. Never give a figure `light` or `rim` by hand. It passes every person the height 1.75, so the `scale` a
  person gets is exactly px per metre / 400, the same number as `place(cam, pos).scale`.
- 2D people are painted OVER the 3D set. A 3D bush in front of a person does not hide him. What hides a body is a 2D
  cover in `over`.
- A thing drawn flat at a depth (the branch, the cut branch) goes into `people` with `raw: true`.
- World map (metres, cameras stand at +z): `TREE [0,0,0]`, `EVE_AT_TREE [1.15,0,1.3]`, `FRUIT [0.61,1.735,1.22]`,
  `BRANCH_TIP`, `RAYS_HOME [8.5,0,-3]`, `FORK [3.5,0,9]`, `MEADOW [6,0,6]`, `HIDE [-7,0,-1]`, `CUT [-4.5,0,5]`.
  The ground is level inside x -13..13, z -7..20. Outside it rolls: use `groundH(x, z)`.

## 2. SinCast.tsx: every export

| Export | What | Use |
|---|---|---|
| `Adam`, `Eve` | the two people. Prop `state`: `'bare'` (default), `'leaves'`, `'tunic'`. Every other prop is `LampRig`'s. They pass `holy`, no own shadow. | `<Eve state="leaves" {...p} t={t} seed={12} />` |
| `ADAM_BODY`, `EVE_BODY` | `{build, heightK}`: Adam 1.06 / 1.03, Eve 0.9 / 0.96. Already inside `Adam` / `Eve`. Needed for the helpers below. | `collarY(p, EVE_BODY.heightK)` |
| `BODY` | the rig's own lines, in units of the `scale` a shot passes (feet 0, up is negative): `top -752, eyes -612, chin -484, shoulderTop -458, collar -446, shoulder -438, chest -380, waist -300, knee -120, headW 217`. Measured on `cast_3.png` and `cast_5.png`. Multiply by `scale * heightK`. | `p.y + BODY.chest * p.scale * heightK` |
| `collarY`, `shoulderY`, `eyesY`, `headTopY` | `(p, heightK) => px`. The line a front view is cut at is `collarY`. | `top={collarY(pe, EVE_BODY.heightK)}` |
| `handAt(p, [x, y], heightK)` | a point of the PICTURE as a `hands` / `elbows` target of the figure at `p`. | `hands={{l: handAt(p, [x, y], EVE_BODY.heightK), r: [98, -214]}}` |
| `rigToPx(p, [rx, ry], heightK)` | the other way. Her right shoulder joint is `rigToPx(p, [-86, -405], EVE_BODY.heightK)`. | |
| `FIT` | 1.0805: the grown body of 2027 is drawn this much bigger than the classic rig. | |
| `ADAM_BARE`, `ADAM_TUNIC`, `EVE_BARE`, `EVE_TUNIC`, `SIN_LOOKS` | the looks. | only for a thing drawn by hand in their colours |
| `ADAM_SKIN`, `ADAM_SKIN_SHADE`, `EVE_SKIN`, `EVE_SKIN_SHADE`, `HIDE`, `HIDE_SHADE` | colours. Skin never changes hue. | `<TrueHand skin={EVE_SKIN} shade={EVE_SKIN_SHADE} />` |

Facts about the rig, measured here:
- Rig side `'l'` is the hand on the LEFT of the picture. For a person who faces us that is their RIGHT hand.
- The arm reaches about 427 px at scale 2 (206 rig units) from the shoulder joint. A target at 96 % of that gives a
  nearly straight arm. A nearer target folds the elbow outward and reads as a hand beside the head.
- With `trueHand` kind `'ball'` the target is the middle of the held ball, not the wrist. With `'open'` or `'relaxed'`
  it is the wrist, and the fingertips are about 112 px further at scale 2.
- A bare or leaf look cannot use `turned=`, cannot take a `stance` and cannot walk. Film from the front or with `back`.
  Turn the head with `turn`, `pitch`, `tilt`; aim the eyes with `aim={[x, y]}` (never `lookX`, `lookY`: see the last section).
- The fig-leaf covering of state `'leaves'` is drawn between the body and the arms. Eve's starts just under the
  collarbone, Adam's at the waist.

## 3. How to frame the two modestly

- **Before the tunics, front view:** a 2D cover in `over` with `top = collarY(place(cam, pos), heightK)`. Two people of
  different height: `top` may be a function of x that goes from one collar line to the other (see `SinSheets.tsx`,
  page 1). `LeafCover` leaf tips rise at most `rise` px above that line. Keep `rise` at or under `30 * scale`: the chin
  is only 38 units above the collarbone, and a higher leaf covers the mouth.
- **From behind:** `back` on the person, and `GrassCover` with `top = p.y + (BODY.shoulder + 26) * p.scale * heightK`
  (the shoulder blades). `GrassCover` is solid from `top + 0.2 * blade` down.
- **Fig-leaf state:** `FigBushCover` (or grass, or a trunk) from the chest down: `top = p.y + BODY.chest * p.scale`.
  Adam's chest and both pairs of shoulders show above it (`cast_4.png`).
- **Tunics:** full length, may turn.
- Legs are never in the picture before the tunics. After every render of a shot before beat 32, open the still at
  full size and ask: is anything below the collarbone seen from the front?

Head sizes of Eve (Adam is 7 % bigger). The 2.4 m row was measured on a still; the other rows are the
same head at that shot's px per metre (`place(cam, pos).ppm`), not measured on a still.

| Shot size | picture height | px per metre | face (skin) width | hair to hair | crown to chin |
|---|---|---|---|---|---|
| the opening (`openCam`) | 2.05 m | 937 | about 415 px | about 670 px | about 645 px |
| the brief's first size (measured on a still) | 2.4 m | 800 | about 355 px | about 570 px | about 550 px |
| at the tree, a little wider (`set_01`) | 2.6 m | 738 | about 330 px | about 525 px | about 505 px |
| two from behind (`set_02`) | 3.4 m | 565 | about 250 px | about 400 px | about 390 px |
| wide, camera 7.5 m away (`set_08`) | 4.6 m | 420 | about 185 px | about 300 px | about 290 px |

The phone card asks for a head of 300 px or more when a face carries a beat: that is 2.8 m of picture height or less.

Heads are big in this style (0.52 m wide). Any framing closer than the opening that still has the fruit in it also
has her face in it. That is why the close hand (`HandShot`) is drawn by hand without her body.

## 4. SinWorld.tsx: every export

Light and look:

| Export | What | Use |
|---|---|---|
| `gardenLook(light, {warm?, key?})` | the look of a light state: 3D preset, light kind, colours of grass, trees, sky, covers, rays. `'dawn'` gold, low light (frame 0, the last second). `'morning'` full gold. `'grey'` after the eating, the light low and BEHIND the two. `'evening'` blue; `warm` 0..1 warms what the rays reach. `key` = another direction to the light. | `gardenLook('evening', {warm: 0.8})` |
| `mixLook(a, b, k)` | two looks mixed (the gold draining to grey in shots 18 and 25). | `mixLook(gardenLook('morning'), gardenLook('grey'), k)` |
| `SinStage` | the stage. Props: `t, cam, look, seed, people: SinP3[]`, `ground` (2D under people), `over` (2D over people), `top` (over everything), `set` (another 3D set), `front` (3D in front), `close`, `sky`, `clear` (`[x, z, r][]`: leave out ring trees there), `fruit={false}` (no 3D fruit on the crown), `children`. | section 1 |
| `SinP3` | `{id, pos, draw(p), shade?, dim?, raw?}`. `dim` 0..1: how much of the light plan's dimming is drawn (lower = brighter face; brightness only). | |
| `GardenSky` | the painted sky of a look, with one broad wash where the light stands. | inside your own svg |
| `place(cam, pos)` | `{x, y, ppm, scale, depth}` of a world point. | |
| `ease, lerp, c01, mixCam, INK` | helpers. `ease` is smooth 0..1. | |

The 3D garden:

| Export | What | Use |
|---|---|---|
| `Garden` | everything: land with the trodden path that splits at `FORK`, tall grass, low flowers, the ring of trees, the one tree, the hiding place, the green trunk at `CUT`. `SinStage` puts it in by itself. Props `oneTree`, `fruit`, `clear`. | `set={<Garden t={t} look={look} oneTree={false} />}` |
| `OneTree` | the one tree at `TREE`: darkest crown, dark round fruit, one low limb that ends at `BRANCH_BACK`. | inside `Garden` |
| `GardenTree` | one tree: `pos, kind ('round' | 'broad' | 'tall' | 'one'), seed, s, rotY, t, look, leaf?, bark?`. | `<GardenTree pos={[3,0,-4]} kind="tall" seed={7} t={t} look={look} />` |
| `FigBush3D` | the fig bush as a 3D mass for wide views. | |
| `groundH(x, z)`, `pathDist(x, z)` | height of the ground; metres to the middle of the nearest path. | |
| `HIDE_TRUNKS`, `CUT_SCAR`, `CUT_BRANCH_AT` | world points. | `place(cam, CUT_SCAR)` |

2D pieces:

| Export | What | Use |
|---|---|---|
| `LeafCover` | leaves in front of a body, solid from `top` down. `id, top, x0, x1, bottom, leaf (px), rise (px), look, t, seed, calm ([y0, y1]: a quiet band for words), rimFrom, lit`. | section 1 |
| `GrassCover` | tall grass in front of a body. `id, top, x0, x1, bottom, blade (px), look, t, seed, wind, dense`. | `blade={0.3 * pe.ppm}` |
| `FigBushCover` | the fig bush in front of a body, rounded ends. `id, top, x0, x1, bottom, leaf, look, t, seed`. | `set_05.png`, `set_06.png` |
| `Rays` | the broad gold rays from above: `id, x, y (where they land), ang, w, n, k, len, t, look, clip ([x0, y0, x1, y1], soft top edge), blur`. Never a ring or disc. Put them in `ground`. Over a cover, give `clip` so they never lie on skin. | `<Rays id="r" x={800} y={1000} k={0.7} t={t} look={look} />` |
| `RaysAt` | the same for a world place: `id, cam, at, wM, ang, n, k, t, look`. | `at={RAYS_HOME}` |
| `GroundShadow` | ONE flat shadow shape on the ground. `id, cam, at, dir ([x, z], away from the light), len (m), h, dark, soft, wide, from`. Before: `len` 0.7 x height, `dark` 0.2, `soft` 10 to 14. After: `len` 3.5 to 4 x height, `dark` 0.57, `soft` 0, toward the lens (`dir={[0, 1]}`). It ends in a head and shoulders. It moves only when you move it. | `set_05.png`, `set_10.png` |
| `Fruit` | the fruit: `x, y, r, rot, bitten, biteAt, lit, litFrom, stem, id`. Dark violet, round, never an apple. | `<Fruit x={420} y={880} r={190} bitten id="f" />` |
| `branchPose(cam, sway, swing)` | where the 2D end of the low branch is for a camera: `{pts, tip, stem, fruit: [x, y], r, s}`. Aim a hand at `fruit`. | |
| `FruitBranch` | the end of the branch with leaves and the one fruit. `pose, look, t, fruit, lit, turnLeaf, leaves, id`. `fruit={false}` after shot 15. | `{id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <FruitBranch pose={branchPose(cam)} look={look} t={t} />}` |
| `OvalLeaf` | one plain leaf. | |
| `CutBranch`, `CutScar` | the cut branch on the ground (`wither` 0..1) and the pale cut on the trunk. | `set_07.png` |

## 5. SinOpen.tsx: what later shots reuse

| Export | What |
|---|---|
| `OpenReach` | the frame-0 picture at any time: `t` (seconds from frame 0, negative allowed), `v`, `reach` 0..1, `eyes` (`'fruit'`, `'rays'` or `[x, y]`: x negative = picture left, y negative = up), `lightK`, `fruit`, `cam`. Shot 41: `<OpenReach t={t - 100} />` runs into frame 0 (the hand starts up 0.8 s before; before that it is under the leaves). Shot 15: pass `reach` and `eyes` and a camera a little wider to the left. |
| `reachK(t, v)` | how far the hand is. `REACH_LEAD` = 0.8 s. `T_STOP` 0.85, `T_UP` 2.0, `T_BACK` 3.0. |
| `openCam(t)` | the frame-0 camera (eyes y 650, face x 700, picture 2.05 m high). |
| `HandShot` | close on the same hand and the fruit, no face: `t, k, back, curl, turnLeaf, dist, sway, swing, lightK, fruit`. |
| `REACH_HAND` | the hand shape of the reach, the same wide and close. |

## 6. What could not be done, and what was done instead

- **No sound but the voice.** No garden air: I did not check any sound file for rights. Sound is left to the sound step.
- **The closer shot of the hand (shot 2) has no body.** Heads are 0.52 m wide in this style, so a closer frame with
  her body in it is filled by her face. The hand and arm are drawn by hand in her skin with the rig's own hand model.
- **The frame-0 layout is not the brief's.** The fruit is at about (194, 400), her face at x 700, the picture 2.05 m high
  (the brief: fruit (340, 440), face x 640). With the fruit nearer, her arm folds and the hand reads as a wave beside her
  head. The reaching arm is drawn in `SinOpen.tsx` (`ReachArm`), not by the rig: see the last section. The question
  sits at y 1104, not 1046, because the leaf line is lower in the closer frame.
- **`FigLeaf` (from `src/figtree`) is the leaf of the coverings and of the bush.** It is drawn bright green; in the grey
  garden `FigBushCover` only mutes it when the look is exactly `gardenLook('grey')`, not a mixed look.
- **`GrassCover` and `LeafCover` are flat patterns.** They hide what they must, but a large area of them is dull. Keep
  them under a third of the picture where the shot allows, or lay `Rays` with `clip` over them.
- **The path that splits does not read yet** (`out/sin/set/set_03.png`): the trodden way is only a paler green in the
  land's colours and the grass hides it. Shot 11 needs it stronger: a 2D shape in `ground` drawn along `FORK`, or a
  paler path colour in `landGeo`.
- **`GrassCover` with `x0`, `x1`, `bottom` given shows its box** (`set_10.png`): give it the full width and the full
  height below the line.
- **The warmed evening is grey-green, not yet warm** (`set_09.png`): the rays read, the ground does not warm much.
  Raise `EVENING_WARM` in `SinWorld.tsx` or lay a warm `Rays` over the ground.
- **The cut branch page is badly framed** (`set_07.png`): the pieces are there (pale scar on the trunk, branch on the
  ground), the green crown of its tree is out of the picture.
- All twelve set pages were looked at as one contact sheet (`out/sin/set/set_montage.jpg`); pages 0, 1, 5 and 11 at
  full size from an earlier render.
- The proof pages render Adam's short hair from behind as a dark cap (`cast_2.png`). It is the rig's own back view.

## Added at the end of the build (2026-12-26), after the coordinator's look

What changed, and what every later shot must know.

- **`lookX` and `lookY` on `Adam` / `Eve` do nothing.** The rig's acting layer writes them itself. Aim the eyes with
  `aim={[x, y]}`: x POSITIVE = toward the picture's LEFT for a figure that is not flipped (found by render), y negative
  = up. From 0.6 the white of the eye shows and the look reads. Any shot file that passes `lookX` has eyes that look at
  the lens.
- **The face is set with `acting={[[seconds, name, strength], ...]}`**, in the rig's own seconds (the `t` you pass).
  Used in the opening: `wonder` 0.5 (wanting), `concern` 0.7 at the stop (unsure). `expression=` is ignored.
  An open mouth is drawn as a round "o" (`plea`, `awe` at full strength): it reads startled. Lips "a little parted"
  cannot be had from this rig without the "o", so the mouth stays shut. This needs a shared rig file to change.
- **Eve's hair is drawn in `SinCast.tsx` (`EveHair`).** The rig's long hair (`src/characters/WomenHair.tsx`, shared) is
  a smooth slab with straight sides. Now the rig draws only the hair on the head (`hairLen` 0.2, set inside `Person2`
  for front views) and `EveHair` draws: a waved mass behind the body with uneven tips; two locks from the parting down
  over the rig's hair (picture-left ends on the shoulder, picture-right falls in FRONT of the shoulder to the chest);
  from behind (`back`) a tapering fall with uneven tips. It follows the head's `tilt`. It does not follow `turn`: keep
  `turn` within 0.4 either way, or the locks leave the head. `hairRim` 0..1 on `Eve` = gold light on the right lock.
  A raised arm drawn by the RIG passes UNDER the front locks: draw a raised arm as the opening does (below).
  Adam's hair was checked on `out/sin/cast/cast_4.png`: a short waved cap, not a block; not changed.
- **The bare shoulder (`ShoulderJoin` in `SinCast.tsx`): better, NOT solved.** With bare sleeves the rig draws the
  arm's round end with a full outline and a light edge on the chest (its joined shoulder leaves bare sleeves out;
  `src/characters/Person.tsx`, shared). `Person2` clamps a band along the part of that outline that lies inside the
  body to the skin's two tones (blend "darken" with the skin colour, then "lighten" with the shade colour): the black
  line becomes a soft crease. The arm is still a rounded shape beside the chest and a soft smudge shows at full size.
  The true fix is the rig's joined shoulder for bare sleeves. From the chest up it is in the picture only in the fig
  state: `out/sin/cast/cast_3.png`, `cast_4.png`.
- **The reaching arm and hand are NOT the rig's arm (`ReachArm` + `FleshHand` in `SinOpen.tsx`).** The rig's bare arm
  has joint lines and stands its hand upright. `OpenReach` hangs the rig's arm under the leaves and draws her right
  arm as one soft tapering shape from a hidden shoulder point (elbow from `elbowIK`; only its two SIDES are inked, so
  no line crosses the wrist). The hand is the rig's own hand model with the FLESH look (`drawTrueHand` with `flesh`,
  skill real-hands section 2: dark-skin lines between the fingers, a shadow tone, knuckles, slim fingers `stock` 1.16,
  the hand's outline 0.8 of the arm's, the wrist joined to the forearm). Shadows fall down and LEFT (`FLESH_DOWN`):
  the rays come from the upper right in this video. Never use the plain `TrueHand` component for a close hand: it has
  no flesh look. Hand: `kind 'ball'`, `roll 44`, `side -1`. `tipsOf` gives where the four fingertips are; the hand is
  turned so the FINGERTIPS lie on the line wrist to fruit and stop about 30 px of clear air short (`gap` 44 to the
  middle of the four tips), and it follows the fruit's small swing
  so it never touches. Shot 2 (`HandShot`) uses the same arm and hand, `side 1`, angle -152: palm up under the fruit,
  thumb on the near side. Reuse `OpenReach` with `reach` and `t` for shots 15 and 41.
- **The drawn hair follows the rig's acting.** Before every `acting` cue after the first the rig dips the whole body
  for 4 frames and lets it go in 3 (about 50 px on a close head). `Person2` works out the same frame (`actingAt`) and
  lays it on the hair and the shoulder cover, so no gap opens at the crown. It does this only for `acting`. A face
  set another way that moves the body would leave the hair behind: look at the crown on every cue.
- **`ReachArm` has `hand` (degrees, where the fingers point):** the arm's end turns into the hand's line, so the wrist
  has no step. A rising hand hangs curled (`shut`) and opens as it nears the fruit.
- **Eve's hair from behind** is `EveHair part="rear"`: it starts on the crown and flows out and down (the rig's own
  short hair has square corners at the ears from behind; the fall covers them).
- **The opening frame:** fruit at about (194, 400), her face at x 700, the picture 2.05 m high (the brief: fruit
  (340, 440), face x 640, 2.4 m). The question sits at y 1104 (the leaf line is lower in the closer frame).
- **The rays are in the picture from frame 0** (`or1`: five shafts from the upper right, behind her; `or2` on the bush
  in front of her; `or3` one more shaft that opens at her glance, 2.0 s). They must cross the DARK crown or the trees
  to be seen: over the pale gold sky alone they vanish. Place `Rays` by where they LAND (`x`, `y`), and check that the
  line from there up to the upper right crosses the frame.
- **`LeafCover` has `lift` (0..1) and `sprigs` (x positions).** `lift` 0.85 = the lit bush of the gold morning in
  three value steps: the front top row lightest, the two rows behind it a step darker, then the body of the bush,
  which darkens slowly to the bottom; more gold edges on the rays' side; a wider sway. `sprigs` = stems with two
  leaves and a pale blossom over the edge. `top` may be a function of x (higher away from her). It is still a flat
  leaf pattern over nearly half the opening frame: the weakest part of that picture.
- **`FigBushCover`** is drawn in three value steps now (deep rows darkest). **`FruitBranch`** is thinner and its bark
  is dark grey-brown (`BRANCH_BARK`), never near a skin colour; it has `root` / `rootColor` for a branch that must be
  drawn back to a trunk.
- **Shot 2's trunk is flat art** (in `HandShot`), drawn over the 3D trunk, which is a box at that distance. The close
  camera (`handCam`) stands a little LEFT of the fruit now, so the trunk and the fruit do not sit on each other.
- **Version A** has the question at y 1290 (the hand comes up through y 1100).
- Contact sheets: `out/sin/cast/cast_montage.jpg`, `out/sin/set/set_montage.jpg`.

## Hands: what was looked at (2026-12-26)

Full-size crops of every hand of 40 px or more in version B are in `out/sin/open/hands/` (sheet:
`hands_sheet_B.jpg`). `tools/qa_fingers.mjs` reads only hands the RIG draws. The reaching hand is drawn in
`SinOpen.tsx` with the rig's hand model, so the tool does not see it: it was checked by eye. The rig's own two hands
hang under the leaves in shot 1 (hidden on purpose) and there is no rig figure in shots 2 and 3.

## Not done by this builder

`tools/checklist.py`, the probe (`probe_scene.mjs`) with `qa_rig.mjs` / `qa_acting.py`, fresh eyes, `qa_six.py`. The
cast sheet's page 7 (hand kinds) still uses the plain hand without the flesh look: it is a page for choosing a
shape, not a picture for the video.

## The opening's checks on the last render (2026-12-26)

- `tools/qa_opening.py out/sin/open/sin_open_B.mp4 --name sin`: M1 PASS (13 % of the width, floor 12), M2 PASS (25 %),
  **M3 FAIL**, M4 PASS, V0 to V8 PASS. M3 fails because the forearm follows the hand through the place the hand left:
  the tool compares brightness and colour strength inside the two boxes, and "hand on leaves" looks like "forearm on
  leaves" to it (alike 0.68 moved, 0.88 stayed). Both boxes do change (41 and 40 of 255) and the hand's centre goes
  25 % of the width. Named as the whole arm with the hand ([250,735,390,985] to [195,470,430,990]) the same clip gives
  M1 to M4 PASS, but that is the tool's easier test, so the stored verdict keeps the hand's own boxes. The tool needs
  a case for a limb, or the coordinator decides which boxes are right.
- `tools/qa_phone.py out/sin/open/sin_open_B.mp4`: PASS, 0 to fix, 3 to look at (colour labels of a draft file;
  "GENESIS 1:31" capitals 29 px and 3.1:1: the words kit's own reference line).
- `tools/qa_fingers.mjs sin --every 45 SinOpenB`: PASS, 0 fail, 6 warn (the rig's two resting hands under the leaves
  at frames 0, 45, 90: hidden on purpose).

## The opening after the coordinator's look (2026-12-26, evening): version D is the pick
The coordinator judged version B NOT YET by eye (a large blank face on frame 0, a small hand that read as a wave beside
her hair, half the frame one wall of leaves) and re-cut shots 1 and 2 in `SinOpen.tsx` as version D (`SinOpenD`):
- **Shot 1 (0 to 3.67 s):** the hand and the fruit alone, `HandShot` at `dist 2.3`, `sy -0.4`. The hand RISES from below
  (`rise` px, new prop: the forearm lies flatter while the hand is low) and stops an inch under the fruit at 0.85 s. It
  no longer slides along its own forearm: the gate's M3 failed on that honestly. Headline top 1240.
- **Shot 2a (3.67 s to just before "humanity", 5.12 s):** her face, `OpenReach` with `reach={1}` and
  `openCam(t, 690)`; her eyes go up to the rays on "God" and come back. This answers whose hand it is.
- **Shot 2b (5.12 to 7.53 s):** the close hand, `HandShot` at `dist 1.6`, `sy -0.11`; the fingers draw back on
  "humanity", the card on "fall", the leaf turns on "test".
- Shot 3 is unchanged. Versions A, B, C still render (`SinOpenA/B/C`); none of their pictures changed.
- **Shot 41 and shot 15 follow frame 0:** shot 41 is `HandShot` at negative time (the hand lower, coming up); shot 15
  finishes the reach in the `HandShot` family.
- Gate: `python tools/qa_opening.py out/sin/open/sin_open_D.mp4 --name sin` prints OPENING GATE: PASS. M3 is compared by
  colour too (`"mover_look": "colour"` in `docs/sin/hook_verdict.json`, an opt-in added to the tool that day): a tan hand
  in front of pale green trees does not differ in brightness. Weakest point, kept in the verdict: no face until 3.67 s.
