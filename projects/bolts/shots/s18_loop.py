"""Shot 18 — "And that's how, one June morning..." Back at 17,000 ft, the windscreen still whole; the camera drifts
to exactly the hook's opening framing, so the whip into frame 1 is seamless (same sky, same angle)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=68, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene()
    K.bolt_ring(sc["g"], scale=1.6)
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    win = K.P((K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2)
    tgt = (win.x - 0.75, win.y + 0.15, win.z + 0.30)
    rig = CamRig(target=tgt, dist=9.5, az=172, el=10, lens=30, fstop=4.0)
    rig.move(1, ctx.frames, "inOutCubic", dist=6.0, az=158, el=14)     # = s01_hook frame 1
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SCREEN": tuple(win)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
