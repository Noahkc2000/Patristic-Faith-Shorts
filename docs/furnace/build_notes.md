# Furnace ("The fire burned one thing", Daniel 3): build notes

Composition `FurnaceVideo` (1433 frames, 47.75 s). Test comp `FurnaceOpenAlt` (the two openings that lost).

## Files
- `src/furnace/furnaceTimes.ts`: word times `T`, cuts `CUT` (22 shots).
- `src/furnace/FurnaceCast.tsx`: the three (round eyes, a headband / a red cap / a cream turban), the king, soldiers, officials.
- `src/furnace/FurnaceWorld.tsx`: ONE world `<Dura>`: the furnace (one arched mouth), the brick apron, the king's dais, the
  gold statue, far Babylon, palms.
- `src/furnace/FurnaceArt.tsx`: the stage `FStage` (one sun plan, plus a fire plan when `fireLight` is on; every person is
  wrapped in the light plan), `mouthFire`, `fireRow`, `Ropes` (whole, glowing, parting, gone), `tiedGroup`, `LightFigure`
  (the fourth: light and an outline, no face), `Tally`.
- `src/furnace/FurnaceOpen.tsx`: the opening (inside the fire, the burst, the walk out) and the two rejected openings.
- `src/furnace/FurnaceShotsA.tsx` (10.3 to 27.5 s) and `FurnaceShotsB.tsx` (the rest of the middle): built by two helpers
  from `docs/furnace/build_brief.md`, then checked by eye.
- `src/furnace/FurnaceFire.tsx`: four in the fire, the fourth (the one spectacle), the ropes (the hero moment, the answer).
- `src/furnace/FurnaceVideo.tsx`: the shot list, the headline, the captions and when they are silent.
- Sound: `tools/sfx_furnace.py` (beds per place, spots only for what is seen), score `furnace_babylon_v1.mp3` (take 1:
  silent under the first sentence and still playing at the last frame; take 2 faded out before the end).
- One shared-engine edit, opt-in: `Flame` in `src/fx/pro/Elements.tsx` gained `noBase` and `soft`. Golden check: PASS.

## Our choices (said plainly)
- One arched mouth at ground level is used for throwing in, for the king looking in and for walking out. The text has men
  "taken up" and "falling down", so a top opening is also possible.
- "The ropes" is an inference: the text says bound (3:21, 23), then loose (3:25), and that nothing else was harmed (3:27).
- The hour (a bright late morning) is ours. The fourth is drawn as light, never a face. The guards' deaths are not shown:
  two helmets and a spear on scorched brick.
- The king wears a tall gold crown so that he reads as "the king" in one second; a Babylonian king's cap was a tall
  rounded one (noted in cards.md as a small risk).

## The opening: three versions were drawn
1. The rope, close (a soldier hauls the last coil tight): lost. Dark and brown, the soldier's back covered the face, no fire.
2. Wide from outside: lost. The men shrink away from the viewer and fade into the fire.
3. From inside the fire, looking out through the arch (won): bright blue against orange, three tied men in one second,
   and they are thrown TOWARD the lens one, two, three. Then it was made stronger twice: the first man is already in the
   air on frame 0, and the youngest watches him fall with a worried face.
Gate: `python tools/qa_opening.py out/furnace/open_v3.mp4 --name furnace` = PASS. Weakest thing left: the men fall like
stiff boards, the two soldiers hardly act, and the flame that leaps after each plunge is one clean shape.

## Caught and fixed on the way
- Seven word lookups found an earlier word of the same spelling (`after` was missing).
- A gold cap on Shadrach read as a soldier's helmet: now a headband.
- The furnace's soot bands read as a stepped pyramid: removed. A flame 3 m wide was a blur (the flame's blur grows with
  its width): rows of middle-sized flames instead.
- The burst covered the whole frame and the caption lay on a soldier's face: rebuilt as a match cut on the arch.
- Flames in front of the men walking out drew orange drops over their faces: lower single-tongue flames.
- The third number in a face cue is STRENGTH, not blend time: several faces were acting at a quarter strength.
- "Almond" and "deep" eyes made two calm men look stern in every shot: round eyes.
- A round open mouth on a holy figure ("awe"): now "wonder" (closed mouth).
- `life={{blink: 0}}` alone does not stop every blink: close faces also need `blinks={false}`.
- In the fire shots the flames inside the mouth hid the people: `frontK` and `glowK` lower them.

## Second pass (after the first full draft was checked, 2026-12-21)
The master check failed the first draft. Each named frame was looked at before anything was changed.
- "NOTHING?" ran under YouTube's buttons on the right: smaller and moved left (ends left of x 918).
- The three names were too close to the edges and three fresh things at once: smaller, pulled in, and a series (the
  first goes quiet when the third lands). The tally and the 1-2-3 count are marked the same way.
- 4.7 s: the three men popped clear of the flames in one frame as they walked out: the front flames are off in that shot.
- 28.7 s: a counsellor's face was half behind the king's shoulder: he stands clear now.
- 34.6 to 37.6 s: the king's eyes were shut for three seconds and the hand at his chest was hidden under the verse
  card: his eyes lower but stay open, the hand stays down.
- 12 s: Meshach's far palm was hidden behind Shadrach: one open palm, on the free side.
- 42.5 s: the counsellor's head flipped to the other three-quarter view in one frame on his head shake: it now stays on
  one side of the turn.
- The fire with the fourth figure in it is now the white-gold "seven times hotter" fire (it was the ordinary orange).
- The soldiers' arms were back at their sides one frame after the shove (first cut): they stay out, then fly up.
- Frame 0 had no sound: one short crackle of the fire we are standing in.
Left as they are, on purpose: ropes and flames crossing the tied men in the opening (the story), the soldiers seen
from behind (their hands are in front of them), the "×7" key word standing in for the caption.

## Third pass (the final file)
- 4.0 s: two of the men walking out appeared whole in one frame (they crossed the deep fire layer): all three now start
  in front of it and are seen from the cut.
- The scorched paving under the helmets was tan: now ash-grey (the gold helmets stand out, and less of the film is orange).
- "No smell of smoke": a level camera with clear sky behind the heads (it looked down on tan ground); no palm behind a head.
- The colour plan was corrected to the film (docs/furnace/colour_script.json says how and why).

## The final file and its checks (out/furnace/furnace_v1_final.mp4, 47.8 s, 1433 frames)
- Opening gate: PASS (verdict VERY ENGAGING; weakest: the men fall like stiff boards, the two soldiers hardly act).
- Loudness −13.9 LUFS, peak −1.7. Hook scorecard 95. Retention check 94. Static shots / crossfades PASS. Walk, pose,
  lip-sync, code PASS. Text size: 0 fail.
- Six proofs: opening PASS · not a school photo PASS (3 of 20 shots) · people belong in the place PASS · hands have a
  job WARN (60 % idle: the three are TIED for the opening and the last shot) · few words WARN (the ×1 … ×6 counter runs
  fast on purpose) · colour FAIL (orange-brown 60-61 % against a limit of 60; acts 3 to 5 all have the furnace in them).
- Master check rows still marked FAIL, each looked at:
  - motion: the recorded camera path has no jump (probe `cams`); the marks are the fire flickering, key words landing
    and leaving, and the ×N counter.
  - rig audit FACE-CROSS in the first 2.3 s: ropes, flames and a falling man cross the tied men's faces: the story.
  - finger counter HIDDEN: tied fists behind ropes (last shot), a hand at the edge of the furnace mouth, a hand behind
    the foreground helmet.
- Not done, named: no animatic, picture board or hand-made camera plan (B1 to B3); no lip-sync file (the mouth follows
  word timings); sound from a hand-written script, not the foley planner; the frame-0 sound is quiet (−37 dBFS, a WARN)
  because nothing but the voice may sit under the hook sentence; nobody has LISTENED to the voice takes or the mix;
  the cold reader (hearing only) was lost on three lines the picture answers; the variation check fails (a cold open
  again, by choice); no thumbnail yet.
