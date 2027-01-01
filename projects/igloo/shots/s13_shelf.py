"""Shot 13, "So they sleep on a raised shelf, where warm air gathers." The camera rides the warm air up to the furs."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=122, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, lamp_power=34)
    K.furs()
    fam = K.family(frames=n, face="neutral")
    for h in fam.values():
        h.blink(62)
    K.air_sheet(n, cold=[(1, 0.85), (n, 0.85)], level=[(1, 0.22), (n, 0.22)], warm=[(1, 0.0), (40, 0.05), (84, 0.75), (n, 0.8)], warm_from=1.10, ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), spread=0.16)
    for i in range(3):
        K.flow(f"FlowU{i}", [(LAMP.x - 0.12 + 0.12 * i, 0.50, 0.46), (LAMP.x - 0.16 + 0.10 * i, 0.55, 0.95), (LAMP.x + 0.05 + 0.10 * i, 0.60, 1.42 - 0.03 * i), (0.25 + 0.05 * i, 0.60, 1.72 - 0.05 * i), (0.90 + 0.10 * i, 0.60, 1.60 - 0.07 * i)],
               ORANGE, 24 + 9 * i, 74 + 9 * i, radius=0.024, head=0.09, strength=1.8)
    rig = CamRig(target=(-0.30, 0.4, 0.22), dist=2.3, az=-18, el=2, lens=30, fstop=4)
    rig.move(10, 70, "inOutCubic", target=(0.34, 0.55, 0.98), dist=3.9, az=-4, el=7)
    rig.move(71, n, "inOutSine", dist=3.6, az=2)
    rig.bake(1, n)
    cutaway.track_points({"SHELF": (0.3, 0.0, 0.46), "WARM": (0.4, 0.2, 1.4)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
