"""Shot 5, "Shouldn't the walls freeze them?" The whole dome turns to glassy ice around them."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=60, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    sc = K.cut_house(n, storm=False, tunnel=False, lamp_power=30)
    K.furs()
    fam = K.family(frames=n, face="worried", still=False)
    for i, (w, h) in enumerate(fam.items()):
        h.pose(8 + 2 * i, dict(K.lap(w, upperarm=(0.10, 0.30, -0.95), lowerarm=(-0.75, 0.55, 0.15), hand=(-0.8, 0.3, 0.3), curl=0.6),
                               clavicle_lift=9, head=[("X", -16), ("Z", 8 - 5 * i)]), frames=12)
    b = K._nodes(sc["dome"].data.materials[0])[1]
    for sock, a, c in (("Base Color", K.core.hex_lin("#E6EEF8"), K.core.hex_lin("#3FB4F2")), ("Roughness", 0.82, 0.16),
                       ("Emission Color", K.core.hex_lin("#1E8FE0"), K.core.hex_lin("#1E8FE0")), ("Emission Strength", 0.0, 0.38)):
        s = b.inputs[sock]
        for f_, v in ((1, a), (6, a), (30, c)):
            s.default_value = v
            s.keyframe_insert("default_value", frame=f_)
    rig = CamRig(target=(0.15, 0.55, 1.0), dist=4.6, az=8, el=4, lens=28, fstop=4)
    rig.move(1, n, "inOutSine", dist=4.0, az=2)
    rig.bake(1, n)
    cutaway.track_points({"WALL": (0.4, 1.5, 1.6)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
