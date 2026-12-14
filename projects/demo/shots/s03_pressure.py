"""Demo shot 3 — "Crack the glass, and the pressure spikes" (≈ 3.6 s, telemetry layout in Remotion).
Low-angle close-up (power/danger), the glass cracks on frame 4, the core surges brighter, two impact shakes.
    python3 blender_engine/render.py projects/demo/shots/s03_pressure.py --still 40
"""
from blender_engine import core, cutaway, studio_rig
from blender_engine.camera_and_motion import CamRig

SHOT = dict(frames=108, fps=30, bloom=True, bloom_args=dict(threshold=1.4, strength=0.3, size=0.45))


def build(ctx):
    parts = cutaway.capsule()
    studio_rig.build_stage("dark", scale=0.42, center=(0, 0, 0.22), wide=3.0)
    # the glass fractures: a main crack fast, a second one a beat later (fronts run fast, then stop)
    cutaway.surface_crack(0.0772, 0.30, 0.13, f0=4, frames=5, seed=3, angle0=-2.55, name="Crack_A")
    cutaway.surface_crack(0.0772, 0.12, 0.25, f0=30, frames=4, seed=8, angle0=-2.2, branches=2, name="Crack_B")
    core_mat = parts["core"].active_material
    cutaway.animate_emission(core_mat, [(1, 1.5), (6, 2.4), (30, 2.6), (36, 3.6), (108, 4.4)])
    rig = CamRig(target=(0, 0, 0.21), dist=0.62, az=-62, el=-9, lens=26, fstop=2.8)
    rig.move(1, 10, "outExpo", dist=0.5)                 # snap closer on the crack
    rig.creep(10, ctx.frames, scale=0.86, az=-48)        # slow pressure push + drift
    rig.shake(5, amp=0.008, frames=5)
    rig.shake(31, amp=0.010, frames=5)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"GLASS": (-0.0617, -0.046, 0.27), "CORE": parts["core"]}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": 5, "impact_2": 31}}
