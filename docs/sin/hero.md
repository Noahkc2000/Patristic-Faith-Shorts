# sin: the ONE hero moment and the ONE spectacle

Planned at picture time (2026-12-26). The times are the real word times of the recorded voice (`docs/sin/timing.md`,
`src/data/sin_words.json`). In code every time comes from a spoken phrase (`tl.at("...")`), never from a typed second.
Nothing here is built yet.

## The hero moment: Adam eats with open eyes (beat 13, second half, and into beat 14: 41.64 to 44.28 s)
Line: "...was not deceived, and he ate anyway." The shot `he ate anyway` in `docs/sin/animatic.json`.
- **Why this one:** it is the one ACT the whole video turns on, and the one a stranger gets wrong. Three strangers read
  Eve as the only guilty one. Scripture says the opposite about knowing: "Adam was not deceived" (1 Timothy 2:14). So
  the feature-film care goes to HIS choice, not to her reach.
- **Before it (39.30 to 41.64 s, the shot `Adam knows`):** a two-shot, collarbone up in the leaves, Adam nearer and
  larger. Eve holds the bitten fruit out on her open palm. His eyes go from the fruit UP to the rays, then down; his
  jaw sets; his fingers take the fruit from her palm. The viewer has now SEEN him look at the light first.
- **The plan** (`HeroPlan`, `src/engine/acting/HeroMoment.ts`; seconds from the cut at `tl.at("not deceived")`):
  `{len: 2.64, see: 0.10, head: 0.25, windup: 0.62, go: 1.10, contact: 1.52, settled: 1.82, camStart: 0, camArrive:
  1.42, nextCut: 2.64, sounds: heroSound(1.52, {windup: 0.62}), holy: true}`.
  In frames: set-up 33, action 13, settle 9, held 24 (79 in all). `checkHero` gives no finding.
- **Set-up (0 to 1.10 s):** close on Adam alone, collarbone up, the fruit in his raised hand at chest height. At 0.10 s
  his EYES go up to the rays one last time; 5 frames later the head follows a little; the eyes come down to the fruit,
  open and steady. The card lands on "not deceived": NOT DECEIVED, 1 TIMOTHY 2:14.
- **Wind-up (0.62 s):** one slow breath in; the hand with the fruit sinks a finger-width before it rises.
- **Action (1.10 to 1.52 s):** the hand lifts the fruit to his mouth. The fruit COVERS the mouth: no teeth, no open
  jaw, nothing comic. Contact, the one bite, lands on the word "ate" (43.16 s).
- **Settle and held result (1.52 to 2.64 s, 33 frames):** the hand comes down an inch with the bitten fruit; he does
  not chew twice. From "anyway" the gold starts to go out of the LIGHT on his cheek (his skin keeps its hue). The
  next shot, `their eyes opened` (44.28 to 45.84 s), is the same result on both faces: the light on them goes cold
  grey, pupils shrink, shoulders pull in and apart.
- **Camera:** Adam is honoured: a level camera and a slow push of a few percent that ARRIVES 3 frames before the bite
  (1.42 s) and then only breathes. No punch-in, no shake, no tilt, no high angle.
- **The whole body, head to hands:** head, eyes (they lead every move), jaw (one bite), both shoulders bare to the
  collarbone, the right arm and the hand with the fruit (a ball grip sized to the hand: `gripFor({shape: 'ball'})`),
  the left arm down and out of frame. Below the collarbone: leaves, drawn in front of him.
- **Sound** (`heroSound`): the garden thins before the wind-up; his breath in at the wind-up; the BITE on the contact
  frame, never early; then every bird stops at once (script, beat 14). Nothing deep, no hit, no riser.
- **Kit note:** `poseById` has no pose for taking or eating. The arm is planned with `oneHand` and a ball grip, key by
  key, on the times above. The times, the holds and the sound order are what make it the hero moment.

## The spectacle: the light LEAVES (beat 19, "Something left.", 59.84 to 62.34 s)
Recipe `transformation` from `src/fx/spectacle` (the only spectacle in the video). It is a spectacle of TAKING AWAY.
- **Plan:** `{kind: 'transformation', at: tl.at("left") - 0.04, turn: 1.2, hold: 0.8, flash: 0, shake: 0, why: 'the
  script says "Something left": the gold light leaves the two and the grass round them, and nothing new arrives',
  layers: ['the travelling front (soft edge)', 'the rays lifting off their backs']}`. With the real times the peak is
  61.54 s; `spectacleTimes` gives: quiet beat from 59.84, turn from 60.34, peak 61.54, held to 62.34.
  `checkSpectacle` with the video length 100.0 s and the hero contact at 43.16 s gives no finding (the hero moment is
  18 s away).
- **Why it earns the one slot:** it IS the answer, shown before St Basil says it. The viewer has just searched the
  split frame and the bitten fruit for a thing that was added and found none. Now the only change in the whole video
  happens in front of them: light goes.
- **The frame (LOCKED, no move at all):** the camera stands on the side of the LIGHT and looks at two backs, from the
  waist up in grass, with the last gold rays lying on their backs and on the grass round them. No face is in the
  picture, so the recipe's rule "never on a face in close-up" is kept.
- **The turn (1.2 s, slow in and slow out, in the HARD SILENCE):** the two broad rays lift off their backs, and one
  soft FRONT travels through the grass from the far side to the near edge of the picture, gold in front of it, grey
  behind it. `edge={false}`: no thin bright line on the front, no motes, no flash. The last gold reaches the bottom of
  the picture as the voice says "left".
- **Held (0.8 s):** the same locked frame, all grey. Two backs. Then the hard cut to the warm lamp-lit room.
- **Sound:** the hard silence starts when "thing." ends (60.44 s): music and effects stop, the room's own quiet stays
  (never digital zero). The voice says "Something left." into that quiet. No whoosh, no hit, no riser.
- **Reverence:** God is never the thing transformed and is never drawn: only the light on the PLACE changes. Skin keeps
  its hue. If the slower "reverent" turn of 1.6 s is wanted (`holy: true`), the same check passes with the cut into
  the shot 0.4 s earlier (at 59.44 s, after "create"); we chose 1.2 s so the words "one new thing" stay on the fruit.
- **No recipe fits exactly:** the kit has no "light leaves" recipe. `transformation` is the nearest (the same place
  becomes different in an identical frame, with a front that travels). Its drawing component adds light by default;
  the builders draw the two states (gold, grey) and use only the recipe's TIMES and its travelling front.

## Checks run (2026-12-26)
- `npx tsx tools/qa_poses.ts --hero`: RESULT: PASS - 0 fail, 0 warn (the kit's own worked example).
- `npx tsx tools/qa_spectacle.ts`: SPECTACLE: PASS 177 checks, 0 failed (the kit's own self-test).
- The sin plans above, run through `checkHero` and `checkSpectacle` in a scratch script: no findings for either.
