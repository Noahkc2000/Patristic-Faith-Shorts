"""The self-made stylised head for Hard to Fathom people (2026-12-29).

WHY: three blind-review rounds (35 reviewers) on the MakeHuman face never gave one "appealing": a real human face,
smoothed and enlarged, IS the half-real look ("a dark hole cut into a mask", "glassy eyes", "helmet hair"). The owner's
brief allows a new head on the same skeleton. This one is designed, not scanned: every form is a function we wrote, so
every expression is clean and symmetric, the teeth are one white band, the eyes are big simple spheres under lid shells.

Everything here is CC0 by construction (self-made, no imported data). Front = -Y, up = Z, metres, origin = head centre.
"""
import math
from types import SimpleNamespace

import bmesh
import bpy
import numpy as np
from mathutils import Vector

from .core import hex_lin

DEFAULT = dict(
    a=0.099, b=0.104, c_top=0.110, c_low=0.120,        # half width, half depth, height above / below the centre
    jaw_z0=0.02, jaw_taper=0.0, jaw_pow=1.5, jaw_n=2.6, face_n=2.8, chin_recede=0.012, chin=0.009, zchin=-0.108,
    ex=0.037, ez=-0.016, Re=0.031, eye_in=0.83, socket=0.002, eye_tilt=0.0, eye_yaw=0.0, lid_arch=38.0, lid_cup=24.0,
    iris=23.0, pupil=10.0, brow_ridge=0.002, cheek=0.006, muzzle=0.004,
    zn=-0.046, nose_h=0.026, nose_sx=0.013, nose_sz_up=0.016, nose_sz_low=0.008,
    zm=-0.076, mw=0.027, lip_up=0.003, lip_low=0.004, lip_tint=0.45, lip_line=1.0,
    brow_h=0.011, brow_arch=1.0, brow_z=0.032, ear=1.0,
    # a face of their own (2026-12-30): how open the eyes rest, how much they smile at rest, the nose's wings
    lid_up=0.0, lid_low=0.0, rest_smile=0.62, nose_wing=0.0, freckles=0.0,
)


def _ss(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def _mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    return m, nt, b


def _inp(b, *names):
    for n in names:
        if n in b.inputs:
            return b.inputs[n]
    raise KeyError(names)


def skin_mat(name, tone_hex, freckles=0.0):
    """Soft matt living skin: colour = tone x the painted 'tint' (blush, lips), short warm scatter, no gloss coat.
    freckles > 0: small soft dots where the head's 'frk' paint says (cheeks and the bridge of the nose)."""
    m, nt, b = _mat(name)
    at = nt.nodes.new("ShaderNodeAttribute")
    at.attribute_name = "tint"
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    mx.blend_type = "MULTIPLY"
    mx.inputs[0].default_value = 1.0
    mx.inputs[6].default_value = hex_lin(tone_hex)
    nt.links.new(at.outputs["Color"], mx.inputs[7])
    if freckles > 0:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        vo = nt.nodes.new("ShaderNodeTexVoronoi")
        vo.inputs["Scale"].default_value = 310.0
        nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
        dot = nt.nodes.new("ShaderNodeMapRange")                  # a dot at the middle of a cell
        dot.interpolation_type = "SMOOTHSTEP"
        dot.inputs[1].default_value, dot.inputs[2].default_value = 0.16, 0.30
        dot.inputs[3].default_value, dot.inputs[4].default_value = 1.0, 0.0
        nt.links.new(vo.outputs["Distance"], dot.inputs[0])
        sep = nt.nodes.new("ShaderNodeSeparateColor")             # only some cells have one, each its own strength
        nt.links.new(vo.outputs["Color"], sep.inputs[0])
        some = nt.nodes.new("ShaderNodeMapRange")
        some.inputs[1].default_value, some.inputs[2].default_value = 0.35, 0.75
        nt.links.new(sep.outputs[0], some.inputs[0])
        fk = nt.nodes.new("ShaderNodeAttribute")
        fk.attribute_name = "frk"
        m1 = nt.nodes.new("ShaderNodeMath")
        m1.operation = "MULTIPLY"
        nt.links.new(dot.outputs[0], m1.inputs[0])
        nt.links.new(some.outputs[0], m1.inputs[1])
        m2 = nt.nodes.new("ShaderNodeMath")
        m2.operation = "MULTIPLY"
        nt.links.new(m1.outputs[0], m2.inputs[0])
        nt.links.new(fk.outputs["Fac"], m2.inputs[1])
        m3 = nt.nodes.new("ShaderNodeMath")
        m3.operation = "MULTIPLY"
        m3.inputs[1].default_value = float(freckles)
        nt.links.new(m2.outputs[0], m3.inputs[0])
        fx = nt.nodes.new("ShaderNodeMix")
        fx.data_type = "RGBA"
        fx.blend_type = "MULTIPLY"
        fx.inputs[7].default_value = (0.62, 0.42, 0.34, 1.0)
        nt.links.new(m3.outputs[0], fx.inputs[0])
        nt.links.new(mx.outputs[2], fx.inputs[6])
        mx = fx
    nt.links.new(mx.outputs[2], _inp(b, "Base Color"))
    # deep skin: a softer, broader highlight. With the same sheen as light skin every small swell of the face showed
    # as a patch of light and dark ("smudgy shading round the nose and mouth": the diver, 2026-12-30).
    hx = tone_hex.lstrip("#")
    deep = min(1.0, max(0.0, (0.62 - sum(int(hx[i:i + 2], 16) for i in (0, 2, 4)) / 765) / 0.3))
    _inp(b, "Roughness").default_value = 0.66 + 0.16 * deep
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = 0.3 - 0.17 * deep
    _inp(b, "Subsurface Weight").default_value = 0.3
    _inp(b, "Subsurface Radius").default_value = (1.0, 0.35, 0.2)
    _inp(b, "Subsurface Scale").default_value = 0.006
    nt.links.new(mx.outputs[2], _inp(b, "Subsurface Color")) if "Subsurface Color" in b.inputs else None
    return m


def flat_mat(name, rgb, rough=0.5, emit=0.0, coat=0.0):
    m, nt, b = _mat(name)
    c = hex_lin(rgb) if isinstance(rgb, str) else (*rgb, 1.0)
    _inp(b, "Base Color").default_value = c
    _inp(b, "Roughness").default_value = rough
    if emit:
        _inp(b, "Emission Color", "Emission").default_value = c
        _inp(b, "Emission Strength").default_value = emit
    if coat:
        _inp(b, "Coat Weight").default_value = coat
        _inp(b, "Coat Roughness").default_value = 0.05
    return m


def eye_mat(name, iris_hex, iris_deg, pupil_deg):
    """A designed eye: soft off-white, a dark ring round the iris, the iris lighter low down (depth), a black pupil."""
    m, nt, b = _mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nrm = nt.nodes.new("ShaderNodeVectorMath")
    nrm.operation = "NORMALIZE"
    nt.links.new(tc.outputs["Object"], nrm.inputs[0])
    dot = nt.nodes.new("ShaderNodeVectorMath")
    dot.operation = "DOT_PRODUCT"
    dot.inputs[1].default_value = (0, -1, 0)
    nt.links.new(nrm.outputs[0], dot.inputs[0])
    mp = nt.nodes.new("ShaderNodeMapRange")
    mp.inputs[1].default_value, mp.inputs[2].default_value = -1.0, 1.0
    nt.links.new(dot.outputs["Value"], mp.inputs[0])
    # the iris can SHRINK (fear: a small iris in a wide white eye). The value node "iris_k" is 1 at the designed
    # size and 1 / s**2 for an iris s times as wide; at 1 the picture is exactly what it was.
    kv = nt.nodes.new("ShaderNodeValue")
    kv.name = kv.label = "iris_k"
    kv.outputs[0].default_value = 1.0
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1.0
    nt.links.new(mp.outputs[0], inv.inputs[1])
    mk = nt.nodes.new("ShaderNodeMath")
    mk.operation = "MULTIPLY"
    nt.links.new(inv.outputs[0], mk.inputs[0])
    nt.links.new(kv.outputs[0], mk.inputs[1])
    mp = nt.nodes.new("ShaderNodeMath")
    mp.operation = "SUBTRACT"
    mp.use_clamp = True
    mp.inputs[0].default_value = 1.0
    nt.links.new(mk.outputs[0], mp.inputs[1])
    fi = (math.cos(math.radians(iris_deg)) + 1) / 2
    fp = (math.cos(math.radians(pupil_deg)) + 1) / 2
    ic = np.array(hex_lin(iris_hex)[:3])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    cr = ramp.color_ramp
    import colorsys
    hh, ss, vv = colorsys.rgb_to_hsv(*[float(c) for c in ic])
    ic = np.array(colorsys.hsv_to_rgb(hh, min(1.0, ss * 1.15 + 0.08), max(vv, 0.10)))     # a little richer, never black
    stops = [(0.0, (0.90, 0.89, 0.87)), (fi - 0.006, (0.90, 0.89, 0.87)), (fi, tuple(ic * 0.16)),
             (fi + (fp - fi) * 0.35, tuple(ic * 0.85)), (fp - 0.006, tuple(np.clip(ic * 1.1, 0, 1))),
             (fp, (0.004, 0.004, 0.005)), (1.0, (0.004, 0.004, 0.005))]
    while len(cr.elements) < len(stops):
        cr.elements.new(0.5)
    for e, (pos, col) in zip(cr.elements, stops):
        e.position = pos
        e.color = (*col, 1.0)
    nt.links.new(mp.outputs[0], ramp.inputs[0])
    # the lower half of the iris is lighter: the look of light pooling in a deep iris
    ring = nt.nodes.new("ShaderNodeValToRGB")
    rr = ring.color_ramp
    for e, (pos, v) in zip(rr.elements, [(fi + 0.004, 0.0), (fi + 0.012, 1.0)]):
        e.position, e.color = pos, (v, v, v, 1)
    e = rr.elements.new(fp - 0.012)
    e.color = (1, 1, 1, 1)
    e = rr.elements.new(fp - 0.004)
    e.color = (0, 0, 0, 1)
    nt.links.new(mp.outputs[0], ring.inputs[0])
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(nrm.outputs[0], sep.inputs[0])
    lowm = nt.nodes.new("ShaderNodeMapRange")
    lowm.inputs[1].default_value, lowm.inputs[2].default_value = 0.05, -0.42
    nt.links.new(sep.outputs["Z"], lowm.inputs[0])
    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    nt.links.new(ring.outputs["Color"], mul.inputs[0])
    nt.links.new(lowm.outputs[0], mul.inputs[1])
    add = nt.nodes.new("ShaderNodeMix")
    add.data_type = "RGBA"
    add.blend_type = "ADD"
    add.inputs[7].default_value = (*np.clip(ic * 0.5, 0, 1), 1.0)
    nt.links.new(mul.outputs[0], add.inputs[0])
    nt.links.new(ramp.outputs["Color"], add.inputs[6])
    nt.links.new(add.outputs[2], _inp(b, "Base Color"))
    _inp(b, "Roughness").default_value = 0.42
    _inp(b, "Specular IOR Level").default_value = 0.25
    _inp(b, "Coat Weight").default_value = 0.0          # the sparkle is the two designed catchlights, in every shot
    return m


def lid_mat(name, tone_hex, lash_rgb, band, upper=True, half_w=0.016, rim=(0.0, 1.0, 0.0)):
    """Lid = skin, with a dark lash line along the rim of the UPPER lid. The rim is the plane n . p + k = 0 in the
    lid's own space, rim = (n_y, n_z, k): tilted, so the rim arches over the eye instead of cutting straight across."""
    m, nt, b = _mat(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sep.inputs[0])
    dt = nt.nodes.new("ShaderNodeVectorMath")
    dt.operation = "DOT_PRODUCT"
    dt.inputs[1].default_value = (0.0, rim[0], rim[1])
    nt.links.new(tc.outputs["Object"], dt.inputs[0])
    pk = nt.nodes.new("ShaderNodeMath")
    pk.operation = "ADD"
    pk.inputs[1].default_value = rim[2]
    nt.links.new(dt.outputs["Value"], pk.inputs[0])
    ab = nt.nodes.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    nt.links.new(pk.outputs[0], ab.inputs[0])
    mp = nt.nodes.new("ShaderNodeMapRange")
    mp.interpolation_type = "SMOOTHSTEP"
    mp.inputs[1].default_value, mp.inputs[2].default_value = band * 0.75, band
    mp.inputs[3].default_value, mp.inputs[4].default_value = 1.0, 0.0
    nt.links.new(ab.outputs[0], mp.inputs[0])
    ax = nt.nodes.new("ShaderNodeMath")
    ax.operation = "ABSOLUTE"
    nt.links.new(sep.outputs["X"], ax.inputs[0])
    side = nt.nodes.new("ShaderNodeMapRange")
    side.interpolation_type = "SMOOTHSTEP"
    side.inputs[1].default_value, side.inputs[2].default_value = half_w * 0.55, half_w
    side.inputs[3].default_value, side.inputs[4].default_value = 1.0, 0.0
    nt.links.new(ax.outputs[0], side.inputs[0])
    both = nt.nodes.new("ShaderNodeMath")
    both.operation = "MULTIPLY"
    nt.links.new(mp.outputs[0], both.inputs[0])
    nt.links.new(side.outputs[0], both.inputs[1])
    mp = both
    mx = nt.nodes.new("ShaderNodeMix")
    mx.data_type = "RGBA"
    tone = np.array(hex_lin(tone_hex)[:3])
    mx.inputs[6].default_value = (*tone, 1.0)
    mx.inputs[7].default_value = (*lash_rgb, 1.0) if upper else (*tone * 0.9, 1.0)
    nt.links.new(mp.outputs[0], mx.inputs[0])
    nt.links.new(mx.outputs[2], _inp(b, "Base Color"))
    _inp(b, "Roughness").default_value = 0.66
    if "Specular IOR Level" in b.inputs:
        b.inputs["Specular IOR Level"].default_value = 0.3
    _inp(b, "Subsurface Weight").default_value = 0.3
    _inp(b, "Subsurface Radius").default_value = (1.0, 0.35, 0.2)
    _inp(b, "Subsurface Scale").default_value = 0.006
    return m


def _new_ob(name, verts, faces, coll, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], [tuple(map(int, f)) for f in faces])
    me.update()
    if smooth:
        me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def _fix_normals(ob):
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()


def _sphere(name, r, coll, seg=40, rings=20, keep=None, scale=(1, 1, 1), cuts=None):
    """cuts = [((nx, ny, nz), k, side)]: cut exactly along the plane n . p + k = 0 and keep side +1 or -1 of it.
    (Deleting whole vertices, `keep`, leaves a stair-step edge: white slivers showed past it under a smiling eye.)"""
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    for n, k, side in (cuts or []):
        n = Vector(n)
        ln = n.length
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-7, plane_co=n * (-k / (ln * ln)),
                               plane_no=n / ln, clear_inner=(side > 0), clear_outer=(side < 0))
    if keep is not None:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(v.co)], context="VERTS")
    for v in bm.verts:
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def _key(ob, name, co):
    if not ob.data.shape_keys:
        ob.shape_key_add(name="Basis", from_mix=False)
    kb = ob.shape_key_add(name=name, from_mix=False)
    kb.data.foreach_set("co", np.asarray(co, dtype=np.float32).ravel())
    kb.value = 0.0
    kb.slider_min, kb.slider_max = -1.0, 2.0
    return kb


class Head2:
    """h = Head2(name, coll, skin="#D9A07A", iris="#6B4A2B", brow="#2B2119", female=False, **shape)"""

    NLAT, NLON = 160, 192

    def __init__(self, name, coll, skin="#D9A07A", iris="#6B4A2B", brow="#2B2119", female=False, **shape):
        self.name, self.coll, self.female = name, coll, female
        self.p = p = SimpleNamespace(**{**DEFAULT, **shape})
        if "iris_deg" in shape:                           # (the word iris is the colour in the call)
            p.iris = float(shape["iris_deg"])
        self.skin_hex, self.brow_hex = skin, brow
        self.root = bpy.data.objects.new(f"{name}_HeadRoot", None)
        coll.objects.link(self.root)
        self.keyed = {}                                   # shape-key name -> [objects that carry it]
        self.skin = skin_mat(f"{name}_skin2", skin, freckles=p.freckles)
        self._head()
        self._mouth_inside()
        self._eyes(iris)
        self._brows()
        self._ears()
        self._nose_tip()
        self.hair = None
        self.face("neutral")

    # ---- the head surface: a sphere pushed into a designed head by smooth functions
    def _surface(self, th, lon):
        p = self.p
        st, ct = np.sin(th)[:, None], np.cos(th)[:, None]
        st = np.where(ct < 0, (1 - np.abs(ct) ** p.jaw_n) ** (1 / p.jaw_n), st)      # a jaw, not the tip of an egg
        sx_, cy_ = np.sin(lon)[None, :], np.cos(lon)[None, :]
        kf = np.where(cy_ > 0, (np.abs(sx_) ** p.face_n + np.abs(cy_) ** p.face_n) ** (-1.0 / p.face_n), 1.0)
        X = p.a * st * sx_ * kf
        Y = -p.b * st * cy_ * kf
        Z = np.where(ct >= 0, p.c_top, p.c_low) * ct * np.ones_like(X)
        tj = _ss((-Z - p.jaw_z0) / (p.c_low - p.jaw_z0))
        X = X * (1 - p.jaw_taper * tj ** p.jaw_pow)
        Y = Y * (1 - 0.38 * _ss(Y / 0.05) * _ss(-Z / 0.11))                 # the skull narrows into the neck behind
        F = _ss(-Y / 0.03)
        Y = Y + F * p.chin_recede * tj

        def bump(cx, cz, sx, sz):
            return np.exp(-0.5 * ((X - cx) / sx) ** 2 - 0.5 * ((Z - cz) / sz) ** 2)

        for s in (-1, 1):
            ck = bump(s * 0.048, p.zm + 0.032, 0.026, 0.024)
            Y = Y - F * p.cheek * ck
            X = X + s * F * p.cheek * 0.6 * ck
        Y = Y - F * p.brow_ridge * np.exp(-0.5 * ((Z - (p.ez + 0.03)) / 0.012) ** 2) * _ss((0.075 - np.abs(X)) / 0.03)
        Y = Y - F * p.muzzle * bump(0, p.zm + 0.004, 0.036, 0.026)
        szn = np.where(Z > p.zn, p.nose_sz_up, p.nose_sz_low)
        Y = Y - F * p.nose_h * np.exp(-0.5 * (X / p.nose_sx) ** 2 - 0.5 * ((Z - p.zn) / szn) ** 2)
        Y = Y - F * p.nose_h * 0.3 * np.exp(-0.5 * (X / (p.nose_sx * 0.75)) ** 2) * _ss((Z - p.zn) / 0.01) \
            * _ss((p.ez + 0.012 - Z) / 0.02)
        Y = Y - F * p.chin * bump(0, p.zchin, 0.022, 0.016)
        u = X / p.mw
        inm = _ss((1.08 - np.abs(u)) / 0.25)
        Y = Y - F * inm * (p.lip_up * np.exp(-0.5 * ((Z - (p.zm + 0.0045)) / 0.004) ** 2)
                           + p.lip_low * np.exp(-0.5 * ((Z - (p.zm - 0.006)) / 0.005) ** 2))
        for s in (-1, 1):                                                    # the socket: a flat, slightly sunk disc
            dx = X - s * p.ex
            r = np.hypot(np.where(s * dx > 0, dx * 0.9, dx), Z - p.ez)
            yc = float(np.where(F > 0.5, Y, 9.0).ravel()[int(np.argmin(np.where(F > 0.5, r, 9.0)))]) + p.socket
            w = _ss((0.030 - r) / 0.016) * F * _ss((-Y - 0.035) / 0.03)      # only on the front of the face
            Y = Y * (1 - w) + yc * w
        return X, Y, Z

    def surf_y(self, x, z):
        """Front surface depth at (x, z) on the rest head (nearest vertex)."""
        d = (self._front[:, 0] - x) ** 2 + (self._front[:, 2] - z) ** 2
        return float(self._front[int(np.argmin(d)), 1])

    def _head(self):
        p, nlat, nlon = self.p, self.NLAT, self.NLON
        th = np.pi * np.arange(1, nlat) / nlat
        lon = -np.pi + 2 * np.pi * np.arange(nlon) / nlon
        zrow = np.where(np.cos(th) >= 0, p.c_top, p.c_low) * np.cos(th)
        rm = int(np.argmin(np.abs(zrow - p.zm)))
        p.zm = float(zrow[rm])                                               # the lip line IS a row of the mesh
        X, Y, Z = self._surface(th, lon)
        R = np.stack([X, Y, Z], axis=-1)
        nr = nlat - 1
        cols = np.where((Y[rm] < 0) & (np.abs(X[rm]) <= p.mw))[0]
        c0, c1 = int(cols[0]), int(cols[-1])
        inner = list(range(c0 + 1, c1))
        self.xc = xc = float((abs(X[rm, c0]) + abs(X[rm, c1])) / 2)
        top = np.array([0.0, float(Y[0].mean()), p.c_top])
        bot = np.array([0.0, float(Y[-1].mean()), -p.c_low])
        V = [top] + list(R.reshape(-1, 3)) + [bot]
        B = [0.0] + [0.0 if r <= rm else 1.0 for r in range(nr) for _ in range(nlon)] + [1.0]     # below the lips?
        idx = lambda r, i: 1 + r * nlon + (i % nlon)                         # noqa: E731
        ibot = len(V) - 1
        dup, uin, lin = {}, {}, {}
        for i in inner:
            dup[i] = len(V)
            V.append(R[rm, i].copy())
            B.append(1.0)
        for i in inner:
            uin[i] = len(V)
            V.append(R[rm, i] + np.array([0, 0.007, 0.003]))
            B.append(0.0)
        for i in inner:
            lin[i] = len(V)
            V.append(R[rm, i] + np.array([0, 0.007, -0.003]))
            B.append(1.0)
        n_lip = len(V)
        uin2, lin2 = {}, {}
        for i in inner:
            uin2[i] = len(V)
            V.append(R[rm, i] + np.array([0, 0.024, 0.012]))
            B.append(0.0)
        for i in inner:
            lin2[i] = len(V)
            V.append(R[rm, i] + np.array([0, 0.024, -0.012]))
            B.append(1.0)
        Fc = []
        for i in range(nlon):
            Fc.append((0, idx(0, i + 1), idx(0, i)))
            Fc.append((ibot, idx(nr - 1, i), idx(nr - 1, i + 1)))
        for r in range(nr - 1):
            for i in range(nlon):
                a, b = idx(r, i), idx(r, i + 1)
                if r == rm:
                    a = dup.get(i % nlon, a)
                    b = dup.get((i + 1) % nlon, b)
                Fc.append((a, b, idx(r + 1, i + 1), idx(r + 1, i)))
        for k in range(c0, c1):
            for edge, inn in (((idx(rm, k), idx(rm, k + 1)), uin), ((dup.get(k, idx(rm, k)), dup.get(k + 1, idx(rm, k + 1))), lin)):
                ia, ib = inn.get(k), inn.get(k + 1)
                if ia is not None and ib is not None:
                    Fc.append((edge[0], edge[1], ib, ia))
                elif ib is not None:
                    Fc.append((edge[0], edge[1], ib))
                elif ia is not None:
                    Fc.append((edge[0], edge[1], ia))
        n_skin_faces = len(Fc)
        for k in inner[:-1]:                                                 # the pocket: roof, floor, back wall
            Fc.append((uin[k], uin[k + 1], uin2[k + 1], uin2[k]))
            Fc.append((lin[k], lin[k + 1], lin2[k + 1], lin2[k]))
            Fc.append((uin2[k], uin2[k + 1], lin2[k + 1], lin2[k]))
        for k, c in ((inner[0], c0), (inner[-1], c1)):                       # closed at the two corners
            Fc.append((idx(rm, c), uin[k], uin2[k]))
            Fc.append((idx(rm, c), lin[k], lin2[k]))
            Fc.append((idx(rm, c), uin2[k], lin2[k]))
        V = np.array(V)
        B = np.array(B)
        for i_, vi in dup.items():
            V[vi, 2] -= 0.0012 * max(0.0, 1 - (V[vi, 0] / xc) ** 2) ** 0.5
        self._front = V[V[:, 1] < 0]
        ob = _new_ob(f"{self.name}_Head", V, Fc, self.coll)
        _fix_normals(ob)
        ob.parent = self.root
        self.head = ob
        self.V, self.B = V, B
        # ---- expression fields (analytic, symmetric)
        Xv, Yv, Zv = V[:, 0], V[:, 1], V[:, 2]
        F = _ss(-Yv / 0.03)
        u = Xv / xc
        wl = np.clip(1 - np.abs(u) ** 2.2, 0, 1)
        sdz = _ss((p.zm - Zv) / 0.02)
        wj = B * (wl + (1 - wl) * sdz) * _ss((0.035 - Yv) / 0.05)
        wj = wj * np.clip(1 - (np.abs(u) / 1.9) ** 2.5, 0, 1) * (1 - 0.6 * _ss((p.zm - 0.010 - Zv) / 0.03))
        self.jaw_h = Hh = np.array([0.0, 0.02, -0.035])
        self.jaw_beta = beta = 0.30
        rel = V - Hh
        rot = rel.copy()
        rot[:, 1] = rel[:, 1] * math.cos(beta) - rel[:, 2] * math.sin(beta)
        rot[:, 2] = rel[:, 1] * math.sin(beta) + rel[:, 2] * math.cos(beta)
        _key(ob, "jaw", V + wj[:, None] * (rot - rel))
        # the chin goes down with a wide-open mouth. (The jaw key moves the chin only 40 % of the lip's way, so a
        # scream "sat at the very bottom of the face and swallowed the chin": eleven reviewers, 2026-12-30.)
        chn = np.zeros_like(V)
        # broad and small: narrow and 11 mm deep it hung "like a pear and swallowed the neck" (five reviewers)
        chn[:, 2] = -0.012 * _ss((p.zm - 0.006 - Zv) / 0.024) * F * np.clip(1 - (np.abs(u) / 4.5) ** 2, 0, 1)
        _key(ob, "chin_dn", V + chn)

        au = np.abs(u)
        sgn = np.sign(Xv)
        beyond = np.exp(-0.5 * (np.clip(au - 1, 0, None) / 0.5) ** 2)       # the move fades out into the cheek
        side = np.where(au <= 1, au ** 2, 1.0) * beyond                     # 0 at the middle, 1 at the corners
        inside = np.clip(1 - u ** 2, 0, 1)

        def near(sz):
            return np.exp(-0.5 * ((Zv - p.zm) / sz) ** 2) * F

        def field(dx=0.0, dy=0.0, dz=0.0, sz=0.016):
            D = np.zeros_like(V)
            f = near(sz)
            D[:, 0] = sgn * dx * np.clip(au, 0, 1) * beyond * f
            D[:, 1] = dy * side * f
            D[:, 2] = dz * side * f
            return D

        sm = field(dx=0.0075, dy=0.0045, dz=0.0082)                        # corners up, out and back round the face
        for s in (-1, 1):
            ck = np.exp(-0.5 * ((Xv - s * 0.052) / 0.021) ** 2 - 0.5 * ((Zv - (p.zm + 0.024)) / 0.0135) ** 2) * F
            # the cheeks lift and round, but the skin round the EYE stays put: moved, it swallowed the eye from
            # below and the smile had two slits for eyes (test of 2026-12-30). The eye's own cheek shell does that.
            # (A fade cut into a big bulge left a hard line across the face: the bulge itself is small and low.)
            sm += ck[:, None] * np.array([s * 0.003, -0.0055, 0.006])
        _key(ob, "smile", V + sm)
        up = np.zeros_like(V)
        up[:, 2] = 0.004 * inside * near(0.006) * (1 - B)
        _key(ob, "lip_up", V + up)
        dn = np.zeros_like(V)
        dn[:, 2] = -0.007 * inside ** 0.8 * near(0.008) * B                  # the lower lip drops into a smooth bowl
        _key(ob, "lip_dn", V + dn)
        _key(ob, "wide", V + field(dx=0.006, dy=0.003))
        _key(ob, "frown", V + field(dz=-0.006))
        oo = field(dx=-0.33 * xc, dy=-0.002)                                # a third of THIS mouth (a fixed 9 mm shut a
                                                                             # small mouth to a V)
        oo[:, 1] -= 0.004 * inside * near(0.01)
        _key(ob, "oo", V + oo)
        # "cheek_up" (2026-12-30): in a real smile the cheek and lower lid push UP over the bottom of the eye. Here the
        # SKIN itself does it: under an arch it comes forward to lie just in front of the eyeball, flush with the
        # face at the socket's edge. (A separate shell did this before; on deep skin it showed as a disc under the
        # eye, because a second surface never takes the light exactly as the skin beside it.)
        cu = np.zeros_like(V)
        for s in (-1, 1):
            cy = self.surf_y(s * p.ex, p.ez) + p.Re * p.eye_in
            dx, dz = Xv - s * p.ex, Zv - p.ez
            r2 = dx ** 2 + dz ** 2
            yb = cy - np.sqrt(np.clip(p.Re ** 2 - r2, 0, None))            # the front of the eyeball
            need = np.clip(Yv - (yb - 0.0012), 0, None) * (r2 < (p.Re * 0.999) ** 2) * F
            arch = -p.Re * math.sin(math.radians(11.0)) - 30.0 * dx ** 2      # a gentle curve low on the iris (4 deg and 17: a
            #                                                           flat line through the iris, "sliced, sly")
            # Below the arch the cheek stays forward and melts into the face over 34 mm. (Skin that only hugged the
            # eyeball curved back in at the socket's lower edge: a pouch with a shadow under it, "eye bags".)
            ra2 = dx ** 2 + arch ** 2
            d0 = np.clip(p.Re * p.eye_in - np.sqrt(np.clip(p.Re ** 2 - ra2, 0, None)), None, 0) * -1.0 * (ra2 < p.Re ** 2)
            swell = (d0 + 0.0012 * (d0 > 0)) * (1 - _ss((arch - dz) / 0.034)) * _ss((p.Re * 1.25 - np.abs(dx)) / 0.012) * F
            cu[:, 1] -= np.maximum(need, swell) * _ss((arch - dz) / 0.0035)
        _key(ob, "cheek_up", V + cu)
        self.keyed = {k: [ob] for k in ("jaw", "smile", "lip_up", "lip_dn", "wide", "frown", "oo", "cheek_up", "chin_dn")}
        # ---- paint: blush, warm nose, lips
        tint = np.ones((len(V), 3))
        hx = self.skin_hex.lstrip("#")
        lum = sum(int(hx[i:i + 2], 16) for i in (0, 2, 4)) / 765
        deep = float(np.clip((0.62 - lum) / 0.3, 0, 1))
        blush = np.array([1.10, 0.93, 0.90])
        for s in (-1, 1):
            w = np.exp(-0.5 * ((Xv - s * 0.05) / 0.02) ** 2 - 0.5 * ((Zv - (p.zm + 0.036)) / 0.016) ** 2) * F
            tint *= 1 + (w * 0.5 * (1 - 0.6 * deep))[:, None] * (blush - 1)
        w = np.exp(-0.5 * (Xv / 0.012) ** 2 - 0.5 * ((Zv - p.zn) / 0.011) ** 2) * F * 0.3 * (1 - 0.6 * deep)
        tint *= 1 + w[:, None] * (blush - 1)
        w = np.exp(-0.5 * (Xv / 0.011) ** 2 - 0.5 * ((Zv - (p.zn - 0.012)) / 0.004) ** 2) * F       # under the nose
        tint *= 1 - 0.25 * (1 - deep) * w[:, None] * np.array([0.8, 1.0, 1.0])
        self.deep = deep
        hu = 0.0058 * np.clip(1 - np.abs(u) ** 3.0, 0, 1)
        hl = 0.0080 * np.clip(1 - np.abs(u) ** 3.0, 0, 1)
        dz = Zv - p.zm
        lipm = np.where(B > 0.5, _ss((hl + dz + 0.0012) / 0.0024), _ss((hu - dz + 0.0012) / 0.0024)) \
            * F * (np.abs(u) < 1.02) * (np.abs(dz) < 0.012)
        lipm[n_lip - 2 * len(inner):] = 1.0                                  # the inner lip strips and the pocket
        lipc = np.array([1.04, 0.72, 0.70]) * (1 - deep) + np.array([1.16, 0.90, 0.88]) * deep
        lipc = lipc if np.ndim(deep) == 0 else np.array([1.04, 0.72, 0.70])
        tint *= 1 + (lipm * p.lip_tint)[:, None] * (lipc - 1)
        line = np.exp(-0.5 * (dz / 0.0017) ** 2) * F * _ss((1.14 - np.abs(u)) / 0.22)     # the mouth line itself
        tint *= 1 - (line * p.lip_line)[:, None] * np.array([0.6, 0.74, 0.74])
        ca = ob.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
        ca.data.foreach_set("color", np.c_[tint, np.ones(len(V))].astype(np.float32).ravel())
        if p.freckles > 0:                                                   # where freckles live: cheeks, nose bridge
            fz = p.ez - 0.026
            fr = np.exp(-0.5 * (Xv / 0.052) ** 2 - 0.5 * ((Zv - fz) / 0.0105) ** 2) * F
            fa = ob.data.attributes.new("frk", "FLOAT", "POINT")
            fa.data.foreach_set("value", np.clip(fr * 1.25, 0, 1).astype(np.float32))
        ob.data.materials.append(self.skin)
        ob.data.materials.append(flat_mat(f"{self.name}_mouth", (0.30, 0.07, 0.08), rough=0.6, emit=0.18))
        for pl in ob.data.polygons:
            if pl.index >= n_skin_faces:
                pl.material_index = 1
        rim = set(idx(rm, k) for k in range(c0, c1 + 1)) | set(dup.values())
        cr = ob.data.attributes.new("crease_edge", "FLOAT", "EDGE")
        vals = [1.0 if (e.vertices[0] in rim and e.vertices[1] in rim) else 0.0 for e in ob.data.edges]
        cr.data.foreach_set("value", vals)
        sd = ob.modifiers.new("Subdiv", "SUBSURF")
        sd.levels = sd.render_levels = 1
        self.rm, self.c0, self.c1 = rm, c0, c1

    # ---- inside the mouth: a warm dark bag, ONE clean band of upper teeth, lower teeth and a tongue on the jaw
    def _mouth_inside(self):
        p = self.p
        ylip = self.surf_y(0.0, p.zm)
        def band(nm, z0, z1, inset, half, zref=0.0, key_dz=None):
            xs = np.linspace(-half, half, 17)
            vs, fs, vk = [], [], []
            for x in xs:
                side = 0.004 * (x / (self.xc * 0.86)) ** 2
                vs += [(x, self.surf_y(float(x), z1) + inset + side, z1), (x, self.surf_y(float(x), z0) + inset + side, z0)]
                if key_dz:
                    vk += [(x, self.surf_y(float(x), z1 + key_dz) + inset + side, z1 + key_dz),
                           (x, self.surf_y(float(x), z0 + key_dz) + inset + side, z0 + key_dz)]
            for k in range(len(xs) - 1):
                fs.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
            ob = _new_ob(nm, vs, fs, self.coll)
            _fix_normals(ob)
            so = ob.modifiers.new("Thick", "SOLIDIFY")
            so.thickness = 0.003
            so.offset = 0.0
            sb = ob.modifiers.new("Subdiv", "SUBSURF")
            sb.levels = sb.render_levels = 2
            ob.data.materials.append(self._teeth)
            ob.parent = self.root
            if key_dz:
                _key(ob, "teeth", np.array(vk))
                self.keyed["teeth"] = [ob]
            return ob

        self._teeth = flat_mat(f"{self.name}_teeth", (0.93, 0.92, 0.88), rough=0.25, emit=0.3, coat=0.5)
        self.teeth_up = band(f"{self.name}_TeethUp", p.zm + 0.002, p.zm + 0.0165, 0.0075, self.xc * 1.3, key_dz=-0.0068)
        low = band(f"{self.name}_TeethLow", p.zm - 0.0165, p.zm - 0.007, 0.0105, self.xc * 0.95, zref=-0.012)
        tongue = _sphere(f"{self.name}_Tongue", 1.0, self.coll, scale=(0.013, 0.009, 0.004))
        tongue.location = (0, max(ylip, self.surf_y(0.0, p.zm - 0.016)) + 0.019, p.zm - 0.009)
        tongue.data.materials.append(flat_mat(f"{self.name}_tongue", (0.72, 0.25, 0.27), rough=0.45, emit=0.08))
        tongue.parent = self.root
        for ob in (low, tongue):                                             # rigid with the jaw
            co = np.array([tuple(v.co) for v in ob.data.vertices]) + np.array(ob.location)
            rel = co - self.jaw_h
            b = self.jaw_beta
            rot = rel.copy()
            rot[:, 1] = rel[:, 1] * math.cos(b) - rel[:, 2] * math.sin(b)
            rot[:, 2] = rel[:, 1] * math.sin(b) + rel[:, 2] * math.cos(b)
            _key(ob, "jaw", rot + self.jaw_h - np.array(ob.location))
            self.keyed["jaw"].append(ob)

    # ---- eyes: big simple spheres under two lid shells that turn about the eye's own axis
    def _eyes(self, iris_hex):
        p = self.p
        self.eyes, self.lids_up, self.lids_low, self.eye_c, self.lids_cheek = [], [], [], [], []
        em = self.eye_m = eye_mat(f"{self.name}_eye2", iris_hex, p.iris, p.pupil)
        lash = tuple(np.array(hex_lin(self.brow_hex)[:3]) * 0.35)
        band = 0.0046 if self.female else 0.0036
        cap = p.Re * math.sqrt(max(0.05, 1 - p.eye_in ** 2))
        spark = flat_mat(f"{self.name}_spark", (1, 1, 1), emit=2.2)
        Rl = p.Re + 0.0018
        # 2026-12-30: each lid's rim is a TILTED plane through the front of the eye, so the upper rim arches over the
        # eye and the lower one cups it. (Straight rims read as "a flat dark line", "sly", "a second pair of brows".)
        tu, tl = math.radians(p.lid_arch), math.radians(p.lid_cup)
        rim_u = (math.sin(tu), math.cos(tu), Rl * math.sin(tu))               # keep  y*s + z*c + Rl*s > 0
        rim_l = (-math.sin(tl), math.cos(tl), -Rl * math.sin(tl))             # keep -y*s + z*c - Rl*s < 0
        lm_up = lid_mat(f"{self.name}_lidU", self.skin_hex, lash, band, True, half_w=cap * 1.8, rim=rim_u)
        lm_lo = lid_mat(f"{self.name}_lidL", self.skin_hex, lash, 0.0012, False, half_w=cap * 1.45, rim=rim_l)
        tc = math.radians(54.0)                                               # a round arch, a little wider than the iris
        rim_c = (math.sin(tc), math.cos(tc), math.sin(tc))                    # the cheek keeps the side BELOW this arch
        crease = tuple(np.array(hex_lin(self.skin_hex)[:3]) * 0.62)
        lm_ck = lid_mat(f"{self.name}_cheek", self.skin_hex, crease, 0.0009, False, half_w=cap * 1.45,
                        rim=(rim_c[0], rim_c[1], rim_c[2] * (Rl - 0.0001)))
        xcut = [((1.0, 0.0, 0.0), cap * 1.04, 1), ((1.0, 0.0, 0.0), -cap * 1.04, -1)]      # no wider than the opening
        for s in (-1, 1):
            c = Vector((s * p.ex, self.surf_y(s * p.ex, p.ez) + p.Re * p.eye_in, p.ez))
            self.eye_c.append(c)
            ball = _sphere(f"{self.name}_Eye_{'L' if s > 0 else 'R'}", p.Re, self.coll, seg=48, rings=24)
            ball.location = c
            ball.data.materials.append(em)
            ball.parent = self.root
            self.eyes.append(ball)
            frame = bpy.data.objects.new(f"{self.name}_EyeFrame_{s}", None)
            self.coll.objects.link(frame)
            frame.location = c
            frame.rotation_euler = (0, math.radians(-s * p.eye_tilt), math.radians(s * p.eye_yaw))
            frame.parent = self.root
            for upper in (True, False):
                lid = _sphere(f"{self.name}_Lid{'U' if upper else 'D'}_{s}", Rl, self.coll, seg=48, rings=24,
                              # no wider than the eye opening: past it the shell came out through the skin at
                              # the outer corner as two specks (found with a green test render, 2026-12-30)
                              cuts=xcut + [((0.0, rim_u[0], rim_u[1]), rim_u[2], 1) if upper else
                                           ((0.0, rim_l[0], rim_l[1]), rim_l[2], -1)])
                so = lid.modifiers.new("Thick", "SOLIDIFY")
                so.thickness = 0.0015
                so.offset = -1.0
                lid.data.materials.append(lm_up if upper else lm_lo)
                lid.parent = frame
                (self.lids_up if upper else self.lids_low).append(lid)
            # the CHEEK: a third shell whose top edge is an arch. In a smile it rises under the eye and its edge
            # curves the bottom of the eye upward ("smiles that do not reach the eyes": five of five, 2026-12-30).
            Rc = Rl - 0.0001                                  # flush: a bigger shell stuck out under the eye as a pouch
            ck = _sphere(f"{self.name}_Cheek_{s}", Rc, self.coll, seg=48, rings=24,
                         cuts=xcut + [((0.0, rim_c[0], rim_c[1]), rim_c[2] * Rc, -1)])
            # it is lit like the flat cheek it stands for, not like a ball (a ball's underside went dark and the
            # raised cheek read as a pouch under the eye): its normals lean most of the way to straight ahead
            nn = []
            for v in ck.data.vertices:
                n = Vector(v.co).normalized() * 0.2 + Vector((0.0, -1.0, 0.14)) * 0.8
                nn.append(tuple(n.normalized()))
            ck.data.normals_split_custom_set_from_vertices(nn)
            ck.data.materials.append(lm_ck)
            ck.parent = frame
            ck.rotation_euler = (math.radians(52.0), 0, 0)
            self.lids_cheek.append(ck)
            for dx, dz, rr in ((-0.17, 0.20, 0.0036), (0.13, -0.13, 0.0014)):      # the catchlights: always there
                d = Vector((dx, -1.0, dz)).normalized()
                sp = _sphere(f"{self.name}_Spark_{s}", rr, self.coll, seg=16, rings=8, scale=(1, 0.25, 1))
                sp.location = d * (p.Re * 1.012)
                sp.rotation_euler = Vector((0, -1, 0)).rotation_difference(d).to_euler()
                sp.data.materials.append(spark)
                sp.parent = ball
        self.eye_mid = (self.eye_c[0] + self.eye_c[1]) / 2

    ALIAS = {"happy": "smile", "joy": "smile", "scared": "fear", "afraid": "fear", "worry": "fear", "surprise": "shock",
             "surprised": "shock", "thinking": "think", "curious": "think", "relieved": "relief", "calm": "neutral",
             "idle": "neutral", "talk": "neutral"}

    def _hold(self, frame):
        """Key everything as it stands now (the start of a change)."""
        for obs in self.keyed.values():
            for ob in obs:
                for kb in ob.data.shape_keys.key_blocks[1:]:
                    kb.keyframe_insert("value", frame=frame)
        for b in self.brows:
            for kb in b.data.shape_keys.key_blocks[1:]:
                kb.keyframe_insert("value", frame=frame)
        for lid in self.lids_up + self.lids_low + self.lids_cheek:
            lid.keyframe_insert("rotation_euler", frame=frame)

    def face_to(self, frame, name, frames=6):
        """The Human.face() call for this head: blend to a named face over `frames`, ending at frame + frames."""
        name = name if name in self.FACES else self.ALIAS.get(name, "neutral")
        if frames > 1:
            self._hold(frame)
            self.face(name, frame=frame + frames)
        else:
            self.face(name, frame=frame)
        self._face_now = name
        return self

    def blink(self, frame, close=2, open_=5):
        for lids, shut in ((self.lids_up, -8.0), (self.lids_low, -12.0)):
            for lid in lids:
                rest = tuple(lid.rotation_euler)
                for f, rx in ((frame, rest[0]), (frame + close, math.radians(-shut)), (frame + close + 1, math.radians(-shut)),
                              (frame + close + 1 + open_, rest[0])):
                    lid.rotation_euler = (rx, rest[1], rest[2])
                    lid.keyframe_insert("rotation_euler", frame=f)
        return self

    def track(self, target):
        """Both eyes follow one empty (Human.look() moves it)."""
        for ball in self.eyes:
            con = ball.constraints.new("DAMPED_TRACK")
            con.target = target
            con.track_axis = "TRACK_NEGATIVE_Y"
        return self

    def lids(self, up_deg, low_deg, cheek_deg=-52.0):
        """Where each lid's rim crosses the front of the eye, in degrees above (+) / below (-) straight ahead.
        cheek_deg: the cheek, which rises under the eye in a real smile (-52 = out of sight under the skin)."""
        for lid in self.lids_up:
            lid.rotation_euler = (math.radians(-up_deg), 0, 0)
        for lid in self.lids_low:
            lid.rotation_euler = (math.radians(-low_deg), 0, 0)
        for lid in self.lids_cheek:
            lid.rotation_euler = (math.radians(-cheek_deg), 0, 0)

    def look_at(self, world_point):
        inv = self.root.matrix_world.inverted()
        t = inv @ Vector(world_point)
        for ball, c in zip(self.eyes, self.eye_c):
            ball.rotation_euler = Vector((0, -1, 0)).rotation_difference((t - c).normalized()).to_euler()

    # ---- brows: their own thick designed shapes, a little off the skin, free to move far
    def _brows(self):
        p = self.p
        self.brows = []
        mat = flat_mat(f"{self.name}_brow2", self.brow_hex, rough=0.7)
        n = 15
        for s in (-1, 1):
            vs, fs, ts = [], [], []
            for k in range(n):
                t = k / (n - 1)
                x = s * (0.013 + 0.050 * t)
                zc = p.ez + p.brow_z + p.brow_arch * 0.006 * math.sin(math.pi * t ** 0.9) - 0.007 * t + 0.002
                h = p.brow_h * (0.5 + 0.5 * float(_ss(t / 0.2))) * (1 - 0.72 * t ** 1.6)
                for zz in (zc + h / 2, zc - h / 2):
                    vs.append((x, self.surf_y(x, zz) - 0.0012, zz))
                    ts.append(t)
            for k in range(n - 1):
                fs.append((2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2))
            ob = _new_ob(f"{self.name}_Brow_{s}", vs, fs, self.coll)
            _fix_normals(ob)
            co = np.array(vs)
            ts = np.array(ts)
            _key(ob, "up", co + np.array([0, 0.0012, 0.008]))
            iu = np.zeros_like(co)
            iu[:, 2] = 0.010 * (1 - ts) ** 1.3 - 0.0025 * ts
            iu[:, 1] = 0.001 * (1 - ts)
            _key(ob, "inner_up", co + iu)
            dn = np.zeros_like(co)
            dn[:, 2] = -0.006 * (1 - ts) ** 1.3 + 0.0015 * ts
            _key(ob, "down", co + dn)
            so = ob.modifiers.new("Thick", "SOLIDIFY")
            so.thickness = 0.0028
            so.offset = 0.0
            sb = ob.modifiers.new("Subdiv", "SUBSURF")
            sb.levels = sb.render_levels = 2
            ob.data.materials.append(mat)
            ob.parent = self.root
            self.brows.append(ob)

    def _nose_tip(self):
        p = self.p
        k = p.nose_sx / 0.012
        tip = _sphere(f"{self.name}_NoseTip", 1.0, self.coll, seg=32, rings=16,
                      scale=(0.0105 * k, 0.0105, 0.0092 * (p.nose_h / 0.026) ** 0.5))
        tip.location = (0, self.surf_y(0.0, p.zn) + 0.0045, p.zn - 0.0015)
        ca = tip.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
        co = np.array([tuple(v.co) for v in tip.data.vertices])
        low = _ss((-co[:, 2] / (0.0085) - 0.25) / 0.6)                        # a little darker underneath
        dp = float(getattr(self, "deep", 0.0))                               # deep skin: no orange nose
        warm = (1.06, 0.92, 0.92) if dp < 0.05 else (1.06 - 0.05 * dp, 0.92 + 0.06 * dp, 0.92 + 0.06 * dp)
        sh = 0.15 * (1 - 0.5 * dp)
        col = np.c_[warm[0] - sh * low, warm[1] - sh * low, warm[2] - sh * low, np.ones(len(co))]
        ca.data.foreach_set("color", col.astype(np.float32).ravel())
        tip.data.materials.append(self.skin)
        tip.parent = self.root
        if p.nose_wing > 0:                                                  # a broader nose: two soft wings
            for s in (-1, 1):
                w = _sphere(f"{self.name}_NoseWing_{s}", 1.0, self.coll, seg=24, rings=12,
                            scale=(0.0068 * p.nose_wing, 0.0075, 0.0058 * p.nose_wing))
                x = s * 0.0088 * k
                w.location = (x, self.surf_y(x, p.zn - 0.004) + 0.0035, p.zn - 0.0042)
                cw = w.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
                cw.data.foreach_set("color", np.tile(np.array([warm[0] - sh * 0.5, warm[1] - sh * 0.5, warm[2] - sh * 0.5, 1.0],
                                                              dtype=np.float32), len(w.data.vertices)))
                w.data.materials.append(self.skin)
                w.parent = self.root

    def _ears(self):
        p = self.p
        z = p.ez - 0.014
        d = np.abs(self.V[:, 2] - z) + np.abs(self.V[:, 1] - 0.012)
        xw = float(np.abs(self.V[np.argsort(d)[:40], 0]).max())
        for s in (-1, 1):
            ear = _sphere(f"{self.name}_Ear_{s}", 1.0, self.coll, seg=24, rings=12,
                          scale=(0.008 * p.ear, 0.019 * p.ear, 0.030 * p.ear))
            ear.location = (s * (xw + 0.002), 0.014, z)
            ear.rotation_euler = (0, 0, math.radians(s * 14))
            ca = ear.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
            ca.data.foreach_set("color", np.tile(np.array([1.05, 0.9, 0.89, 1.0], dtype=np.float32), len(ear.data.vertices)))
            ear.data.materials.append(self.skin)
            ear.parent = self.root

    # ---- hair: one designed shape. Every strand-row runs from the crown down; WHERE each one ends is drawn per style
    # (the hairline), the ends are scalloped by the locks (never a ruler-straight edge), the edge has real thickness.
    SCALP = [(0, 0.060), (35, 0.062), (56, 0.040), (70, -0.020), (82, -0.018), (92, 0.012), (106, 0.010), (125, -0.045),
             (180, -0.058)]                                   # where hair GROWS (height of the hairline by angle)
    HAIR = {                                                   # pts = where the hair ENDS, by angle from the front
        "crop": dict(pts=SCALP, whorl=(0.0, 0.62, 0.78), L=0.26, lock_w=0.024, lock_h=0.0042, vol=0.0022, edge=0.002),
        "quiff": dict(pts=SCALP, whorl=(0.22, -1.0, 0.36), L=0.22, lock_w=0.028, lock_h=0.006, vol=0.0045, front=0.016,
                      edge=0.003),
        # (2026-12-30: deep narrow locks stacked like scales on the short side, "cracks". Flatter, longer, and none
        # right at the parting, where short ones made a knot.)
        "side_part": dict(pts=SCALP, whorl=(0.62, -0.72, 0.62), L=0.30, lock_w=0.038, lock_h=0.0034, vol=0.0036,
                          front=0.006, edge=0.003, whorl_gap=20.0),
        "curls": dict(pts=SCALP, whorl=(0.0, 0.2, 1.0), balls=0.0155, edge=0.0),
        # hair drawn back into a smooth round bun (a cluster of balls read as a blackberry)
        "topknot": dict(pts=SCALP, whorl=(0.0, -1.0, 0.42), L=0.22, lock_w=0.024, lock_h=0.0042, vol=0.0022, edge=0.002,
                        bun=(0.0, 0.03, 0.132, 0.043), bun_bumps=0.0016),
        "puff": dict(pts=SCALP, whorl=(0.0, -1.0, 0.42), L=0.22, lock_w=0.024, lock_h=0.0042, vol=0.0022, edge=0.002,
                     puff=(0.0, 0.03, 0.128, 0.05)),
        # a side-parted bob to the chin (a fringe of short locks read as a helmet; locks from a crown as scales)
        "bob": dict(pts=[(0, 0.062), (24, 0.058), (42, 0.005), (54, -0.098), (180, -0.104)], whorl=(-0.32, -0.25, 1.0),
                    L=0.36, lock_w=0.026, lock_h=0.009, vol=0.007, edge=0.004, hang=-0.004, flare=-0.07, ears=False,
                    sweep=-0.014, cap=0.008, whorl_gap=19.0),
        # very short coiled hair: one soft cap with a fine curl texture and a clean hairline, no separate locks
        "fade": dict(pts=SCALP, whorl=(0.0, 0.3, 1.0), locks=False, bumps=0.0026, curl=0.006, cap=0.0045),
        "long": dict(pts=[(0, 0.064), (22, 0.060), (40, 0.01), (52, -0.165), (180, -0.185)], whorl=(0.32, -0.25, 1.0),
                     L=0.42, lock_w=0.026, lock_h=0.009, vol=0.007, edge=0.008, hang=-0.004, flare=0.05, ears=False,
                     sweep=0.016, cap=0.008, whorl_gap=19.0),
    }

    def add_moustache(self, colour, size=1.0):
        """Two soft tapered shapes under the nose (an age and a character cue; drawn, never a strip of paint)."""
        p = self.p
        m = flat_mat(f"{self.name}_stache", colour, rough=0.65)
        z = p.zn - 0.0135
        for s in (-1, 1):
            ob = _sphere(f"{self.name}_Stache_{s}", 1.0, self.coll, seg=24, rings=12,
                         scale=(0.0135 * size, 0.0055, 0.0050 * size))
            x = s * 0.0095 * size
            ob.location = (x, self.surf_y(x, z) - 0.0015, z - 0.001)
            ob.rotation_euler = (0, math.radians(s * 14), math.radians(s * 12))
            ob.data.materials.append(m)
            ob.parent = self.root
        return self

    def _band(self, name, z, half_h, off, mat, lon0=-math.pi, lon1=math.pi, n=96, thick=0.003):
        """A strip that wraps the skull at height z (so headwear sits ON the head, never floats or cuts in)."""
        p = self.p
        V, Fc = [], []
        lons = np.linspace(lon0, lon1, n, endpoint=(lon1 - lon0) < 2 * math.pi - 1e-6)
        for zz in (z + half_h, z - half_h):
            th = np.array([math.acos(float(np.clip(zz / (p.c_top if zz >= 0 else p.c_low), -1, 1)))])
            X, Y, Z = self._surface(th, lons)
            S_ = np.stack([X[0], Y[0], Z[0]], axis=1)
            r = np.hypot(S_[:, 0], S_[:, 1])[:, None]
            S_[:, :2] *= (r + off) / np.maximum(r, 1e-6)
            V += [tuple(v) for v in S_]
        m = len(lons)
        closed = (lon1 - lon0) >= 2 * math.pi - 1e-6
        for i in range(m if closed else m - 1):
            j = (i + 1) % m
            Fc.append((i, j, m + j, m + i))
        ob = _new_ob(name, V, Fc, self.coll)
        _fix_normals(ob)
        so = ob.modifiers.new("Thick", "SOLIDIFY")
        so.thickness = thick
        so.offset = 1.0
        sb = ob.modifiers.new("Subdiv", "SUBSURF")
        sb.levels = sb.render_levels = 1
        for pl in ob.data.polygons:
            pl.use_smooth = True
        ob.data.materials.append(mat)
        ob.parent = self.root
        return ob

    def add_hardhat(self, colour="#F4C542"):
        """A site hard hat: a shell that follows THIS skull with a finger of air above it, a short brim all round
        and a longer peak in front. It covers the hairline, so no hair pokes through."""
        p = self.p
        m = flat_mat(f"{self.name}_hat", colour, rough=0.45, coat=0.12)
        # (2026-12-30: the rim sat at 0.043 and the peak dipped 15 mm: the brows went under it in a scared face.
        # A smooth dome read "a plain bowl": a real hard hat has moulded ribs running front to back.)
        z0, gap = 0.047, 0.007
        nlon, nth = 72, 18
        lons = -np.pi + 2 * np.pi * np.arange(nlon) / nlon
        th_rim = math.acos(z0 / p.c_top)
        V, Fc = [(0.0, 0.004, p.c_top + gap + 0.016)], []
        for k in range(1, nth + 1):
            th = np.array([th_rim * k / nth])
            X, Y, Z = self._surface(th, lons)
            S_ = np.stack([X[0], Y[0], Z[0]], axis=1)
            d = S_ / np.linalg.norm(S_, axis=1)[:, None]
            g = gap + 0.016 * math.cos(th[0] * 0.5 * math.pi / th_rim) ** 0.8    # a tall round crown
            fade = math.sin(math.pi * min(1.0, k / nth * 1.08)) ** 0.5           # the ribs die away at the rim
            for i in range(nlon):
                x = S_[i][0] + d[i][0] * g
                rib = 0.0042 * math.exp(-(x / 0.0085) ** 2) + 0.0026 * (math.exp(-((x - 0.034) / 0.007) ** 2)
                                                                       + math.exp(-((x + 0.034) / 0.007) ** 2))
                V.append(tuple(S_[i] + d[i] * (g + rib * fade)))
        idx = lambda k, i: 1 + (k - 1) * nlon + i % nlon                        # noqa: E731
        for i in range(nlon):
            Fc.append((0, idx(1, i), idx(1, i + 1)))
            for k in range(1, nth):
                Fc.append((idx(k, i), idx(k + 1, i), idx(k + 1, i + 1), idx(k, i + 1)))
        # the brim: out from the rim, widest at the front
        rim = [np.array(V[idx(nth, i)]) for i in range(nlon)]
        for i in range(nlon):
            out = np.array([rim[i][0], rim[i][1], 0.0])
            out /= max(1e-6, np.linalg.norm(out))
            front = max(0.0, -out[1]) ** 3
            V.append(tuple(rim[i] + out * 0.0015 + np.array([0, 0, -0.0015])))    # a tight ring: the crown ENDS here
        for i in range(nlon):
            out = np.array([rim[i][0], rim[i][1], 0.0])
            out /= max(1e-6, np.linalg.norm(out))
            front = max(0.0, -out[1]) ** 4
            V.append(tuple(rim[i] + out * (0.008 + 0.034 * front) + np.array([0, 0, -0.002 - 0.004 * front])))
        b0 = 1 + nth * nlon
        b1 = b0 + nlon
        for i in range(nlon):
            Fc.append((idx(nth, i), b0 + i, b0 + (i + 1) % nlon, idx(nth, i + 1)))
            Fc.append((b0 + i, b1 + i, b1 + (i + 1) % nlon, b0 + (i + 1) % nlon))
        ob = _new_ob(f"{self.name}_HardHat", V, Fc, self.coll)
        _fix_normals(ob)
        so = ob.modifiers.new("Thick", "SOLIDIFY")
        so.thickness = 0.0035
        so.offset = -1.0
        sb = ob.modifiers.new("Subdiv", "SUBSURF")
        sb.levels = sb.render_levels = 2
        for pl in ob.data.polygons:
            pl.use_smooth = True
        ob.data.materials.append(m)
        ob.parent = self.root
        ob.rotation_euler = (math.radians(-5.0), 0, 0)      # worn pushed back a little: the brows stay in the open
        self.hat = ob
        return self

    def _tube(self, name, pts, r, mat, segs=10, step=0.006, cap=True):
        """A round tube along a smooth path through `pts` (head space)."""
        P = np.array(pts, float)
        for _ in range(3):                                                   # corner cutting: a smooth path
            Q = [P[0]]
            for i in range(len(P) - 1):
                Q += [0.75 * P[i] + 0.25 * P[i + 1], 0.25 * P[i] + 0.75 * P[i + 1]]
            Q.append(P[-1])
            P = np.array(Q)
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        t = np.linspace(0, d[-1], max(4, int(d[-1] / step)))
        P = np.stack([np.interp(t, d, P[:, k]) for k in range(3)], axis=1)
        T = np.gradient(P, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        u = np.cross(T[0], [1.0, 0.0, 0.0])
        u /= np.linalg.norm(u)
        V, Fc = [], []
        for i in range(len(P)):
            u = u - T[i] * (u @ T[i])                                        # carried along the path: no twist
            u /= np.linalg.norm(u)
            w = np.cross(T[i], u)
            for j in range(segs):
                a_ = 2 * math.pi * j / segs
                V.append(P[i] + r * (math.cos(a_) * u + math.sin(a_) * w))
        for i in range(len(P) - 1):
            for j in range(segs):
                Fc.append((i * segs + j, i * segs + (j + 1) % segs, (i + 1) * segs + (j + 1) % segs, (i + 1) * segs + j))
        if cap:
            Fc.append(tuple(range(segs))[::-1])
            Fc.append(tuple((len(P) - 1) * segs + j for j in range(segs)))
        ob = _new_ob(name, V, Fc, self.coll)
        _fix_normals(ob)
        sb = ob.modifiers.new("Subdiv", "SUBSURF")
        sb.levels = sb.render_levels = 1
        ob.data.materials.append(mat)
        ob.parent = self.root
        return ob

    def add_divemask(self, colour="#1E88E5"):
        """A dive mask pushed up on the forehead with its strap round the head, and a snorkel beside the ear: the
        diver's job in one look. (2026-12-30: one wide dark pane in a box frame read as a VR headset. A dive mask
        has TWO windows, a nose pocket between and below them, and a snorkel.)"""
        p = self.p
        rubber = flat_mat(f"{self.name}_mask", "#16181C", rough=0.5)
        trim = flat_mat(f"{self.name}_masktrim", colour, rough=0.35, coat=0.4)
        glass = flat_mat(f"{self.name}_maskglass", (0.05, 0.16, 0.24), rough=0.12, coat=1.0)
        glint = flat_mat(f"{self.name}_maskglint", (0.75, 0.9, 1.0), rough=0.3, emit=0.9)
        zc = 0.068
        self._band(f"{self.name}_MaskStrap", zc - 0.004, 0.0075, 0.0085, rubber, thick=0.0025)
        ysurf = self.surf_y(0.0, zc)
        tilt = math.radians(-16.0)                                             # leaning back with the forehead
        Wl, Hh, rc, tube, cx = 0.0245, 0.021, 0.0105, 0.0048, 0.0265             # one window; cx = its centre

        def outline(wx, hz, r, x0, n=10):
            pts = []
            for qx, qz, a0 in ((wx - r, hz - r, 0.0), (-(wx - r), hz - r, 90.0), (-(wx - r), -(hz - r), 180.0),
                               (wx - r, -(hz - r), 270.0)):
                for k in range(n):
                    a = math.radians(a0 + 90.0 * k / (n - 1))
                    x, z = qx + r * math.cos(a), qz + r * math.sin(a)
                    z -= 0.0045 * max(0.0, -np.sign(x0) * x / wx)             # each window is deeper at the nose side
                    pts.append((x0 + x, z))
            return pts
        parts = []
        nmin = 8
        for sx in (-1, 1):
            loop = outline(Wl, Hh, rc, sx * cx)
            V, Fc = [], []
            ctr0 = np.array([sx * cx, 0.0, 0.0])
            for (x, z) in loop:
                ctr = np.array([x, 0.0, z])
                o = ctr - ctr0
                o = o / max(1e-6, np.linalg.norm(o))
                for j in range(nmin):
                    b_ = 2 * math.pi * j / nmin
                    V.append(tuple(ctr + o * tube * math.cos(b_) + np.array([0, -1.0, 0]) * tube * 1.5 * math.sin(b_)))
            n = len(loop)
            for i in range(n):
                for j in range(nmin):
                    Fc.append((i * nmin + j, ((i + 1) % n) * nmin + j, ((i + 1) % n) * nmin + (j + 1) % nmin, i * nmin + (j + 1) % nmin))
            frame = _new_ob(f"{self.name}_MaskFrame_{sx}", V, Fc, self.coll)
            _fix_normals(frame)
            sb = frame.modifiers.new("Subdiv", "SUBSURF")
            sb.levels = sb.render_levels = 1
            for pl in frame.data.polygons:
                pl.use_smooth = True
            frame.data.materials.append(trim)
            inner = outline(Wl - 0.002, Hh - 0.002, rc - 0.002, sx * cx)
            lens = _new_ob(f"{self.name}_MaskLens_{sx}", [(x, -0.004, z) for x, z in inner], [tuple(range(len(inner)))], self.coll)
            lens.data.materials.append(glass)
            # one slanted streak of light on each window says "glass"
            g0 = np.array([sx * cx - 0.010, -0.0046, 0.009])
            gl = _new_ob(f"{self.name}_MaskGlint_{sx}", [tuple(g0), tuple(g0 + [0.004, 0, 0]), tuple(g0 + [-0.006, 0, -0.016]),
                                                         tuple(g0 + [-0.010, 0, -0.016])], [(0, 1, 2, 3)], self.coll, smooth=False)
            gl.data.materials.append(glint)
            sk = _new_ob(f"{self.name}_MaskSkirt_{sx}", [(x, 0.0, z) for x, z in inner] + [(sx * cx + (x - sx * cx) * 0.96, 0.012, z * 0.94) for x, z in inner],
                         [(i, (i + 1) % len(inner), len(inner) + (i + 1) % len(inner), len(inner) + i) for i in range(len(inner))],
                         self.coll)
            _fix_normals(sk)
            sk.data.materials.append(rubber)
            parts += [frame, lens, gl, sk]
        # the nose pocket: soft rubber between and below the two windows
        nose = _sphere(f"{self.name}_MaskNose", 1.0, self.coll, seg=24, rings=12, scale=(0.0105, 0.0085, 0.0135))
        nose.data.materials.append(rubber)
        nose.delta_location = (0.0, -0.002, -Hh + 0.001)
        bridge = _sphere(f"{self.name}_MaskBridge", 1.0, self.coll, seg=16, rings=8, scale=(0.006, 0.006, 0.012))
        bridge.data.materials.append(trim)
        bridge.delta_location = (0.0, -0.001, 0.004)
        for ob in parts + [nose, bridge]:
            ob.location = (0.0, ysurf - 0.016, zc + 0.004)
            ob.rotation_euler = (tilt, 0, 0)
            ob.parent = self.root
        # the snorkel: up beside the person's left ear, held by the strap, its mouthpiece curling in near the jaw
        z_e = p.ez - 0.014
        d = np.abs(self.V[:, 2] - z_e) + np.abs(self.V[:, 1] - 0.012)
        xs = float(np.abs(self.V[np.argsort(d)[:40], 0]).max()) + 0.022
        path = [(xs - 0.030, -0.052, -0.074), (xs - 0.012, -0.040, -0.082), (xs, -0.016, -0.074), (xs, 0.004, -0.040),
                (xs, 0.012, 0.02), (xs - 0.002, 0.016, 0.09), (xs - 0.006, 0.022, 0.150)]
        self._tube(f"{self.name}_Snorkel", path, 0.0082, rubber)
        self._tube(f"{self.name}_SnorkelTop", [(xs - 0.0045, 0.0200, 0.122), (xs - 0.0052, 0.021, 0.136), (xs - 0.006, 0.022, 0.152)],
                   0.0096, trim)
        self._tube(f"{self.name}_SnorkelClip", [(xs - 0.022, 0.008, zc - 0.004), (xs + 0.004, 0.010, zc - 0.004)], 0.004, trim)
        return self

    def add_glasses(self, colour="#3A2A22", r=0.023):
        """Round frames, no lenses (nothing to glare over the eyes). They sit a little in front of the lids."""
        p = self.p
        m = flat_mat(f"{self.name}_frames", colour, rough=0.35, coat=0.4)
        nmaj, nmin, tube = 40, 8, 0.0017
        yf = min(self.surf_y(p.ex, p.ez), self.surf_y(0.0, p.ez)) - 0.009
        V, Fc = [], []
        for s in (-1, 1):
            v0 = len(V)
            for i in range(nmaj):
                a = 2 * math.pi * i / nmaj
                for j in range(nmin):
                    b = 2 * math.pi * j / nmin
                    rr = r + tube * math.cos(b)
                    V.append((s * p.ex + rr * math.cos(a), yf + tube * math.sin(b), p.ez - 0.002 + rr * 0.92 * math.sin(a)))
            for i in range(nmaj):
                for j in range(nmin):
                    a0, a1 = v0 + i * nmin + j, v0 + i * nmin + (j + 1) % nmin
                    b0, b1 = v0 + ((i + 1) % nmaj) * nmin + j, v0 + ((i + 1) % nmaj) * nmin + (j + 1) % nmin
                    Fc.append((a0, a1, b1, b0))

        def bar(a, b, t=0.0014):
            a, b = np.array(a, float), np.array(b, float)
            ax = (b - a) / np.linalg.norm(b - a)
            u = np.cross(ax, [0, 0, 1.0])
            u = u / np.linalg.norm(u) * t
            w = np.cross(ax, u)
            w = w / np.linalg.norm(w) * t
            v0 = len(V)
            for q in (a, b):
                for su, sw in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
                    V.append(tuple(q + su * u + sw * w))
            for j in range(4):
                Fc.append((v0 + j, v0 + (j + 1) % 4, v0 + 4 + (j + 1) % 4, v0 + 4 + j))
            Fc.append((v0, v0 + 1, v0 + 2, v0 + 3))
            Fc.append((v0 + 7, v0 + 6, v0 + 5, v0 + 4))

        bar((-(p.ex - r), yf, p.ez + 0.004), (p.ex - r, yf, p.ez + 0.004))
        for s in (-1, 1):
            bar((s * (p.ex + r), yf, p.ez + 0.004), (s * (p.a * 1.02), yf + 0.105, p.ez + 0.010))
        ob = _new_ob(f"{self.name}_Glasses", V, Fc, self.coll)
        _fix_normals(ob)
        ob.data.materials.append(m)
        ob.parent = self.root
        self.glasses = ob
        return self

    def _dir_pt(self, d):
        th = np.array([math.acos(float(np.clip(d[2], -1, 1)))])
        lon = np.array([math.atan2(d[0], -d[1])])
        X, Y, Z = self._surface(th, lon)
        return np.array([X[0, 0], Y[0, 0], Z[0, 0]])

    def _locks(self, st, mat, seed=3):
        """Tapered, slightly flattened locks. Each grows from a root on the scalp away from the style's whorl, follows
        the head, and stops where this style's hair ends (or hangs straight down past the widest part of the head)."""
        rng = np.random.default_rng(seed)
        scalp, pts = np.array(self.SCALP), np.array(st["pts"])
        zscalp = lambda d: float(np.interp(abs(math.degrees(math.atan2(d[0], -d[1]))), scalp[:, 0], scalp[:, 1]))   # noqa
        zend = lambda d: float(np.interp(abs(math.degrees(math.atan2(d[0], -d[1]))), pts[:, 0], pts[:, 1])
                               + st.get("sweep", 0.0) * d[0] / max(1e-6, math.hypot(d[0], d[1])) * (d[1] < 0))        # noqa
        dW = np.array(st["whorl"], float)
        dW /= np.linalg.norm(dW)
        e1 = np.cross(dW, [0.0, 1.0, 0.0] if abs(dW[1]) < 0.9 else [1.0, 0.0, 0.0])
        e1 /= np.linalg.norm(e1)
        e2 = np.cross(dW, e1)
        R = 0.105
        W, Hh, ds = st.get("lock_w", 0.02), st.get("lock_h", 0.007), 0.006
        ball_r = st.get("balls")
        gap_r, gap_w = (ball_r * 1.15, ball_r * 1.25) if ball_r else (0.016, W * (0.78 if W < 0.03 else 0.6))
        V, Fc = [], []
        M = 8
        ring = [(math.cos(2 * math.pi * j / M), math.sin(2 * math.pi * j / M)) for j in range(M)]
        balls = []
        ang, ir = math.radians(st.get("whorl_gap", 7.0)), 0      # (short locks right at the whorl read as a knot)
        while ang < math.radians(172):
            n = max(5, int(round(2 * math.pi * math.sin(ang) * R / gap_w)))
            for j in range(n):
                phi = 2 * math.pi * (j + 0.5 * (ir % 2) + 0.25 * rng.random()) / n
                a = ang + math.radians(1.5) * (rng.random() - 0.5)
                d = math.cos(a) * dW + math.sin(a) * (math.cos(phi) * e1 + math.sin(phi) * e2)
                P = self._dir_pt(d)
                if P[2] < zscalp(d) + 0.004:
                    continue                                                 # no hair grows on the face or the neck
                if ball_r:
                    r = ball_r * (0.85 + 0.4 * rng.random())
                    balls.append((P + d * r * 0.45, r))
                    continue
                jit = st.get("edge", 0.0) * (rng.random() - 0.5) * 2
                ze = zend(d) + jit
                Lmax = st.get("L", 0.06) * (0.85 + 0.3 * rng.random())
                front = max(0.0, -d[1]) ** 2 * max(0.0, d[2]) if st.get("front") else 0.0
                path, nrm, sacc, hang = [P], [d.copy()], 0.0, False
                while sacc < Lmax and len(path) < 70:
                    if not hang:
                        v = (dW @ d) * d - dW                                # away from the whorl, along the scalp
                        nv = np.linalg.norm(v)
                        if nv < 1e-6:
                            break
                        d = d + v / nv * (ds / R)
                        d /= np.linalg.norm(d)
                        Pn = self._dir_pt(d)
                        ze = zend(d) + jit
                        if st.get("hang") is not None and Pn[2] < st["hang"]:
                            hang = True
                            out = np.array([Pn[0], Pn[1] - 0.01, 0.0])
                            out /= max(1e-6, np.linalg.norm(out))
                    else:
                        k = 1 + st.get("flare", 0.0) * ds / 0.1
                        Pn = np.array([path[-1][0] * k, (path[-1][1] - 0.01) * k + 0.01, path[-1][2] - ds])
                    if Pn[2] < ze:
                        break
                    path.append(Pn)
                    nrm.append(out.copy() if hang else d.copy())
                    sacc += ds
                if len(path) < 6:
                    continue                                                 # no stubs: the cap covers that patch
                path, nrm = np.array(path), np.array(nrm)
                N = len(path)
                u = np.arange(N) / (N - 1)
                lift = st.get("vol", 0.005) * (0.5 + 0.5 * np.sin(np.pi * u ** 0.6)) * (1 - 0.7 * u ** 2.5) \
                    + st.get("front", 0.0) * front * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) ** 0.8
                prof = np.clip(u / 0.12, 0.25, 1) ** 0.5 * (1 - u ** 3.2) ** 0.55
                wj = 0.85 + 0.3 * rng.random()
                C = path + nrm * (lift + Hh * 0.5)[:, None]
                T = np.gradient(C, axis=0)
                T /= np.maximum(1e-9, np.linalg.norm(T, axis=1))[:, None]
                Bn = np.cross(nrm, T)
                Bn /= np.maximum(1e-9, np.linalg.norm(Bn, axis=1))[:, None]
                v0 = len(V)
                for kk in range(N):
                    for cx, sy in ring:
                        V.append(C[kk] + Bn[kk] * (W * 0.5 * wj * prof[kk] * cx)
                                 + nrm[kk] * (Hh * 0.5 * max(0.3, prof[kk]) * (sy if sy > 0 else 0.5 * sy)))
                for kk in range(N - 1):
                    for j in range(M):
                        a0, a1 = v0 + kk * M + j, v0 + kk * M + (j + 1) % M
                        Fc.append((a0, a1, a1 + M, a0 + M))
                Fc.append(tuple(v0 + j for j in range(M))[::-1])
                Fc.append(tuple(v0 + (N - 1) * M + j for j in range(M)))
            ang += gap_r / R
            ir += 1
        if st.get("puff"):
            bx, by, bz, br = st["puff"]
            c = np.array([bx, by, bz])
            for i in range(34):                                              # a round puff of coils, pulled back
                g = math.pi * (3 - math.sqrt(5)) * i
                zz = 1 - 2 * (i + 0.5) / 34
                dd = np.array([math.cos(g) * math.sqrt(1 - zz * zz), math.sin(g) * math.sqrt(1 - zz * zz), zz])
                r = 0.0175 * (0.85 + 0.35 * rng.random())
                balls.append((c + dd * (br - r * 0.75), r))
        obs = []
        if V:
            ob = _new_ob(f"{self.name}_Locks", V, Fc, self.coll)
            _fix_normals(ob)
            sb = ob.modifiers.new("Subdiv", "SUBSURF")
            sb.levels = sb.render_levels = 1
            obs.append(ob)
        if balls:
            bm = bmesh.new()
            for c, r in balls:
                geo = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
                bmesh.ops.translate(bm, verts=geo["verts"], vec=Vector(c))
            me = bpy.data.meshes.new(f"{self.name}_Coils")
            bm.to_mesh(me)
            bm.free()
            me.shade_smooth()
            ob = bpy.data.objects.new(f"{self.name}_Coils", me)
            self.coll.objects.link(ob)
            sb = ob.modifiers.new("Subdiv", "SUBSURF")
            sb.levels = sb.render_levels = 1
            obs.append(ob)
        for ob in obs:
            ob.data.materials.append(mat)
            ob.parent = self.root
        self.locks = obs
        return obs

    def add_hair(self, style="crop", colour="#2B2119"):
        p, full = self.p, self.HAIR[style]
        st = dict(full, vol=full.get("cap", 0.0035), front=0.0, lobes=0, edge=0.0, bumps=0)      # the cap under the locks
        ncol, nrow = 120, 46
        lon = -np.pi + 2 * np.pi * np.arange(ncol) / ncol
        deg = np.abs(np.degrees(lon))
        pts = np.array(st["pts"])
        zend = np.interp(deg, pts[:, 0], pts[:, 1])
        ker = np.exp(-0.5 * (np.arange(-6, 7) / 2.2) ** 2)
        zend = np.convolve(np.r_[zend[-6:], zend, zend[:6]], ker / ker.sum(), mode="valid")
        nl = st.get("lobes", 0)
        lobe = (0.62 * np.cos(nl * lon + 0.7) + 0.38 * np.cos(round(nl * 0.62) * lon + 2.1)) if nl else np.zeros(ncol)
        zend = zend + st.get("edge", 0.0) * lobe * _ss((deg - 0) / 1.0)            # each lock ends at its own length
        zend = zend + st.get("sweep", 0.0) * np.sin(lon) * _ss((75 - deg) / 30)       # a swept fringe: lower on one side
        hang = st.get("hang")
        ztop = p.c_top * math.cos(0.05)
        V, Fc, uv = [np.array([0.0, 0.004, p.c_top + st["vol"] * 0.8])], [], [(0.5, 0.0)]
        for i in range(ncol):
            zk = ztop - (ztop - zend[i]) * (np.arange(nrow) / (nrow - 1)) ** 1.25
            zon = np.maximum(zk, hang) if hang is not None else zk
            th = np.where(zon >= 0, np.arccos(np.clip(zon / p.c_top, -1, 1)), np.arccos(np.clip(zon / p.c_low, -1, 1)))
            X, Y, Z = self._surface(th, lon[i:i + 1])
            S_ = np.stack([X[:, 0], Y[:, 0], Z[:, 0]], axis=1)
            sfrac = np.arange(nrow) / (nrow - 1)
            fr = _ss((60 - deg[i]) / 35) * _ss((zon - 0.02) / 0.05)                  # front-top: where a quiff stands
            t = st["vol"] * (0.75 + 0.25 * _ss(sfrac / 0.3)) + st.get("front", 0.0) * fr
            if hang is None:
                t = t * (1 - 0.85 * _ss((sfrac - 0.7) / 0.3))
            t = t * (1 + 0.16 * lobe[i] * _ss(sfrac / 0.25))                          # the locks: broad ridges
            d = S_ / np.linalg.norm(S_, axis=1)[:, None]
            P_ = S_ + d * t[:, None]
            if hang is not None:
                below = np.clip(hang - zk, 0, None)
                k = 1 + st.get("flare", 0.0) * (below / 0.1) ** 1.5
                P_[:, 0] *= k
                P_[:, 1] = (P_[:, 1] - 0.01) * k + 0.01
                P_[:, 2] = np.where(zk < hang, zk, P_[:, 2])
            for r in range(nrow):
                V.append(P_[r])
                uv.append((i / ncol, r / (nrow - 1)))
        idx = lambda i, r: 1 + (i % ncol) * nrow + r                                  # noqa: E731
        for i in range(ncol):
            Fc.append((0, idx(i, 0), idx(i + 1, 0)))
            for r in range(nrow - 1):
                Fc.append((idx(i, r), idx(i, r + 1), idx(i + 1, r + 1), idx(i + 1, r)))
        ob = _new_ob(f"{self.name}_Hair2", V, Fc, self.coll)
        _fix_normals(ob)
        ul = ob.data.uv_layers.new(name="UVMap")
        uv = np.array(uv)
        for pl in ob.data.polygons:
            for li, vi in zip(pl.loop_indices, pl.vertices):
                ul.data[li].uv = uv[vi]
        curl = st.get("bumps") or (0.0 if full.get("locks", True) else full.get("bumps", 0.0))
        if curl:
            tex = bpy.data.textures.new(f"{self.name}_curl", "CLOUDS")
            tex.noise_scale = full.get("curl", 0.022)
            tex.noise_depth = 0
            dm = ob.modifiers.new("Curls", "DISPLACE")
            dm.texture = tex
            dm.texture_coords = "LOCAL"
            dm.strength = curl * 2
            dm.mid_level = 0.35
        so = ob.modifiers.new("Thick", "SOLIDIFY")
        so.thickness = 0.0022
        so.offset = -1.0
        sb = ob.modifiers.new("Subdiv", "SUBSURF")
        sb.levels = sb.render_levels = 1
        m, nt, b = _mat(f"{self.name}_hair2")
        c = np.array(hex_lin(colour)[:3])
        _inp(b, "Base Color").default_value = (*c, 1.0)
        _inp(b, "Roughness").default_value = 0.62
        if "Specular IOR Level" in b.inputs:
            b.inputs["Specular IOR Level"].default_value = 0.22
        if False:                                                                    # (the fine ribbing read as cloth)
            uvn = nt.nodes.new("ShaderNodeUVMap")
            wave = nt.nodes.new("ShaderNodeTexWave")
            wave.inputs["Scale"].default_value = 95.0
            wave.inputs["Distortion"].default_value = 1.2
            wave.inputs["Detail"].default_value = 2.0
            nt.links.new(uvn.outputs["UV"], wave.inputs["Vector"])
            bump = nt.nodes.new("ShaderNodeBump")
            bump.inputs["Strength"].default_value = 0.1
            bump.inputs["Distance"].default_value = 0.002
            nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
            nt.links.new(bump.outputs["Normal"], _inp(b, "Normal"))
        ob.data.materials.append(m)
        ob.parent = self.root
        self.hair = ob
        so.thickness = 0.0022
        if full.get("locks", True):
            self._locks(full, m)
        else:
            so.thickness = 0.0022
        if st.get("bun"):
            bx, by, bz, br = st["bun"]
            bun = _sphere(f"{self.name}_Bun", br, self.coll, seg=32, rings=16, scale=(1.0, 0.9, 0.85))
            bun.location = (bx, by, bz)
            if st.get("bun_bumps"):
                bpy.context.view_layer.objects.active = bun
                tex2 = bpy.data.textures.new(f"{self.name}_puff", "CLOUDS")
                tex2.noise_scale = 0.02
                tex2.noise_depth = 0
                d2 = bun.modifiers.new("Curls", "DISPLACE")
                d2.texture = tex2
                d2.strength = st["bun_bumps"] * 2
                d2.mid_level = 0.4
                s2 = bun.modifiers.new("Subdiv", "SUBSURF")
                s2.levels = s2.render_levels = 1
            bun.data.materials.append(m)
            bun.parent = self.root
        if st.get("ears") is False:
            for o in self.root.children:
                if "_Ear_" in o.name:
                    o.hide_render = o.hide_viewport = True
        return ob

    # ---- faces
    FACES = {
        # keys, lids (upper, lower), brows per side (left = viewer's right is index 1)
        "neutral": dict(keys=dict(smile=0.62), lids=(28, -31), brow=dict(inner_up=0.06, up=0.18)),
        # a smile: the upper lid stays OPEN, the cheek rises under the eye and curves its lower edge (happy eyes),
        # the cheeks round, the brows lift a little. Never a dropped upper lid (sleepy, smug).
        "smile": dict(keys=dict(smile=1.0, jaw=0.3, lip_dn=0.55, lip_up=0.35, teeth=1.0, cheek_up=1.0), lids=(31, -38),
                      brow=dict(up=0.75, inner_up=0.1)),
        # fear (2026-12-30, the reviewers' "worried, not frightened"): the IRIS shrinks inside a wide white eye, the
        # brows go high and pinch, the mouth is pulled wide with its corners DOWN and both rows of teeth showing.
        # (An open oval mouth read "oh dear"; upper teeth alone in a wide mouth read as a laugh; a WIDE mouth with the
        # jaw only half down was a flat lens, "a sticker, a fish mouth": the jaw drops far and the mouth is tall.)
        "fear": dict(keys=dict(jaw=0.62, wide=0.85, frown=1.3, lip_dn=0.9, lip_up=0.7, teeth=0.4, chin_dn=0.45), lids=(44, -40),
                     eyes="wide",
                     iris=0.8, brow=dict(inner_up=1.2, up=0.9)),
        # shock: an open OVAL mouth with the upper lip arched and no teeth, brows straight up. (A dropped jaw alone
        # made a triangle, a bird's open beak; with the lip lifted off the teeth it read as happy surprise.)
        "shock": dict(keys=dict(jaw=0.7, oo=0.5, lip_dn=0.6, frown=1.2), lids=(44, -40), eyes="wide", iris=0.85,
                      brow=dict(up=1.0, inner_up=0.25)),
        # thinking: one brow up, one down, the mouth pushed a little to a pout (the eyes look aside in the shot)
        "think": dict(keys=dict(oo=0.6, smile=0.25, lip_up=0.2), lids=(26, -30), brow=dict(down=0.8), brow_r=dict(up=1.0, inner_up=0.2)),
        # relief: the brows still worried, the eyes open and soft, a small open smile (phew). Not half-shut eyes:
        # those with a half smile read smug.
        "relief": dict(keys=dict(smile=0.7, jaw=0.26, lip_dn=0.4, lip_up=0.2, teeth=0.7), lids=(27, -33),
                       brow=dict(inner_up=1.0, up=0.45)),
    }

    def face(self, name, frame=None):
        f = self.FACES[name]
        for k, obs in self.keyed.items():
            for ob in obs:
                kb = ob.data.shape_keys.key_blocks[k]
                kb.value = f["keys"].get(k, 0.0)
                if name == "neutral" and k == "smile":
                    kb.value = self.p.rest_smile             # each person's own resting mouth
                if frame is not None:
                    kb.keyframe_insert("value", frame=frame)
        up, lo = f["lids"]                                  # the calm upper lid just touches the top of THIS iris:
        if up < 35:                                         # lower reads sleepy, higher (white above) reads a stare
            up = self.p.iris + 3.0 + (up - 28.0)
        ik = float(f.get("iris", 1.0))                      # the iris shrinks in fear: white all round a small iris
        if f.get("eyes") == "wide":                         # scared: white above AND below the iris, the lids still
            if ik < 1.0:                                    # IN the picture (no lids at all = sticker eyes)
                up, lo = min(31.5, self.p.iris * ik + 11.5), -32.0     # (a low lid far up showed as a pale bag)
            else:
                up, lo = self.p.iris + 5.5, -(self.p.iris + 7.0)
        else:
            up, lo = up + self.p.lid_up, lo + self.p.lid_low
        kn = self.eye_m.node_tree.nodes["iris_k"].outputs[0]
        kn.default_value = 1.0 / (ik * ik)
        if frame is not None:
            kn.keyframe_insert("default_value", frame=frame)
        self.lids(up, lo, f.get("cheek", -52.0))
        for i, b in enumerate(self.brows):
            for kb in b.data.shape_keys.key_blocks[1:]:
                kb.value = (f.get("brow_r", f["brow"]) if i else f["brow"]).get(kb.name, 0.0) * (1.0 if i else 0.92)
                if frame is not None:
                    kb.keyframe_insert("value", frame=frame)
        if frame is not None:
            for lid in self.lids_up + self.lids_low + self.lids_cheek:
                lid.keyframe_insert("rotation_euler", frame=frame)


def attach(h, cfg, spec, tone_hex):
    """Put a Head2 on a built Human: the old head is hidden (never deleted), the new one rides the same head bone and
    answers the same face / blink / look calls. Called by Human.__init__ only when its look has 'head2'."""
    from .human import _bone_parent
    spec = dict(spec or {})
    female = bool(spec.get("female", h.gender < 0.5))
    before = set(h.coll.objects)
    shape = dict(spec.get("shape", {}))
    if cfg.get("eye_k"):                                                   # a look may ask for bigger or smaller eyes
        shape["Re"] = shape.get("Re", DEFAULT["Re"]) * float(cfg["eye_k"])
    H = Head2(f"{h.name}_h2", h.coll, skin=spec.get("skin", tone_hex), iris=spec.get("iris", "#5B3A24"),
              brow=spec.get("brow", "#2B2119"), female=female, **shape)
    hair = spec.get("hair", ("bob" if female else "crop", "#2B2119"))
    if hair:
        H.add_hair(*hair)
    if spec.get("stache"):
        H.add_moustache(spec["stache"], size=float(spec.get("stache_size", 1.45)))
    if spec.get("glasses"):
        H.add_glasses(spec["glasses"])
    if spec.get("hardhat"):
        H.add_hardhat(spec["hardhat"])
    if spec.get("divemask"):
        H.add_divemask(spec["divemask"])
    s = float(spec.get("scale", cfg.get("scale", 1.1))) * float(spec.get("scale_k", 1.0))
    nk, top = np.array(h.joints["joint-neck"]), np.array(h.joints["joint-head-2"])
    z_chin = nk[2] + float(cfg.get("neck_len", 0.03))                     # a short, sturdy neck
    zc = z_chin + H.p.c_low * s * 0.96
    yc = top[1] + float(cfg.get("y", 0.0))
    H.root.location = (float(nk[0]), float(yc), float(zc))
    H.root.scale = (s, s, s)
    # hide the old head: body skin above the new head's underside, and everything that rode the head bone
    V = h.V[:len(h.body.data.vertices)]
    cut = float(nk[2]) + 0.012                                             # just above the base of the neck
    near = (np.abs(V[:, 0] - nk[0]) < 0.16) & (V[:, 1] > nk[1] - 0.22) & (V[:, 1] < nk[1] + 0.16)
    hide = near & (V[:, 2] > cut)                                          # the old jaw hung under the new chin as a
    ids = np.where(hide)[0]                                                # dark shelf: nothing of the old head stays
    ring = near & (np.abs(V[:, 2] - cut) < 0.012) & (V[:, 1] > nk[1] - 0.075)
    neck_rx = float(np.abs(V[ring, 0] - nk[0]).max()) if ring.any() else 0.05
    neck_y0, neck_y1 = (float(V[ring, 1].min()), float(V[ring, 1].max())) if ring.any() else (nk[1] - 0.06, nk[1] + 0.04)
    vg = h.body.vertex_groups.new(name="h2_hide")
    vg.add([int(i) for i in ids], 1.0, "REPLACE")
    mk = h.body.modifiers.new("HideOldHead", "MASK")
    mk.vertex_group = "h2_hide"
    mk.invert_vertex_group = True
    for ob in before:
        old_head = (ob.parent_type == "BONE" and ob.parent_bone == "head") or any(
            k in ob.name for k in ("teeth", "tongue", "eyelashes", "_Brow", "_Hair", "_Lash", "Cornea", "_Eye"))
        if old_head and ob is not h.body and ob.type in ("MESH", "CURVES", "CURVE"):
            ob.hide_render = ob.hide_viewport = True
    # the neck between the two: a sturdy column in the BODY's skin (so chest and neck are one colour, and the join
    # with the head sits in the shadow under the chin). It rides the neck bone; the head turns on top of it.
    z0, z1 = cut - 0.022, float(zc - H.p.c_low * s + 0.05)
    # Its lower part IS the old neck's own shape (rays from the neck's axis onto the old skin), so it carries on from
    # the skin below the cut with no step, and every collar built round the old neck still fits. Higher up it keeps
    # the last true ring and leans to the middle of the head.
    from mathutils.bvhtree import BVHTree
    tree = BVHTree.FromPolygons([Vector(v) for v in V], [list(pl.vertices) for pl in h.body.data.polygons])
    nseg, nr = 40, 10
    z_true = float(nk[2]) + 0.036                                          # above this the old jaw begins
    r_cap = max(neck_rx * 1.08, 0.04)

    def ring_at(z):
        rr = []
        for j in range(nseg):
            a = 2 * math.pi * j / nseg
            d = Vector((math.cos(a), math.sin(a), 0.0))
            hit = tree.ray_cast(Vector((float(nk[0]), float(nk[1]) - 0.012, z)), d, 0.3)
            rr.append(min(hit[3], r_cap) if hit[0] is not None else r_cap)
        rr = np.array(rr)
        rr = np.convolve(np.r_[rr[-2:], rr, rr[:2]], np.array([1, 2, 3, 2, 1]) / 9.0, mode="valid")
        return rr + 0.0008
    top_ring = ring_at(z_true)
    vs, fs = [], []
    for k in range(nr + 1):
        z = z0 + (z1 - z0) * k / nr
        rr = ring_at(z) if z <= z_true else top_ring
        t = max(0.0, (z - z_true) / max(z1 - z_true, 1e-6))
        cy = (float(nk[1]) - 0.012) * (1 - t) + float(yc + 0.018) * t
        for j in range(nseg):
            a = 2 * math.pi * j / nseg
            vs.append((float(nk[0]) + rr[j] * math.cos(a), cy + rr[j] * math.sin(a), z))
    for k in range(nr):
        for j in range(nseg):
            fs.append((k * nseg + j, k * nseg + (j + 1) % nseg, (k + 1) * nseg + (j + 1) % nseg, (k + 1) * nseg + j))
    neck = _new_ob(f"{h.name}_h2_Neck", vs, fs, h.coll)
    _fix_normals(neck)
    neck.data.materials.append(H.skin)                                     # the head's own skin (the body's needs its UV map)
    ca = neck.data.color_attributes.new("tint", "FLOAT_COLOR", "POINT")
    for k in range(nr + 1):                                                # a touch of shade where the neck goes under the chin
        g = 1.0 - 0.10 * (k / nr) ** 2
        for j in range(nseg):
            ca.data[k * nseg + j].color = (g, g * 0.97, g * 0.96, 1.0)
    for pl in neck.data.polygons:
        pl.use_smooth = True
    _bone_parent(neck, h.arm, "neck_01")
    for ob in set(h.coll.objects) - before:
        ob["no_subdiv"] = True                                             # these carry their own smoothing
    _bone_parent(H.root, h.arm, "head")
    H.track(h.look_target)
    h.eye_center = Vector((float(nk[0]), float(yc + H.eye_mid.y * s), float(zc + H.eye_mid.z * s)))
    h.look_target.location = h.eye_center + Vector((0, -3.0, 0))
    return H
