> **Format, voice, pronunciations, historical accuracy, the Episode 1 style and its corrections.** Verbatim from CLAUDE.md lines 1100 to 1179 as of 2026-12-24.
> Voice and historical accuracy are current. Style, captions and reusable pieces are beaten: `docs/RULES_CURRENT.md` wins.
<!-- verbatim text starts on the next line -->
## Format
- Vertical 1080×1920, 30 fps. Remotion 4 project in `src/`. Compositions: `Episode1`, `CharacterSheet`.
- Preview: `npm run studio` · Render: `npx remotion render Episode1 out/episode1.mp4`
- Stills for review: `node tools/stills.mjs Episode1 out/stills_X 100,200 0.5` (use a NEW folder each time)
- Frame numbers for phrases: `node tools/key_frames.mjs "crash down@0.5"`

## Voice (ElevenLabs)
- Voice ID: `C9fbwSpEaejywLWx722Z` = **Marcus – Classic Audiobook Narrator** (owner pick 2026-12-05, saved in the owner's ElevenLabs account as "Marcus - AFA Narrator"; default in `voiceover/make_voiceover.py`). Model: **eleven_v4** (owner uses v4; "..." pauses work). Old voices retired: `eVbXsk380msCd98VvvmQ` (Brady J), Mark – Natural Conversations (owner's UI voice before; too common).
- Pronunciations (sent as respellings; captions keep the real spelling):
  - "Nyssa" = NISS-uh (sent as "Nissa")
  - "Cyril" = SEER-ul (sent as "Seerul")
- The API key is injected by the cloud network proxy; `.env` holds only a placeholder. The key needs the
  **Text to Speech** permission.

## "Make the voiceover"
1. Save the script to `voiceover/scripts/<episode>.txt` (only the narration text).
2. `python3 voiceover/make_voiceover.py voiceover/scripts/<episode>.txt --name <episode>`
3. `python3 tools/sync_voiceover.py <episode>` → copies MP3 to `public/audio/` and timings to `src/data/`.
4. Before a real voiceover exists: `python3 tools/estimate_timings.py voiceover/scripts/<episode>.txt <episode>`
   writes estimated timings so the video can be built; scenes re-time automatically when the real one is synced.
- Scenes start from phrases in the timings (`tl.at("You know the story")`), never from hard-coded seconds.

## Style rules
- **Characters**: one shared base body (`src/characters/Person.tsx`) for everyone. Big round heads (head scaled 1.3×),
  thick ink outlines (#1B1611), very expressive eyes; the eyebrows + eyelids do most of the acting; simple mouths;
  flat colours with ONE soft shadow tone; period clothing. Characters blink, breathe and gesture.
  Mouths move ONLY while the voiceover is speaking (`talking={tl.speaking(t)}`).
- The other channel's thumbnails are inspiration for the general style only — never copy their characters.
- **Backgrounds**: soft painted look — gentle gradients, blurred cloud blobs, paper grain + light vignette
  (`PaperAndVignette` over every frame).
- **Palette**: gold #C9A227, deep blue #1F3A93, red #9E2B22, ink #1B1611, parchment #EFE3C8 (+ caption gold #E6C65C).
- **Fonts**: Cinzel for titles and name cards; EB Garamond (italic) for quotes; Montserrat ExtraBold for captions.
- **Motion**: calm and warm. Slow camera pans/zooms, 0.5 s crossfades between scenes, no bouncy tech animation.
  Something on screen changes every 2–4 s.
- **Safe zones**: faces, captions and important things above y=1536 (bottom 20%) and left of x≈940.

## Captions (src/components/Captions.tsx)
- 1–3 words at a time, never full sentences. ALL CAPS Montserrat ExtraBold, ~92 px.
- Spoken word in gold #E6C65C, others off-white. Thick dark outline + small shadow.
- Upper-middle, about a third of the way down (top ≈ 560 px).
- Quick "pop" entrance: scale in over 3–4 frames. Nothing slow, bouncy or spinning.
- Emphasis words (bigger + fully gold) only once or twice per video (Ep1: the PHARAOH'S ARMY / DROWNS AGAIN title, CRASH).
- "St." stays with the next word ("ST. PAUL"). Hide captions while a quote is shown on screen.

## Historical accuracy
- Old Testament: New Kingdom Egyptian chariots (light car, 6-spoke wheels, plumed horses), soldiers in linen kilts,
  broad collars, black bob or white headcloth. Israelites in simple robes with head coverings.
- 4th-century Fathers: bare-headed bishops (no mitre) in phelonion (polystavrion) + white omophorion with crosses;
  stone churches with ROUND arches, octagonal sunken fonts, scrolls and codices, clay oil lamps.
- No Gothic cathedrals, no medieval Western monks, nothing modern. NO halos on anyone — not on saints, not on Christ (owner request 2026-11-29).

## Reusable pieces
- Characters: `src/characters/cast.tsx` — MONK (narrator: long grey beard, black klobuk + veil, black riassa,
  wide sleeves, prayer rope), GREGORY, CYRIL, BISHOP, PAUL, ISRAELITE_*, EGYPTIAN, EGYPTIAN_2, EMPEROR, NEOPHYTE.
  Expressions: neutral, smile, surprised, serious, thinking, sad, angry, fear, awe.
  Poses: talking, pointing, scroll, writing, praying, book, carry, staff, reins, armsUp, baptize, blessing, tambourine…
- Props: `src/props/Nature.tsx` (Sky, Cloud, LightRays, SeaBands, WaterWall, GiantWave, SeaBed),
  `src/props/Chariot.tsx` (SideChariot, FrontChariot), `src/props/Objects.tsx` (Scroll, Codex, Lamp, Baptistery, Font).
- Sounds are generated by code: `python3 tools/make_assets.py` (waves, crash, rumble, sink, ripple + paper texture).

## Corrections so far
- Heads were too small → scaled 1.3×. "Serious" softened (it read as angry). Two soldiers in one chariot need
  different looks and spacing. Big titles must fit inside x 30–970.
- Expressions must change subtly and gradually, like a real person: use `expressions={[[time, 'smile'], …]}`
  (each change eases in over ~0.9 s) and `poses={[[time, 'pointing'], …]}` (arms ease over ~0.6 s). No instant switches.
- No tongues / open shouting mouths. Pursuing soldiers use the `determined` expression (firm, closed mouth).
- Clouds lighter: soft dawn tones (Exodus 14: crossing by night, sea returned at daybreak).
- Show supporting elements (e.g. the army in Gregory's scene) only while they're being talked about, then remove them.
- Underwater: the part of a person below the surface is drawn faint and blue-tinted under a water layer.
- Still to do: match the monk to the owner's avatar/banner once those images are uploaded.
- **The flood only hits the Egyptian army.** The Israelites are never flooded or covered: the surging water, sheets and
  waterline stay at the far end behind them (front y ≤ ~1055), and the Israelites are drawn in front of it.
- Daylight look: sunny afternoon (DAY_SKY, sun disc, white clouds, turquoise sea with glitter) — set by the owner.
- Water recipe (researched): depth gradient (hazy far → deep near), several wave rhythms summed, foam only at crests as
  thinning clumps, lit face + shadowed trough per wave, sun glitter. See `src/props/Sea.tsx` and `src/props/Flood.tsx`.
- Voice changed by the owner to `eVbXsk380msCd98VvvmQ` (the earlier voice `zfc8CJQpe8Kqyl0vvCzo` is retired).
- Gregory: no smiling on "they don't come back up" — keep him calm and solemn (owner request).
- Smiles are slight (lower eyelids barely lifted). When the Egyptians are wiped out, people show RELIEF (soft raised brows, relaxed eyes), not a smile. The video fades to deep blue over its last ~1 s (EndFade in Episode1.tsx).


