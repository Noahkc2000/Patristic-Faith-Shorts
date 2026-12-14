"""Example shot script (the pattern every shot of every video follows). Render it with:
    python3 blender_engine/render.py blender_engine/examples/capsule_shot.py --still 60
    python3 blender_engine/render.py blender_engine/examples/capsule_shot.py --out projects/demo/renders/capsule
"""
from blender_engine import cutaway, studio_rig
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=90, fps=30)          # 3.0 s


def build(ctx):
    parts = cutaway.capsule()
    stage = studio_rig.build_stage("bright", scale=0.42, center=(0, 0, 0.22))
    # Clear glass + silver + white HUD labels vanish on the near-white default sweep (qa_frames: 44–57 % near-white).
    # A mid blue-grey sweep gives the glass edges and labels something to read against.
    M.assign(stage["cyc"], M.backdrop("cyc_capsule", "#93A4B8", "#C3CEDA", z0=0.0, z1=3.78 * 0.55))
    # The wide 26 mm hook sees the cyclorama's back-right curve, which the key never reaches → a muddy grey corner.
    # A soft wash aimed at the wall only (narrow spread, away from the capsule) keeps the backdrop clean and bright.
    wash = studio_rig.area_light("CycWash", (0.6, -0.4, 1.5), (2.6, 1.3, 0.9), size=1.6, watts=120, temp=6500,
                                 spread_deg=50)
    wash.visible_camera = False
    rig = CamRig(target=(0, 0, 0.13), dist=1.0, az=-52, el=16, lens=26, fstop=2.8, focus_offset=(0, 0, 0.03))
    rig.hook_whip(1, frames=12, to_dist=0.64, az=-44, el=12)     # 0.0–0.4 s hook push-in
    rig.creep(13, 90, scale=0.9, az=-40)                          # never static
    rig.orbit(40, 75, deg=14)                                     # reveal arc
    rig.shake(52, amp=0.006, frames=5)                            # the slice lands
    rig.bake(1, ctx.frames)
    for k in ("Cap_Top", "Cap_Bottom"):
        cutaway.slice_reveal(parts[k], axis="Y", f0=36, f1=52, cap="cap_red", side=-1, ease_name="outCubic")
    cutaway.slice_reveal(parts["glass"], axis="Y", f0=36, f1=52, cap="glass", side=-1, ease_name="outCubic")
    cutaway.track_points({"CORE": parts["core"], "CAP": parts["Cap_Top"]}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"slice": 36, "impact": 52}}
