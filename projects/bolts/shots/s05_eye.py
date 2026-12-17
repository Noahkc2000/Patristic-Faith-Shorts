"""Shot 5 — "An engineer matched them by eye." Night shift, poor light: the engineer holds a bolt up beside the parts
carousel's drawer and squints at it. No catalogue, no gauge — just his eye."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_bolt as B
import kit_jet as K
from blender_engine import studio_rig, cutaway, core
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig
from blender_engine.human import Human, _bone_parent

SHOT = dict(frames=52, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))
HOLD = {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
        "upperarm_r": (0.30, 0.42, -0.86), "lowerarm_r": (-0.18, 0.62, 0.76), "hand_r": (-0.25, 0.5, 0.83),
        "curl": 0.35, "curl_r": 0.82, "head": [("X", 6), ("Z", -10)], "spine_03": [("X", 4)]}


def build(ctx):
    import bpy
    g = B.mats()
    h = Human("Engineer", gender=1.0, age=0.6, muscle=0.55, weight=0.55, height=0.5, seed=33, skin="skin_tan",
              hair="side_part", hair_color="#2B2119",
              outfit=dict(shirt="#2C3E5A", top="longsleeve", neck="crew", pants="#2C3E5A", shoes="#1A1C20"))
    h.pose(1, "think", frames=1, stagger=False).face(1, "squint", frames=1)
    h.face(26, "thinking", frames=8)
    h.blink(18)
    h.breathe(1, ctx.frames)
    hand = K.bone_world(h, "hand_r", 1, end="tail")
    # the parts carousel: a column of small drawers, one pulled open with bolts in it
    wood = M.plastic("drawer", "#6B5A44", roughness=0.7, coat=0.05)
    steel = M.brushed_metal("carousel", "dark_steel", roughness=0.35)
    head = h.head_point("head")
    base = K.Vector((0.32, -0.42, head.z - 0.42))
    for r in range(4):
        for c in range(3):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(base.x + 0.12 + c * 0.17, base.y + 0.25, base.z - 0.2 - r * 0.12))
            d = bpy.context.object
            d.scale = (0.15, 0.3, 0.1)
            core.bevel(d, 0.006, 2)
            M.assign(d, wood)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.03, depth=1.6, location=(base.x + 0.29, base.y + 0.45, base.z - 0.6))
    M.assign(bpy.context.object, steel)
    tray_c = K.Vector((head.x + 0.05, head.y - 0.42, head.z - 0.38))
    bpy.ops.mesh.primitive_cube_add(size=1, location=tray_c - K.Vector((0, 0, 0.02)))
    tray = bpy.context.object
    tray.scale = (0.34, 0.2, 0.03)
    core.bevel(tray, 0.008, 2)
    M.assign(tray, steel)
    import random
    rnd = random.Random(9)
    for k in range(14):
        b = B.bolt_whole(g, B.THIN if k % 5 else B.RIGHT, f"Loose{k}", scale=0.04)
        b.location = tray_c + K.Vector((rnd.uniform(-0.14, 0.14), rnd.uniform(-0.08, 0.08), 0.012))
        b.rotation_euler = (1.5708, 0, rnd.uniform(0, 6.28))
    studio_rig.build_stage("warm_dark", scale=0.8, center=(head.x, head.y, head.z - 0.3), subject="people")
    rig = CamRig(target=tuple(head.lerp(tray_c, 0.45)), dist=1.2, az=22, el=12, lens=40, fstop=2.4,
                 focus_offset=tuple(tray_c - head.lerp(tray_c, 0.45)))
    rig.move(1, ctx.frames, "inOutSine", dist=1.02, az=16)
    rig.rack_focus(20, 34, tuple(head - head.lerp(tray_c, 0.45)))
    rig.bake(1, ctx.frames)
    cutaway.track_points({"BOLT": tuple(tray_c), "EYE": tuple(head)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
