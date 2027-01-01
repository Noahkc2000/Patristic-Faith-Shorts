"""Shot 17, "The snow just keeps it." Heat reaches the dome and turns back in; the storm stays out."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=62, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    import math
    K.cut_house(n, lamp_power=36, n_snow=1300)
    K.furs()
    K.family(frames=n, face="neutral")
    K.air_sheet(n, cold=[(1, 0.85), (n, 0.85)], level=[(1, 0.12), (n, 0.12)], warm=[(1, 0.5), (n, 0.9)], warm_from=0.95, ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), spread=0.2)
    for i, a in enumerate((158, 136, 115)):
        r_, s_ = math.radians(a), math.radians(a - 15)
        p = lambda t, k: (R * k * math.cos(t), -0.03, H * k * math.sin(t))
        K.flow(f"FlowK{i}", [p(r_, 0.66 + 0.06 * i), p(r_, 0.84), p((r_ * 0.7 + s_ * 0.3), 0.95), p((r_ * 0.3 + s_ * 0.7), 0.95), p(s_, 0.82), p(s_, 0.66 + 0.06 * i)], ORANGE,
               3 + 5 * i, 32 + 5 * i, radius=0.026, head=0.095, strength=1.8, tail=0.0)
    rig = CamRig(target=(-0.1, 0.3, 0.95), dist=6.2, az=9, el=5, lens=30, fstop=7)
    rig.move(1, n, "inOutSine", dist=5.4, az=-3)
    rig.bake(1, n)
    cutaway.track_points({"HEAT": (-0.6, 0, 1.5)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
