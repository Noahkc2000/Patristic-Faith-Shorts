"""Shot 8 (19.08–21.80 s) — "Scientist Constance Tipper later found it in the steel." A bright lab after the dark
dock: the tensile testing machine holding a notched bar cut from ship plate (the plate slab leans behind). The camera
pushes in from the whole machine to the notch, landing on "steel." (≈ f73). Name card comes from Remotion."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_lab as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=85, stretch=1.08, fps=30, bloom=True, bloom_args=dict(threshold=1.4, strength=0.25, size=0.5))


def build(ctx):
    K.lab_scene(cold=False)
    rig = CamRig(target=(-0.04, 0.0, 0.46), dist=1.55, az=30, el=12, lens=35, fstop=4.0)
    rig.move(1, 74, "inOutCubic", target=(0.0, -0.01, K.ZN + 0.005), dist=0.62, az=22, el=7, fstop=2.8)
    rig.creep(74, ctx.frames, scale=0.96)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"BAR": (0.0, -K.H, K.ZN + 0.06), "NOTCH": (0.0, -K.H + K.ND, K.ZN),
                          "PLATE": (-0.42, 0.2, 0.34)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
