"""Shot 7, "Like a thick coat." The girl outside in the storm, her fur hood pulled up; the glowing house behind her."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=50, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.full_house(n, n_snow=1500)
    g = K.person("girl", hood=True)
    K.hood_up(g, "girl")
    K.parka_skirt(g, "girl", fit=True)
    hug = dict(K.REST, upperarm=(0.22, 0.42, -0.85), lowerarm_r=(-0.52, 0.70, 0.34), hand_r=(-0.72, 0.30, 0.30), lowerarm_l=(-0.40, 0.66, 0.16), hand_l=(-0.78, 0.25, 0.12), curl=0.35, clavicle_lift=6, thigh=(0.01, 0.02, -1), calf=(0.0, -0.02, -1), head=[("X", 3)])
    g.pose(1, hug, frames=1, stagger=False).face(1, "neutral", frames=1)
    x, y = 1.05, -4.1
    K.put(g, x, y, float(K.ground_z(x, y)) - 0.03, 10)
    hd = K.head_at(g)
    g.look(1, hd + Vector((0.5, -2.0, 0.2)), frames=1)
    g.look(20, hd + Vector((0.05, -2.0, 0.0)), frames=4)
    g.blink(17)
    g.breathe(1, n)
    K.studio_rig.area_light("FaceKey", hd + Vector((-0.7, -1.3, 0.5)), hd, 0.9, 30, color="#FFE2C4")
    rig = CamRig(target=hd + Vector((-0.04, 0, -0.13)), dist=1.42, az=10, el=3, lens=36, fstop=3.5)
    rig.move(1, n, "inOutSine", target=hd + Vector((-0.03, 0, -0.10)), dist=1.12, az=2)
    rig.bake(1, n)
    cutaway.track_points({"COAT": tuple(hd + Vector((0.12, -0.05, 0.08)))}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
