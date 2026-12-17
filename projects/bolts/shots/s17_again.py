"""Shot 17 — "Five months later, he's flying again." A clear sky; the nose climbing away with a whole windscreen,
its 90 bolts catching the sun."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=60, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(seed=13)
    K.bolt_ring(sc["g"], scale=1.6)
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    c = K.P(cx, ct)
    rig = CamRig(target=(c.x - 0.8, c.y, c.z), dist=5.5, az=112, el=-4, lens=30, fstop=5.6, roll=-6)
    rig.move(1, ctx.frames, "inOutSine", dist=4.8, az=120, roll=-8)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SCREEN": tuple(c)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
