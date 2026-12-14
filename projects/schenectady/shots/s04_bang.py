"""Shot 4 (7.8–10.45 s) — "One night, a bang carried nearly a mile." High overhead: the ship small at the pier, a
sound ring races out across the water from her middle; the camera pulls up to show how far it travels."""
import bpy, math
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import kit_ship as K
from blender_engine import cutaway
from blender_engine.camera_and_motion import CamRig

from blender_engine import materials as M
from blender_engine.camera_and_motion import animate

SHOT = dict(frames=76, fps=30, bloom=True, bloom_args=dict(threshold=1.2, strength=0.45, size=0.6))


def ring(name, f0, frames=46, r_end=4.2):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.012, major_segments=128, minor_segments=8,
                                     location=(K.SPLIT, 0.0, 0.012))
    ob = bpy.context.active_object
    ob.name = name
    m = M.emissive(name + "_m", "#BFF3FF", strength=9.0)
    M.assign(ob, m)
    em = m.node_tree.nodes.get("Emission")
    animate(ob, "scale", [(f0 - 1, (0.02, 0.02, 1), "linear"), (f0, (0.05, 0.05, 1), "linear"),
                          (f0 + frames, (r_end, r_end, 1), "outCubic")])
    if em is not None:
        s = em.inputs["Strength"]
        for f, v in ((f0 - 1, 0.0), (f0, 12.0), (f0 + frames, 0.0)):
            s.default_value = v
            s.keyframe_insert("default_value", frame=f)
    return ob


def build(ctx):
    K.dock_scene()
    ring("Ring1", 4)
    ring("Ring2", 12, r_end=3.6)
    rig = CamRig(target=(K.SPLIT, 0.0, 0.0), dist=3.4, az=18, el=72, lens=30, fstop=5.6)
    rig.move(1, ctx.frames, "outCubic", dist=6.2, el=78)
    rig.shake(4, amp=0.006, frames=5)
    rig.bake(1, ctx.frames)
    cutaway.track_points({"RING": (K.SPLIT + 1.9, -1.2, 0.0)}, ctx.out / "track.json", 1, ctx.frames)
    return {"hud": "track.json", "events": {"impact": 4}}
