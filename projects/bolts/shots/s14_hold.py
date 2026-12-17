"""Shot 14 — "Stewards grab his legs and hold on." Over a steward's shoulder: he braces and grips the captain's
legs with both hands, leaning back against the pull of the wind."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig
from blender_engine.human import Human

SHOT = dict(frames=60, fps=30, bloom=False)


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False, exposure=-0.4)
    g = sc["g"]
    K.inner_shell(g)
    ck = K.cockpit(g)
    K.interior_light()
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    cap = K.captain(shirt="#4A5563")  # sunlit from outside: mid grey so it never burns to a white blob
    cap.arm.matrix_world = K.place_out_of_window(cap)
    cap.pose(1, K.with_legs(K.FLAIL_B), frames=1, stagger=False)
    knee = K.bone_world(cap, "calf_l", 1)
    K.move_yoke(ck, knee + K.Vector((0.04, 0.0, -0.06)))
    hip = K.bone_world(cap, "thigh_l", 1)
    kn = K.bone_world(cap, "calf_l", 1)
    grip = hip.lerp(kn, 0.55)
    st = Human("Steward", gender=1.0, age=0.58, muscle=0.6, weight=0.5, height=0.55, seed=47, skin="skin_light",
               hair="short", hair_color="#1E1712",
               outfit=dict(shirt="#F2F4F7", top="longsleeve", neck="crew", pants="#1B2233", shoes="#111316"))
    import math
    from mathutils import Matrix, Vector
    zf = -0.95
    sh_z = st.joints["joint-r-shoulder"][2] + zf
    up = max(-0.3, min(0.95, (grip.z - sh_z) / 0.68))
    fw = math.sqrt(max(0.05, 1 - up * up))
    GRIP = {"upperarm": (0.10, fw, up), "lowerarm": (0.03, fw, up + 0.05), "hand": (0.0, fw, up + 0.08),
            "curl": 0.85, "spine_01": [("X", 7)], "spine_03": [("X", 5)], "head": [("X", -10)]}
    PULL = dict(GRIP, **{"spine_01": [("X", -3)], "spine_03": [("X", -2)], "head": [("X", -6)]})
    R = Matrix(((0, -1, 0), (1, 0, 0), (0, 0, 1)))            # faces +X (toward the nose)
    st.arm.matrix_world = R.to_4x4()
    st.arm.location.z = zf
    st.pose(1, GRIP, frames=1, stagger=False).face(1, "determined", frames=1)
    st.pose(22, PULL, frames=12, ease_name="inOutCubic")
    st.face(20, "pain", amount=0.6, frames=6)
    st.blink(36)
    hands = (K.bone_world(st, "hand_l", 1, "tail") + K.bone_world(st, "hand_r", 1, "tail")) / 2
    st.arm.location.x += grip.x - hands.x
    st.arm.location.y += grip.y - hands.y
    head = K.bone_world(st, "head", 1)
    ankle = grip
    rig = CamRig(target=tuple(head.lerp(grip, 0.6)), dist=1.4, az=-84, el=16, lens=24, fstop=2.8)
    rig.move(1, ctx.frames, "inOutSine", dist=1.25, az=-90)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"GRIP": tuple(ankle)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
