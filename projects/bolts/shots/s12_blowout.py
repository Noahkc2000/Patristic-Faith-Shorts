"""Shot 12 — "The windscreen blows out, and the captain goes with it." The windscreen bursts outward and tumbles away
over the top of the nose; a white decompression fog puffs from the opening; the captain is pulled up and out."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_jet as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=84, fps=30, motion_blur=True, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))
F_BLOW = 18


def build(ctx):
    sc = K.sky_scene(hole=True, captain_glass=False)
    g = sc["g"]
    K.inner_shell(g)
    K.cockpit(g)
    glass = K.captain_screen(g)
    K.bolt_ring(g, scale=1.6, parent=glass)
    K.fly(sc["clouds"], 1, ctx.frames + 30, -85.0 * (ctx.frames + 30) / 30)
    cx, ct = (K.WS["x0"] + K.WS["x1"]) / 2, (K.WS["t0"] + K.WS["t1"]) / 2
    n = K.N(cx, ct)
    seat = glass.location.copy()
    animate(glass, "location", [(1, seat, "linear"), (F_BLOW, seat, "linear"),
                                (F_BLOW + 5, seat + n * 0.6, "outCubic"),
                                (F_BLOW + 30, seat + n * 2.6 + K.Vector((-9.0, 0, 1.0)), "inCubic"),
                                (ctx.frames, seat + n * 3.4 + K.Vector((-30.0, 0, 0.5)), "linear")])
    animate(glass, "rotation_euler", [(F_BLOW, (0, 0, 0), "linear"), (ctx.frames, (2.4, 5.5, 1.2), "linear")])
    K.fog_puff(K.P(cx, ct, 0.15), F_BLOW + 1, frames=26, r1=0.9)
    h = K.captain()
    inside = K.place_seated(h)
    out = K.place_out_of_window(h)
    K.key_body(h, [(1, inside, "linear"), (F_BLOW + 6, inside, "linear"), (F_BLOW + 22, out, "outCubic")])
    h.pose(1, "idle", frames=1, stagger=False).face(1, "neutral", frames=1)
    h.face(F_BLOW + 2, "shock", frames=3)
    h.pose(F_BLOW + 6, K.with_legs("arms_up"), frames=14, ease_name="outCubic")
    h.pose(F_BLOW + 24, K.with_legs(K.FLAIL_A), frames=14, ease_name="inOutSine")
    h.pose(F_BLOW + 44, K.with_legs(K.FLAIL_B), frames=16, ease_name="inOutSine")
    c = K.P(cx, ct)
    rig = CamRig(target=(c.x - 0.6, c.y + 0.1, c.z + 0.25), dist=4.4, az=150, el=16, lens=30, fstop=4.0)
    rig.shake(F_BLOW, amp=0.01, frames=6)
    rig.move(F_BLOW, ctx.frames, "outCubic", dist=3.8, az=154)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"SCREEN": tuple(c)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": F_BLOW}}
