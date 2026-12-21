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
