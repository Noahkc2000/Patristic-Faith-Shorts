"""Shot 11 — "At seventeen thousand feet, they give." The thin joint cut in half; red pressure arrows push up under
the glass, harder and harder; the thread tips shear and the bolt + glass rip upward, slivers flying."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_bolt as B
from blender_engine import studio_rig, cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=74, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.5, strength=0.35, size=0.5))
Z0 = 0.7
F_GIVE = 55


def build(ctx):
    g = B.mats()
    j = B.joint(g, B.THIN, x=0.0, bad=True, name="J")
    j["group"].location.z = Z0
    # strain before the failure: the glass + bolt creep up a hair, then rip
    for ob in (j["bolt"], j["glass"]):
        animate(ob, "location", [(1, (0, 0, 0), "linear"), (F_GIVE - 1, (0, 0, 0.12 * B.S), "inCubic"),
                                 (F_GIVE + 8, (0, 0, 11 * B.S), "outCubic"), (ctx.frames, (0, 0, 15 * B.S), "outSine")])
    animate(j["glass"], "rotation_euler", [(F_GIVE, (0, 0, 0), "linear"), (ctx.frames, (0.0, -0.25, 0.0), "outCubic")])
    # pressure arrows under the glass (inside the cabin = below), growing in the last second before
    for k, x in enumerate((-0.32, 0.32)):
        a = B.arrow(g, f"Push{k}", (x, -0.05, Z0 - 0.42), (0, 0, 1), 0.36, g["arrow"], r=0.022)
        B.grow(a, 4 + k * 3, frames=10)
        animate(a, "scale", [(14, (1, 1, 1), "linear"), (F_GIVE, (1.15, 1.15, 1.35), "inCubic"),
                             (F_GIVE + 4, (0.001, 0.001, 0.001), "outCubic")])
    B.debris(g, (0.0, -0.02, Z0 + (B.NUT_TOP - 1.5) * B.S), F_GIVE, n=16, spread=0.5, up=0.9, size=0.01)
    studio_rig.build_stage("bright", scale=0.6, center=(0, 0, Z0))
    rig = CamRig(target=(0, 0, Z0 - 0.05), dist=1.5, az=-6, el=5, lens=40, fstop=5.6)
    rig.move(1, F_GIVE - 2, "inCubic", dist=1.15)
    rig.move(F_GIVE, ctx.frames, "outCubic", dist=2.3, target=(0, 0, Z0 + 0.32))
    rig.shake(F_GIVE, amp=0.012, frames=6)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"TIPS": (B.NUT_MINOR / 2 * B.S + 0.05, 0, Z0 + (B.NUT_TOP - 2.4) * B.S)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": F_GIVE}}
