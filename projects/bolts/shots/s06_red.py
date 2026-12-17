"""Shot 6 — "Eighty-four were too thin," The ring of 90 seen square-on; a red wave runs round it and 84 bolts turn
red (the six A211-7D were a different fault — too short — so they stay unmarked here)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, pop_in

SHOT = dict(frames=44, fps=30, bloom=True, bloom_args=dict(threshold=1.5, strength=0.35, size=0.5))


def build(ctx):
    sc = K.night_scene(exposure=-0.1)
    g = sc["g"]
    K.captain_screen(g)
    bolts = K.bolt_ring(g, scale=1.6)
    reds = K.bolt_ring(g, scale=1.75, name="Red")
    bad = set(K.bad_indices())
    import bpy
    for i, r in enumerate(reds):
        if i not in bad:
            bpy.data.objects.remove(r, do_unlink=True)
            continue
        r.data = r.data.copy()
        r.data.materials.clear()
        r.data.materials.append(g["bolt_bad"])
        r.location += r.matrix_world.to_3x3() @ K.Vector((0, 0, 0.0015))
        pop_in(r, 3 + int(i * 26 / 90), frames=5)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    c = K.P(cx, ct)
    n = K.N(cx, ct)
    rig = CamRig(target=tuple(c), dist=1.35, az=180 - 32, el=40, lens=32, fstop=4.0)
    rig.move(1, ctx.frames, "inOutSine", dist=1.22, az=152)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"RING": tuple(K.P(K.WS["x1"], ct, 0.03))}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
