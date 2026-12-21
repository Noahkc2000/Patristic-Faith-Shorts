# Furnace video: build brief for the shot builders

Video: "The fire burned one thing" (working name `furnace`), Daniel 3. Christian channel, Remotion 4, 1080x1920, 30 fps, 47.75 s.
Composition `FurnaceVideo` (`src/furnace/FurnaceVideo.tsx`). The opening (0 to 5.34 s) is built and is the model to copy.

## The story and the one idea

Three tied men are thrown into a furnace and walk out alive. The video asks WHAT DID THE FIRE BURN? The viewer guesses
"nothing". Wrong: it killed the soldiers who threw them in. The last line gives the answer: on the three, the fire burned
ONE thing, the ropes. So until the last shot (S12) nobody may SEE that the ropes are gone: from the moment they come
out, frame the three from the shoulders up, or hide chest and arms behind something that belongs there (flames, an
official's shoulder). Never draw them with ropes after they come out either (that would be false).

## The script and its word times (seconds)

```
 0.12 Three men were tied up and thrown into a furnace.            (tied 0.96, thrown 1.82, furnace 2.68)
 3.64 They walked out alive. 5.44 You'd guess the fire burned nothing.   (alive 4.34, nothing 6.90)
 7.77 But it killed the soldiers who threw them in.                 (killed 8.15, soldiers 8.61, threw 9.23)
10.38 Shadrach, 11.10 Meshach and 11.78 Abednego 12.60 would not 13.22 bow to the 13.80 king's 14.16 gold 14.44 statue.
15.39 They told him: 16.43 "Our God can save us. 18.16 But even if He doesn't, 19.70 we will not bow." (bow 20.41, ends 20.8)
21.32 Furious, 22.22 he made the furnace 23.38 seven times 24.20 hotter.
25.02 But when he looked into the fire, 26.78 he 27.00 jumped up.
27.54 "Didn't we throw in three? (three 28.86) 29.79 I see four, (four 30.20) walking in the fire. 32.23 And the fourth looks like a god." (god 33.80)
34.70 The king said their God had sent an angel.                    (God 35.90, sent 36.42, angel 36.86)
37.73 They came out. 38.91 Hair not singed. 40.33 Clothes not burned. 41.97 No smell of smoke.
43.62 On those three, the fire burned one thing: 46.68 the ropes.
```

Every time comes from `T` and `CUT` in `src/furnace/furnaceTimes.ts` (never type a number of seconds for a word:
use `T.seven`, `T.jumped`, ...; add small offsets). If you need a word that is not in `T`, use `tlF.at('phrase', after)`
in your own file (`after` = a time just before it, so the same word earlier in the script is not found first).

## Files

Read these first, in this order (they are short and they are the working example):
- `src/furnace/FurnaceArt.tsx`: the stage `FStage` (one light plan for everybody, the fire in the furnace mouth as an option),
  `P3` people, `scr`, `drift`, `mixCam`, `ease`, `c01`, `mix`, `outExpo`, `fireRow` (crisp flames on the ground), `mouthPath`,
  `Ropes` / `tiedGroup` / `TIED_HANDS`, `visemeAt` (mouth of a quoted speaker), `Tally` (the "DID IT BURN?" list), `LightFigure`.
- `src/furnace/FurnaceOpen.tsx`: four finished shots (`OpenInside`, `OpenBurst`, `WalkOut` are in the video; copy how they
  make a camera, people, clip a person who is inside the furnace, put flames in front of or behind people, add a `Label`).
- `src/furnace/FurnaceWorld.tsx`: the ONE 3D world `<Dura t heat smoke dais statue />` (metres). Furnace front wall = plane z = 0,
  mouth centred on x = 0 (2.4 m wide, 2.9 m high, `MOUTH`), brick apron z 0..8.5. The king's dais: platform top y = 0.8,
  x -3.2..3.2, z 15.3..19.9, steps on the furnace side, throne back at z 18.9, purple awning at y 4.8 (`DAIS`). The gold statue,
  27 m tall, at `STATUE.pos` = [-15, 0, 64]. Far Babylon behind the furnace (z = -200). The land is FLAT.
- `src/furnace/FurnaceCast.tsx`: `SHADRACH` (blue robe, gold-red headband, dark beard; the spokesman), `MESHACH` (green, red pointed cap,
  no beard, the youngest), `ABEDNEGO` (wine red, cream turban, brown beard), `KING`, `soldier(0|1)`, `OFFICIAL_A`, `OFFICIAL_B`, `bower(i)`.
- `docs/daniel80/build_notes.md` and `src/daniel80/DanielShots.tsx`: the last video, more worked shots (flat-art inserts with
  `Over` + `Cam2`, `Label`, `KeyWord`, `VerseCard`, hands plans, an over-the-shoulder shot).
- Words on screen: `src/engine/words/WordsKit.tsx` (`Label`, `KeyWord`, `VerseCard`). Sizes come from the kit, never by eye.

You write ONLY your own file (`src/furnace/FurnaceShotsA.tsx` or `FurnaceShotsB.tsx`). It already exports your shot names as
`null`; replace each with a component `React.FC<{t: number}>` (`t` = seconds of the whole video). Do NOT edit any other file
(FurnaceArt, FurnaceWorld, FurnaceCast, furnaceTimes, FurnaceVideo, Root, the engine, CLAUDE.md, settings). If you need
something they lack, write it in your own file and say so in your report. Another builder is filling the other file at the
same time: never leave your file in a state that does not compile (check with the command below before every stills run).
Do not commit, do not push, do not touch git.

## How to look at your work

```
npx tsc --noEmit -p . 2>&1 | grep -i furnace          # must print nothing
GL=angle node tools/stills.mjs FurnaceVideo out/furnace/<A or B>/<run> 330,345,360 0.5      # frames = seconds x 30, comma list
```
One stills run at a time, and put at least 8 frames in each run (each run bundles the project, about a minute). Then READ the
png files and judge them by eye; join several with ffmpeg hstack if that helps. Check every shot at its first frame, its
last frame and each moment something lands on a word. Look at faces at full size at least once per shot
(scale 1 on one or two frames). This ffmpeg has no glob input and no `-vsync`.

## Rules that are checked on the finished video (follow them while building)

PEOPLE
- Every person is `<LampRig {...p} look={...} t={t} seed={n} shadow={false} autoPose={false} .../>` inside `FStage` (it adds
  the style and the light). Never pass `light`, `rim` or `formLight` by hand. People under the awning get `shade: true`.
- Shadrach, Meshach and Abednego are saints: always `holy`. Calm, steady, never afraid, never grinning, never slapstick.
  Their faces: `solemn`, `peaceful`, `warm`, `concern` (mild), `awe`. Mouth closed unless it is that man's own quoted words.
  Camera on them: no worm's-eye, no dutch tilt, no fast punch-in, no whip, no shake; do not look steeply down on them.
- The king is not holy: he can be proud, furious (`righteousAnger` / `stern` / `contempt`), shocked (`shock`), awed (`awe`).
  Never a cartoon villain. Low angles on him are good.
- Only front and back views of the body exist (`back`); a head can turn (`turn` up to about 0.45) and look (`lookX`, `lookY`,
  `pitch`). Two people who talk: stage them in depth (one nearer), never a row; use an over-the-shoulder shot and its reverse.
- HANDS HAVE A JOB in every shot (pointing, holding, raised, on the chest, gripping a spear). Not idle at the sides in more
  than a couple of shots, never clasped at the waist. Explicit `hands={{l: [x, y], r: [x, y]}}` are rig units from the feet
  (400 units = 1 m; shoulders about y -440, hips -250, resting hands about [+-104, -218]); keep elbows down and at the sides,
  never folded across the stomach, never a hand in front of a face. Hand shapes: relaxed, open, point, fist, grip, palmOut,
  palmUp, bless, pray, cup. Offering or asking = palmUp; stop / shield = palmOut. Never `pose="staff"` or `pose="spear"`.
  For a held object use the hand planner (`src/engine/hands/TwoHands.ts`, `heldKit('spear', ...)` as in DanielShots).
- A mouth moves ONLY on that person's own quoted words: `viseme={visemeAt(t, from, to)}` from FurnaceArt. Shadrach speaks
  16.43 to 20.8; the king speaks 27.54 to 34.2. Narration never moves a mouth.
- A reaction lands about 0.2 s after the word that causes it; eyes move before the head; nobody blinks mid-reaction on a
  close face (`life={{blink: 0}}` for a face that must read in a still).
- Everyone on screen for a reason; extras do something (watch, whisper, bow, flinch). Different faces, never twins.

PICTURE
- Faces and the main action sit between y 20 % and 58 % of the frame (384..1114 px). The caption band is y 1180..1330: no face
  and no key object there. Nothing that must be read in the bottom 22 % (y > 1498), the top 8 % (y < 154) or the right 15 %
  below mid-height (x > 918 and y > 960: YouTube's buttons).
- The main subject, and anything that hits it or is meant to be seen, is WHOLE inside the frame and easy to see.
- Plain wall, sky or fire-glow behind every head: no set line, pole, seam or round shape through or behind a head; no ring
  or disc of light centred on a holy head, ever.
- Something visibly changes every 1.5 to 3 s; every shot has a camera drift at least (`drift`), and its move has a reason.
  Camera heights and sizes for this big-headed figure (picture height): full 3.8 m, medium 3.0, medium close 2.3, close 1.9.
  Eyes are 1.5 m above the feet. Use `frameExact(0, eyes, pictureHeightM, faceYpx, yaw, elev, fov, screenX)` (CameraStd) and
  `springMove` for a move that lands on a word.
- 2D people are always drawn OVER the 3D set: nobody stands behind a 3D thing. To hide part of a person use flat art drawn
  after them (a `raw` P3 nearer the camera) or a clip path, as FurnaceOpen does.
- Fire: use `fire={{heat, burst}}` on `FStage` for the fire in the mouth, `fireRow` for flames on the ground, small `<Flame
  noBase soft={2} />` shapes (a flame wider than about 400 px is drawn soft: use several). Bright fire that must stay
  fire-coloured goes in `top` (drawn after the grade).
- Flat-art inserts (hands, hair, cloth, helmets): `Over` + drawn svg, ink outline #1B1611 about 6 px, flat colour plus ONE
  soft shadow tone, real proportions, no floating hands (a hand belongs to an arm that comes from a person or the frame edge),
  fingers separate and countable, no dark lines inside a hand.
- No text boxes or borders. Text only from the words kit. At most two fresh things to read besides the caption. A label
  never repeats the caption's words and never lies over a face. Leave the caption itself alone (it is added by the video).
  If your shot puts up a `KeyWord` or `VerseCard` that says the same words as the narration at that moment, report the
  seconds [from, to] so the captions can be silenced there.
- Colour script (so the video is not one orange): the plain by day = blue sky and pale clay; the court under the awning =
  cool violet shade; the furnace made hotter = dark smoke over the sun (`preset={DURA_SMOKE}`), white-gold fire; inside the
  fire = white-gold; after they come out = a clear cool late-afternoon blue (`preset={DURA_AFTER}`), the fire low.
- Accuracy (Daniel 3): Babylon about 590 BC, the plain of Dura, flat land, mud brick, date palms, no stirrups, no Roman
  or Greek dress. The statue is gold, 60 cubits by 6 (about 90 ft tall and very narrow). The soldiers' deaths are not
  shown: show what is left (helmets, a spear), never bodies. No halo on anyone. The fourth figure (not your shots) has no face.

## What to hand back

A short report: which shots are built, for each the frames you looked at and what you fixed, anything that is still weak
(say it plainly, do not call a weak shot good), the seconds where captions should be silent, and anything you wrote that
the other files should take over. Do not paste code into the report.
