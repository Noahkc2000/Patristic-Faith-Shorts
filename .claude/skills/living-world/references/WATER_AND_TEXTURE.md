# Water and texture — premium stylized, never photoreal (living-world)

Code: `PremiumWater`, `WaterContact`, `WATER_PALETTES` (src/engine/world/PremiumWater.tsx); `GalileeBoat`, `LAKE_WAVES`
(BackgroundLife.tsx). Sources: Sea of Thieves SIGGRAPH 2018, Wind Waker foam lines (80.lv), Ghibli water.

## 1. What made our old water cheap
Rows of identical dashes across the whole width (a pattern, not waves) · one flat colour · no reflection of the far shore ·
no foam where water touches things · boats sitting ON the water like stickers · nothing moving on it.

## 2. The six layers of `PremiumWater`
1. Colour by distance (Fresnel): far = sky-tinted and pale, near = the water's own deep teal; greener shallows near the shore.
2. Reflection: pass the far hills/town as `reflect`; it is mirrored, blurred and broken by horizontal slivers that shift.
3. Crests at two scales placed in WORLD space through the camera: they get smaller and closer together with distance,
   appear and fade (short-crested, never a fixed stamp) and drift toward the shore. Highlight on the crest, darker trough under it.
4. Cat's-paws: soft ragged wind patches drifting across (more with `wind`).
5. Glitter: short-lived glints in the column under the sun (`sunX`), bigger near, mostly horizontal.
6. Shore swash: the water sheet runs up fast and drains slowly (period `swashT` ≈ 4 s on a lake), with a foam lace, a darker
   wet-sand band and a few bubbles.
Palettes: `galileeMorning`, `galileeDawn`, `galileeNoon`, `seaDusk` (make a new one per hour; keep the ink look).

## 3. Things in the water
- Boats: hull clipped at the waterline (nothing below shows), a foam lip along the waterline, brighter at the bow when
  moving, a Kelvin wake (two arms at 19.5°) squashed by perspective (camH / Z), heave and pitch from `buoyancy` (the waves
  under the bow and stern), a soft dark reflection.
- Posts, rocks, wading legs: `WaterContact` (a foam ring hugging the object + 2–3 rings spreading).
- Calm water: foam ONLY around objects and at the shore (Sea of Thieves). Wind: more crests, more cat's-paws.

## 4. Texture elsewhere
- Paving and walls: lines in true perspective, thinner with distance; stone courses denser near; a few soft rain streaks
  under parapets; a damp band at the base (no noise overlays).
- Sand: pebbles of 3–4 tones sized by depth, shells, footprints along a path; wet band at the water.
- Grass: tufts of 2–3 blades that sway in the shot's wind, denser and taller near; flowers only where the season allows.
- Texture lives in the LIGHT (painted-light): keep shadows and far areas calm.
