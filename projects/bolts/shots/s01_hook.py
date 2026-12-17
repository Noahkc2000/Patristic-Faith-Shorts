"""Shot 1 — "A pilot got sucked out his window." Frame 1 is already the moment: the captain's windscreen is gone and
he is out to the waist, pinned back over the top of the nose, arms flung toward the tail; clouds stream past. The
camera whip-zooms in over 12 frames, then creeps. (Stylised, no injury shown; our own generic person.)"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=66, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False)
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    h = K.captain()
    h.arm.matrix_world = K.place_out_of_window(h)
    h.pose(1, K.with_legs("arms_up"), frames=1, stagger=False).face(1, "shock", frames=1)
    h.pose(20, K.with_legs(K.FLAIL_A), frames=14, ease_name="inOutSine")
    h.pose(40, K.with_legs(K.FLAIL_B), frames=16, ease_name="inOutSine")
    h.blink(30)
    win = K.P((K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2)
    tgt = (win.x - 0.75, win.y + 0.15, win.z + 0.30)
    rig = CamRig(target=tgt, dist=6.0, az=158, el=14, lens=30, fstop=4.0)
    rig.hook_whip(1, frames=12, to_dist=3.3, az=152)
    rig.creep(13, ctx.frames, scale=0.94, az=146)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"PILOT": tuple(win), "WINDOW": tuple(K.P(K.WS["x1"], 20, 0.02))}, ctx.out / "track.json",
                         1, ctx.frames)
    return {"hud": "track.json", "events": {"hit": 1}}
