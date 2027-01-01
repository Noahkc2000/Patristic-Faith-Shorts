"""Shot 8, "But a door invites the cold in." A plain doorway at floor level: the cold floods the room."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_igloo as K
from kit_igloo import Vector, X_SHELF, SHELF, TUN, LAMP, R, H, ORANGE, BLUE
from blender_engine import cutaway
from blender_engine import materials as M
from blender_engine.camera_and_motion import CamRig, animate

SHOT = dict(frames=82, fps=30, bloom=True, bloom_args=dict(threshold=1.6, strength=0.3, size=0.5))


def build(ctx):
    n = ctx.frames
    import bpy, math
    K.cut_house(n, tunnel=False, door=True, lamp_power=30)
    K.furs()
    fam = K.family(who=("father", "girl"), frames=n, still=False)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.23, 0))         # the door itself, planks, swinging in
    d = bpy.context.object
    d.scale = (0.045, 0.46, 0.86)
    bpy.ops.object.transform_apply(location=True, scale=True)
    K.core.bevel(d, 0.008, 2)
    M.assign(d, M.plastic("door_wood", "#8A5B34", roughness=0.7, coat=0.0))
    hinge = K.core.empty("Hinge", (-R - 0.02, 0.45, 0.45))
    d.location = (0, -0.46, 0)
    d.parent = hinge
    animate(hinge, "rotation_euler", [(1, 0.0, "linear"), (4, 0.0, "linear"), (20, math.radians(78), "outCubic"), (n + 1, math.radians(82), "inOutSine")], index=2)
    K.air_sheet(n, cold=[(1, 0.0), (8, 0.0), (16, 0.9), (n, 0.88)], level=[(1, 0.55), (n, 0.62)], front=[(1, -2.2), (10, -1.9), (58, 1.6), (n, 2.4)],
                ys=(0.012, 0.16, 0.31, 0.50, 0.72, 0.96, 1.22), tunnel=False)
    for i, zz in enumerate((0.16, 0.42, 0.68)):
        K.flow(f"FlowC{i}", [(-3.0, 0.02, zz + 0.1), (-2.0, 0.0, zz), (-1.0, -0.01, zz - 0.04), (-0.10 - 0.12 * i, -0.01, zz - 0.02)], "#7FD4FF", 10 + 4 * i, 42 + 4 * i, radius=0.046, head=0.16, strength=1.6)
    for w, h in fam.items():
        h.face(40, "worried", frames=8)
        h.pose(40, dict(K.seated(thigh_r=(0.12, 0.95, 0.28), calf_r=(0.0, 0.55, -0.85)) if w == "father" else K.lap(w), head=[("X", 8)]), frames=12)
    rig = CamRig(target=(-0.75, 0.3, 0.55), dist=5.6, az=16, el=8, lens=28, fstop=5)
    rig.move(1, n, "inOutSine", target=(-0.05, 0.3, 0.66), dist=5.2, az=8)
    rig.bake(1, n)
    cutaway.track_points({"DOOR": (-1.95, 0.0, 0.8), "COLD": (-0.8, 0, 0.3), "PLANK": (-1.48, 0.0, 0.595)}, ctx.out / "track.json", 1, n)
    return {"hud": "track.json"}
