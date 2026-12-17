"""Shot 10 — "but thin bolts barely grip their threads." Two joints cut in half side by side on the bright stage:
left = the right bolt (threads overlap deep, green grip strips), right = the thin bolt (red strips a quarter as wide:
it holds on the very tips). Camera starts wide on both, then pushes in on the thin one's threads."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_bolt as B
from blender_engine import studio_rig, cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=72, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))
DX = 1.05


def build(ctx):
    g = B.mats()
    L = B.joint(g, B.RIGHT, x=-DX / 2, bad=False, name="L")
    R = B.joint(g, B.THIN, x=DX / 2, bad=True, name="R")
    for j in (L, R):
        j["group"].location.z = 0.75
    B.contact_marks(g, B.RIGHT, x=-DX / 2, ok=True, name="CL")
    B.contact_marks(g, B.THIN, x=DX / 2, ok=False, name="CR")
    import bpy
    for ob in bpy.data.objects:
        if ob.name.startswith(("CL_", "CR_")):
            ob.location.z += 0.75
    studio_rig.build_stage("bright", scale=0.6, center=(0, 0, 0.7))
    zt = 0.75 + (B.NUT_TOP - B.NUT_H / 2) * B.S
    rig = CamRig(target=(0, 0, 0.70), dist=3.7, az=-6, el=6, lens=40, fstop=8.0)
    rig.move(1, 30, "inOutSine", dist=3.5, az=-3)
    rig.move(30, 64, "inOutCubic", target=(DX / 2, 0, zt + 0.02), dist=0.9, az=4, el=3, fstop=5.6)
    rig.creep(64, ctx.frames, scale=0.97)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"LEFT": (-DX / 2 - 0.2, 0, zt), "RIGHT": (DX / 2 + 0.2, 0, zt),
                          "TIPS": (DX / 2 + B.NUT_MINOR / 2 * B.S, 0, zt)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
