# CUTAWAYS, EFFECTS + PROPS (code: `blender_engine/cutaway.py`, `core.lathe`, `camera_and_motion.animate`)

The genre's signature: show the INSIDE of the thing, clean and readable — a half-section with bright solid cut caps,
glass casings, glowing parts — never gore, never noise.

## 1. Cut it open
| Call | What |
|---|---|
| `cutaway.slice_reveal(ob, axis="Y", f0, f1, cap="cap_red", side=-1, ease_name="outCubic", solver="MANIFOLD")` | an animated boolean slab removes half; the cut faces get the cap colour. f0→f1 = the cut sweeping in |
| `cutaway.glass_shell(ob, thickness)` | turns a surface into real glass with thickness |
| `cutaway.blueprint(ob)` | a glowing cyan wireframe copy (dark spotlight + blueprint layout) |
| `cutaway.surface_crack(radius, z0, z1, f0, frames, seed, branches, angle0)` | fractures SPREAD over a cylinder (glass tube, pipe, tank) via a Build modifier; aim `angle0` at the camera (camera azimuth angle = atan2(−cos az, sin az)) |
| `cutaway.animate_emission(mat, [(f, strength), …])` | a glow surges/dims (core overheating, warning light) |
| `cutaway.track_points({"NAME": obj or (x,y,z)}, ctx.out/"track.json", 1, frames)` | the 2D screen path of a 3D point for HUD callouts (objects = bbox centre) |

**Watertight rule:** MANIFOLD cuts need closed meshes. Build hollow parts with `core.lathe(..., closed=True)` (the profile
loops back on itself: outer wall up, inner wall down) and skip end caps; solid rods = a normal lathe with caps.
The EXACT solver does NOT transfer the cap material to cut faces — that is why caps came out steel-coloured once.

## 2. Build props (no primitives-as-props)
- Turned parts (caps, bottles, pipes, valves, bolts, lenses, tanks) = `core.lathe(name, [(r, z), …], seg=64…96)` with a
  real profile (chamfers, grooves, lips) + `core.smooth` + `core.bevel(ob, 0.002–0.004)`. Real sizes in metres.
- Complex real objects (furniture, vehicles, tools): a CC0/royalty-free glTF in `assets/models/` →
  `bpy.ops.import_scene.gltf` → smooth + bevel; never a box standing in for a real thing.
- Every prop gets an OBJECT CARD before modelling (silhouette, parts, real size, material, how it is held/used, physics,
  the obvious tells) — the method from `.claude/skills/object-truth/` (craft only; that skill's Christian rules don't apply).
- Contact: objects rest ON surfaces (contact shadow visible), never float unless the story says so.

## 3. Showing physics clearly (the "mechanism")
- Pressure / force: arrows are HUD (Remotion), the 3D shows the CONSEQUENCE (bulge, crack, flex) with a gauge reading.
- Flow: a translucent fluid mesh moving along a path, or particles following a curve; colour-code (hot amber, cold cyan).
- Scale: put a familiar object next to the unfamiliar one (a hand, a coin, a person at 1.75 m).
- Time: a countdown or a clock gauge (Remotion), never a long hold.
- One mechanism per beat; a cut or camera move INTO the next part of the chain.

## 4. The capsule test hero
`cutaway.capsule()` — plinth, hollow steel caps with grooves, glass tube, glowing ribbed core. It is the lookdev
benchmark (`blender_engine/test_scene.py` → `projects/test_preview.png`) and the demo prop; reuse its techniques, not
the object, in real videos.
