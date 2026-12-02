"""build_athan_cell.py — St. Athanasius's cell in exile, for "One Letter" (3D).

Reuses the approved lookdev benchmark set (library/sets/lookdev_benchmark.blend: whitewashed cell, deep round-arched window
at dusk, old table with the Gospel, prosphora, beeswax candle, lampada, grapes, olives and prayer rope). Historically fitting:
in his third exile (356–362) Athanasius hid among the desert monks of Egypt. The 2D Athanasius is placed in Remotion with the
camera JSON written here (cam.placePerson), standing at the north end of the table (world ≈ (0.55, 0.95)).

Shots (9:16, 1080x1920, Cycles): wide (the benchmark wide), close (the benchmark insert: candle, Gospel, prosphora seal),
mcu (new: Athanasius 3/4 front by the candle, north wall behind).
ms (new: Athanasius standing by the table, window behind, room around him).
Run:  python3 blender/scripts/build_athan_cell.py --shots wide,close,mcu,ms [--pct 25 --samples 16]
"""
import argparse
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402

import pro_tools as pt  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--shots', default='wide,close,mcu')
ap.add_argument('--pct', type=int, default=100)
ap.add_argument('--samples', type=int, default=64)
ap.add_argument('--threshold', type=float, default=0.04)
ap.add_argument('--out', default='public/sets')
a = ap.parse_args(pt.script_args())
ROOT = pathlib.Path(__file__).resolve().parents[2]

bpy.ops.wm.open_mainfile(filepath=str(pt.LIB / 'sets' / 'lookdev_benchmark.blend'))
pt.ensure_cycles()
sc = bpy.context.scene
cams = {o.name: o for o in sc.objects if o.type == 'CAMERA'}
mcu = pt.setup_camera('closeup', (1.75, 0.10, 1.45), (0.0, 0.62, 1.35), focus=(0.55, 0.85, 1.5), lens=30, fstop=4.0, name='CAM_mcu')
ms = pt.setup_camera('wide_character', (2.35, -0.75, 1.45), (0.05, 0.45, 1.2), focus=(0.0, 0.95, 1.4), lens=24, fstop=5.6, name='CAM_ms')
CAMS = {'wide': cams['CAM_wide'], 'close': cams['CAM_close'], 'mcu': mcu, 'ms': ms}


def export_c3d(cam, path, res=(1080, 1920)):
    cd = cam.data
    bpy.context.view_layer.update()
    data = {'width': res[0], 'height': res[1], 'fps': 30, 'frames': [{
        'frame': 1, 'matrix_world': [list(r) for r in cam.matrix_world], 'lens_mm': cd.lens,
        'focal_px': cd.lens / cd.sensor_height * res[1], 'shift_x': cd.shift_x, 'shift_y': cd.shift_y}]}
    pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(path).write_text(json.dumps(data))


exposure = sc.view_settings.exposure
for name in [s for s in a.shots.split(',') if s]:
    cam = CAMS[name]
    out = ROOT / a.out / f'athan_{name}'
    export_c3d(cam, out / 'camera.json')
    pt.render_settings('final', samples=a.samples, threshold=a.threshold)
    sc.view_settings.exposure = exposure
    sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
    sc.render.resolution_percentage = a.pct
    sc.render.image_settings.color_depth = '8'
    pt.render_still(out / 'bg' / '0001.png', cam)
    print('RENDERED', name, out)
