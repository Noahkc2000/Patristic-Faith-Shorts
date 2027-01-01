"""Shot 9, "So the way in is a tunnel below the floor." The camera travels down the way in and up through the floor."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=114, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, lamp_power=34)
    K.furs()
    K.family(frames=n)
    K.studio_rig.area_light("TunnelFill", (-2.2, -2.4, 0.2), (-2.0, 0.3, -0.5), 1.2, 16, color="#CFE4FF")
    K.flow("FlowPath", [(-4.3, 0.10, 0.42), (-3.55, 0.10, 0.10), (-3.0, 0.10, -0.42), (-2.2, 0.10, -0.50), (-1.5, 0.10, -0.48), (-1.18, 0.10, -0.10),
                        (-1.02, 0.12, 0.45), (-0.62, 0.14, 0.62)], "#FFD21E", 14, 88, radius=0.032, head=0.13, tail=0.0, strength=1.5)
    rig = CamRig(target=(-3.2, 0.1, 0.05), dist=4.2, az=-24, el=12, lens=28, fstop=6)
    rig.move(6, 62, "inOutSine", target=(-2.0, 0.1, -0.22), dist=3.3, az=-4, el=3)
    rig.move(63, n, "inOutSine", target=(-1.0, 0.2, 0.25), dist=4.4, az=5, el=4)
    rig.bake(1, n)
    cutaway.track_points({"TUNNEL": (-2.3, 0.0, -0.45), "FLOOR": (-0.5, 0, 0.0)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
