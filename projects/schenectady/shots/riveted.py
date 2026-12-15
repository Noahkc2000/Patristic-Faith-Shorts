"""Shot 13a (34.16–38.54 s) — left panel: riveted plating; the crack stops at the plate's edge on "edge"/"stopped"."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_panel as K
from blender_engine import cutaway

SHOT = dict(frames=132, stretch=1.09, fps=30, bloom=True, bloom_args=dict(threshold=1.2, strength=0.4, size=0.5))


def build(ctx):
    r = K.riveted(ctx.frames)
    cutaway.track_points({"EDGE": r["tip"]}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"stop": K.F_EDGE}}
