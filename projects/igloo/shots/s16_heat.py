"""Shot 16, "It's their own bodies, and that one small lamp." The heat view: four bodies and a lamp."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=104, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, tunnel=False, lamp_power=6)
    K.furs()
    fam = K.family(frames=n, asleep=True)
    K.heat_view(list(fam.values()), frames=n)
    for i, (w, h) in enumerate(fam.items()):
        up, fwd = dict(mother=(0.20, 0.92), girl=(0.24, 0.62)).get(w, (0.24, 0.30))  # the wall slopes in over these two
        hd = K.head_at(h)
        K.flow(f"FlowB{i}", [hd + Vector((dx, -fwd, 0.21 + up * t)) for t, dx in ((0, 0.0), (0.33, 0.025), (0.66, -0.025), (1, 0.01))], "#FF7A12",
               5 + 4 * i, 34 + 4 * i, radius=0.016, head=0.055, strength=1.5, tail=0.0)
    rig = CamRig(target=(0.42, 0.6, 0.95), dist=4.3, az=6, el=5, lens=30, fstop=5)
    rig.move(1, 56, "inOutSine", dist=3.95, az=0)
    rig.move(57, 82, "inOutCubic", target=(LAMP.x + 0.36, LAMP.y, 0.80), dist=2.55, az=-6)
    rig.move(83, n, "inOutSine", dist=2.35)
    rig.bake(1, n)
    cutaway.track_points({"BODY": (0.35, 0.5, 1.0), "LAMP": (LAMP.x, LAMP.y, LAMP.z + 0.05)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json", "events": {"reveal": 2}}
