"""Shot 16 — "The captain survives." Southampton: the jet stopped on the runway in morning sun, the windscreen
opening empty; low angle, slow push in."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=39, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False, clouds=False, deck=False)
    K.inner_shell(sc["g"])
    K.runway()
    K.nose_gear(sc["g"])
    c = K.P(-2.0, 18)
    rig = CamRig(target=(c.x - 1.0, c.y, c.z - 0.6), dist=7.5, az=128, el=4, lens=30, fstop=5.6)
    rig.move(1, ctx.frames, "inOutSine", dist=6.6, az=124)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"JET": tuple(c)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
