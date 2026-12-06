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
Plates are 1.25× the video size (1350×2400) so pushes stay sharp; convert them to 8-bit (JPG for backgrounds, PNG for
`_fg`) before using/committing (`tools/stick_plates.sh`).

## 2. Building a set (rules)
- Real room geometry in metres (x right, y into the room, z up): floor, 2 visible walls, ceiling, real window holes
  (boolean) with a little outside world (houses, tree, sky) so windows have depth.
- Stylised modelling: soft bevels on every edge, rounded chunky furniture, simple turned legs/spindles; procedural patterns
  (planks, polka/flower wallpaper, wainscot boards, checked curtains, braided rug rings). No photoreal clutter.
  Imported CC0 stylised kits (e.g. Kenney furniture) are welcome when the network allows; no photoreal scans.
- Personality details: wall clock (set to the story's time!), calendar, frames, shelf with jars, plant, radiator, kettle,
  mug, door with panels. 6–10 details per room, all at real scale.
- One readable layout per set; reuse the set across the video with different angles (callbacks with new angles).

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
