# furnace: the ONE hero moment, the ONE spectacle, the ONE hold-then-snap

All times come from `src/furnace/furnaceTimes.ts` (`T`, `CUT`); seconds below are the real voice.

## The hero moment: the ropes burn away (shot S12, 43.50 to 47.75 s)
Line: "On those three, the fire burned one thing: the ropes." ("On" 43.62 · "three" 44.10 · "fire" 44.84 · "one" 45.66 ·
"thing" 45.92 · "the" 46.68 · "ropes" 46.88). Video ends 47.75 s and loops into frame 0.
- **Framing:** inside the fire, the SAME framing as frame 0 (the arch, the three, flames across the bottom and sides),
  so the last frame cuts back to frame 0 as a picture match. Camera: a slow drift only (no shake, no punch-in, no tilt on
  holy figures).
- **Set-up (about 35 %), 43.50 to 45.0 s:** the tally DID IT BURN? HAIR: NO · CLOTHES: NO · SMELL: NO has just been
  filled (38.9 to 43 s). The three stand calm in the white-gold fire, still bound, chests and arms now in frame for the
  first time since they came out. The ropes begin to glow at their edges.
- **Action, 45.0 to 46.7 s:** the ropes char black from the outside in, thin at the knots, and part; the loose ends fall
  as grey ash and drift down out of frame (fibre burns; it does not snap like a chain).
- **Settle and result, 46.68 to 47.75 s:** on "the ropes" (46.88 s) the three lift their freed hands, wrists apart, palms
  open, rising to chest height (eyes lead, the head follows; the second and third men 6 or more frames later and each a
  little differently). The result is held about 0.9 s (27 frames: more than the 24 the check asks for) with the camera
  still drifting, then the loop.
- **Faces:** peaceful, awe (holy): never grinning, never surprised-open mouths.
- **Hands:** each hand on its own side, elbows down at the sides, no hand in front of a face.
- **Sound:** a held breath (the score thins at 43.5 s), the soft crackle of burning fibre, nothing deep; the score's last
  chord stays UNRESOLVED and stops at 47.7 s.
- **Rule kept:** nobody sees the three without their ropes before this shot.

## The spectacle: the fourth in the fire (shot S9c, 32.13 to 34.6 s)
Kind: `lightReveal` (src/fx/spectacle). Why, in the script's own words: "And the fourth looks like a god." Peak on "god"
(33.80 s).
- **Shape (`spectacleTimes`, counted back from the word):** two calm seconds (the king's "I see four, walking in the fire"
  over the four shapes, 29.7 to 32.1 s), a QUIET beat as the shot opens at 32.13 s (the picture a little darker, the fire
  sound thinner), the TURN (the fourth brightens, slow in and slow out), the PEAK on "god" (33.80 s), the result HELD to
  34.6 s (about 0.8 s) with a slow camera move, never a frozen frame.
- **The fourth:** a taller figure of light beside the three, no face, no wings, no halo, no ring or disc behind any head;
  the light comes out of the fire around him and falls away from him.
- **Holy limits:** no shake, flash at most 0.35, no fast turn; nobody holy is morphed or zoomed through.
- **Witness:** the king (the next shot, S10 from 34.60 s): his face changes from shock to awe. Planned honestly: the
  witness face is in the NEXT shot, not 0.2 s before the peak inside the same shot.
- **Layers at the peak:** the fire, the light figure, one soft bloom (three at most).
- **Sound:** from `spectacleSound(plan)`: the fire thins to a hush, a high soft shimmer, no deep hit.

## The hold-then-snap (shot S8, 24.92 to 27.54 s)
"But when he looked into the fire, he jumped up." ("looked" 25.50 · "jumped" 27.00 · "up" 27.36)
- **Hold, 24.92 to 26.9 s:** the king on his dais leans slowly forward, eyes on the fire, hands on the throne arms.
- **Snap, on "jumped" (27.00 s):** on his feet in 4 to 5 frames (the hands push down, the body rises; the robe and beard
  follow a few frames late). Face: stern turning to shock about 0.2 s after the word.
- **Sound:** a sudden hush at 27 s (the score drops out), the throne scrapes, cloth.

## Checks to run when these are built
`npx tsx tools/qa_poses.ts --hero` (with a HeroPlan for S12) · `npx tsx tools/qa_spectacle.ts` with the plan
`{kind: 'lightReveal', at: T.god2, why: 'And the fourth looks like a god', holy: true}` and `checkSpectacle` · probe +
`qa_rig.mjs` and `qa_fingers.mjs` on S12 (hands that open).
