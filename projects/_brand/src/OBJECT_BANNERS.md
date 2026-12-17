# Object banners (Hard to Fathom, 2026-12-17)
Real 3D objects instead of emoji (owner: "not too cartoonish … a decent amount of detail").
1. Models: Poly Haven (CC0, no credit needed) → `python3 <fetch>` into assets/models/polyhaven/ (git-ignored).
2. Render each: `python3 render_object.py NAME objects/NAME.png YAW ELEV 900` (Cycles CPU, studio HDRI, transparent).
   Angles used: objects/list.txt. Gears are modelled: `python3 render_gears.py objects/gears.png` (then the dark-gap lift in the commit notes).
3. Compose: `python3 compose_object_banners.py` → ../hard_to_fathom_banner_objects_{A,B,C}_2560x1440.png
   A navy blueprint (investigation desk) · B brand yellow (workshop) · C blue sunburst (explorer).
