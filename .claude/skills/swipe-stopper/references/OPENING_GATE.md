# THE OPENING GATE — the first second is priority one, and "good" does not pass

**Owner, 2026-12-21:** "can you make sure then to aim for or exceed the goal of each intro being engaging? i thought i asked
you to really improve that and add skills for that so it isn't very engaging it's because you haven't made it priority or a
prioritized skill for each video yet."

He was right. The Goliath re-cut passed every hook check we had (score 100, the gap gate, a named device) and when he asked
"do you believe the opening is very engaging?" the honest answer was "better, but no". A check that can be passed by a weak
opening is not a gate. This page is the gate. It applies to **every Christian video**, new or re-cut.

## 1. The rule

1. **The opening is built FIRST.** Before any other scene code, build seconds 0 to 2.5, render them, look at them.
   Most of a video's design time goes where most viewers decide: here.
2. **Three versions of the EVENT, not one.** The hook lab picks the first frame; this step picks what HAPPENS in the first
   second. Draw at least three ways the event could play (rough stills at frames 0, 6, 12, 30 are enough), put the strips
   side by side, pick by eye. The first idea is built only if it wins.
3. **The gate.** `python tools/qa_opening.py <video.mp4> --name <video>` must print `OPENING GATE: PASS`.
   It needs `docs/<video>/hook_verdict.json` (make the empty file with `--template`), written after LOOKING at the strip
   the tool makes (`out/qa/<video>_opening_strip.jpg`: 24 frames of the first two seconds).
   Only the verdict **VERY ENGAGING** passes. **GOOD fails on purpose.**
4. **A video is never delivered below the bar.** If the honest verdict is GOOD or NOT YET, the first second is redone
   before anything else. Never tell the owner "it meets the rules" about an opening you would not call very engaging.
   This follows an existing rule, so do it without asking.
5. **The delivery message leads with the opening**: the verdict, why, and the weakest thing still in it.
6. The verdict carries a fingerprint of the frames. Change the opening and the old verdict is stale: judge again.

`qa_all.py` runs the gate on every full and final check of a Christian video (row "opening gate"); the build checklist
has it as step D0, before every other build step.

## 2. What "very engaging" means here (learned on Goliath, three tries)

| | The weak version (passed the checks) | The strong version |
|---|---|---|
| **BIG** | the stone was 11 % of the frame width, grey, at the edge | 31 % of the width on frame 0, near the lens |
| **MOVING** | it was already where it ended; it moved 90 px in six frames | it crosses 40 % of the frame in 0.4 s, shrinking as it goes in |
| **A FACE CHANGES** | alarm from frame 0: nothing to see change | scorn on frame 0, alarm and a pull of the head at 0.4 s |
| **UNFINISHED** | it hung still: the event was over | it stops a hand from his brow and keeps creeping at him |
| **CLEAR AIR** | his spear shaft stood between the stone and his face; soldiers behind it | the side away from the spear; far soldiers behind it left out |
| **STILL ALIVE** | from 0.45 s to 2.3 s only a slow push | the stop (a ring of still air), light down the helmet at 0.7 s, a count from 25 to 125 LB from 1.0 s |

So the first second of every video has: **one thing, at least 12 % of the frame width, that visibly TRAVELS (15 % of the
width or more by one second) or a face that CHANGES because of something; it is not finished at one second; it is whole in
frame with nothing between it and what it acts on; and something other than the camera still moves between 1 s and 2 s.**

Not an event, ever: a zoom or push-in, a label or caption appearing, a glint, a thing hanging still, a person standing,
"he looks at the camera". The tool refuses a verdict whose "what happens" sentence uses one of these.

## 3. The seven questions (the verdict file)

Answer as a stranger with a thumb on the screen, looking at the strip, with the sound off.

1. `happens` — cover the words. In one sentence with a verb: what happens in the first second?
2. `mover`, `mover_from`, `mover_to` — what moves, its box on frame 0 and its box at 1.0 s in the finished 1080 x 1920
   picture. The tool checks the boxes against the pixels (size, travel, proof that the picture changed there, in frame,
   clear of YouTube's cover zones) and draws them on `out/qa/<video>_opening_boxes.jpg` so you can see they are right.
3. `face_change` — whose face changes because of it, and when. Empty if none (then the thing must travel).
4. `alive` — what still moves between 1 s and 2 s besides the camera.
5. `unfinished` — what is not finished at one second: what the viewer waits to see.
6. `clear` — is it whole in frame, in clear air, outside the cover zones? What is behind it?
7. `beats_best` — put the strip beside the best opening so far (Joseph, 70.3 % stayed). Would this stop a thumb at least
   as well? Why?
8. `weakest` — the weakest thing still in it. There always is one. An empty answer is refused.
9. `verdict` — VERY ENGAGING, GOOD or NOT YET.

## 4. Honest limits

- The gate makes sure the opening was LOOKED at and judged hard, and that the claim matches the pixels. It cannot know
  what viewers will do. Only "stayed to watch" from YouTube can, and one video is one result.
- **"A bigger event holds more viewers" is NOT a finding. It is a craft belief to be tested.** On our six measured videos
  (2026-12-21, world motion in the first second with the camera taken out) the SIZE of the movement did not go with
  "stayed to watch": Joseph (70.3 %) swept 1.6 % of the frame, Forgive (59.1 %) swept 13 %, Goliath v3 (60 %) 0.8 %. What
  our data and the research do support is the GAP (a question about something the viewer already half knows) and the
  MEANING rules of the scorecard. So the floors here (12 % of the width, 15 % travel) are about being SEEN on a phone and
  about never shipping a still picture; they are not a promise. A quiet opening with a strong gap and a face that changes
  can pass (the face route), and each upload is logged with a prediction so the belief gets tested.
- The measured part checks a claim (two boxes); it does not find the event by itself. A first version tried to (camera
  move taken out, then look for what still moves) and passed the frozen stone: 2D people over a 3D set drift apart under
  any push. Do not bring that back without testing it on `out/goliath/goliath_hook2_v2_final.mp4`, which must FAIL.
- Reverence still wins. A holy figure is never the thing that is hit, frozen mid-fall, snapped or shaken. With a holy
  figure on frame 0 the event is something in the WORLD (light, a hand that enters, a door, a crowd turning) or a face
  that changes gently; `FIRST_2_DEVICES.md` marks the devices that may be used.
- Honest hooks only: the event must be true to the story the video tells.

Self-test: `python tools/qa_opening.py --self-test` (19 checks).
