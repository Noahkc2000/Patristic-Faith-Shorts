"""Shot 16 (41.68 s → end) — "That's why, one calm night..." The ship whole and calm at the dock; the camera eases
into the hook's exact framing (s01 frame 1: dist 1.7, az 34, el 24) while the first glint of the crack appears on the
deck at the fracture station — then the loop whips back into frame 1, where she has already snapped."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=60, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    K.dock_scene(crack_frames=(44, 110))
    rig = CamRig(target=(K.SPLIT, 0.0, 0.14), dist=2.35, az=48, el=19, lens=26, fstop=2.8)
    rig.move(1, ctx.frames, "inOutCubic", dist=1.7, az=34, el=24)
    rig.bake(1, ctx.frames)
    return {"events": {}}
