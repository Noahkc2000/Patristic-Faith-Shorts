# Cana: build notes

Video: "How much wine did Jesus make?" (John 2:1-11). 48.7 s, 18 shots, comp `CanaVideo` (src/cana/).
Voice: the owner's ElevenLabs take (Marcus, v4), pauses capped by `takes.md`; timings `src/data/cana_words.json`.

## Files
- `src/cana/canaTimes.ts`: every cut on a word (`CUT`), word times (`T`).
- `src/cana/CanaCast.tsx`: Jesus and His mother from their design sheets; Peter, Andrew, John (the disciples were invited, John 2:2);
  two servants, the man running the feast, the bridegroom and six guests from the casting helper (cards in `docs/cana/cards.md`).
- `src/cana/CanaSets.tsx`: the courtyard (NazarethYard with `clutter={false}`: a new opt-in prop, default unchanged), six stone
  jars by the door, an awning, the feast table, lamps on stands.
- `src/cana/CanaArt.tsx`: the stream that turns from water to wine, the dipper juglet, the jar seen from above, the guess table,
  the jar cut-away, the count page with the bottle wall.
- `src/cana/CanaShots.tsx`: the 18 shots. One light plan per shot (`Lit` / `Lit2`); the colour script in
  `docs/cana/colour_script.json` (warm hook, a cloudy cool middle while the wine is gone, warm red wine, the red-gold hills, a
  cool pale count page).
- `tools/sfx_cana.py`: world sound (village, voices of the feast, water, clay, cloth), the Silence Rule before "With Jesus".
- Score: the "curious pulse" palette sample from the music test, reused (no new paid generation), starting after the hook
  sentence. To be replaced when the owner picks a palette.

## Place, time, people (checked against the account)
- Cana of Galilee, a village house courtyard; late winter (shortly before Passover, John 2:13); late afternoon to sunset (the
  hour is not given: our choice). The hills shot (Amos 9:13) is the hill country in March, green, terraced, a village on a ridge.
- Everyone the text names or implies is on screen: Jesus, His mother, His disciples, servants, the man running the feast, the
  bridegroom, guests.

## Caught and fixed on the way
- Hook: the servant was huge and crowded Jesus → seen from behind at the frame edge, pouring into the jar.
- The courtyard was in the wall's shadow (dark navy) → the sun moved to the front right.
- The wineskin did not draw (two-hand props need `KitHeld`).
- The hills shot showed a flat field (wrong region and the Scripture card over the hills) → judeanHills, horizon lowered.
- Whole video measured 78 % orange-brown → a cloud bank over the sun while the wine is gone (weather, not a filter) and a cool
  count page.
- Two Scripture cards under YouTube's top bar → moved to 25 % height.
- Captions on faces in four shots → faces raised; the tilt-up in "a sign" ends above the faces.
- The guess jugs and the poured wine popped in on one frame → they fall under gravity and fade in over 3 frames.
- The empty wineskin shook at 4 Hz (read as camera jitter) → a slow shake.
- The first proof came at 7.3 s → the cut to the six jars moved into the breath after "wedding" (6.92 s).
- Owner (mid-build): the disciples were missing (John 2:2) → Peter, Andrew and John added; the hills were in autumn → March.

## Version 5: the owner's check (2026-12-20, "edit this video ... check and improve in all aspects ... will it fit a phone?")
The size was already right for Shorts (1080 x 1920, 9:16, 30 fps): a phone shows the whole picture, nothing is cropped. What can
hide things is YouTube's own layer (top 8 %, bottom 22 %, the button column on the right below mid-height). Version 4 was watched
frame by frame with those zones drawn on. The voice, the cuts and the sound are unchanged; only pictures changed.

Caught and fixed (what, where, how):
- Hook (0-2.9 s): the dipper floated beside the servant's hand and his arm was folded up against his shoulder → the dipper hangs
  from his fist by its handle and the arm reaches out over the jar; the stream leaves the low edge of the dipper's mouth.
- The guess (4.5-6.9 s): the three jugs hung in front of the table → they stand ON the table top; the pale rectangle on the wall
  is now a small deep window; the garland hangs from two pegs.
- Six jars (6.9-9.5 s): the 3D jars were one white lump, nobody could count six → six separate true-size kit jars in a row, a
  number on each; the two servants (their faces were under the Scripture card) are gone from this shot.
- No wine (11.6-13.5 s): the wineskin lay like a loaf across his chest and a cup floated beside it → he tips the skin neck-down
  with both hands and ONE last drop hangs and falls.
- His mother (13.5-15.5 s): Mary did nothing with her hands on "They have no wine" → one palm-up hand toward the feast; both
  heads now clear of the caption band.
- "Fill the jars" (15.5-17.9 s): His lifted hand crossed His own chest and a dark shoulder filled a third of the frame → the hand
  goes out to the side toward the jars, palm up; the shoulder is gone. Christ's and Mary's mouths no longer show teeth.
- To the brim (17.9-20.3 s): a stream fell from nowhere onto a jar on a flat grey card → a clay jug is seen tipping at the top,
  and the jar stands on the courtyard floor seen from above.
- Drawn out (20.3-22.8 s): the dipper went into the jar's SIDE → it comes up out of the mouth, wine running off it; the servant
  watches it.
- The feast master (22.8-28.4 s): his grey hair stood up in blades → short hair that fits the rig; the cup comes to his lips.
- "Why so much?" (28.4-31.0 s): thirteen people in a high wide shot were a pile of heads with the caption across them → a look
  down along six jars full of wine (the thing the line asks about).
- A sign (31.0-34.6 s): the same white lump of jars → six kit jars full of wine; the verse label moved off His hair.
- The promise (34.6-39.4 s, the one spectacle): the hills were a thin strip with a dark empty lower half, and "flow with wine" was
  only a pink tint → bigger hills (longer lens), six streams of wine running down the slopes into a river that winds to the
  viewer. The card had a word that is not in the verse ("when") → the World English Bible wording.
- That day (39.4-41.9 s): flat people pasted over the set at three sizes, an awning pole behind His head, a black floor → all
  three stand on the 3D floor, plain wall behind every head, the sun 30 degrees up.
- Far too much / the count (41.9-48.7 s): the jars overlapped in one lump and the two piles had no names → two clear rows with
  the labels THE GUESS and WHAT JOHN COUNTED; on the count page the six jars stand on a shelf above the bottle wall, and the
  bottle wall and "600-900 BOTTLES" are clear of YouTube's buttons.
- Every shot: the roof beam ends were eight-sided and read as iron bolts → round logs (`beamSeg`, a new opt-in on the shared
  yard; the default is unchanged).
- Found by the automatic checks on version 5 and fixed: in the six-jars shot one jar JUMPED in size for a frame as the camera
  moved (the prop kit rounds a drawing's scale to one decimal place) → the jars are drawn at their exact size (`KitProp exact`,
  a new opt-in); Christ's speaking mouth drew a round dark "O" → parted lips only; the label "THE GUESS" was under the smallest
  readable size → "GUESS", larger; "600-900 BOTTLES" was 26 px from the left edge → 44 px, still clear of the buttons.
- The guess room (3.8-6.9 s) was cream, one more warm picture → the same cool pale "thought room" as the count page at the end,
  where the same three jugs come back. Orange-brown fell from 65 % of the colour (version 3) toward the 60 % limit.

Checked and left as they are (and why):
- Captions cross HANDS at the waist in medium shots (the finger counter calls these hands "hidden"). No caption is on a face.
- The last frame does not match the first (loop score low): the ending cuts on the last word, as planned; a whip back into
  frame 1 would need a new sound in the mix.
- Shots 4 and 15 are longer than 3.5 s: each has its own changes inside (the count 1-6 with the verse lighting up; the wine
  running down the hills).
- The video is warm by its story (a sunlit courtyard and wine); the colour check still lists that.

