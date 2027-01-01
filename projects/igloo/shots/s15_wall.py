"""Shot 15, "Not the snow." The wall up close: plain, cold, white. Through the heat camera the snow stays dark: no heat comes from it."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=42, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    K.night(strength=0.75, top="#20344F", low="#20344F")
    K.dome(cut=True)
    K.studio_rig.area_light("Side", (-1.2, -1.0, 2.0), (0.5, 1.6, 0.8), 0.9, 120, color="#EAF2FC")
    K.heat_view([], frames=n)
    rig = CamRig(target=(0.35, 1.55, 0.95), dist=2.1, az=-6, el=2, lens=36, fstop=4)
    rig.move(1, n, "inOutSine", dist=1.75, az=-2)
    rig.bake(1, n)
    cutaway.track_points({"WALL": (0.35, 1.5, 0.95)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
