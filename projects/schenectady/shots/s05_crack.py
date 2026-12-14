"""Shot 5 (10.45–13.6 s) — "A crack tore across her deck, and down both sides." Close on the deck at the fracture
station: the bright crack runs from the centreline across the deck, then turns down the hull side; the ship is still
whole (it has not folded yet)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=90, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.2, strength=0.4, size=0.5))


def build(ctx):
    K.dock_scene(crack_frames=(6, 62))
    rig = CamRig(target=(K.SPLIT, -0.06, K.Z1 - 0.01), dist=0.95, az=28, el=26, lens=26, fstop=2.8)
    rig.move(1, 62, "inOutSine", target=(K.SPLIT, -0.17, K.Z1 - 0.07), az=18, el=14, dist=0.8)
    rig.creep(62, ctx.frames, scale=0.95)
    rig.shake(6, amp=0.007, frames=5)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"DECK": (K.SPLIT, 0.0, K.Z1), "SIDE": (K.SPLIT, -0.205, K.Z1 - 0.12)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": 6}}
