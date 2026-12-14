"""Shot 12 (30.52–33.92 s) — "But worse, her hull was welded into one continuous skin." 3/4 along the hull side: the
weld seams light up orange in a sweep (strakes first, then the butts) peaking on "welded" (≈ f45), cool to dark, and
the plate seams vanish so the side reads as ONE skin on "skin" (≈ f93)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import bpy
import kit_ship as K
from blender_engine import materials as M
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, ease

SHOT = dict(frames=103, fps=30, bloom=True, bloom_args=dict(threshold=1.2, strength=0.45, size=0.6))


def build(ctx):
    s = K.dock_scene()
    g = s["g"]
    hot = M.emissive("weld_hot", "#FF8A3D", strength=9.0, base="#3A3F46")
    strakes, butts = K.seam_lines(hot)
    for i, ob in enumerate(strakes):
        f0 = 6 + 5 * i
        for f in range(f0 - 1, f0 + 32):
            ob.data.bevel_factor_end = max(0.0, min(1.0, ease("inOutSine", (f - f0) / 30)))
            ob.data.keyframe_insert("bevel_factor_end", frame=f)
    for i, ob in enumerate(butts):
        f0 = 14 + i * 3
        for f in range(f0 - 1, f0 + 10):
            ob.data.bevel_factor_end = max(0.0, min(1.0, ease("outCubic", (f - f0) / 9)))
            ob.data.keyframe_insert("bevel_factor_end", frame=f)
    em = next(n for n in hot.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Emission Strength"]
    for f, v in ((1, 9.0), (50, 9.0), (84, 0.0)):
        em.default_value = v
        em.keyframe_insert("default_value", frame=f)
    for ob in strakes + butts:
        for f, h in ((1, False), (85, False), (86, True)):
            ob.hide_render = h
            ob.keyframe_insert("hide_render", frame=f)
    # the painted plate seams fade out with them → one continuous skin
    br = next(n for n in g["hull"].node_tree.nodes if n.type == "TEX_BRICK").inputs["Mortar Size"]
    for f, v in ((1, 0.001), (60, 0.001), (86, 0.0)):
        br.default_value = v
        br.keyframe_insert("default_value", frame=f)
    rig = CamRig(target=(0.1, -0.2, 0.08), dist=0.78, az=-40, el=7, lens=30, fstop=4.0)
    rig.move(1, 60, "inOutSine", dist=0.7, az=-34)
    rig.move(60, ctx.frames, "inOutSine", dist=1.05, az=-26, el=10)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SEAM": K.hull_side_pt(0.05, 0.10)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
