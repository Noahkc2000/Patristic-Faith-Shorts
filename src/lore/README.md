# Visual & Historical Knowledge Base (`src/lore/`) — Christian channel

The permanent reference for building biblical and early-Church scenes (Shorts and future long-form). Read the file a task
needs BEFORE designing characters, sets, landscapes or a scene's staging. Stickman channel: not used there.

| File | What it gives you |
|---|---|
| `01_biblical_figures_and_attire.md` | Grooming and features by people group; 1st-c. clothing (tunic, mantle, tassels, belt, sandals); fabrics, dyes, colours by class; fishermen, Pharisees, priests and the High Priest (Exodus 28 in full), patriarchs, Egyptian court, prophets, kings, Roman officials and army (auxiliary vs legionary); icon identifiers for Christ, the Theotokos, Peter, Paul, John the Baptist… |
| `02_architecture_and_cities.md` | Galilean/Judean villages (basalt vs limestone, courtyard houses, flat roofs, proportions), Herodian masonry, the Temple Mount court by court, Upper/Lower City, tombs, Roman cities and crowds, house churches, Dura-Europos, catacombs, Constantinian basilicas, baptisteries, anachronism blacklist |
| `03_levantine_landscapes_and_flora.md` | Geology and look of every zone, seasons, the plant table (olive, palm, fig, sycamore, vine, almond, terebinth, acacia, reeds…), the NEVER-draw list (prickly pear, agave, maize, tomatoes, eucalyptus, pine forests), Sea of Galilee / Jordan / Dead Sea, sky and light by time of day |
| `04_iconic_bible_scenes_staging.md` | 25 staging blueprints (Creation → Road to Damascus): time, setting, props, blocking, beats, light, watch-outs |
| `historicalPalettes.ts` | 7 palettes (`judeanLimestone`, `galileanGoldenHour`, `romanMarbleTerracotta`, `templeGoldPurple`, `candlelitUpperRoom`, `catacombTorchlight`, `desertTwilight`) with sky/light/haze/stone/ground/textile/accent colours, a matching light preset and FX sky; `paletteCSSVars()`, `crowdTextile()` |
| `../components/environment/AtmosphericLighting.tsx` | `<LightRig preset>` (dawn, harshNoon, goldenHour, torchlight, moonlight) · `shadowFor()` · `<ContactShadow>` · `<CastShadow>` (the real silhouette laid on the ground) · `<Grounded>` · `<GodRays>` · `<DustMotes>` · `<LightGrade>` · `torchFlicker()` |
| `LoreLightingLab.tsx` | test composition `LoreLightingLab` — one chunk per preset (stills at frames 15/45/75/105/135) |

## The rules that matter most (also linked from CLAUDE.md)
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

## Using the engine (minimal example)
```tsx
<svg viewBox="0 0 1080 1920">
  <LightRig preset="goldenHour" t={t}>
    {/* background, sky (src/fx/Sky.tsx TimeSky tod={PALETTES.galileanGoldenHour.fxSky}) … */}
    <GodRays x={60} y={1000} angle={20} spread={50} />
    <Grounded x={430} y={1600} h={520} w={170}>
      <Person look={PETER} x={430} y={1600} t={t} />
    </Grounded>
    <DustMotes kind="pollen" />
    <LightGrade vignette={PALETTES.galileanGoldenHour.vignette} />
  </LightRig>
</svg>
```
Torchlight: `<LightRig preset="torchlight" lightX={flameGroundX} lightY={flameGroundY} lightHeight={flameHeightPx}>` — shadows
then radiate away from the flame and lengthen with distance.

## Sources and honesty
Every file lists its primary sources. These notes are a well-sourced synthesis, not a peer-reviewed paper: before stating a
detail as fact in narration or a pinned comment, check it against the cited source (and say "tradition says" for [C] items).
Add new findings and owner corrections here with a date.
