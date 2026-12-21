# Cana: animatic review

`npx tsx tools/make_animatic.ts docs/cana/animatic.json --render` → `out/animatic/cana_v2.mp4` and its contact sheet.

## Version 1 (the script's shot table typed in as written): FAIL, 2 fail, 15 warn
- FAIL: "the hills flow" held 5.0 s with nothing changing; "the count" held 6.2 s.
- The first proof arrived at 8.9 s (the rule is by 7 s); the answer at 82 % (the rule is 60-75 %).
- The headline sat on Jesus' face; a servant named in the picture was outside the narrow frame (twice).
- "20 TO 30 GALLONS EACH" on screen only repeated the caption.
- Average shot 3.2 s; the cutting got slower as the story got stronger.
- A servant stood between the camera and Jesus' face in the over-the-shoulder; three people in a row in the high wide.

## Version 2 (kept as `animatic.json`): PASS, 0 fail, 3 warn
What changed and why:
- The guess got three events (each jug set down on its own word); the red cross moved to the END of the guess, so the cut
  on "but" lands straight on the six jars (first proof at 7.3 s).
- "Six stone jars" split in two: the row of six (JOHN 2:6 page), then ONE jar beside a man for size, its inside filling as
  the gallons are said. The on-screen words now add what the voice does not say: 75 TO 115 LITRES EACH, FOR WASHING.
- "The man running the feast" split in two: he tastes (a close shot), then he turns to the bridegroom (a two-shot).
- The promise and the flowing hills became ONE shot with the spectacle inside it (no cut that brings nothing new).
- "Far too much" (the jars slide in beside the three little jugs) and "the count" (the sum, the bottles stack) became two
  shots; the count is tagged hero (the one long held shot on the payoff).
- The answer now starts at "The prophets" (69 %).
- Mean shot 2.7 s.

Warnings left, and why:
- First proof at 7.3 s, 0.3 s past the rule: the cut is on "but", the first word of the proof sentence. Cutting before the
  word would cut inside the guess sentence.
- Cutting slower as the story gets stronger: the promise shot is long on purpose (the one spectacle needs its calm, its
  turn and a held result).
- A servant's shoulder close to Jesus' face in the over-the-shoulder: built with the OTS shoulder in the lower left corner,
  kept off the face (checked on the stills).

## Built
The build follows version 2: `src/cana/` (canaTimes.ts cuts on words, CanaShots.tsx 18 shots, CanaVideo.tsx).
