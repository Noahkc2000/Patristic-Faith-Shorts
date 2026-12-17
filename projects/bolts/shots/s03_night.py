"""Shot 3 — "The night before, his windscreen was replaced." The hangar at night: one warm work lamp on the nose; the
new windscreen comes in from OUTSIDE and settles into its frame."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=72, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.night_scene()
    g = sc["g"]
    glass = K.captain_screen(g)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    n = K.N(cx, ct)
    seat = glass.location.copy()
    animate(glass, "location", [(1, seat + n * 0.55 + K.Vector((0.0, 0.0, 0.25)), "linear"),
                                (40, seat + n * 0.04, "inOutCubic"), (52, seat, "outCubic")])
    animate(glass, "rotation_euler", [(1, (0.0, 0.18, 0.08), "linear"), (40, (0, 0, 0), "inOutCubic")])
    c = K.P(cx, ct)
    rig = CamRig(target=(c.x - 0.1, c.y, c.z), dist=3.2, az=150, el=18, lens=35, fstop=4.0)
    rig.move(1, ctx.frames, "inOutSine", dist=2.6, az=158, el=14)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SCREEN": tuple(c)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
