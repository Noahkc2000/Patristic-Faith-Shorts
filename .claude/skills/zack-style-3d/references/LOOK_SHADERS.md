# LOOK + SHADERS — "tactile plasticity" (code: `blender_engine/materials.py`)

Everything is Principled BSDF (Blender 5.x socket names). One level of stylisation for the whole video: smooth, clean,
slightly glossy, poreless, true colours. Spend the realism budget on LIGHT and MOTION, not on texture noise.

## 1. The presets (`M.get(name)` or the functions)
| Surface | Function | Values (brief → code) | Notes |
|---|---|---|---|
| Skin (people) | `skin(name, tone)` | SSS **0.35** · scale **0.005 m** · radius (1, 0.35, 0.2) · roughness **0.44** · coat 0.06 / 0.45 · colour drift 4 % | brief asked SSS 0.35–0.5 / scale 0.02 / rough 0.28–0.35 / coat 0.2 — on full-body people that read as WAX (ears, fingers glowed) and glassy; the measured values above are the house skin. Tones: `skin_light #F1C7A8`, `skin_tan #D9A07A`, `skin_medium #B97A55`, `skin_deep #7A4B32` |
| Tissue / organ props | `tactile(name, colour)` / `M.get("muscle")` … | SSS **0.38–0.5** · scale **0.02** · roughness **0.28–0.35** · coat **0.2** | the brief's values — right for silicone-like organs and cutaway tissue, never gore colours (PAL tissue list) |
| Brushed metal | `brushed_metal(name, colour, roughness=0.22, axis="Z")` | metallic **1** · roughness **0.22** · anisotropic 0.65 along `axis` · streak noise ±17 % | steel `#A3AAB3`, aluminium `#D5D9DE`, dark_steel, copper, brass. Needs the black FLAGS to read as metal (studio_rig.flags) |
| Glass | `glass(tint="#EAF6FF")` + `cutaway.glass_shell(ob, 0.003)` | transmission **0.95** · roughness **0.05** · IOR **1.45** | always give glass THICKNESS (shell) — a single sheet renders as a ghost |
| Cut caps | `flat_cap("cap_red")` / `"cap_cyan"` | `#FF4D4D` / `#00E5FF`, roughness 0.5, a 0.06 self-glow so the cut reads in shadow | the solid colour on every boolean cut face |
| Glowing core / filament | `glow_core("core_cyan"|"core_amber", strength)` | hot pale centre → saturated edge (Layer Weight facing); emission 1.5 base | keep ≤ ~4.5 when bloom threshold is 1.4, or it washes to a pale block; animate with `cutaway.animate_emission` |
| Plastic | `plastic(name, colour, roughness=0.3, coat=0.15)` | | product shells, buttons, HUD-coloured parts |
| Rubber | `rubber()` | `#22252A`, rough | tyres, seals, cables |
| Fluids | `translucent_fluid("fluid_amber"|"fluid_clear")` | transmission 0.85 + volume tint | blood is NEVER realistic red liquid; use clean amber/clear |
| Blueprint wire | `cutaway.blueprint(ob)` / `wire_glow()` | cyan `#38BDF8` emissive wireframe 2.5 mm | the "dark spotlight + blueprint" layout mode |
| Clothes | `Human._cloth_mat` | roughness 0.72, sheen 0.25 tinted to the garment colour, faint weave bump | sheen tint MUST be the garment colour (white sheen = chalky rims) |
| Hair | `Human._hair_mat` | stretched-noise bump, roughness 0.58, tinted sheen, no coat | sculpted-shell hair, never particles |

## 2. Colour rules
- Saturated, true colours (PBR Neutral keeps them). One accent family per video (cyan OR amber core), red caps for cuts.
- Clothes: solid, mid-saturation, never pure white (`#F2F3F5` max) or pure black (`#2B2E33` min) — pure values clip.
- People of every skin tone across the channel; vary age, build, hair (the Human seeds give unique faces).

## 3. Pitfalls (each cost a re-render)
- `ShaderNodeMix` has three socket sets with the same names — `inputs["A"]` is the FLOAT socket. Use `M.mix_rgb(nt)`.
- Emission + AgX = pastel; we use PBR Neutral (STAGE_LIGHT.md).
- New materials in bpy 5.x always have nodes; `use_nodes` is legacy.
- A material named in `bpy.data.materials` is reused by `get()` — give variants their own names.
