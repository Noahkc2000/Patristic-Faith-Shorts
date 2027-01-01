"""Shot 14, "And the heat itself?" The whole house: warm on top, cold below. Where does the heat come from?"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=50, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, lamp_power=30)
    K.furs()
    K.family(frames=n)
    K.air_sheet(n, cold=[(1, 0.85), (n, 0.85)], level=[(1, 0.16), (n, 0.16)], warm=[(1, 0.8), (n, 0.85)], warm_from=0.98, ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), spread=0.2)
    rig = CamRig(target=(-0.55, 0.3, 0.52), dist=7.6, az=-14, el=6, lens=30, fstop=8)
    rig.move(1, n, "inOutSine", target=(-0.40, 0.3, 0.62), dist=5.7, az=6)
    rig.bake(1, n)
    cutaway.track_points({"TOP": (0, 0, 1.5), "LOW": (-1.6, 0, -0.5)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
