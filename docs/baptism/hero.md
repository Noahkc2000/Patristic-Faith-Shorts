# baptism: the ONE hero moment, the ONE spectacle, the ONE hold-then-snap

Planned at script time (2026-12-24). The times are the beat sheet's estimates (`docs/baptism/beats.md`); they are set to
the real word times once the voice is recorded. Nothing here is built yet.

## The hero moment: He goes down under the sinners' water (beats 5 and 6, about 17.1 to 23.4 s)
Lines: "Jesus steps into the water where they confessed their sins." Then about 2.4 s with no words.
- **Why this one:** it is the action the story turns on. Everything before it is John trying to prevent it; everything
  after it is heaven's answer to it.
- **Set-up (17.1 to 21.0 s, about 35 % of the moment):** the wide side view. He lays the blue cloak on the tamarisk,
  steps out of His sandals, walks down the mud ramp and wades in to the waist beside John. Unhurried: a calm walk,
  16 to 19 frames a step, planned with the walk planner so the feet never slide.
- **Action (21.0 to 22.0 s):** at the water line. John's hand rests on His shoulder; He bends His knees and goes straight
  down; the water closes over His head. His eyes close as the water reaches His face. Eyes lead, then the head.
- **Held result (22.0 to 23.4 s, 40 frames; the check asks for 24):** under the water. Dim green-brown, silt drifting,
  His shape still, the grey light wavering above. The camera keeps a slow sink so the frame is never frozen.
- **Second person:** John reacts 6 or more frames later and a different way: he does not look down at the water; his own
  eyes close and his lips press shut.
- **Camera:** Christ is holy: a level or low camera, a slow sink of under 0.5 m a second, no shake, no fast push. The
  camera ARRIVES at the water line 2 to 4 frames before He starts down.
- **The whole body, head to feet:** above the water, head, both shoulders, both arms and hands (loose at His sides);
  below it only a faint fading shape, never clear legs (the river is opaque). John: head, both arms, the hand on His
  shoulder solved onto the shoulder on every frame, the wet garment to the water line.
- **Sound:** bare feet in mud, wading; then the river closes over the sound and everything becomes one low muffled
  hush. Nothing deep, no hit.
- **Order follows the text:** He is baptized, THEN He comes up, THEN the heavens open (Matthew 3:16). Going right under
  the water is our staging; the text says only that He "went up from the water".

## The spectacle: the heavens open (beat 7, ON the word "opens", about 24.0 s)
Recipe `lightReveal` from `src/fx/spectacle` (the only spectacle in the video).
- **Plan:** `{kind: 'lightReveal', at: tl.at('opens'), why: 'the heavens were opened to him (Matthew 3:16)', holy: true}`.
- **Why it earns the one slot:** the text itself names it; it is the turn of the story (He went down among sinners, and
  heaven calls Him the Son); and it is the picture people will remember.
- **The light comes through a REAL opening:** the grey winter cloud deck tears along one ragged line, wider than tall,
  with lit edges, and one broad soft shaft falls from it onto the river. Never a ring, a disc or a glow at His head.
- **Shape (from `spectacleTimes`):** 2 calm seconds (the wade in), the QUIET beat (under the water: darker picture,
  thinner sound), the TURN slow in and slow out (He rises through the surface, about 0.8 s), the PEAK on "opens", the
  result HELD under the whole quotation with a slow rising camera (never a frozen frame).
- **Budget:** three effect layers at the peak and no more: the cloud opening, the shaft of light, the dove. With a holy
  figure: no shake, a flash of 0.35 at most, a slower turn. He is never the thing transformed.
- **The witness:** John, a pace behind. His face changes 0.2 s BEFORE the peak (brows up, eyes to the sky, mouth shut,
  a wet hand coming to his chest). The crowd is small and from behind: no Gospel says they saw or heard it.
- **The dove:** a real white rock dove coming down the shaft, wings beating, toward His shoulder ("descending as a dove,
  and coming on him", Matthew 3:16).
- **The voice:** the narrator reads it; on screen the light swells softly with each phrase. No figure, no mouth.
- **Sound:** from `spectacleSound`: the river coming back clear as He breaks the surface, water running off Him, soft
  wings, warm low strings. Never a deep hit, never a riser.
- **Colour:** this is where the colour script turns from cold grey-green to gold (`docs/baptism/colour_script.json`).
- **Check when built:** `checkSpectacle([plan], {dur, hero, busy})`; `npx tsx tools/qa_spectacle.ts`.

## The hold-then-snap (beat 6 into beat 7, about 22.0 to 24.0 s)
- **Hold, 22.0 to 23.4 s:** under the water; only silt and wavering light move; the sound is a muffled hush that thins
  almost to nothing for the last 0.6 s (the room tone of the water stays).
- **Snap, on "opens":** the fast thing is the LIGHT, never Him: the cloud tears and the shaft drops down the frame in
  about 5 frames, landing on the word. He rises calmly in the 0.8 s before it.
- A second, smaller hold comes before the last line: 0.55 s of thinned sound before "He went in".

## Checks to run when these are built
`npx tsx tools/qa_poses.ts --hero` (a HeroPlan for beats 5 and 6) · `npx tsx tools/qa_spectacle.ts` · probe +
`qa_rig.mjs`, `qa_fingers.mjs` and `qa_contact.ts` on the hand on His shoulder and the hand on John's wrist ·
`tools/qa_walk.ts` on the walk into the water.
