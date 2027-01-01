"""Shot 2, "Inside, it's warm." The family in the lamp glow, seen through the sliced wall."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=44, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, tunnel=False, lamp_power=34)
    K.furs()
    fam = K.family(frames=n, face="neutral")
    rig = CamRig(target=(0.50, 0.55, 0.92), dist=3.9, az=-9, el=6, lens=30, fstop=3.5)
    rig.move(1, n, "inOutSine", dist=3.45, az=-3)
    rig.bake(1, n)
    cutaway.track_points({"LAMP": tuple(LAMP)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
