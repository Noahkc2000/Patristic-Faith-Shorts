"""Shot 6 (13.6–16.1 s) — "Her bottom held, so she folded like a hinge." Broadside: the halves rotate about the intact
bottom plates — the middle rises clear of the water, both ends dip. The glowing crack lines hide as the gap opens."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=72, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    s = K.dock_scene(crack_frames=(-40, -10), fold_keys=[(1, 0.0, 0.0, "linear"), (10, 0.0, 0.0, "linear"),
                                                         (52, 7.0, 0.08, "inOutCubic"), (72, 7.0, 0.08, "linear")])
    # The glow thins away WHILE the gap opens (frames 12→32), never in one frame (PC review 2026-12-15: a hard hide at
    # frame 13 made the crack vanish before any gap was visible).
    from blender_engine.camera_and_motion import ease as E
    for ob in s["crack"]:
        w = ob.data.bevel_depth
        for f in range(12, 33):
            ob.data.bevel_depth = w * (1.0 - E("inOutSine", (f - 12) / 20))
            ob.data.keyframe_insert("bevel_depth", frame=f)
        for f, h in ((1, False), (32, False), (33, True)):
            ob.hide_render = h
            ob.keyframe_insert("hide_render", frame=f)
    rig = CamRig(target=(K.SPLIT, 0.0, 0.06), dist=2.6, az=4, el=4, lens=35, fstop=4.0)
    rig.creep(1, ctx.frames, scale=0.9, az=10)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"HINGE": (K.SPLIT, -0.21, K.Z0 + 0.03)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
