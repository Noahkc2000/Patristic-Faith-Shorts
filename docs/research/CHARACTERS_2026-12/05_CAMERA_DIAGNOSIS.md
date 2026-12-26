# 05: Camera diagnosis (stage 5): what the finished videos really do

Written 2026-12-25. The numbers come from `05_raw_camera_measure.md` (every shot of every video, 842 lines) and
`05_measure.json` (the same as data). **No video was changed and nothing was rendered for this.** The cameras were read
from the scene code by running it with the drawing switched off, one reading a frame.

## The answer in four lines

1. **The camera almost always does one thing.** 302 of 422 shots (72 %) are a push in. After a cut, the same move comes
   again 226 times out of 401 (56 %), and 216 of those are a push after a push.
2. **It almost never goes with a person.** A walker is followed in 7 shots of 422 (six different shots). In 23 shots
   someone moves more than a metre and the camera does not go with them.
3. **It almost never says why.** 381 of 422 shots (90 %) have no written reason for the camera.
4. **The tools were there and were not used.** 147 camera functions are built. A finished video calls 14 of them.

## The totals

| What | All 21 videos |
|---|---|
| Shots | 422, mean 2.45 s, middle 2.17 s |
| With a 3D camera / flat drawings with a zoom | 226 / 196 |
| Push in | 302 (72 %) |
| Still | 40 (9 %) |
| Pull out | 28 (7 %) |
| Track sideways | 17 (4 %) |
| Tilt 9, crane up 7, arc 6, pan 5, follow 5, crane down 3 | 35 together (8 %) |
| Whip or zoom-only as the main move | 0 |
| Sizes: close 49, medium close 46, medium 77, full 107, wide 50, no person 93 | |
| Angle in the 3D shots: eye 166 (73 %), high 36 (16 %), ground 14, low 9, top 1 | |
| 3D shots where the camera travels under 0.5 m | 138 of 226 (61 %) |
| 3D shots where it travels over 1 m | 40 (18 %) |
| Shots where a walker is followed | 7 (2 %) |
| Someone moves over 1 m and the camera stays | 23 |
| Shots with no written reason | 381 (90 %); of the moving shots 349 (91 %) |
| 3D shots faster than 2.2 m/s | 26 |
| Holy main person and faster than 2.0 m/s | 11 |
| Head goes in or out of the 20 to 58 % band during a move | 25 |
| Full or wide shots where the main person is whole all the time | 146 of 157 |

Per video and per shot: the raw file. The spread is real: Jonah is 11 pushes of 11; Goliath V3 and V4 and Nicholas
are the varied ones (36 to 45 % pushes, eight kinds of shot each, a still one counted).

## What was already good

- **The newer videos already vary.** Goliath V3, Goliath V4 and Nicholas each use eight kinds of shot, and after a cut the same
  move comes again only 3 of 23, 5 of 24 and 7 of 28 times.
- **The main person is whole** in 146 of 157 full and wide shots.
- **No whip and no zoom-only shot** is a main move anywhere.
- **Six real follows exist**, and the walk and the camera go the same distance in them (Goliath: he moves 1.35 m, the
  camera 1.35 m).
- **The holy shot in Cana is exactly what the rule asks:** a 0.20 m push at 0.12 m/s, camera at 1.20 m, level.
- `CameraStd.ts` already had the hard parts: a camera on a spring, a parallax check, a speed check, `MoveNote`. They
  were only called by two videos.

## What was weak

- **Fifteen pushes in a row** (War, 41 seconds), thirteen (Unforgivable), twelve (Daniel, Christmas), and every shot of
  Jonah. This is the "same every time" look.
- **The follows are short and small:** 1.35 to 2.5 m, under 4 s. None goes down a passage, none arrives anywhere, none
  is filmed from behind.
- **The pull-outs do not start on a detail.** The best one (Daniel, 6.00 to 8.83 s) starts on a medium close view and
  travels 1.37 m.
- **61 % of the 3D shots travel under half a metre.** The 3D set is paid for and then hardly used: a small push on a
  3D set looks like a zoom on a painting.
- **No plan file has a `why` for the camera.** Where a reason exists it is a comment in the code.

## Holy figures: where the rule was broken (finished videos, not to be changed)

Counted with the rule of CLAUDE.md C (no punch-in, whip, shake or tilted camera, no high angle looking down):

| Fault | Shots |
|---|---|
| Punch-in (the picture grows 10 % or more in under 12 frames) | 26 |
| Looks down by 15° or more | 6 (the steepest: Trinity, 60° down on Christ) |
| Shake | 4 |
| The 9-frame loop whip with a holy figure in the first or last picture | 8 |
| Holy main person and a top speed over 2.0 m/s | 11 |

Most are in the older videos (Prayer, War, Trinity, Moment). They stay as they are: old videos never change. The list
by shot is in the raw file. It is the reason the new check FAILS these on a new draft.

**One thing the caller must know.** `src/engine/camera/ShotPresets.ts` (`reverenceIssues`, the `HOLY` presets, for
example `HOLY.crossFar`) still allows a high angle on a holy figure in some beats. CLAUDE.md C forbids it. Nothing
finished uses those presets. The new table and the new check follow CLAUDE.md. The old presets were not edited (an
engine file: it would need the golden run, and it is the owner's rule to change).

## Where a move hurt, by the numbers

| Video | Seconds | What | Number |
|---|---|---|---|
| Moment | 2.17 to 5.97 | a punch-in with Christ on the cross and Mary in the picture | 18.55 m/s; the limit is 2.0 |
| Trinity | 14.17 to 17.73 and 40.67 to 47.40 | punch-in on Christ | x1.44 and x1.38, over 5 m/s |
| Trinity | 25.90 to 29.57 | looks steeply down on Christ and punches in | 60° down |
| Baptism | 19.97 to 20.93 | a fast swing around John and Jesus | 5.03 m/s |
| Baptism | 22.20 to 24.13 | Jesus slides into the caption band during the push, feet out of frame | head from 48 % to 85 % |
| Moment | 21.70 to 25.40 | a man walks 6.3 m, the camera goes 1.2 m | he leaves the camera behind |
| Baptism | 31.80 to 35.00 | a walker moves 1.6 m, the camera drifts 0.2 m the other way | |

## The three shots to compare with (used for "old on top, new below")

| For | Finished shot | File and seconds |
|---|---|---|
| Following a walker | Goliath V4, David walks into the camp: 1.35 m, top 0.58 m/s | `out/goliath/goliath_hook8_final.mp4`, 16.13 to 19.10 |
| A pull-out | Daniel, from the boy's roped wrists out to the gate: 1.37 m | `out/daniel80/daniel80_v8.mp4`, 6.00 to 8.83 |
| A holy figure speaking | Cana, "Fill those jars with water": push 0.20 m at 0.12 m/s | `out/cana/cana_v5.mp4`, 17.33 to 20.53 |

## What cannot be trusted in these numbers

- Nine older videos (Ark, Jonah, Prayer, War, Trinity, Moment, Forgive, Unforgivable, Hell) had no mp4 here. They were
  never compared with a finished picture; the code may have changed since they were uploaded.
- In the flat videos a "push in" is a zoom on a drawing. Height, angle, travel and speed do not exist there.
- "The main person" is picked by size and place. In a crowd it can be the wrong one. One was corrected by eye.
- Heads in thirteen videos come from the code and sit 40 to 70 px off. So "whole" and "in the band" are fair, not exact.
- "No written reason" was judged by hand. A note that only names the move was counted as no reason. Someone else could
  count a few shots differently.
- A shot that goes in and out again can count as still. A second move inside one shot is not seen.
- The probe has no camera roll, so a tilted (Dutch) camera cannot be measured at all.

## What the diagnosis asks of the build

1. A camera that goes WITH a person for a real distance, from behind, from in front and from beside, and arrives.
2. A pull-out that starts on a true detail and ends on a held frame.
3. A table that says "hold" when that is right, so the push stops being the default.
4. A reason written beside every move, and a check that fails a move without one.
5. A holy guard that needs no flag.
