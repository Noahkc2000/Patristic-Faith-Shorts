"""Shot 15 (38.76–41.46 s) — "Strong steel. Turned to glass. By the cold." The whole ship, broadside-high: the hull
and decks turn into ice-blue glass between "turned" (≈ f30) and "glass" (≈ f41); on "cold." (≈ f70) a crack flicks
across the glass deck at the fracture station."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=83, fps=30, bloom=True, bloom_args=dict(threshold=1.2, strength=0.45, size=0.6))


def build(ctx):
    s = K.dock_scene(crack_frames=(62, 78))
    g = s["g"]
    for k in ("hull", "boot", "bottom", "deck", "house", "dark", "funnel"):
        K.overlay(g[k], "glass", [(1, 0.0, "linear"), (28, 0.0, "linear"), (44, 1.0, "inOutCubic"),
                                  (ctx.frames, 1.0, "linear")])
    rig = CamRig(target=(0.0, 0.0, 0.05), dist=3.3, az=24, el=20, lens=30, fstop=5.6)
    rig.move(1, ctx.frames, "inOutSine", dist=2.9, az=30, el=22)
    rig.bake(1, ctx.frames)
    return {"events": {"reveal": 30}}
