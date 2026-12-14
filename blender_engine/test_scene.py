"""Baseline look test: cyclorama + 3-point/cyan-rim rig + glass-and-metal capsule with a glowing core,
a 3-second wide-macro push-in (hook whip → creep), a cutaway slice, a damped impact shake.

    python3 blender_engine/test_scene.py                         # still of frame 60 → projects/test_preview.png
    python3 blender_engine/test_scene.py --mood dark --frame 75  # dark spotlight look
    python3 blender_engine/test_scene.py --anim --preset draft   # 90-frame half-res animation → projects/test_anim/
    blender -b -P blender_engine/test_scene.py -- --preset final # same thing from the Blender app (owner PC, GPU)
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from blender_engine import core, cutaway, studio_rig  # noqa: E402
from blender_engine.camera_and_motion import CamRig  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--preset", default="preview")
ap.add_argument("--mood", default="bright")
ap.add_argument("--frame", type=int, default=60)
ap.add_argument("--anim", action="store_true")
ap.add_argument("--out", default=None)
ap.add_argument("--no-cut", action="store_true")
ap.add_argument("--color", default="neutral", help="neutral (default: keeps glows + caps saturated) | agx")
a = ap.parse_args(core.args_after_dashes())

sc = core.reset_scene(frames=90)
parts = cutaway.capsule()
hero_c = (0, 0, 0.22)
studio_rig.build_stage(a.mood, scale=0.42, center=hero_c, color_mode=a.color)
core.set_render(a.preset)
core.bloom(threshold=1.4 if a.mood != "bright" else 1.6, strength=0.3, size=0.45)  # bright cyc must not bloom

# camera: wide 26 mm macro, f/2.8 on the core. The aim point sits a little BELOW the hero so the hero lands in the
# upper part of the 9:16 frame (captions live at y≈72 %).
rig = CamRig(target=(0, 0, 0.13), dist=1.0, az=-52, el=16, lens=26, fstop=2.8, focus_offset=(0, 0, 0.03))
rig.hook_whip(1, frames=12, to_dist=0.64, az=-44, el=12)       # 0.0–0.4 s: fast push-in, hard deceleration
rig.creep(13, 90, scale=0.9, az=-40)                             # then a slow continuous creep
rig.orbit(40, 75, deg=14)                                       # reveal arc as the cut opens
rig.shake(52, amp=0.006, frames=5)                              # impact when the slice lands
rig.bake(1, 90)

if not a.no_cut:  # the front half of the glass slides away: cap colour shows the cut faces of the metal parts
    for k in ("Cap_Top", "Cap_Bottom"):   # ribs + core stay whole: the slice reveals them inside the cut shell
        cutaway.slice_reveal(parts[k], axis="Y", f0=36, f1=52, cap="cap_red", side=-1, ease_name="outCubic")
    cutaway.slice_reveal(parts["glass"], axis="Y", f0=36, f1=52, cap="glass", side=-1, ease_name="outCubic")

cutaway.track_points({"CORE": parts["core"], "CAP": parts["Cap_Top"], "STAND": parts["stand"]},
                     core.PROJECTS / "test_track.json", 1, 90)

if a.anim:
    out = Path(a.out or core.PROJECTS / "test_anim")
    core.render_frames(out, 1, 90)
else:
    sc.frame_set(a.frame)
    core.render_still(a.out or core.PROJECTS / "test_preview.png")
