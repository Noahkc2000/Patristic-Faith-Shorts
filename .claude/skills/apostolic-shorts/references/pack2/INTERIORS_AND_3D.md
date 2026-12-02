# INTERIORS_AND_3D.md — building rooms, buildings and solid 3D shapes

Read with CLAUDE.md and ACTING_AND_ENVIRONMENTS.md. Study `assets/reference/05_interiors_3d.png`, `interior_church_onepoint.png` and `interior_cell_twopoint.png` first: they were made with the method below (real 3D coordinates projected through one camera), and they're the style target.

**The core rule: never fake perspective by eye.** Every interior, building and solid object is defined in **3D world coordinates (meters)** and drawn by projecting through **one camera per shot**. Then vanishing points, scale with distance, parallax and camera moves are correct automatically.

---

## 1. Two ways to build 3D: pick per shot

### Path A — Real 3D with Blender (recommended for interiors, buildings, camera moves through spaces)
Blender is free and fully scriptable in Python, and runs without its window:
`blender --background --python build_scene.py -- --shot church_wide --out renders/church_wide/`

- Build rooms from simple geometry in the script (floor, walls, columns, arches, domes, iconostasis panels, furniture). Optionally add CC0 models and textures from Poly Haven, and Kenney 3D kits (CC0).
- **Match the flat 2D channel look:**
  - Use flat/toon shading: EEVEE with a *Shader to RGB → Color Ramp* (2–3 hard steps) material, which gives cel shading, or Workbench in flat/studio mode.
  - Add dark outlines with **Freestyle** or the Grease Pencil **Line Art** modifier (line thickness roughly matching the 2D characters' outline).
  - Use the channel palettes from ACTING_AND_ENVIRONMENTS.md §3.3, with no photoreal textures (at most a 2–4% noise texture).
- **Render in layers** (background / midground / foreground) as PNG sequences with alpha, at 1080x1920. Composite them in the Python pipeline with the 2D characters in between, so characters can stand *behind* foreground columns and candle stands.
- Animate the Blender camera (dolly down the nave, crane up into the dome, slow orbit) and **export the camera path** (position, rotation and focal length per frame) to JSON. Then 2D characters and props can be placed with the same projection and stay locked to the floor.
- Keep each room as a reusable `.blend` plus its build script (`sets/church_nave.py`, `sets/monastery_cell.py`, `sets/upper_room.py`, `sets/rock_tomb.py`…). Build each set once and reuse it with new camera angles.

### Path B — 2.5D projection inside the Python engine (fine for simple rooms and static shots)
Write one `Camera` class and use it for everything in the shot:

```
camera: position (x, y, z), yaw, pitch, focal_px, horizon_y
project(P):
    p = rotate(P - position, -yaw, -pitch)          # world -> camera space
    if p.z <= near: clip
    screen_x = W/2 + focal_px * p.x / p.z
    screen_y = horizon_y - focal_px * p.y / p.z
```

- Build every object as 3D polygons (faces), project their corners, and **sort faces far → near** (painter's algorithm) before drawing.
- Characters are 2D sprites placed at a 3D floor point. Scale = `focal_px / z`, feet at the projected floor point.
- Camera moves (dolly, pan, crane) are done by moving the camera, not by sliding layers by hand. Parallax then comes out right automatically.

Use Path A when the camera moves through a space or the room is complex. Use Path B for quick static or nearly static shots.

---

## 2. Perspective rules
- **Horizon line = camera eye height.** A standing adult's eyes are ~1.6 m; a seated person's ~1.2 m; a low-angle camera ~0.5 m.
- **One-point** (looking straight down a nave, a corridor or into a tomb): all lines going *into* the scene meet at one vanishing point on the horizon. Use it for symmetrical, iconic, calm shots: the church interior toward the iconostasis, the upper room table.
- **Two-point** (looking at a corner): each set of parallel walls has its own vanishing point, both on the horizon, usually off-frame. It feels more natural and dynamic, so use it for most room shots.
- **Three-point** (camera tilted up or down): verticals also converge. Use it only when looking up into a dome or down from a height (the high angle on a sinner, the low angle on Christ in glory).
- **Verticals stay perfectly vertical** in one- and two-point. Leaning walls look like a mistake.
- **Focal length for 9:16:** interiors 18–24 mm equivalent (wide, shows the room); characters in a room 28–35 mm; close-ups 50–85 mm (flatters faces, less distortion). Don't put a face near the frame edge in a wide shot (it stretches).
- **Object scale comes from distance only.** Never resize an object by eye. Move it in depth instead.

## 3. Real-world sizes (so everything matches)

| Thing | Size |
|---|---|
| Adult height / eye height | 1.70 m / 1.60 m |
| Door | 2.1 m tall, 0.9 m wide (ancient: 1.8–2.0 m, often arched) |
| Ceiling: house / church nave / dome top | 2.6–3.2 m / 8–12 m / 15–25 m |
| Table / chair seat / desk | 0.75 m / 0.45 m / 0.75 m |
| Step / solea height | 0.17 m / 0.2–0.4 m |
| Column diameter (church) | 0.5–0.9 m |
| Iconostasis | 3–6 m tall; Royal Doors ~2.2 m |
| Candle stand (manouali) | ~1.0–1.2 m |
| Oil lamp / lampada | ~0.1–0.15 m |
| Rock-cut tomb entrance / rolling stone | ~1.0–1.3 m tall / ~1.2–1.8 m across |

## 4. Making shapes look solid (3D shading in flat style)
- **One key light per scene** with a fixed direction (window, sun, candle cluster). Every object uses the same direction.
- **Three tones per surface:** light (facing the light), mid (side), shadow (facing away). Add a 4th "reflected light" tone on the shadow edge of round objects. See the lit shapes in 05_interiors_3d.png.
- **Cast shadows** fall away from the light, on the floor and walls, softer and lighter with distance from the object.
- **Contact shadows (most important):** a small dark ellipse or strip where any object or character meets the floor. Without it, everything floats.
- **Ambient occlusion:** darken corners, where walls meet floors, under tables and inside arches.
- **Thickness:** walls, arches, doorframes, window recesses and iconostasis frames show their depth face on the side away from the vanishing point. Paper-thin walls kill the 3D feeling.
- **Rim light** on the edge of characters and props that face the main light, matching its color.
- **Round shapes** (domes, columns, candles, pots) shade in bands: light → terminator → core shadow → reflected light.
- **Overlap** creates depth: near objects partly cover far ones (columns in front of the iconostasis, a candle stand in front of a character).

## 5. Interior lighting
- **Motivated light only:** windows (cool daylight or moonlight), candles and lampadas (warm, flickering, small radius), chandeliers, an open door.
- **Light pools on the floor** under windows (with soft-edged shafts of light and floating dust), and around candle stands.
- **Falloff:** brightness drops with distance from each source; far corners go dark.
- **Warm vs cool:** warm candlelight inside against cool window light gives instant depth and mood.
- **Atmosphere:** a faint incense or dust haze (5–10% opacity), thicker in light shafts.
- **Flicker:** candle and lamp light varies 3–8% in brightness at an irregular 6–12 Hz; the glow radius breathes slightly.
- **Divine light** enters from above or from behind the holy figure as rays or bloom. Never a ring or disc around a head.

## 6. Materials in flat style (keep them subtle)
- **Stone:** a base color, sparse darker mortar lines (rows of blocks following perspective), a few lighter chips.
- **Wood:** a base color, 2–4 thin grain lines per plank along the plank direction, darker gaps between planks that follow the vanishing point.
- **Plaster/whitewash:** a slight vertical gradient, faint stains near the floor.
- **Gold leaf** (iconostasis, frames, chandeliers): a gradient from deep ochre to bright yellow, plus a small moving glint as the camera moves.
- **Marble floor:** checker or geometric tiles in perspective, with a faint reflection of bright objects (candles) directly below them.
- **Fabric** (curtains, altar cloth, vestments): 2–3 fold lines with shadow under each fold, plus a gentle sway if there's air movement.

## 7. Set guides for this channel

**Orthodox church (see the plan in 05_interiors_3d.png):**
- Entrance (narthex) in the west → nave → solea (raised step) with the ambo in the center → iconostasis → sanctuary with the Holy Table, apse in the east.
- **Iconostasis:** Royal Doors in the center. Icon of Christ to the right of the Royal Doors (as you face them), the Theotokos to the left, deacon doors further out on each side. The Mystical Supper above the Royal Doors, a row of feast icons above that, and a cross on top.
- **Dome** over the center of the nave with Christ Pantocrator, windows around the drum. **Apse** behind the altar with the Theotokos (Platytera).
- **Nave:** people stand (few or no pews; some benches along the walls). Candle stands with thin beeswax candles. An analogion (icon stand) with the feast icon. A large round chandelier (horos/polyeleos). Lampadas in front of icons. Choir areas (kliros) at the sides near the front.
- Icons are drawn as simplified figures on gold. Follow the CLAUDE.md halo rule for figures in icons unless I say otherwise.
- **Camera setups:**
  - from the doors, one-point toward the iconostasis (establishing)
  - corner, two-point (people and candle stands)
  - low angle up into the dome (awe)
  - side view along the iconostasis (pan)
  - close on the hands lighting a candle

**Monastery cell:** small (2.5 × 3 m), whitewashed or wooden walls, a low ceiling with beams, a small deep-set window, an icon corner (east wall) with a red lampada, a narrow bed or bench, a desk with books and a candle, a prayer rope on a hook. Light from the lampada and the candle at night, or a cool window shaft in the day.

**Ancient Near-Eastern house / upper room:**
- stone or mud-brick walls, small high windows, flat roof with wooden beams and stairs up to the roof
- oil lamps (clay, open spout) on niches and stands, clay jars, woven mats, low tables (people recline or sit on cushions)
- the upper room for the Mystical Supper: a long low table, warm lamp light, evening sky through the window

**Rock-cut tomb:** a low entrance, a large rolling disc stone in a sloped groove, a rough-chiseled stone interior, a burial bench (arcosolium) cut into the wall, linen grave cloths. A single light source (dawn light through the entrance) with deep shadows.

**Temple/palace/basilica scale:** colonnades receding to a vanishing point, huge doors, steps, and banners, using people for scale. Very small people + very tall columns = grandeur.

## 8. Composition inside rooms
- Put the **vanishing point behind or near the main subject**, so all the room's lines lead the eye to them.
- **Frame through architecture:** shoot through an arch, doorway, window or between columns. Dark foreground frames add depth instantly.
- **Foreground occluders** (column, candle stand, curtain edge) pass the lens during camera moves, giving strong parallax.
- Keep a **clear silhouette** around characters: don't let a column or a busy icon line up exactly behind a head.
- **Light the subject brightest**; let the room fall off into darkness toward the frame edges (vignette).

## 9. QA checklist for interiors and 3D
- [ ] Every scene element is built in 3D coordinates and projected through the shot's single camera (no hand-placed perspective).
- [ ] Receding lines converge correctly; verticals are vertical unless the camera is tilted.
- [ ] Sizes match the table in §3; characters' feet sit on the floor at the right scale.
- [ ] One consistent light direction; cast and contact shadows present; corners darkened.
- [ ] Walls, arches and frames show thickness.
- [ ] Faces sorted far → near; correct overlaps; characters can go behind foreground objects.
- [ ] Orthodox layout details are correct (§7).
- [ ] Camera moves produce real parallax (near moves more than far).
