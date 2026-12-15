"""Shot 7 (16.68–18.98 s) — "Nothing hit her. So what broke her?" ("Nobody touched her." cut 2026-12-15 for pace) The broken ship held in the calm:
high 3/4 from the bow side, a slow push, a sharp punch-in on "what"."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=66, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    K.dock_scene(fold_keys=[(1, 7.0, 0.08, "linear"), (ctx.frames, 7.1, 0.082, "linear")])
    rig = CamRig(target=(K.SPLIT + 0.05, 0.0, 0.1), dist=2.4, az=58, el=26, lens=30, fstop=4.0)
    rig.creep(1, 34, scale=0.94)
    rig.move(34, 40, "outExpo", dist=("*", 0.8))
    rig.creep(40, ctx.frames, scale=0.97)
    rig.bake(1, ctx.frames)
    return {}
