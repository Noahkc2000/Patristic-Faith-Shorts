# Visual research behind the FX kit (src/fx) — 2026-12-06

What real light, weather, water and stone do, written down so the code is built on facts rather than guesses.
Each section ends with **→ in code**, which says where the kit uses it. How to use the kit: `docs/FX_KIT.md`.

## §1. Sky colour and time of day
- The sky is blue because air scatters short (blue) wavelengths far more than red (Rayleigh scattering, ∝ 1/λ⁴). Near the
  horizon the light passes through much more air, so the sky gets paler and whiter there. At sunrise and sunset the direct
  light has lost most of its blue, so the low sky and the sun turn orange and red.
- Around the sun there is a bright white-yellow glow from larger particles (Mie scattering). It is strongest close to the
  sun and fades quickly.
- **Golden hour** (sun low, roughly the first and last hour of daylight) gives warm, low, long-shadow light. **Blue hour**
  (sun just below the horizon) gives a deep blue sky, no direct shadows, and warm artificial lights stand out.
- Storm and overcast skies are low-contrast and grey-blue, with the brightest part near the horizon where the cloud
  thins. Shadows go soft or vanish.
- **→ in code:** `SKY` palettes (8 times of day) and `TimeSky` (zenith → mid → horizon gradient, a Mie glow around the sun,
  a pale horizon band, stars only at night and blue hour). The video's colour script (CLAUDE.md §8) picks a time of day per
  section.

## §2. Clouds
- Cumulus clouds have **flat bases** (the condensation level is one height) and **lumpy, sunlit tops**. They are lit from
  the sun's side, with shaded undersides. Far clouds are smaller, flatter, closer together and lower on the screen
  (perspective), and they take on the horizon colour.
- Storm clouds (nimbostratus/cumulonimbus) are soft-edged, dark-based and textured with darker and lighter patches. Rain
  shafts hang below them.
- Clouds drift slowly. Nearer clouds move faster across the screen than far ones (parallax).
- **→ in code:** `CloudBank` clips a flat base under a union of puffs. It uses three tones (shade/mid/lit) facing `sunX`,
  plus a crown highlight, `depth` for perspective and haze, `wind` drift, and a soft blur for storm and overcast.

## §3. Atmospheric (aerial) perspective and mountains
- Things farther away lose contrast and shift toward the sky's colour. The loss grows exponentially with distance
  (Koschmieder's law: apparent contrast ≈ C₀·e^(−σ·d)). Far ridges are therefore pale and bluish, near ridges are dark and
  saturated. Several stacked ridges with steadily paler tones are what make a landscape read as deep.
- Real mountain profiles are rough at every scale (fractal). They have sharp, eroded ridgelines with peaks and saddles,
  not smooth sine bumps. Faces turned toward the sun are lit; the others are in shadow. The boundary runs DIAGONALLY down
  from each peak, following ridges and gullies.
- Snow sits above a ragged line and lingers in gullies. Valley mist lies in the low ground between ridges.
- **→ in code:** `atmos(col, haze, d)` uses `1 − e^(−k·d)`. `fbm1` (fractional Brownian motion) shapes the profile and
  `ridged1` gives sharp crests. `Ridges` = envelope × ridged noise, with diagonal shadow facets from the prominent peaks, a
  ragged snow line on the far layers, rim light on the near layers and gradient valley mist.

## §4. Water brightness — why far water is bright and near water is dark (Fresnel)
- How much light a water surface reflects depends on the viewing angle. Looking straight down, water reflects only about
  **2 %** (you see into the water: its own deep colour, the bottom in shallows). At grazing angles near the horizon it
  reflects almost **100 %** of the sky. Schlick's approximation: F = F₀ + (1 − F₀)(1 − cos θ)⁵, with F₀ ≈ 0.02 for water.
- Result in a picture: a lake is a bright mirror of the horizon sky at the far edge and gets darker and more see-through
  toward the camera. A uniform blue water band is the most common sign of fake water.
- Waves seen in perspective get bigger, thicker and farther apart toward the camera. Reflections in water are a little
  DARKER than the real thing, broken into horizontal wobbling strips, and stretched vertically.
- The sun makes a **glitter path**: a column of sparkles from the sun straight down to the viewer, narrow far away and
  wider up close, made of the wave facets that happen to tilt toward the eye.
- **→ in code:** `fresnelWater(grazing)` (Schlick); `FresnelWater` (48 rows, each row's sky/deep mix comes from its true
  viewing angle, perspective wave marks and a glitter column); `WaterReflection` (mirrored, darker, wobbled). For storms,
  harbours and boats, use the Python nature engine `engine/water.py` (Gerstner waves, floaters on springs).

## §5. Period architecture (1st-century Judea, Roman and Byzantine East)
- **Herodian ashlar** (Herod's Temple Mount, 1st c. BC–AD 70; visible today in the Western Wall): large pale limestone
  blocks laid in level courses without mortar. Each stone has a flat raised **boss** framed by a narrow recessed **drafted
  margin** (roughly 5–10 % of the stone's height). In side light the margin shows a thin bright line on the edge facing the
  light and a thin shadow on the other. Courses step back slightly as they rise.
- **Roman ashlar**: plain dressed blocks with tight joints. **Rubble**: rough uneven stones in mortar, for houses and field
  walls.
- **Columns**: the shaft swells slightly about a third of the way up and tapers toward the top (**entasis**, ~0.85 of the
  base diameter). Flutes appear to crowd together toward the edges because they wrap a cylinder. Shading runs lit side →
  core shadow → a little reflected light at the far edge. Orders: Doric (plain cushion capital), Ionic (scroll volutes),
  Corinthian (acanthus leaves). Byzantine churches use round arches on columns or piers.
- **Arches**: wedge-shaped **voussoirs** radiate from the arch's centre, with a larger keystone at the top. Imposts sit at
  the springing, and the underside (soffit) is in shade.
- **Roman roofs**: flat **tegulae** (pan tiles) with half-round **imbrices** covering the joints, each row overlapping the
  row below. 1st-century Judean houses have **flat roofs** with parapets (Deut 22:8), not tiles. Tiles are for Roman and
  Byzantine buildings.
- Dirt and weathering gather at the foot of walls and under ledges. Chips happen at corners.
- **→ in code:** `AshlarWall` ('herodian' | 'roman' | 'rubble', with grime, chips, and the plaster/grime textures from
  `Tex.tsx`), `Column` (entasis, flutes, shading, three orders), `Arch`, `RoofTiles`. One light direction per scene
  (`light`). Outlines are thinner than characters'.

## §6. Rain
- Raindrops fall at about **9 m/s** (terminal speed of 2–5 mm drops; small drizzle drops fall much slower). In a 1/30 s
  video frame a drop moves about 0.3 m, so it reads as a **streak**, not a dot. Near streaks are long, thick and blurred;
  far ones are short, thin and faint. Very far rain becomes a grey veil that lowers contrast.
- Rain is only visible where it is lit against something darker. Drops near a lamp or BACKLIT against a light source
  glow. Drops in front of a bright sky look darker or vanish. Wind slants every layer the same way.
- On the ground: small **splashes** (a crown and a ripple ring) and wet surfaces. Puddles reflect the scene (darker, a
  little bluer, broken up by ripples). Wet roads stretch every light into a long **vertical pillar** of reflection.
- **→ in code:** `Rain` (3–4 depth layers, a common wind slant, blur on near layers, brighter drops inside `light`),
  `Splashes`, `Puddle` (redraw the scene inside it, mirrored and darkened, with ripples), `WetPillar`, `WetSheen`. For rain
  in front of AND behind a character, draw two Rain layers around them.

## §7. Lightning
- A cloud-to-ground flash is usually 3–4 **return strokes** down the same channel, tens of milliseconds apart. Each one
  is a bright pulse that fades in a few tens of ms. The whole flash lasts about 0.2–0.5 s and flickers. Thunder comes
  later, about 3 s per km of distance.
- The channel is jagged at every scale, with side branches that fade toward their ends. It lights the whole cloud base
  and the landscape for an instant, throwing hard, short shadows.
- **→ in code:** `Lightning` (midpoint-displacement bolt with branches), `lightningLevel(t, at)` (4 strokes with
  exponential decay, so the flicker is right), `LightningFlash` (a neutral white overlay, so skin hue never changes:
  CLAUDE.md §7 skin-hue protection). Time a thunder SFX by the bolt's distance (or a short delay), not on the same frame.

## §8. Fog, smoke, light shafts and bloom
- **Fog** is depth made visible: far things fade to the fog colour fastest (§3). Ground fog lies in low places and thins
  upward. **Smoke** rises in a narrow column, widens, slows, and is bent by the wind. It is lighter where lit.
- **Light shafts** (crepuscular rays) appear only where light crosses dusty or hazy air in shadow (a window into a dark
  room, sun through clouds). The beam is the shape of the opening carried along the light direction. Dust motes sparkle
  only inside the beam.
- **Bloom** is the camera and eye glow around very bright sources (flames, lamps, the sun). It belongs only to light
  sources, never to faces or whole scenes (a glow over everything reads as hazy, which the owner has rejected).
- **→ in code:** `Fog`, `GroundFog`, `Smoke`, `Embers`, `LightShafts` (convex hull of the window carried along `dx,dy`,
  with dust clipped inside), `Bloom` (wrap only the light source).

## Sources
- Rayleigh scattering: https://en.wikipedia.org/wiki/Rayleigh_scattering · Mie scattering: https://en.wikipedia.org/wiki/Mie_scattering
- Golden hour: https://en.wikipedia.org/wiki/Golden_hour_(photography) · Blue hour: https://en.wikipedia.org/wiki/Blue_hour
- Aerial perspective: https://en.wikipedia.org/wiki/Aerial_perspective · Koschmieder's law (visibility): https://en.wikipedia.org/wiki/Visibility
- Fractal noise for terrain (fBm): Inigo Quilez, https://iquilezles.org/articles/fbm/ · Ebert, Musgrave et al., *Texturing & Modeling: A Procedural Approach* (ridged multifractal terrain)
- Schlick's approximation (Fresnel): https://en.wikipedia.org/wiki/Schlick%27s_approximation · Glitter path: https://en.wikipedia.org/wiki/Glitter_path
- Raindrop sizes and speeds: https://en.wikipedia.org/wiki/Rain · Gunn & Kinzer (1949), "The terminal velocity of fall for water droplets in stagnant air", *J. Meteorology* 6
- Rain streak rendering: Garg & Nayar, "Photorealistic Rendering of Rain Streaks" (SIGGRAPH 2006), https://www.cs.columbia.edu/CAVE/projects/rain_ren/
- Lightning (return strokes, duration): https://en.wikipedia.org/wiki/Lightning · NOAA NSSL: https://www.nssl.noaa.gov/education/svrwx101/lightning/
- Crepuscular rays: https://en.wikipedia.org/wiki/Crepuscular_rays
- Ashlar and Herodian masonry: https://en.wikipedia.org/wiki/Ashlar · https://en.wikipedia.org/wiki/Western_Wall
- Entasis: https://en.wikipedia.org/wiki/Entasis · Classical orders: https://en.wikipedia.org/wiki/Classical_order · Voussoir: https://en.wikipedia.org/wiki/Voussoir
- Roman roof tiles: https://en.wikipedia.org/wiki/Imbrex_and_tegula · Flat roofs with parapets: Deuteronomy 22:8
