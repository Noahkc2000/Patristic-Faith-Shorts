"""Shot 11 (28.86–30.30 s) — "That night was cold enough." Low along the deck toward the bridge house: frost creeps
over the red deck, the pipes and the hull in patches (peaks on "cold" ≈ f26); colder moonlight."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
import kit_ship as K
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=50, stretch=1.12, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    s = K.dock_scene()
    g = s["g"]
    # patches, not a white-out: the paint must still read as a ship (first try at 0.78 turned it into a white model)
    # fine, soft rime (a coarse sharp noise read as camouflage — 2026-12-14)
    for k, sc, amt in (("deck", 320.0, 0.62), ("hull", 260.0, 0.5), ("dark", 300.0, 0.6)):
        K.overlay(g[k], "frost", [(1, 0.05, "linear"), (34, amt, "outCubic"), (ctx.frames, amt + 0.02, "linear")],
                  noise_scale=sc, sharp=2.2)
    moon = bpy.data.objects["Moon"]
    moon.data.energy *= 1.5
    moon.data.color = (0.55, 0.7, 1.0)
    rig = CamRig(target=(K.SPLIT + 0.25, 0.0, K.Z1 + 0.05), dist=0.95, az=-62, el=11, lens=30, fstop=2.8)
    rig.move(1, ctx.frames, "inOutSine", dist=0.82, az=-56, el=13)
    rig.bake(1, ctx.frames)
    return {"events": {}}
