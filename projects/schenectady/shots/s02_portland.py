"""Shot 2 — "Portland, 1943. No storm." The rewind: the same ship WHOLE and calm at the pier, wide, slow truck."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=72, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    K.dock_scene()
    rig = CamRig(target=(0.1, 0.0, 0.08), dist=3.0, az=62, el=23, lens=30, fstop=4.0)
    rig.move(1, ctx.frames, "inOutSine", az=54, dist=2.85)
    rig.bake(1, ctx.frames)
    return {}
