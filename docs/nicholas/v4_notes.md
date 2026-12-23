# Nicholas v4: the ground outside stops flashing (2026-12-23)

Owner, after v3: "try best you can if possible to fix the flashing on the ground outside. whenever they are outside the
floor seems to be flashing or flickering light for some reason ... make it not flashing but by keeping the same floor ...
and enhance any other imperfections that you see on the way if there are any".

The voice, the script, the cuts, every camera and the sound are v3's.

## What was wrong

The lane has two floors: a big sand GROUND, and the stone PAVING of the lane lying on it. Both had their top at height 0.
Two surfaces in exactly the same place: the renderer has no reason to prefer one, and it showed the paving on some frames
and the ground on others. Measured on v3, a patch of the floor in the bow shot (0:35) read 55, 55, 69, 55, 55, 55, 57,
65, 55 ... : the whole floor jumped about 14 levels brighter for ONE frame, about one frame in four. In the hood shot it
was the other way round (mostly the brighter paving, dark for single frames).

In v3 I had blamed the thin paving joints and thinned them in one shot. That was a real but small effect. The cause was
this one, and it was in every outdoor shot.

The project already had the rule (2026-12-09: "no coplanar 3D faces"). It was broken here because the two floors are two
different kit pieces that each put their top at 0 by default.

## The fix

`src/nicholas/NicholasWorld.tsx`, `Lane`:
- the ground lies 2 cm under the paving (`<Ground y={-0.02}>`), so only the paving is ever seen on the lane;
- at night the paving takes the ground's own tone and texture (`#8C8672`, `sand`), because that is the floor that was on
  screen on about three frames in four: the floor the owner knew. The joints keep their colour (`#8F8775`);
- by day the paving is unchanged (the two tones are almost the same there and no flash was measured).

## Also fixed on the way

- **0:38, the father stands up.** The drawn lap of a kneeling robe (a round bag) was swapped for the standing robe (a
  square skirt) in one frame. The lap now draws in toward the standing robe's own hem as he rises
  (`KneelLap k` in `src/engine/BodyActions.tsx`; only videos that use `kneelSoft` are touched, which is this one).

## The new check

`python tools/qa_flicker.py <video.mp4> [--sheet out.jpg]` (self-test `--self-test`, 8 checks). It cuts the picture into
blocks and, inside each shot, counts the frames on which a large part of the picture jumps in brightness and comes back on
the next frame. Three or more in a shot is a FAIL. It is a row in `tools/qa_all.py` ("flicker", full and final runs).
On v3 it fails seven outdoor shots (up to 19 flashes in one shot, up to 53 % of the picture).

## Measured on the finished v4

| Shot | One-frame jumps of the ground in v3 | In v4 |
|---|---|---|
| 0:14 the bag is thrown | 26 of 51 frames | none |
| 0:17 at night | 17 of 28 | none |
| 0:31 he catches him | 11 of 14, then 11 of 15 | none |
| 0:32 the hood | 40 of 78 | none |
| 0:35 the bow | 34 of 75 | none |
| 0:37 the lift | 34 of 97 | none |

`qa_flicker.py` on v4: one WARN, at 13.50 s indoors. Looked at: it is Nicholas weighing the bag (his body dips twice with
it), a movement, not a flash. Every other check: the same result as v3 (all pass; opening gate PASS; six proofs 5 of 6;
golden frames PASS, 85 identical).

## Rules to carry forward

1. Two set pieces never have a face at the same height or in the same plane. A floor laid on a ground: the ground goes
   2 cm lower. Check every `Paving` that lies on a `Ground`.
2. When the owner says something "flashes" or "flickers", measure brightness frame by frame on a patch BEFORE choosing a
   cause. A list of numbers (55 55 69 55) shows a one-frame flash at once; a still never does.
3. When two looks alternate, keep the one that was on screen most, so the fix does not change what the owner liked.
4. Run `tools/qa_flicker.py` on every draft (it is in the master check).

## Left as it is

- The caption "NO" touches Nicholas's beard for one frame at 40.8 s as it pops in. The framing is a match cut to Santa's
  face, so it was not moved.
