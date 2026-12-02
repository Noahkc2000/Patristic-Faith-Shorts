"""master_materials.py — BLENDER_PRO_PIPELINE.md Part 3: the master material library.

The idea in plain words: instead of a messy one-off node tree per object, there is ONE node group per kind of material
("master"): MM_Stone, MM_Wood_Finished, MM_Metal, MM_Wax ... Every master has the same set of knobs on the outside:

    Base Color · Color 2 · Color Variation · Roughness Min · Roughness Max · Wear Amount · Wear Color · Grime Amount ·
    Grime Color · Dust Amount · Normal Strength · Pattern Scale · Metallic · SSS Amount · SSS Radius · Sheen · Coat ·
    Transmission · IOR · Emission Strength

Inside, each master adds the realism from Part 3.3 automatically:
  * colour variation (two noise scales, never one flat colour)
  * roughness variation between Roughness Min and Max
  * a pattern that fits the material (wood grain, stone chips, fabric weave, paper fibres, bread pores, marble veins ...)
    used for colour AND for bump (Normal Strength)
  * GRIME in crevices from ambient occlusion, WEAR on edges from a bevel-normal edge mask (lighter / polished),
    DUST on upward faces
  * a tiny rounded-edge normal (Bevel node) so even sharp corners catch a crisp highlight (Part 1.3)

A "preset" (PRESETS below) is a material that uses a master with chosen values: M_Metal_Gold, M_Wax_Beeswax, ...
`material(preset, **overrides)` builds (or reuses) it. `build_library(path)` writes all of them, marked as assets with
tags, into library/materials/master_materials.blend.

Procedural only (no image textures): stays sharp at any distance, so the texel-density rule (Part 1.6) is always met.
"""
import math
import os

import bpy

import pro_tools as pt
from pro_tools import node, link, sock, mix_rgb, math_node, hex_lin

# ---------------------------------------------------------------- master definitions
# pattern: none | noise | wood | stone | brick | fabric | fiber | pores | veins | wax | grape | leather | rope
MASTERS = {
    'Stone':          dict(pattern='stone',   rough=(0.60, 0.90), bump=0.35, scale=6.0, cat='architecture'),
    'Plaster':        dict(pattern='noise',   rough=(0.80, 0.95), bump=0.12, scale=3.0, cat='architecture'),
    'Brick':          dict(pattern='brick',   rough=(0.70, 0.90), bump=0.30, scale=4.0, cat='architecture'),
    'Wood_Raw':       dict(pattern='wood',    rough=(0.60, 0.80), bump=0.25, scale=1.0, cat='furniture'),
    'Wood_Finished':  dict(pattern='wood',    rough=(0.25, 0.40), bump=0.12, scale=1.0, coat=0.25, cat='furniture'),
    'Metal':          dict(pattern='noise',   rough=(0.15, 0.35), bump=0.04, scale=20.0, metallic=1.0, cat='metal'),
    'Glass':          dict(pattern='none',    rough=(0.00, 0.03), bump=0.01, scale=8.0, transmission=1.0, ior=1.50, cat='glass'),
    'Ceramic_Glazed': dict(pattern='noise',   rough=(0.10, 0.20), bump=0.03, scale=6.0, coat=0.6, cat='ceramics'),
    'Clay':           dict(pattern='pores',   rough=(0.70, 0.90), bump=0.25, scale=30.0, cat='ceramics'),
    'Fabric':         dict(pattern='fabric',  rough=(0.75, 1.00), bump=0.25, scale=900.0, sheen=0.3, cat='fabric'),
    'Leather':        dict(pattern='leather', rough=(0.40, 0.60), bump=0.20, scale=60.0, cat='books'),
    'Paper':          dict(pattern='fiber',   rough=(0.60, 0.85), bump=0.08, scale=40.0, sss=0.15, cat='books'),
    'Wax':            dict(pattern='wax',     rough=(0.35, 0.50), bump=0.05, scale=12.0, sss=1.0, cat='light'),
    'Bread_SSS':      dict(pattern='pores',   rough=(0.45, 0.70), bump=0.30, scale=45.0, sss=0.6, cat='food'),
    'Fruit_SSS':      dict(pattern='grape',   rough=(0.20, 0.40), bump=0.03, scale=25.0, sss=0.8, coat=0.3, cat='food'),
    'Foliage':        dict(pattern='veins',   rough=(0.40, 0.60), bump=0.05, scale=12.0, sss=0.3, cat='nature'),
    'Bark':           dict(pattern='wood',    rough=(0.80, 0.95), bump=0.80, scale=3.0, cat='nature'),
    'Rock':           dict(pattern='stone',   rough=(0.65, 0.90), bump=0.60, scale=2.0, cat='nature'),
    'Sand':           dict(pattern='pores',   rough=(0.85, 1.00), bump=0.20, scale=60.0, cat='nature'),
    'Soil':           dict(pattern='pores',   rough=(0.85, 1.00), bump=0.35, scale=20.0, cat='nature'),
    'Water':          dict(pattern='none',    rough=(0.00, 0.03), bump=0.02, scale=4.0, transmission=1.0, ior=1.33, cat='food'),
    'Skin_Stylized':  dict(pattern='pores',   rough=(0.40, 0.55), bump=0.03, scale=80.0, sss=0.5, cat='characters'),
    'Rope':           dict(pattern='rope',    rough=(0.80, 1.00), bump=0.40, scale=400.0, sheen=0.3, cat='fabric'),
}

# ---------------------------------------------------------------- presets (Part 3.2 ranges)
# base, color2 (variation target), wear colour, grime colour are sRGB hex; values in comments are the Part 3.2 table.
PRESETS = {
    # architecture
    'Stone_Limestone':      ('Stone', dict(base='#CFC2A6', c2='#B5A585', var=0.45, rough=(0.62, 0.88), wear_c='#E3D9C2', grime_c='#5E5242', grime=0.6)),
    'Stone_Marble_Polished': ('Stone', dict(base='#E8E4DC', c2='#BDB6AA', var=0.35, rough=(0.10, 0.25), pattern='veins', sss=0.08, bump=0.03)),
    'Plaster_Whitewash':    ('Plaster', dict(base='#E9E3D3', c2='#D3C8B0', var=0.40, rough=(0.82, 0.95), grime_c='#6E6352', grime=0.7, dust=0.2)),
    'Brick_Clay':           ('Brick', dict(base='#9C5638', c2='#7A3F27', var=0.5, grime_c='#3C2A20')),
    # wood
    'Wood_Raw_Oak':         ('Wood_Raw', dict(base='#8C6A45', c2='#6B4E30', var=0.6, wear_c='#A5845C', grime_c='#3A2A1A')),
    'Wood_Finished_Walnut': ('Wood_Finished', dict(base='#5A3A22', c2='#3B2414', var=0.6, rough=(0.28, 0.40), wear_c='#7A5432', grime_c='#1E140C', wear=0.45, grime=0.6)),
    'Wood_Table_Old':       ('Wood_Finished', dict(base='#6E4A2C', c2='#4A3019', var=0.65, rough=(0.30, 0.55), wear_c='#8E6640', grime_c='#24170D', wear=0.6, grime=0.65, dust=0.08)),
    # metals (metallic 1)
    'Metal_Gold':           ('Metal', dict(base='#F2C46D', c2='#C9963A', var=0.35, rough=(0.14, 0.26), wear_c='#FFE2A0', grime_c='#5A3E12', grime=0.65)),
    'Metal_Gold_Leaf':      ('Metal', dict(base='#E0BE4A', c2='#B88A2C', var=0.5, rough=(0.25, 0.45), wear_c='#F4D77A', grime_c='#4A3510', grime=0.7)),
    'Metal_Silver':         ('Metal', dict(base='#D7DADF', c2='#A9AEB8', var=0.25, rough=(0.12, 0.25), grime_c='#3A3A40', grime=0.55)),
    'Metal_Brass':          ('Metal', dict(base='#D2A45C', c2='#A07434', var=0.4, rough=(0.20, 0.40), wear_c='#EBC27E', grime_c='#3A2A12', grime=0.7)),
    'Metal_Bronze_Aged':    ('Metal', dict(base='#A8754A', c2='#5E7A62', var=0.35, rough=(0.40, 0.65), grime_c='#2E3A2C', grime=0.8)),
    'Metal_Iron':           ('Metal', dict(base='#5B5A58', c2='#6E4B33', var=0.45, rough=(0.45, 0.70), grime_c='#4A2A16', grime=0.8)),
    # glass & ceramics
    'Glass_Clear':          ('Glass', dict(base='#FFFFFF', c2='#F4F8F6', var=0.0, absorb='#F0F6F2', absorb_d=0.5)),
    'Glass_Lampada_Red':    ('Glass', dict(base='#E0202A', c2='#C8141E', var=0.05, rough=(0.00, 0.02))),   # thin-wall tint
    'Ceramic_Glazed_Cream': ('Ceramic_Glazed', dict(base='#E6D8B8', c2='#C9B48C', var=0.3, grime_c='#6A5838', grime=0.5)),
    'Ceramic_Glazed_Blue':  ('Ceramic_Glazed', dict(base='#2F4F78', c2='#1F3A5F', var=0.35, grime_c='#14243A', grime=0.5)),
    'Clay_Terracotta':      ('Clay', dict(base='#B86B45', c2='#9A5434', var=0.45, wear_c='#C98762', grime_c='#4A2A1C')),
    # fabric (Part 3.2: roughness 0.7–1.0, sheen 0.2–0.6, velvet higher)
    'Fabric_Linen':         ('Fabric', dict(base='#E8DFC9', c2='#D2C5A6', var=0.3, sheen=0.3, sss=0.1)),
    'Fabric_Cotton':        ('Fabric', dict(base='#F0ECE2', c2='#DCD5C5', var=0.25, sheen=0.25)),
    'Fabric_Wool_Black':    ('Fabric', dict(base='#1C1A19', c2='#2A2623', var=0.3, sheen=0.3, scale=600.0)),
    'Fabric_Velvet_Red':    ('Fabric', dict(base='#7A1F1F', c2='#5A1414', var=0.25, sheen=0.6, rough=(0.85, 1.0))),
    'Fabric_Silk_Gold':     ('Fabric', dict(base='#C9A227', c2='#9C7A18', var=0.3, sheen=0.6, rough=(0.35, 0.55))),
    # books
    'Leather_Brown':        ('Leather', dict(base='#5C3420', c2='#3E2214', var=0.5, wear_c='#7C4E32', grime_c='#1E120A', wear=0.5)),
    'Leather_Oxblood':      ('Leather', dict(base='#5E1A17', c2='#3C0F0D', var=0.45, wear_c='#7E3028', grime_c='#1A0806', wear=0.55)),
    'Paper_Parchment':      ('Paper', dict(base='#E9DCBC', c2='#CDB98E', var=0.5, grime_c='#7A6440', grime=0.5)),
    'Paper_PageEdge':       ('Paper', dict(base='#EFE3C8', c2='#D9C79E', var=0.35, pattern='pages', scale=1800.0, bump=0.35, grime_c='#8A7448', grime=0.45)),
    # light / wax
    'Wax_Beeswax':          ('Wax', dict(base='#C98E2E', c2='#A86E1E', var=0.35, rough=(0.36, 0.50), sss_r=(1.0, 0.72, 0.35), sss_s=0.006)),
    # food (SSS essential)
    'Bread_Crust':          ('Bread_SSS', dict(base='#C98F4E', c2='#9A6232', var=0.55, rough=(0.50, 0.72), sss=0.35, sss_r=(1.0, 0.6, 0.35), sss_s=0.004, dust=0.0)),
    'Bread_Crumb':          ('Bread_SSS', dict(base='#EED9AE', c2='#D9BF8A', var=0.35, rough=(0.55, 0.75), sss=0.7, sss_r=(1.0, 0.75, 0.5), sss_s=0.006)),
    'Fruit_Grape_Dark':     ('Fruit_SSS', dict(base='#3A1530', c2='#5A2448', var=0.4, rough=(0.22, 0.42), sss=0.6, sss_r=(0.9, 0.15, 0.3), sss_s=0.004, dust=0.35, dust_c='#8E8AA6')),
    'Fruit_Olive_Green':    ('Fruit_SSS', dict(base='#6E7A2E', c2='#4E5A1E', var=0.4, rough=(0.18, 0.32), sss=0.4, sss_r=(0.6, 0.8, 0.2), sss_s=0.003)),
    'Fruit_Olive_Black':    ('Fruit_SSS', dict(base='#241A1C', c2='#3A2A2A', var=0.35, rough=(0.14, 0.28), sss=0.25, sss_r=(0.6, 0.2, 0.25), sss_s=0.002)),
    'Foliage_Olive_Leaf':   ('Foliage', dict(base='#7A8A5A', c2='#B7BFA0', var=0.5)),
    'Foliage_Vine_Stem':    ('Bark', dict(base='#6A5A3A', c2='#4A3E26', var=0.45, rough=(0.6, 0.85), bump=0.15, scale=40.0)),
    'Bark_Olive':           ('Bark', dict(base='#6E6456', c2='#4A4238', var=0.5)),
    # nature
    'Rock_Limestone':       ('Rock', dict(base='#BDB09A', c2='#8E826E', var=0.5, grime_c='#4A4436')),
    'Sand_HolyLand':        ('Sand', dict(base='#D8C29A', c2='#BFA477', var=0.4)),
    'Soil_Earth':           ('Soil', dict(base='#6A4E36', c2='#4A3424', var=0.5)),
    'Water_Clear':          ('Water', dict(base='#FFFFFF', c2='#FFFFFF', var=0.0, absorb='#8FC4C0', absorb_d=2.0)),
    'Oil_Olive':            ('Water', dict(base='#FFFFFF', c2='#FFFFFF', var=0.0, ior=1.47, absorb='#C8A630', absorb_d=25.0)),
    'Skin_Stylized':        ('Skin_Stylized', dict(base='#D9A57B', c2='#C48A62', var=0.25, sss_r=(1.0, 0.45, 0.3), sss_s=0.01)),
    'Rope_Wool_Black':      ('Rope', dict(base='#1E1B1A', c2='#33302C', var=0.35, sheen=0.3)),
    'Rope_Wool_Red':        ('Rope', dict(base='#7A1F1F', c2='#5A1414', var=0.3, sheen=0.3)),
}

GROUP_INPUTS = [
    # name, type, default, min, max
    ('Base Color', 'NodeSocketColor', (0.8, 0.8, 0.8, 1), None, None),
    ('Color 2', 'NodeSocketColor', (0.6, 0.6, 0.6, 1), None, None),
    ('Color Variation', 'NodeSocketFloat', 0.4, 0, 1),
    ('Roughness Min', 'NodeSocketFloat', 0.4, 0, 1),
    ('Roughness Max', 'NodeSocketFloat', 0.6, 0, 1),
    ('Wear Amount', 'NodeSocketFloat', 0.3, 0, 1),
    ('Wear Color', 'NodeSocketColor', (0.9, 0.9, 0.9, 1), None, None),
    ('Grime Amount', 'NodeSocketFloat', 0.4, 0, 1),
    ('Grime Color', 'NodeSocketColor', (0.1, 0.08, 0.06, 1), None, None),
    ('Dust Amount', 'NodeSocketFloat', 0.0, 0, 1),
    ('Dust Color', 'NodeSocketColor', (0.75, 0.72, 0.66, 1), None, None),
    ('Normal Strength', 'NodeSocketFloat', 0.2, 0, 2),
    ('Pattern Scale', 'NodeSocketFloat', 1.0, 0, 10000),
    ('Metallic', 'NodeSocketFloat', 0.0, 0, 1),
    ('SSS Amount', 'NodeSocketFloat', 0.0, 0, 1),
    ('SSS Radius', 'NodeSocketVector', (1.0, 0.6, 0.4), None, None),
    ('SSS Scale', 'NodeSocketFloat', 0.01, 0, 1),
    ('Sheen', 'NodeSocketFloat', 0.0, 0, 1),
    ('Coat', 'NodeSocketFloat', 0.0, 0, 1),
    ('Transmission', 'NodeSocketFloat', 0.0, 0, 1),
    ('IOR', 'NodeSocketFloat', 1.45, 1, 3),
    ('Absorption Color', 'NodeSocketColor', (1, 1, 1, 1), None, None),
    ('Absorption Density', 'NodeSocketFloat', 0.0, 0, 1000),
    ('Emission Strength', 'NodeSocketFloat', 0.0, 0, 1000),
]


def _pattern(nt, kind, vec, x=-900):
    """Return (pattern 0..1 for colour, height for bump) sockets for a pattern kind. vec = scaled object coords."""
    def noise(loc, scale, detail=6.0, rough=0.55, v=vec, dims='3D', distortion=0.0):
        n = node(nt, 'ShaderNodeTexNoise', loc, noise_dimensions=dims)
        link(nt, v, n.inputs['Vector'])
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = detail
        n.inputs['Roughness'].default_value = rough
        if 'Distortion' in n.inputs:
            n.inputs['Distortion'].default_value = distortion
        return n.outputs['Fac']

    def stretch(sx, sy, sz, loc):
        m = node(nt, 'ShaderNodeVectorMath', loc, operation='MULTIPLY')
        link(nt, vec, m.inputs[0])
        m.inputs[1].default_value = (sx, sy, sz)
        return m.outputs[0]

    if kind == 'none':
        f = noise((x, 0), 3.0, 2.0)
        return f, math_node(nt, (x + 200, -200), 'MULTIPLY', f, 0.05)
    if kind == 'noise':
        f = noise((x, 0), 4.0, 8.0, 0.6)
        return f, f
    if kind == 'wood':
        # rings: bands along X (the board length) distorted by noise; grain: noise stretched along X
        w = node(nt, 'ShaderNodeTexWave', (x, 100), wave_type='RINGS', rings_direction='X')
        link(nt, vec, w.inputs['Vector'])
        w.inputs['Scale'].default_value = 3.0
        w.inputs['Distortion'].default_value = 7.0
        w.inputs['Detail'].default_value = 4.0
        w.inputs['Detail Scale'].default_value = 1.5
        grain = noise((x, -150), 1.0, 8.0, 0.65, v=stretch(4.0, 120.0, 120.0, (x - 200, -150)))
        f = math_node(nt, (x + 200, 0), 'MULTIPLY_ADD', w.outputs['Fac'], 0.55)
        sock_ = f.node.inputs[2]
        link(nt, math_node(nt, (x + 100, -150), 'MULTIPLY', grain, 0.45), sock_)
        return f, math_node(nt, (x + 350, -100), 'ADD', grain, math_node(nt, (x + 250, 100), 'MULTIPLY', w.outputs['Fac'], 0.3))
    if kind in ('stone', 'pores'):
        vo = node(nt, 'ShaderNodeTexVoronoi', (x, 100), feature='DISTANCE_TO_EDGE' if kind == 'stone' else 'F1')
        link(nt, vec, vo.inputs['Vector'])
        vo.inputs['Scale'].default_value = 1.0 if kind == 'stone' else 1.0
        n = noise((x, -150), 2.5, 10.0, 0.6)
        cell = sock(vo.outputs, 'Distance')
        edge = node(nt, 'ShaderNodeMapRange', (x + 200, 100))
        link(nt, cell, edge.inputs['Value'])
        edge.inputs['From Min'].default_value = 0.0
        edge.inputs['From Max'].default_value = 0.08 if kind == 'stone' else 0.6
        h = math_node(nt, (x + 400, 0), 'MULTIPLY', edge.outputs['Result'], n)
        return math_node(nt, (x + 400, 150), 'MIX' if False else 'ADD', math_node(nt, (x + 300, 200), 'MULTIPLY', n, 0.7),
                         math_node(nt, (x + 300, 300), 'MULTIPLY', edge.outputs['Result'], 0.3)), h
    if kind == 'brick':
        b = node(nt, 'ShaderNodeTexBrick', (x, 0))
        link(nt, vec, b.inputs['Vector'])
        b.inputs['Mortar Size'].default_value = 0.015
        b.inputs['Brick Width'].default_value = 0.5
        b.inputs['Row Height'].default_value = 0.25
        n = noise((x, -250), 3.0)
        return math_node(nt, (x + 250, 0), 'MULTIPLY', b.outputs['Fac'], n), b.outputs['Fac']
    if kind == 'fabric':
        a = node(nt, 'ShaderNodeTexWave', (x, 100), wave_type='BANDS', bands_direction='X', wave_profile='SIN')
        b = node(nt, 'ShaderNodeTexWave', (x, -100), wave_type='BANDS', bands_direction='Y', wave_profile='SIN')
        for w in (a, b):
            link(nt, vec, w.inputs['Vector'])
            w.inputs['Scale'].default_value = 1.0
            w.inputs['Distortion'].default_value = 0.4
        weave = math_node(nt, (x + 200, 0), 'MAXIMUM', a.outputs['Fac'], b.outputs['Fac'])
        fuzz = noise((x, -300), 0.08, 6.0, 0.7)
        return math_node(nt, (x + 400, 0), 'MULTIPLY', weave, math_node(nt, (x + 300, -250), 'ADD', fuzz, 0.4)), weave
    if kind == 'fiber':
        f = noise((x, 0), 0.6, 12.0, 0.7, v=stretch(1.0, 6.0, 1.0, (x - 200, 0)))
        blot = noise((x, -200), 0.05, 4.0, 0.5)
        return math_node(nt, (x + 200, 0), 'ADD', math_node(nt, (x + 150, 100), 'MULTIPLY', f, 0.4),
                         math_node(nt, (x + 150, -100), 'MULTIPLY', blot, 0.6)), f
    if kind == 'pages':
        # fine stacked-sheet lines on a book's page block: bands along local Z
        w = node(nt, 'ShaderNodeTexWave', (x, 0), wave_type='BANDS', bands_direction='Z', wave_profile='SIN')
        link(nt, vec, w.inputs['Vector'])
        w.inputs['Scale'].default_value = 1.0
        w.inputs['Distortion'].default_value = 0.6
        w.inputs['Detail'].default_value = 1.0
        n = noise((x, -200), 0.004, 4.0, 0.5)
        return math_node(nt, (x + 200, 0), 'MULTIPLY', w.outputs['Fac'], math_node(nt, (x + 100, -200), 'ADD', n, 0.5)), w.outputs['Fac']
    if kind == 'veins':
        w = node(nt, 'ShaderNodeTexWave', (x, 0), wave_type='BANDS', bands_direction='DIAGONAL')
        link(nt, vec, w.inputs['Vector'])
        w.inputs['Scale'].default_value = 0.5
        w.inputs['Distortion'].default_value = 12.0
        w.inputs['Detail'].default_value = 8.0
        r = node(nt, 'ShaderNodeMapRange', (x + 200, 0))
        link(nt, w.outputs['Fac'], r.inputs['Value'])
        r.inputs['From Min'].default_value = 0.75
        r.inputs['From Max'].default_value = 1.0
        return r.outputs['Result'], w.outputs['Fac']
    if kind == 'wax':
        # soft vertical drip streaks + a little mottling
        f = noise((x, 0), 0.5, 6.0, 0.5, v=stretch(3.0, 3.0, 0.4, (x - 200, 0)))
        m = noise((x, -200), 2.0, 4.0, 0.5)
        return math_node(nt, (x + 200, 0), 'MULTIPLY', f, math_node(nt, (x + 100, -200), 'ADD', m, 0.5)), m
    if kind == 'grape':
        f = noise((x, 0), 0.4, 3.0, 0.5)
        return f, noise((x, -200), 4.0, 2.0, 0.5)
    if kind == 'leather':
        vo = node(nt, 'ShaderNodeTexVoronoi', (x, 100), feature='DISTANCE_TO_EDGE')
        link(nt, vec, vo.inputs['Vector'])
        vo.inputs['Scale'].default_value = 1.0
        n = noise((x, -150), 0.08, 6.0, 0.6)
        e = node(nt, 'ShaderNodeMapRange', (x + 200, 100))
        link(nt, sock(vo.outputs, 'Distance'), e.inputs['Value'])
        e.inputs['From Max'].default_value = 0.12
        return math_node(nt, (x + 400, 0), 'MULTIPLY', n, math_node(nt, (x + 300, 100), 'ADD', e.outputs['Result'], 0.6)), e.outputs['Result']
    if kind == 'rope':
        # twisted strands: diagonal bands around the strand + fuzz
        w = node(nt, 'ShaderNodeTexWave', (x, 0), wave_type='BANDS', bands_direction='DIAGONAL', wave_profile='SIN')
        link(nt, vec, w.inputs['Vector'])
        w.inputs['Scale'].default_value = 1.0
        w.inputs['Distortion'].default_value = 0.8
        fuzz = noise((x, -200), 0.2, 8.0, 0.7)
        return math_node(nt, (x + 200, 0), 'MULTIPLY', w.outputs['Fac'], math_node(nt, (x + 100, -200), 'ADD', fuzz, 0.5)), w.outputs['Fac']
    raise ValueError(kind)


def build_group(master, spec=None):
    """Node group MM_<master> with the shared knobs (GROUP_INPUTS)."""
    spec = dict(MASTERS[master], **(spec or {}))
    gname = f"MM_{master}" + (f"__{spec['pattern']}" if spec.get('pattern') != MASTERS[master]['pattern'] else '')
    ng = bpy.data.node_groups.get(gname)
    if ng:
        return ng
    ng = bpy.data.node_groups.new(gname, 'ShaderNodeTree')
    for name, kind, default, lo, hi in GROUP_INPUTS:
        s = ng.interface.new_socket(name, in_out='INPUT', socket_type=kind)
        s.default_value = default
        if lo is not None:
            s.min_value, s.max_value = lo, hi
    ng.interface.new_socket('BSDF', in_out='OUTPUT', socket_type='NodeSocketShader')
    ng.interface.new_socket('Volume', in_out='OUTPUT', socket_type='NodeSocketShader')
    nt = ng
    gi = node(nt, 'NodeGroupInput', (-1600, 0))
    go = node(nt, 'NodeGroupOutput', (900, 0))
    I = lambda n: sock(gi.outputs, n)

    # coordinates: object space in metres, scaled by Pattern Scale
    tc = node(nt, 'ShaderNodeTexCoord', (-1450, 300))
    vec = node(nt, 'ShaderNodeVectorMath', (-1250, 300), operation='SCALE')
    link(nt, tc.outputs['Object'], vec.inputs[0])
    link(nt, I('Pattern Scale'), sock(vec.inputs, 'Scale'))
    pat, height = _pattern(nt, spec['pattern'], vec.outputs[0])

    # colour variation: big soft blotches + the pattern
    big = node(nt, 'ShaderNodeTexNoise', (-900, 450))
    link(nt, tc.outputs['Object'], big.inputs['Vector'])
    big.inputs['Scale'].default_value = 2.2
    big.inputs['Detail'].default_value = 3.0
    var = math_node(nt, (-650, 400), 'MULTIPLY',
                    math_node(nt, (-750, 400), 'ADD', math_node(nt, (-800, 500), 'MULTIPLY', big.outputs['Fac'], 0.6),
                              math_node(nt, (-800, 300), 'MULTIPLY', pat, 0.6)),
                    I('Color Variation'))
    color = mix_rgb(nt, (-450, 400), math_node(nt, (-550, 400), 'MINIMUM', var, 1.0), I('Base Color'), I('Color 2'))

    # grime in crevices (ambient occlusion)
    ao = node(nt, 'ShaderNodeAmbientOcclusion', (-900, -500), samples=int(os.environ.get('AFA_AO_SAMPLES', 6)), only_local=True)
    ao.inputs['Distance'].default_value = 0.03
    grime = math_node(nt, (-650, -500), 'MULTIPLY', math_node(nt, (-750, -500), 'SUBTRACT', 1.0, ao.outputs['AO']), I('Grime Amount'))
    grime = math_node(nt, (-550, -500), 'MULTIPLY', grime, 1.6, clamp=True)
    color = mix_rgb(nt, (-250, 300), grime, color, I('Grime Color'))

    # wear on edges (bevel normal vs true normal)
    bev = node(nt, 'ShaderNodeBevel', (-900, -800), samples=int(os.environ.get('AFA_BEVEL_SAMPLES', 4)))
    bev.inputs['Radius'].default_value = 0.004
    geo = node(nt, 'ShaderNodeNewGeometry', (-900, -1000))
    dot = node(nt, 'ShaderNodeVectorMath', (-700, -850), operation='DOT_PRODUCT')
    link(nt, bev.outputs['Normal'], dot.inputs[0])
    link(nt, geo.outputs['Normal'], dot.inputs[1])
    edge = node(nt, 'ShaderNodeMapRange', (-500, -850))
    link(nt, sock(dot.outputs, 'Value'), edge.inputs['Value'])
    edge.inputs['From Min'].default_value = 0.995
    edge.inputs['From Max'].default_value = 0.9
    wear = math_node(nt, (-300, -850), 'MULTIPLY', edge.outputs['Result'], I('Wear Amount'))
    wear = math_node(nt, (-200, -850), 'MULTIPLY', wear, math_node(nt, (-300, -950), 'ADD', pat, 0.5), clamp=True)
    color = mix_rgb(nt, (-50, 250), wear, color, I('Wear Color'))

    # dust on upward faces
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-700, -1150))
    link(nt, geo.outputs['Normal'], sep.inputs[0])
    up = node(nt, 'ShaderNodeMapRange', (-500, -1150))
    link(nt, sep.outputs['Z'], up.inputs['Value'])
    up.inputs['From Min'].default_value = 0.6
    up.inputs['From Max'].default_value = 0.95
    dust = math_node(nt, (-300, -1150), 'MULTIPLY', up.outputs['Result'], I('Dust Amount'))
    dust = math_node(nt, (-200, -1150), 'MULTIPLY', dust, big.outputs['Fac'], clamp=True)
    color = mix_rgb(nt, (100, 200), dust, color, I('Dust Color'))

    # roughness: min..max by pattern, rougher with grime/dust, polished on worn edges
    rr = node(nt, 'ShaderNodeMapRange', (-200, -200))
    link(nt, pat, rr.inputs['Value'])
    link(nt, I('Roughness Min'), rr.inputs['To Min'])
    link(nt, I('Roughness Max'), rr.inputs['To Max'])
    rough = math_node(nt, (0, -250), 'ADD', rr.outputs['Result'], math_node(nt, (-100, -350), 'MULTIPLY', math_node(nt, (-200, -350), 'ADD', grime, dust), 0.25))
    rough = math_node(nt, (150, -250), 'SUBTRACT', rough, math_node(nt, (0, -400), 'MULTIPLY', wear, 0.15), clamp=True)

    # bump: pattern height on top of a small rounded-edge normal
    bump = node(nt, 'ShaderNodeBump', (150, -600))
    link(nt, height, bump.inputs['Height'])
    link(nt, I('Normal Strength'), bump.inputs['Strength'])
    bump.inputs['Distance'].default_value = 0.002
    if os.environ.get('AFA_EDGE_NORMAL', '0') == '1':      # off by default: geometry is bevelled (Part 1.3); saves ~30 % render time
        bev2 = node(nt, 'ShaderNodeBevel', (-50, -700), samples=int(os.environ.get('AFA_BEVEL_SAMPLES', 4)))
        bev2.inputs['Radius'].default_value = 0.0015
        link(nt, bev2.outputs['Normal'], bump.inputs['Normal'])

    p = node(nt, 'ShaderNodeBsdfPrincipled', (450, 0), subsurface_method='RANDOM_WALK')
    link(nt, color, p.inputs['Base Color'])
    link(nt, rough, p.inputs['Roughness'])
    link(nt, bump.outputs['Normal'], p.inputs['Normal'])
    link(nt, I('Metallic'), p.inputs['Metallic'])
    link(nt, I('IOR'), p.inputs['IOR'])
    link(nt, I('Transmission'), p.inputs['Transmission Weight'])
    link(nt, I('SSS Amount'), p.inputs['Subsurface Weight'])
    link(nt, I('SSS Radius'), p.inputs['Subsurface Radius'])
    link(nt, I('SSS Scale'), p.inputs['Subsurface Scale'])
    link(nt, I('Sheen'), p.inputs['Sheen Weight'])
    sheen_tint = mix_rgb(nt, (250, -150), 0.35, color, (1, 1, 1, 1))     # sheen = a lighter version of the cloth colour
    link(nt, sheen_tint, p.inputs['Sheen Tint'])
    link(nt, I('Coat'), p.inputs['Coat Weight'])
    link(nt, color, p.inputs['Emission Color'])
    link(nt, I('Emission Strength'), p.inputs['Emission Strength'])
    link(nt, p.outputs['BSDF'], go.inputs['BSDF'])

    vol = node(nt, 'ShaderNodeVolumeAbsorption', (450, -500))
    link(nt, I('Absorption Color'), vol.inputs['Color'])   # Cycles absorbs (1 - colour): red colour = red glass
    link(nt, I('Absorption Density'), vol.inputs['Density'])
    link(nt, vol.outputs[0], go.inputs['Volume'])
    ng['master'] = master
    return ng


def material(preset, **overrides):
    """Build (or reuse) the preset material M_<preset>. overrides change group input values on a COPY."""
    master, p = PRESETS[preset]
    name = f'M_{preset}'
    if overrides:
        # every override (colours too) goes into the name, so two copies that differ only in colour never share a material
        import hashlib
        key = repr(sorted((k, tuple(round(x, 5) for x in v) if isinstance(v, tuple) else v) for k, v in overrides.items()))
        name += '__' + '_'.join(f'{k[:4]}{v}' for k, v in sorted(overrides.items()) if not isinstance(v, tuple))[:28] + '_' + hashlib.md5(key.encode()).hexdigest()[:8]
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    spec = MASTERS[master]
    pattern = p.get('pattern', spec['pattern'])
    ng = build_group(master, {'pattern': pattern})
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    g = node(nt, 'ShaderNodeGroup', (0, 0))
    g.node_tree = ng
    g.label = f'{master} ({preset})'
    out = node(nt, 'ShaderNodeOutputMaterial', (300, 0))
    link(nt, g.outputs['BSDF'], out.inputs['Surface'])
    if p.get('absorb'):
        link(nt, g.outputs['Volume'], out.inputs['Volume'])
    rmin, rmax = p.get('rough', spec['rough'])
    vals = {
        'Base Color': hex_lin(p['base']),
        'Color 2': hex_lin(p.get('c2', p['base'])),
        'Color Variation': p.get('var', 0.4),
        'Roughness Min': rmin, 'Roughness Max': rmax,
        'Wear Amount': p.get('wear', 0.3), 'Wear Color': hex_lin(p.get('wear_c', p['base'])),
        'Grime Amount': p.get('grime', 0.4), 'Grime Color': hex_lin(p.get('grime_c', '#2A2018')),
        'Dust Amount': p.get('dust', 0.0), 'Dust Color': hex_lin(p.get('dust_c', '#BDB6A6')),
        'Normal Strength': p.get('bump', spec['bump']),
        'Pattern Scale': p.get('scale', spec['scale']),
        'Metallic': spec.get('metallic', 0.0),
        'SSS Amount': p.get('sss', spec.get('sss', 0.0)),
        'SSS Radius': p.get('sss_r', (1.0, 0.6, 0.4)),
        'SSS Scale': p.get('sss_s', 0.01),
        'Sheen': p.get('sheen', spec.get('sheen', 0.0)),
        'Coat': p.get('coat', spec.get('coat', 0.0)),
        'Transmission': spec.get('transmission', 0.0),
        'IOR': p.get('ior', spec.get('ior', 1.45)),
        'Absorption Color': hex_lin(p.get('absorb', '#FFFFFF')),
        'Absorption Density': p.get('absorb_d', 0.0),
    }
    vals.update(overrides)
    for k, v in vals.items():
        g.inputs[k].default_value = v
    mat['preset'] = preset
    mat['master'] = master
    mat['category'] = spec['cat']
    return mat


def flame_material(name='M_Flame_Candle', core_k=2400, mid='#FFB54A', edge='#C8401A', strength=28.0):
    """Part 2.9 flame: white-yellow core -> orange -> faint red edge, transparent at the rim, animated noise (W)."""
    mat = bpy.data.materials.get(name)
    if mat:
        return mat
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    tc = node(nt, 'ShaderNodeTexCoord', (-1000, 0))
    lw = node(nt, 'ShaderNodeLayerWeight', (-1000, -300))
    lw.inputs['Blend'].default_value = 0.35
    sep = node(nt, 'ShaderNodeSeparateXYZ', (-800, 0))
    link(nt, tc.outputs['Generated'], sep.inputs[0])
    n = node(nt, 'ShaderNodeTexNoise', (-800, 250), noise_dimensions='4D')
    link(nt, tc.outputs['Object'], n.inputs['Vector'])
    n.inputs['Scale'].default_value = 60.0
    n.inputs['Detail'].default_value = 3.0
    # facing (centre of the flame as seen from camera) = hot core
    core = math_node(nt, (-600, -300), 'SUBTRACT', 1.0, sock(lw.outputs, 'Facing'))
    core = math_node(nt, (-450, -300), 'POWER', core, 1.6)
    # cooler toward the top
    top = math_node(nt, (-600, 0), 'SUBTRACT', 1.0, sep.outputs['Z'])
    heat = math_node(nt, (-300, -100), 'MULTIPLY', core, math_node(nt, (-450, 0), 'ADD', top, 0.35))
    heat = math_node(nt, (-150, -100), 'ADD', heat, math_node(nt, (-300, 150), 'MULTIPLY', n.outputs['Fac'], 0.15))
    ramp = node(nt, 'ShaderNodeValToRGB', (0, 0))
    link(nt, heat, ramp.inputs['Fac'])
    cr = ramp.color_ramp
    cr.elements[0].position, cr.elements[0].color = 0.05, hex_lin(edge)
    cr.elements[1].position, cr.elements[1].color = 0.95, (*pt.kelvin_rgb(core_k * 1.6), 1)
    e = cr.elements.new(0.45)
    e.color = hex_lin(mid)
    em = node(nt, 'ShaderNodeEmission', (300, 0))
    link(nt, ramp.outputs['Color'], em.inputs['Color'])
    link(nt, math_node(nt, (150, -200), 'MULTIPLY', heat, strength), em.inputs['Strength'])
    tr = node(nt, 'ShaderNodeBsdfTransparent', (300, -250))
    mixs = node(nt, 'ShaderNodeMixShader', (550, 0))
    alpha = math_node(nt, (300, 200), 'POWER', core, 0.5)
    link(nt, alpha, mixs.inputs['Fac'])
    link(nt, tr.outputs[0], mixs.inputs[1])
    link(nt, em.outputs[0], mixs.inputs[2])
    out = node(nt, 'ShaderNodeOutputMaterial', (800, 0))
    link(nt, mixs.outputs[0], out.inputs['Surface'])
    mat['category'] = 'light'
    return mat


def emissive_material(name, hex_color, strength):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    em = node(nt, 'ShaderNodeEmission', (0, 0))
    em.inputs['Color'].default_value = hex_lin(hex_color)
    em.inputs['Strength'].default_value = strength
    out = node(nt, 'ShaderNodeOutputMaterial', (250, 0))
    link(nt, em.outputs[0], out.inputs['Surface'])
    return mat


def build_library(path):
    """Write every master group + preset material (marked as assets with tags) to master_materials.blend."""
    pt.reset_scene()
    made = []
    for preset in PRESETS:
        m = material(preset)
        m.use_fake_user = True
        m.asset_mark()
        ad = m.asset_data
        ad.description = f"{m['master']} master — preset {preset} (BLENDER_PRO_PIPELINE.md Part 3)"
        for tag in (m['master'], m['category'], 'master_material'):
            ad.tags.new(tag, skip_if_exists=True)
        made.append(m.name)
    fm = flame_material()
    fm.use_fake_user = True
    fm.asset_mark()
    fm.asset_data.tags.new('light', skip_if_exists=True)
    for ng in bpy.data.node_groups:
        ng.use_fake_user = True
    pt.save_blend(path)
    return made
