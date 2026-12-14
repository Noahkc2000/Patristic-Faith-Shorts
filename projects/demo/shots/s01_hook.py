"""Demo shot 1 — the hook (2.0 s): a lab tech already mid-reaction on frame 1 (never a resting pose), the camera
whips in, he looks into the lens. Pipeline demo only (not a channel video).
    python3 blender_engine/render.py projects/demo/shots/s01_hook.py --still 20
    python3 blender_engine/render.py projects/demo/shots/s01_hook.py
"""
from blender_engine import studio_rig
from blender_engine.camera_and_motion import CamRig
from blender_engine.human import Human

SHOT = dict(frames=66, fps=30, motion_blur=True)   # the 0.0–0.4 s whip-zoom moves > 40 px/frame → needs blur


def build(ctx):
    h = Human("Tech", gender=1.0, age=0.55, muscle=0.55, weight=0.5, height=0.55, seed=11, skin="skin_tan",
              hair="side_part", hair_color="#2A1E17",
              outfit=dict(shirt="#2F6FE0", top="longsleeve", neck="crew", pants="#2B2E33", shoes="#1E1F22"))
    head = h.head_point("head")
    studio_rig.build_stage("bright", scale=0.9, center=(0, 0, head.z - 0.45), subject="people")
    # frame 1 is ALREADY the reaction: hands up in shock, face shocked; then the realisation settles into worry
    h.pose(1, "shock", frames=1, stagger=False).face(1, "shock", frames=1)
    h.pose(30, "hand_chest", frames=12, ease_name="inOutCubic")
    h.face(30, "worried", frames=8)
    h.breathe(1, ctx.frames)
    h.blink(24).blink(54)
    rig = CamRig(target=(head.x, head.y, head.z - 0.18), dist=2.1, az=-14, el=3, lens=28, fstop=2.8)
    rig.hook_whip(1, frames=12, to_dist=1.32, az=-10)          # 0.0–0.4 s push-in
    rig.creep(13, ctx.frames, scale=0.93, az=-6)                # never static
    rig.shake(30, amp=0.004, frames=4)                          # the realisation beat
    rig.bake(1, ctx.frames)
    # eye contact: the eyes look at where the LENS is once the hook push-in lands
    import bpy
    bpy.context.scene.frame_set(14)
    h.look(1, tuple(rig.cam_ob.matrix_world.translation), frames=1)
    return {"events": {"hit": 1}}
