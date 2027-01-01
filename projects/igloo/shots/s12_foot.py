"""Shot 12, "But down on the floor, it's still cold." One bare toe on the floor, and up it comes."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=92, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.cut_house(n, storm=False, lamp_power=36, lamp_loc=K.LAMP_NEAR)
    K.furs()
    b = K.person("boy", bare=True)
    K.parka_skirt(b, "boy", front=0.13)
    b.pose(1, dict(K.REST, thigh_r=(0.06, 0.55, -0.85), calf_r=(0.02, -0.15, -1), foot_r=(0.05, 0.9, -0.55), thigh_l=(0.05, 0.02, -1), calf_l=(0.03, -0.02, -1)), frames=1, stagger=False)
    b.face(1, "neutral", frames=1)
    flat = dict(K.REST, thigh=(0.07, 0.03, -1), calf=(0.04, -0.03, -1), foot=(0.12, 1.0, -0.38))
    hop = dict(upperarm=(0.95, 0.15, 0.10), lowerarm=(0.55, 0.45, 0.75), hand=(0.4, 0.3, 0.9), curl=0.1, clavicle_lift=8,
               thigh_r=(0.08, 0.42, -0.90), calf_r=(0.02, -0.66, -0.75), foot_r=(0.1, 0.9, 0.10), thigh_l=(0.06, 0.05, -1), calf_l=(0.04, -0.05, -1), foot_l=(0.1, 0.8, -0.6),
               spine_02=[("X", 6)], head=[("X", 8)])
    hop2 = dict(hop, thigh_l=(0.08, 0.42, -0.90), calf_l=(0.02, -0.66, -0.75), foot_l=(0.1, 0.9, 0.10), thigh_r=(0.06, 0.05, -1), calf_r=(0.04, -0.05, -1), foot_r=(0.1, 0.8, -0.6))
    b.pose(8, flat, frames=9)
    b.face(20, "shock", amount=0.8, frames=4)
    b.pose(22, hop, frames=6, ease_name="backOut")
    b.pose(42, hop2, frames=6, ease_name="backOut")
    b.pose(62, hop, frames=6, ease_name="backOut")
    K.put(b, -0.66, 0.62, 0.0, -14)
    z0 = b.arm.location.z
    import math
    for f_ in range(1, n + 1):
        k = 0.0
        for a in (23, 43, 63):
            if a <= f_ <= a + 9:
                k = 0.11 * math.sin(math.pi * (f_ - a) / 9)
        b.arm.location.z = z0 + k
        b.arm.keyframe_insert("location", frame=f_)
    K.air_sheet(n, cold=[(1, 0.90), (n, 0.95)], level=[(1, 0.22), (n, 0.25)], ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), spread=0.16)
    rig = CamRig(target=(-0.60, 0.5, 0.44), dist=2.1, az=-12, el=3, lens=32, fstop=4)
    rig.move(1, 20, "outCubic", dist=1.75, target=(-0.60, 0.5, 0.36))
    rig.move(21, n, "inOutSine", dist=2.15, target=(-0.56, 0.5, 0.50), az=-4)
    rig.bake(1, n)
    cutaway.track_points({"FLOOR": (-0.6, 0.2, 0.05)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
