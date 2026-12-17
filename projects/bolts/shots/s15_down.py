"""Shot 15 — "For twenty-two minutes, the co-pilot flies them down." Wide: the jet descending through the cloud deck,
the captain still out on the nose; slow and long — a timer counts the 22 minutes in the HUD."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=88, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False, seed=11)
    for c in sc["clouds"]:
        c.location.z += 3.0
    K.fly(sc["clouds"], 1, ctx.frames + 30, -70.0 * (ctx.frames + 30) / 30)
    h = K.captain()
    h.arm.matrix_world = K.place_out_of_window(h)
    h.pose(1, K.with_legs(K.FLAIL_B), frames=1, stagger=False)
    h.pose(30, K.with_legs(K.FLAIL_A), frames=24, ease_name="inOutSine")
    h.pose(64, K.with_legs(K.FLAIL_B), frames=22, ease_name="inOutSine")
    c = K.P(-3.5, 10)
    rig = CamRig(target=tuple(c), dist=13.0, az=150, el=6, lens=35, fstop=8.0, roll=5)
    rig.move(1, ctx.frames, "inOutSine", dist=11.5, az=142, el=3, roll=4)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"PILOT": tuple(K.P(-1.9, 22))}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
