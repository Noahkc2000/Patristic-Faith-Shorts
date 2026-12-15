"""Shot 3 (5.5–7.8 s) — "The tanker had just finished her sea trials." Low side profile, dolly along the new hull."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=66, stretch=1.07, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    K.dock_scene()
    rig = CamRig(target=(-0.45, 0.0, 0.17), dist=2.2, az=14, el=11, lens=40, fstop=2.8)
    rig.move(1, ctx.frames, "inOutSine", target=(0.35, 0.0, 0.17), az=20)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"BRIDGE": (K.SPLIT + 0.3, -0.15, K.Z1 + 0.12)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
