"""Shot 16, "It's their own bodies, and that one small lamp." The heat view: four bodies and a lamp."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=88, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, tunnel=False, lamp_power=6)
    K.furs()
    fam = K.family(frames=n)
    K.heat_view(list(fam.values()), frames=n, keep_eyes=True)
    K.flow("FlowLamp", [(LAMP.x + dx, LAMP.y - 0.05, LAMP.z + 0.20 + 0.34 * t) for t, dx in ((0, 0.0), (0.33, 0.025), (0.66, -0.025), (1, 0.01))],
           "#FF7A12", 54, 74, radius=0.016, head=0.055, strength=1.5, tail=0.0)
    import bpy
    for o in [o for o in bpy.data.objects if o.name.startswith("FlowLamp")]:      # no speck above the lamp before the arrow starts
        for f, hid in ((1, True), (55, False)):
            o.hide_render = hid
            o.keyframe_insert("hide_render", frame=f)
    for i, (w, h) in enumerate(fam.items()):
        up, fwd = dict(mother=(0.20, 0.92), girl=(0.24, 0.62)).get(w, (0.24, 0.30))  # the wall slopes in over these two
        hd = K.head_at(h)
        K.flow(f"FlowB{i}", [hd + Vector((dx, -fwd, 0.21 + up * t)) for t, dx in ((0, 0.0), (0.33, 0.025), (0.66, -0.025), (1, 0.01))], "#FF7A12",
               5 + 4 * i, 34 + 4 * i, radius=0.016, head=0.055, strength=1.5, tail=0.0)
    rig = CamRig(target=(0.42, 0.6, 0.95), dist=4.3, az=6, el=5, lens=30, fstop=5)
    rig.move(1, 42, "inOutSine", dist=3.95, az=0)
    rig.move(43, 70, "inOutCubic", target=(LAMP.x + 0.16, LAMP.y, 0.62), dist=2.3, az=-6)
    rig.move(71, n, "inOutSine", dist=2.1)
    rig.bake(1, n)
    cutaway.track_points({"BODY": (0.35, 0.5, 1.0), "LAMP": (LAMP.x, LAMP.y, LAMP.z + 0.05)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json", "events": {"reveal": 2}}
