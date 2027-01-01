"""Shot 10, "Cold air is heavy." Blue air slides off the floor and down into the tunnel."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=48, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, lamp_power=30)
    K.furs()
    K.family(who=("father", "girl"), frames=n)
    K.air_sheet(n, cold=[(1, 0.85), (n, 0.92)], level=[(1, 0.62), (10, 0.55), (n, 0.10)], ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), spread=0.25)
    for i in range(3):
        K.flow(f"FlowD{i}", [(0.0 - 0.1 * i, 0.0, 0.42 + 0.1 * i), (-0.6, -0.01, 0.30 + 0.09 * i), (-1.06 - 0.12 * i, -0.01, 0.02 + 0.05 * i), (-1.28 - 0.13 * i, -0.01, -0.5 + 0.06 * i)],
               "#7FD4FF", 2 + 5 * i, 32 + 5 * i, radius=0.027, head=0.10, strength=1.6)
    rig = CamRig(target=(-0.95, 0.2, 0.05), dist=4.2, az=9, el=5, lens=28, fstop=5)
    rig.move(1, n, "inOutSine", target=(-1.05, 0.2, -0.12), dist=3.75, az=3)
    rig.bake(1, n)
    cutaway.track_points({"COLD": (-1.2, 0, -0.35)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
