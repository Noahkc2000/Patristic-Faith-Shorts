"""Shot 8 — "You see, this windscreen bolts on from the outside," The pivot: the nose in daylight; the windscreen
lifts OUT of its frame (exploded view) with its bolts above it, then they all slide back in from the outside.
Blue arrows show the direction it was fitted: from outside, inward."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
import kit_bolt as B
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=82, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(captain_glass=False, clouds=False)
    g = sc["g"]
    glass = K.captain_screen(g)
    bolts = K.bolt_ring(g, scale=1.6, parent=glass)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    n = K.N(cx, ct)
    seat = glass.location.copy()
    out = seat + n * 0.5
    animate(glass, "location", [(1, seat, "linear"), (6, seat, "linear"), (24, out, "inOutCubic"),
                                (44, out, "linear"), (66, seat, "inOutCubic")])
    gb = B.mats()
    for k, (u, v) in enumerate(((-0.18, 0.0), (0.18, 0.0))):
        base = out + n * 0.35 + K.Vector((u, 0, 0))
        a = B.arrow(gb, f"In{k}", base, -n, 0.32, gb["arrow_cyan"], r=0.02)
        B.grow(a, 30 + k * 3, frames=8)
        animate(a, "scale", [(56, (1, 1, 1), "linear"), (66, (0.001, 0.001, 0.001), "inCubic")])
    c = K.P(cx, ct)
    rig = CamRig(target=tuple(c + n * 0.2), dist=2.6, az=128, el=20, lens=32, fstop=4.0)
    rig.move(1, ctx.frames, "inOutSine", az=118, dist=2.3)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"OUTSIDE": tuple(out + n * 0.3), "FRAME": tuple(K.P(K.WS["x1"], ct, 0.02))},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
