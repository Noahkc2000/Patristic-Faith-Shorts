# FX KIT — skies, weather, water, light and stone (src/fx) — 2026-12-06

> **SHARED BY BOTH CHANNELS (owner, 2026-12-07).** Christian videos AND Stickman videos (captain, Pig War) use this kit.
> Add new props/options freely, but never change what an existing component draws by default — that would silently change
> finished videos on the other channel. Background rule changes apply only to the videos or channel the owner names.

A reusable kit of Remotion SVG components for richer backgrounds. It is deterministic (it always draws the same thing for
the same `t`, in seconds), so every render matches. The research behind every choice is in `docs/research/VISUAL_RESEARCH.md`.
Test scenes are in `src/fx/FXLab.tsx`, as the compositions **FXStorm, FXDawn, FXInterior and FXCity** (5 s each).

```bash
npx remotion still FXStorm out/fx/FXStorm.png --frame=31 --log=error
```

```bash
npx remotion render FXStorm out/fx/storm_test.mp4 --frames=0-149 --scale=0.5 --concurrency=4
```

All coordinates are in the 1080 × 1920 frame. Every component takes `t` (seconds) where something moves: pass
`const t = frame / fps`.

## Modules

| File | What's in it |
|---|---|
| `noise.ts` | `rnd`, `noise1`, `fbm1` (natural roughness), `ridged1` (sharp crests), `mixc`/`shadec` (colour mix and darken), `atmos(col, haze, d)` (distance haze), `fresnelWater(grazing)`, `easeInOut`, `clamp01` |
| `Sky.tsx` | `SKY[tod]` palettes for night, blueHour, dawn, golden, day, sunset, storm and overcast · `TimeSky` · `CloudBank` · `Ridges` |
| `Weather.tsx` | `Rain`, `Splashes`, `Puddle`, `WetPillar`, `WetSheen`, `Lightning`, `lightningLevel`, `LightningFlash`, `Fog`, `GroundFog`, `Snow`, `Smoke`, `Embers`, `LightShafts`, `Bloom` |
| `Water.tsx` | `FresnelWater` (a lake or calm sea with correct brightness), `WaterReflection` |
| `Architecture.tsx` | `AshlarWall` ('herodian', 'roman' or 'rubble'), `Column` (doric, ionic or corinthian), `Arch`, `RoofTiles` |

## Draw order (back → front)
1. `TimeSky`
2. far `CloudBank` (`depth` ≈ 0.6–0.8)
3. near `CloudBank`
4. `Lightning` (it stays in the sky, BEHIND the land)
5. `Ridges`
6. `Fog` (between the ridge layers)
7. water (`FresnelWater` + `WaterReflection`)
8. ground and buildings
9. far `Rain` layers
10. characters
11. `Puddle` / `WetPillar` / `Splashes`
12. `GroundFog`
13. near `Rain` layers
14. `Shade` (hue-neutral darkness)
15. `LightningFlash`
16. captions

## Components, with the props that matter

**TimeSky** `{tod, t, horizon, sunX, sunY, sunR, moon}`: the sky gradient, the sun glow, a pale horizon band, and stars at
night and blue hour. Match `horizon` to where your land starts.

**CloudBank** `{tod, t, y, n, s, sunX, wind, depth, seed, o, soft}`
- Clouds with flat bases, lit on the `sunX` side.
- `depth` 0 = near (big, crisp); 1 = far (small, hazy).
- `wind` = drift in px/s; use slower values for farther banks.
- Storm and overcast are drawn soft automatically.

**Ridges** `{y, layers, amp, spacing, near, haze, sunX, kind, snowLine, dx, scale, rim}`
- Stacked hill or mountain ranges, fading into `haze` with distance.
- `kind="mountains"` gives sharp crests with diagonal shadow faces.
- `snowLine` 0.2–0.3 adds snow on the far peaks.
- `dx` = horizontal shift, for parallax camera moves.
- Use the scene's `SKY[tod].horizon` as `haze`.

**Rain** `{t, amount, wind, layers, color, light, speed, o, y0, y1}`
- `amount` 0.5 = light, 1 = steady, 2.5 = downpour.
- `wind` = slant in degrees.
- `light={{x, y, r}}` makes the drops glow near a lamp.
- For depth, draw `layers={2}` BEHIND the characters and a near layer (`layers={4}`, a higher `amount`) IN FRONT.

**Splashes** `{t, y0, y1, n}`: crowns and rings on the ground band.

**Puddle** `{d, mirrorY, t, tint, dark, ripples}`
- Pass the SAME scene pieces again as children. They are mirrored about `mirrorY` (the ground line they stand on),
  darkened, tinted blue and wobbled.
- Keep the puddle on flat ground.

**WetPillar** `{x, y, len, w, col}`: the long vertical reflection of a lamp on wet ground, placed under the lamp.

**Lightning** `{t, at, x, yTop, yBottom, seed, width}` + **LightningFlash** `{t, at, strength}`
- Use the same `at` and `seed` for both.
- `lightningLevel(t, at, seed)` returns the 0–1 flash level. Use it to brighten the sky or clouds:
  `opacity={lv * 0.35}`.
- The flash is neutral white (skin hue is protected).
- Thunder SFX comes 0.3–2 s after `at`, not on the same frame.

**Fog** `{t, y, h, n, col, o, speed}`: drifting mist bands. **GroundFog** `{top, bottom, col, o}`: a still layer of
ground mist.

**Smoke** `{t, x, y, height, wind, width, n}`: a lamp or censer thread (thin `width`) or a chimney.
**Embers** `{t, x, y, spread, height, n}`: fire sparks.

**LightShafts** `{t, x, y, w, h, dx, dy, len, o, dust, bars}`
- Window light in a dark room. (x, y, w, h) is the window; (dx, dy) is the light direction.
- `bars` = mullions in the window.
- Always pair it with `Shade` so the room is darker than the beam.

**Bloom** `{r, strength}`: wrap ONLY a light source (a flame, a lantern glass, the sun). Never wrap faces or a whole scene.

**FresnelWater** `{t, tod, yH, yN, sunX, deep, marks, glitter}`
- Far water is a bright mirror and near water is dark.
- Includes perspective wave marks and a sun glitter column under `sunX`.
- Add `WaterReflection {mirrorY: yH, y0: yH, y1}` with the hills or buildings as children.
- For storms, harbours and boats, use `engine/water.py` instead.

**AshlarWall** `{x, y, w, h, style, course, col, light, seed, grime, outline, tex}`
- 'herodian' = Temple Mount blocks with drafted margins (Jerusalem, 1st century).
- 'roman' = plain ashlar.
- 'rubble' = houses and field walls.
- `course` = row height in px.
- `light` = 'left' or 'right'; use ONE direction per scene.

**Column** `{x, yBase, h, d, order, col, light, flutes}`: with entasis, fluting and cylinder shading. **Arch**
`{cx, ySpring, span, thick, n}`: voussoirs and a keystone. **RoofTiles** `{x, y, w, h, rows, col, light}`: Roman
tegula/imbrex rows. Judean 1st-century houses have FLAT roofs: use tiles only for Roman and Byzantine buildings.

## Recipes
- **Storm over ruins** = FXStorm: storm sky + two cloud banks + bolts + hills + a Herodian wall and column + a lantern with
  bloom + a puddle reflecting them + a wet pillar + splashes + ground fog + rain in front + `Shade`.
- **Dawn lake (Galilee)** = FXDawn: dawn sky, a low sun, two cloud banks, mountains with snow (use hills for Galilee), fog,
  Fresnel water with a reflection, and dark reeds framing the bottom.
- **Lamp-lit interior** = FXInterior: a Herodian wall, an arched window, `Shade`, `LightShafts`, a lamp with `Smoke`,
  `Embers` and `Bloom`.
- **Roman city at golden hour** = FXCity: a golden sky, hills, rubble houses with tile roofs, a temple porch with Corinthian
  columns, steps and pavement.

## Rules
- **Skin hue protection** (CLAUDE.md §7): weather only changes BRIGHTNESS on characters. Use `Shade` for darkness and
  `LightningFlash` for flashes; never put a coloured overlay over people.
- **One light direction per scene**: walls, columns, clouds (`sunX`) and ridges (`sunX`) must agree.
- **Keep captions readable**: no bright clouds or the sun right behind the caption band (y ≈ 380–800). Keep lightning out
  of that band too, or dim the caption area.
- **Watch render cost**: blur filters (soft clouds, near rain, fog, bloom) are the slow part. Test on half-size stills first.
- Combine with the existing kits: `src/props/Scenery.tsx` (trees, rocks, birds), `src/components/Tex.tsx` (textures),
  `engine/` (Python water and wind for hero sea shots), and Blender sets for complex 3D rooms.
