"""Build a set, set up a shot, render it in LAYERS and export the camera path (INTERIORS_AND_3D.md §1 Path A).

  xvfb-run -a blender --background --python blender/build_scene.py -- --set church_nave --shot nave_dolly \
      --frames 180 --out blender/renders/church_dolly [--start 1 --end 180] [--preview] [--fg]

Outputs in --out:
  bg/####.png   everything except the FG collection (opaque)
  fg/####.png   only the FG collection (alpha), with the rest of the set as a holdout so it is occluded correctly
  camera.json   per frame: camera matrix_world, focal length in pixels, resolution — so 2D characters (Remotion
                `src/lib/camera3d.ts`) and props can be placed at 3D floor points with the same projection.
"""
import argparse
import importlib
import json
import math
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lib import toon  # noqa: E402


def args():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument('--set', required=True)
    ap.add_argument('--shot', required=True)
    ap.add_argument('--frames', type=int, default=1)
    ap.add_argument('--out', required=True)
    ap.add_argument('--start', type=int, default=1)
    ap.add_argument('--end', type=int, default=0)
    ap.add_argument('--preview', action='store_true')
    ap.add_argument('--fg', action='store_true', help='also build the set foreground (FG collection) and render it as its own layer')
    ap.add_argument('--still', type=int, default=0, help='render only this frame')
    ap.add_argument('--no-render', action='store_true')
    ap.add_argument('--save-blend', action='store_true')
    return ap.parse_args(argv)


def export_camera(cam, frames, path):
    sc = bpy.context.scene
    W, H = sc.render.resolution_x, sc.render.resolution_y
    out = {'width': W, 'height': H, 'fps': sc.render.fps, 'axes': 'blender: x right, y forward(east), z up; camera looks down -Z',
           'frames': []}
    for f in range(1, frames + 1):
        sc.frame_set(f)
        d = cam.data
        focal_px = d.lens / d.sensor_height * H  # sensor_fit VERTICAL
        M = [list(r) for r in cam.matrix_world]
        out['frames'].append({'frame': f, 'matrix_world': M, 'lens_mm': d.lens, 'focal_px': focal_px,
                              'shift_x': d.shift_x, 'shift_y': d.shift_y})
    with open(path, 'w') as fh:
        json.dump(out, fh)


def setup_layers(out_dir, has_fg):
    """Two view layers rendered in one pass: 'bg' (FG excluded) and 'fg' (only FG; the set is a holdout)."""
    sc = bpy.context.scene
    sc.render.film_transparent = True
    bg = sc.view_layers[0]
    bg.name = 'bg'
    fgc = bpy.data.collections.get('FG')
    if fgc:
        bg.layer_collection.children['FG'].exclude = True
    layers = [('bg', bg)]
    if has_fg and fgc:
        fg = sc.view_layers.new('fg')
        for lc in fg.layer_collection.children:
            if lc.name != 'FG':
                lc.holdout = True   # everything else (incl. small un-outlined parts of background props) only masks the FG
        layers.append(('fg', fg))
    sc.use_nodes = True
    nt = sc.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    comp = nt.nodes.new('CompositorNodeComposite')
    for i, (nm, vl) in enumerate(layers):
        rl = nt.nodes.new('CompositorNodeRLayers'); rl.layer = vl.name
        fo = nt.nodes.new('CompositorNodeOutputFile'); fo.base_path = os.path.join(out_dir, nm)
        fo.format.file_format = 'PNG'; fo.format.color_mode = 'RGBA'
        fo.file_slots[0].path = '####'
        nt.links.new(rl.outputs['Image'], fo.inputs[0])
        if i == 0:
            nt.links.new(rl.outputs['Image'], comp.inputs[0])
    return layers


def main():
    a = args()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    toon.setup_scene(frames=a.frames, preview=a.preview)
    mod = importlib.import_module(f'sets.{a.set}')
    mod.build(a.frames)
    if a.fg and hasattr(mod, 'foreground'):
        mod.foreground(a.frames)
    toon.outlines(thickness=2.0 if a.preview else 3.0)
    cam = mod.shot(a.shot, a.frames)
    os.makedirs(a.out, exist_ok=True)
    export_camera(cam, a.frames, os.path.join(a.out, 'camera.json'))
    if a.save_blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, f'{a.set}.blend'))
    if a.no_render:
        return
    setup_layers(os.path.abspath(a.out), a.fg)
    sc = bpy.context.scene
    sc.render.filepath = os.path.join(os.path.abspath(a.out), 'composite', '####')
    if a.still:
        sc.frame_set(a.still)
        sc.frame_start = sc.frame_end = a.still
    else:
        sc.frame_start = a.start
        sc.frame_end = a.end or a.frames
    bpy.ops.render.render(animation=True)
    print('RENDER DONE', a.set, a.shot, sc.frame_start, sc.frame_end)


main()
