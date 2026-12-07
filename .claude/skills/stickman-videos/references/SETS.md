# 3D sets for Stickman videos (Blender → plates → Remotion)

The genre's look = flat 2D characters inside soft, stylised **3D** rooms. We do the same: Blender renders the room once per
camera angle (background plate + a foreground layer), Remotion animates the camera and stands the characters on the floor.

## 1. Model: `blender_scripts/stickman_kitchen.py`
`python3 blender_scripts/stickman_kitchen.py [--preview] [--samples N] [--only wide|table] [--anchors-only]`
Writes `public/stickman/<set>_<cam>.png` (background), `<set>_<cam>_fg.png` (foreground objects only, transparent; the
rest held out so the occlusion is exact) and `<set>_cams.json` (anchors: floor points → image px + px-per-metre, table-top
corners, seat points). Copy the anchors to `src/data/stick_<set>_cams.json` for the video code.
Times on the cloud CPU (4 cores): preview (50 %, 16 samples) ≈ 12 s per image; final 1350×2400 at 64 samples ≈ 5–6 min
per image. Always preview first, look at it, then render the finals once.
Rooms built so far: `living` (wide/sofa/window), `office` (wide/desk/insert/door), `kitchen2` (wide/table/counter/stove).
Plates are 1.25× the video size (1350×2400) so pushes stay sharp; convert them to 8-bit (JPG for backgrounds, PNG for
`_fg`) before using/committing (`tools/stick_plates.sh`).

## 2. Building a set (rules) — REALISTIC DETAILED ROOMS (owner, 2026-12-07; replaces "stylised, no photoreal scans")
Owner: "use Blender as much as makes sense… make objects 3D, crisp, realistic, feel like real-life background by using
references… more filled-in minor details and more detailed textures". So:
- **Shared kit:** `blender_scripts/stickman_set_kit.py` (textured materials with an optional clean "coat of paint",
  architecture boxes + boolean holes, `wall_window`, gathered `curtain`, `venetian_blind`, `lathe` for round things,
  `imp` model import with the glTF black-model fix, `keep`/`recentre` for multi-item packs, ray-cast `top_z`/`levels`,
  `hdri_world`, `sun`, `write_anchors`, `render_all`). Models: `blender_scripts/stickman_living_room.py`,
  `stickman_office.py`, `stickman_kitchen_real.py`.
- **NEW CHAT / CONTAINER:** `bash tools/get_stick_assets.sh` first (assets/ is git-ignored; it re-downloads everything the
  rooms use + re-paints the rug). The rendered room plates (`public/stickman/{living,office,kitchen2}_*.jpg/png` + `_cams.json`)
  are committed, so a video can use the rooms WITHOUT re-rendering; re-render only to change a room. Add any new id to that script.
- **Assets:** `python3 tools/get_polyhaven.py model|texture|hdri <ids>` (CC0, git-ignored in assets/, logged in
  assets/LICENSES_polyhaven.txt). Browse with the API list + thumbnails sheet first (cdn.polyhaven.com/asset_img/thumbs/<id>.png)
  and MEASURE every model (bounding box) before placing it; many scans are not at a sensible size (a 2.6 m dresser, a
  1.26 m chair, a 0.87 m dining table) → scale to real size.
- **Look at 6–8 real reference photos first** (Pexels search, saved in the scratchpad as a sheet) and copy what makes
  them read as real: clean pale walls, warm wood floors, soft curtains by bright windows, a patterned rug with a
  border, cushions, one warm lamp, objects on every shelf.
- **Real objects = imported scans** (furniture, lamps, clocks, frames, plants, books, tableware, appliances). Model only
  architecture and built-in joinery (walls, trims, wainscot with raised panels, window sashes, doors with panels,
  kitchen cabinets/counter/sink, shelves, blinds, curtains), always bevelled.
- **Style must match inside a room** (Victorian sofa + armchair → dark carved coffee table, not a turquoise antique;
  1950s office → steel desk, arm lamp, card-file cabinet, venetian blinds).
- **Textures:** scans for floors/fabrics/wood; walls = plaster scan under an 80–90 % flat paint mix (pure scans look
  blotchy); check the scan's roughness map (herringbone_parquet is 0.1 → mirror-shiny; multiply up to ≈0.35).
  Rugs: procedural border bands + field lattice + medallion, woven through with a fabric scan, a little colour noise
  (abrash); keep Sheen low (≤0.1) or the colours wash out pink/grey.
- **Fill every surface:** books + one small object per shelf, things on every table/counter, frames/clock on walls,
  plants in corners, baskets/boxes on the floor — 15–25 details per room, all at real scale and resting on surfaces.

### Gotchas found building them
- glTF imports multiply the diffuse texture by a vertex-colour attribute → models render near-black. `kit.fix_base_color`
  re-links the image straight to Base Color (automatic in `kit.imp`).
- `box()` bakes location into the mesh (transform_apply), so `obj.location` is 0 — measure positions from vertices.
- Blender's bmesh/mathutils import only after `import bpy`.
- Wide 24 mm vertical frames show a lot of ceiling AND floor: tilt down a little, add a ceiling rose/fan, keep the front
  floor clear for characters. Aim so the window (the light's reason) is in the wide shot.
- Strong sun on a pale surface blows out to white (desk tops, papers): lower the sun and check inserts at full size.
- A door to a hallway needs a lit hall behind it (frosted glass goes black otherwise).

## 3. Light = mood (keep one motivated key)
| Mood | Recipe |
|---|---|
| cosy / happy memory | warm sun through the window (4300 K), warm pendant (2700 K), soft sky fill 0.5 |
| lonely / grief | dusk: violet-blue sky fill, no sun, lamp off or dim, rain on the window (Remotion overlay) |
| hardship / winter | cold grey-blue window light, snow outside, desaturated wallpaper |
| shop / public place | bright even daylight panels, clean whites |
| danger / storm (right channel style) | strong rim light, saturated sky, lightning flashes, motion blur on action |
Characters get the scene light with `light={{color, amount}}` on `<Stick>` (amount 0.15–0.3), never a hue change on skin
beyond the tint.

## 4. Cameras (per set: 2–4 angles)
- `wide` 22–26 mm, eye height 1.2–1.35 m, slight down tilt: establishes the room; character ≈ 30 % of frame height.
- `table/medium` 30–40 mm at seated eye level: waist-up character behind furniture (needs the `_fg` layer).
- `insert` 50–85 mm close on a prop (phone stand, bill, dial) — or draw the insert prop in 2D over a blurred plate.
- High angle for loneliness/smallness; low angle for the bully/boss; keep the 180° rule across a conversation.
- DOF on (f/3.2–5.6), focus on the character's floor point.

## 5. Putting characters in the set (Remotion)
Feet on the floor anchor: `x, y` = anchor px; `scale = heightM × pxPerM / unitsTall` (`unitsTall = -stickMetrics(look).top`;
cartoon height 1.35–1.5 m adults, 1.0–1.1 m kids). Seated: origin on the floor anchor under the seat, `sit = 0.5 m ×
unitsPerM`. Behind a table: `<Stick layer="body">` → `_fg` plate → props on the table → `<Stick layer="arms">` with
hands ON the table surface (interpolate between the table-top corner anchors) — only for real actions. Resting default: the
whole character behind the `_fg` plate with hands in the lap (no chicken-wing arms; LESSONS.md). Model: `src/stickman/StickSample.tsx`.

## 6. Text props (the genre's secret weapon for mute viewers)
Phone in a wooden stand facing camera (incoming call / RINGING / CALL ENDED / NOT IN SERVICE / contact name typing), bills
with PAID stamps, notices, posters with day grids being crossed off, price tags flipping, newspapers with headlines,
labelled gauges. Draw them as 2D SVG in Remotion (crisp text, exact timing) on top of the plate, sized to the anchor's
px-per-metre, with a contact shadow. Text ≥ 40 px tall at 1080 wide; 1–3 words per prop.
