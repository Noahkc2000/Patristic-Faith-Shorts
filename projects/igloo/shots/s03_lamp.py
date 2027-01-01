"""Shot 3, "Outside, a storm howls, and they've got one small lamp." From the storm, past the wall, to the lamp."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=112, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, tunnel=False, lamp_power=30, n_snow=1200)
    K.blizzard(n, n=700, box=(9, 2.4, 7), center=(0, -5.6, 2.4), seed=9, name="NearSnow")
    K.furs()
    K.family(frames=n)
    rig = CamRig(target=(-0.5, 0.5, 1.15), dist=8.2, az=-46, el=9, lens=28, fstop=5.6)
    rig.move(1, 46, "inOutSine", dist=7.4, az=-40)
    rig.move(47, 82, "inOutCubic", target=(LAMP.x, LAMP.y - 0.02, LAMP.z + 0.03), dist=1.15, az=-14, el=17, fstop=2.8)
    rig.move(83, n, "inOutSine", dist=0.98, az=-6)
    rig.bake(1, n)
    cutaway.track_points({"LAMP": (LAMP.x, LAMP.y, LAMP.z + 0.06)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
