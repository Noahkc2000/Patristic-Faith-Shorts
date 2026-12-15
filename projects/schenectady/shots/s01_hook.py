"""Shot 1 (hook, 0.0–3.0 s) — "A brand-new ship just snapped in half. Parked."
Frame 0 is the most striking moment: the tanker already broken at the pier, both ends dipping, the red fracture faces
open to the sky, the middle still rising. Low camera on the water at the bow quarter, whip-zoom in, then creep."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=86, stretch=1.04, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    s = K.dock_scene(fold_keys=[(1, 5.2, 0.06, "linear"), (40, 6.7, 0.078, "outCubic"), (86, 7.0, 0.08, "outSine")])
    rig = CamRig(target=(K.SPLIT, 0.0, 0.14), dist=1.7, az=34, el=24, lens=26, fstop=2.8)
    rig.hook_whip(1, frames=12, to_dist=1.05, az=30, el=26)
    rig.creep(13, ctx.frames, scale=0.9, az=22)
    rig.shake(2, amp=0.01, frames=5)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SPLIT": (K.SPLIT, 0.0, K.Z1 + 0.06)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": 1}}
