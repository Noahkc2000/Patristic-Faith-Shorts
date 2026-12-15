"""Shot 13b — right panel: welded plating; the same crack crosses the weld beads and runs to the bottom."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_panel as K

SHOT = dict(frames=132, stretch=1.09, fps=30, bloom=True, bloom_args=dict(threshold=1.2, strength=0.4, size=0.5))


def build(ctx):
    r = K.welded(ctx.frames)
    return {"events": {"through": r["f_end"]}}
