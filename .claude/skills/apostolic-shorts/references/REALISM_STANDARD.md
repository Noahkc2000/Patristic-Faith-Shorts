# REALISM STANDARD — real places, real physics, real walking (owner, 2026-12-07, fig tree v2)

The owner's review of the fig tree video (v1), in his words: "always make the background accurate in each scene … i want the
backgrounds to always be there and be somewhat noticeable and detailed and filled in", "add the physics of objects moving or
the camera moving past objects accurately … if you were in a car you would see grass move past at the car's speed", "make
walking realistic … no swaying side to side", "make temples look good … no more cartoon animations for objects that i know you
can easily make detailed the first time", "use the precise physics skill", "fix Jesus's hair … obviously how his hair is
depicted", "Jesus doesn't even look angry. he's not flipping tables, objects are falling through each other", "add more
textures … render things with depth", "focus on color", "trees … various different sizes, not copy and paste",
"actually do your research".

This file is the standard for EVERY Christian-channel video from now on. It wins over older 2D-background habits.

## 1. Every shot happens in a REAL, DETAILED place
- (2026-12-24: REPLACED: stylized toon 3D sets with painted light win, 2026-12-08 and 2026-12-09, docs/RULES_CURRENT.md "Backgrounds: look". The rest of this section stands: real detailed places, one camera, filled space, right history.)
- **Backgrounds are Blender plates by default** (Cycles, AgX Medium High Contrast, HDRI sky, Poly Haven scans). Code-drawn SVG
  backgrounds only for diagrams, maps and deliberate stylised beats (a split screen's frame, a counter). Never a flat colour
  band, an empty court, a "box" temple or a void behind a character.
- **One camera for everything in a shot**: the plate's camera. Characters stand on measured ground: anchors from Blender
  (`fp.anchors`, px + px-per-metre), any other spot via `groundScale(plate, y)` (straight-line perspective fit). Never guess a
  scale by eye. Props that move are rendered in the SAME camera as RGBA layers (holdout + shadow catcher) so occlusion and
  contact shadows are correct.
- **Fill the space**: people (crowds sized by the ground fit, walking/talking), stalls, baskets, jars, straw, dust, birds;
  outdoors: terraces, dry-stone walls, field stones, grass + wildflowers, shrubs, varied olives/carobs/cypresses, a city or
  hills in haze. Every background has at least 4 value-separated depth bands and something alive.
- **Historically right** (src/lore/): Herod's Temple = white/cream limestone with gilded details, the porch 100 cubits, the
  Royal Stoa's 162 columns (4 rows), Herodian ashlar with drafted margins and a raised boss; Solomon's Temple from 1 Kings 6–7
  (porch, side chambers, Jachin and Boaz, the bronze Sea, cedar). Burning = soot rising from the windows and roof line, glow
  from inside, smoke columns lit from below — on the DETAILED model, never a cartoon outline.

## 2. Camera-motion physics (parallax)
- A moving camera sees near things stream past FAST and far things crawl: screen shift ∝ 1/distance
  (`parallaxShift` in PhysicsEngine). For tracking shots render ONE plate as depth slices (`depth_layers()` in
  fig_plates_land.py: near < 6 m, mid < 30 m, slope < 160 m, far) and give each a depth = focusDistance / distance
  (e.g. 2.0 · 1.0 · 0.5 · 0.12). Render tracking plates WIDER than the frame (1440 × 1920, sensor fit vertical) so fast layers
  never show an edge. Characters ride the layer they stand in.
- Zoom ≠ dolly: a punch-in scales every layer equally; only a moving camera creates parallax.

## 3. Walking
- `walking` + `walkSpeed` on the rig = planted stance foot, 2 hip bobs per stride, arms opposite the legs, a steady lean,
  NO side-to-side rocking. Move the figure on screen at exactly walkSpeed × scale px/s (`walkTravel`): for a real 1.3 m/s,
  walkSpeed = 1.3 × 740 / height_m rig units per second. Feet never slide.

## 4. Objects obey physics (Bullet for anything that falls, tips, crashes or scatters)
- Tables flipping, walls and temples collapsing, coins spilling: a **Blender rigid-body simulation** rendered in the plate's
  camera (fig_table_flip.py, fig_wall_collapse.py, fig_temple_fall.py are the models). Real masses (oak table ~28 kg; a silver
  shekel 14 g, r 1.1 cm; a Herodian block ~2,500 kg/m³), friction ~0.6–0.9, restitution wood 0.3 / stone 0.08.
- Lessons: Bullet uses the ORIGIN as the centre of mass — move it into the body (a table ~0.62 of its height). Drive an object
  by a kinematic pivot heave and release (Blender 5 keeps the velocity on release); never push with a box inside a convex hull.
  Step the simulation one frame at a time (skipping frames breaks the cache). Check the motion stays IN FRAME (project the
  track to pixels) before the long render.
- Stage the action so the important body is SEEN: Christ heaves the table TOWARD the camera from behind it (face visible,
  coins spraying at the lens), not sideways at the frame edge.
- 2D characters' hands follow the simulated object (a pixel track per frame, converted to rig coordinates).
- Impacts: camera shake 3–6 px over 5 frames; birds burst with real flight (`flight` banking, `wingFlap`).

## 5. Holy anger reads as anger (and stays holy)
- Christ cleansing the Temple: `righteousAnger` with `holy` = level lowered brows, firm closed mouth, steady eyes, upright,
  strong effort pose — clearly angry, never a snarl. He must physically DO the action (both hands on the table, anticipation dip,
  heave, follow-through), not stand near a table that tips by itself.

## 6. Christ's look (icons + every popular depiction)
- Centre-parted, slightly waved hair falling EVENLY on both sides to the shoulders (`hairVariant: 'even'`), full beard,
  red chiton + blue himation. Never one side longer than the other.

## 7. Texture, depth and colour
- Every surface has a scan texture (rock, marble, plaster, wood, cloth, ground) — no flat fills on objects that could be real.
- Depth: DOF (35–85 mm, f/2.8–8), aerial haze toward the sky colour, contact shadows, rim light from the key.
- Colour: AgX MHC in Blender, then a per-shot grade (`<Grade>`: saturation ~1.06–1.12, contrast ~1.04–1.08, vignette), warm
  key / cool fill, colour script planned per video. Grey dawn = desaturate a little, never to grey mush.

## 8. Trees and vegetation
- Each tree grown from its own seed with its own size (fk.tree kinds: fig, olive, carob, cypress); groves = 5+ distinct
  prototypes, random yaw/scale 0.7–1.35; never one tree copy-pasted. Hero trees: real leaf textures, bark scans, wither/dead
  states for the story.
- Memory: convert grove prototype CURVES to MESHES before copying (curves re-tessellate per copy: 500 trees blew 10 GB); avoid
  scans over ~300 k faces for scattering (coast_land_rocks_02 = 1.3 M faces); cap render textures at 2K for 1080p plates.

## 8b. Pipeline traps found on fig tree v2 (check every time)
- **Camera heights are ABOVE THE GROUND UNDER THE CAMERA** (`ground_of(land, x, y)`), never absolute z: the land sits ~1.85 m
  below zero, so an absolute 0.55 m "low" camera was 2.4 m up aiming over the tree, and using the TREE's ground put the camera
  inside the hillside. Keep grass/props out of a 1.8 m circle round a low camera (`keep_clear`).
- **Transparent layers must be SAVED as RGBA** (`render_still` now sets `color_mode='RGBA'` when `film_transparent`): the
  table-flip and wall frames first came out RGB with a black background. Open one frame and check its mode before a long run.
- **Leaves**: real silhouettes (fig = 3–5 ROUND-tipped obovate lobes, cordate base, low-contrast pale veins — never white vein
  lines or flat fills; `tools/make_fig_leaves.py`), and every leaf card is a cupped, sagging 3 × 3 surface, never a flat quad.
- **Temples**: every built wall gets Herodian blocks with drafted margins (`herodian_blocks` shader), a cornice, a string
  course and pilasters; the sanctuary porch frame and inner walls gold, the veil (blue/scarlet/purple/linen) before the doors.
- **Markets**: awnings on poles, storage jars, baskets and buckets round every stall — a court is never an empty showroom.
  Put stalls INSIDE the lens's view (work out the frame width at that distance: width ≈ 2·d·tan(hFOV/2); lens 30 on a
  portrait frame ≈ ±18.6°) — v2's "near" stalls were all outside the frame.
- **Fig leaves, round 2**: round lobe tips read as CLOVER. Lobes are elongated (≈1.45× longer than wide), the margin wavy and
  bluntly toothed, the middle lobe with two small side lobules. Check a leaf sheet before any tree render.
- **Fire** = a Principled Volume in WORLD-METRE noise (tongues ≈ 2.5 m wide, 9 m tall; box-relative coords gave 2–3 milky blobs),
  noise contrast ×1.5, base ON the roof (not inside it), emission ≈ 3 (≥ 6 clips to white in AgX), blackbody 800–1650 K, a soot
  rim. Render it as LIGHT OVER BLACK (film not transparent, world strength 0, everything else holdout) and add it in Remotion
  with `<Seq … screen />` (mix-blend-mode screen). A transparent PNG un-premultiplies thin glowing volume (alpha ≈ 0.05)
  and turns flames into pink steam.
- **Glowing doors/windows**: emission 1.5–2.6, never 6+ (AgX turns big emissive areas into flat white panels). A doorway is a
  real opening with depth (porch walls, inner door, a light inside), never a glowing rectangle on a wall.
- **Burning places**: the sky is smoke (a big volume over the whole view, lit from below), the floor has charred beams with
  embers in PATCHES (noise-masked cracks — every crack glowing reads as cartoon lava tiles), scorch decals, knocked-over jars.
- **Bronze/metal**: tarnish mottling + roughness variation; cast details (lathe-turned capitals, chequer nets, pomegranates
  with crowns — 1 Kings 7). A smooth uniform metal tube reads as plastic.
- **Columns** get veined marble + drum joints + dust/grime at the foot (`grime_base`); stoa ceilings are carved coffers
  (`coffers()`, Josephus Ant. 15.11.5) — never a flat plaster slab. Check roofs for sky gaps between aisles and nave.
- **Distant land in shadow** (valley floors beyond a brow) reads as a grey asphalt band: break it with dense groves; ray-cast
  from the camera to find what a band actually is before guessing.
- **Disk**: every Remotion bundle copies all of public/ (the sound library!) to /tmp — `tools/stills.mjs` now deletes it;
  any script that calls `bundle()` must do the same. A full disk silently breaks renders.

## 9. Research first
- Before modelling a place or object: read src/lore/, look at reference photos/reconstructions (Holyland Model of Jerusalem,
  Herodian street stones at the Western Wall, Royal Stoa reconstructions), note dimensions from the sources, then build.

## 10. QA additions
- Full-size stills of every plate + composite; check feet on the ground, scale vs neighbours, no hand floating off a gripped
  object, nothing passing through anything, the simulated action inside the frame, parallax layers never showing an edge.
