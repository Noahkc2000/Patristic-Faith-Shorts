"""Shot 9 (22.04–25.22 s) — "Warm steel stretches, so a crack slows, and stops." Warm-lit bar: the machine pulls,
the middle NECKS thinner and longer (from "stretches" ≈ f20), a bright crack grows from the notch root and decelerates
to a stop by "stops" (≈ f84). Telemetry layout: the gauge reads +20 °C (Remotion)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_lab as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig, ease

SHOT = dict(frames=97, fps=30, bloom=True, bloom_args=dict(threshold=1.3, strength=0.35, size=0.5))


def build(ctx):
    sc = K.lab_scene(cold=False, plate=False)
    bar = sc["bar"]
    nk = [(1, 0.0, "linear"), (16, 0.0, "linear"), (80, 1.0, "inOutSine")]
    K.neck(bar, nk)
    K.move_upper(sc["upper"], [(1, 0.0, "linear"), (16, 0.0, "linear"), (80, K.STRETCH, "inOutSine")])
    cr = K.crack("Crack", sc["g"]["crack"])
    for f in range(1, ctx.frames + 1):
        k = ease("inOutSine", (f - 16) / 64)
        d = 0.0004 + 0.0121 * ease("outQuart", (f - 28) / 56)        # grows fast, slows, stops at ~f84
        s = 1 - K.NECK_K * k
        cr.location = (0.0, 0.0, K.ZN + K.STRETCH * 0.5 * k)
        cr.scale = (s, s, 1 + 1.6 * k)
        K.crack_depth(cr, f, d)
        cr.keyframe_insert("location", frame=f)
        cr.keyframe_insert("scale", frame=f)
    rig = CamRig(target=(0.0, -0.01, K.ZN + 0.01), dist=0.66, az=34, el=9, lens=40, fstop=2.8)
    rig.move(1, 84, "inOutSine", dist=0.5, az=26, el=6, target=(0.0, -0.01, K.ZN + 0.015))
    rig.creep(84, ctx.frames, scale=0.98)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"NECK": (K.H * 0.9, -K.H * 0.4, K.ZN + 0.03), "CRACK": (0.0, -K.H + K.ND, K.ZN + 0.015)},
                         ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {}}
