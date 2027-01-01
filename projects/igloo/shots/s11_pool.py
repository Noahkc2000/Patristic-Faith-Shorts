"""Shot 11, "It sinks and stays." The cold runs down into the tunnel, fills it like water, and stops at the floor."""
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
    K.cut_house(n, storm=False, lamp_power=40)
    K.studio_rig.area_light("TunnelFill", (-2.3, -2.2, 0.5), (-1.85, 0.2, -0.7), 0.9, 22, color="#D8E8FF")
    K.air_sheet(n, cold=[(1, 0.95), (n, 0.95)], level=[(1, TUN + 0.02), (30, -0.10), (n, -0.06)], ys=(0.012, 0.10, 0.19, 0.28, 0.37), spread=0.06)
    for i in range(3):
        x = -1.22 - 0.20 * i
        K.flow(f"FlowS{i}", [(x + 0.62, -0.02, 0.34 + 0.07 * i), (x + 0.20, -0.02, 0.20 + 0.06 * i), (x, -0.02, -0.08), (x - 0.04, -0.02, -0.56)],
               "#7FD4FF", 1 + 3 * i, 20 + 3 * i, radius=0.034, head=0.12, strength=1.6)
    rig = CamRig(target=(-1.55, 0.1, -0.24), dist=3.3, az=-9, el=8, lens=32, fstop=5)
    rig.move(1, n, "inOutSine", target=(-1.70, 0.05, -0.38), dist=2.75, az=-3)
    rig.bake(1, n)
    cutaway.track_points({"COLD": (-1.75, 0.0, -0.45)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
