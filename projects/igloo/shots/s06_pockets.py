"""Shot 6, "Packed snow is mostly air, and still air holds heat." Inside the wall: grains of ice and still air."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=134, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.night(strength=0.5, top="#0B2A4E", low="#123A66")
    K.grains(-0.34, 0.62, -0.95, 0.95, depth=0.17, r=0.040)
    K.studio_rig.area_light("Key", (1.1, -1.8, 1.6), (0.1, 0, 0), 1.4, 46, color="#DCEBFF")
    K.studio_rig.area_light("Back", (0.6, 1.3, 0.4), (0.1, 0, 0), 1.8, 40, color="#3FA2FF")
    warm = K.studio_rig.area_light("Warm", (-1.5, -0.35, 0.0), (0, 0, 0), 1.6, 1, color="#FF8420")
    for f_, v in ((1, 4), (62, 8), (92, 60), (n, 66)):
        warm.data.energy = v
        warm.data.keyframe_insert("energy", frame=f_)
    for i, z in enumerate((0.44, 0.02, -0.42)):
        K.bounce(f"Heat{i}", (-0.86, -0.10, z + 0.13), (0.02 + 0.05 * (i % 2), -0.10, z + 0.13), (-0.86, -0.10, z - 0.11), 62 + 5 * i, 104 + 6 * i,
                 radius=0.020, head=0.075, tail=0.0, strength=1.7)
    rig = CamRig(target=(0.14, 0.0, 0.05), dist=4.6, az=24, el=7, lens=40, fstop=5.6)
    rig.move(1, 18, "outExpo", dist=1.35, az=10)
    rig.move(19, 58, "inOutSine", dist=1.05, az=-2, target=(0.12, 0, 0.04))
    rig.move(59, 88, "inOutCubic", dist=2.35, target=(-0.12, 0, 0.04), az=-9)
    rig.move(89, n, "inOutSine", dist=2.15, az=-14)
    rig.bake(1, n)
    cutaway.track_points({"AIR": (0.17, -0.02, 0.10), "HEAT": (-0.45, -0.1, 0.2)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
