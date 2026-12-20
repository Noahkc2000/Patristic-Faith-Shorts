# 20 — Nature, water, sky and weather, round two: inventory and research (task T20)

Christian channel. Research only (no code was changed, nothing was rendered). Written 2026-12-19 for the builder of T20.
Frame 1080 x 1920, 30 fps. Stylised toon 3D sets with ink edges and 2D layers. Never photoreal. Every new piece must be opt-in.

## 0. How to read this file

- **Part 1** lists what the repo already has for nature, and ends with a gap table for the eight stills.
- **Part 2** is the research: numbers and shapes to build from, a checklist, and a build plan.
- **Confidence tags:** **[A]** measured, official or exact physics. **[B]** good evidence, or my own sum from a standard formula.
  **[C]** reasoned estimate, or a claim that could not be checked. Draw it, but never narrate it as fact.
- **Source marks** look like (L27), (W8), (S43). The numbered list is at the end, in three blocks:
  **L** = land and plants, **W** = water and weather, **S** = sky, trees and crops.
- "(s)" in the source list means the claim was seen only in a search summary. The page itself was not opened.
- **All hex colours in Part 2 are estimates [C].** Tune them by eye inside the channel's own palettes.
- **One number is used again and again:** a 1080 px wide frame that sees 32 degrees has a focal length of **f = 1883 px**
  (540 / tan 16°). One degree is about 33 px at the centre. The frame is then about 54 degrees tall [B].
- Section 19 lists everything that stayed unverified.

Words used often. **Fetch** = the length of open water the wind blows over. **Hs** = significant wave height (the average of
the highest third of the waves). **Ghor** = the flat floor of the Jordan valley. **Zor** = the green trench the river runs in.
**Batha** = knee-high thorny cushion scrub. **Maquis** = dense evergreen scrub 2–6 m tall. **Honami** = the wave that runs
over a grain field in wind. **fBm** = several layers of noise added together, each finer and weaker.

---

# PART 1 — INVENTORY (what exists today)

## 1. The one wind: `makeWind` (src/engine/secondary/WindField.ts, 116 lines)

This is the API as it stands in the file (function bodies left out; checked against the file on 2026-12-19).

```ts
export type WindSpec = {
  dir?: number;          // degrees, 0 = blowing toward +x (screen right), 180 = toward the left (default 0)
  mean?: number;         // mean "push" in m/s² applied to cloth particles (0 still … 1.5 breeze … 4 strong … 8 storm)
  gustFactor?: number;   // peak / mean (default 1.55)
  gustLen?: number;      // average gust duration in seconds (default 3.5)
  travel?: number;       // how fast gusts travel across the screen, px/s (default 600; a far landscape: slower)
  turbulence?: number;   // fast flutter 0..1 (default 0.25)
  lift?: number;         // upward share of the gust (0..0.4; default 0.08)
  seed?: number;
};
export const WIND_PRESETS = {
  still:   {mean: 0, gustFactor: 1, turbulence: 0},
  draught: {mean: 0.25, gustFactor: 1.8, gustLen: 5, turbulence: 0.1},
  breeze:  {mean: 1.2, gustFactor: 1.55, gustLen: 3.5, turbulence: 0.25},
  desert:  {mean: 2.4, gustFactor: 1.8, gustLen: 3, turbulence: 0.35, lift: 0.12},
  squall:  {mean: 5.5, gustFactor: 1.9, gustLen: 2.2, turbulence: 0.6, travel: 900, lift: 0.15},
  rushing: {mean: 3.5, gustFactor: 2.0, gustLen: 2.5, turbulence: 0.4, travel: 1200},
};
export function windSpeed(t: number, x = 0, y = 0, o: WindSpec = {}): number   // gusts travel: tg = t − x / travel
export function windAccel(t: number, p: V2, o: WindSpec = {}): V2              // m/s² vector
export const makeWind = (o: WindSpec = {}) => ({
  spec: o,
  accel: (t: number, p: V2) => V2,            // push on a particle at screen point p
  speed: (t: number, x = 0, y = 0) => number, // push strength now, here
  gust:  (t: number, x = 0) => number,        // 0..1 "how gusty right now, here"
  drift: (t: number, p: V2, pxPerM = 400) => V2,   // px/s for smoke and dust (= accel × pxPerM × 0.12)
  bend:  (t: number, x: number, u: number, stiffness = 1) => number,  // degrees at height u (0 root … 1 tip); the tip lags the root by 0.18 s × u
});
export type Wind = ReturnType<typeof makeWind>;
export const gustOnly = (w: Wind, from: number, to: number, o: {rise?: number; fall?: number; floor?: number} = {}): Wind   // one planned gust on a word
```

| Point | What it means for T20 |
|---|---|
| Units | `mean` is a push in m/s², not a wind speed in m/s. Positions are screen pixels (x, y), not world metres. |
| No weather link | Nothing turns a `Wind` into a Beaufort number, a wave height, a whitecap share, a rain slant or a cloud drift. |
| Good | Gusts travel across the screen. `bend` already gives a base-to-tip lag. `gustOnly` puts one gust on a word. |
| Who takes the shot's `Wind` today | `Awning3D` (World3D.tsx), `Laundry`, `Awning`, `NetRack` (BackgroundLife.tsx), cloth on `LampRig` (Garments.ts). |
| Who makes its OWN private wind | `OliveTree2D` (Garden2D.tsx), `Olive2D`, `Cypress2D`, the laundry inside `House2D` (PeriodTown.tsx). Each calls `makeWind({mean: 1.0, seed})` itself. |
| Who ignores it and uses plain sines or a number | `CanopyTree`, `DatePalm`, `FlowerMeadow` (NatureKit), `ReedClump` (TrinityNature), `PremiumWater` (`wind` 0..1), `LakeWater` (`wind` = an angle in radians), `floatAt` (`wind` 0..1), `Rain` (`wind` = slant in degrees), `CloudBank` (`wind` = px/s), `SmokePlume` (number), `cloudDrift` (number). |
| Not swaying at all | `GrassTufts` (TrinityNature) is static. |

**Finding 1.** The rule "one wind per shot" exists, but almost no nature piece can obey it. This is the biggest single gap.

## 2. Sky pieces

| File and piece | What it draws | Main props | Good | Weak or missing |
|---|---|---|---|---|
| src/fx/Sky.tsx `SKY` | 8 palettes: night, blueHour, dawn, golden, day, sunset, storm, overcast | zenith, mid, horizon, sun, glow, haze, ground, cloudLit, cloudShade, star | One place for sky colour | No dust day (khamsin), no moonlit night, no summer-noon haze, no winter-clear day |
| src/fx/Sky.tsx `TimeSky` | 2D SVG: 3-stop vertical gradient, radial sun glow, horizon glow, 160 stars, optional moon with craters | `tod, t, w, h, horizon, sunX, sunY, sunR = 46, moon, seed` | Simple, fast, pure | One gradient only (no sun side against far side). Sun radius 46 px = a disc 92 px wide, about 5 times true size at a 32° view. The radial glow can land behind a head. Stars are placed evenly at random, all alike, and do not thin out near the horizon or under a moon. No Milky Way. Sun and moon are placed by hand, not from the hour. |
| src/fx/Sky.tsx `CloudBank` | Rows of circle puffs with a flat clipped base, 3 tones | `tod, t, y, n, s, sunX, sunY, w, wind (px/s), depth, seed, o, soft` | Flat bases, lit side | Built from circles, so clouds read as cotton balls. One cloud type. Size against distance is set by hand (`depth`), so there is no true perspective. |
| src/fx/Sky.tsx `Ridges` | 2D layered ridgelines from 1D noise, shaded facets, snow line, haze | `y, layers, amp, spacing, near, haze, sunX, kind, w, seed, snowLine, dx, scale, rim` | Haze by layer, parallax (`dx`) | 1D noise only: no valleys, no spurs, no regional shape |
| src/engine/PaintedLight.tsx `PaintedSky` | Calls `TimeSky` for a painted preset | `preset, t, sunX, sunY, horizon` | Matches the 3D light preset | No clouds. Same limits as `TimeSky`. |
| src/engine/sets/HeroSet.tsx `HeroSetShot` | Puts `PaintedSky` behind the 3D set. Projects the key light to place the sun. | hour = a painted preset name | The sun sits where the key light really is. One hour per shot. | The key direction is fixed per preset. It is not worked out from month and hour. |
| src/engine/DarkNoon.tsx `DarkeningSky` | Midday sky going dark: 5 rows of storm cumulus with form, a pale sun disc, a last light band on the horizon | `t, dim, sunX, sunY, sunO, horizon, breakAt` | The best clouds in the repo. A glow band, never a disc behind a head. | Made for one event. Not a general storm deck. Lives outside the sky kit. |
| src/props/Nature.tsx `Sky`, `Cloud`, `LightRays`; src/props/Sea.tsx `Sun` | The first videos' flat skies | — | — | Old look. Do not use in new work. |
| src/engine/world/BackgroundLife.tsx `cloudDrift` | A px offset for a cloud layer | `t, k, wind` | Right order of size: 2–8 px/s | A bare number, not the shot's wind |

## 3. Water pieces

| File and piece | What it draws | Main props | Good | Weak or missing |
|---|---|---|---|---|
| src/engine/world/PremiumWater.tsx `PremiumWater` | 2D SVG lake: depth gradient, mirrored far shore broken by slivers, 46 crest rows placed in the world, cat's-paws, 70 sun glints, shore swash with foam lace and a wet band | `g: Ground2D, t, yTop, yBottom, shore, palette, sunX, wind (0 glassy … 1 breezy), reflect, seed, swashT = 4.2, x0, x1`; palettes `galileeMorning, galileeDawn, galileeNoon, seaDusk` | The best water in the repo. Crests sit in the world, so they shrink with distance. Swash is 35 % run-up, 65 % backwash. | Calm to breezy only. No storm, whitecaps, spray or wave shapes. No night, storm or river palette. Crest spacing comes from fixed bands, not from wind and fetch. Glitter width is not tied to the sun's height. No rain rings. The beach is sand-coloured (Capernaum's shore is dark basalt cobble). `wind` is a number, not the shot's `Wind`. |
| same file `WaterContact` | Foam rings where a thing stands in water | — | Sits things IN the water | — |
| src/fx/Water.tsx `FresnelWater` | 2D: 48 rows coloured by viewing angle, perspective marks, a glitter column | `t, tod, yH, yN, w, sunX, deep, marks, glitter, seed, focal` | Correct brightness by angle (Schlick, F0 0.02) | Calm only. The header says storms were done in the Python engine. |
| src/fx/Water.tsx `WaterReflection` | A mirrored, wobbling copy of its children | `mirrorY, t, y0, y1, o, w` | — | Does not squeeze values toward the water tone |
| src/engine/sets/Kit.tsx `LakeWater` | 3D: one flat plane, near-to-far vertex colour, about 1,700 additive dash marks, a sine foam line | `t, y, x0, x1, z0, z1, near, far, mark, seed, wind (radians), rough, glitter, shore` | Cheap. Works through the 3D camera. | Flat. `rough` only changes the number and size of marks. A "storm" is the same flat plane with `rough 2.2`. No wave geometry, no whitecaps. |
| src/engine/physics/Float.ts `lakeWaves`, `floatAt` | How a boat sits: heave, pitch, roll | `lakeWaves(wind 0..1)` gives height `0.03 + 0.37·w²` m and period `1.2 + 2.0·w` s; `floatAt({t, boat, wind, seed, X, loads})` | The top of its range (0.40 m, 3.2 s) matches a real summer-afternoon chop on the lake (section 13) | Cannot do a storm. Real storm waves on this lake reach about 1.2–1.5 m [C]. |
| src/engine/world/BackgroundLife.tsx `GalileeBoat`, `LAKE_WAVES` | 2D boat clipped at the waterline, foam lip, wake | `motion` (opt-in, from `floatAt`), `waves` | Sits in the water | `LAKE_WAVES` has only `calm` and `breeze` |
| src/engine/sets/places/Galilee.tsx (boats) | Five `Boat3D` in the hero set | — | — | They bob on their own sine (`sin(t·1.9)·0.03·rough`), not on `floatAt` |
| src/engine/physics/Fluids.tsx | `pourStream`, `BasinWater`, `WATER` colours | — | Vessel-size liquids are solved | Not landscape water |
| src/trinity (TrinitySets.tsx) `InWater`, `waterLine` | Hides a person below the river surface with a mask and a tint | `wl, x, scale, t, drip` | Solves "legs seen through murky water" | Lives in one video's folder. The river surface itself is part of that video's set, not a reusable piece. |
| src/props/Nature.tsx, Sea.tsx, Flood.tsx | `WaterWall`, `GiantWave`, `SeaBands`, `FloodSurface` | — | — | Old flat waves. Do not use. |
| engine/water.py (Python, not Remotion) | `WaveField`, `gerstner`, `Floater`, `Sea`, `Glitter`, `Ripples`, `Splash`, `StormSea`, `Rain`, `Lightning`, `River` | — | A working storm sea and river exist here as method references | It is a separate Python renderer. Nothing in a Remotion video can call it. |

**Finding 2.** There is no storm water and no river water inside Remotion. Both exist only as Python reference code.

## 4. Weather and air pieces

| File and piece | What it draws | Good | Weak or missing |
|---|---|---|---|
| src/fx/Weather.tsx `Rain` | 4 depth layers of streaks, 26–146 px long, 1,500–4,100 px/s. Props: `t, w, h, amount, wind (slant in degrees), layers, color, light, speed, o, seed, y0, y1` | Layered, seeded | Slant is typed by hand, not worked out from wind and drop size. No rain shafts under clouds. |
| same: `Splashes`, `Puddle`, `WetPillar`, `WetSheen` | Ground splashes and wet surfaces | Good on stone floors | No rings on open water. No "wet ground is darker" helper for a whole landscape. |
| same: `Lightning`, `lightningLevel`, `LightningFlash` | Bolt and flash with decay | Good | — |
| same: `Fog`, `GroundFog`, `Snow`, `Smoke`, `Embers`, `LightShafts`, `Bloom` | Screen-space air effects | Good as overlays | Fog is not tied to distance in the world |
| src/fx/pro/Depth.tsx `DepthHaze` | A band of air between two depth layers, with slow wisps | The cheapest way to add miles of depth | Placed by hand, not from a visual range |
| src/fx/pro/Depth.tsx `HeatHaze` | A rising wobble over a region (`amount` 4–10 px) | Works | No mirage strip. Height is not limited to the real half degree. |
| src/fx/pro (others) | `ForegroundFrame`, `SmokeColumn`, `Flame`, `GodRays`, `LightPool`, `EmberField`, `SnowFall`, `Grade` | Good | — |
| src/engine/PaintedLight.tsx presets | 3-stop colour fog by distance (near, mid, far), optional valley mist (`heightFog`), cloud shadows on the ground, leaf gobo | Colour-by-distance fog is right in principle | Fog distances are 6–55 m. That is set scale. A landscape needs kilometres. |
| src/fx/noise.ts `atmos(col, haze, d, k = 2.2)` | Mixes a colour toward haze by depth | Simple | The depth is a 0..1 layer number, not metres |
| src/engine/world/Ground2D.ts `hazeAt`, `mixHex` | Haze by world depth Z for 2D layers | Works in metres | Linear ramp, not the real exponential law |
| Missing altogether | Dust haze day (khamsin), dust devil, mirage, mist on a lake at dawn, hail, rain rings on water, rain shafts | — | — |

## 5. Terrain, hills, mountains, rock

| File and piece | What it draws | Main props | Good | Weak or missing |
|---|---|---|---|---|
| src/trinity/TrinityNature.tsx `Terrain` | 3D smooth height-field with vertex colours and a grain map | `id, x0, x1, z0, z1, res, h: HFn, col: CFn, grain`; `HFn = (x, z) => height`; `CFn = (x, z, y, slope) => colour` | The right base for every landform. Colour can depend on slope. | The mesh is cached on `id` only. Lives in one video's folder. |
| same: noise helpers | `hash, fbm(x, y, s, oct), ridged, sstep, clamp01, C, mix` | — | 2D noise is there | No derivative-damped noise, no terrace step, no erosion pass |
| same: `jordanH`, `jordanCol`, `JordanNature` | River bed, banks, green Zor strip, marl badlands with strata, plain, flat Moab scarp | — | The right ingredients for the river still | Fixed functions for one video. Not presets. |
| same: `galileeH`, `GalileeNature` | A hill, a flat lake plane, the Golan plateau | — | — | Same: one video only |
| same: `Boulder` | A displaced rock | `pos, r, color, seed, squash` | Fine | One rock type |
| src/engine/NatureKit.tsx `MountainRange` | 3D gridded massif: warped ridged noise squared, one main peak off-centre, colour by slope and height | `z, x0, x1, depth, base, amp, seed, low, mid, high, peakX, res` | Ended the pyramid mountains | One generic "alpine massif" look. No regional presets. Judean hills are rounded and level-topped, which this cannot do. |
| same: `FarRange` | A flat silhouette strip from 1D ridged noise | `z, x0, x1, base, amp, seed, color, haze, hazeK, flatTop` | Cheap far layer. `flatTop` suits plateaus. | No shading, no valleys. Reads as a paper cut-out when it is the main far shape. |
| same: `LimestoneCliff` | Beds, ledges, joints, streaks, hewn door facades | `x0, x1, y0, h, z, seed, cuts, color, bed, res, ink` | Ended the box cliffs | Faces +z only. Limestone only. No basalt, chalk-and-flint, marl or granite. |
| src/engine/Stylized3DEnvironment.tsx `Hills` | A 24 x 8 plane moved by three sines, with ink edges | `pos, w, d, amp, color, seed, kind, tex` | — | Low-poly and faceted. This is the old "pyramid" source. Do not use in new landscapes. |
| src/engine/sets/Kit.tsx `Ground`, `RockSheet`, `RockRoof`, `FieldWall`, `Scatter` | Set-size ground and rock | — | Good for a set | Not a landscape |
| src/engine/world `TerraceWall2D`, `Terrace3D`, `Footpath2D` | Single terrace walls and paths | — | Good single pieces | No system that lays terraces along the contours of a hill |
| src/props/Scenery.tsx `Hills`, `Rock` | Old 2D hill bands | — | — | Old look |

## 6. Trees, plants and ground cover

| File and piece | What it draws | Main props | Good | Weak or missing |
|---|---|---|---|---|
| src/engine/NatureKit.tsx `CanopyTree` | 3D tree: tapered twisted trunks, 14–32 foliage clusters on an ellipsoid, each joined by a branch to the nearest trunk top, lumpy spheres whose normals are 90 % taken from the whole crown, leaf cards, darker inside, ONE outline round the whole crown | `pos, s, seed, kind: 'olive' \| 'fig' \| 'terebinth' \| 'cypress' \| 'almond', t, rotY, ink: 'soft' \| 'black' \| 'none'` | Foliage is attached. The crown shades as one mass. | Only 5 kinds. The crown is still a filled ellipsoid: no real gaps, no sky holes. Branches are one order only. Sway is the whole crown turning on its own sines. No silver flash for olive. Cypress is always a column. No bare winter fig or almond. No cheap far version. |
| same: `DatePalm` | 18 fronds + 3 dead ones, date bunches, diamond trunk | `pos, s, seed, t, h, lean` | Reads as a date palm | Own-sine sway. A real palm has 100–125 fronds [A], so the crown is thin. |
| same: `FlowerMeadow` | Anemone, chamomile, poppy, cyclamen, mustard with real petals, stems and leaf rosettes, in clumps | `id, x0, x1, z0, z1, n, h, mix, scale, avoid, t` | Ended the mushroom flowers | The whole mesh sways on one sine. No lupin, thistle or burnet. No season switch. |
| src/trinity/TrinityNature.tsx `Tree` | Cylinder limbs with sphere lumps, each lump outlined. Kinds: tamarisk, poplar, olive, garden | — | — | This is the "broccoli" tree. Still used in the Jordan set. Tamarisk and poplar exist ONLY in this old style. |
| same: `ReedClump` | A clump of reeds | `pos, n, h, seed, t` | Usable | Own sway. One reed type. |
| same: `GrassTufts` | Grass tufts | `id, x0, x1, z0, z1, n, h, size, dry, avoid` | `dry` switch | Static. No sway. |
| same: `Wildflowers` | Flattened blobs | — | — | The "mushroom" flowers. Do not use. |
| src/engine/world/Garden2D.tsx `OliveTree2D` | 2D old olive: 2–3 twisted stems, branches to many tips, a clump of small leaf masses at every tip, sky between clumps, silver glints, cast shadow | `x, y, ppm, t, seed, h, side, haze, hazeColor, shadow` | The best tree in the repo. It already follows most of the recipe in section 12. | Olive only. Makes its own wind. |
| src/engine/world/PeriodTown.tsx `Olive2D`, `Cypress2D` | Lighter 2D trees for town edges | `x, y, ppm, t, seed, h, haze, hazeColor` | Open crown with sky gaps | Two kinds. Own wind. |
| src/fx/pro `ForegroundFrame` | A dark near-lens olive branch or grass at the frame edge | — | Good depth cue | — |
| src/props/Scenery.tsx `PalmTree`, `OliveTree`, `Bush` | Old 2D plants | — | — | Old look |
| engine/wind.py (Python) | `OliveTree`, `RoundTree`, `Cypress`, `GrassField` (400 springy blades), `Leaves` | — | A working gust-driven grass field as a method reference | Python only |
| Missing altogether | Sycamore fig, carob, Tabor oak, kermes oak scrub, tamarisk, poplar, willow, oleander, acacia, white broom, pomegranate, grapevine, wheat, barley, flax, thorny burnet, thistles, papyrus | — | — | — |

## 7. Places, light, colour and rules that already use nature

| Item | What it is | Note for T20 |
|---|---|---|
| src/engine/sets/places/Galilee.tsx (`galileeShore`) | `LakeWater`, two `FarRange` strips for the far shore, `InkBox` slabs for the beach, `Boulder` cobbles, a basalt pier, five `Boat3D`, three `ReedClump`, a `BoxHouse` town. Hours: dawn, golden, noon, storm, night. | Closest to a finished shore still. No trees, no clouds of its own, no rain. The far shore is a flat strip. |
| src/engine/sets/places/Golgotha.tsx and src/moment/MomentSets.tsx | `Terrain` + `golgothaH`, `LimestoneCliff`, `CanopyTree` olive and cypress, `GrassTufts`, `FlowerMeadow`, `MountainRange`, `FarRange`, `CityBeyond`, `Valley` | The richest landscape so far. `CityBeyond` and `Valley` are the best start for the city-edge still. |
| Garden tomb (same files) | A tomb cut into a hillside, stone `'disc' \| 'plug'` | — |
| src/joseph/JosephSets.tsx, src/goliath/v3/ElahSet3D.tsx, Bethlehem.tsx, Temple.tsx | Each builds its own hills from `Terrain`, `CanopyTree`, `DatePalm`, `MountainRange`, `FarRange` | Every video writes its own height function. No shared regional presets. |
| src/engine/PaintedLight.tsx | Presets dawn, noon, golden, night, lamp, temple, storm, grove. `paintedRig`, `PaintedWorld`, `PaintedSky`, `PaintedMat`, `paintedCharLight`. | Light direction is fixed per preset. Fog is set scale. |
| src/engine/Stylized3DEnvironment.tsx `LightRig3D` | `keyDir, keyColor, keyI, sky, ground, fillI, fog: [color, near, far], bg, shadows, extent, dist, shadowFar` | Linear fog with one colour. Very large places already have opt-in `dist` and `shadowFar`. |
| src/lore/historicalPalettes.ts | 7 palettes: judeanLimestone, galileanGoldenHour, romanMarbleTerracotta, templeGoldPurple, candlelitUpperRoom, catacombTorchlight, desertTwilight. Each has sky, light, haze, stone, ground, textiles, accent. | No palette for: basalt Galilee, Jordan valley, lake storm, spring green, summer dry, dust day, moonlit night, Sinai granite. |
| src/lore/03_levantine_landscapes_and_flora.md | The land in four strips, rock by zone, the plant table, the NEVER-draw list, water, sky by time of day | Good and mostly right. Its "Build with" line is out of date (it points at the Python engine, the old `src/props/Scenery.tsx` and Blender scans). |
| src/lore/08_flora_fauna_seasons.md | The year month by month, regions beyond the Land, animals, plant traps by story | Good. Use it as the season table. |
| .claude/skills/scene-detail/SKILL.md | Research first, silhouette first, big-medium-small, no pyramids, skies with form, which trees, filling empty space, a 9-point checklist | Its tree table has only the 5 `CanopyTree` kinds. |
| .claude/skills/painted-light/SKILL.md | Value masses (sky 75–95, far land 60–80, mid set 35–65, foreground 5–25), five light passes, colour fog by distance, a stack of seven layers from sky to grade | Section 16 turns "fog by distance" into numbers. |
| .claude/skills/living-world/SKILL.md | How much life per place and hour, `PremiumWater`, "one wind for the whole shot" | The rule is written but most pieces cannot follow it (section 1). |
| .claude/skills/apostolic-shorts/references/pack2/NATURE_MOTION.md | Waves are sums, deep-water speed, Gerstner crests, perspective on water, floaters on springs, gusts that travel, base-to-tip sway | The method is right. Part 2 adds the missing real numbers. |
| docs/FX_KIT.md | Guide to `src/fx`: modules, draw order back to front, props, recipes, rules (headings read only) | — |

## 8. Where the lore and the research disagree (owner or builder to decide)

| Topic | Lore or code today | Research | Suggested fix |
|---|---|---|---|
| Stars on a Passover night | `TimeSky` draws 160 stars with or without a moon | Passover is at full moon. Only about 20 stars fit in the frame, and no Milky Way [B] (section 14.8) | Star count from moon phase |
| Sun disc size | Radius 46 px (92 px wide) | True size is 17 px wide at a 32° view [B] | 26–43 px wide in normal shots [C] |
| Dead Sea level | Lore 03 says −430 m | That is today's level. It stood near −390 m around 1930 (L3). The first-century level was higher than today [C]. | Draw the shore higher, with no wide salt flats |
| Sunrise times | Lore 08: about 6:00 at Passover, 5:30 in June | Those are modern clock times. In sun time, sunrise is about 5:40 at Passover and 4:55 in June [B]. | Work in sun time (noon = sun due south) |
| Cypress | scene-detail offers the column cypress as a general accent | Column forms are garden cultivars. The wild tree is a cone with level branches (L66). Lore 03 already says "use sparingly". | Column near buildings and gardens only. Wild form on hillsides. |
| Terraces | Lore 03: terraced hillsides everywhere | About 60 % of the Jerusalem highlands is terraced today, but many standing terraces are later than the first century (L27, L29) | Terrace the slopes near villages. Leave far slopes as scrub and rock. |
| Bare hills | The usual picture: bare limestone and scattered olives | The Judean hills were much more wooded in antiquity (L1) [C for how much] | Add dark patches of oak scrub on far slopes |
| Lake storms | Lore 03: sudden storms in the afternoon or evening | True for the daily summer west wind (0.4–0.6 m waves). The big storms are winter east winds, mostly at night (W21) [A]. | Two storm presets (section 13.2) |
| Date palm crown | `DatePalm` has 18 fronds | A real crown carries 100–125 fronds (L57) | 40–60 drawn fronds would already read fuller [C] |

## 9. GAP TABLE — the eight stills

| # | Still | Can be built today with | What is missing |
|---|---|---|---|
| 1 | **Shore** (Sea of Galilee, calm morning) | `galileeShore` hero set (`LakeWater`, `FarRange`, `Boat3D`, `ReedClump`, `Boulder`); or 2D `PremiumWater` + `GalileeBoat` + `floatAt`; `PaintedSky` | The far shore as a shaded plateau, not a flat strip. A dark basalt cobble beach. Clouds with perspective. Haze from a real visual range. Boats in the 3D set on `floatAt`. One wind for water, reeds, sail and smoke. **Nearest to done.** |
| 2 | **Desert** (Judean wilderness) | `Terrain` with a hand-written height function, `LimestoneCliff`, `MountainRange`, `Boulder`, `HeatHaze`, `TimeSky` day | A desert landform preset (stepped chalk plateau, round domes, sharp canyon). Chalk and marl rock faces. Acacia and white broom. Dust haze, dust devil, mirage. Fog in kilometres. A hazy white-blue noon sky. |
| 3 | **Hill country** (Judea or Lower Galilee) | `Terrain`, `CanopyTree` (olive, fig, almond, terebinth, cypress), `FlowerMeadow`, `GrassTufts`, `MountainRange`, `FieldWall`, `Terrace3D`, `PeriodTown` | A hill preset (rounded tops at one level, natural ledges). Terraces laid along contours. Grass and grain that sway. Vines, oak scrub, carob, batha. Trees on the shot's wind. Sky holes in crowns. Clouds. |
| 4 | **River** (lower Jordan) | `JordanNature` (bed, banks, Zor, marl badlands, plain, Moab scarp), `ReedClump`, `InWater` + `waterLine`, the old broccoli `Tree` for tamarisk and poplar | A reusable muddy river surface with current marks. Tamarisk, poplar, willow and oleander in the new tree style. A meander. Reeds on the shot's wind. The Jordan functions moved out of one video's folder into presets. |
| 5 | **Storm sea** (the lake in a storm) | `galileeShore` at `storm` (a flat plane with more marks), `Rain`, `Lightning`, `LightningFlash`, `TimeSky` storm + `CloudBank`, `DarkeningSky` clouds, `floatAt` (0.4 m at most) | Wave shapes in Remotion. Whitecaps, foam streaks, spray. Storm waves of 1.2–1.5 m with boats that ride them. Rain rings and rain shafts. A storm deck with form. All tied to one wind. **Furthest from done.** |
| 6 | **Night** (hills or desert under the Passover moon) | `TimeSky` night (160 stars, moon disc), `PaintedLight` night, `WindowGlow`, palette `desertTwilight` | A star field with real counts that thins near the horizon and under a moon. The Milky Way for moonless nights. The moon at its true height, size and phase. A blue, low-colour moonlit land. Moon glitter on water. A check that no disc or glow sits behind a holy head. |
| 7 | **Dawn** (lake or tomb garden) | `TimeSky` dawn and blueHour, `PaintedLight` dawn (valley mist), `GroundFog`, `Fog`, `PremiumWater` `galileeDawn` | The sun placed from the hour (it rises over the eastern hills). The pink band opposite the sun. Mist lying on water or in a valley at landscape scale. Shadow length that matches the sun's height. Cloud undersides lit from below. |
| 8 | **City edge** (village or Jerusalem meeting the country) | `PeriodTown`, `House2D`, `planTown`, `House3D`, `Terrace3D`, `CityBeyond` + `Valley`, `AshlarWall`, `FieldWall`, `Olive2D`, `Cypress2D`, `CanopyTree`, `Laundry`, `SmokePlume`, the living-world extras | The join between town and country as a system: terraces, orchards, a threshing floor, paths. Trees, laundry and smoke on ONE wind (`PeriodTown` makes its own). Shaded far ranges. Clouds. Road dust. |

**Short reading of the table.** Trees, flowers, cliffs, a calm lake, rain, lightning and eight sky palettes exist. The missing
things are the links (one wind, one sun, one air for the whole shot), rough water, river water, regional land shapes, more
plant kinds, moving grass and grain, clouds in perspective, and real night skies.

---

# PART 2 — RESEARCH

## 10. Landforms: what each region looks like, and how to make ridgelines that are not cones

### 10.1 Real sizes

| Feature | Number | Conf | Source |
|---|---|---|---|
| Judean hills, average crest; highest point | about 900 m; 1,026 m | B; A | L1 |
| Jerusalem | 754 m | A | L29 |
| Galilee hills; Mount Meron | 500–700 m; 1,208 m | A | L18 |
| Judean desert, west edge to Dead Sea | about +1,000 m down to about −400 m in about 25 km; ravines 180–370 m deep | B | L2 |
| Sea of Galilee | 21 x 13 km, surface −209 to −215 m, 43 m deep | A | L11 |
| Mount Arbel | summit 181 m = about 380–390 m above the lake | A | L12(s) |
| Mount Tabor | 575 m; stands 400–450 m above its plain | A/B | L14 |
| Mount Hermon | 2,814 m; snow mainly December–March | A | L16 |
| Jordan valley side walls | 1,200–1,700 m above the valley floor | B | L4 |
| Coastal sandstone (kurkar) ridges | 10–50 m high, parallel to the shore | B | L20 |
| Mount Sinai (Jabal Musa); Mount Catherine | 2,285 m; 2,629–2,653 m (sources differ) | A | L23, L24 |

### 10.2 How to draw each region

All slope angles are **[C]**: no source gave them. They are worked out from height and distance.

| Region | Ridge line | Slopes | Rock, ground and colour | Source |
|---|---|---|---|---|
| **Judean hill country** | Broad rounded tops, nearly all at ONE level. Natural step-like ledges where hard limestone and soft marl alternate. Narrow valley beds. | Tops 0–8°. Sides 15–30°. Valley walls 35–45° in places. | Pale grey limestone breaking through thin red-brown soil. Terraces near villages. | L1, L27, L28 |
| **Judean desert** | A stepped plateau that ends in a cliff. Flat benches, soft round chalk domes, sharp-edged canyons. | Benches 0–5°. Chalk domes 15–30°. Canyon walls 60–90°. | Soft chalk, marl, dark flint bands. Bare but for thin seasonal grass. Rain falls from 400 mm to 100 mm across it. | L2, L3 |
| **Lake of Galilee basin** | Flat-topped plateaus that end in a rim, then a long concave fall to the water. Arbel is a tilted block with one sheer face. | Plateau top 0–5°. Fall to the lake 15–30°. Arbel face 70–90°. | Dark basalt is the rock round the lake. | L11, L12(s) |
| **Mount Tabor** | A lone near-half-sphere on a plain. No peak. No side ridges. | Flanks 20–30°, rounding to flat on top. | Oak woodland. | L14 |
| **Mount Hermon** | A long whale-back with three summits. Smooth, not jagged. | 10–25°. | Limestone. White in winter and spring. | L16 |
| **Jordan valley** | Three flat levels with a band of badlands between (10.3). | Valley floor 0–2°. Badlands 30–60° with knife-edge rills. | Pale grey-white marl in fine level stripes. A green ribbon. Brown river. | L6, L7 |
| **Coastal plain** | Low straight ridges, sea cliffs, dunes at the shore only. | Ridges 5–15°. Sea cliff 60–90°. Dune lee face 30–34°. | Gold sandstone, red sandy soil in the troughs. | L20, L32 |
| **South Sinai** | Jagged saw-tooth granite peaks above boulder-filled dry valleys. No soil. | Faces 45–80°. Scree aprons 30–40°. | Red-pink granite and dark volcanic rock. | L23, L24, L33 |

### 10.3 The Jordan valley and river in numbers

| Item | Number | Conf | Source |
|---|---|---|---|
| Valley length in a straight line | 105 km | A | L4, L6 |
| River length along its bends | 200–220 km. So about 2 km of river for each km of valley (some say 3). | B | L4, L7, W35 |
| Valley floor width | 6–13 km; wider (to about 20 km) near Jericho | B | L6, L7 |
| The Zor (flood trench) | 30–60 m below the valley floor; 0.4–3 km wide; about 1.6 km wide in antiquity | B | L6, L7 |
| Badlands | Bare rounded grey marl hills, a band a few hundred metres wide each side of the Zor. Relief about 30–60 m [C]. | B | L6, L7 |
| Marl layers | Millimetre-thin white and dark layers. Draw fine level stripes. | B | L10(s) |
| River width, normal | 27–30 m; "never more than 100 feet" | B | L6, L7 |
| River depth, normal | 1–3 m; fords about 1 m | B | L6, L7 |
| Rapids and fords | 27 rapids counted in 1848; at least 60 fords | B | L6, W37 |
| Flow before modern dams | about 1.3 billion m³ a year = about 41 m³/s | A | L5, W34 |
| Average current | about 1 m/s (41 m³/s through 30 m x 1.5 m) | C | sum |
| Spring flood | Overflows and fills the Zor at harvest time (Joshua 3:15) | B | L6, W36 |
| Zor plants | Thorns and thistles shoulder high, tamarisk, poplar, willow, oleander, reeds | B | L6, L7 |
| Water colour | Opaque tan-brown below the lake (#9A8456 to #B49A6A). Clearer green just below the lake. | C | L5, L6 |

### 10.4 Terraces

| Item | Number | Conf | Source |
|---|---|---|---|
| Build | Dry stone, no mortar. Cleared field stones make the wall. Carried soil fills behind. | B | L29 |
| Field and vineyard fence walls | about 1 m high, 0.75 m thick | B | L28 |
| Hillside terrace wall | 1–2 m high; up to 3 m on steep ground | C | none found |
| Tread width | wall height ÷ tan(slope). A 1.5 m wall on 20° gives 4 m. On 10°, 8.5 m. | C | geometry |
| Plan shape | Follows the contour. Reuses natural rock ledges. | B | L27 |
| Vineyard extras | A watchtower, a rock-cut winepress, a stone fence with a thorn hedge on top | B | L28 |
| Caution | Many standing terraces are later than the first century | B | L27, L29 |

Ground cover between terraces [B] (L31(s), L64): **maquis** = dense dark oak scrub 2–6 m. **Garrigue** = shrubs about 1 m.
**Batha** = thorny cushions under 0.5 m, mostly thorny burnet. Bare rock shows on 30–50 % of a batha hillside and 70–95 % of
a desert slope [C].

### 10.5 What real land has that plain noise lacks

| Fact | What to do | Conf | Source |
|---|---|---|---|
| Hilltops are convex. Valley floors are concave. | Round the tops. Let slopes steepen downhill, then flatten into the floor. | A | L51(s) |
| Valleys branch like a tree. | Every ridge lies between two valleys. Valleys fork going uphill. | A | L50 |
| 3–5 small valleys join each bigger one. | Give each valley 3–5 side valleys, and each of those 3–5 smaller ones. | A | L49 |
| Drainage basins are longer than wide. | Leaf-shaped valleys, not round bowls. | A | L48 |
| Slope falls as the valley collects more water. | Steep at the head, gentle in the trunk valley. | A | L47 |
| Each finer layer of detail is about half as tall as the last. | Noise gain 0.5. More looks like crumpled foil. | B | L38 |
| Loose rock rests at 30–40°. Gravel 25–30°. Dry sand 34°. | Nothing loose is steeper. Anything steeper is drawn as bare rock. | A | L32, L33 |
| Real land is smooth in the valleys and rough on the crests. | Do not use the same roughness everywhere. | B | L39, L42 |

**Why a cone or pyramid looks wrong [C].** (1) It has a point on top. Real tops are rounded and crests run level for long
stretches. (2) Its sides are straight. Real sides are convex above and concave below. (3) It has no gullies and no spurs.
(4) It sits on a flat plane with a hard base line. Real hills melt into foot-slopes and overlap each other. (5) Its left and
right sides mirror each other.

### 10.6 Cheap recipes for a pure function of (x, z)

| Method | Core formula | Starting numbers | Use for | Conf | Source |
|---|---|---|---|---|---|
| fBm | `t += a*noise(f*x); f *= 2; a *= 0.5` | Step 2.0 in frequency (turn each layer a little to hide the grid). Gain 0.5. 4–6 layers for a far silhouette, 8–9 for near ground. | The base of everything | A | L38, L41 |
| Redistribution | `e = pow(e * 1.2, k)` | k 1–5. Higher pushes middle heights down into flat valley floors. | Wide valley floors | A | L41 |
| Ridged noise | `r = 2 * (0.5 - abs(0.5 - n))`; scale each layer by the sum of the coarser ones | Weights 1, 0.5, 0.25 | Sharp crests | A | L41 |
| Ridged multifractal | per layer: `s = offset - abs(noise); s *= s; s *= weight; weight = clamp(s * gain, 0, 1)` | H 1.0, offset 1.0, gain 2.0 | Jagged granite | A | L42, L44 |
| Hybrid multifractal | a mix of adding and multiplying | H 0.25, offset 0.7 | Smooth lowlands, rough highlands | A | L42 |
| Derivative-damped fBm | `d += n.yz; a += b * n.x / (1 + dot(d, d)); b *= 0.5; p = m * p * 2` with m = (0.8, −0.6, 0.6, 0.8) | 6–9 layers. Needs noise that also returns its slope. | The cheapest "eroded" look: flat valleys, rough ridges | A | L39 |
| Domain warp | `q = (fbm(p), fbm(p + (5.2, 1.3))); f = fbm(p + k * q)` | The article uses k = 4.0, which is strong. For land use 0.3–1.5 [C]. | Bent ridges, forking valleys | A | L40, L43 |
| Terrace step | `e = round(e * n) / n` | n 2–15. Blend 50–80 % with the unstepped value for rounded benches. | Limestone ledges, farm terraces, desert steps | A | L41 |
| Thermal erosion (baked once) | Where the drop to the lowest neighbour is more than T, move part of the extra downhill | T = 4/N (N = grid width). About 4 passes soften. About 50 make scree aprons. | Scree fans, softened cliffs | B | L33, L45 |
| Inverse thermal | Move only where the slope is at or below T | T 12/N to 16/N, about 50 passes | Flat floors that keep their cliffs: badlands, dry valley floors | B | L45 |
| Colour by slope | `slope = atan(length(gradient))` | Under 25°: soil and plants. 25–35°: mixed scree. Over 35–40°: bare rock. | Every landform | C | L32, L33 |

A grid erosion pass is fine in this project if it runs once in a `useMemo`, like the mesh itself. It is still a pure function
of the seed.

### 10.7 Starting presets per region [C]

| Preset | Recipe |
|---|---|
| `judeanHills` | fBm, 5 layers, gain 0.5, power 1.3. Clamp the tops softly to one shared crest height. Terrace step n 12–20 at 60 % blend. Warp 0.3. |
| `judeanDesert` | Derivative-damped fBm for the canyons. Terrace step n 5–8 at 80 % for the benches. Inverse thermal for flat valley floors. One big step for the scarp above the Dead Sea. |
| `galileeBasin` | Low fBm, 4 layers, clamped flat on top for the basalt plateaus. A smooth concave fall to the lake. One optional sheer block (Arbel). |
| `tabor` | Half an ellipse plus 5 % noise. Never a cone. |
| `jordanValley` | A flat floor. A band of short-wave ridged noise (4 layers, 30–60 m relief) with thermal passes for the marl badlands. A flat Zor with a winding river line that is 2–3 times as long as the straight path. |
| `sinai` | Ridged multifractal (H 1.0, offset 1.0, gain 2.0), 6 layers, warp 0.5. Thermal passes with T near 35° for scree. No terraces. |
| `coastal` | 2–3 long low ridges parallel to the shore (10–50 m) plus slow fBm. A cliff step at the sea. |

---

## 11. Plants by region and season

### 11.1 Trees: sizes, shapes, colours

Heights are [B] from the plant pages. Crown widths and all hex colours are [C].

| Tree | Height m | Crown width m | Silhouette | Leaf colour | Season | Where | Source |
|---|---|---|---|---|---|---|---|
| **Olive** | old grove trees 5–8 (to 10) | 8–12 | Gnarled, twisted grey trunk, often several stems, wide and split when old. Low, broad, uneven round crown. | Two tones: grey-green on top #7C8B6A, silver-white beneath #C9CFC0. Flickers pale in wind. | Evergreen. Harvest from October. | Hills everywhere, terraces | L53 |
| **Fig** | 3–6 usual (to 10) | 6–9 | Smooth pale grey bark. Low spreading dome, often many stems. | Big rough leaf with 3–5 lobes, mid-green #5E8C3A | **Bare in winter.** Leaves unfold about Passover. Fruit August–October. | Courtyards, vineyards | L56 |
| **Date palm** | trunk to 20 | 6–10 | A trunk the same width top to bottom (about 0.33 m), scarred with old leaf bases, suckers at the foot. | 100–125 fronds, each 3–6 m, grey-green #6F8F5A | Evergreen. Orange-brown fruit bunches late summer to autumn. | Jericho, Jordan valley, lake shore, oases. NOT on the cold high ridges. | L57, L58 |
| **Sycamore fig** | to 20 | 15–25 | Short thick trunk, low heavy branches that are easy to climb. Dense round crown. Figs in clusters on the trunk. | Heart-shaped leaf, dark green #3F6B35 | Evergreen | Warm lowlands only: Jericho, the coast | L59 |
| **Almond** | 3–4.5 | 3–5 | Dark, open, twiggy | Narrow light-green leaf #7FA05A | **White-pink blossom #F6E4EA on bare branches, late January to early March.** Leaves after. | Hills, terraces | L60 |
| **Atlantic terebinth** | 7 and more when old | 8–15 | Thick trunk, dense rounded dome. A good lone tree. | Glossy dark green #4E6B3A, reddish when new | Loses its leaves in winter | Hills, valleys (Elah) | L61 |
| **Tabor oak** | to 15 | 10–18 | Gnarled limbs, rounded crown. Grows as OPEN park woodland with grass between. | Dark glossy green #3D5E33, grey beneath | Thins or browns in late winter | Lower Galilee, Tabor, Sharon | L63 |
| **Kermes (Palestine) oak** | 1–6 as scrub | 1–6 | Dense dark rounded bush with many stems | Small stiff spiny dark leaf #2F4A2C | Evergreen | The main shrub of hill scrub | L64 |
| **Carob** | to 15 | 8–15 | Thick trunk. Broad half-sphere crown, often down to the ground. | Leathery dark glossy green #35552E | Evergreen. Long dark pods. | Hills, coast | L65 |
| **Cypress** | 10–20 in scenes | column: under 1/10 of its height; wild: a cone | Wild trees are cones with level branches. The narrow column is a garden form. | Dark green #2C4A33 | Evergreen | Column by buildings. Wild form on hillsides. Use few. | L66 |
| **Tamarisk** | 2–6 by the Jordan | 2–5 | A shrubby thicket of many stems, feathery | Grey-green #8C9C82, tiny scale leaves | Pink-white flower spikes March–September | Jordan banks, salty ground, desert | L67 |
| **Euphrates poplar** | to 15 | 5–8 | Bent, forked trunk. Grows in thickets with willow and tamarisk. | Grey-green #7F9A6A | Loses its leaves; yellow in autumn [C] | River banks | L68 |
| **Umbrella acacia** | 3–6 in the desert | 6–12, flat on top | One or several leaning trunks under a flat layered parasol. Draw a wide thin disc on bare sticks. | Tiny sparse dull-green leaves #6E7F4A | — | Desert dry-valley beds, far apart | L69 |
| **White broom** | to 3 | 2–4 | A fountain of thin drooping leafless stems | Silver grey-green #A9B39A | White flowers January–April | Desert | L70(s) |

### 11.2 Reeds, crops and vines

| Plant | Height | Look | Timing | Conf | Source |
|---|---|---|---|---|---|
| Giant reed | to 6 m | Cane 1–3 cm thick. Leaves 30–60 cm set left and right like a ladder. An upright pale plume 30–60 cm. | Plumes October–November | B | L71 |
| Common reed | 1.5–4 m | Thinner. Plume 15–50 cm, purple then grey. Dense beds in water to 1 m deep. | Straw-yellow in winter [C] | B | L72 |
| Papyrus | 4–5 m | A bare three-sided green stem with a mop of bright threads on top | Hula marsh and Egypt only. Not Judea. | B | L19, L73 |
| Barley | 80–110 cm | Bearded ears that nod when ripe. Pale gold. | Sown October–December. Harvest begins at Passover (earlier near Jericho). | B | L28, L78(s) |
| Wheat | about 100–145 cm, waist to chest | Taller and less even than modern wheat, with poppies and weeds in it [C]. Deeper gold. | Harvest about 7 weeks after barley: late May–June | B | L28, L77(s) |
| Flax | to 1.2 m | Thin single stems. Small sky-blue flowers [C for blue]. | Pulled up by the roots in early spring (the calendar reading is disputed) | B | L79(s), L80 |
| Grapevine | low | A low gnarled bush or a vine sprawling on the ground and over stones [C for this region]. Trellis, arbour and vines up trees are Roman methods [B]. No tall wire rows. | Bare in winter. Leaves March–April. Harvest late summer. | C/B | L28, L74(s), L76(s) |

### 11.3 Flowers and thorns

| Plant | Height | Colour | Bloom | Conf | Source |
|---|---|---|---|---|---|
| Crown anemone | 20–40 cm | Flower 3–8 cm. Mostly red #C8102E with a black centre. Also white, blue, pink. Red carpets in the south, mixed colours in Galilee. | February–April | B | L81, L82 |
| Poppy | 30–60 cm | Red | March–May | C | L82, L88 |
| Cyclamen | to 30 cm | White to pale pink. Heart-shaped marked leaves. In rock cracks. | Winter to spring | B | L86 |
| Blue lupin | 30–70 cm | Blue with a white spot | February–May | B | L87 |
| Black mustard | 1.2–2.5 m | Small yellow four-petal flowers #F2D21B | Late spring | B | L83, L84 |
| Thorny burnet | 30–60 cm cushion | Green in winter. In summer dry and "dead-looking", grey-brown #8A7B62. | Flowers February–April | B | L89 |
| Thistles | 0.3–2 m | White-veined spiny leaves, purple heads | April–June | B | L90, L91(s) |

### 11.4 The land month by month (timing [B], colours [C])

| Months | The land | Sky | Source |
|---|---|---|---|
| June–September | No rain at all. Hills straw to brown-grey (#B8A77A to #8F7F5E). Only trees, vines and watered plots are green. Stubble. Dust. | Nearly cloudless, pale, hazy at the horizon | L18, L34, L89, S38 |
| October–November | First rains. Ploughing and sowing. Brown earth darkens. A first green fuzz. Olive harvest. | First clouds. Showers on and off. | L28, W53 |
| December–January | Green winter (#6F9A4A). Young grain. Cyclamen, first anemones. Mud. Fig and almond bare. Snow possible in Jerusalem; Hermon white. | Bands of showers with clear gaps. About half the sky cloudy. | L18, L86, S38, S41 |
| February–March | The greenest weeks. Red anemones, lupins, mustard. **Almond in blossom.** | Showers and bright spells | L81, L82, L87 |
| March–April (Passover) | Green going gold at the edges. Barley pale gold; harvest begins. Fig leaves just unfolding. | Mostly clear. Sometimes thin high cloud, a dust day, or a late shower [C]. | L28, W53 |
| May–June | Wheat gold (#D8B55A). Harvest, threshing floors. Thistles flower, then everything dries. | Clear. Strong west wind in the afternoon. | L28, W15 |
| August | Fully brown. Figs, grapes and dates ripen. | Cloudless and hot | L56 |

Rain: Jerusalem about 490–550 mm a year, Tiberias about 410–430 mm, Jericho about 150 mm [C: sources conflict]. More than
70 % falls November–March (L18, L34, W51, W52).

### 11.5 What must NOT appear in a first-century scene

| Plant | Why | Conf | Source |
|---|---|---|---|
| Prickly pear, agave, any cactus | From the Americas. Reached the Mediterranean in the 1500s. Today it is in almost every reference photo. | A/B | L92, L93(s) |
| Maize, tomato, potato, chili, sunflower, tobacco, squash | From the Americas, after 1492 | A | L94 |
| Eucalyptus | From Australia. Planted from the 1880s. | B | L96(s), L97 |
| Pine forests and pine rows | Aleppo pine is native but was rare until the 1900s. One scattered pine in Galilee or on Carmel is fine. | B | L98 |
| Orange, lemon | Sweet orange arrived about 1500. Lemon and bitter orange in the 800s–900s. | A | L100 |
| Bougainvillea | From South America, 1800s | A | L102 |
| Fan palms (Washingtonia) | From California and Mexico. Use the feather-leaved date palm only. | A | L103(s) |
| Cedars growing wild in Judea; palms on the high cold ridges; papyrus in Judea | Wrong place | B | lore 03 |
| Lawns, moss-green summer meadows, birch, beech, fir | Wrong climate | B | lore 03 |
| Sand-dune "Sahara" for Judea or Sinai | Judea is limestone. Sinai is granite and gravel. Dunes belong on the coast. | B | lore 03, L23 |
| **Allowed:** citron as a garden tree | Known in the period | B | L101 |

---

## 12. How to draw a tree that is not broccoli

### 12.1 How a real tree is built

| Rule | Number | Conf | Source |
|---|---|---|---|
| Leonardo's rule: the cut area of a branch equals the sum of its children | exponent 2 (field data 1.8–2.3) | A | S52 |
| So at an even fork | each child is 0.71 times as thick as the parent. Uneven fork: about 0.8 and 0.6. | B | sum |
| Child length ÷ parent length | 0.6–0.85 | B | S52, S53 |
| Foliage fills space in clumps, not as a solid ball | measured fractal dimension 2.2–2.8 | A | S52 |
| Habit | Conifers keep one straight leader and make a cone. Most broadleaf trees (olive, oak, fig) lose the leader early and make several big limbs under a rounded or vase-shaped crown. | A | S54 |
| A published tree preset | Branches turn 137.5° round the stem from one to the next. They leave at about 45°. Trunk radius = 0.015 x length. The lowest 40 % of the trunk is bare. | A | S55 |
| How many branch orders to draw | 2–3 are enough at phone size | C | — |

### 12.2 What painters and studios do

| Rule | Conf | Source |
|---|---|---|
| Split the crown into ONE light mass and ONE shadow mass. Keep darks out of the light and lights out of the shadow. | B | S59 |
| The lollipop comes from drawing a circle and filling it. Build uneven clumps instead. Lower branches run more level, upper ones more upright. Never mirror the two sides. | B | S61, S62 |
| Sky holes: paint them a little darker, duller and cooler than the open sky. Small deep ones darker. Few of them, all different. | B | S64, S65, S66 |
| Trees differ in how see-through they are. Put a thin one next to a dense one. | B | S67 |
| Order of brightness outdoors: sky lightest, flat ground next, slopes next, upright trees darkest. | B | S68 |
| Ghibli backgrounds: a simple value plan that reads fast. Far tree groups kept close in value. Busy areas set against empty ones. | B | S69 |
| Firewatch: 23 tree models. Trees become simpler and more graphic with distance, then flat cards. Three wind motions: whole-tree sway, branch flap, leaf flutter. | B | S70, S71 |
| Zelda-style foliage: leaf cards borrow their normals from a sphere round the clump, so each clump shades as one round form. | B | S72, S74 |
| three.js fluffy trees: leaf cards with a cut-out, turned to the camera. Wind = a turn of `sin(time + x + z)`, about 0.1 rad on tops and 0.05 rad on undersides. | B | S76 |
| Ink line by post-process: edges found from depth and normals with a 3 px offset. For foliage use depth only, or every leaf card gets a line. | A | S78 |

`CanopyTree` already does the sphere-normal trick and the single outline. `OliveTree2D` already does clumps at branch tips
with sky between. What neither does: two or three branch orders, gaps between clumps in 3D, species beyond five, and wind
from the shot.

### 12.3 Recipe A — a 2D SVG tree [C: a synthesis of 12.1 and 12.2]

1. **Envelope.** Olive or oak: crown about 1.2 times as wide as tall; bare trunk 25–35 % of the height. Cypress column: 1 wide
   to 5–8 tall. Acacia: 1 tall to 3–4 wide. Shift the crown 5–15 % of its width off the trunk line.
2. **Skeleton.** The trunk is a tapered path that leans 3–8° with one soft S-bend. Split it into 2–4 main limbs at 30–40 % of
   the height. Each child is 0.6–0.8 times as long as its parent. Thickness 0.71 for an even fork, 0.8 and 0.6 for an uneven
   one. Main limbs leave at 25–45°, side branches at 45–70°. Alternate sides. Stop after 2–3 orders.
3. **Clumps.** An odd number, 5–9, in three sizes: 1–2 large (35–45 % of crown width), 3–4 medium (20–30 %), 2–3 small
   (10–15 %). Centre each ON a branch end. Overlap neighbours 20–40 %. The largest sits off-centre.
4. **Sky holes.** 2–5 holes, 5–15 % of the crown area in all. Bigger near the edge, none dead centre. Fill with the sky colour
   made 5–10 % darker and greyer. Let a branch cross at least two of them.
5. **Clump shape.** A lumpy outline of 7–12 lobes, each lobe radius varied by a quarter. Three tones: light on the sun side
   and top (30–40 % of the area), base (40–50 %), a shadow crescent underneath away from the light (20–30 %). One darkest
   accent (about 5 %) inside the crown beside the trunk.
6. **Draw order.** Far-side clumps (darker, flatter), then trunk and branches, then near clumps covering parts of the
   branches, then highlights.
7. **Ink.** Outline the outer silhouette only, as a broken line over 60–80 % of it. Thin sparse lines inside. Thin every line
   with distance.
8. **Edge.** 20–40 small leaf shapes (2–4 % of crown width) straddling the silhouette, 5–10 of them detached. No leaf
   texture inside the mass.
9. **Ground shadow.** A blob as wide as the crown, pushed away from the sun by height ÷ tan(sun height) (section 14.5), with a
   few light gaps. Darkest at the trunk.
10. **Sway.** Each clump turns 1–3° about its branch end at 0.3–0.6 Hz, taken from `wind.bend(t, x, u)` with u = its height
    in the tree. Trunk 0.3°. A gust crosses the tree in 0.5–1 s.
11. **Distance.** Middle distance: 2 tones, no inner lines. Far: one flat tone moved toward the haze colour.

### 12.4 Recipe B — a three.js toon tree [C, numbers from S52, S55, S72, S76, S78 where marked]

| Step | Do this |
|---|---|
| Trunk | A curve through 5–7 points with a lean and a bend. A tube of 8 sides and 12–20 rings. Radius = r0 x (1 − 0.85 t). Flare the lowest 10 % by 1.4. r0 = 0.015–0.03 x height (olive and old oak much thicker). |
| Order-1 branches | 3–6, starting at 35–40 % of trunk height. Turn 137.5° round the trunk from one to the next. Leave at 40–60°. Length 0.3–0.6 x trunk. Radius by Leonardo's rule. |
| Order-2 branches | 2–4 per branch. 0.6–0.75 x as long. About 45°, with 10° of jitter. |
| Clump placement | One at EVERY branch tip, plus 1–2 on top. 7–15 per tree in three sizes. The crown outline must stay lopsided, with real gaps between clumps. |
| Clump shape, solid | 2–4 overlapping ico-spheres, squashed to 0.7–0.85 in height, pushed in and out by smooth 3D noise of 15–25 % of the radius. Merge vertices before making normals (no facets). |
| Clump shape, leaf cards | 150–400 cut-out quads on the clump surface, two-sided. Replace each normal with the direction from a point 0.3 radius BELOW the clump centre, blended 70–100 %. |
| Shading | Toon material, 3 steps. Shadow = base colour cooler and about 30 % darker. Light = warmer and about 15 % lighter. Bake a darker tint into vertices near the trunk. |
| Ink | One inverted hull per clump group (back faces pushed out 2–3 % of the radius). No lines between clumps of one crown. |
| Wind | Offset = wind bend x (height fraction)². Three layers: trunk sway 0.3–0.6 Hz, branch 1–2 Hz, leaf flutter 4–8 Hz and tiny. All three take their strength and gust timing from the shot's `Wind`. |
| Olive flash | When `wind.gust` passes a clump, mix its top colour 20–40 % toward the silver underside for that moment [C]. |
| Distance | Beyond about 80 m swap to a flat 2D card made by Recipe A. Beyond about 400 m, one flat tone. |

### 12.5 Grass and grain in wind (honami)

| Fact | Value | Conf | Source |
|---|---|---|---|
| What it is | Waves running over a crop. They are the footprints of large gusts rolling along the top of the crop. | A | S80, S81 |
| Wave spacing | A few times the crop height: about 3–8 m for wheat 0.8–1 m tall | C | from S80 |
| Wave speed | about 1.8 x the wind speed at the top of the crop, downwind. That top-of-crop wind is well below the open-air wind [C]. | B | S80 |
| A grain stalk's own sway rate | mean 1.37 Hz; wheat 1.0–1.6 Hz; barley 0.6–0.67 Hz | A | S82 |
| Measured barley ear motion | 0.5–0.6 Hz, plus slow swells slower than one in 10 s | A | S83 |
| Shape of a wave | A band that lies ACROSS the wind | B | S84 |
| Bend angle | about 5–10° at 3 m/s, 15–25° at 6 m/s, 30–45° at 10 m/s | C | none found |
| The light band | Bent stalks show their shiny sides to the sky, so the bent band reads 8–15 % lighter and moves across the field | C | none found |

Code rules [C]. Each stalk or tuft is a damped spring: 1.0–1.5 Hz for wheat, about 0.5 Hz for ripe heavy ears, 2–3 Hz for
short grass. Drive it with bands that lie across the wind, 3–8 m apart, moving downwind. One band passes a stalk every
1–2 s. Add a slow swell of 10 s or more. The root never moves. The bend grows toward the tip, and the tip arrives late.

---

## 13. Water at each distance and each wind

### 13.1 How big waves get on a lake

Waves on a lake are limited by the fetch. The standard formulas [B] (W4, W5):

`Hs = 0.0016 · U · sqrt(F / g)` · `T = 0.286 · (F · U / g²)^(1/3)` · wavelength `L = 1.56 · T²` · speed `c = 1.56 · T` [A] (W7)

U = wind speed in m/s at 10 m height. F = fetch in metres. g = 9.81. The table is worked out from them.

| Fetch | Wind m/s | Height Hs m | Period s | Length m | Wave speed m/s |
|---|---|---|---|---|---|
| 5 km | 5 | 0.18 | 1.8 | 5 | 2.9 |
| 5 km | 12 | 0.43 | 2.4 | 9 | 3.8 |
| 5 km | 25 | 0.90 | 3.1 | 15 | 4.9 |
| 10 km | 5 | 0.26 | 2.3 | 8 | 3.6 |
| 10 km | 8 | 0.41 | 2.7 | 11 | 4.2 |
| 10 km | 12 | 0.61 | 3.1 | 15 | 4.8 |
| 10 km | 18 | 0.92 | 3.5 | 19 | 5.5 |
| 10 km | 25 | 1.28 | 3.9 | 24 | 6.1 |
| 20 km | 8 | 0.58 | 3.4 | 18 | 5.3 |
| 20 km | 12 | 0.87 | 3.9 | 24 | 6.1 |
| 20 km | 18 | 1.30 | 4.4 | 31 | 6.9 |
| 20 km | 25 | 1.81 | 5.0 | 38 | 7.7 |

Reading it [C]:
- Lake waves are **short and steep**: 5–25 m from crest to crest, 2–4 s apart. Height is 4–5 % of length. Never draw long
  ocean swell on the lake.
- Waves move at only 30–50 % of the wind speed.
- The largest single wave is about 1.9 times Hs.
- A sudden storm is plainly rough in 15–30 minutes and keeps growing for 1–3 hours.
- Next to a 1.7 m person, a 0.4 m wave is shin to knee high, and crests are 2–3 body lengths apart.

### 13.2 The Sea of Galilee: three water states to build

No measured wave heights for this lake were found. The heights below are sums from 13.1, checked against news reports.

| State | Wind | Waves | When | Conf | Source |
|---|---|---|---|---|---|
| **Calm** | 0–3 m/s | Mirror to ripples and cat's-paws. Under 0.15 m. | Night to mid-morning, most days. A morning breeze blows gently off the land. | B | W17 |
| **Summer afternoon chop** | about 10 m/s from the WEST, almost every summer afternoon. Half as strong at the east shore. | Mid-lake 0.4 m every 2.4 s. East shore 0.6 m every 3.2 s, 16 m long, largest about 1.1 m. Many white horses. | About midday to dusk, May–September. Gone after dark. | A wind / C waves | W15, W16, W17 |
| **Winter east-wind storm** | 10–25 m/s from the EAST, dry, mostly at night, November–May. A few each year. | At 20 m/s: 1.2–1.5 m every 4–5 s. Largest single waves 2.2–2.8 m. White streaks, spray. | Lasts hours; the weather pattern 2–10 days | A wind / C waves | W21, W22, W23 |

Reports: waves of 1.8 m with 27 m/s gusts in March 1992 (W22). A May 2022 storm passed 25 m/s and wrecked a promenade
(W23, W24). So "2–3 m" is the very top: single waves in the worst storms. `floatAt` today stops at 0.4 m, which is the
summer chop. The lake sits about 210 m below sea level in a steep basin, and its hills and gorges funnel the wind (W19) [B].

### 13.3 One wind for everything: a proposed link from `makeWind` to weather [C]

`makeWind` has no wind speed in m/s. Proposal: **U (m/s at 10 m) = 3 x `mean`**. It makes the presets land on sensible
Beaufort numbers. The builder should check it by eye against the land signs.

| Preset (`mean`) | U m/s | Beaufort | Water sign [A] (W1, W2) | Land sign [A] | Lake Hs at 10 km | White cover |
|---|---|---|---|---|---|---|
| still (0) | 0 | 0 | Mirror | Smoke rises straight | 0 | 0 |
| draught (0.25) | 0.8 | 1 | Ripples like scales, no foam | Smoke drifts | under 0.05 m | 0 |
| breeze (1.2) | 3.6 | 3 | Large wavelets, a few white horses | Leaves and small twigs move all the time | 0.18 m, 2.1 s | 0.03 % |
| desert (2.4) | 7.2 | 4 | Small waves, fairly frequent white horses | Dust and loose straw raised; small branches move | 0.37 m, 2.6 s | 0.3 % |
| rushing (3.5) | 10.5 | 5 | Many white horses, some spray | Small leafy trees sway | 0.54 m, 2.9 s | 1.2 % |
| squall (5.5) | 16.5 | 7 | Sea heaps up, foam blown in streaks | Whole trees move; hard to walk | 0.84 m, 3.4 s | 5 % |
| (new) storm (8) | 24 | 9 | Dense foam streaks, spray cuts the view | Twigs break off; slight damage to roofs | 1.23 m, 3.9 s | 20 % |

### 13.4 Whitecaps, streaks and ripples

| Item | Number | Conf | Source |
|---|---|---|---|
| Share of the surface that is white | `W = 3.84e-6 · U^3.41`. 5 m/s 0.1 %. 7 m/s 0.3 %. 10 m/s 1 %. 12 m/s 1.8 %. 15 m/s 4 %. 18 m/s 7 %. 25 m/s 22 %. | A for the open sea; C on a lake | W8, W9 |
| First whitecaps | about 3.7 m/s | A | W10 |
| A wave breaks when | height is more than about 1/7 of its length | B | W7 |
| Cat's-paws | Dark patches of fine ripples right under a gust, sliding over the water. Gone within metres once the gust passes. Use patches 5–100 m across, moving at 1–5 m/s, living 3–20 s [C]. | B | W12 |
| Slowest possible ripple | 23 cm/s, at 1.7 cm long | A | W11 |
| Foam streaks | Above about 3 m/s, foam gathers in lines along the wind (within 20°). On a lake space them 3–25 m apart, wider in stronger wind [C]. | A/B | W13, W14 |

### 13.5 How water looks at each distance (the mirror rule)

Water reflects little when you look down and almost everything when you look along it [A] (W26, W27, W28).

| Angle from straight down | Light reflected | Where that is for a 1.7 m eye |
|---|---|---|
| 0–45° | 2–3 % | 0–1.7 m: at your feet |
| 60° | 6 % | 3 m |
| 70° | 13 % | 4.7 m |
| 80° | 35 % | 9.6 m |
| 85° | 58 % | 19 m |
| 87° | 72 % | 32 m |
| 89° | 90 % | 97 m |

- **Near band (0–5 m).** You see the water's own colour and the bottom. Dark, rich, see-through.
- **Blend band (5–20 m).** It changes fast from body colour to sky colour.
- **Mirror band (beyond 20–30 m).** Mostly sky and far-shore colour.
- Waves tilt the surface, so rough far water is DARKER than the sky just above it [C].
- A muddy river is different: silt throws light back, so its tan colour still shows in the middle distance, and the bottom
  never shows [C].
- From a 1.6 m eye the water horizon is 4.5 km away. The lowest 6 m of a shore 13 km off is hidden behind the water [C].

### 13.6 Sun and moon glitter

The rougher the water, the more its little faces tilt. Mean square slope = `0.003 + 0.00512 · U` [A] (W29, W30).

| Wind m/s | Typical tilt | Glitter half-width, sun 10° up | sun 30° up | sun 60° up |
|---|---|---|---|---|
| 1 | 5° | 1.8° (60 px) | 5.9° | 17° |
| 3 | 8° | 2.7° (90 px) | 8.7° | 25° |
| 8 | 12° | 4.0° (135 px) | 13° | 35° |

Widths are my own geometry [C]. A low sun gives a tall thin column. A high sun gives a broad patch. Calm water gives an
almost perfect image of the sun. More wind gives a wider path made of more, smaller flecks. The path is always straight
under the sun or moon.

### 13.7 Reflections

| Rule | Conf | Source |
|---|---|---|
| Each reflected point lies straight below its object, upside down | A | W55 |
| Things set back from the water's edge lose the lower part of their reflection | A | W55 |
| Small ripples shift it sideways. Bigger ones stretch it downward and break it into level bands, then into loose patches. | B | W55 |
| Values squeeze toward the water tone: light things reflect darker, DARK things reflect LIGHTER | B | W56(s) |
| Far water is drawn with level dashes | B | W57 |

### 13.8 Small waves on a pebble shore

| Item | Rule | Conf | Source |
|---|---|---|---|
| Run-up and run-back | The run-up is fast and short. The run-back is slower and longer. | A | W31 |
| On pebbles | Water sinks into the stones on the way up, so the run-back is thin and weak | A | W32, W33 |
| Rhythm | On a steep beach there is one run-up for each wave | B | W31 |
| Timing at 30 fps, a 3 s wave | Run-up 30–36 frames. Pause 3–6. Run-back 45–54, the last third thinning to nothing. | C | estimate |
| Reach | A 0.1 m wave runs about 0.8 m up the beach. A 0.3 m wave about 2 m. | C | estimate |
| Wet band | Wet stones are about half as bright as dry ones, up to the last run-up line | B | W45(s) |
| Foam | A thin bubble line at the top of each run-up. Fresh-water foam is gone in 1–3 s. | C | estimate |
| Shape | Scallops along the shore, with the coarsest stones on the points | A | W31 |

### 13.9 How a slow muddy river shows its current

| Mark | Look | Conf | Source |
|---|---|---|---|
| Smooth tongue | A glassy V pointing DOWNSTREAM between obstacles: the deepest, fastest water | A | W38, W39 |
| Upstream V | A V with its tip pointing UPSTREAM: a rock or stump just under the surface | A | W38 |
| Eddy | A calm glossy pool behind an obstacle or inside a bend, turning slowly back upstream | A | W38 |
| Eddy line | A bumpy, swirly seam between the two | A | W38 |
| Boils | Smooth mounds welling up and spreading | A | W38, W40 |
| No wake under 23 cm/s | Slower water makes no wave pattern round a reed. Faster water makes fine ripples upstream of it and a V behind. | A | W11 |
| Foam and litter lines | Thin strings on the fastest thread, swinging to the OUTSIDE of bends | C | — |
| Bends | Outside: steep undercut bank, deep fast water, fallen branches. Inside: a low sloping silt bar. | C | standard |
| Surface streaks | Drift downstream at about 1 m/s in the middle, slower at the edges | C | 10.3 |

### 13.10 Drawing wave rows in perspective (the rule most often got wrong)

Camera height h (m). Focal length f = 1883 px. A point on the water at distance d sits `y = f · h / d` px below the horizon.

- Rows one wavelength L apart are `f · h · L / d²` px apart on screen. **The gap shrinks with distance squared.**
- The length of a crest dash shrinks with plain distance.
- Example, h = 1.6 m, L = 8 m. At 10 m the row is 301 px below the horizon and the next gap is 134 px. At 30 m: 100 px
  down, 21 px gap. At 100 m: 30 px down, 2 px gap. At 300 m: 10 px down, gap under 0.3 px.
- **Stop drawing rows when the gap is under 2 px** (past 100–150 m for a standing camera). Use one flat tone with a few flecks.

### 13.11 What stylised productions do, as recipes

| Recipe | Numbers | Conf | Source |
|---|---|---|---|
| Tones | 3–4 flat tones plus white. No photo reflections. | B | W75, W76 |
| Depth colour | Two colours blended by the depth of water under the pixel | A | W87 |
| Shore foam | Scrolling noise with a cut-off. Lower the cut-off where the water is shallow, so foam hugs shores, rocks and hulls, and is wider where the shore is flat. | A | W87 |
| Foam motion | Scroll slowly (about 0.03 of the pattern a second) and wobble it with a second pattern | A | W87 |
| Crest glow | A deep colour and a brighter "light through the wave" colour. The bright one shows at wave peaks facing the sun. | B | W82(s), W83 |
| Storm against calm | Storms get more foam everywhere. Calm water foams only round objects. | B | W82(s) |
| Hand-drawn sea | Simple solid lines. Waves treated as living shapes. | B | W79 |
| Gerstner waves | `k = 2π / L`, `c = sqrt(9.8 / k)`, amplitude = steepness / k. Crests pinch and troughs widen. Keep the steepness of all waves together at 1 or less, or the crest loops. | A | W90, W91 |
| Cheap ripples | Two detail layers sliding opposite ways, the faster one along the wind | B | W75 |

Where foam belongs [C]: (1) on crests, only above the whitecap wind, as broken clumps trailing downwind; (2) a thin line
where water meets shore, rock or hull; (3) in wind streaks above 3 m/s. Nowhere else.

---

## 14. Skies by hour, sun and moon, stars, clouds

### 14.1 Where the sun is (latitude 31.8° N)

`sin(height) = sin(lat) · sin(decl) + cos(lat) · cos(decl) · cos(H)` with H = 15° x (sun hour − 12) [B].
Noon height = 90° − 31.8° + declination. Sunrise direction: `cos(azimuth) = sin(decl) / cos(lat)`.

| Date | Declination | Noon height | Sunrise direction | Sunset direction | Day length | Source |
|---|---|---|---|---|---|---|
| 20 March (equinox) | 0° | 58.2° | due east (90°) | due west (270°) | 12 h 07 m | S3 |
| about 5 April (typical Passover) | +6° | 64.4° (61–71° over the possible dates) | 82° | 278° | 12 h 38 m | S4 |
| 21 June | +23.4° | 81.7° | 62° (north of east) | 298° | 14 h 14 m | S1 |
| 21–25 December | −23.4° | 34.8° | 117° (south of east) | 243° | 10 h 04 m | S2 |

Work in **sun time**: noon is when the sun is due south. The ancient "hours" are twelfths of daylight: about 50 minutes long
in December, 63 at Passover, 71 in June [B].

### 14.2 Sun height by sun hour [B, worked out]

| Sun hour | Equinox | Passover | June | December |
|---|---|---|---|---|
| 06 | 0° | 3° | 12° | below |
| 08 | 25° | 28.5° | 37° | 10° |
| 10 | 47° | 52° | 62° | 28° |
| 12 | 58° | 64° | 82° | 35° |
| 14 | 47° | 52° | 62° | 28° |
| 16 | 25° | 28.5° | 37° | 10° |
| 18 | 0° | 3° | 12° | below |

At Passover: the third hour has the sun at 41°, the sixth hour at 64°, the ninth hour at 41°. The sun climbs about 12° an
hour near the horizon. It is under 6° for only about 30 minutes after sunrise, and under 10° for about 50 minutes.

### 14.3 Twilight [A] (S1, S2, S3)

After sunset (and the same before sunrise): it is still easy to see outdoors for about 25 minutes (sun down to −6°). The
horizon stays visible for 55–60 minutes (to −12°). It is fully dark after 85–100 minutes (to −18°), longest in June.
First stars show when the sun is about 6° down. The sky is at its bluest near 12° down (S14).

### 14.4 Disc sizes, and the moon

| Fact | Value | Conf | Source |
|---|---|---|---|
| Sun and moon width in the sky | 0.53° each | A | S5, S6 |
| That in pixels on a 1080-wide frame | 28 px at a 20° view. **17 px at 32°.** 14 px at 40°. 9 px at 60°. | B | sum |
| A workable cheat | 1.5–2.5 times true size in normal shots (26–43 px at 32°). 3–4 times (50–70 px) only for a deliberate long-lens shot with a far, flattened foreground. | C | estimate |
| Moon near the horizon | It is NOT bigger. The air only reddens and slightly flattens it. Big film moons are long lenses. | A | S7, S8, S9 |
| Full moon | Opposite the sun. Rises at sunset, highest at midnight, sets at sunrise. | A | S10 |
| Full moon height at midnight, 31.8° N | about 52° at Passover; about 82° in late December; about 35° in late June | B | sum |
| Passover | 14–15 Nisan is at or within a day of full moon | B | S11 |
| Which side is lit | The lit side always faces the sun. The horns point away. | A | S12 |
| Young evening crescent in spring | Lies almost on its back, like a boat. In autumn it stands more upright. | B | sum |
| June noon sun (82° up) | Never in frame unless the camera tilts far up. The December noon sun (35°) can be. | B | sum |

### 14.5 Shadow length = height ÷ tan(sun height) [B]

| Sun height | Shadow ÷ object height | When |
|---|---|---|
| 3° | 19 | Passover, minutes after sunrise |
| 5° | 11 | about 25 minutes after sunrise |
| 10° | 5.7 | winter, 8 or 16 sun time |
| 28° | 1.9 | winter 10; Passover 8 |
| 35° | 1.4 | winter noon |
| 41° | 1.15 | Passover third and ninth hour |
| 58° | 0.62 | equinox noon |
| 64° | 0.48 | Passover noon |
| 82° | 0.15 | June noon: almost none |

### 14.6 Why the sky grades the way it does

| Rule | Conf | Source |
|---|---|---|
| The horizon is paler: you look through up to 38 times more air there | A | S18, S19 |
| A clear sky has TWO gradients at once: lighter toward the horizon, and lighter and warmer toward the sun. Any patch of sky needs four corner colours. | B | S20 |
| The deepest blue is about 90° away from the sun | B | not sourced today |
| At golden hour sunlit forms are gold and cast shadows are bluish. High clouds stay whiter than low ones. | B | S21 |
| Opposite a low sun, a blue-grey band (Earth's shadow) sits on the horizon with a pink band above it, up to 10–20° | B | S22 |
| Under a full moon the sky really is blue. The eye sees it with little colour, and blues look brighter than reds. | A | S25, S26 |
| "Day for night" (dark, blue-tinted) is a film habit that matches how we see, not the true colour of moonlight | A | S27 |
| Dust scatters all colours about equally: a milky white, yellow or orange sky | B | S29, S30, S31 |

### 14.7 Light colour and a starting sky palette

Light colour [A for the temperatures, C for the hex] (S15, S16): sun at the horizon about 2,000 K (#FF8912). Golden hour
3,000–3,500 K (#FFB46B to #FFC489). High sun 5,500–6,000 K (#FFECE0). Blue sky filling the shadows 15,000 K and more
(#B5CDFF). Light levels [A] (S13): full sun 100,000 lux; shade 20,000; sunrise 400; end of dusk 3; full moon 0.05–0.3;
starlight 0.001.

All hex values below are **[C]**: estimates for a dry Mediterranean climate.

| Time (sun height) | Zenith | Mid sky | Horizon, sun side | Horizon, far side | Notes |
|---|---|---|---|---|---|
| Night, no moon | #05070F | #0A1226 | #141E38 | #141E38 | Horizon a little lighter than the zenith. Never pure black. |
| Full-moon night | #0E1B3A | #1A2B52 | #2A3C64 | #24365C | Land lit blue-grey. Take out 40–60 % of the colour. |
| Blue hour (−4° to −8°) | #0F2050 | #2B4A8C | #E08A5A thin band | #3A4A78 | The warm band is under 5° tall |
| Just before sunrise (−6° to 0°) | #3E6FB4 | #9DB7D8 | #FFB36B to #F7D08A | grey-blue #4A5A82 low, pink #D9A0A8 above it | The pink band sinks as the sun rises |
| Sunrise (0–2°) | #4F86C6 | #A9C4E0 | #FFC56E, glow #FF9A4A | #C9B7C4 | Disc #FFD27A |
| Golden hour (2–10°) | #4A86C8 | #9FC0E2 | #F6D9A8 | #BFD3E6 | Sunlight #FFC489, shadows toward #6F86B5 |
| Mid-morning (30–50°) | #3B7BD0 | #7FAEE0 | #B5D3EE | #B5D3EE | — |
| Noon, winter | #3A78CC | #7CABDD | #BCD6EC | #BCD6EC | Crisp. Deep blue to the north. |
| Noon, summer | #4A88D4 | #8DB6E2 | #D5E2EA milky | #D5E2EA | Flatter gradient, haze low down |
| Sunset (2° to 0°) | #3C5FA8 | #7A8FC2 | #F2A65A to #E8553A | #8E8FB0 with a faint pink band | Cloud undersides orange-pink, tops grey |
| Dusk (−6° to −12°) | #0C1A44 | #2A3F7A | #C8643C thin afterglow | #1C2850 | First stars |
| Dust day | #C9B98F | #D0BF95 | #D8C59A | #D8C59A | Sun a pale flat disc #F4F1E4. Weak shadows. |
| Winter storm | cloud base #3A4756 | cores #2A323E | gaps #A9B8C6 | rain shafts #5C6A78 | Lit cloud rims #E8EDF0 |

### 14.8 Stars

| Fact | Value | Conf | Source |
|---|---|---|---|
| Stars brighter than each magnitude, whole sky | mag 1: 15. mag 2: 48. mag 3: 171. mag 4: 513. mag 5: 1,602. mag 6: 4,800. mag 7: 14,000. About 3 times more per step. | A | S44 |
| Each magnitude | is 2.5 times dimmer than the one before | A | S44 |
| Near the horizon | Stars dim by 1.6 magnitudes at 10° up and 2.9 at 5° up. They twinkle much more there. | B | S19, S47, S48 |
| Colour | Almost all look white. Only two or three of the brightest look orange. | B | S49 |
| Milky Way | A hazy band about 30° wide. Best May–August. Washed out by moonlight. | A | S50 |
| A first-century night away from lamps | The darkest class of sky: stars to magnitude 7 | C | S51 |
| Under a full moon | Only stars to about magnitude 4.6–5 remain. No Milky Way. | B | S51 |
| By day | None | B | S44 |

Stars that fit in ONE 1080 x 1920 frame (32° x 54° = 4.2 % of the whole sky) [B, worked out]:

| Sky | Faintest star | Stars in frame |
|---|---|---|
| First stars at dusk | mag 2 | about 2 |
| Bright twilight | mag 3 | about 7 |
| **Full-moon night (Passover, Gethsemane)** | mag 4 | **about 20** |
| Half moon | mag 5 | about 70 |
| Dark night | mag 6 | about 200 |
| Perfect ancient sky, no moon | mag 7 | about 600 |

Code rules [C]. Draw the brightest at 3–4 px, the next at 2 px, the rest at 1 px with falling opacity. Thin and dim them
below 15° and draw none in the lowest 2–3°. Twinkle about 5 % overhead and 30–40 % near the horizon. At most 2–3 warm
stars per frame. Double the count inside the Milky Way band. Fixed positions from a seed.

### 14.9 Cloud kinds

| Kind | Base height | Size and shape | Look | Conf | Source |
|---|---|---|---|---|---|
| Fair-weather cumulus | about 1 km (0.4–2) | About as wide as its base is high (1 km). Gaps about 2.8 times the base height. Wider than tall. | Flat base, rounded top | A | S32, S33, S34 |
| Towering cumulus | same | Taller than wide, 2–5 km deep | Cauliflower towers, dark base, showers | A | S32, S33 |
| Thunder cloud | 0.2–4 km | Top at about 12 km. A storm about 24 km across. One cell lives 20–30 minutes. | Dark base, anvil top, rain, hail, lightning | B | S35 |
| Stratocumulus | 0.4–2 km | Rolls or pads more than 5° wide | A grey-white lumpy sheet with gaps | A | S36 |
| Stratus | 0–0.4 km | A sheet with no features | Grey; hides hilltops | A | S36 |
| Altocumulus | 2–5.5 km | Small pads 1–5° wide in rows or fields | "Mackerel sky" | A | S36 |
| Cirrus | 6–12 km | Streaks tens of km long | White hair-like wisps with no shading | A | S36 |

### 14.10 Which clouds, when (Israel)

| Season | Sky | Conf | Source |
|---|---|---|---|
| Summer inland | Nearly cloudless: Jerusalem has 11–13 % cloud cover in July–August | B | S38 |
| Summer coast | Low shallow cloud over the sea at sunrise, thinning inland by day | B | S39, S40 |
| Winter | Lows from the sea bring bands of heavy showers and thunder with dry gaps between. Hail of 2–4 cm reported. About half the sky covered in December. | A/B | S41, S42, S38 |
| Winter in the south | Much clearer | B | S41 |
| Spring and autumn | High cirrus and altocumulus; dust days with white and yellow skies | B/C | S29 |

Defaults [C]. **Passover:** mostly clear, sometimes thin high cloud or dust haze, now and then a late shower. **Late
December:** broken cumulus and stratocumulus between rain bands, or clear and cold. **Summer:** no cloud inland.

### 14.11 Drawing clouds in perspective

| Rule | Conf | Source |
|---|---|---|
| Cumulus bases are flat and ALL AT ONE HEIGHT across the sky | B | S43 |
| Far clouds are not small copies of near ones. Near clouds show their undersides and their true uneven shape. Far clouds flatten into thin level shapes and show mostly their sides. | B | S43 |
| Gaps close up toward the horizon. Far rows overlap and merge into one band. | B | S43 |
| Holes in a cloud sheet are roundish overhead and thin level slits near the horizon | B | S43 |
| Clouds look white mostly by contrast. Set the sky value first. | B | S43 |
| Far and low clouds are less white and warmer. High clouds stay whiter. | B | S21 |
| The lit side faces the sun. The base is grey-blue and darker the thicker the cloud. At sunset the bases are lit orange from below while the tops go grey. | C | common practice |
| No outline strokes on clouds | — | scene-detail skill |

Numbers for a cloud base at 1.2 km, at a 32° view [B, geometry]:

| Distance on the ground | Height of the base above the horizon | Width of a 1 km cloud | Underside height ÷ width |
|---|---|---|---|
| 2 km | 31° | 800 px | 0.5 |
| 5 km | 13.5° | 370 px | 0.25 |
| 10 km | 6.8° | 190 px | 0.12 |
| 20 km | 3.4° | 95 px | 0.06 |
| 40 km | 1.7° | 48 px | 0.03 |

Drift [C, no source found]: at a 10 m/s wind aloft, a cloud 2 km away moves about 8 px/s, at 10 km about 2 px/s, at 20 km
about 1 px/s. So clouds hardly move in a 3–4 s shot. Their slow change of shape shows as much as their drift.

---

## 15. Weather and air

### 15.1 Rain drops and streaks

Fall speed `v = 9.65 − 10.3 · e^(−0.6 · D)` m/s for a drop D mm wide [A] (W41). Drops are flattened buns, never teardrops
(W42). A streak's length is speed x exposure time (W43). Pixel lengths assume a 1/60 s shutter and the 32° frame:
`px = 1883 x fall distance ÷ distance to the drop` [C].

| Drop | Kind | Falls at | Streak at 5 m | at 15 m |
|---|---|---|---|---|
| 0.5 mm | drizzle | 2.0 m/s | 13 px | 4 px |
| 1 mm | light rain | 4.0 m/s | 25 px | 8 px |
| 2 mm | ordinary rain | 6.5 m/s | 41 px | 14 px |
| 3 mm | heavy rain | 8.0 m/s | 50 px | 17 px |
| 5 mm | downpour | 9.1 m/s | 57 px | 19 px |

A 2 mm drop 5 m away is under 1 px wide. Streaks are hairlines. Their width comes from blur, not from drop size (W43).

### 15.2 Rain slant: `tan(angle from vertical) = wind speed ÷ fall speed` [C]

| Wind m/s | Drizzle | Ordinary rain (2 mm) | Big drops (5 mm) |
|---|---|---|---|
| 3 | 56° | 25° | 18° |
| 5 | 68° | 38° | 29° |
| 8 | 76° | 51° | 41° |
| 12 | 81° | 62° | 53° |
| 18 | 84° | 70° | 63° |

Near the ground the wind is about two thirds of its 10 m value [C]. Big and small drops slant differently in the same wind.

### 15.3 How hard, and how far you can see [A classes (W42, W46); C distances (W44)]

Light rain (under 2.5 mm an hour): you see more than 6 km. Moderate (2.5–7.6): 3–6 km. Heavy (over 7.6): 1–3 km.
Violent (over 50): under 1 km. So heavy rain is also a haze: set the visual range of section 16 from it.

### 15.4 Splashes and rings on water

| Item | Number | Conf | Source |
|---|---|---|---|
| At 30 fps | Frame 0–1: a tiny crown and a dimple. Frames 2–3: a small column with one bead on top. After that only rings. | C | from W47, W49 |
| Ring speed | The main ring moves at 0.18–0.25 m/s. Finer ripples run ahead at 0.3–0.45 m/s. | B | W11, W50 |
| Ring life | Rain rings read for 0.5–1.5 s and reach 10–30 cm across. Several rings per drop, strongest in the middle. | C | sum |
| In perspective | Rings are flat ellipses: height 0.2–0.3 of width at middle distance | B | NATURE_MOTION.md |

### 15.5 Wet ground

Wet sand is half as bright as dry sand (0.18 to 0.09). A desert surface went from 0.52 very dry to 0.22 soaked [A]
(W45(s), W60). For drawing: multiply brightness by 0.5–0.6 and lift the colour strength a little. Pale dry limestone
darkens the most. A shine shows only at low viewing angles and on smooth stone [C].

### 15.6 Rain, dew and hail through the year

Rain falls October–May, most of it December–March [A] (W52, L18). The early rain is the first on-and-off showers of
October–November. The latter rain is March–April, before the grain ripens [A] (W53). Summer has no rain but has dew:
0.1–0.3 mm a night, gone 2–4 hours after dawn [A/B] (W54, W58). Hail comes with winter cold fronts and thunder, usually
pea to marble size [C] (W59(s)).

### 15.7 Dust days, dust devils, mirage

| Item | Value | Conf | Source |
|---|---|---|---|
| Hot dust wind (khamsin, sharav) | Hot, dry, dusty east or south wind. Up to 10 °C hotter within hours. Mostly March–May, also autumn. Usually 1–1.5 days. | B | W63, W64 |
| Its look | Yellow-grey sky. The sun a pale disc. No hard shadows. Far hills gone. You can see 2–10 km, or 1–5 km in a real dust event. | C/B | W64, S30 |
| Dust devil size | 3–90 m wide, 150–300 m tall on average. Small ones: a few metres wide and 5–20 times as tall. | A | W65, W66 |
| Dust devil life and hour | A few minutes. Clear sky, light wind, ground much hotter than the air. Mostly 11 to 14 o'clock. | A | W65 |
| Mirage | At most HALF A DEGREE tall: an upside-down strip of sky lying on the ground like a bright bluish pool | A | W67 |
| Mirage needs | Ground more than 10 °C hotter than the air a metre up | A | W67, W68 |
| Where it starts | No nearer than about 325 m for a 1.7 m eye, 190 m for a 1 m eye. It backs away as you walk. | C | sum |
| On screen | About 10 px tall on the 32° frame. About 40 px on a lens four times longer. | C | sum |
| Heat shimmer | Things seen through the hot layer wobble, stretch and squash. Stronger on a long lens. Only in the lowest degree or two above hot ground. | A | W67 |

### 15.8 Fog, mist and steam on water

| Item | Value | Conf | Source |
|---|---|---|---|
| Words | Fog: you see under 1 km. Mist: 1–2 km. Haze: 2–5 km. | A | W69 |
| Valley and lake fog | Forms after sunset on clear calm nights. Deepens overnight. Thickest just after sunrise. Usually gone by mid-morning. Clears from the edges inward. | A | W70, W71 |
| Its depth | In dead calm, only tens of centimetres deep. With a slight breeze, up to about 100 m. | A | W70 |
| Where | Sheltered valleys and over calm water | A | W71 |
| Steam fog | Cold air over warmer water: thin rising wisps on a cool clear dawn in autumn or winter | B | W70, W72 |
| For drawing | A flat-topped layer lying in the low ground. Wisps on water 0.5–3 m tall, leaning with any drift. Burn-off 1–3 hours after sunrise. | C | estimate |

---

## 16. Air between you and the distance (aerial perspective)

The law [A] (W69, W73): **contrast left = exp(−3.912 x distance ÷ visual range)**. Visual range V = how far you can just see
a dark hill.

| Air | Visual range V | Conf |
|---|---|---|
| Very clear winter day after rain | 100–200 km | C |
| Ordinary clear day | 40–60 km | C |
| Humid summer haze | 10–20 km | C |
| Haze or dust day | 2–5 km | A/C |
| Mist | 1–2 km | A |
| Fog | under 1 km | A |

Share of contrast left:

| Distance | V = 100 km | 40 km | 15 km | 4 km | 1 km |
|---|---|---|---|---|---|
| 100 m | 1.00 | 0.99 | 0.97 | 0.91 | 0.68 |
| 500 m | 0.98 | 0.95 | 0.88 | 0.61 | 0.14 |
| 2 km | 0.92 | 0.82 | 0.59 | 0.14 | 0 |
| 5 km | 0.82 | 0.61 | 0.27 | 0.01 | 0 |
| 10 km | 0.68 | 0.38 | 0.07 | 0 | 0 |
| 30 km | 0.31 | 0.05 | 0 | 0 | 0 |

In code: `k = exp(−3.912 · d / V)`; `colour = object · k + horizonSky · (1 − k)`.

| Rule | Conf | Source |
|---|---|---|
| Things fade toward the sky colour AT THE HORIZON IN THAT DIRECTION. Not plain blue, not grey. | B | W74 |
| Darks get lighter and bluer first. Lights lose a little brightness and warm slightly. | B/C | W74 |
| On a dust day the fade colour is tan or yellow-grey | C | W64 |
| Ink lines thin and pale with distance. Beyond about 2 km, none. | — | painted-light skill |
| The lake on a hot day: use V = 10–20 km. The far shore (8–13 km) keeps only 7–30 % of its contrast: a pale flat shape. | C | sum |
| The lake on a clear winter morning: V = 60–100 km. The far hills are crisp, with white Hermon behind. | C | sum |
| One V for the whole shot. Land, water, far trees and clouds near the horizon all use it. | C | — |

---

## 17. Frame-critic checklist for landscapes (25 yes / no checks)

Run it on every landscape still, at full size and at phone size. "Auto" means a script can test it from the scene's own
data. "Eye" means a person must look. The last column names the past mistake it catches.

| # | Check (the answer must be YES) | How | Catches |
|---|---|---|---|
| **Place and season** | | | |
| 1 | Are the place, the month and the sun hour written above the set, and does every layer agree with them (sky, key light, shadows, windows, crops)? | Eye + Auto | Two hours in one frame |
| 2 | Is every plant on the allowed list for the first century (11.5)? | Auto: species names against a list | Prickly pear, agave, maize, eucalyptus, pine forest |
| 3 | Is every plant in its own region (no palm on the high ridge, sycamore fig only in the lowlands, acacia only in desert valleys, papyrus only in the far north or Egypt)? | Auto: region table | Wrong biome |
| 4 | Does the season show (fig and almond bare in winter, almond blossom only late January to early March, grain colour by month, summer hills straw-coloured)? | Auto + Eye | Green summer hills, leaves in winter |
| **Land** | | | |
| 5 | Is every mountain free of the cone shape: main peak off-centre, no flank that keeps one slope for more than a quarter of its width, left and right sides different? | Auto on the ridge line | Pyramid and cone mountains |
| 6 | Are tops rounded, and is every slope steeper than about 35–40° drawn as bare rock? | Auto: slope against colour | Grass on cliffs, box cliffs |
| 7 | Does the land have the shape of ITS region (10.2): level-topped Judean hills, flat lake plateaus, the Tabor dome, a narrow brown Jordan in grey badlands, jagged Sinai? | Eye | One generic mountain everywhere |
| 8 | Are there at least two far layers, each paler and closer to the sky colour, with no ink line beyond about 2 km and no black or empty horizon? | Auto: value of each layer; Eye | Black-void horizon, cut-out ranges |
| **Trees and ground** | | | |
| 9 | Does every foliage clump sit on a branch end, and every flower head and grain ear on its stalk? | Auto: anchor distance at most 15 % of the clump radius | Floating foliage, heads off stalks |
| 10 | Is each crown uneven: 5–9 clumps (3D: 7–15) in three sizes, lopsided, with 2–5 sky holes making 5–15 % of its area? | Auto: count and hole area | Broccoli and lollipop trees |
| 11 | One outline per crown, smooth shading with no flat facets, no black leaf backs? | Eye at full size | Low-poly organic meshes, outlined lumps |
| 12 | Are trees in odd, uneven groups of mixed kinds, and is none behind a holy head, a door or the key prop from this camera? | Eye; Auto with head boxes | Tree growing out of a head, rows |
| 13 | Are sizes true next to a 1.7 m person: olive 5–8 m, palm trunk up to 20 m, wheat waist to chest, anemone ankle to shin, reeds 2–4 m? | Auto: species height range | Mushroom flowers, toy trees |
| **Wind** | | | |
| 14 | Does everything that moves use the shot's ONE wind: trees, grass, reeds, cloth, smoke, rain slant, cloud drift and foam all lean the same way, and a gust reaches them in order across the frame? | Auto: every piece was given the same `Wind`; Eye | Smoke one way, laundry the other |
| 15 | Is nothing frozen that should move (grass, grain, reeds, water), with roots fixed and tips arriving late? | Auto: root shift = 0, tip lag above 0; motion check on a clip | Static grass, whole-mesh sliding |
| **Water** | | | |
| 16 | Do wave height and spacing fit the wind and the fetch within 20 % (13.1)? No ocean swell on the lake, no whitecaps under 4 m/s? | Auto | Flat 2D waves, "storm" on a flat plane |
| 17 | Is the water dark and rich near the camera and sky-coloured far away, with rows that close up by distance squared and stop when under 2 px apart? | Auto: row gaps; Eye | Even stripes, scratch lines |
| 18 | Do boats and people sit IN the water (waterline, foam lip), with no legs seen through muddy water, and reflections straight below their objects? | Eye; Auto: opacity at 0.3 m depth | Legs through murky water, boats on top |
| 19 | Is the Jordan narrow (under about 35 m), winding, opaque tan-brown, with current marks and thickets on its banks? | Auto: width in metres; Eye | A wide clear blue Jordan |
| 20 | Is foam only on crests above the whitecap wind, at edges of shore, rock and hull, and in wind streaks? Is the wet shore band darker? | Eye | Foam everywhere |
| **Sky** | | | |
| 21 | Is the sun or moon where the hour and the camera direction put it (sunrise over the eastern hills), and does shadow length match the sun's height within 15 %, all shadows one way? | Auto | Noon shadows at dawn, two light directions |
| 22 | No stars or moon by day? At night, does the star count fit the moon (about 20 in frame under a full moon, no Milky Way with a moon), and does the moon's lit side face the sun? | Auto: count against 14.8 | Stars in a midday sky, 160 stars at Passover |
| 23 | Is there NO disc, ring or round glow within one and a half head-widths of a holy figure's head, and is the sun disc at most 2.5 times true size? | Auto: disc position against head boxes | A halo by accident |
| 24 | Do clouds have flat bases at one height, get smaller, flatter and closer toward the horizon, take light from the sun's side, suit the season, and have no circles and no outlines? | Auto: size against distance; Eye | Cotton-ball clouds |
| **Air** | | | |
| 25 | Is there one visual range for the shot, with far things fading toward the horizon colour in that direction? No dust or particles over a dark sky, smoke soft and never hard ellipses, mirage no taller than half a degree? | Auto + Eye | Dust reading as stars, ellipse smoke |

---

## 18. Build plan: 16 new opt-in pieces

Rules for all of them. Every piece is new and opt-in. No default of an existing piece changes, so finished videos render
the same (`qa_golden.mjs` must still pass). Every piece is a pure function of `t` and a seed. Every piece that moves takes
the shot's `Wind`. Every piece that is lit or hazed takes the shot's sun and air. A suggested home is a new folder
`src/engine/nature/`. Names are suggestions.

### 18.1 The pieces

| # | Name | Kind | Inputs | Replaces or extends |
|---|---|---|---|---|
| 1 | `WindUse.ts` | pure TS | `windMs(wind)` (U = 3 x mean), `beaufort(U)`, `lakeSea({U, fetchKm})` giving Hs, T, L, c, white share, `rainSlant(U, dropMm)`, `glitterHalfWidth(U, sunHeight)`, `windOnGround(wind, cam)` | The hand-typed `wind` numbers on `PremiumWater`, `LakeWater`, `Rain`, `CloudBank`, `floatAt`, `SmokePlume` |
| 2 | `SunMoon.ts` | pure TS | `sunAt({month, day, sunHour, lat = 31.8})` giving height and direction; `moonAt({phase, sunHour, month})`; `twilight(height)`; `keyDirFor(sun, camHeading)`; `shadowLength(height)`; `discPx(viewDeg, cheat)` | The fixed `keyDir` of each painted preset; hand-placed `sunX`, `sunY` |
| 3 | `Air.ts` | pure TS | `airAt(d, V)`, `hazeMix(colour, horizonColour, d, V)`; presets clearWinter 80 km, clear 50, summerHaze 15, dust 4, mist 1.5; `fogForRig(V)` for `LightRig3D` | `atmos`, `hazeAt` in new shots; set-scale fog on landscapes |
| 4 | `SkyDome2D` | 2D SVG | sun height and direction, air, camera heading, palette row (14.7), `protect` head boxes | `TimeSky` and `PaintedSky` in new shots: two gradients, pink band opposite the sun, dust day, a true-size disc with no ring |
| 5 | `NightSky` | 2D SVG | moon phase and place, faintest magnitude, seed, horizon, Milky Way on or off | The 160 even stars and hand-placed moon of `TimeSky` |
| 6 | `CloudField` | 2D SVG | kind (cumulus, towers, storm deck, stratocumulus, altocumulus, cirrus), base height, cover 0..1, sun, `Wind`, air, seed | `CloudBank` circle puffs. Reuses the cloud form of `DarkeningSky`. |
| 7 | `Landform.ts` + `Ridge2D` | pure TS + 2D SVG | `landH(preset, seed)` giving an `HFn` and `CFn` for `Terrain`: judeanHills, judeanDesert, galileeBasin, tabor, jordanValley, sinai, coastal. `Ridge2D` draws a far shaded silhouette from the SAME function. | Per-video height functions; the `Hills` plane; flat `FarRange` strips where the far land is the subject |
| 8 | `RockFace` + `CobbleBeach` | three.js | rock type (limestone, basalt, chalk with flint bands, striped marl, granite), any facing, height, seed | `LimestoneCliff` limits (one rock, one facing); the `InkBox` slab beach |
| 9 | `Terraces` + `GroundCover` | three.js and 2D | a height function, a slope band, wall height 1–2 m; cover kind (batha, scrub, stubble, rock share), month | Single `Terrace3D`, `TerraceWall2D`, static `GrassTufts` as cover |
| 10 | `SpeciesTree` (3D) + `Tree2D` (SVG) + `TREE_SPECIES` | three.js, 2D SVG, data | species (14 from 11.1 plus pomegranate and vine), age, month, seed, `Wind`, sun, air | `CanopyTree` for new work; the old `Tree`; `Olive2D`, `Cypress2D` private winds |
| 11 | `SwayField` | 2D SVG and instanced three.js | kind (grass, barley, wheat, flax, reeds, papyrus), area, month, `Wind`, seed, `avoid` | Static `GrassTufts`, own-sine `ReedClump`, whole-mesh sway of `FlowerMeadow` |
| 12 | `RoughWater2D` | 2D SVG | `Ground2D`, `lakeSea` result, sun or moon, air, palette (adds night, storm, dawn mist), rain on or off | Adds storm, whitecaps, streaks, spray and night to what `PremiumWater` does. `PremiumWater` itself is not changed. |
| 13 | `LakeSurface3D` + `floatAt` sea option | three.js + pure TS | the same `lakeSea` result; near band with real wave shapes, far band flat; `floatAt({..., sea})` | Flat `LakeWater` in storm shots; the 0.4 m cap of `lakeWaves`; the private bob of the Galilee boats |
| 14 | `RiverWater` (2D and 3D) + shared `InWater` | 2D SVG, three.js | centre line (winding), width 27–30 m, current 1 m/s, silt colour, obstacles, banks | The river surface inside the Trinity set; moves `InWater` and `waterLine` to a shared place |
| 15 | `WeatherKit` | 2D SVG | `DustHaze`, `DustDevil`, `Mirage`, `LakeMist`, `RainShafts`, `RainRings`, `Hail`, `wetGround(colour)`; all take `Wind` and air | Nothing. All of these are missing today. |
| 16 | `LandscapeShot` + `tools/qa_nature.ts` + comp `LandscapeStills` | wrapper, check tool, sheet | `{place, month, sunHour, weather, wind, air}` handed to every piece; the tool runs the Auto checks of section 17; the comp has eight pages | Hand-wiring of sun, wind and haze in each set |

### 18.2 A numeric self-test for each piece

| # | Self-test (all must pass in `qa_nature.ts`) |
|---|---|
| 1 | The seven rows of 13.3 come out within 5 %. `lakeSea` matches the 12 rows of 13.1 within 5 %. White share at 10 m/s = 1.0 % (within 0.2). Rain slant at 8 m/s, 2 mm = 51° (within 2°). |
| 2 | Noon heights 58.2°, 64.4°, 81.7°, 34.8° within 0.5°. Sunrise directions 90°, 82°, 62°, 117° within 2°. Passover third hour = 41° within 1.5°. Disc = 17 px at a 32° view within 1 px. Full moon at midnight at Passover = 52° within 5°. |
| 3 | The 30 cells of the table in section 16 within 0.02. `hazeMix` at d = 0 returns the object colour; at d = 10 V returns the horizon colour. |
| 4 | The horizon is lighter than the zenith in every daytime row. The sun side is lighter than the far side when the sun is under 20°. Sun disc at most 2.5 times true size. No disc centre within 1.5 head-widths of any `protect` box. No ring element at all. |
| 5 | Stars in frame against 14.8 within 25 % for limits 4, 5, 6, 7. Zero stars when the sun is above −6°. No star in the lowest 2°. Density at 10° up is under half the density at 60° up. No Milky Way when the moon is more than a quarter lit. Lit side of the moon within 10° of the direction to the sun. Positions identical on every frame. |
| 6 | For bases at 1.2 km, cloud width at 2, 5, 10, 20 km within 15 % of 14.11. Width never grows with distance. All bases of one layer project from one height (spread under 3 %). Underside share = base height ÷ distance within 20 %. Drift at most 8 px/s and along the shot's wind. No shape is a circle (outline radius varies by more than 12 %). |
| 7 | On 200 samples of each ridge line: no run of near-constant slope (within 3°) longer than 25 % of the width. Mirror match of the two flanks of the main peak under 0.6. Main peak not within the middle 20 %. At least 3 summits of different height. Top tenth of each summit is convex on 70 % of samples. `judeanHills`: summit heights within 12 % of each other. `tabor`: one summit, flanks 20–30°. `jordanValley`: river line 1.8–3 times the straight length. Share of ground steeper than 40° that is coloured as soil = 0. |
| 8 | Bed thickness and joint spacing vary by more than 25 % (no regular grid). Stacked details at least 2 cm apart (no flicker). Cobbles in three size classes. No face is a plain box: at least 3 ledges or breaks per 10 m of height. |
| 9 | Wall heights 1–2 m. Tread = height ÷ tan(slope) within 20 %. The top of one wall stays level within 0.3 m along its length (it follows the contour). Bare rock share 30–50 % for hill batha, 70–95 % for desert. |
| 10 | Every clump anchor within 15 % of its radius of a branch tip. Child thickness obeys Leonardo's rule with exponent 1.8–2.3. Child length 0.6–0.85 of parent. Crown width ÷ height inside the species range (olive 1.0–1.5, cypress column 0.1–0.2, acacia 2–4). Sky-hole area 5–15 % of the crown outline. Tree height inside the species range of 11.1. Tip sways later than root by more than 0. Bare state has zero leaf clumps for fig and almond in December–January. No species outside the allowed list. |
| 11 | Root shift = 0 px on every frame. Tip lag above 0. Wave bands 3–8 m apart for grain. Band direction within 20° of across-the-wind. Band speed 1.8 x top-of-crop wind within 25 %. Heights: barley 0.8–1.1 m, wheat 1.0–1.45 m, reeds 1.5–4 m. Colour by month follows 11.4. Zero motion when the wind is `still`. |
| 12 | Hs within 20 % of `lakeSea`. Crest spacing = L within 20 %. Row gap on screen = y² · L ÷ (f · h) within 15 %. No row drawn where the gap is under 2 px. White share within a factor of 1.5 of the formula and zero under 3.7 m/s. Total steepness at most 1 (no looping crests). Glitter half-width within 25 % of 13.6 and centred under the sun or moon. Water at the horizon within 10 % of the sky value there on calm water. |
| 13 | Surface height at the shoreline = 0. Boat heave about Hs ÷ 2 within 25 % for a boat shorter than the wavelength. Boat pitch at most the steepest wave slope. A weight still tips it, swings once past and settles (the existing `qa_physics` boat checks stay green). |
| 14 | Width 20–35 m. Path length 1.8–3 times the straight line. Streak speed 0.8–1.2 m/s mid-stream and under half that at the banks. Opacity at 0.3 m depth at least 0.9 (legs cannot show). No standing ripples round an obstacle where the current is under 0.23 m/s. Foam line on the outside of bends. |
| 15 | Dust devil height ÷ width 5–20, life under 5 minutes, only between 10 and 15 sun time. Mirage strip at most 0.5° tall (17 px) and no nearer than 190 m. Mist top flat within 0.5 m and gone 3 hours after sunrise. Rain-shaft slant = `rainSlant` within 3°. Rain rings grow at 0.18–0.25 m/s and live 0.5–1.5 s. Wet ground brightness 0.5–0.6 of dry. Dust haze sets V to 2–10 km. |
| 16 | Every moving piece in the shot holds the same `Wind` object. Every lit piece holds the same sun. Every hazed piece holds the same V. The Auto checks of section 17 (22 of the 25) run on all eight pages and report 0 FAIL. |

### 18.3 Build order

| Step | Pieces | Why this order |
|---|---|---|
| 1 | 1 `WindUse`, 2 `SunMoon`, 3 `Air` | Small pure files. Everything else reads them. They can be tested with no picture. |
| 2 | 4 `SkyDome2D`, 5 `NightSky`, 6 `CloudField` | The sky sets the value plan of every still |
| 3 | 7 `Landform`, 8 `RockFace`, 9 `Terraces` | The big shapes come before detail |
| 4 | 10 trees, 11 `SwayField` | Medium and small shapes |
| 5 | 12 `RoughWater2D`, 13 `LakeSurface3D`, 14 `RiverWater` | Water needs the wind link, the sun and the land's shore line |
| 6 | 15 `WeatherKit` | Lies over everything |
| 7 | 16 `LandscapeShot`, the check tool, the eight stills | Wire, measure, then judge by eye |

### 18.4 Which piece unlocks which still

| Piece | Shore | Desert | Hill country | River | Storm sea | Night | Dawn | City edge |
|---|---|---|---|---|---|---|---|---|
| 1 `WindUse` | x | x | x | x | **x** | x | x | x |
| 2 `SunMoon` | x | x | x | x | x | **x** | **x** | x |
| 3 `Air` | **x** | **x** | x | x | x | x | **x** | x |
| 4 `SkyDome2D` | x | **x** | x | x | | | **x** | x |
| 5 `NightSky` | | | | | | **x** | x | |
| 6 `CloudField` | x | | **x** | x | **x** | x | x | x |
| 7 `Landform` | **x** | **x** | **x** | **x** | x | x | x | **x** |
| 8 `RockFace`, `CobbleBeach` | **x** | **x** | x | x | x | | | |
| 9 `Terraces`, `GroundCover` | | x | **x** | | | x | | **x** |
| 10 Trees | x | x | **x** | **x** | | x | x | **x** |
| 11 `SwayField` | x | | **x** | **x** | | | x | x |
| 12 `RoughWater2D` | x | | | | **x** | x | x | |
| 13 `LakeSurface3D` | x | | | | **x** | | | |
| 14 `RiverWater` | | | | **x** | | | | |
| 15 `WeatherKit` | | **x** | | | **x** | | **x** | x |
| 16 `LandscapeShot` | x | x | x | x | x | x | x | x |

Bold = the still cannot pass without it.

### 18.5 A suggested brief for the eight stills [C]

| # | Still | Place and view | Month, sun hour | Weather, wind, air |
|---|---|---|---|---|
| 1 | Shore | Capernaum cobble beach, looking south-east across the lake to the plateau | May, hour 8 | Calm to light breeze (U 2 m/s), V 20 km |
| 2 | Desert | Judean wilderness above a canyon, looking east to the rift | August, hour 13 | `desert` wind, V 15 km, heat shimmer, one far dust devil |
| 3 | Hill country | Terraced Judean slope with olives, barley below, looking along the ridge | April (Passover), hour 9 | `breeze`, V 50 km, a few fair-weather cumulus |
| 4 | River | A bend of the lower Jordan in its thicket, badlands behind | March, hour 15 | `draught`, V 30 km, river high and brown |
| 5 | Storm sea | Mid-lake from a boat's height, east-wind storm | January, night to grey dawn | U 20 m/s, Hs 1.2–1.5 m, rain, V 3 km |
| 6 | Night | Olive hillside under the Passover full moon | April, about midnight (moon about 52° up, out of frame or high) | `still`, about 20 stars, no Milky Way |
| 7 | Dawn | The lake from the west shore, sun about to rise over the eastern plateau | April, sun at −2° to +3° | `still`, mist wisps on the water, V 30 km |
| 8 | City edge | A village on its hill with terraces and a threshing floor below | June, hour 17 | West wind `rushing` (the winnowing wind), dust low on the road, V 20 km |

---

## 19. What stayed unverified

| Claim | Status |
|---|---|
| Measured wave heights on the Sea of Galilee | None found. All lake wave sizes are sums from the fetch formulas, checked against two news reports. [C] |
| The wave formulas' original papers | The coefficients were confirmed in a lecture module, not in the source papers, which could not be opened. One manual's period coefficient was unreadable and is not used. [B] |
| The link U = 3 x `mean` | My own proposal. Not measured. [C] |
| Every slope angle in section 10 | Worked out from height and distance. No source gave angles. [C] |
| Height of hillside terrace walls, tread widths, badland relief | No source found. [C] |
| Jericho's rainfall | Sources conflict (about 120 to 300 mm). About 150 mm is used. [C] |
| The first-century level of the Dead Sea | Only "higher than today" is safe. [C] |
| How wooded the Judean hills were | One general statement only. [C] |
| Most crown widths, and every hex colour | Estimates. [C] |
| How vines were held up in first-century Judea | No excavated trellis found. Ground-sprawling vines are assumed. [C] |
| Flax in the Gezer calendar | The reading is disputed. |
| The Jordan in the 1848 survey (width, depth) | The survey text could not be opened. Width and depth come from two secondary pages. [B] |
| Cat's-paw sizes, foam-streak spacing on a lake, shore run-up timing | No measured numbers found. [C] |
| The sky palette, the dust-day "pale disc" | No source. [C] |
| "The deepest blue is 90° from the sun" | Standard, but not sourced in this session. [B] |
| Cloud drift speeds on screen | No source. Geometry only. [C] |
| The sun and moon size cheat (1.5–2.5 times) | My estimate. [C] |
| Tree-model papers (Weber and Penn; space colonization) | The papers could not be read. Numbers come from a shipped preset file and a small code example. [B/C] |
| Grain bend angle against wind, and the lighter band on bent grain | No source found. [C] |
| The crop-wave paper on stalk "lock-in" | Abstract only. A later study disputes it. |
| Several studio write-ups (Wind Waker analysis, Firewatch talks, Moana and Sea of Thieves papers) | Seen as search summaries only. [B] |
| About a third of the land and plant sources | Seen as search summaries only, marked (s). Open them before quoting any as a fact on screen. |
| Repo files read only in part | `src/fx/Weather.tsx` (header and exports), `src/engine/sets/Kit.tsx` (`LakeWater` and exports), `Golgotha.tsx`, `docs/FX_KIT.md` and the painted-light skill (headings), `BackgroundLife.tsx` and `PeriodTown.tsx` (exports and the parts on wind, trees, boats). No check tool and no render was run, by instruction. |

---

## 20. Sources

Three blocks, numbered as cited in the text. "(s)" = seen as a search summary only.

Repo files read for Part 1: `src/engine/secondary/WindField.ts`, `src/engine/NatureKit.tsx`, `src/trinity/TrinityNature.tsx`,
`src/fx/Sky.tsx`, `src/fx/Water.tsx`, `src/fx/Weather.tsx`, `src/fx/noise.ts`, `src/fx/pro/Depth.tsx`,
`src/engine/world/PremiumWater.tsx`, `Garden2D.tsx`, `PeriodTown.tsx`, `BackgroundLife.tsx`, `World3D.tsx`, `Ground2D.ts`,
`src/engine/physics/Float.ts`, `src/engine/sets/Kit.tsx`, `HeroSet.tsx`, `places/Galilee.tsx`, `places/Golgotha.tsx`,
`src/engine/PaintedLight.tsx`, `DarkNoon.tsx`, `Stylized3DEnvironment.tsx`, `src/lore/03_levantine_landscapes_and_flora.md`,
`src/lore/08_flora_fauna_seasons.md`, `src/lore/historicalPalettes.ts`, the skills scene-detail, painted-light, living-world
and frame-critic, `.claude/skills/apostolic-shorts/references/pack2/NATURE_MOTION.md`, `docs/FX_KIT.md`.

279 pages are listed. 223 of them are cited by number in the text above. The rest were read as background.

### 20.1 Land and plants (L1 to L103)

- **L1** https://en.wikipedia.org/wiki/Judaean_Mountains · **L2** https://en.wikipedia.org/wiki/Judaean_Desert · **L3** https://en.wikipedia.org/wiki/Dead_Sea
- **L4** https://en.wikipedia.org/wiki/Jordan_Valley · **L5** https://en.wikipedia.org/wiki/Jordan_River · **L6** https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Jordan/
- **L7** https://biblearchaeology.org/?p=70783 · **L8** https://od1.oregondigital.org/downloads/oregondigital:df70r530k (s) · **L9** https://cris.haifa.ac.il/en/publications/the-adjustment-of-the-meandering-pattern-of-the-lower-jordan-rive/ (s)
- **L10** https://meetingorganizer.copernicus.org/EGU2020/EGU2020-12712.html (s); also https://www.tau.ac.il/~shmulikm/Publications/Lisan-levels-Machlus.pdf (s) · **L11** https://en.wikipedia.org/wiki/Sea_of_Galilee · **L12** https://en.wikipedia.org/wiki/Mount_Arbel (s)
- **L13** https://static-en.parks.org.il/wp-content/uploads/2022/09/arbel_eng.pdf (s; PDF unreadable when fetched) · **L14** https://en.wikipedia.org/wiki/Mount_Tabor · **L15** https://www.jewishencyclopedia.com/articles/14190-tabor.html (s)
- **L16** https://en.wikipedia.org/wiki/Mount_Hermon · **L17** https://www.snow-forecast.com/resorts/mounthermon/history (s) · **L18** https://en.wikipedia.org/wiki/Geography_of_Israel
- **L19** https://en.wikipedia.org/wiki/Hula_Valley · **L20** https://en.wikipedia.org/wiki/Kurkar · **L21** https://journals.flvc.org/jcr/article/download/80791/77947/91753 (s)
- **L22** https://m.jpost.com/israel-news/carefully-enjoying-israels-kurkar-ridges-along-the-mediterranean-seashore-651915 (s) · **L23** https://en.wikipedia.org/wiki/Mount_Sinai · **L24** https://en.wikipedia.org/wiki/Mount_Catherine
- **L25** https://datazone.birdlife.org/site/factsheet/st-katherine-protectorate-iba-egypt/text (s) · **L26** https://www.roughguides.com/egypt/sinai/interior/ (s) · **L27** https://antiquity.ac.uk/projgall/gadot346
- **L28** https://www.encyclopedia.com/religion/encyclopedias-almanacs-transcripts-and-maps/agricultural-land-management-methods-and-implements-ancient-erez-israel · **L29** https://www.mofga.org/?p=22508 · **L30** https://cris.bgu.ac.il/en/publications/landscape-archaeology-in-a-dry-stream-valley-near-tell-escombinin/ (s)
- **L31** https://journals.uair.arizona.edu/index.php/jrm/article/viewFile/9655/9267 (s) · **L32** https://en.wikipedia.org/wiki/Angle_of_repose · **L33** https://help.world-machine.com/topic/device-thermalerosion/
- **L34** https://jewishvirtuallibrary.org/jsource/Society_&_Culture/geo/climate.html · **L35** https://embassies.gov.il/delhi/AboutIsrael/Land/Pages/Geography%20Climate.aspx (s) · **L36** https://pcbs.gov.ps/Portals/_Rainbow/Documents/Meto2021_4_E.htm (s); https://weather-and-climate.com/average-monthly-precipitation-Rainfall,jericho-ps,Palestinian-Territory (s)
- **L37** https://www.oneforisrael.org/the-former-latter-rains-in-israel/ (s); https://forward.com/culture/137488/and-rains-in-their-due-season (s) · **L38** https://iquilezles.org/articles/fbm/ · **L39** https://iquilezles.org/articles/morenoise/
- **L40** https://iquilezles.org/articles/warp/ · **L41** https://www.redblobgames.com/maps/terrain-from-noise/ · **L42** https://engineering.purdue.edu/~ebertd/texture/1stEdition/musgrave/musgrave.c (Musgrave's code from "Texturing and Modeling")
- **L43** https://thebookofshaders.com/13/ · **L44** https://libnoise.sourceforge.net/docs/classnoise_1_1module_1_1RidgedMulti.html · **L45** https://github.com/vrum/fractalterraingeneration/blob/master/wiki/Erosion_Models.wiki
- **L46** https://history.siggraph.org/?p=119354 (s) (Musgrave, Kolb, Mace 1989, DOI 10.1145/74334.74337) · **L47** https://en.wikipedia.org/wiki/Stream_power_law · **L48** https://en.wikipedia.org/wiki/Hack%27s_law
- **L49** https://en.wikipedia.org/wiki/Strahler_number · **L50** https://en.wikipedia.org/wiki/Drainage_system_(geomorphology) · **L51** https://rmgsc.cr.usgs.gov/outgoing/temp/sjohnstone/OllieLiterature/SteppedHillslopes/Gilbert-ConvexityHilltops-1909.pdf (s; fetch refused)
- **L52** https://www.cs.purdue.edu/homes/bbenes/papers/Galin19CGF.pdf (s) · **L53** https://en.wikipedia.org/wiki/Olive · **L54** https://landscapeplants.aub.edu.lb/Plants/PlantProfile/f83da496-ff95-481f-ba73-914698d71be4 (s)
- **L55** https://plants.ces.ncsu.edu/plants/olea-europaea/ (s); https://www.vdberk.co.uk/en_GB/pdf/tree/2602/olea-europaea.pdf (s) · **L56** https://en.wikipedia.org/wiki/Fig · **L57** https://en.wikipedia.org/wiki/Date_palm
- **L58** https://www.fao.org/4/y4360e/y4360e05.htm · **L59** https://en.wikipedia.org/wiki/Ficus_sycomorus · **L60** https://en.wikipedia.org/wiki/Almond
- **L61** https://en.wikipedia.org/wiki/Pistacia_atlantica · **L62** https://en.wikipedia.org/wiki/Pistacia_palaestina · **L63** https://en.wikipedia.org/wiki/Quercus_ithaburensis
- **L64** https://en.wikipedia.org/wiki/Quercus_coccifera · **L65** https://en.wikipedia.org/wiki/Carob · **L66** https://en.wikipedia.org/wiki/Cupressus_sempervirens
- **L67** https://en.wikipedia.org/wiki/Tamarix · **L68** https://en.wikipedia.org/wiki/Populus_euphratica · **L69** https://en.wikipedia.org/wiki/Vachellia_tortilis
- **L70** https://www.wildflowers.co.il/english/plant.asp?id=65 (s; this site refuses direct fetches) · **L71** https://en.wikipedia.org/wiki/Arundo_donax · **L72** https://en.wikipedia.org/wiki/Phragmites_australis
- **L73** https://en.wikipedia.org/wiki/Cyperus_papyrus · **L74** https://exhibits.museogalileo.it/vinum/object/ModelsVineTrainingSystems.html (s) · **L75** https://www.jpost.com/food-recipes/article-733864 (s)
- **L76** https://www.jns.org/israel-news/talmudic-sages-participated-in-ancient-mediterranean-wine-culture (s) · **L77** https://pmc.ncbi.nlm.nih.gov/articles/PMC8705803 (s); https://www.mdpi.com/2223-7747/11/11/1460 (s). I could not confirm which figure belongs to which page. · **L78** https://core.ac.uk/download/211014726.pdf (s; same caveat)
- **L79** https://en.wikipedia.org/wiki/Gezer_calendar (s) · **L80** https://en.wikipedia.org/wiki/Flax · **L81** https://en.wikipedia.org/wiki/Anemone_coronaria
- **L82** https://sci.odu.edu/lmusselm/plant/bible/lily-of-the-field.php · **L83** https://sci.odu.edu/lmusselm/plant/bible/mustard.php · **L84** https://en.wikipedia.org/wiki/Brassica_nigra
- **L85** https://sarep.ucdavis.edu/covercrop/mustards (s) · **L86** https://en.wikipedia.org/wiki/Cyclamen_persicum · **L87** https://en.wikipedia.org/wiki/Lupinus_pilosus
- **L88** https://en.wikipedia.org/wiki/Papaver_umbonatum · **L89** https://en.wikipedia.org/wiki/Sarcopoterium · **L90** https://en.wikipedia.org/wiki/Silybum_marianum
- **L91** https://en.wikipedia.org/wiki/Notobasis_syriaca (s) · **L92** https://en.wikipedia.org/wiki/Opuntia_ficus-indica · **L93** https://pmc.ncbi.nlm.nih.gov/articles/PMC12846285 (s); https://www.mdpi.com/2223-7747/15/2/327 (s). One of these carries the "16th century" sentence.
- **L94** https://en.wikipedia.org/wiki/Columbian_exchange · **L95** https://pubmed.ncbi.nlm.nih.gov/12647065/ (s) · **L96** https://marcus.uib.no/exhibition/mer-enn-det-humanitare-blikket/eucalyptus-in-gaza-a-tragedy-in-hula-valley (s)
- **L97** https://www.ramat-hanadiv.org.il/en/magazine/the-myth-of-the-eucalyptus/ · **L98** https://en.wikipedia.org/wiki/Pinus_halepensis · **L99** https://in.bgu.ac.il/en/bidr/nic/Pages/Aleppo-pine.aspx (s)
- **L100** https://en.wikipedia.org/wiki/Orange_(fruit) · **L101** https://en.wikipedia.org/wiki/Citron · **L102** https://en.wikipedia.org/wiki/Bougainvillea
- **L103** https://powo.science.kew.org/taxon/267788-2 (s)

### 20.2 Water and weather (W1 to W91)

- **W1** https://en.wikipedia.org/wiki/Beaufort_scale · **W2** https://www.hko.gov.hk/en/education/weather/wind-and-pressure/00112a-Beaufort_Land_Sea_Criterion.html · **W3** https://coastalengineeringmanual.tpub.com/Part-II-Chap2/Part-II-Chap20049.htm (garbled OCR)
- **W4** https://archive.nptel.ac.in/content/storage2/courses/114106028/Module-6.pdf (coefficients seen in the search summary; PDF itself unreadable) · **W5** https://airsea.ucsd.edu/wp-content/uploads/sites/10/2019/10/Jonswap-Hasselmann1973.pdf (identified, text unreadable) · **W6** https://publications.gc.ca/site/eng/9.849522/publication.html and https://martavillalba.github.io/Wavesbook/contents/pdf_waves.pdf
- **W7** https://en.wikipedia.org/wiki/Wind_wave · **W8** https://acp.copernicus.org/articles/16/13725/2016/acp-16-13725-2016.pdf · **W9** https://repository.library.noaa.gov/view/noaa/60518/noaa_60518_DS1.pdf
- **W10** https://data-ww3.ifremer.fr/BIB/Callaghan_etal_GRL2008.pdf · **W11** https://en.wikipedia.org/wiki/Capillary_wave (and https://arxiv.org/pdf/0704.3990 for "no steady waves below the minimum speed") · **W12** https://blog.kootenay-lake.ca/?p=9678
- **W13** https://en.wikipedia.org/wiki/Langmuir_circulation · **W14** https://ftp.soest.hawaii.edu/kelvin/OCN665/OCN665_full/papers/leibovich_arfm_1983.pdf and https://data-ww3.ifremer.fr/BIB/Thorpe_ARFM2004.pdf · **W15** https://cris.haifa.ac.il/en/publications/meteorology/
- **W16** https://cris.huji.ac.il/en/publications/a-model-simulation-of-the-summer-circulation-from-the-eastern-med/ · **W17** https://www.doi.org/10.1007/BF02033595 (abstract via search; page behind a login) · **W18** https://www.jfeed.com/latest-news/update-49304
- **W19** https://israelmyglory.org/?p=22339 and https://christiananswers.net/q-eden/ednk-seaofgalilee.html (popular sources) · **W20** https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2007jc004336 · **W21** https://cris.huji.ac.il/en/publications/multi-scale-drivers-of-easterly-wind-storms-at-the-sea-of-galilee/ (via search summary; direct fetch refused)
- **W22** https://www.jta.org/archive/israels-disastrous-winter-howls-out-with-fierce-wind · **W23** https://meetingorganizer.copernicus.org/EGU25/EGU25-12040.html · **W24** https://www.ynetnews.com/environment/article/hjobiz0i9
- **W25** https://www.jta.org/archive/after-years-of-drought-the-kinneret-overflows (search summary only) · **W26** https://hyperphysics.gsu.edu/hbase/phyopt/freseq.html · **W27** https://www.oceanopticsbook.info/view/surfaces/the-level-sea-surface
- **W28** https://en.wikipedia.org/wiki/Schlick%27s_approximation · **W29** https://oceanopticsbook.info/view/surfaces/cox-munk-sea-surface-slope-statistics · **W30** https://data-ww3.ifremer.fr/BIB/Cox_Munk_JOSA1954.pdf
- **W31** https://en.wikipedia.org/wiki/Swash · **W32** https://www.marinespecies.org/traits/wiki/Gravel_beach · **W33** https://core.ac.uk/download/177344.pdf
- **W34** https://en.wikipedia.org/wiki/Jordan_River · **W35** https://link.springer.com/chapter/10.1007/978-3-319-30036-8_2 · **W36** https://biblearchaeology.org/?p=70783
- **W37** https://library.biblicalarchaeology.org/sidebar/the-jordans-dauntless-explorers/ · **W38** https://paddling.com/learn/the-basics-on-how-to-read-whitewater and https://paddlingmag.com/skills/canoe-skill-reading-whitewater/ · **W39** https://mdc.mo.gov/magazines/xplor/2013-08/how-read-river
- **W40** https://www.frostburg.edu/faculty/rkauffman/_files/images_swr/Ch04_RiverDynamics_v2.pdf · **W41** https://par.nsf.gov/servlets/purl/10413442 · **W42** https://en.wikipedia.org/wiki/Rain
- **W43** https://www.cs.columbia.edu/CAVE/publications/pdfs/Garg_TR04.pdf · **W44** https://www.scielo.org.mx/pdf/atm/v39/0187-6236-atm-39-53491.pdf · **W45** https://www.wgtn.ac.nz/scps/staff/pdf/darkerwhenwet.pdf (values via search summary; direct fetch refused)
- **W46** https://glossary.ametsoc.org/w/index.php?curid=4721 · **W47** https://arxiv.org/pdf/2302.02728 · **W48** https://meche.mit.edu/node/4126
- **W49** https://arxiv.org/html/2412.16508v2 · **W50** https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/abs/gravitycapillary-rings-generated-by-water-drops/329DFD5008A3D8E83EB4D01FAC19ED51 · **W51** https://embassies.gov.il/MFA/AboutIsrael/land/Pages/THE%20LAND-%20Geography%20and%20Climate.aspx and https://sdjewishworld.com/?p=22679
- **W52** https://en.wikipedia.org/wiki/Geography_of_the_State_of_Palestine and https://www.pcbs.gov.ps/Portals/_Rainbow/Documents/METemain.htm · **W53** https://forward.com/culture/137488/and-rains-in-their-due-season and https://www.jewishvirtuallibrary.org/rain · **W54** https://grf.bgu.ac.il/index.php/GRF/article/view/14 and https://link.springer.com/doi/10.1007/s004840050007
- **W55** https://eclecticlight.co/2015/11/30/reflections-in-art-2-how-to-paint-perfect-reflections-on-water/ · **W56** https://drawpaintacademy.com/how-to-paint-water/ (search summary) · **W57** https://www.creativebloq.com/features/10-tips-for-painting-vibrant-water
- **W58** https://en.wikipedia.org/wiki/Dew · **W59** https://public.wmo.int/sites/default/files/2025-01/Annual%20Climate%20Report%20-%20ISRAEL%202024%20highlights.pdf (search summary) · **W60** https://ntrs.nasa.gov/api/citations/19960026666/downloads/19960026666.pdf
- **W61** https://opg.optica.org/abstract.cfm?URI=ao-25-3-431 · **W62** https://ece.ncsu.edu/2024/why-do-things-look-darker-when-theyre-wet · **W63** https://en.wikipedia.org/wiki/Khamsin and https://forward.com/news/8549/fifty-days-and-fifty-nights
- **W64** https://skybrary.aero/articles/khamsin · **W65** https://www.weather.gov/fgz/DustDevil · **W66** https://en.wikipedia.org/wiki/Dust_devil and https://physicstoday.aip.org/quick-study/dust-devils-on-mars
- **W67** https://en.wikipedia.org/wiki/Mirage · **W68** https://www.arxiv.org/pdf/1911.03507 (also https://aty.sdsu.edu/mirages/mirintro.html) · **W69** https://en.wikipedia.org/wiki/Visibility
- **W70** https://en.wikipedia.org/wiki/Fog · **W71** https://www.weather.gov/safety/fog-radiation · **W72** https://skybrary.aero/index.php/Steam_Fog and https://www.eoas.ubc.ca/courses/atsc113/flying/met_concepts/01-met_concepts/01h-fog/index.html
- **W73** https://glossary.ametsoc.org/wiki/Visual-range_formula · **W74** https://blog.runevision.com/2025/06/notes-on-atmospheric-perspective-and.html · **W75** https://80.lv/articles/how-to-build-stylized-water-shader-design-implementation-for-nimue
- **W76** https://gigazine.net/gsc_news/en/20140617-legend-of-zelda-analysis-texture · **W77** https://github.com/elliottt/love-water (the article it ports, https://medium.com/@gordonnl/wind-waker-graphics-analysis-a0b575a31127, refused the fetch) · **W78** https://godotshaders.com/shader/wind-waker-water-no-textures-needed/
- **W79** https://en.wikipedia.org/wiki/Ponyo (via search summary of mirror pages) and https://www.rogerebert.com/reviews/ponyo-2009 · **W80** https://disneyanimation.com/publications/moana-performing-water · **W81** https://disneyanimation.com/publications/moana-crashing-waves/ and https://www.sidefx.com/community/walt-disney-animation-studios-moana
- **W82** https://history.siggraph.org/wp-content/uploads/2022/09/2018-Talks-Ang_The-Technical-Art-of-Sea-of-Thieves.pdf (details via search summary; PDF unreadable) · **W83** https://konstantinkz.github.io/blog/water · **W84** https://80.lv/articles/rime-breaking-down-the-stylized-water/
- **W85** https://blogs.ulster.ac.uk/bethbuchanan/2021/03/05/ixd104-further-looking-into-the-art-of-firewatch · **W86** https://courses.ideate.cmu.edu/15-104/f2017/index.html%3Fp=8297.html · **W87** https://roystan.net/articles/toon-water/
- **W88** https://godotshaders.com/shader/toon-water/ and https://code.tutsplus.com/creating-toon-water-for-the-web-part-2--cms-30485t · **W89** https://www.alanzucconi.com/2019/09/13/believable-caustics-reflections/ · **W90** https://catlikecoding.com/unity/tutorials/flow/waves/
- **W91** https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models

### 20.3 Sky, trees and crops (S1 to S85)

- **S1** https://www.timeanddate.com/sun/israel/jerusalem?month=6&year=2026 · **S2** https://www.timeanddate.com/sun/israel/jerusalem?month=12&year=2026 · **S3** https://www.timeanddate.com/sun/israel/jerusalem?month=3&year=2026
- **S4** https://www.timeanddate.com/sun/israel/jerusalem?month=4&year=2026 · **S5** https://www.physics.unlv.edu/~jeffery/astro/moon/sun_moon_angular.html · **S6** https://en.wikipedia.org/wiki/Angular_diameter
- **S7** https://science.nasa.gov/solar-system/moon/the-moon-illusion-why-does-the-moon-look-so-big-sometimes/ · **S8** https://en.wikipedia.org/wiki/Moon_illusion · **S9** https://snapshot.asia.canon/en/article/composition-technique-creating-the-illusion-of-a-larger-moon and https://petapixel.com/2017/10/26/shooting-portraits-giant-moon-using-1120mm-lens
- **S10** https://www.timeanddate.com/news/astronomy/moon-december-2025 · **S11** https://www.chabad.org/library/article_cdo/aid/2100146/jewish/The-Jewish-Month.htm · **S12** https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question43.html
- **S13** https://en.wikipedia.org/wiki/Daylight and https://en.wikipedia.org/wiki/Orders_of_magnitude_(illuminance) · **S14** https://pmc.ncbi.nlm.nih.gov/articles/PMC4895134/ · **S15** https://en.wikipedia.org/wiki/Color_temperature
- **S16** https://en.wikipedia.org/wiki/Golden_hour_(photography) · **S17** https://digibug.ugr.es/bitstream/10481/47128/1/2016-JOSAA-Colorimetric-PREPRINT.pdf (search summary only) · **S18** https://en.wikipedia.org/wiki/Sky
- **S19** https://en.wikipedia.org/wiki/Air_mass_(astronomy) · **S20** https://gurneyjourney.blogspot.com/2011/02/skys-dual-gradations.html · **S21** https://gurneyjourney.blogspot.com/2008/01/golden-hour.html
- **S22** https://en.wikipedia.org/wiki/Belt_of_Venus and https://en.wikipedia.org/wiki/Earth%27s_shadow · **S23** https://courses.cs.duke.edu/fall01/cps124/resources/p91-preetham.pdf · **S24** https://cgg.mff.cuni.cz/projects/SkylightModelling/
- **S25** https://www.montana.edu/jshaw/documents/DigitalBlueNightSky_OPN2005Nov.pdf · **S26** https://en.wikipedia.org/wiki/Purkinje_effect · **S27** https://en.wikipedia.org/wiki/Day_for_night
- **S28** https://skybrary.aero/articles/khamsin · **S29** https://www.ynetnews.com/environment/article/hjgnk8adze · **S30** https://www.jpost.com/Israel-News/Israelis-suffer-through-worst-dust-storm-in-10-years-415790
- **S31** https://amp.scmp.com/news/china/science/article/3214452/how-dust-storm-turned-sun-over-beijing-mars-blue and https://www.accuweather.com/en/weather-news/enormous-plume-of-dust-to-bring-picturesque-sunsets-to-gulf-coast/1198958 · **S32** https://cloudatlas.wmo.int/en/explanatory-remarks-and-special-clouds-cumulus.html · **S33** https://www.metoffice.gov.uk/learning/clouds/low-level-clouds/cumulus
- **S34** https://asr.science.energy.gov/science/highlights/1055 · **S35** https://en.wikipedia.org/wiki/Cumulonimbus_cloud · **S36** https://www.metoffice.gov.uk/weather/learn-about/weather/types-of-weather/clouds/cloud-names-classifications and https://www.metoffice.gov.uk/learning/clouds/low-level-clouds/stratocumulus
- **S37** https://cloudatlas.wmo.int/en/some-useful-concepts-levels.html · **S38** https://www.climate-zone.com/climate/israel/celsius/jerusalem.htm and https://weatherspark.com/y/98866/Average-Weather-in-Jerusalem-Israel-Year-Round · **S39** https://www.tau.ac.il/~pinhas/accepted/2020/Uzan_et_al_ACP_2020.pdf
- **S40** https://www.tau.ac.il/~pinhas/papers/2004/Ziv_et_al_IJC_2004.pdf and https://link.springer.com/article/10.1007/BF00705568 · **S41** https://www.tau.ac.il/~pinhas/papers/2010/Saaroni_et_al_IJC_2010.pdf and https://climateknowledgeportal.worldbank.org/node/1965 · **S42** https://blogs.timesofisrael.com/winter-arrives/
- **S43** https://johnmuirlaws.com/how-to-draw-clouds-in-perspective/ · **S44** https://en.wikipedia.org/wiki/Apparent_magnitude · **S45** https://skyandtelescope.org/astronomy-resources/how-many-stars-night-sky-09172014/ and https://earthsky.org/astronomy-essentials/how-many-stars-could-you-see-on-a-clear-moonless-night/
- **S46** https://en.wikipedia.org/wiki/Naked_eye and https://en.wikipedia.org/wiki/Limiting_magnitude · **S47** https://asterism.org/?p=769 · **S48** https://en.wikipedia.org/wiki/Twinkling
- **S49** https://www.skyatnightmagazine.com/space-science/star-colours · **S50** https://en.wikipedia.org/wiki/Milky_Way · **S51** https://en.wikipedia.org/wiki/Bortle_scale
- **S52** https://arxiv.org/abs/1105.2591 · **S53** https://pmc.ncbi.nlm.nih.gov/articles/PMC383938/ · **S54** https://naturalresources.extension.iastate.edu/forestry/tree_biology/101.html and https://ucanr.edu/node/133892
- **S55** https://raw.githubusercontent.com/blender/blender-addons/main/add_curve_sapling/presets/quaking_aspen.py · **S56** https://courses.cs.duke.edu/fall02/cps124/resources/p119-weber.pdf (unreadable today) · **S57** https://algorithmicbotany.org/papers/colonization.egwnp2007.html (abstract read; PDF unreadable)
- **S58** https://jfking50.github.io/generative art/colonize and https://www.cs.columbia.edu/~sedwards/classes/2020/4995-fall/reports/Life3.pdf · **S59** https://paintinglessonswithmarla.com/?p=70355 · **S60** https://tips.clip-studio.com/en-us/articles/7598
- **S61** https://tobioskits.com/pages/watercolor-painting-trees · **S62** https://tips.clip-studio.com/en-us/articles/7585 · **S63** https://www.outdoorpainter.com/?p=18609
- **S64** https://alain-picard.squarespace.com/blog/2020/1/17/how-to-paint-sky-holes · **S65** https://treepainter.blogspot.com/2011/09/sky-holes.html · **S66** https://www.outdoorpainter.com/?p=18056
- **S67** https://gurneyjourney.blogspot.com/2009/06/transparency-of-foliage.html · **S68** https://willkempartschool.com/beginner-landscape-painting-concepts-the-theory-of-angles/ and https://theartistsroad.net/articles/thecarlsontheoryofangles · **S69** https://gurneyjourney.blogspot.com/2011/02/kazuo-oga.html
- **S70** https://www.pcgamer.com/uk/why-less-is-more-when-it-comes-to-firewatchs-beautiful-trees/ · **S71** https://www.thumbsticks.com/gdc-2015-the-art-of-firewatch · **S72** https://forums.unrealengine.com/t/spherical-normals-for-trees-blender/98732
- **S73** https://polycount.com/discussion/209623/smooth-foliage-like-in-breath-of-the-wild-europa-by-helder-pinto-mini-tutorial (search summary only; page blocked) · **S74** https://research.dreamworks.com/wp-content/uploads/2018/07/0454-peterson-Edited.pdf · **S75** https://docs.blender.org/manual/en/dev/modeling/modifiers/normals/normal_edit.html
- **S76** https://douges.dev/blog/threejs-trees-1 and https://douges.dev/blog/threejs-trees-2 · **S77** https://www.gamedeveloper.com/marketing/how-shedworks-refined-the-art-of-sable-in-pursuit-of-readability · **S78** https://blog.maximeheckel.com/posts/moebius-style-post-processing
- **S79** https://beforesandafters.com/2019/11/14/heres-what-made-the-2d-animation-in-klaus-look-3d/ and https://blog.siggraph.org/?p=8714 · **S80** https://link.springer.com/doi/10.1007/BF00120941 · **S81** https://www.cambridge.org/core/journals/journal-of-fluid-mechanics/article/a-frequency-lock-in-mechanism-in-the-interaction-between-wind-and-crop-canopies/2BCE3B780C200E56CC08A8B1DCA2AF29 (abstract only)
- **S82** https://pmc.ncbi.nlm.nih.gov/articles/PMC6533727/ · **S83** https://www.jstage.jst.go.jp/article/agrmet1943/48/1/48_1_57/_article/-char/en · **S84** https://pub.confit.atlas.jp/en/event/jpgu2022/presentation/O08-P50
- **S85** https://link.springer.com/doi/10.1007/BF02350512
