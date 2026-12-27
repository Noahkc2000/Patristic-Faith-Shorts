# sin: build notes, shots 4 to 12 (builder A), after the second pass

The very good garden before the fall, 9.77 s to 32.97 s of the video.

- Code: `src/sin/SinShotsA.tsx` (one component, `SinShotsA`, and `A_FRAMES`).
- Test composition: `SinShotsATest`, registered only in `src/sin/SinRootA.tsx` (696 frames, with the voice).
- Clip: `out/sin/A/sin_A.mp4` (the second pass). The first pass is kept beside it as `out/sin/A/sin_A_pass1.mp4`.
- Stills of the second pass: `out/sin/A/v2/` (`s04_a` to `s11_c`: start, middle, end of each changed shot; `s09_a2` and
  `s09_r2` are the hand holding and the hand let go; `s06_b2` is her eyes closed on "very", taken from the clip).
  Shot 12 was not changed: its stills are the first-pass ones, `out/sin/A/s12_a.png` to `s12_c.png`.
- Hand crops: `out/sin/A/hands/`. Check logs: `out/sin/A/qa_all.log`, `qa_rig.log`, `qa_phone.log`, `qa_fingers.log`,
  `tsc.log`, `probe.log`.

Every time in the file comes from a spoken word (`at('word', after)` from `sinTimes.ts`). No `Math.random()`. Hard cuts.
No captions, no sound, no headline (the main file adds them).

## What each shot shows

| Shot | Time | What is on screen |
|---|---|---|
| 4 | 9.77 to 13.33 | The two from behind, low in the picture, in tall grass to the shoulder blades (Eve's hair about 380 px wide, Adam's head about 270 px). In front of them the garden opens: a dark crown close at the left, a stream that glints across the meadow, flowers, trees at two more depths, and the broad gold rays that come down from the upper right to a pool of light on the meadow. Two soft shadows, a head and shoulders each, lie toward the lens on the quiet grass. On "lose" both lift their heads, on "life" Eve leans her head to Adam, on "death" a bird crosses the rays. The camera settles toward them. |
| 5 | 13.33 to 15.43 | What the two see: the rays MOVE between the trunks, toward us. No figure, no footprint. The trunks have bark, a root flare into the grass and a lit edge that changes side as the light passes. The grass bows where it passes, and by "garden" the picture is deep gold. The camera pans with the light. |
| 6 | 15.43 to 17.80 | Eve alone, close, in the grass from the collarbone up, turned to the light. The garden behind her is still gold (the light of shot 5). On "very" her eyes close for one breath and open again. A slow drift round her. |
| 7 | 17.80 to 21.37 | Both faces side by side, the plain green morning again. On "shame" Adam looks to her (eyes first, a small turn of the head). On "hiding" she turns and meets his eyes. On "shadow" the rays come down into the gap between them. A slow arc that opens the gap. |
| 8 | 21.37 to 22.87 | The one tree, apart from all the others, its crown and fruit darker. The rays stand far off at the right; the tree is not in them. A small move past tall grass that comes to rest on "warning". |
| 9 | 22.87 to 26.07 | Low under that tree: Adam from the beard up among the leaves, his face raised to the rays. His forearm comes out of the leaves; he holds the end of a hanging spray between thumb and fingers. On "tree" the fingers open, the spray swings back, the hand sinks empty into the leaves. On "surely" he nods once. "GENESIS 2:17" on the dark crown at the upper left, from "you" to the cut. Camera locked. |
| 10 | 26.07 to 27.57 | The fruit, close, in open air, drawn by the opening's own `HandShot` (trunk with bark, branch, leaves, fruit) with no hand in the picture: no fence, no thorn. On "No" one bee wanders past in front of it and flies on. A small drift. |
| 11 | 27.57 to 30.37 | From behind, low in the picture, where the trodden way splits: one way runs to the rays (right), one bends to the one tree (left). Both lie open, and the fork is above their heads. On "refuse" Eve's shoulders tip toward the tree's way and come back; on "isn't" Adam looks down that way, then to the rays again. Camera locked. |
| 12 | 30.37 to 32.97 | Not changed in the second pass. The camera rises over the place where they stand: the whole garden in gold, the two ways as a Y, the one dark tree at the end of the left way, the rays at the end of the right way. |

## The second pass, item by item

1. **The walls of grass and leaves (shots 4, 6, 7, 9, 11).**
   (a) `TallGrass` was rewritten. Only the top fringe has ink (`fringe=`, 120 px in shots 4 and 11, 150 px in shots 6 and
   7). Under it the blades have no outline, they are larger and close in tone, the wall runs down to a darker, calmer
   green, and broad soft rays lie over it. The wall of leaves in shot 9 got the same: `calm=` on `LeafCover` and a
   `QuietVeil` over it. (b) Every shot was framed again, lower and larger. Measured on the stills (the middle of the eye
   whites): eyes at y 797 in shot 6 and y 808 in shot 9. In shot 7 the two heads stand at different heights: Adam's eyes
   go from y 754 to 808, Eve's from y 855 to 888, so the pair sits round the asked band and Eve is 15 to 48 px under it.
   Heads centred at about y 975 in shot 4 and y 1000 in shot 11. The cover's solid edge lies at about y 1100 to 1190
   (38 to 43 % of the height); its tips and top leaves stand up to about 100 px higher beside the heads.
2. **Shot 4.** A new picture: see the table. The three extra trees, the stream, the flowers and the two shadows are in
   this file (`Stream`, `Blossoms`, `BackShadow`; `GardenTree` from SinWorld through `set=`).
3. **Shot 6.** Adam is out of it. Eve alone, turned to the light. The grass edge under her face lies 7 units above the
   collarbone and rises beside the neck (`tipRise`, `neckBump`): no tip crosses her chin or mouth, a strip of neck shows.
4. **Shot 7.** Adam's head turn is 0.225 (it was 0.29) with a small tilt; the look goes to her with the eyes. The ear
   is at the edge of the head now.
5. **Shot 9.** The label sits on the dark crown, centre x 312, y 336: it spans about x 123 to 500, its top is at about
   y 315, the capitals are 39 px. The phone check measures its contrast (see the check lines).
6. **Shot 10.** `HandShot` with `rise={3000}`, `dist` 2.34 to 2.26, `sy={-0.27}` (with -0.4 the fruit sat at y 395, too
   high), and the bee passed as `top`.
7. **Shot 8.** The move round the tree is about a quarter of the old one (yaw 9.5 to 6 degrees, it was 20 to 6). The
   rays slide and the grass moves a little.
8. **Shot 5.** `Trunk2D` was rewritten: a trunk that wanders and swells, bark furrows that break and waver, three
   roots into the grass with tufts at the foot, a blurred lit edge in the style of `HandShot`'s trunk. The gold at the
   end is a soft-light gold at 0.8 plus a thin gold wash.
9. **Shot 11.** Framed lower and larger (heads at about y 1010). The fork of the two ways is above their heads; the
   left way runs to the dark tree, the right way to the rays.

## Found by me in the second pass, and fixed

- **A black bar and a strip of chest under Adam's beard (shot 7).** The grass stood at his collarbone; his beard ends
  36 units above it and the neck under it is drawn dark, so a black bar and a strip of skin showed between beard and
  grass. For him the grass now stands at the beard's lower edge (`beardBump`). Looked at on crops of all three stills.
- **A black shoulder line beside the beard (shot 9).** The leaf edge rises beside his neck now (`neckBump`).
- **The rig's quick dip before a change of face (shots 7 and 9).** Before every later `acting` cue the rig lowers and
  squashes the whole body for 4 frames and lets it go in 3 (FacialActingController, "anticipation"). On these close
  heads I measured 54 px (Adam, shot 7), 46 px (Eve, shot 7) and 55 px (Adam, shot 9) down and back within a quarter
  of a second: a hiccup of the head in a still picture, and the motion check read the one in shot 9 as camera shake.
  `dipLift` lifts the figure by four fifths of it for those 7 frames. Measured again on the clip: 11 px, 11 px, 11 px.
  The same dip is in every close head of the video that has a second `acting` cue (it is the rig's, not this file's).
- **The cut from shot 6 to shot 7 was invisible to the motion check** (same grass, same trees, same tones: it called
  the cut a camera move of more than 40 px a frame). Shot 6 keeps the gold of shot 5's end behind Eve and in the
  grass (under the people, so her skin does not change), shot 7 is the green morning. The cut is a change of colour
  now and the check finds it.
- **The stream ran up the far hills** in my first try at shot 4 and read as a blue slide. It crosses the flat meadow now.
- **The first bark lines of shot 5 read as a fluted column.** The trunk wanders and the furrows break now.

## What differs from the plan, and why

1. **Tree's way LEFT, rays' way RIGHT (shots 11, 12).** I followed the world that `SinWorld.tsx` builds (the tree at x 0, the
   rays at the upper right) and not the animatic's centred sketch. The rays are at the upper right in every shot.
2. **Shot 9: a hanging spray, not the branch.** The low branch (`BRANCH_TIP`, 1.89 m) is out of the rig's reach for a man
   seen from the collarbone up, and a hand near the fruit would say "he takes it". He holds the end of a spray that hangs
   from the branch's end, well away from the fruit, and lets it go on "tree".
3. **Shot 9: Adam's raised arm and hand are drawn in this file, not by the rig.** The rig's own bare arm has joint lines and
   gave a folded arm with a black bar for a hand raised beside the head. `SkinArm` draws the arm as one piece of skin; the
   hand is the rig's own hand model (`poseAt` + `drawTrueHand`) with the flesh look and the wrist bridge. So this hand does
   not come from a `TwoHands` plan. The thing was still placed first: the spray hangs from the branch's end and its lower
   end is where the finger pads of the holding hand are.
4. **Shots 6 and 7 look toward the garden's trees (yaw near 0), not the plan's reverse angle.** The reverse angle showed
   empty sky and a bare hill behind the faces. The screen direction is kept: the rays are at the upper right, and both
   faces are turned to them.
5. **Shot 10 has the look of the opening** (`HandShot` uses `gardenLook('dawn')` inside), a little warmer than the
   morning look of the shots beside it. That is what makes the fruit the same in every close shot.
6. **Things this file draws itself** because the shared files lack them: `TallGrass`, `Clumps`, `Ways`, `Trunk2D`, `Bird`,
   `Bee`, `LightPool`, `Beams`, and new in the second pass `Stream`, `Blossoms`, `BackShadow`, `QuietVeil`. `Beams` are
   the gold rays laid twice (gold paint, then added light): SinWorld's `Rays` only add light and vanish on a pale morning
   meadow. `Rays` is still used over the dark covers.

## People, head to feet (PEOPLE_CARD walk)

- **Seen:** heads, hair, faces, necks; Adam's bare shoulders from behind (shots 4, 11); Adam's one forearm and hand (shot 9).
  Everything below the collarbone is behind a 2D cover drawn after the people (tall grass, or the bush's leaves in shot 9).
  In shots 7 and 9 Adam is covered to the lower edge of his beard.
- **Eyes:** `aim` on the rig, x positive = picture right. Eyes lead, the head follows (shot 7).
- **Mouths:** shut in every shot. Nobody speaks.
- **Faces:** `acting` cues (`peaceful`, then `smile` in shot 7, `solemn` on "you" in shot 9). I do not use `performance=`:
  it lowers the lids and makes the rig ignore `aim`.
- **Light:** every figure is inside the stage's light plan (`dim` only makes it brighter). Skin colour does not change:
  the gold of shots 5 and 6 is painted under the people and into the grass, never over a face.
- **Hands:** see below.

## Hands

Only ONE hand is on screen in these nine shots: Adam's left hand in shot 9 (about 165 px long). It was not changed in the
second pass (the framing moved down 58 px, the hand with it). Every other hand is the rig's resting hand, hanging under
the grass or the leaves, out of sight.

The shot 9 hand, checked at full size against the seven tells of skill real-hands:

- no line across the wrist (the hand is drawn over the forearm's end; the arm's outline has the hand's line weight);
- lines between fingers are dark skin, not black;
- a shadow tone on the side away from the rays, a lighter line on the side of the rays;
- knuckle arcs on the back of the hand, a nail on the thumb;
- the fingers curl unevenly (the little finger most) and go limp as the hand sinks;
- while it holds: thumb in front of the stem, fingers behind it, the end leaf under the thumb;
- when it lets go the fingers open over 5 frames, the hand turns its back to us (roll 52 to 22) and sinks with the wrist
  leading. It never goes near the fruit and it does not wave.

## Limits (honest)

- **The weakest shot is still shot 7.** Two large heads over a wall of grass: 41 to 43 % of the height is grass, and the
  one thing that happens is that two heads turn a little and the rays come down between them. It is clean now (no bar,
  no ear on the cheek, no hiccup), but it is the least alive picture of the stretch. Eve's hair reaches the right edge
  of the frame (her face ends at about x 985).
- **Shot 4's two shadows are soft and faint** (34 % dark, blurred). At full size they read as a head and shoulders each;
  on a phone they are a quiet detail, not a strong shape.
- **The inked fringe of shots 4 and 11 lies partly in the caption band** (about y 1150 to 1300), because the heads were
  asked at y 950 to 1080. A caption there sits on inked blade tips for its upper half and on the quiet wall for its
  lower half. In shots 6, 7 and 9 the band lies on the quiet wall, with the last tips of the fringe at its top edge.
- **Shot 6's gold turns the green of the trees to olive.** It is the same soft-light gold as shot 5's end.
- **Shot 8's branch stub** (SinWorld's 3D piece) is still in the wide shot of the tree, about 30 px, with the drawn
  spray and fruit on it. Only shot 10 was moved to `HandShot`.
- **Shot 9's holding hand** reads as a soft closed hand round the stem; the four fingers are mostly behind the thumb.
- **Shot 8 is short (1.5 s)** and almost a still by design now.
- No sound, no captions, no headline: the main file owns them.

## Check results (the final clip, word for word)

Run on `out/sin/A/sin_A.mp4` (696 frames, 23.2 s, rendered at 20:10 after the last code change) and on a probe made after it.

- `npx tsc --noEmit`: exit 0, no error in any file.
- `node tools/qa_rig.mjs out/qa/SinShotsATest_probe.json`: `RESULT: PASS — 0 FAIL, 0 WARN`
  (155 frames with people, 254 figure-frames).
- `python tools/qa_phone.py out/sin/A/sin_A.mp4 --probe out/qa/SinShotsATest_probe.json`:
  `RESULT  PHONE CHECK: PASS  (0 to fix, 1 to look at)`. The one to look at: `WARN  FILE     colour labels are pc, bt470bg,
  unknown, unknown, not what YouTube asks for (tv, bt709, bt709, bt709)`: this is about the file to upload, which the main
  file's final render makes with `phone_view.py --upload`. The label: `smallest capital 39 px`, `typical 15.0:1, weakest
  15.0:1 ("GENESIS 2:17" at 15.8 s; ...)`. One line to know: `machine reader: read in our file, NOT read at 720, NOT read
  at 608` (after YouTube's smaller streams a machine no longer reads the 39 px label; fine detail kept 82 % / 75 %).
- `GL=angle node tools/qa_fingers.mjs sin --every 45 SinShotsATest`: `RESULT: PASS  (0 fail, 26 warn)`. All 26 warnings are
  `WARN COVERED`: the rig's resting hands are under the grass or the leaves, as meant. I looked at the evidence sheet
  (`out/sin/A/fingers/evidence_00.png`): grass and leaves, no skin. This tool cannot see the shot 9 hand, because that
  hand is drawn in this file and sends no marks. I judged it by eye (`out/sin/A/v2/s09_a2.png`, `s09_r2.png`).
- `python tools/qa_all.py out/sin/A/sin_A.mp4`: `QA RESULT: FAIL — fix these, re-render only the changed frames, run again`.
  Rows: motion WARN, frames PASS, static/crossfade PASS, first 2 s FAIL, event size WARN, UI zones PASS, flicker PASS,
  shots FAIL, retention FAIL (67/100), phone WARN. The motion check now finds all eight cuts
  (`cuts at s: 3.57, 5.67, 8.03, 11.60, 13.10, 16.30, 17.80, 20.60`), `M1 camera pops: none`, `M3 camera jitter (fast
  shake outside impacts): none`, `M7 camera faster than 40 px/frame: none`. Each FAIL, opened:
  - `[first 2 s] F5   FAIL headline pixels on frame 0   0.00 %`: the check wants the hook headline on the first frame of a
    VIDEO. Frame 0 of this clip is frame 293 of the video (9.77 s). The headline belongs to shots 1 to 3 and to the main
    file. The check does not apply to a middle part.
  - `[shots] FAIL HOOK first cut at 3.6 s (≤ 2.8 s)` and `[retention] FAIL  R4 first visual change at 3.6 s (target <= 1.5 s)`:
    both measure the first cut of a video. Here that is the cut from shot 4 to shot 5 (13.33 s of the video). Its place
    comes from `sinTimes.ts`, which this builder may not change, and it is not the video's first cut.
  Warnings left, each opened:
  - `WARN M4 one-frame snap(s) in the action area at s [14.5]`: this is the label landing. I compared frames 434 and 435
    of the clip (24.27 s; the label's time is "you" minus 0.12 s = 24.24 s): the only change is in the label's own box.
    The check was run on the clip alone, without the word list that tells it a word landed.
  - `WARN CAPFACE a face (eyes to chin/beard) sits in the caption band at 6.0–6.5 s`: shot 6. The check finds the skin of
    a face and adds 45 % of its height below it for a beard. Eve has none: her chin ends at about y 1140, above the
    band (y 1152 in this check, y 1190 in the task). Her eyes are at y 797, where the second pass was asked to put them.
  - `SHOTS 2 shot(s) longer than 3.5 s: #1, #4` (shots 4 and 7, both 3.57 s by the timeline; each has changes inside it).
  - `F8`, `F9`, `E1`, `E2`, `R1`, `R5`, `R7`, `R9`: all about a video's opening, captions or loop, which this clip does
    not have.

## Caught and fixed on the way (first pass)

- **One-frame jumps in the grass**: the number of blades in a row followed the camera. The count is fixed for the shot.
- **Shot 12's rise started at full speed**: it starts from rest.
- **Eyes looked away from each other** in shot 7 (wrong sign on `aim`).
- **The spray's end jumped to the wrist** for two frames when the fingers opened. It is read from the holding hand now.
- **Shot 5 ended in grey fog**: the warmth is a soft-light gold; darks stay dark.

## After the coordinator's second look (2026-12-26, late evening)
All 27 second-pass stills were opened. The nine items are closed; nothing was sent back. Kept for the full draft's sweep:
shot 7 (two heads and a wall of grass, the weakest picture of the nine), the stream in shot 4 (a thin white line on a
phone), the pale fork of shot 11 (flat, but it reads as two open ways).
