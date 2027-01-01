"""Shot 18, "Which is why, on the ice," Up and away into the blizzard, to the height of the first frame."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=66, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.full_house(n)
    rig = CamRig(target=(-0.1, 0, 1.25), dist=4.2, az=-44, el=12, lens=28, fstop=8)
    rig.move(1, 20, "inOutSine", dist=4.5, az=-41)
    rig.move(21, n, "inOutCubic", target=(-0.35, 0, 0.75), dist=11.5, az=-24, el=27, roll=-5)
    rig.bake(1, n)
    cutaway.track_points({"DOME": (0, 0, 1.9)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
