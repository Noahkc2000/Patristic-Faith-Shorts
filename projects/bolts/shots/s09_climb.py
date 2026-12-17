"""Shot 9 — "so as the jet climbs, cabin air pushes it outward," In flight: the nose climbing through broken cloud;
red arrows push OUT through the captain's windscreen from inside, growing as the jet climbs."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
import kit_bolt as B
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=88, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(seed=7)
    g = sc["g"]
    K.bolt_ring(g, scale=1.6)
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    gb = B.mats()
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    arrows = []
    for k, (dx, dt) in enumerate(((-0.17, -8), (0.15, -8), (-0.17, 8), (0.15, 8), (0.0, 0))):
        p = K.P(cx + dx, ct + dt, -0.05)
        nn = K.N(cx + dx, ct + dt)
        a = B.arrow(gb, f"Out{k}", p, nn, 0.42, gb["arrow"], r=0.022)
        B.grow(a, 8 + k * 4, frames=10, final=0.7)
        animate(a, "scale", [(18 + k * 4, (0.7, 0.7, 0.7), "linear"), (ctx.frames, (1.15, 1.15, 1.25), "inOutSine")])
        arrows.append(a)
    c = K.P(cx, ct)
    rig = CamRig(target=tuple(c), dist=3.4, az=140, el=26, lens=30, fstop=4.0, roll=-4)
    rig.move(1, ctx.frames, "inOutSine", dist=2.7, az=132, roll=-6)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SCREEN": tuple(c)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
