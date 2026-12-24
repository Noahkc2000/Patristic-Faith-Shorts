# BLENDER_PRO_PIPELINE.md (v2) — Pro-level 3D package: objects, materials, interiors, lighting, angles, crispness

Permanent standard for **all** 3D work on this channel: any object, any room, any scene. Read with CLAUDE.md, ACTING_AND_ENVIRONMENTS.md, INTERIORS_AND_3D.md and NATURE_MOTION.md. Where they disagree on 3D, **this file wins**.

**The standard: every object must be instantly identifiable, sharp, clean and believable, even small objects, even on a phone.** No pixelated textures, faceted curves, blobby shapes, floating objects or mystery props.

---

## PART 0 — SETUP AND WORKFLOW

### 0.1 Machine and tools
1. Report OS, CPU, RAM, **GPU and VRAM**, free disk. Strong GPU → **Cycles** for finals; weak GPU → **EEVEE** for most shots and Cycles for still backgrounds and hero close-ups.
2. Pin the current **Blender LTS** (record the version in CLAUDE.md). Headless renders: `blender -b file.blend -P script.py -- args`.
3. **BlenderMCP** (third-party, official repo github.com/ahujasid/blender-mcp) for live building and checking with viewport screenshots and Poly Haven downloads. Headless scripts for final renders. Only one instance at a time.
4. Assets: CC0 only (Poly Haven textures/HDRIs/models, Kenney 3D kits, CC0 OpenGameArt). Log each in `LICENSES.md`.

### 0.2 Folder structure

```
blender/
  library/
    props/<category>/<asset>.blend      (categories = Part 2 headings)
    sets/<set>.blend
    materials/master_materials.blend
    lighting/<rig>.blend
    cameras/camera_rigs.blend
  scripts/   build_*.py, render_shot.py, export_camera.py, lookdev_<category>.py, qa_*.py
  renders/   <video>/<shot>/####.png ; lookdev/<category>/<date>/
  LICENSES.md
```

### 0.3 Workflow for every new asset or set (no skipping)
1. **Reference:** describe the real object or room (shape, parts, materials, size, era, region). Collect 3–5 real-world references (CC0/public-domain photos or my uploads) into `assets/reference/3d/<asset>/`, for study only.
2. **Blockout:** simple shapes at real scale, viewed from every planned camera angle. Check silhouette and proportions first.
3. **Model:** full detail following Part 1 rules.
4. **UV and materials:** following Part 3.
5. **Lookdev:** render the asset in its category's lookdev scene (Part 9) with a close-up, medium and wide view.
6. **Self-review** against the checklists, fix, and re-render (up to 3 rounds).
7. **Approve and save** to the library with tags, a thumbnail and notes. Reuse it forever; improve it only when a lesson says so.

---

## PART 1 — UNIVERSAL BUILD STANDARD (applies to every object)

### 1.1 Scale and proportion
- Model in **meters at true real-world size.** Wrong scale breaks lighting, depth of field, physics and believability.
- **Stylized storybook look:** proportions can be slightly exaggerated (chunkier, rounder, simpler), but consistently across the whole channel.
- **Readability scaling:** small hero props that must read on a phone (a coin, a key, a seal, a ring, a cross pendant) may be scaled up 10–25% versus reality, and slightly simplified with bolder shapes. This is a standard animation practice: clarity beats literal size.

### 1.2 Silhouette and shape language
- Every object must be **identifiable from its silhouette alone.** Test by rendering it as a black shape on white at the size it appears in the shot. If you can't tell what it is, exaggerate its defining features (a jug's spout and handle, a book's spine, a lamp's nozzle).
- Shape language: round/soft = friendly and holy; angular = harsh, danger, villainy; vertical = solemn and uplifting.
- Big–medium–small detail hierarchy: every asset has one big form, a few medium features and fine details. No equal-sized busy noise.

### 1.3 Sharp, clean edges (bevels)
- **Every hard edge gets a bevel.** Nothing real has a mathematically sharp edge, and bevels catch the light, which is what makes edges look crisp and real.
- Bevel width ≈ **0.5–2% of the object's smallest dimension** (e.g., 1–3 mm on a book, 5–15 mm on a table, 1–3 cm on a stone step). Make sure the bevel is **at least 1–2 pixels wide in the closest planned shot**; otherwise the highlight disappears.
- Bevel modifier: 2–3 segments, harden normals, limit by angle (~30°), plus a **Weighted Normal** modifier. Hard-surface objects must shade perfectly flat on flat faces with crisp highlights on edges.

### 1.4 Smooth, clean curves (no faceting)
- **Curves must never look polygonal**, at any distance used. Rule: **no visible facet longer than ~4 pixels** along a silhouette in the closest shot.
- Use enough segments on cylinders, spheres, rings and arcs, or Subdivision Surface (render level ≥ 2 for hero props). In Cycles, adaptive subdivision (experimental feature set) for large curved surfaces seen up close (domes, terrain).
- Curve objects (ropes, chains, wires, ornament scrolls) use enough resolution in both path and bevel.
- Check close-ups specifically for faceting on bowls, cups, candles, columns, domes, halo-free head shapes, fruit, coins and wheels.

### 1.5 Topology and normals
- Clean geometry: no n-gons on curved surfaces, no stretched triangles, no overlapping faces, no zero-area faces, **no flipped normals**, applied scale/rotation.
- Origin at the object's natural pivot (base center for objects that stand; hinge for doors; grip point for handheld items).

### 1.6 UVs and texel density
- Every textured object has clean UVs: **no stretching** (checker-test it), seams hidden in natural breaks, consistent scale.
- **Texel density standard:**
  - environment surfaces (walls, floors, terrain): ~1024 px/m
  - furniture and medium props: ~2048 px/m
  - hero props seen in close-up: ~4096 px/m, or procedural shaders that stay sharp at any distance
- **Texture resolution rule:** a texture must have **at least as many pixels as the screen pixels it covers in the closest shot**, ideally 1.5–2×. A 512 px texture on an object filling half a 4K frame is the classic cause of blur and pixelation.

### 1.7 Level of detail by distance
- Close-up / hero: full detail, real geometry for edges, engravings and seams.
- Mid-ground: normal maps for small details, simpler geometry.
- Background: simplified meshes, instances, lower texture resolution (never visibly blurry at its screen size).
- Never spend detail where the camera can't see it; never cut detail where it can.

### 1.8 Grounding and contact
- **Nothing floats.** Objects sit on surfaces with real contact: bases touch, cloth drapes and touches, items lean naturally.
- Contact shadows and ambient occlusion where objects meet surfaces.
- Small arrangement imperfections: slight rotations, offsets, overlaps (books not perfectly aligned, cups slightly turned).

### 1.9 Variation and anti-repetition
- Repeated objects (tiles, bricks, candles, trees, jars, chairs) get random small variations in rotation, scale (±3–8%), tint, wear and texture offset. Use instancing with per-instance random attributes.

---

## PART 2 — OBJECT CATEGORY SPECS

Each category: **build** (geometry), **surface** (materials), **realism cues** (what sells it), **avoid** (common failures).

### 2.1 Architecture and structure
*Walls, floors, ceilings, columns, arches, vaults, domes, stairs, doors, windows, roofs, railings, fences.*
- **Build:** modular kit on a grid (0.25 / 0.5 / 1 m). Walls have real **thickness**, visible at door and window openings. Arches are true semicircles or pointed arches with even voussoirs. Columns have base, shaft and capital. Domes sit on drums or pendentives. Stairs follow real dimensions (rise ~0.17 m, tread ~0.28 m). Doors with frames, hinges and handles. Windows with deep recesses, mullions and sills.
- **Surface:** stone (block pattern, mortar slightly recessed, chips on corners), plaster/whitewash (subtle unevenness, stains near the floor, cracks), brick, timber beams (grain along length), marble (veining, polish where walked), terracotta tiles, mosaic (small tesserae with grout).
- **Realism cues:** bevels on every block and step edge; worn stair centers; dirt where walls meet floors; water stains below windows; soot above lamps; slightly irregular hand-built lines in ancient buildings.
- **Avoid:** paper-thin walls, perfectly clean surfaces, stretched textures on long walls, repeated tiling.

### 2.2 Furniture and woodwork
*Tables, chairs, benches, stools, beds, chests, shelves, cabinets, lecterns, iconostasis woodwork, frames, carts.*
- **Build:** real joinery logic (legs, aprons, rails, stretchers, pegs, mortise lines). Beveled edges. Correct heights (table 0.75 m, seat 0.45 m). Drawers and doors with gaps of a few millimeters.
- **Surface:** wood grain direction follows each board's length; raw wood is rough (0.6–0.8 roughness), oiled or varnished wood is smoother (0.25–0.4) with variation; carved ornament as real geometry in close-ups, displacement or normal in the mid-ground; gilding on carved church woodwork (Part 2.4).
- **Realism cues:** darker, polished wear where hands touch (armrests, table edges); scratches on tabletops; slight warping or unevenness in old pieces; plank seams in tabletops.
- **Avoid:** one plank texture stretched over the whole piece, grain running the wrong way, perfect box shapes.

### 2.3 Books, paper, scrolls, documents, text
*Books, codices, Gospel books, scrolls, letters, parchment, maps, signs, inscriptions.*
- **Build:**
  - Books: beveled cover boards slightly larger than the page block; a rounded spine with raised bands (old books); a page block with a slight curve and an edge texture (fine lines); open books with curved pages fanning from the spine, never flat planes.
  - Scrolls: rolled cylinders with visible layers at the ends, slight unevenness, rollers (umbilicus) with knobs.
  - Loose paper: slightly bent or curled, never perfectly flat.
- **Surface:** leather (roughness 0.4–0.6, scuffs, darker worn corners), cloth bindings (weave + sheen), metal covers and fittings (Part 2.4), gilt page edges (metallic), parchment and papyrus (translucency, fibers, uneven tone, darker edges).
- **Text:** any readable text (inscriptions, book titles, signs, Greek letters, IC XC) is **real geometry or a high-resolution vector-based texture**. It must be spelled correctly and stay crisp at its screen size. Unreadable smudges must never look like failed text.
- **Avoid:** flat rectangular "book bricks," blurry text, pages without thickness.

### 2.4 Metals and ornamental / liturgical objects
*Gold, brass, bronze, silver, iron, copper, pewter: chalices, censers, crosses, candle stands, lamps, coins, keys, jewelry, chains, armor, bells, cookware.*
- **Build:** real thickness and rims (a cup rim is rounded, never razor-thin); engraving, filigree and repoussé as real geometry for close-ups and normal/height in mid-shots; chains as real interlinked links (instanced along a curve); hinges, rivets and seams.
- **Surface** (metallic = 1):
  - polished roughness 0.1–0.25; brushed 0.3–0.45; aged/tarnished 0.4–0.7 with patina in crevices
  - gold: warm yellow-orange with color variation and darker crevices
  - silver: neutral with a slight blue-gray, tarnish in recesses
  - brass/bronze: warmer and darker, verdigris on old outdoor bronze
  - iron: dark, rough, rust in crevices and drips
- **Realism cues:** reflections need something to reflect (a lit environment or HDRI), so metal on a black void looks fake; fingerprints and smudges in roughness; polished high points with darker recesses (cavity masks).
- **Avoid:** flat yellow "plastic gold," uniform roughness, metal with no environment to reflect.

### 2.5 Glass, ceramics and pottery
*Lampadas, bottles, cups, windows, jars, amphorae, bowls, plates, tiles, oil lamps (clay).*
- **Glass:** real thickness (double surface), IOR ~1.45–1.52, colored glass via absorption/volume, rim highlights, slight imperfections (bubbles or waviness in old glass); liquids inside as separate meshes slightly overlapping the glass.
- **Glazed ceramic:** smooth (roughness 0.1–0.2), glaze pooling darker in recesses, painted patterns with slight hand-made irregularity.
- **Unglazed clay / terracotta:** rough (0.7–0.9), warm earthy color variation, fingerprints and throwing rings on wheel-made pots, chips on rims.
- **Shapes:** lathe-style profiles with smooth curves (enough segments; Part 1.4); handles that attach believably with thickness.
- **Avoid:** glass as a flat transparent plane, perfect CG symmetry with no wear, faceted rims.

### 2.6 Fabrics and soft goods
*Clothing, robes, vestments, veils, curtains, altar cloths, flags, rugs, tents, sails, nets, ropes, prayer ropes.*
- **Build:** simulated or sculpted folds that follow gravity and the supports (shoulders, rods, table edges); real thickness (hems, seams); drape over objects with contact. Ropes and prayer ropes as twisted strands or knotted beads along curves.
- **Surface:** fabric weave normal/texture, **sheen** (velvet, silk, satin), roughness 0.7–1.0 for matte cloth; embroidery and woven patterns crisp (high-res texture or geometry for gold thread in close-ups); vestment patterns and crosses aligned with the cut.
- **Realism cues:** folds compress where cloth bunches and stretch where it hangs; slight transparency on thin linen and veils; frayed edges on old cloth; wrinkles where tied or folded.
- **Motion:** cloth simulation or wind-driven deformation (NATURE_MOTION.md §2); follow-through on character costumes.
- **Avoid:** stiff tube-like clothing, folds that ignore gravity, pixelated patterns.

### 2.7 Food and drink
*Bread (including prosphora), fruit, vegetables, fish, meat, cheese, olives, grapes, figs, dates, nuts, eggs, wine, water, oil, honey, soup.*
- **Build:** organic irregular shapes, no two identical (slight asymmetry); bread with scoring cuts, a stamped seal or pattern as real displacement, crust layers and crumb; fruit with stems, leaves and dimples; fish with fins, gill lines and scale patterns; piles arranged with gravity and contact.
- **Surface:**
  - **subsurface scattering** on bread crumb, fruit, grapes, cheese, wax-like and translucent foods (light glowing through is essential)
  - crust/roast color gradients
  - wet speculars on grapes, olives, fish and meat (low roughness 0.15–0.35)
  - dusting (flour, sugar) as small particles or a texture layer
- **Liquids:** correct IOR (water ~1.33, oil ~1.47), a meniscus at container edges, color via absorption, small surface highlights; wine dark red with a glow at the edges when backlit.
- **Realism cues:** crumbs and drips nearby, slight bruises on fruit, steam on hot food (subtle volume or particles), contact shadows on plates and tables.
- **Avoid:** perfect plastic-looking spheres, uniform color, food floating above plates.

### 2.8 Plants, nature and terrain
*Trees (olive, fig, palm, cedar, pine, oak), shrubs, grass, flowers, vines, reeds, rocks, cliffs, sand, soil, snow, water, sky.*
- **Build:** trees with believable branching (thick → thin, angles narrowing toward tips), leaf clusters with variation; olive trees with gnarled twisting trunks and silvery leaves; palms with segmented trunks and arching fronds; grass and flowers scattered with density masks (paths worn bare); rocks with large planes, medium fractures and small chips (never lumpy blobs); terrain with erosion-like shapes.
- **Surface:** bark with deep normal/displacement; leaves with translucency (backlit glow) and color variation; rocks with triplanar textures (no stretching on cliffs) plus moss and dirt in crevices; sand with ripple patterns; wet versus dry zones near water.
- **Motion:** wind sway with hierarchy (NATURE_MOTION.md §2).
- **Avoid:** cloned identical trees, lollipop trees, stretched terrain textures, uniform green.

### 2.9 Light-emitting objects and fire
*Candles, oil lamps, lampadas, lanterns, torches, campfires, chandeliers, braziers, screens, divine light sources.*
- **Build:** a flame shape (a teardrop with an inner bright core and an outer softer layer), the wick, the melting pool on candles, wax drips; oil lamps with nozzle, wick and fill hole; lanterns with frame and glass.
- **Surface:** emissive flame shader with noise-driven animation; a warm color gradient (white-yellow core → orange → faint red edge); the real light comes from a separate small point light (~1800–2000 K for candles) with irregular flicker (±5–8%); bloom/glare in compositing.
- **Realism cues:** light falloff on nearby surfaces, soot above long-burning lamps, glow inside colored glass, heat shimmer above large fires, sparks and embers for fires.
- **Avoid:** emissive objects that don't light their surroundings, perfectly steady flames, flames brighter than the scene can hold (clipped white blobs).

### 2.10 Everyday objects, tools and crafts
*Jars, baskets, nets, buckets, ropes, tools (hammer, saw, chisel, plow, sickle), spindles, looms, writing tools (stylus, quill, reed pen, inkwell), coins, purses, keys, locks, oil jars, millstones, wine presses.*
- **Build:** functional logic (handles where hands go, wear where used); woven baskets and nets as real woven geometry in close-ups (instanced strands) and texture in the distance; tools with correct material per part (wooden handle + iron head + binding).
- **Surface:** per-part materials; wear on contact points (polished handles, dull edges, rust spots).
- **Avoid:** single-material blobs, generic "thing" shapes with no function.

### 2.11 Boats, ships, carts and vehicles
*Fishing boats (Sea of Galilee), sailing ships, rowboats, oxcarts, chariots, wagons; modern cars and bikes for modern scenes.*
- **Build:** hull planking or panels with seams, ribs and gunwales; masts, rigging and sails (cloth); oars; wheels with real spokes and hubs (smooth circles, enough segments); a believable connection between parts (axles, yokes, harness).
- **Surface:** weathered wood with water stains near the waterline, tar, ropes; painted surfaces chipped; metal fittings rusty or brass.
- **Motion:** boats follow water surface height and slope through a spring (NATURE_MOTION.md §1.5); wheels rotate at speed / circumference; carts bounce slightly on rough ground.
- **Avoid:** floating boats with no waterline, wheels sliding without rotating.

### 2.12 Animals (stylized)
*Sheep, lambs, donkeys, camels, fish, doves, birds, lions, dogs, cattle, horses, the "great fish."*
- **Build:** stylized but anatomically believable (correct leg count and joint directions, a recognizable silhouette); fur and wool as stylized clumps (not noisy hair); clear eyes with catchlights.
- **Motion:** correct gait cycles (a walking quadruped moves diagonal leg pairs), breathing, ear and tail secondary motion, birds flapping with a body bob.
- **Avoid:** animals frozen in place, wrong knee directions, unreadable fur noise.

### 2.13 Modern objects (for present-day scenes)
*Phones, laptops, books, cups, cars, street furniture, signs, lamps, modern church furnishings.*
- **Build:** clean manufactured shapes, consistent bevels, panel gaps, real screen bezels; screens as emissive with readable crisp content.
- **Surface:** plastics (roughness 0.3–0.6 with subtle variation), painted metal, glass screens with reflections, fabric seats.
- **Avoid:** brand logos (never use real brands), blurry screen content.

### 2.14 Held props and character contact
- Every held prop has a **grip point** (origin) and is parented to the character's hand, with fingers in front and the thumb behind as appropriate (CLAUDE.md B4). Props are scaled to the hand (book ~ two hand-widths, cup in one hand).
- Props touching characters cast contact shadows and receive the character's shadow.

---

## PART 3 — MATERIALS AND TEXTURES SYSTEM

### 3.1 Master materials
Build a small set of **master shaders** with exposed parameters (base color, color variation, roughness min/max, wear amount, grime amount, normal strength, SSS amount/radius, sheen, metallic). Every asset uses a master shader instance, never a one-off node mess. Masters: Stone, Plaster, Brick, Wood-raw, Wood-finished, Metal (gold/silver/brass/iron presets), Glass, Ceramic-glazed, Clay, Fabric (cotton/linen/wool/velvet/silk presets), Leather, Paper/Parchment, Wax, Bread/Food-SSS, Fruit-SSS, Foliage, Bark, Rock, Sand, Soil, Water, Skin-stylized.

### 3.2 Reference parameter ranges

| Material | Roughness | Notes |
|---|---|---|
| Polished metal | 0.10–0.25 | metallic 1, needs an environment to reflect |
| Brushed / aged metal | 0.30–0.60 | anisotropy optional; patina in crevices |
| Gold leaf / gilding | 0.25–0.45 | color variation, darker recesses |
| Glass / water | 0.00–0.05 | IOR 1.45–1.52 / 1.33 |
| Glazed ceramic | 0.10–0.20 | glaze pooling in recesses |
| Unglazed clay | 0.70–0.90 | warm variation, chips |
| Varnished wood | 0.25–0.40 | wear polish on edges |
| Raw wood | 0.60–0.80 | grain normal |
| Polished marble | 0.10–0.25 | veining, slight SSS |
| Rough stone | 0.60–0.90 | triplanar, cavity dirt |
| Plaster / whitewash | 0.80–0.95 | stains, unevenness |
| Fabric (matte) | 0.70–1.00 | sheen 0.2–0.6 (velvet higher) |
| Leather | 0.40–0.60 | scuffs, darker worn corners |
| Beeswax | 0.35–0.50 | SSS warm, radius ~ a few mm |
| Bread crumb / fruit | 0.40–0.70 / 0.20–0.40 | SSS essential |
| Stylized skin | 0.40–0.55 | soft SSS, warm |

### 3.3 Texture rules
- Use CC0 PBR texture sets (Poly Haven) or procedural shaders. Hero assets: 2K–4K or procedural. Never upscale low-res textures.
- **Anti-tiling:** break up repeats on large surfaces with noise-based blending of two variants, random UV rotation/offset per instance, and decals (stains, cracks, moss).
- **Wear and grime masks** driven by ambient occlusion (dirt in corners and crevices), edge detection (wear and highlights on edges), and height (dust on top surfaces).
- **Color variation:** subtle hue/value noise on every material; nothing is a single flat color.
- **Displacement** only where silhouettes or close-ups need it (stone walls in close-up, bread seals, carved ornament); normal maps elsewhere.
- **Triplanar mapping** for terrain, rocks and cliffs so textures never stretch.

---

## PART 4 — INTERIORS PACKAGE

### 4.1 Universal interior workflow
1. **Floor plan first** (top view with dimensions, entrances, windows, light sources, where characters will stand and where the cameras go).
2. **Blockout** at real scale; test every planned camera.
3. **Modular kit** (walls with thickness, openings, floor, ceiling, trims).
4. **Hero pieces** (iconostasis, altar, hearth, main table, throne).
5. **Set dressing** in three passes: large furniture → medium props → small clutter (with purpose, telling who lives or works there).
6. **Lighting** (Part 5).
7. **Camera coverage** (Part 6).
8. **Lookdev review** from every camera, then save the set to the library.

### 4.2 Interior types: must-haves

| Interior | Must-have elements | Key materials | Light recipe | Signature shots |
|---|---|---|---|---|
| **Orthodox church** | layout per INTERIORS_AND_3D.md §7: iconostasis (correct icon order), dome with Pantocrator, apse, solea, ambo, candle stands, lampadas, chandelier (horos), analogion, kliros; few or no pews | stone, plaster, gilded wood, marble floor, brass, beeswax | dome window shafts + hundreds of candle points + lampada glows, incense haze | doors → iconostasis (one-point), low angle into dome, candle close-up, side pan along iconostasis |
| **Monastery cell / chapel** | icon corner with lampada, bed/bench, desk, books, prayer rope, small deep window | whitewash, rough wood, iron, wax | lampada + candle at night, cool window shaft by day | over-the-shoulder at the icon corner, hands with prayer rope, window silhouette |
| **Ancient Near-Eastern house** | stone/mud-brick walls, beams, flat roof access stairs, niches, oil lamps, jars, mats, low table, loom or millstone | mud plaster, stone, timber, clay, wool | small high windows + oil lamps, warm dust haze | doorway framing, family around a lamp, roof at dusk |
| **Upper room / banquet hall** | long low table or U-shaped triclinium, cushions, lamps, bread, cups, wine jugs, basin and towel | plaster, timber, linen, clay, bronze | many oil lamps, evening window | symmetrical wide (icon-like), table-level close-ups of bread and cup |
| **Temple / basilica / palace** | colonnades, huge doors, steps, curtains/veils, altars, braziers, banners, thrones | marble, gold, bronze, rich fabrics | high windows with strong shafts, braziers | very low wide angles (scale), long symmetrical corridors |
| **Synagogue (1st century)** | benches along walls, central reading platform, scroll niche, lamps | stone, wood, linen | side windows, lamps | reader with scroll, listeners on benches |
| **Workshop / market stall** | workbench, tools on walls, materials, baskets, awnings (market), goods displayed | wood, iron, cloth, clay | open doorway daylight, dust in air | tool close-ups, busy wide shot |
| **Rock-cut tomb / cave** | low entrance, rolling stone, burial bench, chisel marks, linen cloths | rough stone, linen | single source (dawn through entrance, or a lamp) | silhouette at entrance, empty grave cloths close-up |
| **Prison / dungeon** | thick walls, small barred window, chains, straw, bench | rough stone, iron, straw | one cold shaft of light | high angle on a prisoner, light through bars |
| **Ship interior / hold** | curved hull ribs, planks, ropes, cargo, swinging lamp | wet wood, rope, iron | swinging lantern + cracks of daylight | tilted camera for sea motion |
| **Modern home** | sofa, table, shelves, lamps, window, icon corner (Orthodox family), personal clutter | painted walls, wood floor, fabric, glass | window daylight + warm lamps | living-room wide, family at table, phone/book close-ups |
| **Classroom / library / office** | desks, shelves, books, board, windows | wood, paper, painted walls, metal | large windows, overhead soft light | rows of books, a student at a desk |

### 4.3 Interior realism rules
- Every room has **one dominant light story** (e.g., "late afternoon sun through two west windows + a single lamp"), and everything follows it.
- **Depth layers in every shot:** foreground (framing element, out of focus) → subject → background (darker, softer).
- **Corners and undersides are darker** (AO + falloff). Ceilings are darker than walls unless lit from below.
- **Dust and haze** visible in light shafts (subtle).
- **Lived-in evidence:** wear on floors along paths, soot above lamps, worn steps, scuffs at door handles.

---

## PART 5 — LIGHTING PACKAGE

### 5.1 Principles
- Motivated sources only; one key direction per scene; subject brightest; edges and corners fall off; warm/cool contrast for depth.
- **Ratios:** key : fill about 2:1 (bright, friendly) to 8:1 (dramatic, solemn). Rim/back light to separate subjects from the background.
- Color management: AgX (or the current default filmic transform), exposure set so highlights roll off (no clipped white blobs).

### 5.2 Recipes (starting points)

| Scene | Key | Fill | Accents | Atmosphere |
|---|---|---|---|---|
| Church, night liturgy | candle clusters ~1800 K | very low cool world light | lampadas (red/amber), chandelier points, gold glints | incense haze, soft bloom |
| Church, day | dome/window shafts ~5500 K | warm bounce from gold | candles | god rays through haze |
| Cell / small room at night | lampada + candle ~1800–2000 K | almost none | cool moonlight window ~7000 K | dark corners, slight vignette |
| Ancient house, day | doorway/window sun ~5000 K | warm bounce from earth walls | oil lamp in niche | dust motes |
| Golden hour exterior | low sun ~3000–3500 K | sky blue fill | rim light on characters | long shadows, haze |
| Overcast / somber | large soft sky | — | — | low contrast, desaturated |
| Storm | cold soft key | — | lightning flashes | rain, spray, dark |
| Divine light | strong warm light from above/behind the holy figure | soft warm bounce | volumetric rays, bloom | **never a ring/disc around a head** |
| Hero prop / product close-up | soft key at 45° above | white or warm bounce card | strong rim to outline the silhouette | dark gradient background for contrast |

### 5.3 Lighting for clarity of small objects
- Give small hero props **their own rim light** so their silhouette separates from the background.
- Keep **value contrast** between object and background (light object on dark background or the reverse).
- Use a **specular highlight** to describe form (a curved highlight shows roundness; an edge highlight shows a bevel).

---

## PART 6 — CAMERA AND ANGLES PACKAGE

### 6.1 Lens and framing table

| Shot | Focal length (36 mm sensor) | Aperture | Use |
|---|---|---|---|
| Establishing wide | 16–24 mm | f/8–11 | rooms, landscapes, scale |
| Wide character | 24–35 mm | f/5.6–8 | character in environment |
| Medium | 35–50 mm | f/4–5.6 | conversation, gestures |
| Close-up (face) | 50–85 mm | f/2.8–4 | emotion |
| Insert / hero prop | 85–135 mm (macro feel) | f/2.8–5.6 | books, bread, hands, candles |
| Extreme close-up | 100–150 mm | f/4–8 (keep enough in focus) | eyes, seals, engravings |

- Don't put faces near the frame edge in wide-lens shots (stretching). Use longer lenses for faces.
- **Depth of field:** focus exactly on the important detail (eyes, the stamp on the bread, the cross on the book). Keep enough depth that the whole object reads; blur the background, not half the subject.

### 6.2 Angle meanings (always justified by the script)
Eye level = neutral, intimate. Low = power, holiness, awe. High = vulnerability, smallness, sorrow. Overhead = reading, ritual, patterns (tables, books, floor mosaics). Dutch tilt = chaos and danger. POV = immersion. Over-the-shoulder = conversation and teaching. Profile = journeys and contemplation.

### 6.3 Coverage pattern for any scene
Plan these per scene, then choose in the edit: **establishing wide → medium on the subject → close-up on emotion → insert on the key object → reverse/reaction → wide to exit.** Keep the 180° rule, matching eyelines and consistent screen direction (ACTING_AND_ENVIRONMENTS.md §2.5).

### 6.4 Composition
Rule of thirds, leading lines into the subject, foreground framing for depth, clean silhouettes (no column growing out of a head), a clear focal point (brightest, sharpest, highest contrast area = the subject), symmetry only for iconic or holy moments, and the Shorts safe zone respected (CLAUDE.md §9).

### 6.5 Camera moves
Dolly/push-in (intimacy, revelation), pull-out (isolation, reveal context), crane up (awe, transcendence), crane down (arrival, grounding), orbit (examining a hero object), slow pan (survey a space), tracking (follow a walker), very subtle handheld (urgency, intimacy). All moves on smooth Bezier F-curves with ease in/out; speed matched to mood (slow = solemn, faster = energetic). A hero prop shot often works best as a slow 5–10° orbit plus push-in with shallow depth of field.

---

## PART 7 — CLARITY AND CRISPNESS PACKAGE (no pixelation, ever)

### 7.1 Identifiability test (every object, every shot)
1. View each shot at **phone size (~390 px wide)**. Every important object must be recognizable within a second.
2. If not: increase its size or screen time, simplify its shape, strengthen its silhouette (rim light, value contrast), move the camera closer, or cut to an insert shot.
3. Small unidentifiable clutter in key areas is removed or replaced with clearer props.

### 7.2 Resolution and output
- **Never render below final resolution and upscale.**
- Standard: **1080x1920**. Premium/default for finals when the GPU allows: **2160x3840**, then upload 4K or downscale once (Lanczos) to 1080x1920. Supersampling makes small details razor-sharp, and higher-resolution uploads often get better YouTube compression.
- Render **16-bit PNG or EXR sequences**; composite at native resolution with no repeated scaling or rotation of rendered frames; encode **once** at high quality (H.264 CRF ~14–17, slow preset, or a high bitrate).

### 7.3 Render settings
- **Cycles:**
  - adaptive sampling (noise threshold ~0.01 finals / 0.05 previews)
  - enough samples that close-ups are clean before denoising
  - OpenImageDenoise with albedo + normal
  - pixel filter 1.2–1.5
  - light clamp only as needed to kill fireflies
- **EEVEE:** high render samples, soft shadows, adequate shadow resolution, ray-traced or screen-space reflections, volumetric samples high enough to avoid banding.
- **Denoising must not smear fine detail.** If book edges, text or engraving look soft or blotchy, raise samples for that shot instead of relying on the denoiser.
- **Texture limits off** for finals (no Simplify texture reduction); mipmaps don't over-blur close-ups.
- Motion blur only where motion justifies it (never smearing static text or held props).

### 7.4 Crispness QA (every final)
- Export **100% crops** of the smallest important objects (text, edges, engravings, faces, flames) and check them yourself. Fail if blurry, pixelated, faceted, noisy, smeared or aliased (jagged).
- Fix order: (1) texture resolution, (2) geometry segments/bevels, (3) samples, (4) render resolution, (5) denoise settings, (6) camera distance or lens.

---

## PART 8 — PERFORMANCE (quality without wasted time)
- Instancing for repeated objects; LOD by distance; hide what the camera never sees.
- **Static camera = render the background once** and animate only the moving parts.
- Cache simulations (cloth, particles, smoke, ocean) before rendering.
- Previews at 50% resolution and low samples; finals only after I approve the preview.
- Report render time per frame for each shot. If a shot is too slow, optimize (light paths, samples, volumetrics, geometry) without lowering visible quality.

---

## PART 9 — LOOKDEV BENCHMARKS AND APPROVAL
- Keep one **lookdev scene per category** (`scripts/lookdev_<category>.py`): neutral but flattering lighting (soft key, fill, rim, a CC0 HDRI), a mid-gray floor, and three cameras (close 85–100 mm, medium 50 mm, wide 24 mm), plus a turntable option. Every new asset is rendered there before use.
- **Master benchmark** (re-rendered after any pipeline, material or render-setting change, saved by date in `renders/lookdev/`): a wooden table by a window at dusk with a book (open and closed), bread, fruit (grapes, figs), a clay jar, a glass vessel with liquid, a metal cup, a candle, a folded cloth and a rope. It covers most categories in one image and is how we measure progress.
- **Asset approval checklist:**
  - [ ] real scale
  - [ ] identifiable silhouette
  - [ ] all hard edges beveled
  - [ ] no faceting
  - [ ] clean normals
  - [ ] no texture stretching
  - [ ] correct texel density and resolution
  - [ ] roughness variation, color variation
  - [ ] wear and grime in the right places
  - [ ] SSS where needed
  - [ ] grounded with contact shadows
  - [ ] crisp at 100% crop
  - [ ] readable at phone size
  - [ ] style consistent with the channel
  - [ ] historically and liturgically correct
- Approved assets go into the library with tags (category, era, region, materials), a thumbnail and notes. Rejections and my feedback go into CLAUDE.md §13 so the same mistake never repeats.

---

## PART 10 — UTILITY FUNCTIONS TO BUILD (in `scripts/pro_tools.py`)
Build these once, test them, and use them everywhere:
- `apply_pro_bevel(obj, width=None, segments=3)`: bevel by object size + weighted normals + harden normals.
- `ensure_curve_resolution(obj, closest_camera, max_facet_px=4)`: raises segments/subdivision until silhouettes are smooth in the closest shot.
- `check_texel_density(obj, target_px_per_m)` and `check_texture_resolution(obj, camera)`: report textures too small for their screen coverage.
- `uv_checker(obj)`: renders with a checker texture to reveal stretching.
- `assign_master_material(obj, preset, **overrides)`: from the master library.
- `add_wear_and_grime(material, ao_amount, edge_amount, dust_amount)`
- `ground_object(obj, surface)`: drops it onto the surface with contact and a small random rotation.
- `scatter_instances(collection, surface, density_map, variation)`: Poisson-disc scattering with random rotation/scale/tint.
- `setup_light_rig(name)` / `setup_camera(shot_type, target, lens, fstop, focus_obj)`
- `render_settings(mode='preview'|'final'|'premium4k')`
- `render_lookdev(asset, category)`: three-camera lookdev + turntable + silhouette test + 100% crops.
- `qa_frame(png)`: noise/blur heuristics on crops, clipping check, identifiability thumbnail at 390 px.
- `export_camera_json(camera, frame_range)`

---

## PART 11 — ALWAYS-ON RULES
- Orthodox accuracy per INTERIORS_AND_3D.md §7 and CLAUDE.md §11 (no halos, three-bar crosses, correct iconostasis, beeswax candles and lampadas, no Western steeples or pew-filled naves).
- No real brand logos, no copyrighted characters or designs.
- Style consistency between 3D sets/props and the 2D characters (rim light, contact shadows, matching palette).
- When unsure what a real object or place looked like (era, region, liturgical use), research it first and note the source, then build.

---

## PART 12 — CARRIED OVER FROM CLAUDE.md (2026-12-24; the rules are word for word)

### 12.1 This PC and the Blender link (3D standard, 2026-12-02)
- Update the NVIDIA driver (installed one is from 2023-03) before GPU renders.
- Owner currently has Blender 5.3.0 installed (not the pinned 5.2 LTS) — recommend adding 5.2 LTS side by side.
- `look` mode=viewport can return a blank image if Blender is behind other windows — use mode=angles/camera instead.
- Shader cost switches (master_materials.py): AFA_AO_SAMPLES (6), AFA_BEVEL_SAMPLES (4), AFA_EDGE_NORMAL (0 = off).

Note: check the first two on the PC before you rely on them: they describe 2 December 2026.

### 12.2 BLENDER RENDERING RULES — MANDATORY (owner, 2026-12-06). For this asset-library workflow these WIN over the older
"EEVEE is the main renderer" note in the 3D STANDARD section above. Folders: models → ./assets/models/, HDRIs →
./assets/hdris/, sound → ./assets/sfx/ (git-ignored, never committed), scripts → ./blender_scripts/, renders for Remotion → ./public/.
- RENDER: always `scene.render.engine = 'CYCLES'`, `scene.cycles.device = 'GPU'` (enable the CUDA/OptiX devices in
  preferences; if no GPU exists — e.g. the cloud workspace — fall back to CPU and SAY SO), denoising on
  (`scene.cycles.use_denoising = True`, denoiser `OPENIMAGEDENOISE`), colour management `view_transform = 'AgX'`,
  `look = 'AgX - Medium High Contrast'`. Samples: 64 for previews/tests, 128–256 for finals.
- LIGHT: always an `.exr`/`.hdr` from ./assets/hdris/ as the world: Texture Coordinate → `ShaderNodeMapping` →
  `ShaderNodeTexEnvironment` → `ShaderNodeBackground` (strength 0.8–1.5) → `ShaderNodeOutputWorld`. Rotate the HDRI with the
  Mapping node's Z rotation to place the key light.
- MODELS: never build complex real-world objects (furniture, buildings, props, people, vehicles) from basic primitives —
  import `.glb`/`.gltf` (`bpy.ops.import_scene.gltf`) or append from `.blend` in ./assets/models/; then smooth shading
  (shade smooth / shade auto smooth) + a Bevel modifier (small width, 2–3 segments, limit method Angle). Primitives only for
  simple shapes (floor planes, blocking, backdrops).
- CAMERA: focal length 35–85 mm, depth of field on (`cam.data.dof.use_dof = True`, `aperture_fstop` 1.8–4.0, focus on the
  subject with `focus_object` or `focus_distance`), and every keyframe interpolation `BEZIER` (never linear/constant).
- Single-frame test: render `test_frame.png` (64 samples) to ./public/ before any animation render; check it at full size.

Note: "the 3D STANDARD section above" was in CLAUDE.md. In this file it means Part 0.1, step 1 (a weak GPU uses EEVEE).
Note: two numbers above are not settled against older notes (the lens opening and the test samples): docs/proposals/short_claude/GAPS.md, part 2b.
Christian channel sets are drawn in the toon 3D look (2026-12-08); this block is for work that is really rendered in Blender.
Not for the 3D channel (Hard to Fathom): it has its own render rules (`zack-style-3d`: Khronos PBR Neutral, not AgX).
