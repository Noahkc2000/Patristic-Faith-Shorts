# Blender sets — Path A of INTERIORS_AND_3D.md

Read `.claude/skills/apostolic-shorts/references/pack2/INTERIORS_AND_3D.md` first. Every room is built in **real 3D
coordinates (metres)** by a Python script and seen through **one camera per shot** — never fake perspective by eye.

## Install (cloud container)
`apt-get install -y blender xvfb libgl1-mesa-dri libegl-mesa0` — Blender 4.0.2 from Ubuntu (blender.org is blocked by the
network policy). EEVEE needs an OpenGL context, so always run through `xvfb-run -a`.

## Render a shot
```
xvfb-run -a -s "-screen 0 1280x1024x24" blender --background --python blender/build_scene.py -- \
    --set church_nave --shot nave_dolly --frames 180 --fg --out public/sets/church_dolly          # all frames
    [--still 1] [--preview] [--start 1 --end 90] [--save-blend] [--no-render]
blender/render.sh church_nave nave_dolly 180 public/sets/church_dolly 2 --fg                   # parallel chunks
```
Outputs: `bg/####.png` (the room), `fg/####.png` (only the FG collection, alpha, with the room as a holdout),
`camera.json` (per frame: camera matrix, focal length in px, shift) and `composite/` (ignore).
Speed: ~25–45 s per full-HD frame with both layers (Freestyle is most of it). Check on `--preview --still N` first.

## Composite with 2D characters (Remotion)
`src/sets/SetShot.tsx`: `<SetShot dir="church_dolly">{(cam) => …}</SetShot>` draws bg → your characters → fg.
`cam.placePerson([x, y])` (from `src/lib/camera3d.ts`) gives the screen position + rig scale of a 1.70 m person standing on
the floor at world (x, y), so characters stay locked to the floor while the camera moves and can stand BEHIND foreground
objects (candle stands, columns). Darken characters in dim rooms only with the hue-neutral `<Dim>` (skin-hue rule).
Test: composition `ChurchDollyTest` (`src/sets/SetTests.tsx`).

## The look (`lib/toon.py`)
* `toon(name, '#hex' | tex=…)`: Diffuse → Shader-to-RGB → 4 value bands (deep shadow / shadow / mid / light) × base colour,
  tinted 35 % by the light's colour (warm candle pools vs cool window light), output as emission so palette colours are exact
  (view transform Standard). `interp='EASE'` softens band edges so light pools fade (no hard rings); `CONSTANT` = hard cel.
* `glow()` for flames, windows, lampada glass (self-lit, with bloom). `checker_tex`, `stone_tex` (walls: courses run
  horizontally on any wall; floors: `floor=True`), `plank_tex`.
* `outlines()`: Freestyle ink #1B1611, 3 px at 1080×1920 (backgrounds thinner than the ~8 px characters). Tiny parts
  (candles, chains) go in the `NOLINE` collection. Walls are ONE solid with openings cut by booleans (`geo.cut`,
  `geo.wall_with_arches`) — pieces that touch would draw seam lines.
* One key light per scene; candles/lampadas flicker 3–8 % at 6–12 Hz (`geo.flicker`); AO darkens corners; contact shadows
  (`props.contact_shadow`) under every standing object.

## Sets (`sets/`) — each has `build(frames)` + `shot(name, frames)` (+ optional `foreground(frames)` → FG layer)
| set | contents | shots |
|---|---|---|
| `church_nave` | layout exactly per §7: narthex door (west), nave with benches only along the walls, dome on a windowed drum with Christ Pantocrator, horos chandelier, candle stands, analogion, kliros, solea + ambo, iconostasis (Royal Doors; Christ RIGHT, Theotokos LEFT; deacon doors; Mystical Supper; feast row; three-bar cross), sanctuary + Holy Table, apse with the Platytera. No halos. | `doors_onepoint`, `nave_dolly`, `corner_twopoint`, `low_dome`, `side_iconostasis` |
| `monastery_cell` | 2.5×3 m, whitewashed walls, low beamed ceiling, deep-set window with moonlight shaft, icon corner (east) + red lampada, desk with books + candle, bed-bench, prayer rope on a hook | `corner_twopoint`, `desk_close`, `icon_corner` |
| `upper_room` | stone walls, small high windows (evening), flat beamed roof, stairs to the roof, clay lamps (niches, stand, table), jars, mats, cushions, long low table with bread and cups | `table_onepoint`, `corner_twopoint` |
| `rock_tomb` | limestone hillside, low arched entrance, disc stone in a sloped groove (rollable), rough chamber, arcosolium bench with linen cloths + the folded face cloth, dawn light | `exterior`, `exterior_roll`, `interior_out`, `bench` |

Sizes follow the §3 table (adult 1.70 m, door 2.1 m, candle stand 1.1 m, Royal Doors 2.2 m, iconostasis 4.9 m…).
Third-party assets: none — every model is built by these scripts (see `LICENSES.md`).
