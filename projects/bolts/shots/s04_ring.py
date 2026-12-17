"""Shot 4 — "Ninety bolts hold it on." Same night set; the 90 bolt heads pop in around the windscreen edge in one
fast sweep (≈ 3 per frame), camera orbiting a little."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, pop_in

SHOT = dict(frames=42, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.night_scene()
    g = sc["g"]
    K.captain_screen(g)
    bolts = K.bolt_ring(g, scale=1.6)
    for i, b in enumerate(bolts):
        pop_in(b, 3 + i // 3, frames=5)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    c = K.P(cx, ct)
    rig = CamRig(target=(c.x, c.y, c.z), dist=1.55, az=148, el=34, lens=32, fstop=4.0)
    rig.move(1, ctx.frames, "inOutSine", az=160, el=30, dist=1.45)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"RING": tuple(K.P(K.WS["x1"], ct, 0.03))}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
