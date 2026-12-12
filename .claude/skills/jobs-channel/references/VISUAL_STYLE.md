# VISUAL STYLE — sets, light, shadows, depth, colour

## 1. Two build paths (choose per Short; default A)
- **A. Layered 2D "storybook diorama"** — 4–6 painted vector layers (sky, far land, mid set, action ground, foreground
  frame) with real parallax from one camera. Fast to build, matches the character style exactly.
- **B. Stylized toon 3D set** (`src/engine/Stylized3DEnvironment.tsx`, ink edges, one warm key, fog) with the 2D
  characters standing on the 3D floor — for interiors and big camera moves (orbits, dolly through a barn). Render needs
  `--gl=swangle` in the cloud. Blender only for baked hero props (`tools/blender_bake.py` → `<GLTFProp>`).

## 2. Every set, every time
1. **Research the place and hour** (a hill farm at dawn, a warehouse at 6 a.m., a kitchen at night): what is really there.
2. **Value plan**: 3–4 big value masses; the focal character is the strongest contrast (squint test
   `python3 tools/qa_values.py still.png` — focal contrast ≥ 35).
3. **One motivated key light** (sun, window, lamp, screen glow) + bounce + coloured ambient + a rim on the characters from
   the key side (load the shared `painted-light` skill: warm light / cool coloured shadows, colour-by-distance fog).
4. **Contact shadow under every foot/hoof/object** + a cast shadow in the key's direction; nothing floats.
5. **Depth**: foreground framing element in wide shots (a fence post, a leaf, a door edge), haze toward the sky on far
   layers, detail densest at the focal point (load `scene-detail`: mountains never pyramids, trees never broccoli,
   plants attached to stems, buildings on bases).
6. **One living element per shot** (smoke, grass in wind, a flickering lamp, a moth, clouds, rain) — `src/fx/` tools.
7. **Texture**: soft paper grain inside fills (2–3 %), a few brush marks on large walls/ground; never noisy photo textures.
8. **Fill the frame with what belongs** (a farm has a water trough, tools, chickens, mud; an office has cables, mugs, a
   plant) — never empty walls, never clutter behind faces or captions.

## 3. Colour script (plan it per Short, write it as one line before building)
Fable calm (warm, honey, olive) → growing blind spot (desaturating, light lowering) → consequence (cool, dusk or night,
one warm accent) → mirror section (modern, cleaner, cooler neutrals with mint/honey accents) → callback (the fable's
warmth returns or the fable's night returns, matching the loop frame). Saturation hierarchy: backgrounds ≤ 45 %, focal
character/prop 70–90 % (`muted`/`vivid`, `<FocusVignette/>` from `src/engine/ViewerFocus.tsx`).

## 4. Composition
Rule of thirds by default; the action stays in y 20–60 % of the frame; nothing important in the bottom 22 % or the right
15 % (YouTube buttons); eyes on close-ups at y 28–38 % so the face never sits under the caption band.

## 5. Modern mirror scenes
Same characters and line style, cleaner light (window daylight, monitor glow), real modern objects with OBJECT CARDS
(`object-truth` skill): badge readers, laptops, washing machines, phones with readable UI. UI inserts are drawn crisp
(vector), max 2 per Short, readable in 1 second (≤ 12 words on the screen).
