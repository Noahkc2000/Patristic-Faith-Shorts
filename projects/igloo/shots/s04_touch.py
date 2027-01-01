"""Shot 4, "But snow is water, frozen hard." The father lays a palm on the wall and pulls it back."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=70, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, tunnel=False, lamp_power=40, lamp_loc=K.LAMP_NEAR)
    f = K.person("father")
    touch = dict(K.REST, upperarm_l=(0.10, 1.0, 0.02), lowerarm_l=(0.02, 1.0, 0.16), hand_l=(0.0, -0.22, 1.0), curl_l=0.03, spread_l=0.6, curl_r=0.14,
                 head=[("X", -3), ("Z", 34)])
    away = dict(K.REST, upperarm_l=(0.30, 0.25, -0.85), lowerarm_l=(0.05, 0.55, 0.80), hand_l=(0.05, 0.10, 1.0), curl_l=0.30, curl_r=0.14,
                spine_01=[("X", -6)], head=[("X", -6), ("Z", 44)])
    f.pose(1, touch, frames=1, stagger=False).face(1, "neutral", frames=1)
    K.put(f, -0.5, 0.78, 0, -72)
    import bpy
    bpy.context.view_layer.update()
    hand = [f.arm.matrix_world @ q for b_ in f.arm.pose.bones if b_.name.endswith("_l") and b_.name.split("_")[0] in
            ("hand", "index", "middle", "ring", "pinky") for q in (b_.head, b_.tail)]
    f.arm.location.x += max(K.wall_x(q.y, q.z) + 0.014 - q.x for q in hand)      # the nearest finger rests ON the wall
    hd = K.head_at(f)
    f.look(1, hd + Vector((-0.75, -0.80, -0.05)), frames=1)              # toward the hand, but never past the eye's own corner
    f.look(36, hd + Vector((-0.55, -1.00, -0.10)), frames=4)
    f.pose(34, away, frames=7, ease_name="backOut")
    f.face(32, "surprise", frames=5)
    f.breathe(1, n)
    rig = CamRig(target=(-0.92, 0.78, 1.14), dist=2.0, az=-2, el=5, lens=32, fstop=3.2)
    rig.move(1, n, "inOutSine", dist=1.72, az=-8)
    rig.bake(1, n)
    cutaway.track_points({"WALL": (-1.2, 1.0, 1.2)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json", "events": {}}
