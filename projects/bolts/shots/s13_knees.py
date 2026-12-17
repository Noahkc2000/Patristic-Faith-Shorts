"""Shot 13 — "His knees catch on the controls." Inside the cockpit, looking up at the empty window: bright sky and
wind pouring in, the captain's legs going up into the opening, his knees hooked over the control column."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=53, fps=30, bloom=False)


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False, exposure=-0.4)
    g = sc["g"]
    K.inner_shell(g)
    ck = K.cockpit(g)
    K.interior_light()
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    h = K.captain(shirt="#4A5563")  # sunlit from outside: mid grey so it never burns to a white blob
    h.arm.matrix_world = K.place_out_of_window(h)
    h.pose(1, K.with_legs(K.FLAIL_A), frames=1, stagger=False)
    h.pose(26, K.with_legs(K.FLAIL_B), frames=20, ease_name="inOutSine")
    knee = K.bone_world(h, "calf_l", 1)
    K.move_yoke(ck, knee + K.Vector((0.04, 0.0, -0.06)))
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    rig = CamRig(target=tuple(knee + K.Vector((0.12, 0.0, 0.18))), dist=1.15, az=-78, el=8, lens=22, fstop=2.8)
    rig.move(1, ctx.frames, "inOutSine", dist=0.98, az=-84, el=12)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"KNEES": tuple(knee)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json"}
