"""Material presets — the "tactile plasticity" look (clean, dense, slightly glossy silicone/vinyl; never gore).

Use:  from blender_engine import materials as M;  obj.data.materials.append(M.get('muscle'))
Every preset is a Principled BSDF (Blender 5.x socket names, checked against bpy 5.2.5) + small, deliberate extras:
  * skin / tissue   : subsurface 0.35–0.5, scale 0.02, roughness 0.28–0.35, coat 0.2  (soft, tactile highlights)
  * brushed metal   : metallic 1, roughness 0.22, anisotropy along a chosen axis + fine brushing streaks
  * glass casing    : transmission 0.95, roughness 0.05, IOR 1.45 (insides stay fully visible)
  * cutaway caps    : flat bright #FF4D4D / #00E5FF with a touch of self-light so the slice always reads
  * backdrops       : matte vertical gradient (bright #D8DEE9→#ECEFF4, dark #1A1D24→#2E3440)
Colour rule: subject colours are saturated and readable; backdrops are low-saturation so the subject pops.
"""
from __future__ import annotations

import bpy

from .core import hex_lin

# ---------------------------------------------------------------------------------------------------- the palette (sRGB)
PAL = {
    # people
    "skin_light": "#F1C7A8", "skin_tan": "#D9A07A", "skin_medium": "#B97A55", "skin_deep": "#7A4B32",
    # tissue (clean colour coding, never realistic blood)
    "muscle": "#E05A4F", "muscle_dark": "#B8413A", "tendon": "#F3E4D2", "bone": "#EFE6D2", "marrow": "#F2A65A",
    "fat": "#F5CF6A", "cartilage": "#CFE3EA", "nerve": "#F7D94C", "artery": "#E03A48", "vein": "#4A78C2",
    "lung": "#F39AA8", "liver": "#A4373A", "heart": "#D8434B", "brain": "#F2B3BD", "stomach": "#F08C7D",
    "fluid_amber": "#F5A623", "fluid_clear": "#BFE6F2", "blood_cell": "#E5484D", "lymph": "#E9F2C8",
    # machines
    "steel": "#A3AAB3", "aluminium": "#D5D9DE", "dark_steel": "#5C636C", "copper": "#C9733E", "brass": "#C9A243",
    "rubber": "#22252A", "plastic_white": "#F2F3F5", "plastic_black": "#2B2E33", "plastic_yellow": "#F6C431",
    "plastic_blue": "#2F6FE0", "plastic_red": "#E0453A", "paint_safety": "#F28C28",
    # cutaways + HUD
    "cap_red": "#FF4D4D", "cap_cyan": "#00E5FF", "core_amber": "#FFB547", "core_cyan": "#52E8FF", "wire_cyan": "#38BDF8",
    # backdrops
    "cyc_bright_lo": "#D8DEE9", "cyc_bright_hi": "#ECEFF4", "cyc_dark_lo": "#1A1D24", "cyc_dark_hi": "#2E3440",
}


def _new(name: str):
    m = bpy.data.materials.get(name)
    if m is not None:
        return m, None
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True  # Blender < 5.0 needs this; 5.x materials always have nodes
    except Exception:
        pass
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF") or nt.nodes.new("ShaderNodeBsdfPrincipled")
    out = nt.nodes.get("Material Output") or nt.nodes.new("ShaderNodeOutputMaterial")
    if not out.inputs["Surface"].is_linked:
        nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return m, bsdf


def _set(bsdf, **kw):
    names = {
        "color": "Base Color", "metallic": "Metallic", "roughness": "Roughness", "ior": "IOR", "alpha": "Alpha",
        "sss": "Subsurface Weight", "sss_radius": "Subsurface Radius", "sss_scale": "Subsurface Scale",
        "spec": "Specular IOR Level", "aniso": "Anisotropic", "aniso_rot": "Anisotropic Rotation",
        "transmission": "Transmission Weight", "coat": "Coat Weight", "coat_rough": "Coat Roughness",
        "sheen": "Sheen Weight", "sheen_rough": "Sheen Roughness", "emit_color": "Emission Color",
        "emit": "Emission Strength",
    }
    for k, v in kw.items():
        sock = bsdf.inputs.get(names[k])
        if sock is None:
            continue
        if isinstance(v, str):
            v = hex_lin(v)
        if k in ("sss_radius",) and len(v) == 4:
            v = v[:3]
        sock.default_value = v


def mix_rgb(nt, blend="MIX"):
    """A colour Mix node and its COLOUR sockets. Blender's Mix node has float, vector and colour sockets that share
    the names 'A', 'B' and 'Result' — inputs['A'] is the FLOAT one, so wiring by name silently mixes greys
    (bug found 2026-12-14: pale skin + pale glow). Always use this helper. Returns (node, fac, a, b, result)."""
    n = nt.nodes.new("ShaderNodeMix")
    n.data_type = "RGBA"
    n.blend_type = blend
    pick = lambda socks, name: next(x for x in socks if x.name == name and x.type == "RGBA")
    fac = next(x for x in n.inputs if x.name == "Factor" and x.type == "VALUE")
    return n, fac, pick(n.inputs, "A"), pick(n.inputs, "B"), pick(n.outputs, "Result")


def tactile(name: str, color: str, roughness=0.32, sss=0.4, coat=0.2, coat_rough=0.3, radius=(1.0, 0.35, 0.2),
            scale=0.02, variation=0.06):
    """Clean silicone / vinyl tissue or skin: soft subsurface glow + a thin clear coat for tactile highlights.
    `variation` adds a very faint large-scale colour drift so big surfaces never look like flat CG plastic."""
    m, b = _new(name)
    if b is None:
        return m
    _set(b, color=color, roughness=roughness, sss=sss, sss_radius=radius, sss_scale=scale, coat=coat,
         coat_rough=coat_rough, spec=0.5)
    b.subsurface_method = "RANDOM_WALK"
    if variation > 0:
        nt = m.node_tree
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 2.2
        nz.inputs["Detail"].default_value = 1.5
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        hsv = nt.nodes.new("ShaderNodeHueSaturation")
        hsv.inputs["Color"].default_value = hex_lin(color)
        mp = nt.nodes.new("ShaderNodeMapRange")
        mp.inputs["To Min"].default_value = 1 - variation
        mp.inputs["To Max"].default_value = 1 + variation
        nt.links.new(nz.outputs["Fac"], mp.inputs["Value"])
        nt.links.new(mp.outputs["Result"], hsv.inputs["Value"])
        nt.links.new(hsv.outputs["Color"], b.inputs["Base Color"])
    return m


def skin(name="skin", tone="skin_light", blush=0.08):
    """Character skin: SSS 0.35 (warm red radius), roughness 0.35, coat 0.12 — smooth, poreless, stylised-real.
    The scatter distance is SHORT (scale 0.005 m): at the first test (0.012) thin parts — ears, fingers, forearms —
    glowed through like wax. Keep it short on people; tissue props (muscle, organs) keep the bigger 0.02."""
    m = tactile(name, PAL.get(tone, tone), roughness=0.44, sss=0.35, coat=0.06, coat_rough=0.45,
                radius=(1.0, 0.35, 0.2), scale=0.005, variation=0.04)
    return m


def brushed_metal(name="brushed_steel", color="steel", roughness=0.22, axis="Z", streaks=0.35):
    """Anisotropic brushed metal: highlights stretch along `axis` like real machined parts."""
    m, b = _new(name)
    if b is None:
        return m
    _set(b, color=PAL.get(color, color), metallic=1.0, roughness=roughness, aniso=0.65)
    nt = m.node_tree
    tan = nt.nodes.new("ShaderNodeTangent")
    tan.direction_type = "RADIAL"
    tan.axis = axis
    nt.links.new(tan.outputs["Tangent"], b.inputs["Tangent"])
    if streaks > 0:  # fine brushing: noise stretched along the axis modulates roughness a little
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        sc = {"X": (1, 300, 300), "Y": (300, 1, 300), "Z": (300, 300, 1)}[axis]
        mp.inputs["Scale"].default_value = sc
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 4.0
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
        rng = nt.nodes.new("ShaderNodeMapRange")
        rng.inputs["To Min"].default_value = roughness * (1 - streaks * 0.5)
        rng.inputs["To Max"].default_value = roughness * (1 + streaks * 0.5)
        nt.links.new(nz.outputs["Fac"], rng.inputs["Value"])
        nt.links.new(rng.outputs["Result"], b.inputs["Roughness"])
    return m


def glass(name="glass", tint="#EAF6FF", roughness=0.05, ior=1.45, transmission=0.95):
    """Clear casing glass — the insides stay 100 % readable."""
    m, b = _new(name)
    if b is None:
        return m
    _set(b, color=tint, roughness=roughness, ior=ior, transmission=transmission, spec=0.5)
    return m


def flat_cap(name="cap_red", color="cap_red", glow=0.06):
    """Cross-section cap: a solid bright colour that reads instantly where the object is sliced."""
    m, b = _new(name)
    if b is None:
        return m
    c = PAL.get(color, color)
    deep = {"cap_red": "#CC0A12", "cap_cyan": "#0098B8"}.get(color, c)   # compensates AgX desaturation
    _set(b, color=deep, roughness=0.5, emit_color=deep, emit=glow, coat=0.05)
    return m


def plastic(name: str, color: str, roughness=0.3, coat=0.15, spec=0.5):
    m, b = _new(name)
    if b is None:
        return m
    _set(b, color=PAL.get(color, color), roughness=roughness, coat=coat, spec=spec)
    return m


def rubber(name="rubber", color="rubber"):
    m, b = _new(name)
    if b is None:
        return m
    _set(b, color=PAL.get(color, color), roughness=0.62, sheen=0.15)
    return m


def emissive(name: str, color: str, strength=6.0, base=None):
    """A glowing part (reactor core, indicator, hot filament). Keep it SMALL: bloom only on the top few % of the frame."""
    m, b = _new(name)
    if b is None:
        return m
    c = PAL.get(color, color)
    _set(b, color=PAL.get(base, base) if base else c, roughness=0.25, emit_color=c, emit=strength)
    return m


def glow_core(name="core_cyan", color="core_cyan", strength=1.5, hot=0.12):
    """A glowing energy rod / filament / reactor core: a HOT pale centre where it faces the camera and the saturated
    colour toward the silhouette (how real glowing tubes read), bright enough for the bloom to catch only it."""
    m, b = _new(name)
    if b is None:
        return m
    nt = m.node_tree
    c = PAL.get(color, color)
    c = {"#52E8FF": "#00A9D9", "#FFB547": "#F07A0A"}.get(c, c)   # saturated emission: AgX turns pale glows white
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    rgb = [v for v in hex_lin(c)[:3]]
    hot_c = [v + (1 - v) * hot for v in rgb] + [1.0]
    _, fac, A, B, out = mix_rgb(nt)
    A.default_value = hot_c
    B.default_value = hex_lin(c)
    nt.links.new(lw.outputs["Facing"], fac)
    nt.links.new(out, b.inputs["Emission Color"])
    _set(b, color=c, roughness=0.3, emit=strength)
    return m


def translucent_fluid(name="fluid_amber", color="fluid_amber", transmission=0.85):
    m, b = _new(name)
    if b is None:
        return m
    c = PAL.get(color, color)
    _set(b, color=c, roughness=0.08, ior=1.34, transmission=transmission, sss=0.2, sss_radius=(1, 0.6, 0.3),
         sss_scale=0.05, coat=0.3)
    return m


def wire_glow(name="wire_cyan", color="wire_cyan", strength=4.0):
    """Blueprint wireframe overlay (use with a Wireframe modifier on a copy of the hero mesh)."""
    m, b = _new(name)
    if b is None:
        return m
    c = PAL.get(color, color)
    _set(b, color=c, emit_color=c, emit=strength, roughness=0.5)
    return m


def backdrop(name="cyc_bright", lo="cyc_bright_lo", hi="cyc_bright_hi", z0=0.0, z1=3.0, roughness=0.92):
    """Matte backdrop with a vertical gradient (floor colour `lo` → top-of-wall colour `hi`) in object Z."""
    m, b = _new(name)
    if b is None:
        return m
    _set(b, roughness=roughness, spec=0.25)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    rng = nt.nodes.new("ShaderNodeMapRange")
    rng.inputs["From Min"].default_value = z0
    rng.inputs["From Max"].default_value = z1
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    ramp.color_ramp.elements[0].color = hex_lin(PAL.get(lo, lo))
    ramp.color_ramp.elements[1].color = hex_lin(PAL.get(hi, hi))
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], rng.inputs["Value"])
    nt.links.new(rng.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


# ---------------------------------------------------------------------------------------------------------- one registry
def get(key: str):
    """Named presets so scene scripts stay one-liners:  M.get('muscle'), M.get('glass'), M.get('cap_cyan') …"""
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    tissue = {"muscle", "muscle_dark", "tendon", "bone", "marrow", "fat", "cartilage", "nerve", "artery", "vein", "lung",
              "liver", "heart", "brain", "stomach", "blood_cell", "lymph"}
    if key in tissue:
        rough = {"bone": 0.38, "tendon": 0.3, "cartilage": 0.22, "nerve": 0.3}.get(key, 0.3)
        sss = {"bone": 0.25, "cartilage": 0.5, "fat": 0.5}.get(key, 0.38)
        return tactile(key, PAL[key], roughness=rough, sss=sss)
    if key.startswith("skin"):
        return skin(key, key if key in PAL else "skin_light")
    if key in ("brushed_steel", "steel"):
        return brushed_metal(key, "steel")
    if key in ("aluminium", "copper", "brass", "dark_steel"):
        return brushed_metal(key, key, roughness={"copper": 0.26, "brass": 0.25}.get(key, 0.22))
    if key == "glass":
        return glass()
    if key in ("cap_red", "cap_cyan"):
        return flat_cap(key, key)
    if key.startswith("plastic") or key == "paint_safety":
        return plastic(key, key)
    if key == "rubber":
        return rubber()
    if key in ("core_amber", "core_cyan"):
        return glow_core(key, key)
    if key in ("fluid_amber", "fluid_clear"):
        return translucent_fluid(key, key)
    if key == "wire_cyan":
        return wire_glow()
    if key == "cyc_bright":
        return backdrop("cyc_bright", "cyc_bright_lo", "cyc_bright_hi")
    if key == "cyc_dark":
        return backdrop("cyc_dark", "cyc_dark_lo", "cyc_dark_hi")
    raise KeyError(f"no material preset '{key}' — see materials.PAL / get()")


def assign(ob, *mats):
    ob.data.materials.clear()
    for m in mats:
        ob.data.materials.append(m if not isinstance(m, str) else get(m))
    return ob
