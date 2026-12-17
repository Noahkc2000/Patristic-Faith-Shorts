"""Shot 2 — "The cause? Bolts less than a millimetre too thin." Two whole bolts stand side by side on the bright
stage, turning slowly: the right size (left) and the thin one (right). On "Bolts" the thin one glows red."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_bolt as B
from blender_engine import studio_rig, cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=91, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))
SC = 2.2


def build(ctx):
    g = B.mats()
    red = M.emissive("thin_red", "#FF4D4D", strength=0.6, base="#E2453C")
    a = B.bolt_whole(g, B.RIGHT, "Right", scale=SC)
    b = B.bolt_whole(g, B.THIN, "Thin", scale=SC)
    a.location = (-0.5, 0, 0.0)
    b.location = (0.5, 0, 0.0)
    for ob, sp in ((a, 0.9), (b, -0.9)):
        animate(ob, "rotation_euler", [(1, (0, 0, 0), "linear"), (ctx.frames, (0, 0, sp), "inOutSine")])
    # on "Bolts" (≈ 0.8 s) the thin bolt changes to red over 6 frames
    b.data.materials.append(red)
    import bpy
    mod = None
    for p in b.data.polygons:
        p.material_index = 0
    # material swap by keyed index is not animatable → twin: a red copy that grows over it
    tw = b.copy()
    tw.animation_data_clear()          # the copy SHARED b's action: its scale keys hit both → z-fighting stripes
    tw.data = b.data.copy()
    tw.data.materials.clear()
    tw.data.materials.append(red)
    bpy.context.scene.collection.objects.link(tw)
    tw.parent = None
    tw.scale = (1.025, 1.025, 0.0)
    animate(tw, "scale", [(1, (1.025, 1.025, 0.0), "linear"), (24, (1.025, 1.025, 0.0), "linear"),
                          (34, (1.025, 1.025, 1.012), "outCubic")])
    animate(tw, "rotation_euler", [(1, (0, 0, 0), "linear"), (ctx.frames, (0, 0, -0.9), "inOutSine")])
    H = (B.GLASS_T - B.Z_TIP) * B.S * SC
    studio_rig.build_stage("bright", scale=0.8, center=(0, 0, H / 2))
    rig = CamRig(target=(0, 0, H * 0.5), dist=5.2, az=-8, el=12, lens=40, fstop=8.0)
    rig.move(1, ctx.frames, "inOutSine", dist=4.5, az=6, el=9)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"RIGHT": (-0.5, 0, H * 0.75), "THIN": (0.5, 0, H * 0.75), "GAP": (0.5, 0, H * 0.35)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
