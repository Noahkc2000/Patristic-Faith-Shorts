# Stage 3: mouths and physics. What I measured in your finished videos

25 December 2026. Nothing in a finished video was changed. Measured first, causes chosen after.

## The short answer

**Mouths.** In your three newest talking videos (Daniel, Cana, Furnace) the mouths do not follow the sounds. They open
and close in the middle of each caption word. They run 1 to 4.5 frames late, and they flicker (8 to 17 shapes of one
frame in a single line). In one line the mouth starts half a second before the voice. In the older videos that use
Rhubarb (Moment, Joseph, Prayer, Iota and others) the mouths are within about one frame of the sound and close on
M, B and P. Those were fine in timing; their shapes are swapped whole, drawing to drawing.

**Physics.** A helper went through 13 videos and listed 109 things that move. 65 have a fault (12 of those unsure),
44 are fine. The faults are not random. They come from six habits in how the shots were written. The worst kind you can
see without looking for it: a thing that jumps to the floor, a person who is up in 5 frames, a heavy stone that slides
like paper, a person who goes down like a lift.

## How I measured

**Mouths**

- A new tool, `tools/mouth_track.py`, finds every sound of the voice in the recording: which sound, when it starts,
  when it ends, and how loud the voice is every 20 ms. It is told the words (from the caption file) and listens for
  them (PocketSphinx, a free program from PyPI; nothing else was downloaded).
- A new check, `tools/qa_mouth.py`, reads every frame of a video (the probe from stage 2) and compares the drawn mouth
  with the sounds: how late, how well it follows, whether the lips are shut on M B P, whether it is open in a pause,
  how many one-frame shapes, whether it moves when nobody speaks.
- I checked the tool's times against the recording: the final video's sound and the voice file are the same (0 ms
  apart, checked on Furnace). I did **not** check the aligner against a hand-marked recording. No published accuracy
  figure exists for it. (The independent review checked it on S and SH sounds: about half a frame off, worst 3.8. See
  `03_verify.md`.) Where the aligner cannot place a word it says so ("spread") and spreads its sounds inside the caption time.
- I looked at three strips of finished videos (each frame of the mouth with its sound under it): the Daniel king, the
  Goliath giant, and Furnace (the three and the king). They agree with the numbers. Example:
  `out/characters/stage3/mouths/old_furnace_auto.png`: the voice says "Our" loudly for four frames and the mouth is a
  shut line; the king's mouth is open seven frames before "Didn't".
- **I looked at frames and numbers. I did not listen.** I cannot hear. The clips have sound so that you can.

**Physics**

- A helper read the scene code of 13 videos and cut frames of every event (pictures in
  `out/characters/stage3/physics/<video>/`, the full list in `03_raw_physics_inventory.md`). I looked at its ten worst
  pictures myself. Two of its pictures show the wrong moment (it says so); I judged those two from the code.
- A new check, `tools/qa_truemotion.py`, reads the same every-frame probe and looks for people who jump, snap from rest to
  full speed, or travel without walking. It ran on nine finished videos.
- Limits, said plainly: the check sees where a person's feet and neck are. It cannot see that legs do not bend, that a
  flame does not rise, or that water does not move. It sees an object only if the scene marks it, and no finished
  video marks anything. So most object faults below come from the helper's eyes and the code, not from a number.

## The numbers: mouths

Every line a person on screen speaks, in the six finished videos I have every-frame probes for.
"+" means the mouth is late. "Follows" is how well the drawn opening goes up and down with the sounds
(1 = perfectly, 0 = not at all).

| Video, line | How it was made | Late by | Follows | Opens | M B P shut | One-frame shapes |
|---|---|---|---|---|---|---|
| Daniel, the king: "Daniel! Did your God save you?" | word-flap | +1.0 frame | 0.54 | on time | none in the line | 8 |
| Cana, Christ: "Fill those jars with water," | soft word-flap | +2.0 | 0.07 | on time | none | 8 |
| Cana, the steward: "You have kept the good wine until now." | word-flap | +1.75 | 0.12 | **15 frames before the voice** | 0 of 1 | 9 |
| Furnace, the three: "Our God can save us, but even if He doesn't," | holy word-flap | **+4.5** | 0.00 | 4.5 frames late | 1 of 1 | **17** |
| Furnace, the king: "Didn't we throw in three?" | word-flap | +1.75 | 0.29 | 7 frames early | none | 8 |
| Goliath, the giant: "Am I a dog, that you come at me with sticks?" | Rhubarb, made for an older recording | **+4.25** | 0.24 | 6.5 frames late | 3 of 3 | 0 |
| Goliath, David: "The battle is the Lord's." | same | 2.75 early | 0.34 | 3 frames early | 0 of 1 | 0 |
| Moment, Christ: "Today you will be with me in paradise." | Rhubarb | 0.5 early | 0.60 | on time | 3 of 3 | 0 |
| Moment, the thief: "Jesus, remember me." | Rhubarb | +1.0 | 0.62 | 2 frames late | 4 of 4 | 0 |
| Joseph: "Jesus." | Rhubarb | 0 | 0.82 | 2.5 frames late | none | 0 |

Rhubarb's own files, measured against the sounds for eight older videos (45 lines; the file, not the picture):
between 0.25 frames early and 1.75 frames late in seven of eight (Trinity: one line, 5 frames late); follows 0.47 to
0.85 (Trinity 0.27); M B P shut on 95 of 97.
Numbers: `out/characters/stage3/numbers/mouths_rhubarb_cue_files.txt`.

What a viewer notices (research, `03_MOUTH_PHYSICS_RESEARCH.md`): a mouth that is late by 1.4 frames; a mouth that is
early by 3.8. So five of the ten lines above are late enough to be seen.

### A quoted line that no mouth speaks

Your rule says a frozen mouth on a quoted speaker is a fault too. The check now lists every quoted line that is heard
while people are in the picture and no mouth speaks it. It cannot know whether the speaker is one of those people, so
these are rows to look at, not failures. It found five in six videos. I looked at two
(`out/characters/stage3/mouths/_frames/quoted_no_mouth.png`):

- **Cana 0:16, "They have no wine."** His mother is in the picture, turned to Christ, her hand lifted. By the probe
  her mouth does not talk. On the frames I can see at most a tiny change. This one is the fault your rule names.
- **Nicholas 0:40.8, "Tell no one."** Nicholas has a finger on his lips, so the mouth is covered. Not a fault.
- Not looked at: Furnace 0:27.8 (the king's long line goes on over the furnace), Joseph 0:12.7 and 0:22.8 (the angel).

### Why the three newest are off

1. **They do not use the sounds at all.** `visemeAt(t, from, to)` opens the mouth in the middle of each caption word
   and shuts it at the edges. One open-shut per word, two for a long word.
2. **Caption times are late.** A caption word starts when the word should light up, not when the sound starts.
   Measured: Furnace +130 to +300 ms at line starts, Daniel +5 to +105 ms.
3. **A caption word can swallow a pause.** In Cana the caption word `"You` runs from 25.48 s to 26.10 s. The sound
   "you" starts at 25.93 s. So the steward's mouth flaps for 15 frames before he speaks.
4. **Goliath's Rhubarb file was made for an older recording** and was not made again when the voice was re-cut.
5. Also found: `tools/lipsync.sh` calls `python3` (a dead stub on this PC) and the Linux Rhubarb. On this PC it cannot
   run. That is probably why the newest videos stopped using Rhubarb.

## The numbers: physics

109 events in 13 videos. 65 with a fault, 12 of them unsure. 44 fine.

| Kind of fault | Count | Example you can see | Picture |
|---|---|---|---|
| A person or thing slides | 14 | Nicholas 0:18.4: a daughter travels 0.4 m and her body does not walk | `nicholas/0018_glide_f553_572.png` |
| No weight | 12 | Goliath 0:40: the giant sinks on straight legs. Santa 0:25: the bag is upright the frame it lands | `goliath/0040_sinks_on_straight_legs.png`, `santa/0025_bag_snaps_upright.png` |
| The wrong ease curve | 6 | Daniel 0:27: the stone slab slides fast, nobody pushes. Furnace 0:27: the king is up in 5 frames | `daniel/0027_stone_over_pit.png`, `furnace/0027_king_up_in_5_frames.png` |
| Cloth and hair | 6 | a skirt changes shape in one step when a person kneels | (in the inventory) |
| The fall takes the wrong time | 5 | Joseph 0:21.6: the crown falls for 5 frames, then jumps to the floor | `joseph/0021_crown_teleports.png` |
| The path is wrong | 5 | Goliath 0:41: the spear is upright, then flat after a cut | `goliath/0041_spear_jumps.png` |
| Water | 5 | Cana: a slanted stream drawn as a straight line | (in the inventory) |
| Floats | 3 | | |
| Even speed where it should speed up | 3 | | |
| Goes through something | 2 | | |
| A mechanism not obeyed | 2 | | |
| Fire and smoke | 2 | Furnace: the big flames sway but never rise | judged from the code |

(Pictures are under `out/characters/stage3/physics/`.)

**The six habits behind them** (the helper's reading of the code; I agree after looking):

1. The time is typed, not worked out from the height (`land = 0.16`, `Tf = 0.5`).
2. One ease curve stands in for force. Stones, doors, a king, a body in water all move on the same curve.
3. People go up and down like a lift. The whole figure shifts; the legs do not bend.
4. Walk speed given in the wrong unit in three videos (0.8 where about 300 is meant).
5. Fire and smoke do not travel.
6. Gravity made softer by hand (53 %, 55 %).

**The motion check on nine finished videos** (`out/characters/stage3/numbers/motion_finished_videos.txt`):

| Video | Result | What it found |
|---|---|---|
| Furnace | FAIL | 1 glide (a bound man is moved 0.4 m stiff as a board, 0:01.3); 22 warnings, among them the king up in 5 frames |
| Nicholas | FAIL | 1 glide (the daughter above); 11 warnings |
| Daniel | PASS | 16 warnings |
| Goliath | PASS | 49 warnings; the giant's sink shows as a 0.45 m drop in 19 frames |
| Cana | PASS | 1 warning |
| Baptism | PASS | 14 warnings; down 2.06 m in 20 frames and up 1.45 m in 18 (the going under and the coming up) |
| Joseph | PASS | 4 warnings |
| Forgive | PASS | 5 warnings |
| Moment | PASS | 9 warnings |

I looked at both FAILs on pictures (`out/characters/stage3/physics/_frames/glides_two.png`). Both are real and both are
small. A third FAIL the check first gave (Joseph 0:41.3, "jumps 1.24 m") was **the check's mistake**: two shots lie
over each other for a few frames there and the same man is drawn twice. I looked at the frames
(`joseph/0041_jump_f1236_1239.png`: nothing jumps), repaired the check and added the case to its self-test.

Most warnings come from a camera that moves. The check says so and asks you to look.

## What is weak, most important first

1. **Mouths in the three newest videos:** late, flickering, and not on the sounds. Seen by anyone who watches a face.
2. **Things that jump or snap:** the crown, the bag, the spear. One frame, but the eye catches it.
3. **People with no weight:** up in 5 frames, down like a lift, a kneel in 12 frames at any age.
4. **Heavy things with no weight:** a stone slab at full speed on its first frame.
5. **Water and fire that do not move as water and fire.**
6. **Small slides** of people who travel without walking.

## Things that were built before and used by no finished video

`engine/physics/` (`bakeAt`, `Float`, `Fluids`, `Fracture`, `Net`), `engine/contact/`, most of `engine/secondary/`,
`engine/motion/` (`Balance`, `BodyTiming`, `CarryParty` and others). The falls in the finished videos are written by
hand in each scene. The older checks (`qa_physics`, `qa_contact`, `qa_cloth`) test demo scenes only, never a video.

One trap for the next video: `engine/PhysicsEngine.ts` assumes 300 units a metre, the channel uses 400. A fall from
that file lasts 15 % too long unless the scene passes its own scale. No finished video is affected.

## What is already good (do not change these)

- Goliath: the hair cut, the fall on his face with dust, the hanging sling.
- Nicholas: the first throw, both landings, the coins, the running feet.
- Baptism: the water from John's hands (the best water you have), three planned walks, the dove coming down.
- Cana: the small stream with its travelling colour. Joseph: the plane, the night walk. Daniel: the seal.
- The Rhubarb mouths of the older videos: on the sound within a frame.
- Santa's bag: its flight is right (0.99 of gravity, measured on my copy of its formula). Only its landing snaps.

## How big the gain can be

- **Mouths: large in the three newest videos, small against the older Rhubarb videos.** See the report for the
  measured pairs.
- **Physics: clear where a thing jumped or snapped; modest elsewhere.** A fall that takes the right time and a stone
  that starts slowly look right, but nobody will stop scrolling for them. They remove moments that looked cheap.
- **Not solved by timing:** legs that do not bend, flames that do not rise, robes that do not swing. Those are drawing
  work.

Nothing here is proven to make viewers stay longer. It is measurement and craft judgement.
