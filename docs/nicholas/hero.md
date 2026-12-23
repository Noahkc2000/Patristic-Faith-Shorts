# nicholas: the ONE hero moment, the ONE spectacle, the ONE hold-then-snap

All times come from `src/nicholas/nicholasTimes.ts` (`T`, `CUT`); seconds below are the real voice.

## The hero moment: the father falls at his feet, and is lifted up (shots S23 and S24, 34.80 to 40.75 s)
Lines: "The father falls at his feet in thanks." ("falls" 35.46 · "feet" 36.12 · "thanks" 36.58) "But Nicholas lifts him
up." ("lifts" 38.26 · "up" 38.70).
- **Framing (S23), rebuilt 2026-12-22 (owner: the bow looked "boxed"; the background was weaker than in the run):**
  TWO shots with a cut on the fall. **23a** (34.80 to 35.43 s): the father's own FACE, from the front, close, the lane
  running away behind him as it did while he ran; his knees give and he goes down out of the bottom of his own close-up
  (the camera goes down with him). **23b** (35.43 to 37.40 s, the cut is in the gap before "falls"): the two men from the
  SIDE, a long lens square to the father's wall, both whole in frame, plain plaster behind both heads, his door behind
  his feet. Nicholas is holy: the camera is level, never down on him, no shake, no punch-in.
- **Action, 35.43 to 36.12 s:** the bow is its OWN side-view drawing (`src/nicholas/NicholasBow.tsx`), never the front
  rig turned on its side: the hips go back and down onto the heels, the back ROUNDS, the hands reach the ground first
  (an arm never stretches: the wrist stays inside its reach), the elbows bend back toward the knees, and the BROW comes
  to rest on the ground ON "feet". The head never goes into the ground.
- **Settle and result, 36.12 to 37.40 s:** held about 1.3 s (the check asks for 24 frames): his shoulders shake once on
  "thanks", the beard swings and settles, the camera only drifts. He starts to lift from 37.08 s.
- **Second person:** Nicholas reacts 6 or more frames later and a different way: his head turns and tips down to the
  man, his hand comes toward him (36.9 s); he does not step back.
- **The answer to it (S24), 37.40 to 40.75 s:** a NEW angle (the same side view twice would be a jump cut): over
  Nicholas's shoulder (his back big on the left: the reverse of S22) onto the father's face. The father comes up onto
  his knees, upright, and lifts his face; Nicholas bends, takes him by the upper arm (the hand is solved onto the arm
  on every frame) and lifts; the father is on his feet on "up" (38.70 s) and the camera rises with him. On "promise"
  (39.88 s) the father's free hand goes flat to his own chest and he nods once; Nicholas's hand goes to his shoulder.
- **The whole body, head to feet:** in 23b every part of the father is drawn and rests on something: head, both arms,
  the rounded back, the belt, both lower legs, both feet in their shoes behind him, a shadow under all of it.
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
