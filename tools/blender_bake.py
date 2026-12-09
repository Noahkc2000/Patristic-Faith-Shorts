#!/usr/bin/env python3
"""BLENDER IN SMALL WAYS: turn a (Poly Haven / CC0) model into a small STYLIZED hero prop for the Painted Light 3D sets.

Blender does only what it is best at, once, offline: it BAKES. The video still renders in Three.js (fast, toon look).
  1. import the model (.gltf / .glb / .blend), apply transforms, sit it on the ground (base at y = 0, centred)
  2. decimate to a small triangle budget (default 6000) — stylized props need clean silhouettes, not scan detail
  3. read each part's average albedo colour from its texture → saved as glTF extras `pl_color` (the painted material
     uses that flat colour; photo textures are thrown away)
  4. bake AMBIENT OCCLUSION with Cycles into the vertex colours (R channel) — soft shadow in crevices and where parts meet
  5. compute CURVATURE per vertex (G channel: > 0.5 = convex edge → worn lighter edge in the light, < 0.5 = crevice → dirt)
  6. export a small .glb with no images (COLOR_0 = AO/edge, extras = colours) → public/props/<name>.glb
Load it in a scene with <GLTFProp src="props/<name>.glb" /> (src/engine/GLTFProp.tsx).

Usage:
  python3 tools/blender_bake.py assets/models/jug_01/jug_01_2k.gltf public/props/jug_01.glb [--tris 6000] [--samples 48]
  python3 tools/blender_bake.py --all            # every model listed in PROPS below
Needs: pip install --break-system-packages bpy==5.2.5 (CPU Cycles is fine: a prop bakes in seconds).
"""
import argparse
import math
import os
import sys

PROPS = {  # model folder → output name (all CC0 from Poly Haven, already in assets/models)
    'jug_01': 'jug_01', 'wooden_bucket_01': 'wooden_bucket_01', 'small_wooden_table_01': 'small_wooden_table_01',
    'wooden_stool_01': 'wooden_stool_01', 'wicker_basket_01': 'wicker_basket_01', 'ceramic_pot': 'ceramic_pot',
    'antique_ceramic_vase_01': 'antique_ceramic_vase_01', 'planter_pot_clay': 'planter_pot_clay', 'wooden_bowl_01': 'wooden_bowl_01',
    'rock_07': 'rock_07', 'rock_09': 'rock_09', 'stone_01': 'stone_01', 'dead_tree_trunk': 'dead_tree_trunk',
}


def find_model(folder):
    d = os.path.join('assets/models', folder)
    for f in sorted(os.listdir(d)):
        if f.endswith(('.gltf', '.glb', '.blend')):
            return os.path.join(d, f)
    raise FileNotFoundError(d)


def bake(src, dst, tris=6000, samples=48):
    import bpy
    import bmesh
    import numpy as np
    from mathutils import Vector

    bpy.ops.wm.read_factory_settings(use_empty=True)
    if src.endswith('.blend'):
        with bpy.data.libraries.load(src) as (data_from, data_to):
            data_to.objects = data_from.objects
        for o in data_to.objects:
            if o is not None:
                bpy.context.scene.collection.objects.link(o)
    else:
        bpy.ops.import_scene.gltf(filepath=src)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    if not meshes:
        raise RuntimeError('no meshes in ' + src)
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    for o in bpy.context.scene.objects:
        if o.type != 'MESH':
            o.select_set(False)
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # --- 1. sit on the ground, centred (Blender is Z-up; glTF export turns it back to Y-up)
    mins = Vector((1e9, 1e9, 1e9)); maxs = Vector((-1e9, -1e9, -1e9))
    for o in meshes:
        for v in o.data.vertices:
            for i in range(3):
                mins[i] = min(mins[i], v.co[i]); maxs[i] = max(maxs[i], v.co[i])
    off = Vector(((mins.x + maxs.x) / 2, (mins.y + maxs.y) / 2, mins.z))
    for o in meshes:
        for v in o.data.vertices:
            v.co -= off

    # --- 2. decimate to the triangle budget
    total = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in meshes)
    ratio = min(1.0, tris / max(1, total))
    for o in meshes:
        if ratio < 0.999:
            m = o.modifiers.new('dec', 'DECIMATE'); m.ratio = ratio
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.modifier_apply(modifier='dec')
        o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None

    # --- 3. average albedo per part (from the Principled Base Color texture or value) → extras
    def avg_color(o):
        for slot in o.material_slots:
            mat = slot.material
            if not mat or not mat.node_tree:
                continue
            bsdf = next((n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None)
            if not bsdf:
                continue
            inp = bsdf.inputs['Base Color']
            if inp.is_linked:
                node = inp.links[0].from_node
                if node.type == 'TEX_IMAGE' and node.image:
                    img = node.image
                    px = np.empty(len(img.pixels), dtype=np.float32)
                    img.pixels.foreach_get(px)
                    px = px.reshape(-1, 4)[::97, :3]
                    avg = px.mean(axis=0)
                    # byte images in an sRGB colour space hand back sRGB values; float images are linear
                    srgb = (not img.is_float) and img.colorspace_settings.name.lower().startswith('srgb')
                    return avg, srgb
            return np.array(inp.default_value[:3]), False
        return np.array([0.5, 0.45, 0.4]), True

    def to_hex(col, srgb):
        def s(c):
            c = max(0.0, min(1.0, float(c)))
            if srgb:
                return c
            return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055
        return '#%02X%02X%02X' % tuple(int(round(s(c) * 255)) for c in col)

    for o in meshes:
        o['pl_color'] = to_hex(*avg_color(o))

    # --- 4. AO bake into a point-domain float colour attribute (Cycles, CPU ok)
    import addon_utils
    addon_utils.enable('cycles')
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.render.bake.target = 'VERTEX_COLORS'
    for o in meshes:
        if not o.material_slots:
            o.data.materials.append(bpy.data.materials.new('plain'))
        attr = o.data.color_attributes.new('pl_bake', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = attr
        o.data.color_attributes.render_color_index = list(o.data.color_attributes).index(attr)
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.bake(type='AO')

    # --- 5. curvature (convex edges vs crevices) per vertex, from neighbours, into G
    for o in meshes:
        me = o.data
        bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bm.normal_update()
        curv = []
        for v in bm.verts:
            if not v.link_edges:
                curv.append(0.0); continue
            acc = 0.0
            for e in v.link_edges:
                w = e.other_vert(v).co - v.co
                if w.length > 1e-9:
                    acc += v.normal.dot(w.normalized())
            curv.append(acc / len(v.link_edges))   # > 0 crevice (neighbours above the normal), < 0 convex edge
        bm.free()
        c = np.array(curv)
        scale = max(1e-6, np.percentile(np.abs(c), 92))
        g = np.clip(0.5 - 0.5 * c / scale, 0.0, 1.0)
        attr = me.color_attributes['pl_bake']
        cols = np.empty(len(attr.data) * 4, dtype=np.float32)
        attr.data.foreach_get('color', cols)
        cols = cols.reshape(-1, 4)
        ao = cols[:, 0].copy()
        cols[:, 0] = np.clip(ao, 0, 1); cols[:, 1] = g; cols[:, 2] = 1.0; cols[:, 3] = 1.0
        attr.data.foreach_set('color', cols.ravel())
        # strip materials (no photo textures in the output)
        me.materials.clear()

    # --- 6. export
    os.makedirs(os.path.dirname(dst) or '.', exist_ok=True)
    kw = dict(filepath=dst, export_format='GLB', use_selection=False, export_apply=True, export_extras=True,
              export_texcoords=False, export_normals=True, export_materials='NONE')
    try:
        bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
    except TypeError:
        bpy.ops.export_scene.gltf(**kw, export_colors=True)
    size = os.path.getsize(dst) / 1024
    print(f'baked {src} → {dst}  ({len(meshes)} parts, {int(total * ratio)} tris, {size:.0f} KB, colours ' +
          ', '.join(o["pl_color"] for o in meshes) + ')')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src', nargs='?')
    ap.add_argument('dst', nargs='?')
    ap.add_argument('--tris', type=int, default=6000)
    ap.add_argument('--samples', type=int, default=48)
    ap.add_argument('--all', action='store_true')
    a = ap.parse_args()
    if a.all:
        for folder, name in PROPS.items():
            try:
                bake(find_model(folder), f'public/props/{name}.glb', a.tris, a.samples)
            except Exception as e:  # keep going; report at the end
                print('FAILED', folder, e, file=sys.stderr)
    elif a.src and a.dst:
        bake(a.src, a.dst, a.tris, a.samples)
    else:
        ap.print_help()


if __name__ == '__main__':
    main()
