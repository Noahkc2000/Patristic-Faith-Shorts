"""Shot 7 — "but they still fit, so nobody noticed." The joint cut in half: the thin bolt comes down and screws
home — it seats flush, looks perfect. The camera pulls back and settles: nothing looks wrong."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_bolt as B
from blender_engine import studio_rig, cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=76, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))
Z0 = 0.7


def build(ctx):
    g = B.mats()
    j = B.joint(g, B.THIN, x=0.0, bad=True, name="J")
    j["group"].location.z = Z0
    bolt = j["bolt"]
    # comes in from above (outside) turning, then seats with a small settle
    animate(bolt, "location", [(1, (0, 0, 16 * B.S), "linear"), (34, (0, 0, 0.6 * B.S), "inOutCubic"),
                               (44, (0, 0, 0), "outCubic")])
    # (no spin: the bolt is a HALF solid for the cutaway — turning it would show its round back)
    studio_rig.build_stage("bright", scale=0.6, center=(0, 0, Z0))
    rig = CamRig(target=(0, 0, Z0 + 0.2), dist=1.35, az=-4, el=6, lens=40, fstop=5.6)
    rig.move(1, 44, "inOutSine", target=(0, 0, Z0 + 0.05), dist=1.25)
    rig.move(44, ctx.frames, "inOutCubic", dist=1.75, el=9)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"HEAD": (0.3, 0, Z0 + B.GLASS_T * B.S), "NUT": (0.35, 0, Z0 + (B.NUT_TOP - 2) * B.S)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"seat": 44}}
