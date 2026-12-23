# Nicholas video: build brief for the shot builders

Video: "Why Santa comes at night" (working name `nicholas`). Christian channel, Remotion 4, 1080x1920, 30 fps, 45.9 s.
Composition `NicholasVideo` (`src/nicholas/NicholasVideo.tsx`). The opening and the ending (shots 1, 2, 3, 25, 26) are built
in `src/nicholas/NicholasOpen.tsx` and are the model to copy.

## The story and the one idea

Santa only comes at night. Why? Because "Santa Claus" is Saint Nicholas, and the oldest story about him is a gift given in
secret, at night: a neighbour has lost everything and is about to sell his three daughters; young Nicholas throws a bag
of gold through their window at night, three times; the third night the father lies in wait, runs after him, catches him,
falls at his feet; Nicholas lifts him up and makes him promise to tell no one. Last line = the answer: "Santa comes at
night so only God will see."

What the PICTURE must carry (the voice is short):
- THE WANT, THE STAKE: the father's room is bare and three girls sleep on one mat. Three unused things would have been a
  wedding (a saffron veil on a peg). The sale is NEVER shown: a wax tablet on the bare table stands for it.
- THE COUNT: one bag, one daughter safe; a second; the third (labels 1 OF 3 SAFE, 2 OF 3 SAFE).
- THE SECRET: until the father catches him, the giver is only ever seen FROM BEHIND, hooded, at night. His face is a
  reveal (shot 22). Nobody else is ever in the lane.
- Nicholas is a SAINT: always `holy`. Calm, grave, kind, lips closed. He never runs (he walks away; the father runs). No
  worm's-eye, dutch tilt, fast punch-in, whip or shake on him, nothing steeply down on him, no ring or disc of light at
  his head. He is YOUNG (20 to 25), "not yet a bishop": no vestments, no white beard, no halo.

## The script and its word times (seconds)

```
 0.16 Santa only comes at night. 2.34 Why?
 3.28 Santa Claus means Saint Nicholas. (Nicholas 4.70)
 5.74 Legend says a father (6.70) next door (7.06) to him has lost (8.18) everything (8.62).
 9.56 He's about to sell (10.28) his three (10.82) daughters (11.10).
12.02 But young Nicholas (12.46) is rich (13.30). 14.12 He throws (14.28) a bag (14.80) of gold (15.22) through (15.56) their window (15.92).
16.76 At night (16.98).
17.80 Now one (18.44) daughter (18.64) is safe (19.10).
19.92 A second (20.06) bag (20.40). A second (21.32) daughter (21.64).
22.40 But the father (22.70) has to know (23.50) who (23.78) to thank (24.06).
24.90 So night (25.14) after (25.58) night (25.88), he stays (26.64) awake (26.96).
28.16 The third bag (28.48) lands (28.78). 29.82 The father runs (30.22). 30.96 He catches (31.14) him (31.48).
32.12 It's Nicholas (32.34), the young man (33.32) next door (33.82).
35.02 The father falls (35.46) at his feet (36.12) in thanks (36.58).
37.44 But Nicholas (37.60) lifts (38.26) him up (38.70). 39.46 And makes him promise (39.88): 40.82 tell no (41.30) one (41.56)...
42.44 Santa comes at night (43.22) 43.98 so only God (44.64) will see (45.20).   end 45.89
```

Every time comes from `T` and `CUT` in `src/nicholas/nicholasTimes.ts` (never type a number of seconds for a word: use
`T.lands`, `T.falls`, ... and add small offsets). A word that is not in `T`: `tlN.at('phrase', after)` in your own file.
No character ever SPEAKS in this video (it is all narration): every mouth stays closed, no `viseme`.

## Files

Read these first, in this order:
- `src/nicholas/NicholasArt.tsx`: the stage `NStage` (ONE light plan for everybody; read its header comment), `P3` people,
  the hours (`LYCIA_NIGHT` with `light="moon"`, `LYCIA_MORNING`, `LYCIA_DAWN`, `ROOM_LAMP`, `ROOM_MOON`, `NICK_ROOM`),
  helpers `scr` (world point to picture px and px per metre), `drift`, `mixCam`, `ease`, `c01`, `mix`, `outExpo`,
  `outBack`, `bump`, `ring`, `openingQuad` + `ClipQuad` (a person seen THROUGH a window or door), and the flat art:
  `Purse` (the bag of gold), `Coin`, `WaxTablet`, `VeilOnPeg`, `Snow`, `Glow2`. Flat art is placed with x, y in px and
  `s` = px per METRE at its place (`scr(cam, p).ppm`), so it is always its true size.
- `src/nicholas/NicholasOpen.tsx`: finished shots. Copy how they make a camera (`frameExact`), people, hands, a held thing.
- `src/nicholas/NicholasWorld.tsx`: the 3D places, in metres (read the header):
  `<Lane t hour="night|morning|dawn" nickLit nickDoor lowLamp lowDoor trees />`: the lane runs along x; the house FRONTS
  are the plane z = 0 and the camera stands in the lane (z > 0, paving z 0..4.4, a field wall at z 5). Nicholas's tall
  stone house x -12..-3.4 (`NICK_H`: his door at x -10.6, his lit window centre x -5.6, sill 1.0, 1.2 x 1.3 m); the LOW
  house next door x -3.4..3.4 (`LOW_H`: small window centre x -1.2, sill 1.45, 0.8 x 0.7 m; door at x 1.9, 0.95 x 1.9 m).
  `<PoorRoom t lamp moon door />`: the one room inside the low house, x -3.1..3.1, z -4.3..-0.4 (`ROOM`): the wall with
  the SAME window and door is z = -0.4; the east wall is left out, the camera stands at x > 3 and looks west (or stand
  inside and look at the window wall). `ROOM.table`, `ROOM.seat`, `ROOM.mat` (the sleeping mat, back-left corner),
  `ROOM.peg` (the veil's peg on the back wall above the mat), `ROOM.land` (where a thrown bag lands), `ROOM.watch` (where
  the father keeps watch under the window). `PoorTable` goes in the stage's `front` when someone sits behind it.
  `<NickRoom t />` + `NickChest` (in `front`): the corner of Nicholas's room with the open chest (the bags that show over
  its rim are yours to draw: flat `Purse` art in `over`, five to seven of them, overlapping, none floating).
  THE LANE IS ONLY 4.4 m WIDE: a close or medium shot stands in the lane (z 1 to 4.3); a WIDE shot stands beyond the
  field wall, 12 to 22 m back and 2.5 to 4 m up, with `trees={false}` (a tree in front of the lens is a black blot).
  The tall frame is narrow: at 20 m it shows about 7 m of the houses. Test views of every place: comp `NicholasSetTest`
  (`src/nicholas/NicholasSetTest.tsx`), which you may copy cameras from.
  Night rooms: `ROOM_MOON` is dim on purpose; check that a figure is lighter than the wall behind it, and add a
  `LightPool` or move the figure into the moonlight if it is not.
- `src/nicholas/NicholasCast.tsx`: `NICHOLAS` (indoors, bare head), `NICHOLAS_HOODED` (cloak, hood up: BACK views in the
  lane), `NICHOLAS_CLOAK` (same cloak, hood down), `FATHER`, `ELDEST`, `SECOND`, `YOUNGEST`, `bride(d)` (the saffron veil on).
- `src/furnace/FurnaceShotsA.tsx` / `FurnaceShotsB.tsx` and `src/daniel80/DanielShots.tsx`: the last two videos, many
  worked shots in the same style (flat-art inserts with `Over`, `Label`, hand plans, over-the-shoulder, kneeling).
- Words: `src/engine/words/WordsKit.tsx` (`Label`, `KeyWord`). Sizes come from the kit, never by eye.
- Kneeling, falling to the knees, forehead to the ground, being lifted: `src/engine/acting/StoryPoses.ts` (`poseById(
  'fallToKnees' | 'prostrate' | 'kneelPray' | 'kneelBeforeFather' | 'eyesLifted' | 'headBowed' ...)`, drawn with
  `<StoryScene pose t x groundY k look holy? hold>` from `StoryStage.tsx`; the extreme lands `poseHit(pose)` seconds after
  its start) and `src/engine/contact/Touch.ts` (`liftUp`, drawn with `<TouchScene touch t x groundY k looks holy>` from
  `TouchStage.tsx`). Planned walks and runs: `src/engine/motion/Locomotion.ts` (`planRoute`, `routeAt`, `locoRig`).
  Read the worked example of each before using it (`src/engine/acting/HeroMomentTest.tsx`, comp `TouchTest`).

You write ONLY your own file (`src/nicholas/NicholasShotsA.tsx` or `NicholasShotsB.tsx`). It already exports your shot
names as `null`; replace each with a component `React.FC<{t: number}>` (`t` = seconds of the whole video). Do NOT edit any
other file (NicholasArt, NicholasWorld, NicholasCast, nicholasTimes, NicholasVideo, NicholasOpen, Root, the engine, the
rig, CLAUDE.md, settings). If you need something they lack, write it in your own file and say so in your report. Another
builder is filling the other file at the same time: never leave your file in a state that does not compile. Do not
commit, do not push, do not touch git. Do not render video; stills only.

## How to look at your work

```
npx tsc --noEmit -p . 2>&1 | grep -i nicholas          # must print nothing (it takes about two minutes)
GL=angle node tools/stills.mjs NicholasVideo out/nicholas/<A or B>/<run> 330,345,360 0.5      # frames = seconds x 30
```
ONE stills run at a time on this PC, and the other builder shares it: if a run fails with a bundling or disk error, wait
a minute and run it again. Put at least 8 frames in each run (each run copies the project, about two minutes). Then READ
the png files and judge them by eye; join several with ffmpeg hstack if that helps (this ffmpeg has no glob input, no
`-vsync`, and a single image needs `-update 1`). Check every shot at its first frame, its last frame and every moment
something lands on a word. Look at faces and hands at full size at least once per shot (scale 1 on one or two frames).
Start every shell command with `cd "C:/Users/user/OneDrive/Documents/Desktop/ApostolicFaith3D"`. Long commands go in a
script file, not on the command line.

## Rules that are checked on the finished video (follow them while building)

PEOPLE
- Every person is `<LampRig {...p} look={...} t={t} seed={n} shadow={false} autoPose={false} .../>` inside `NStage` (it
  adds the style and the light). Never pass `light`, `rim` or `formLight` by hand.
- Only FRONT and BACK views of the body exist (`back`); a head can turn (`turn` up to about 0.45), nod (`pitch`, + = down) and the EYES are aimed
  with `aim={[x, y]}` (-1..1; x + = screen right, y + = down). `lookX` / `lookY` are IGNORED on these figures (the acting
  layer owns the gaze): always use `aim`. Two people together: stage them in depth (one nearer), never a row.
- Faces come from `acting={[[-1, 'solemn'], [T.word + 0.2, 'awe']]}` (word-keyed; a reaction lands about 0.2 s after the
  word that causes it; eyes move before the head). The father is not holy: `worried`, `grief`, `fear` (mild), `shock`,
  `awe`, `relief`, `joy` are all his, with lips closed (pass names the rig knows: see `Expression` in
  `src/characters/Person.tsx` and the presets in `src/engine/FacialActingController.tsx`). The daughters: asleep
  (`eyesClosed`), then `relief` / `gentle` / a small `smile` as brides; the youngest watches, worried, until it is her
  turn. Nicholas: `solemn`, `peaceful`, `gentle`, `concern`; always `holy`.
  A face that must read in a still: `life={{blink: 0}}`.
- HANDS HAVE A JOB in every shot (holding the bag, on the table, on a shoulder, on the window sill, lifting, on the
  chest). Not idle at the sides, never clasped at the waist. Explicit `hands={{l: [x, y], r: [x, y]}}` are rig units from
  the feet (400 units = 1 m; `l` = the SCREEN-LEFT hand = negative x; shoulders about y -440 at x +-94, hips -250, resting
  hands about [+-104, -218]). Keep elbows down and at the sides, never folded across the stomach. The rig keeps an elbow at
  the side, so a hand asked to go to the middle of the body or to the face stops short: add `elbows={{l: [x, y]}}` (see
  `SHH_ELBOW` in NicholasOpen) and look at the result. Hand shapes (`handShape={{l, r}}`): relaxed, open, point, fist,
  grip, palmOut, palmUp, pray, cup. A held thing: `hold={{r: <Purse x={0} y={0} s={400} />}}` (drawn at that hand, rig
  units, 400 = 1 m; it does not rotate with the hand). Never `pose="staff"` or `pose="spear"`.
- Real hands and bodies: no floating hands, no ball joints, no limb cut by a line. A close-up of hands or feet drawn as
  flat art belongs to an arm or a leg that comes from a person or from the frame edge; fingers are separate and can be
  counted; no dark lines inside a hand (lines between fingers in a darker SKIN tone); one soft shadow tone.
- A body in an unusual position (sitting, kneeling, forehead to the ground, lying asleep, being lifted): go down it
  part by part, head to both FEET: drawn? attached? resting on what? Nothing missing, nothing through the floor.
  Sitting behind the table: lower the figure about 0.45 m (`y={p.y + 0.45 * 400 * p.scale}`) and put `PoorTable` in
  `front` so the table hides everything below its top. Asleep on the mat: heads on the mat with `eyesClosed`, bodies
  under ONE blanket drawn as flat art in `over`.
- The three girls have three different faces and mantles; never twins, never in a neat row at equal spacing.

PICTURE
- Faces and the main action sit between y 20 % and 58 % of the frame (384..1114 px). The caption band is y 1180..1330:
  no face and no key object there. Nothing that must be read in the bottom 22 % (y > 1498), the top 8 % (y < 154) or
  the right 15 % below mid-height (x > 918 and y > 960: YouTube's buttons).
- The main subject, and anything that hits it or is meant to be seen, is WHOLE inside the frame and easy to see. The
  thrown bag is drawn a quarter larger than life with a pale rim so it reads against the night, and its WHOLE path is in
  frame. A bag that lands: gravity arc in, a squash on the landing frame, one small hop, a clink of coins seen (two or
  three `Coin`s may jump out and settle). A throw: hold, wind-up, underhand swing fastest at the release, follow-through
  toward the window; the bag leaves the hand on a true arc and goes THROUGH the opening (clip it to the opening as it
  passes the wall).
- Plain wall, sky or night behind every head: no set line, pole, seam or round shape through or behind a head.
- Something visibly changes every 1.5 to 3 s; every shot has at least a camera drift (`drift`), and a move has a reason.
  Picture heights for this big-headed figure: full 3.8 m, medium 3.0, medium close 2.3, close 1.9. Eyes are 1.5 m above
  the feet. `frameExact(0, eyes, pictureHeightM, faceYpx, yaw, elev, fov, screenX)` (CameraStd; yaw = where the camera
  stands round the subject in degrees, elev = degrees above eye level) and `springMove` for a move that lands on a word.
  The tall frame is only about 24 to 32 degrees wide: two people more than a body apart do not both fit close up.
- 2D people are always drawn OVER the 3D set: nobody stands behind a 3D thing unless that thing is in `front` or the
  person is clipped (`ClipQuad`). Keep a camera out of walls.
- NIGHT MUST READ ON A PHONE: the night shots use `LYCIA_NIGHT` (a bright moon: house fronts lit blue, deep sky). Check a
  still: the figure is a clear dark shape against a lighter wall or the paving, never dark on dark. Mean brightness of a
  night frame should not fall under about 55 of 255.
- Text: only from the words kit, at most two fresh things to read besides the caption, never over a face, never repeating
  the caption's words. Leave the caption itself alone (the video adds it, in the band y 62..72 %).
- Colour script (docs/nicholas/colour_script.json): 5.7 to 17.75 s NIGHT (blue lane, warm lamp accents); 17.75 to 24.85 s
  DAY (bright morning, pale stone, saffron veils: the brightest part of the video); 24.85 to 42.44 s NIGHT again (colder,
  moon only; the chase and the lane).
- Accuracy (cards: docs/nicholas/cards.md): Roman Lycia about AD 300. Tunics, mantles, sandals or bare feet; clay oil
  lamps; plank doors on pivots; no glass in the poor window (a plank shutter); no chimney, no stocking, no fireplace (the
  bag comes through the WINDOW); no cross on a wall, no church, no bishop's dress; no snow (a mild coast). The bags are
  small leather purses; coins are small gold discs.
- Never: a sale, chains, a buyer, a crying child in danger. The veil on the peg and the tablet carry it.

SOUND: none in your shots (it is added later from the action times). In your report list every moment something is HEARD
in your shots and its time (a bag landing, coins, a door, running feet, a hand on a shoulder, cloth).

## Report

When done, hand back: (1) for each shot one line: what is on screen and where the important things are; (2) every
`Label` / `KeyWord` you put up with its seconds; (3) the sound moments; (4) anything you could not make look right, with
the frame number. Be honest about what is weak: it will be reviewed at full size.

---

## Builder A: shots 4 to 14  (`src/nicholas/NicholasShotsA.tsx`)

| export | seconds | words | what we see |
|---|---|---|---|
| `NextDoor` | `CUT.s4` 6.98 to 8.60 | "next door to him has lost everything." | WIDE, night, from across the lane and a little high: the tall stone house with its warm lit window (Nicholas is a small figure in it, clipped to the window) and, wall to wall, the LOW house with one weak lamp in its small window where a grey head is bowed (the father, clipped to the window). BOTH windows whole in frame. A slow push toward the small window that ends on "everything". `Label` "LYCIA (TODAY TURKEY) · ABOUT AD 300" in the top third, from the shot's start to its end. |
| `BareRoom` | `CUT.s5` 8.60 to 9.50 | (breath) "He's about to" | Inside the low room, wide, from the east end: the father sits at the bare table (nothing on it but the open wax tablet and a lamp that is nearly out), elbows on the table, his forehead on his fists or his hands flat on the wood; the empty shelf, the jar on its side; at the back, three shapes asleep on one mat. One slow push. |
| `Tablet` | `CUT.s6` 9.50 to 12.02 | "He's about to sell his three daughters." | Starts CLOSE on the wax tablet on the table with his hand beside it, the stylus put down (on "sell" 10.28 his fingers close into a fist beside it). Then a tilt/pan that LANDS on "three" 10.82: the three girls asleep on the one mat (three different heads, `eyesClosed`, one thin blanket), and on the wall above them a saffron bride's veil and a dry wreath on a peg (`VeilOnPeg`), never worn. Hold on them to the cut; the lamp flickers. A `Label` "THREE DAUGHTERS · NO DOWRY" may sit above the veil from 10.9 (not on a face). |
| `Chest` | `CUT.s7` 12.02 to 14.05 | "But young Nicholas is rich." | Nicholas's room (`NickRoom`, `NICK_ROOM`, `NickChest` in `front`): medium close on young Nicholas (indoor look `NICHOLAS`, `holy`) standing behind the open chest. He lifts ONE bag out and weighs it in his palm (`palmUp`/`cup`, the `Purse` held) on "rich" 13.30; his eyes go from the bag to the side (toward next door), then his fingers close on it. `Label` "NICHOLAS · ABOUT 20" beside him (not over his face) from 12.5. Calm; a slow push in. |
| `Throw` | `CUT.s8` 14.05 to 15.85 | "He throws a bag of gold through their window." | The lane at night, from BEHIND him and a little to the side, medium-wide: his hooded back (`NICHOLAS_HOODED`, `back`) on the left third, the low house's small window up and to the right, whole, with a clear dark opening. Wind-up on "He", an underhand toss released on "throws" 14.28 to 14.5; the bag rises on a true arc, turning slowly, and goes IN through the window just before the cut (about 15.75). His arm follows through; then he steps back. `Label` "FROM THE OLDEST LIFE OF SAINT NICHOLAS" low in the top third from 14.6 to the cut. |
| `Lands` | `CUT.s9` 15.85 to 16.70 | "window." | Inside, LOW on the floor near `ROOM.land`, looking toward the window wall: the bag drops in from the window (it is already inside on frame 1), lands with a squash on "window" 15.92, hops once, two coins jump from its neck and settle. Behind it the father, asleep sitting against the wall or at the table, JOLTS awake about 0.2 s after the landing (head up, eyes wide). Moonlight square on the floor. |
| `AtNight` | `CUT.s10` 16.70 to 17.75 | "At night." | The lane, wide and still: the small hooded back walking away toward his own door, far down the frame, a long moon shadow, the low window dark. Nothing else moves but him and the trees. A slow rise or drift. (This is the first time the viewer feels "nobody saw".) |
| `Gold` | `CUT.s11` 17.75 to 18.40 | "Now" | DAY (the first bright frame of the video): an insert on the table top in morning sun: the father's two hands tip the bag and gold coins spill and spin on the wood (flat art; a real pour: coins leave the neck, land, one rolls and falls flat). |
| `Bride1` | `CUT.s12` 18.40 to 19.90 | "one daughter is safe." | Morning, the low house's door from the lane (`LYCIA_MORNING`, the door open): the ELDEST steps out as a bride (`bride(ELDEST)`, a small smile), a wreath of green leaves on the veil; her father's hand on her shoulder, his face `relief`. Behind them in the doorway the two younger sisters look out. `Label` "1 OF 3 SAFE" lands on "safe" 19.10, clear of faces. |
| `SecondBag` | `CUT.s13` 19.90 to 21.10 | "A second bag." | Night again, the SAME low view as `Lands` (so it reads as "again"): the bag lands on "bag" 20.40, one hop; this time the father is already awake, sitting up, and turns his head to the WINDOW at once (he wants to see who). Only two sleepers left on the mat. |
| `Bride2` | `CUT.s14` 21.10 to 22.35 | "A second daughter." | Morning, a new angle on the door (closer, from the other side): the SECOND daughter as a bride in the doorway light; the father stands a step behind with his hand on the YOUNGEST's shoulder (she is the last one), and his eyes are not on the bride: he looks down the lane (toward the tall house, without knowing). `Label` "2 OF 3 SAFE" lands on "daughter" 21.64. |

Notes for A: `Lands` and `SecondBag` share one camera and one helper for the falling bag (write it once). The brides'
shots are the brightest, happiest frames: sun, saffron, pale stone, blue sky; keep them simple and warm.

## Builder B: shots 15 to 24  (`src/nicholas/NicholasShotsB.tsx`)

| export | seconds | words | what we see |
|---|---|---|---|
| `WhoWasIt` | `CUT.s15` 22.35 to 23.45 | "But the father has to know" | Grey dawn (`LYCIA_DAWN`), from the lane: the father leans out of the small window (head, shoulders and both forearms on the sill, clipped to the opening) and looks one way down the empty lane, then the other. Medium close on the window. Nobody there. |
| `ToThank` | `CUT.s16` 23.45 to 24.85 | "who to thank." | Inside, day: he kneels on the floor with the second bag held to his chest in both hands, face lifted (`eyesLifted` / `kneelPray`), eyes wet (`grief` mixed with `awe`: thankful, not sad). On "thank" 24.06 he looks from the roof beams to the WINDOW. A slow push in to medium close. |
| `Watch` | `CUT.s17` 24.85 to 29.60 | "So night after night, he stays awake. (pause) The third bag lands." | ONE locked camera inside the room at night (`ROOM_MOON`, no lamp), looking at the window wall: the window top-centre-left, the father sitting on the floor under it with his back to the wall (`ROOM.watch`), the youngest asleep on the mat at the back. THREE NIGHTS as three jump-changes inside the same framing, on the words: night one from the cut ("night" 25.14), night two at "after" 25.58 (the moonlight square on the floor has JUMPED to a new place, his pose is different: arms round his knees), night three at "stays" 26.64 (the square jumps again; he sits straighter, a blanket round his shoulders, eyes fixed on the window). A small `Label` counter top-left: "NIGHT 1", "NIGHT 2", "NIGHT 3" changing on those times (one text that rolls, never three). Then the HOLD: from 27.1 to 28.7 almost nothing moves (his head nods down once, slowly, and comes back up; dust in the moonbeam). Then the SNAP: on "lands" 28.78 the third bag flies in through the window and hits the floor beside him (fast, a squash, a hop); within 4 frames his head whips to it, and by 29.2 he is scrambling up toward the door. Fast and sharp after the long stillness: this hold-then-snap is the video's planned jolt. |
| `Runs` | `CUT.s18` 29.60 to 30.25 | "The father runs." | The lane at night from in front of the low door, framed from the knees up: the door is flung open and he runs OUT toward the lens and past its right side (he grows fast; cut before he fills the frame). His face: wide-eyed, urgent, lips closed. Arms pump. |
| `Feet` | `CUT.s19` 30.25 to 30.95 | (breath) | Insert, low and side-on on the paving stones: his bare feet slap down, two strides, the hem of his tunic flying, dust kicked up low. Flat art, real feet (heel, arch, five toes, one shadow tone), legs coming from the top of the frame. The camera travels with him. |
| `Ahead` | `CUT.s20` 30.95 to 31.50 | "He catches" | Over the father's shoulder from behind (his head and shoulder big on the right, a back view), down the lane: the hooded back ahead, WALKING, already near (it grows as the father closes). The father's right arm starts to reach forward. |
| `Caught` | `CUT.s21` 31.50 to 32.10 | "him." | Insert: the father's hand lands and closes on the dark cloak's shoulder (the cloth dents under the fingers; the hooded figure stops, the hood turns a little). Flat art over the two back views, or a close two-shot of backs: the hand must be seen whole with four fingers and a thumb gripping. Lands on "him" 31.48 (it arrives two frames before the cut). |
| `Hood` | `CUT.s22` 32.10 to 34.80 | "It's Nicholas, the young man next door." | THE REVEAL. Over the father's shoulder (his back and head on the right edge, big), Nicholas FRONT view, medium close, a little left of centre, eyes near y 40 %. On frame 1 the hood is still up and his face is in its deep shadow (draw the hood's shadow over the whole face as a dark shape so the face cannot be read). On "Nicholas" 32.34 the hood goes back (his own hand pushes it back, or it slips as he turns his head to the father): a HARD change to `NICHOLAS_CLOAK` (bare head) covered by 3 or 4 frames of a drawn falling-hood shape; never a fade. Moonlight on his face: young, calm, a small rueful look (`gentle`), eyes to the father. On "young man next door" 33.32 the father's head tips (he knows this face); the camera eases a little wider so the tall house's lit window is seen behind and to the side of Nicholas (not behind his head). `Label` "NICHOLAS · NOT YET A BISHOP" from 32.7, clear of both heads. |
| `AtHisFeet` | `CUT.s23` 34.80 to 37.40 | "The father falls at his feet in thanks." | THE HERO MOMENT. From behind Nicholas's right shoulder and a little above (his cloaked shoulder and the edge of his head in the top-left corner, a back view), looking down the lane at the father, whole in frame: he drops to his knees on "falls" 35.46 (`fallToKnees`: a wind-up, then down, his hands catching the ground), then bows forward until his forehead is at Nicholas's feet on "feet" 36.12 (`prostrate`), and stays: shoulders shaking once on "thanks". The result is HELD at least 0.8 s. The camera arrives 2 to 4 frames before the extreme and then only drifts. Nicholas's hand starts to come down toward him at 36.9. Every part of the father is drawn: head, both arms, back, both lower legs and both bare feet behind him. |
| `LiftsHim` | `CUT.s24` 37.40 to 40.75 | "But Nicholas lifts him up. And makes him promise:" | A level two-shot from the lane side (camera at z > 0 looking at the houses, both whole from the knees up, Nicholas on the left, the low house's plain wall behind them): Nicholas bends, takes him by both upper arms and LIFTS him to his feet, arriving on "up" 38.70 (`liftUp`: the hands are on the arms the whole time; the father's legs do the last of the work). They stand face to face, close. On "promise" 39.88 the father lays his right hand flat on his own chest and nods once (a vow); Nicholas's hands leave his arms; one stays on his shoulder. Calm faces: the father `awe` then `solemn`; Nicholas `gentle` then `solemn`. |

Notes for B: Nicholas is seen only from BEHIND until `Hood`. In `AtHisFeet` and `LiftsHim` the story poses and the touch
come from the shelf; if a shelf pose cannot be made to look right in this framing, build the pose from `LampRig` props
and flat art and say so. The father's back view in `Ahead` and the hand in `Caught` must be the same sleeve colour as
his tunic (`FATHER.robe`).
