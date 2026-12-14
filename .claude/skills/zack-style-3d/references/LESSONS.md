# LESSONS — every mistake caught so far and the rule it became (newest last)

## Build-out, 2026-12-14
| Seen | Cause | Rule / fix (in the code now) |
|---|---|---|
| Saturated cyan core and red caps came out pastel/white | AgX view transform desaturates bright emission | default colour = **Khronos PBR Neutral** (`build_stage(color_mode="neutral")`) |
| Cut faces steel-coloured instead of red | Boolean EXACT solver ignores the cutter's material | `slice_reveal(..., solver="MANIFOLD")` on watertight parts (`lathe(closed=True)`) |
| Skin pale/glassy, glow core pale | `ShaderNodeMix` inputs["A"] is the FLOAT socket | always `M.mix_rgb(nt)` |
| Everyone's eyes closed, mouths open | bpy 5.x new shape keys start at value 1.0 | reset every new key to 0 |
| Eyes at the world origin | `matrix_world` stale before `view_layer.update()` | `_bone_parent()` |
| Eyeball through the lids | radius from helper mesh only | radius = min(helper × 0.98, nearest lid × 0.955) |
| Arms T-posed on some bodies | axis-angle poses depend on the rest pose | poses are DIRECTIONS solved per bone |
| Spiky shoes, then visible toes | Displace + even-offset Solidify; then smoothed foot skin | parametric sneakers swept along the foot axis |
| Dark gap at the waist | shirt hem above the pants top | shirt hem overlaps the pants by 12 cm, covered skin hidden |
| Chalky white rims on sleeves | sheen tint white | sheen tint = garment colour |
| Helmet hair, hood-like bob | shell too far off the head, no clumps | shrinkwrap on a subdivided body, grooves, clamp the hairline edge, hug + inward curl |
| Brows as dots | face faces too big to paint | ray-cast crescent mesh + skin bind |
| Teal cheeks, waxy ears | full cyan rim + long SSS on people | `subject="people"` lighting + short skin SSS (0.005 m) |
| Nipples through shirts | body detail under thin cloth | house face/body targets `breast-point-decr 1.0` + rest smoothing of the shirt |
| A woman appeared for a male role | MakeHuman gender 0 = FEMALE | gender 1.0 for men (documented in CHARACTERS.md) |
| Eyes rolled up on the hook | look target guessed in front of the head | eye contact = `h.look(1, camera position after the hook move)` |
| Hands cut by the frame edge in the shock pose | camera too close for a wide pose | frame wide poses at ≥ 1.3 m (28 mm) or crop above the elbows |
| A grey curved shape in the background | low/side angle looked past the cyc's end | `build_stage(wide=2.5)` default (wider, deeper sweep) |
| The whole bright frame milky | bloom threshold 1.0 caught the bright cyc | render.py default bloom threshold 1.6 (dark ≥ 1.4) |
| Core washed to a pale block | emission strength 6+ under bloom | keep glow ≤ ~4.5 (animate with `animate_emission`) |
| Thin hair-like cracks | too many small steps, 1.6 mm wide | 2.8 mm ribbons, 12 straight runs with sharp kinks |
| Label ring on the floor under the core | tracking used the object origin (at its base) | `track_points` uses the bounding-box centre |
| Label repeated the caption ("THE CORE" + "THE CORE RUNS") | label written from the script | labels ADD information (a part name, a number), never the caption's words |
