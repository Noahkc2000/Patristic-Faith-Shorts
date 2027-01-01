"""Shot 1, "They built this house from snow." Whip-zoom through the blizzard; the blocks fly in and build the lit dome."""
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
    w = K.full_house(n)
    K.build_up(w["dome"], w["joints"], start=-14, end=42)
    li = K.bpy.data.lights.new("Inside", "POINT")                          # the lamp's light, seen over the rising wall
    li.energy, li.color, li.shadow_soft_size = 160.0, K.core.hex_rgb("#FFB050"), 0.25
    K.core.link(K.bpy.data.objects.new("Inside", li)).location = (0, 0, 0.7)
    rig = CamRig(target=(-0.35, 0, 0.75), dist=11.5, az=-24, el=27, lens=28, fstop=8, roll=-5)
    rig.hook_whip(1, frames=13, to_dist=6.6, el=15, az=-34, roll=0.0)
    rig.creep(14, n, scale=0.88, az=-40)
    rig.bake(1, n)
    cutaway.track_points({"DOME": (0, 0, 1.9)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json", "events": {"hit": 42}}
