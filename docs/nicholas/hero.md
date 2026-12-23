# nicholas: the ONE hero moment, the ONE spectacle, the ONE hold-then-snap

All times come from `src/nicholas/nicholasTimes.ts` (`T`, `CUT`); seconds below are the real voice.

## The hero moment: the father falls at his feet, and is lifted up (shots S23 and S24, 34.80 to 40.75 s)
Lines: "The father falls at his feet in thanks." ("falls" 35.46 · "feet" 36.12 · "thanks" 36.58) "But Nicholas lifts him
up." ("lifts" 38.26 · "up" 38.70).
- **Framing (S23):** from behind Nicholas's right shoulder and a little above (his cloaked shoulder in the top-left
  corner, a back view), the father whole in frame in the lane. Nicholas is holy: the camera is on the FATHER, never
  steeply down on Nicholas, no shake, no punch-in.
- **Set-up (about 35 %), 34.80 to 35.4 s:** the father stands a step away, still breathing hard from the run, his hand
  just off the cloak; his face goes from shock to recognition (S22 gave him the face). His knees start to give.
- **Action, 35.4 to 36.2 s:** he drops to his knees on "falls" (shelf pose `fallToKnees`: a wind-up, then down, hands
  catching the ground), and bows forward until his forehead is at Nicholas's feet on "feet" (`prostrate`).
- **Settle and result, 36.2 to 37.4 s:** held about 1.1 s (33 frames; the check asks for 24): his shoulders shake once
  on "thanks"; the camera only drifts. Eyes led the head on the way down; the tunic's hem and his hair arrive late.
- **Second person:** Nicholas reacts 6 or more frames later and a different way: his hand comes down toward the man's
  shoulder (36.9 s); he does not step back.
- **The answer to it (S24), 37.40 to 40.75 s:** a level two-shot; Nicholas takes him by both upper arms and lifts him to
  his feet, arriving on "up" (38.70 s) (touch `liftUp`: hands on the arms for the whole lift, the father's legs finish
  it). On "promise" (39.88 s) the father's hand goes flat to his own chest and he nods once.
- **The whole body, head to feet:** in both shots every part of the father is drawn and rests on something: head,
  both arms, back, both lower legs, both bare feet behind him.
- **Faces:** the father: shock, then grief-with-thanks, then awe, lips closed; Nicholas: gentle, then solemn (holy).
- **Sound:** knees on stone (soft, cloth first), cloth; nothing deep. The score turns tender at 34.8 s.

## The spectacle: none planned
This video has no light effect, transformation or scale reveal. Its "one moment people remember" is a FACE: the hood
going back in S22 (32.34 s), a hard change with a drawn falling hood, no effect layer. A spectacle recipe would add a
layer the story does not ask for (`checkSpectacle` is not run; said here so the step is NAMED, not skipped silently).

## The hold-then-snap (shot S17, 24.85 to 29.60 s)
"So night after night, he stays awake. (pause) The third bag lands." ("night" 25.14 · "after" 25.58 · "stays" 26.64 ·
"awake" 26.96 · "third" 28.16 · "lands" 28.78)
- **Hold, 27.1 to 28.7 s:** ONE locked camera in the dark room; the father sits under the window, awake; for 1.6 s
  almost nothing moves (his head nods down once and comes back; dust in the moonbeam). The score thins to one note.
- **Snap, on "lands" (28.78 s):** the third bag flies in through the window and hits the floor beside him; within 4
  frames his head whips to it; by 29.2 s he is scrambling up toward the door; cut to the run at 29.60 s.
- **Sound:** near silence from 27.3 s, then the bag's clink and thud of leather on earth, his feet, the door.

## Checks to run when these are built
`npx tsx tools/qa_poses.ts --hero` (a HeroPlan for S23) · `python tools/qa_silhouette.py --render` on the fall ·
probe + `qa_rig.mjs`, `qa_fingers.mjs` and `qa_contact.ts` on S24 (hands that stay on the arms).
