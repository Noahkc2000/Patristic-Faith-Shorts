"""Shot 10 (25.46–28.64 s) — "But below a certain temperature, it snaps. Like glass." Same bar, frosted and blue-lit.
No stretch at all: at "snaps" (≈ f55) a crack flashes straight across in 3 frames, the halves jump apart, glassy
chips fly, the camera shakes, then tilts to look into the gap at the flat granular faces on "glass" (≈ f82)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_lab as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=97, stretch=1.04, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.3, strength=0.4, size=0.5))
SNAP = 55


def build(ctx):
    sc = K.lab_scene(cold=True, halves=True, plate=False)
    gap = 0.024
    up = sc["upper"] + [sc["hi"]]
    K.move_upper(up, [(1, 0.0, "linear"), (SNAP, 0.0, "linear"), (SNAP + 5, gap, "backOut"), (ctx.frames, gap, "linear")])
    cr = K.crack("Crack", sc["g"]["crack"])
    for f, d in ((1, 0.0), (SNAP - 3, 0.0), (SNAP - 2, 0.012), (SNAP - 1, 0.03), (SNAP, 2 * K.H)):
        K.crack_depth(cr, f, d)
    animate(cr, "scale", [(SNAP, (1, 1, 1), "linear"), (SNAP + 1, (1, 1, 2.0), "linear"),
                          (SNAP + 2, (0.0001, 0.0001, 0.0001), "linear"), (ctx.frames, (0.0001, 0.0001, 0.0001), "linear")])
    K.shards(sc["g"], K.ZN + 0.004, SNAP + 1)
    rig = CamRig(target=(0.0, -0.005, K.ZN + 0.01), dist=0.72, az=-30, el=8, lens=40, fstop=2.8)
    rig.move(1, SNAP, "inOutSine", dist=0.6, az=-24)
    rig.shake(SNAP, amp=0.006, frames=6)
    rig.move(SNAP + 8, 84, "inOutCubic", target=(0.0, -0.005, K.ZN + gap * 0.5), dist=0.34, el=20, az=-18)
    rig.creep(84, ctx.frames, scale=0.97)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"CRACK": (0.0, -K.H + K.ND, K.ZN), "FACE": (0.0, -K.H * 0.3, K.ZN + gap * 0.5)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": SNAP}}
