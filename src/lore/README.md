# Visual & Historical Knowledge Base (`src/lore/`) — Christian channel

The permanent reference for building biblical and early-Church scenes (Shorts and future long-form). Read the file a task
needs BEFORE designing characters, sets, landscapes or a scene's staging. Stickman channel: not used there.

| File | What it gives you |
|---|---|
| `01_biblical_figures_and_attire.md` | Grooming and features by people group; 1st-c. clothing (tunic, mantle, tassels, belt, sandals); fabrics, dyes, colours by class; fishermen, Pharisees, priests and the High Priest (Exodus 28 in full), patriarchs, Egyptian court, prophets, kings, Roman officials and army (auxiliary vs legionary); icon identifiers for Christ, the Theotokos, Peter, Paul, John the Baptist… |
| `02_architecture_and_cities.md` | Galilean/Judean villages (basalt vs limestone, courtyard houses, flat roofs, proportions), Herodian masonry, the Temple Mount court by court, Upper/Lower City, tombs, Roman cities and crowds, house churches, Dura-Europos, catacombs, Constantinian basilicas, baptisteries, anachronism blacklist |
| `03_levantine_landscapes_and_flora.md` | Geology and look of every zone, seasons, the plant table (olive, palm, fig, sycamore, vine, almond, terebinth, acacia, reeds…), the NEVER-draw list (prickly pear, agave, maize, tomatoes, eucalyptus, pine forests), Sea of Galilee / Jordan / Dead Sea, sky and light by time of day |
| `04_iconic_bible_scenes_staging.md` | 25 staging blueprints (Creation → Road to Damascus): time, setting, props, blocking, beats, light, watch-outs |
| `05_old_testament_eras.md` (2026-12-18) | Era by era from Creation to the Maccabees: people, dress, armour, buildings, objects, landscape, drawing traps; myth/Sunday-school mistake table |
| `06_everyday_life_customs.md` (2026-12-18) | Meals (reclining vs sitting by era), prayer postures, greetings, mourning, weddings, burial, travel, work, markets, money, festivals |
| `07_new_testament_world_and_acts.md` (2026-12-18) | The Roman East, Paul's cities (and buildings that came LATER — never draw them), the Acts 27 grain ship, synagogues, Roman dress classes, Revelation with reverence, early Church |
| `08_flora_fauna_seasons.md` (2026-12-18) | Month-by-month farming/weather calendar, sky and moon, animals by era, plant mistakes per story |
| `09_casting_appearance.md` (2026-12-18) | How people of each period looked (ancient DNA in plain words), hair/beards by period, ages AT THE SCENE for ~40 scenes, icon identifiers for ~45 figures |
| `eraPresets.ts` (2026-12-18) | 15 typed era presets (dress, armour, architecture, flora, props, traps, palette refs) + lookup by story text — pick the era key FIRST |
| `eras/` (2026-12-24) | **ANY TIME PERIOD**: one ERA CARD per period, also after AD 500 (format: `eras/README.md`): sixteen fixed parts (dress, hair, shoes, buildings, furniture, light, writing, weapons, transport, food, money, plants and animals, worship, never draw, debated, the real things it rests on), every line marked A, B or C. `python tools/era_card.py list` · `find "<story, verse, year or planned video>"` · `show <id>` · `traps <id>` · `check --all`. Real museum objects for any thing: `python tools/ref_board.py "<thing>" --era <id>` |
| `historicalPalettes.ts` | 7 palettes (`judeanLimestone`, `galileanGoldenHour`, `romanMarbleTerracotta`, `templeGoldPurple`, `candlelitUpperRoom`, `catacombTorchlight`, `desertTwilight`) with sky/light/haze/stone/ground/textile/accent colours, a matching light preset and FX sky; `paletteCSSVars()`, `crowdTextile()` |
| `../components/environment/AtmosphericLighting.tsx` | `<LightRig preset>` (dawn, harshNoon, goldenHour, torchlight, moonlight) · `shadowFor()` · `<ContactShadow>` · `<CastShadow>` (the real silhouette laid on the ground) · `<Grounded>` · `<GodRays>` · `<DustMotes>` · `<LightGrade>` · `torchFlicker()` |
| `loreCast.tsx` | **the cast in the CURRENT style**: holy figures exactly as in the finished videos (`CHRIST`, `THEOTOKOS`, `PETER_ICON`, `PAUL_ICON`, `JOHN_APOSTLE`, `JOHN_ELDER`, `ANDREW`, `JOHN_BAPTIST`) + period people (`PHARISEE`, `PHARISEE_PRAYING`, `SCRIBE`, `SADDUCEE`, `CAIAPHAS`, `HIGH_PRIEST`, `TEMPLE_PRIEST`, `LEVITE`, `ESSENE`, `ZEALOT`, `HERODIAN`, `SAMARITAN`, `FISHERMAN`, `GALILEAN_WOMAN`, `ROMAN_AUXILIARY`, `CENTURION`, `PILATE`), props (`ScrollRolled`, `SpearHeld`, `VitisHeld`, `OvalShield`), `LoreStyle` wrapper; sheet composition `LoreCastSheet` (frames 0/1/2) |
| `LoreLightingLab.tsx` | test composition `LoreLightingLab` — one chunk per preset (stills at frames 15/45/75/105/135) |

## The rules that matter most (also linked from CLAUDE.md)
0. **Character STYLE:** every scene renders people inside `<LoreStyle>` (or a video's `CharacterStyleContext.Provider value={{faceStyle:
   'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}`). The rig's bare default is the retired big-eyed 'classic' face
   (2026-12-07: the first lighting lab forgot the wrapper and drew everyone in the old style).
1. **Two layers of accuracy:** holy figures keep their ICON features and existing cast looks (never redesigned from this base;
   no halos ever); everyone else is dressed and housed by period evidence.
2. **Right century, right place:** Bronze-Age patriarch ≠ 1st-c. Galilean ≠ New Kingdom Egyptian ≠ 4th-c. bishop. Capernaum is
   black basalt; Jerusalem is cream limestone with Herodian drafted margins; Galilean roofs are flat mud; Romans of the 1st c. are
   clean-shaven; Judea's soldiers in the Gospels are auxiliaries in mail with oval shields.
3. **Plants and land:** olives, figs, vines on terraces, palms only in warm lowlands; NEVER New World plants or pine forests; the
   Jordan is narrow and muddy; Galilee's water is blue-green under the Golan.
4. **Staging:** reclining at the Last Supper (no Leonardo table); Gethsemane under the Passover full moon; the empty tomb at blue
   hour/sunrise; Damascus road at noon, on foot; flames ABOVE heads at Pentecost (never rings); violence always symbolic.
5. **Light:** one `<LightRig>` per scene; every character and object gets a contact shadow + a cast shadow from that light;
   shadows and vignettes are hue-neutral (skin colour never changes); rays and dust behind/around figures, never a disc at a head.
6. **Confidence:** [A] evidence, [B] consensus, [C] convention — narrate only [A]/[B] as fact; flag [C] in descriptions.
7. **Era first (2026-12-18):** before any cast/set code pick the era key in `eraPresets.ts` and run
   `.claude/skills/object-truth/references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` (fill its Accuracy card).

## Using the engine (minimal example)
```tsx
<LoreStyle>{/* ALWAYS: the channel's storybook faces (src/lore/loreCast.tsx). Without it Person draws the OLD big-eyed face */}
<svg viewBox="0 0 1080 1920">
  <LightRig preset="goldenHour" t={t}>
    {/* background, sky (src/fx/Sky.tsx TimeSky tod={PALETTES.galileanGoldenHour.fxSky}) … */}
    <GodRays x={60} y={1000} angle={20} spread={50} />
    <Grounded x={430} y={1600} h={520} w={170}>
      <Person look={PETER_ICON} x={430} y={1600} t={t} />
    </Grounded>
    <DustMotes kind="pollen" />
    <LightGrade vignette={PALETTES.galileanGoldenHour.vignette} />
  </LightRig>
</svg>
</LoreStyle>
```
Torchlight: `<LightRig preset="torchlight" lightX={flameGroundX} lightY={flameGroundY} lightHeight={flameHeightPx}>` — shadows
then radiate away from the flame and lengthen with distance.

## Sources and honesty
Every file lists its primary sources. These notes are a well-sourced synthesis, not a peer-reviewed paper: before stating a
detail as fact in narration or a pinned comment, check it against the cited source (and say "tradition says" for [C] items).
Add new findings and owner corrections here with a date.
