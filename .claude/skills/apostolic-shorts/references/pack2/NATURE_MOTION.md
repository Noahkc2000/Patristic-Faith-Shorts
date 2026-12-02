# NATURE_MOTION.md — realistic water and wind movement

Watch the sample clips in `assets/reference/motion/` and read their source code. Each one is a small, working example of the method described here, written for 1080x1920 rendering:

| Clip | Shows | Source |
|---|---|---|
| `01_calm_sea_boat.mp4` | calm sea from 5 directional waves, crest highlights, twinkling sun glints, a boat riding the swell with weight, expanding ripples | `calm.py` |
| `02_storm_sea_boat.mp4` | sharp-crested storm waves in 4 depth layers, foam, wind-blown spray, angled rain, a lightning flash, a boat pitching with the slope, camera shake | `storm.py` |
| `03_wind_sway_trees_grass_cloth.mp4` | gusts traveling across the scene; a tree (heavy trunk, light foliage), 400 springy grass blades, a waving flag, blown leaves | `wind.py` |
| `04_river_reflection_ripples.mp4` | a mirrored reflection with wobble, the current flowing one way, perspective ripples, a floating leaf | `river.py` |

These are reference implementations. Rebuild them as reusable engine modules in the channel's style (`water.py`, `wind.py`), don't paste the clips into videos.

---

## 1. Water

### 1.1 Waves are sums, not one sine
- Use **3–6 waves at once**, each with its own amplitude, wavelength, direction and phase. Big waves are long and slow; small waves are short and fast. One sine wave always looks fake.
- **Deep-water speed:** angular speed `ω = sqrt(9.81 · k)`, where `k = 2π / wavelength`. Long waves travel faster than short ones; that's what makes water feel real.
- **Directions:** spread them ±45° around the wind direction, so crests don't form neat parallel stripes.
- **Calm water:** small amplitudes, mostly long waves, highlights as thin broken lines. **Storm:** large amplitudes, sharp crests.

### 1.2 Sharp crests (Gerstner / trochoidal waves)
For rough water, move points sideways as well as up and down:
`x = x0 − Q·A·sin(θ)`, `y = −A·cos(θ)`, where `θ = k·x0 − ω·t + phase`, steepness `Q` 0.5–0.85.
This gives pointed crests and wide flat troughs, like real waves. `Q` too high makes loops (breaking-wave glitches), so clamp it.

### 1.3 Perspective on water
- Wave marks get **bigger, thicker and farther apart toward the camera** and tiny and dense toward the horizon.
- The water color shifts from **sky-colored at the horizon** (reflection) to **deeper and darker near the camera**.
- Wave motion near the camera is visually faster (more pixels per second) than at the horizon.

### 1.4 Light on water
- **Highlights** only on crests facing the light source.
- **Sun/moon glitter column:** many short horizontal strokes under the light, each twinkling on its own cycle, widening toward the camera.
- **Reflections:** a mirrored copy of what's above the waterline, darker and bluer, with each horizontal row shifted by moving sine waves (wobble grows toward the camera). Calm water has a clear reflection; wind breaks it up.

### 1.5 Things in water
- A boat or floating object follows the **surface height (heave)** and **surface slope (pitch/roll)** at its position, through a **spring-damper** so it has weight and lags slightly: heavy boats move slowly and smoothly, small objects bob quickly.
- **The waterline cuts across the object**, so it sits *in* the water, not on top. Draw a light foam or highlight line where the object meets the water.
- **Ripples:** concentric rings that expand, get thinner and fade over 1.5–2.5 s, squashed into ellipses by perspective (height ≈ 0.2–0.3 × width). Several rings per event, spaced ~0.2 s apart.
- **Splash:** droplets thrown up then pulled down by gravity (parabolas), plus a white crown and ripples afterward.
- **Rivers:** surface streaks drift downstream, faster in the middle and near the camera; ripple rings drift with the current.

### 1.6 Storm extras
- **Foam** clusters on crest tops, plus streaks on the wave faces.
- **Spray** particles leave crest tops in the wind direction, decelerate, fall with gravity and fade within ~1 s.
- **Rain:** many thin streaks at the wind angle, falling fast, with varied lengths and speeds, 30–50% opacity.
- **Lightning:** 1–2 frames of a bright bolt and a near-white flash, then the flash decays exponentially over ~0.5 s, lighting the wave tops. Thunder follows (audio) 0.5–3 s later depending on distance.
- **Camera:** slight continuous shake, stronger on wave impacts and lightning.

## 2. Wind and sway

### 2.1 Wind is a moving field, not a global sine
- Base wind = a slow-varying value (a few overlapping slow sines).
- **Gusts travel across the scene** (a moving bump in wind strength). Objects react **when the gust reaches their position**, so a gust visibly rolls through grass from one side to the other. This is the single biggest realism upgrade.
- Wind direction should match everything: clouds, smoke, rain angle, cloth, hair, robes, leaves.

### 2.2 Everything that sways is a spring
For each swaying thing: `acceleration = −stiffness · (angle − wind_target) − damping · velocity`, stepped with small time steps (4 substeps per frame).
- **Heavy / stiff** (tree trunk, a large banner pole, a person's body): low response, slow, small amplitude.
- **Light / flexible** (leaves, grass tips, hair, cloth edges, flames): fast, larger amplitude, more flutter.
- Springs naturally give **overshoot and settling** after a gust, which reads as real weight.
- Give each blade, branch and leaf a **slightly different stiffness and phase** so nothing moves in perfect sync.

### 2.3 Hierarchy (motion builds from base to tip)
- **Trees:** trunk sways a little at the bottom → branches inherit the trunk motion plus their own lag → leaf clumps add small, fast flutter. Higher parts move more.
- **Grass:** bend each blade as a curve. The root stays fixed, the bend increases toward the tip, and the tip lags behind.
- **Cloth / flags / robes / hair:** a wave travels from the attached edge to the free edge, with amplitude growing toward the free end. Stronger wind = faster wave, cloth stretches out flatter. Weak wind = it droops with gravity. Shade the folds (lighter where the cloth faces the light).
- **Flames:** flicker in height and lean with the air; candle flames are calm indoors and gutter during drafts or gusts.
- **Smoke / incense:** rises, slows, spreads and drifts with the air, swirling slightly, fading as it widens.

### 2.4 Secondary motion on characters
- Hair, beard ends, robe hems, sleeves, veils, prayer ropes and hanging lamps follow the character's movement with a delay and overshoot (springs), and react to scene wind.
- Indoors: almost no wind. Only tiny movements from walking past and from candle flames.

## 3. QA checklist for nature motion
- [ ] Water uses several waves with different directions and the deep-water speed relation; there are no single-sine oceans.
- [ ] Perspective spacing on water; highlights only on lit crests; reflections darker and wobbling.
- [ ] Floating objects follow height + slope through a spring and sit in the water with a waterline.
- [ ] Gusts travel across the scene; things react when the gust reaches them.
- [ ] Heavy things slow and small, light things fast and big; nothing moves in perfect sync.
- [ ] Cloth waves travel to the free edge and grow there; hair and robes have follow-through.
- [ ] Wind direction is consistent across clouds, rain, smoke, cloth and leaves.
