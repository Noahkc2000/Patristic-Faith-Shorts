# 20b. Nature, water, sky and weather: what was built and how to use it

Ultra Upgrade task T20, built 2026-12-19. Research: `20_NATURE_RESEARCH.md` (same folder, 279 sources).
Everything here is **opt-in**. No finished video changes (golden frames checked).

Code: `src/engine/nature/`. Self-test: `npx tsx tools/qa_nature.ts` (1,199 checks).
Sheets: composition `NatureTest` (modes `sky`, `land`, `plants`, `water`, `weather`) and composition
`LandscapeStills` (pages 0 to 7: eight finished landscapes).

---

## 1. The idea in plain words

Before this task, a landscape was put together by eye: a sky gradient, some hill shapes, trees dotted about, a lake with
a "wind" dial from 0 to 1. Nothing was tied to anything else. The sun could be on the left while the shadows fell left.
Trees could sway while the water lay flat. A "spring morning" was only a colour choice.

Now you say five plain things about a shot:

1. **Where:** one of seven regions of the land, and where the camera stands in it.
2. **When:** the season or month, and the sun hour (12 = noon).
3. **Which way** the camera looks (a compass heading: 0 north, 90 east).
4. **The air:** how far you can see (clear winter day, spring, summer haze, dust, rain, mist, moonlit night).
5. **The wind:** the same wind presets the cloth and the hair already use.

Everything else is worked out from those five: where the sun stands and what colour its light is, how long the shadows
are and which way they fall, how fast far hills fade, how high the lake's waves are and whether they break white, how
far the rain leans, how much the trees and the barley move, and whether the fig tree has leaves this month.

One sun, one air, one wind for the whole picture. That is the whole point.

---

## 2. The one component a video uses

```tsx
import {LandscapeShot} from '../engine/nature/Landscape';

<LandscapeShot t={t} spec={{
  land: 'galileeBasin', seed: 2, at: [0, -9],        // the lake shore
  season: 'passover', month: 4, sunHour: 9,           // a spring morning
  heading: 110,                                       // looking east-south-east
  air: 'spring', wind: 'breeze',
  clouds: [{kind: 'cumulus', cover: 0.16, seed: 5}],
}} />
```

It returns one full-frame drawing (1080 x 1920). Put your people over it as usual.

To stand your own things IN the land (so a ridge in front hides them), pass `extra`. It gives you `c.spot(X, Z)`:
where that point of the ground is in the picture (`x`, `y`) and how many pixels a metre is there (`k`).

```tsx
<LandscapeShot spec={spec} t={t} extra={(c) => {
  const s = c.spot(4, 22);                            // 4 m right, 22 m away
  return [{Z: 22, el: <KitProp id="waterJar" x={s.x} groundY={s.y} k={s.k / 400} />}];
}} />
```

Give a thing `afloat: true` if it floats on the water (a boat): it is then drawn straight after the water.

`landscapeCtx(spec, t)` gives the same numbers with no drawing (the sun, the moon, the wind in metres a second, the
wave sizes, the sky colours), for a caption, a sound plan or a check.

### The spec, field by field

| Field | Meaning |
|---|---|
| `land` | `judeanHills`, `judeanDesert`, `galileeBasin`, `tabor`, `jordanValley`, `sinai`, `coastal` |
| `seed` | which version of that region (same seed = same land, always) |
| `at`, `turn` | where the camera stands on the land (metres) and how the land is turned under it (degrees) |
| `want` | let the kit choose a standing place: `ledge` (edge of a drop), `across` (facing a hill across a valley), `floor` (a valley floor), `top` (a hilltop) |
| `season`, `month`, `sunHour` | `equinox`, `passover`, `pentecost`, `june`, `tabernacles`, `december`; month 1 to 12 (plants and green); sun time |
| `heading` | compass direction the camera looks |
| `air` | `clearWinter` (80 km), `clear` (50), `spring` (30), `summerHaze` (15), `dust` (4), `rain` (3), `mist` (1.5), `fog` (0.4), `moonNight` |
| `wind`, `windDir` | `still`, `draught`, `breeze`, `desert`, `rushing`, `squall`, `storm`; 0 = blowing to the right, 180 = to the left |
| `f`, `horizon`, `camH` | lens (1883 = the normal 32 degree view; 3300 = a long lens), where the horizon sits in the frame (px), camera height (m) |
| `weather` | `clear`, `dust`, `overcast`, `storm` (the sky's colours) |
| `moonPhase` | 0 new, 0.5 full: draws the moon and lights the night by it |
| `clouds` | a list of `{kind, cover, seed}`: `cumulus`, `towers`, `stormDeck`, `stratocumulus`, `altocumulus`, `cirrus` |
| `plants`, `keep` | `false` = bare land; a list = your own planting; `keep` = boxes of ground left clear for people |
| `water` | `{fetchKm, dir, U}`: open water upwind, which way the waves travel, a wind speed that overrides the shot's |
| `river` | the river's current in metres a second |
| `rain`, `shafts`, `mist`, `dust`, `mirage`, `devil` | weather pieces, 0 to 1 (see section 7) |

---

## 3. The files

| File | What it holds |
|---|---|
| `WindUse.ts` | the shot's wind in real units: metres a second, Beaufort force, what it does to smoke, leaves and water; `lakeSea` (wave height, period, length, white share from wind and open water); rain slant; glitter width; grain waves |
| `SunMoon.ts` | where the sun and the moon stand for a date, an hour and Jerusalem's latitude; the moon's phase; how many stars show; shadow length |
| `Air.ts` | how far you can see and how fast colour fades with distance (`hazeMix`), the same law for every piece |
| `SkyKit.tsx` | the sky dome (lighter at the horizon, warmer toward the sun), the disc, the night sky (stars by true count, the moon with its lit side toward the sun), six kinds of cloud in true perspective |
| `Land.ts` | seven regions as real height maps (metres), their ground colours by slope, height and month, and where the water is |
| `LandKit.tsx` | draws a land as about 200 slices, far to near, each lit by the sun and faded by the air |
| `PlantKit.tsx` | 15 trees and shrubs at true size with their months; 10 ground plants and stones; reeds; grain; a planting list for each region; the scatter rule |
| `WaterKit.tsx` | the lake or sea under the wind; the river |
| `WeatherKit.tsx` | rain, far rain curtains, rain rings, blown dust, a dust devil, mirage, lake mist, wet ground |
| `Built.tsx` | flat-roofed houses, a village, terrace walls that follow the real contours, a threshing floor |
| `Landscape.tsx` | `LandscapeShot`: the one component that puts it all together |
| `LandscapeStills.tsx` | eight worked examples to copy from |

---

## 4. The seven regions

| Name | What it looks like | Water |
|---|---|---|
| `judeanHills` | broad rounded tops all near one level, step-like ledges, narrow valleys, pale limestone through red-brown soil | none |
| `judeanDesert` | flat benches and soft chalk domes cut by sharp canyons, bare and pale; the Dead Sea far below and the wall of Moab beyond | the Dead Sea, far off |
| `galileeBasin` | the lake, dark basalt shore, flat-topped plateaus across the water that end in a rim | the lake (13 km across) |
| `tabor` | one round wooded dome standing alone on a plain; never a cone | none |
| `jordanValley` | a winding brown river in a green thicket, bare grey badlands either side, far scarps | the river |
| `sinai` | jagged red granite peaks above sandy dry valleys, no soil | none |
| `coastal` | low straight sandstone ridges with red sandy troughs | none |

Each region has a planting list (`REGION_PLANTS`): olives, kermes oak and burnet on the hills; broom and a rare acacia
in the desert; tamarisk and poplar by the Jordan; oak on Tabor; palms and tamarisk by the lake.

---

## 5. Rules learned while building (follow these)

1. **Say where, when and which way first.** Never pick a sky colour, a shadow side or a tree colour by eye again. If the
   picture looks wrong, change the hour or the heading, not the colours.
2. **The land is smooth shaded forms; the detail is THINGS.** Fine texture painted onto far land flickers into bars and
   blocks. Trees, scrub, stones, walls and houses are placed on the land at their true distance, and they carry the
   detail.
3. **Hills are never cones or pyramids, and never mirror images.** Judean tops stand near one level. Tabor is a dome.
   Only Sinai is jagged.
4. **Size everything in metres.** An olive is 5 to 8 m, a date palm 10 to 18 m, a house 3 m to the roof. A tree far
   away becomes a small flat shape with no drawn leaves.
5. **Plants stand in groups with gaps, on the ground that suits them.** Never a grid, never an even sprinkle. Nothing
   is planted in water or on the floor where people act (`keep`).
6. **Plants follow the month.** The fig is bare from December to March. The almond blossoms in February on bare wood.
   Anemones are out February to April. The hills are green in March and burnt by June.
7. **Never plant:** prickly pear, agave, cactus, maize, tomato, sunflower, eucalyptus, pine forest, orange, lemon,
   bougainvillea, fan palm, lawn, birch, fir (`NEVER_PLANT`).
8. **Clouds have a flat base and rounded tops, and they hardly move in one shot.** Towering clouds stay at least 14 km
   away. A cloud that would fill more than about 60 % of the frame width is left out.
9. **Water is sized by the wind.** Under about 3.7 m/s there is no white at all. At 9 m/s there are white horses. At
   18 to 20 m/s on the lake the waves are about a metre high: a small boat is in danger, but the waves are not
   mountains.
10. **Far water mirrors the sky; near water shows its own colour.** The sun's glitter is a tall thin path when the sun
    is low and a broad patch when it is high.
11. **In still air the water is a mirror and nothing moves.** In wind, everything that can move does, and all by the
    same wind.
12. **Rain needs a covered sky. Mist needs still air near sunrise. A mirage needs a high sun.** The self-test refuses
    the impossible mixes.
13. **Rain rings only show on quiet water** (under about 8 m/s of wind).
14. **A level camera shows 3 to 30 m of ground in the lower half of the frame.** Small ground plants and stones are
    laid thicker there on purpose, or the foreground reads as an empty slab.
15. **For a village or a far hillside, use a long lens** (`f: 2700` to `3300`). At the normal lens a village 500 m away
    is a row of specks.
16. **Colours handed to the mixing helper must be six-figure** (`#000000`, not `#000`). A three-figure colour gave a
    broken colour on every house until the self-test caught it.

---

## 6. Checks

```
npx tsx tools/qa_nature.ts          # 1,199 checks, must print PASS
npx tsx tools/qa_nature.ts --say    # also says in plain words what each wind, hour and air means
```

| Part | What it checks |
|---|---|
| 1 wind | lake waves against the research tables (12 rows, within 5 %), white share, rain slant, Beaufort force |
| 2 sun and moon | noon heights and sunrise directions for six dates, the Passover full moon, disc size, star limit |
| 3 air | fade with distance against the research table (30 cells), `hazeMix` at zero and at great distance |
| 4 sky | horizon lighter than the zenith by day, the sun's side warmer, the disc never more than 2.5 times true size, no ring anywhere |
| 5 night | star counts, no stars in daylight, fewer near the horizon, no Milky Way under a bright moon |
| 6 clouds | true size by distance, flat bases at one height, no circles, no comb shapes, slow drift along the wind |
| 7 land | every region and seed: real numbers, no ruler-straight ridges, no mirror hills; Tabor a dome; the lake where it should be; the river; slices in order; far land hazed |
| 8 plants | every species inside its real height and shape; fig, almond, olive by month; the never-plant list; nothing in water; the acting floor clear; groups not grids; no motion in still air; the foot never moves |
| 9 water | drawn wave height = the formula (within 20 %); crests one wavelength apart; row gaps by perspective; no row under 2 px; no white under 3.7 m/s; the mirror rule; the glitter rule; a boat rides it |
| 10 weather | rain leans as the wind says (within 3 degrees); wet ground darker; mist, dust and mirage only when they can happen; rain rings stay small |
| 11 whole shots | all 20 test landscapes draw cleanly; one wind, one air, one light shared by every piece; no impossible weather; the night has no sun disc |

Moving clips (2.5 s each, `out/ultra/t20/clips/`): the shore and the village pass the motion check
(`tools/qa_motion.py`). The storm clip is reported as one "camera pop" at 1.03 s. That is a false alarm: the camera is
fixed, and the frame-to-frame change is even all through the clip (1.0 to 1.1 on a scale of 255). The checker reads
falling rain as camera movement. **In a rain shot, do not trust the motion check's camera numbers; compare the frames.**
The same clip did show a real fault first (ripple marks that jumped back once a second), which was fixed.

By eye (done on every page): the sky pages, the eight land pages, the four plant pages, the eight water pages, the four
weather pages and the eight stills were looked at full size, some of them four or five times.

Mistakes found by eye and fixed during the build: clouds like spiky fingers and white rectangles; a black gap under the
horizon; hills with no light on them; blocky foregrounds; vertical bars on cliffs; a stepped shoreline; trees like
umbrella skeletons; foam like white dinner plates; a zig-zag wash on the beach; wind streaks that read as scratches;
boats hidden under the water layer; a grain field drawn as a flat slab; a village too far away to see.

---

## 7. Weather, piece by piece

| Spec field | What you get | When it is allowed |
|---|---|---|
| `rain: 0..1` | falling streaks in three depths, leaning by the wind; the ground darkens; rings on quiet water | a covered sky (`weather: 'overcast'` or `'storm'`) |
| `shafts: 0..1` | grey curtains of rain under far cloud | with cloud in the sky |
| `mist: 0..1` | a low white layer on the lake | still air, within about two hours of sunrise |
| `dust: 0..1` | a pale band low over the ground with streamers running downwind | wind over about 3 m/s; best with `air: 'dust'` |
| `mirage: true` | a thin shimmering strip under the horizon | sun above about 35 degrees, a long flat view |
| `devil: [X, Z]` | a small leaning whirl of dust at that ground spot | dry ground, midday |

---

## 8. Honest limits

1. **It is a flat drawing of a 3D land, from one fixed camera.** The camera can drift and push in a little (as every
   shot does), but it cannot travel through the land. For a camera that moves through a place, use the 3D hero sets
   (T18). The 3D pieces in the research plan (a 3D terrain, 3D trees) were NOT built.
2. **The land is smooth.** Close ground has soft colour patches and scattered stones and plants, not drawn soil or
   rock texture. Cliffs have no drawn beds or joints. The Jordan badlands show some blocky colour patches.
3. **The river is thin at a distance** and its moving streaks are small. Up close it has not been tested.
4. **The grain field reads as a band of colour with moving light,** not as separate stalks, unless it is near.
5. **The storm sea is honest, not dramatic.** Lake waves of about a metre do not tower over a camera 1.9 m above the
   water. A shot that needs to feel dangerous should put the camera lower, close on the boat and the faces.
6. **Boats and other floating things are drawn straight after the water,** so a headland in front of a far boat would
   not hide it.
7. **Houses are simple boxes** with a door, windows, a parapet and sometimes a stair or an upper room. They are for the
   middle distance. For a village up close, use the T18 sets.
8. **Terrace walls are lines that follow the contours.** They are right at a distance and too plain up close.
9. **Night is dark and flat.** Moonlight sets the sky and the water, but trees and ground are close in value. People
   in a night shot still need their own light (the existing night rules).
10. **A heavy picture.** The hill-country still is about 4.7 MB of drawing and takes roughly 40 s for one still. A
    whole shot of it would be slow to render. For a long shot, lower `maxPlants` or use a simpler spec.
11. **Not measured against photographs.** The checks compare the code with the research numbers. Nobody has laid these
    pictures beside photographs of the real places.
12. **Wave sizes on the Sea of Galilee are worked out from formulas,** not measured (the research found no
    measurements). The link "wind in m/s = 3 x the preset's push" is my own estimate.

---

## 9. Where the research disagrees with older notes (owner to decide; nothing was changed)

The research file lists nine places (its section 8) where the lore files or older code say something different: how
many stars to draw, how large the sun's disc is, the level of the Dead Sea, sunrise times, the shape of a wild
cypress, how common terraces were, how bare the hills were, when lake storms come, and the shape of palm fronds. The
new kit follows the research. The older files were left as they are.
