"""Shared set for the igloo video (Hard to Fathom). ONE snow house, built once here, used by every shot.

Axes: the way in runs along -X, the raised shelf is at +X. The slice plane is y = 0: a CUT house keeps only y >= 0, so
the camera (which looks along +Y) sees straight in, like a doll's house. Floor z = 0, tunnel z = -0.85, shelf z = +0.5.
All geometry is our own. Sizes: inside 3.7 m wide and 1.95 m high, walls 0.28 m (a real family house of snow is 3 to 4 m)."""
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from blender_engine import core, studio_rig                       # noqa: E402
from blender_engine import materials as M                         # noqa: E402
from blender_engine.camera_and_motion import animate, ease        # noqa: E402
from blender_engine.human import Human, _bone_parent              # noqa: E402

R, H, T = 1.85, 1.95, 0.28                 # inner radius, inner height, wall thickness
FLOOR, SHELF, TUN = 0.0, 0.50, -0.85       # heights
X_SHELF = 0.15                             # the shelf's front edge
X_LIP, X_OUT = -0.95, -3.1                 # the tunnel opens in the floor at X_LIP and to the outside at X_OUT
TW = 0.42                                  # half the tunnel's width
LAMP = Vector((-0.50, 0.40, 0.30))
LAMP_NEAR = Vector((-0.22, 0.42, 0.30))           # for the two shots where somebody stands on the left
ORANGE, BLUE = "#FF5A00", "#0A7BFF"
WARM = "#FFB060"


def ss(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ------------------------------------------------------------------------------------------------------- materials
def _nodes(m):
    nt = m.node_tree
    return nt, next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")


def snow_mat(name="snow", color="#E6EEF8", glow=0.0, bump=0.35, scale=26.0, rough=0.82):
    m, b = M._new(name)
    if b is None:
        return m
    M._set(b, color=color, roughness=rough, spec=0.25, sheen=0.15)
    if glow:
        M._set(b, emit_color="#FF9A12", emit=glow)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 5.0
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    bp.inputs["Distance"].default_value = 0.012
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def cut_mat(name="snow_cut", color="#A9D8F6", pock="#74B4E0", scale=34.0):
    """The sliced face: pale ice blue with small darker pockets, so the slice always reads as a slice."""
    m, b = M._new(name)
    if b is None:
        return m
    M._set(b, roughness=0.7, spec=0.2)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vo = nt.nodes.new("ShaderNodeTexVoronoi")
    vo.inputs["Scale"].default_value = scale
    rp = nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.20, 0.34
    rp.color_ramp.elements[0].color = core.hex_lin(pock)
    rp.color_ramp.elements[1].color = core.hex_lin(color)
    nt.links.new(tc.outputs["Object"], vo.inputs["Vector"])
    nt.links.new(vo.outputs["Distance"], rp.inputs["Fac"])
    sx = nt.nodes.new("ShaderNodeSeparateXYZ")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = -2.6, -0.2
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 0.10, 1.0
    nt.links.new(tc.outputs["Object"], sx.inputs["Vector"])
    nt.links.new(sx.outputs["Z"], mr.inputs["Value"])
    _, fac, A, B, res = M.mix_rgb(nt)
    A.default_value = core.hex_lin("#123A66")
    nt.links.new(mr.outputs["Result"], fac)
    nt.links.new(rp.outputs["Color"], B)
    nt.links.new(res, b.inputs["Base Color"])
    nt.links.new(res, b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.10
    return m


def air_mat(name, color, alpha=0.35, strength=0.9):
    """See-through coloured air: emission mixed with transparent (cheap, no volume)."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    mix = nt.nodes.new("ShaderNodeMixShader")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = core.hex_lin(color)
    em.inputs["Strength"].default_value = strength
    mix.inputs[0].default_value = alpha
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    m["mix"] = mix.name
    return m


def key_alpha(m, keys):
    s = m.node_tree.nodes[m["mix"]].inputs[0]
    for f, v in keys:
        s.default_value = v
        s.keyframe_insert("default_value", frame=f)


def key_emit(m, keys):
    s = _nodes(m)[1].inputs["Emission Strength"]
    for f, v in keys:
        s.default_value = v
        s.keyframe_insert("default_value", frame=f)


# --------------------------------------------------------------------------------------------------------- the dome
def dome_pt(az, ph, off=0.0):
    c, s = math.cos(ph), math.sin(ph)
    n = Vector((c * math.cos(az) / R, c * math.sin(az) / R, s / H)).normalized()
    return Vector((R * c * math.cos(az), R * c * math.sin(az), H * s)) + n * off


def _slice(bm, cap_index, y=0.0):
    geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, y, 0), plane_no=(0, -1, 0), clear_outer=True, dist=1e-5)
    edges = [e for e in r["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
    f = bmesh.ops.holes_fill(bm, edges=edges, sides=0)["faces"]
    for x in f:
        x.material_index = cap_index
        x.smooth = False


def dome(cut=True, mat=None, cap=None, glow=0.0, gap=0.007, seed=4, door=False):
    """Rows of snow blocks leaning in to a closing block at the top. cut=True keeps the far half and fills the slice."""
    rnd = random.Random(seed)
    bm = bmesh.new()
    rows = 7
    phs = [0.0]
    for k in range(rows):
        phs.append(phs[-1] + (0.232 - 0.007 * k))
    kz = math.radians(82) / phs[-1]
    phs = [p * kz for p in phs]
    nu, nv = 5, 4
    for k in range(rows):
        p0, p1 = phs[k], phs[k + 1]
        n = max(6, round(2 * math.pi * R * math.cos((p0 + p1) / 2) / 0.60))
        for i in range(n):
            a0 = 2 * math.pi * (i + 0.5 * (k % 2) + 0.12 * k) / n
            a1 = a0 + 2 * math.pi / n
            rr = R * max(0.2, math.cos((p0 + p1) / 2))
            ga, gp = gap / rr, gap / R
            j_in, j_out = rnd.uniform(-0.008, 0.008), rnd.uniform(-0.014, 0.014)
            grid = {}
            for w, off in ((0, j_in), (1, T + j_out)):
                for u in range(nu):
                    for v in range(nv):
                        a = a0 + ga + (a1 - a0 - 2 * ga) * u / (nu - 1)
                        p = p0 + (gp if k else 0) + (p1 - p0 - 2 * gp) * v / (nv - 1)
                        grid[w, u, v] = bm.verts.new(dome_pt(a, p, off))
            q = lambda *k_: bm.faces.new([grid[x] for x in k_])
            for u in range(nu - 1):
                for v in range(nv - 1):
                    q((1, u, v), (1, u + 1, v), (1, u + 1, v + 1), (1, u, v + 1))
                    q((0, u, v), (0, u, v + 1), (0, u + 1, v + 1), (0, u + 1, v))
            for u in range(nu - 1):
                q((0, u, 0), (0, u + 1, 0), (1, u + 1, 0), (1, u, 0))
                q((0, u, nv - 1), (1, u, nv - 1), (1, u + 1, nv - 1), (0, u + 1, nv - 1))
            for v in range(nv - 1):
                q((0, 0, v), (1, 0, v), (1, 0, v + 1), (0, 0, v + 1))
                q((0, nu - 1, v), (0, nu - 1, v + 1), (1, nu - 1, v + 1), (1, nu - 1, v))
    # the closing block
    p0, seg = phs[-1] + 0.004, 28
    ring = lambda p, off: [bm.verts.new(dome_pt(2 * math.pi * i / seg, p, off)) for i in range(seg)]
    ph_in, ph_out = [ring(p, 0) for p in (p0, 1.51)], [ring(p, T) for p in (p0, 1.51)]
    ci, co = bm.verts.new((0, 0, H)), bm.verts.new((0, 0, H + T))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new((ph_out[0][i], ph_out[0][j], ph_out[1][j], ph_out[1][i]))
        bm.faces.new((ph_in[0][j], ph_in[0][i], ph_in[1][i], ph_in[1][j]))
        bm.faces.new((ph_out[1][i], ph_out[1][j], co))
        bm.faces.new((ph_in[1][j], ph_in[1][i], ci))
        bm.faces.new((ph_in[0][i], ph_in[0][j], ph_out[0][j], ph_out[0][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("Dome")
    bm.to_mesh(me)
    bm.free()
    ob = core.link(bpy.data.objects.new("Dome", me))
    me.materials.append(mat or snow_mat("snow_block", glow=glow))
    me.materials.append(cap or cut_mat())
    core.bevel(ob, 0.022, 3, angle_deg=50, harden=False)
    core.apply_modifiers(ob)
    if cut:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        _slice(bm, 1)
        bm.to_mesh(ob.data)
        bm.free()
    if door:                                             # a plain doorway at floor level (the wrong way in)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-R - 0.1, 0.0, 0.40))
        box = bpy.context.object
        box.scale = (1.3, 0.92, 1.02)
        bpy.ops.object.transform_apply(location=True, scale=True)
        box.data.materials.append(mat or snow_mat("snow_block"))
        box.data.materials.append(ob.data.materials[1])
        md = ob.modifiers.new("Door", "BOOLEAN")
        md.operation, md.solver, md.object = "DIFFERENCE", "EXACT", box
        core.apply_modifiers(ob)
        bpy.data.objects.remove(box)
    core.smooth(ob, 45)
    for p in ob.data.polygons:
        if p.material_index == 1:
            p.use_smooth = False
    if cut:                                              # packed snow in the joints: no sky shows between the blocks
        V, F, na, nb = [], [], 40, 16
        for j in range(nb + 1):
            for i in range(na + 1):
                V.append(dome_pt(0.012 + (math.pi - 0.024) * i / na, math.radians(89.5) * j / nb, T * 0.45))
        for j in range(nb):
            for i in range(na):
                if door and i >= na - 6 and j < 5:
                    continue
                F.append((j * (na + 1) + i, j * (na + 1) + i + 1, (j + 1) * (na + 1) + i + 1, (j + 1) * (na + 1) + i))
        bk = core.mesh_object("DomeJoints", V, F)
        M.assign(bk, ob.data.materials[0])
    return ob


def wall_x(y, z):
    """Where the inside of the wall is, on the way-in side (x < 0), at depth y and height z."""
    return -R * math.sqrt(max(0.0, 1 - (y / R) ** 2 - (z / H) ** 2))


def joint_glow(strength=5.0, cut=False):
    """A warm shell inside the walls: from outside at night the joints between the blocks shine."""
    prof = [((R + 0.12) * math.cos(a), (H + 0.12) * math.sin(a)) for a in np.linspace(0, math.pi / 2, 24)]
    prof[-1] = (0.0, prof[-1][1])
    ob = core.lathe("JointGlow", prof, 64, cap_ends=False)
    M.assign(ob, M.emissive("joint_glow", "#FFAE2E", strength))
    ob.visible_shadow = False
    return ob


# ------------------------------------------------------------------------------------------------- ground and tunnel
def ground_z(x, y, tunnel=True, shelf=True, bed=True):
    x, y = np.asarray(x, float), np.asarray(y, float)
    rho = np.hypot(x, y)
    drift = 0.05 * np.sin(1.7 * x + 0.6 * y) + 0.04 * np.sin(2.3 * y - 0.9 * x + 1.0) + 0.02 * np.sin(5.1 * x + 3.7 * y)
    z = drift * ss(R + 0.1, R + 1.2, rho)
    # banked snow against the foot of the wall
    z = z + 0.16 * np.exp(-((rho - (R + T + 0.02)) / 0.17) ** 2) * (rho > R + 0.05)
    if shelf:
        inside = rho < R + 0.12
        z = np.where(inside & (x > X_SHELF - 0.05), SHELF * ss(X_SHELF - 0.05, X_SHELF + 0.04, x), z)
    if tunnel:
        prof = TUN * (1 - ss(X_LIP - 0.07, X_LIP + 0.02, x)) * ss(X_OUT - 0.95, X_OUT + 0.05, x)
        w = 1 - ss(TW - 0.03, TW + 0.05, np.abs(y))
        z = z * (1 - w * (x < X_LIP + 0.02)) + prof * w
    return z


def ground(cut=True, tunnel=True, shelf=True, mat=None, cap=None, ext=9.0):
    xs = sorted(set(np.round(np.r_[np.arange(-ext, -4.6, 0.25), np.arange(-4.6, 3.0, 0.045), np.arange(3.0, ext, 0.25),
                                   np.linspace(X_SHELF - 0.06, X_SHELF + 0.05, 9),
                                   np.linspace(X_LIP - 0.08, X_LIP + 0.03, 9)], 4)))
    y0 = 0.0 if cut else -ext
    ys = sorted(set(np.round(np.r_[np.arange(y0, -2.6, 0.25) if not cut else [], np.arange(max(y0, -2.6), 2.6, 0.045), np.arange(2.6, ext, 0.25),
                                   np.linspace(TW - 0.04, TW + 0.06, 8), [] if cut else -np.linspace(TW - 0.04, TW + 0.06, 8), [y0]], 4)))
    X, Y = np.meshgrid(xs, ys)
    Z = ground_z(X, Y, tunnel, shelf)
    nx, ny = len(xs), len(ys)
    V = np.stack([X.ravel(), Y.ravel(), Z.ravel()], 1)
    F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    ob = core.mesh_object("Ground", V, F)
    M.assign(ob, mat or snow_mat("snow_ground", "#E2EBF6", scale=9.0, bump=0.5))
    if cut:
        z0 = Z[0]
        v, f = [], []
        for i, x in enumerate(xs):
            v += [(x, 0.0, z0[i]), (x, 0.0, -5.0)]
        for i in range(nx - 1):
            f.append((2 * i + 1, 2 * i + 3, 2 * i + 2, 2 * i))
        c = core.mesh_object("GroundCut", v, f, smooth_shade=False)
        M.assign(c, cap or cut_mat())
    return ob


def tunnel_roof(cut=True, mat=None, cap=None, blocks=4):
    """The covered way in: a low arch of snow blocks from the outside mouth to the foot of the wall."""
    bm = bmesh.new()
    x0, x1 = X_OUT - 0.02, -(R + T - 0.035)
    ri, th, zc, seg = TW + 0.05, 0.17, -0.20, 18
    for b in range(blocks):
        a = x0 + (x1 - x0) * b / blocks + 0.006
        c = x0 + (x1 - x0) * (b + 1) / blocks - 0.006
        rg = []
        for x in (a, c):
            for r_ in (ri, ri + th):
                rg.append([bm.verts.new((x, r_ * math.cos(math.pi * i / seg), zc + r_ * 1.12 * math.sin(math.pi * i / seg)))
                           for i in range(seg + 1)])
        for i in range(seg):
            bm.faces.new((rg[1][i], rg[1][i + 1], rg[3][i + 1], rg[3][i]))
            bm.faces.new((rg[0][i + 1], rg[0][i], rg[2][i], rg[2][i + 1]))
            bm.faces.new((rg[0][i], rg[0][i + 1], rg[1][i + 1], rg[1][i]))
            bm.faces.new((rg[2][i + 1], rg[2][i], rg[3][i], rg[3][i + 1]))
        for i in (0, seg):
            bm.faces.new((rg[0][i], rg[1][i], rg[3][i], rg[2][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("TunnelRoof")
    bm.to_mesh(me)
    bm.free()
    ob = core.link(bpy.data.objects.new("TunnelRoof", me))
    me.materials.append(mat or snow_mat("snow_block"))
    me.materials.append(cap or cut_mat())
    core.bevel(ob, 0.02, 3, angle_deg=50, harden=False)
    core.apply_modifiers(ob)
    if cut:
        bm = bmesh.new()
        bm.from_mesh(ob.data)
        _slice(bm, 1)
        bm.to_mesh(ob.data)
        bm.free()
    core.smooth(ob, 45)
    for p in ob.data.polygons:
        if p.material_index == 1:
            p.use_smooth = False
    return ob


# --------------------------------------------------------------------------------------------------------------- fur
def tufts(name, P, N, length=0.05, width=0.012, comb=(0, 0, -1), lay=0.75, mat=None, seed=1, jitter=0.35):
    """Fur as thousands of small bent spikes in ONE mesh: at P, growing along N and combed over toward `comb`."""
    rng = np.random.default_rng(seed)
    P, N = np.asarray(P, float), np.asarray(N, float)
    n = len(P)
    N = N / (np.linalg.norm(N, axis=1)[:, None] + 1e-9)
    C = np.broadcast_to(np.asarray(comb, float), (n, 3)) + rng.normal(0, jitter, (n, 3))
    C = C - (C * N).sum(1)[:, None] * N
    C /= np.linalg.norm(C, axis=1)[:, None] + 1e-9
    S = np.cross(N, C)
    L = length * rng.uniform(0.65, 1.25, n)[:, None]
    Wd = width * rng.uniform(0.7, 1.2, n)[:, None]
    mid = P + (N * (1 - lay * 0.6) + C * lay * 0.6) * L * 0.55
    tip = P + (N * (1 - lay) + C * lay) * L
    base = P - N * 0.004
    V = np.stack([base - S * Wd, base + S * Wd, base + N * Wd * 0.9, mid - S * Wd * 0.7, mid + S * Wd * 0.7,
                  mid + N * Wd * 0.6, tip], 1).reshape(-1, 3)
    f = [(0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5), (3, 4, 6), (4, 5, 6), (5, 3, 6)]
    F = [tuple(7 * i + k for k in q) for i in range(n) for q in f]
    ob = core.mesh_object(name, V, F)
    if mat:
        M.assign(ob, mat)
    return ob


def fur_mat(name, color, var=0.18):
    m, b = M._new(name)
    if b is None:
        return m
    M._set(b, roughness=0.75, spec=0.2, sheen=0.5, sheen_rough=0.4)
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 18.0
    hs = nt.nodes.new("ShaderNodeHueSaturation")
    hs.inputs["Color"].default_value = core.hex_lin(color)
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value, mr.inputs["From Max"].default_value = 0.3, 0.7
    mr.inputs["To Min"].default_value, mr.inputs["To Max"].default_value = 1 - var, 1 + var
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], hs.inputs["Value"])
    nt.links.new(hs.outputs["Color"], b.inputs["Base Color"])
    return m


def pelt(name, cx, cy, rx, ry, z=SHELF, color="#8A5A34", hang=True, seed=2, n=5200, lift=0.03, humps=()):
    """A thick fur laid on the shelf; its front edge hangs over the lip. humps = [(x, y, r, h)] legs under it."""
    rng = np.random.default_rng(seed)
    a = rng.uniform(0, 2 * np.pi, n)
    r = np.sqrt(rng.uniform(0, 1, n))
    wob = lambda a_: 1 + 0.09 * np.sin(3 * a_ + seed) + 0.06 * np.sin(7 * a_ + 2 * seed)

    def surf(x, y):
        h = np.full_like(x, z + lift)
        for hx, hy, hr, hh in humps:
            h = np.maximum(h, z + lift + hh * np.exp(-(((x - hx) ** 2 + (y - hy) ** 2) / hr ** 2)))
        if hang:
            over = np.clip(X_SHELF - 0.02 - x, 0, None)
            x = np.where(over > 0, X_SHELF - 0.02 - lift - 0.02 * np.sin(over * 9), x)
            h = h - over
        return x, y, h
    # the skin
    na, nr = 64, 22
    V, F = [], []
    for j in range(nr + 1):
        for i in range(na):
            t = 2 * math.pi * i / na
            rr = (j / nr) * wob(t)
            x, y, h = surf(np.array([cx + rx * rr * math.cos(t)]), np.array([cy + ry * rr * math.sin(t)]))
            V.append((x[0], y[0], h[0]))
    for j in range(nr):
        for i in range(na):
            F.append((j * na + i, (j + 1) * na + i, (j + 1) * na + (i + 1) % na, j * na + (i + 1) % na))
    ob = core.mesh_object(name, V, F)
    mt = fur_mat("fur_" + color.strip("#"), color)
    M.assign(ob, mt)
    x, y = cx + rx * r * wob(a) * np.cos(a), cy + ry * r * wob(a) * np.sin(a)
    e = 0.01
    P = np.stack(surf(x, y), 1)
    Px, Py = np.stack(surf(x + e, y), 1), np.stack(surf(x, y + e), 1)
    N = np.cross(Px - P, Py - P)
    t = tufts(name + "_hair", P, N, 0.075, 0.009, comb=(-0.6, -0.5, -0.3), lay=0.7, mat=mt, seed=seed)
    return [ob, t]


# ---------------------------------------------------------------------------------------------------------- the lamp
def flame_mat():
    """A soft flame: deep orange at the wick, gold in the body, thinning out at the tip."""
    m = air_mat("flame", "#FFB21E", 0.92, 1.35)
    nt = m.node_tree
    tc, sx, rp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
    e = rp.color_ramp.elements
    e[0].position, e[1].position = 0.05, 0.9
    e[0].color, e[1].color = core.hex_lin("#FF7A08"), core.hex_lin("#FFCB3A")
    nt.links.new(tc.outputs["Generated"], sx.inputs[0])
    nt.links.new(sx.outputs["Z"], rp.inputs[0])
    em = next(n for n in nt.nodes if n.type == "EMISSION")
    nt.links.new(rp.outputs[0], em.inputs[0])
    return m


def lamp(loc=LAMP, power=26.0, size=1.0, lit=True, stand=True):
    """A qulliq: a shallow half-moon dish of dark stone with a low line of flame along its straight edge."""
    root = core.empty("Lamp", loc)
    seg = 28
    out = [(0.17 * math.cos(math.pi * i / seg), 0.125 * math.sin(math.pi * i / seg) ** 0.8) for i in range(seg + 1)]
    out += [(0.17 - 0.34 * i / 10, -0.012 * math.sin(math.pi * i / 10)) for i in range(1, 10)]
    n = len(out)
    c = (0.0, 0.05)
    rings = [(0.70, 0.0), (0.98, 0.030), (1.0, 0.045), (0.90, 0.046), (0.78, 0.026), (0.3, 0.018)]
    V, F = [], []
    for k, z in rings:
        V += [(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, z) for x, y in out]
    for r_ in range(len(rings) - 1):
        for i in range(n):
            F.append((r_ * n + i, r_ * n + (i + 1) % n, (r_ + 1) * n + (i + 1) % n, (r_ + 1) * n + i))
    F += [tuple(reversed(range(n))), tuple((len(rings) - 1) * n + i for i in range(n))]
    dish = core.mesh_object("LampDish", V, F)
    M.assign(dish, M.plastic("soapstone", "#3E4440", roughness=0.55, coat=0.1))
    core.smooth(dish, 40)
    oil = core.mesh_object("LampOil", [(c[0] + (x - c[0]) * 0.85, c[1] + (y - c[1]) * 0.85, 0.034) for x, y in out],
                           [tuple(range(n))])
    M.assign(oil, M.plastic("seal_oil", "#8A5A18", roughness=0.08, coat=0.6))
    parts = [dish, oil]
    flames = []
    if lit:
        core_m = flame_mat()
        for i in range(17):
            x = -0.128 + 0.256 * i / 16
            h = 0.052 * (0.62 + 0.50 * math.sin(i * 2.4) ** 2)
            fl = core.lathe(f"Flame{i}", [(0.0, 0.0), (0.0095, 0.006), (0.0115, 0.013), (0.008, h * 0.45), (0.0035, h * 0.78), (0.0, h)], 12)
            fl.location = (x, 0.012, 0.040)
            M.assign(fl, core_m)
            fl.visible_shadow = False
            flames.append(fl)
        parts += flames
        li = bpy.data.lights.new("LampLight", "POINT")
        li.energy, li.color, li.shadow_soft_size = power, core.hex_rgb(WARM), 0.09
        lo = core.link(bpy.data.objects.new("LampLight", li))
        lo.location = (0, -0.03, 0.12)
        lo.parent = root
        root["light"] = lo.name
    if stand:
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.05, -loc[2] / 2 / size if size else 0))
        st = bpy.context.object
        st.scale = (0.42, 0.26, loc[2] / size)
        bpy.ops.object.transform_apply(location=False, scale=True)
        core.bevel(st, 0.03, 3)
        M.assign(st, snow_mat("snow_block"))
        parts.append(st)
    for p in parts:
        p.parent = root
    root.scale = (size,) * 3
    return root, flames


def flicker(root, flames, frames, seed=3, base=None):
    rnd = random.Random(seed)
    ph = [rnd.uniform(0, 6.28) for _ in flames]
    for f in range(1, frames + 1, 2):
        for i, fl in enumerate(flames):
            k = 1 + 0.16 * math.sin(f * 0.55 + ph[i]) + 0.10 * math.sin(f * 0.23 + 2 * ph[i])
            fl.scale = (1, 1, k)
            fl.keyframe_insert("scale", frame=f)
        lo = bpy.data.objects[root["light"]].data
        b = base or lo.get("b0") or lo.energy
        lo["b0"] = b
        lo.energy = b * (1 + 0.05 * math.sin(f * 0.41) + 0.03 * math.sin(f * 0.93))
        lo.keyframe_insert("energy", frame=f)


# --------------------------------------------------------------------------------------------------------- the people
# Our own four heads (never copied from the six on the sheet): the middle direction, "studio_b", for THIS video only.
FAMILY = {
    "father": dict(gender=1.0, age=0.6, height=0.5, weight=0.6, muscle=0.6, parka="#A9743F", trim="#F0E2C8",
                   head=dict(skin="#C98E66", iris="#3A2415", brow="#17120F", hair=("side_part", "#191412"),
                             shape=dict(a=0.103, face_n=2.65, jaw_n=2.65, c_low=0.116, nose_h=0.026, nose_sx=0.0150,
                                        brow_h=0.012, brow_arch=0.7, Re=0.0305, ex=0.0378, mw=0.030, eye_tilt=2.5,
                                        iris_deg=23.0, lid_arch=34.0, rest_smile=1.0, nose_wing=0.6))),
    "mother": dict(gender=0.0, age=0.58, height=0.45, weight=0.55, muscle=0.5, parka="#E9DCC2", trim="#F0E2C8",
                   head=dict(skin="#D09A74", iris="#3A2415", brow="#1A1411", hair=("long", "#181311"), female=True,
                             shape=dict(a=0.101, face_n=2.6, jaw_n=2.45, c_low=0.113, nose_h=0.020, nose_sx=0.012,
                                        brow_h=0.0082, brow_arch=1.2, Re=0.0320, ex=0.0368, mw=0.026, lip_tint=0.6,
                                        eye_tilt=3.0, iris_deg=25.0, lid_arch=40.0, rest_smile=0.8))),
    "girl": dict(gender=0.0, age=0.17, height=0.5, weight=0.55, muscle=0.5, parka="#B5512F", trim="#F0E2C8",
                 head=dict(skin="#D7A17B", iris="#40281A", brow="#1C1512", hair=("bob", "#1A1412"), female=True,
                           scale_k=0.93,
                           shape=dict(a=0.102, face_n=2.5, jaw_n=2.4, c_low=0.105, nose_h=0.016, nose_sx=0.010,
                                      brow_h=0.0075, brow_arch=1.2, Re=0.0338, ex=0.0375, mw=0.022, lip_tint=0.5,
                                      eye_tilt=2.0, iris_deg=26.5, lid_arch=40.0, rest_smile=0.85))),
    "boy": dict(gender=1.0, age=0.12, height=0.5, weight=0.6, muscle=0.5, parka="#5E7F8C", trim="#F0E2C8",
                head=dict(skin="#D29B74", iris="#3A2415", brow="#1A1411", hair=("crop", "#1B1512"),
                          scale_k=0.90,
                          shape=dict(a=0.105, face_n=2.45, jaw_n=2.35, c_low=0.103, nose_h=0.016, nose_sx=0.0105,
                                     brow_h=0.009, brow_arch=0.8, Re=0.0335, ex=0.0385, mw=0.023, eye_tilt=2.0,
                                     iris_deg=26.5, rest_smile=0.8))),
}


def person(who, name=None, hood=True, bare=False):
    c = FAMILY[who]
    h = Human(name or who.title(), gender=c["gender"], age=c["age"], height=c["height"], weight=c["weight"],
              muscle=c["muscle"], ancestry=(0.0, 1.0, 0.0), look="studio_b", head2=c["head"], skin=c["head"]["skin"],
              seed=11, outfit=dict(shirt=c["parka"], top="longsleeve", neck="crew", hem=0.20, pants="#5B4028",
                                   **({} if bare else dict(shoes="#7A5230", sole="#4A301C"))))
    mt = fur_mat(f"trim_{who}", c["trim"], var=0.10)
    from mathutils.bvhtree import BVHTree
    sh = h.clothes["shirt"]
    # hood pushed back: a thick fur ring round the neck, high behind the head, low at the front
    if hood:
        nk = Vector(h.joints["joint-neck"])
        k = (Vector(h.joints["joint-l-shoulder"]) - Vector(h.joints["joint-r-shoulder"])).length / 0.36
        rng = np.random.default_rng(5)
        n = 2600
        a, b = rng.uniform(0, 2 * np.pi, n), rng.uniform(0, 2 * np.pi, n)
        front = (1 + np.cos(a)) / 2                                         # a = 0 is the front (-Y)
        rx, ry = 0.118 * k, 0.108 * k
        zc = nk.z + 0.000 * k + 0.055 * k * (1 - front) - 0.030 * k * front
        yc = nk.y + 0.012 * k
        rr = (0.034 + 0.020 * (1 - front)) * k
        cx, cy = nk.x + rx * np.sin(a), yc - ry * np.cos(a)
        rad = np.stack([np.sin(a), -np.cos(a), np.zeros(n)], 1)
        N = rad * np.cos(b)[:, None] + np.array([0, 0, 1.0]) * np.sin(b)[:, None]
        C = np.stack([cx, cy, zc], 1)
        ring = tufts(f"{h.name}_Ruff", C + N * (rr * 0.8)[:, None], N, 0.036 * k, 0.0075 * k, comb=(0, 0, -0.4), lay=0.35,
                     mat=mt, seed=7)
        na, nb = 48, 14
        V, F = [], []
        for i in range(na):
            t = 2 * math.pi * i / na
            fr = (1 + math.cos(t)) / 2
            r0 = (0.034 + 0.020 * (1 - fr)) * k * 0.92
            z0 = nk.z + 0.055 * k * (1 - fr) - 0.030 * k * fr
            for j in range(nb):
                u = 2 * math.pi * j / nb
                V.append((nk.x + (rx + r0 * math.cos(u)) * math.sin(t), yc - (ry + r0 * math.cos(u)) * math.cos(t),
                          z0 + r0 * math.sin(u)))
        for i in range(na):
            for j in range(nb):
                F.append((i * nb + j, ((i + 1) % na) * nb + j, ((i + 1) % na) * nb + (j + 1) % nb, i * nb + (j + 1) % nb))
        tube = core.mesh_object(f"{h.name}_RuffCore", V, F)
        M.assign(tube, mt)
        for ob in (ring, tube):
            _bone_parent(ob, h.arm, "spine_03")
    # fur at the wrists
    for s in ("l", "r"):
        w, e = Vector(h.joints[f"joint-{s}-hand"]), Vector(h.joints[f"joint-{s}-elbow"])
        d = (w - e).normalized()
        c0 = w - d * 0.028
        u = d.orthogonal().normalized()
        v = d.cross(u)
        rng = np.random.default_rng(9)
        n = 520
        a, t = rng.uniform(0, 2 * np.pi, n), rng.uniform(-0.016, 0.016, n)
        rr = 0.036 * (h.joints["joint-l-shoulder"][0] / 0.165) ** 0.7
        N = np.outer(np.cos(a), u) + np.outer(np.sin(a), v)
        P = np.array(c0) + N * rr + np.outer(t, d)
        cf = tufts(f"{h.name}_Cuff_{s}", P, N, 0.024, 0.007, comb=tuple(d), lay=0.4, mat=mt, seed=4)
        _bone_parent(cf, h.arm, f"lowerarm_{s}")
    # tall skin boots: a soft shaft from the ankle to half way up the shin, with a fur band at the top
    if not bare:
        for s in ("l", "r"):
            an, kn = Vector(h.joints[f"joint-{s}-ankle"]), Vector(h.joints[f"joint-{s}-knee"])
            L = (kn - an).length
            q = (kn - an).to_track_quat("Z", "Y").to_matrix().to_4x4()
            kb = L / 0.36
            prof = [(0.0, -0.050 * kb), (0.050 * kb, -0.042 * kb), (0.060 * kb, -0.02 * kb), (0.064 * kb, 0.0), (0.078 * kb, L * 0.25), (0.088 * kb, L * 0.52),
                    (0.082 * kb, L * 0.54), (0.0, L * 0.53)]
            sh_ = core.lathe(f"{h.name}_Boot_{s}", prof, 32)
            sh_.data.transform(Matrix.Translation(an) @ q)
            M.assign(sh_, M.plastic("boot_hide", "#8A5C36", roughness=0.75, coat=0.0))
            rng = np.random.default_rng(12)
            n = 620
            a, t = rng.uniform(0, 2 * np.pi, n), rng.uniform(-0.02, 0.02, n) * kb
            R3 = np.array(q.to_3x3())
            N = np.stack([np.cos(a), np.sin(a), np.zeros(n)], 1) @ R3.T
            ax = R3 @ np.array([0, 0, 1.0])
            P = np.array(an) + N * 0.084 * kb + np.outer(L * 0.52 + t, ax)
            bd = tufts(f"{h.name}_BootFur_{s}", P, N, 0.026 * kb, 0.0065 * kb, comb=tuple(-ax), lay=0.5, mat=mt, seed=6)
            for ob in (sh_, bd):
                _bone_parent(ob, h.arm, f"calf_{s}")
    return h


REST = {"upperarm": (0.16, 0.10, -1), "lowerarm": (-0.10, 0.75, -0.55), "hand": (-0.25, 0.85, -0.35), "curl": 0.45}


def seated(**kw):
    """Sitting on an edge: one boot down, the other leg folded on the furs (two boots down would go through the shelf)."""
    p = dict(REST, thigh=(0.16, 1.0, -0.06), calf=(0.02, 0.10, -1.0), foot=(0.10, 1.0, -0.52))
    if "thigh" not in kw:
        p.update(thigh_l=(0.62, 0.85, 0.05), calf_l=(-0.85, -0.20, -0.10), foot_l=(-0.6, 0.6, -0.3))
    p.update(kw)
    return p


def lap(who, **kw):
    """How this person sits: the father on the edge with his boots down, the others with their legs folded on the furs."""
    if who != "father":
        kw = dict(dict(thigh=(0.55, 0.9, 0.05), calf=(-0.85, -0.15, -0.12), foot=(-0.6, 0.6, -0.3)), **kw)
    return seated(**kw)


def put(h, x, y, z, turn=0.0, seat=False):
    """Stand (feet) or seat (bottom) a person at a point. turn = degrees; 0 faces the camera, 90 faces +X, -90 faces -X.
    Call AFTER pose(): for seat=True the lowest point of the hips goes on z."""
    a = math.radians(turn)
    h.arm.rotation_mode = "XYZ"
    h.arm.rotation_euler = (0, 0, a)
    if seat:
        hip = (Vector(h.joints["joint-l-upper-leg"]) + Vector(h.joints["joint-r-upper-leg"])) / 2
        k = (Vector(h.joints["joint-l-shoulder"]) - Vector(h.joints["joint-r-shoulder"])).length / 0.36
        off = Matrix.Rotation(a, 3, "Z") @ Vector((hip.x, hip.y, 0))
        h.arm.location = (x - off.x, y - off.y, z - hip.z + 0.088 * k)
    else:
        h.arm.location = (x, y, z)
    bpy.context.view_layer.update()
    return h


def head_at(h, frame=1):
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    pb = h.arm.pose.bones["head"]
    return h.arm.matrix_world @ pb.tail


def parka_skirt(h, who, front=0.055, fit=False):
    """The long hem of a parka for somebody who stands or hops: without it the cloth follows the legs like a leotard.
    fit=True: the top of the skirt is measured at its own height and tucked inside the coat (no gap at a narrow waist)."""
    c = FAMILY[who]
    pv = Vector(h.joints["joint-pelvis"]) if "joint-pelvis" in h.joints else (Vector(h.joints["joint-l-upper-leg"]) + Vector(h.joints["joint-r-upper-leg"])) / 2
    hw = abs(Vector(h.joints["joint-l-upper-leg"]).x - pv.x)
    k = hw / 0.095
    co = np.array([h.clothes["shirt"].matrix_world @ v.co for v in h.clothes["shirt"].data.vertices])
    band = co[(np.abs(co[:, 2] - (pv.z + 0.06 * k)) < 0.02 * k) & (np.abs(co[:, 0] - pv.x) < 0.24 * k)]
    cx, cy = (band[:, 0].max() + band[:, 0].min()) / 2, (band[:, 1].max() + band[:, 1].min()) / 2
    rx, ry = (band[:, 0].max() - band[:, 0].min()) / 2, (band[:, 1].max() - band[:, 1].min()) / 2
    rx0, rx = rx, max(rx, hw + 0.105 * k)                                     # wider than the thighs, so no trousers show through
    def waist(dz):
        b = co[(np.abs(co[:, 2] - (pv.z + dz * k)) < 0.015 * k) & (np.abs(co[:, 0] - pv.x) < 0.24 * k)]
        return (b[:, 0].max() - b[:, 0].min()) / 2, (b[:, 1].max() - b[:, 1].min()) / 2
    V, F, na, rows = [], [], 48, [(0.145, 0.985), (0.10, 1.03), (0.03, 1.09), (-0.04, 1.16), (-0.11, 1.20), (-0.18, 1.25), (-0.18, 1.20), (-0.10, 1.14)]
    for dz, s in rows:
        if fit and dz >= 0.10:
            wx, wy = waist(dz)
            s_ = 0.93 if dz > 0.12 else 1.02
            V += [(cx + wx * s_ * math.cos(2 * math.pi * i / na), cy + wy * s_ * math.sin(2 * math.pi * i / na), pv.z + dz * k) for i in range(na)]
            continue
        for i in range(na):
            a = 2 * math.pi * i / na
            V.append((cx + (rx0 + (rx - rx0) * min(1, max(0, (0.135 - dz) / 0.20))) * s * math.cos(a), cy + (ry * s + (front if math.sin(a) < 0 else 0.02) * k * max(0, 0.07 - dz) / 0.25) * math.sin(a), pv.z + dz * k))
    for j in range(len(rows) - 1):
        for i in range(na):
            F.append((j * na + i, j * na + (i + 1) % na, (j + 1) * na + (i + 1) % na, (j + 1) * na + i))
    sk = core.mesh_object(f"{h.name}_Skirt", V, F)
    M.assign(sk, h.clothes["shirt"].data.materials[0])
    core.smooth(sk, 60)
    rng, n = np.random.default_rng(31), 1500
    a, t = rng.uniform(0, 2 * np.pi, n), rng.uniform(-0.012, 0.012, n) * k
    N = np.stack([np.cos(a), np.sin(a), np.zeros(n)], 1)
    P = np.stack([cx + rx * 1.22 * np.cos(a), cy + (ry * 1.22 + np.where(np.sin(a) < 0, front, 0.02) * k) * np.sin(a), pv.z - 0.175 * k + t], 1)
    fr = tufts(f"{h.name}_SkirtFur", P, N, 0.030 * k, 0.0065 * k, comb=(0, 0, -1), lay=0.45, mat=fur_mat(f"skirt_{who}", c["trim"], var=0.10), seed=5)
    for ob in (sk, fr):
        _bone_parent(ob, h.arm, "pelvis")
    return sk, fr


def hood_up(h, who):
    """The hood pulled up: a shell of parka behind the head and a deep fur ring round the face. Call BEFORE pose()."""
    c = FAMILY[who]
    bpy.context.view_layer.update()
    e = sum((b.matrix_world.translation for b in h.h2.eyes), Vector()) / len(h.h2.eyes)
    k = c["head"].get("scale_k", 1.0)
    V, F, na, nb = [], [], 40, 16
    o = e + Vector((0, 0.075 * k, -0.006 * k))
    for j in range(nb + 1):                                                 # from the rim at the face to the back of the head
        t = math.radians(-22 + 112 * j / nb)
        for i in range(na):
            a = 2 * math.pi * i / na
            V.append(o + Vector((0.140 * k * math.cos(t) * math.cos(a), 0.150 * k * math.sin(t), 0.148 * k * math.cos(t) * math.sin(a))))
    for j in range(nb):
        for i in range(na):
            F.append((j * na + i, j * na + (i + 1) % na, (j + 1) * na + (i + 1) % na, (j + 1) * na + i))
    shell = core.mesh_object(f"{h.name}_HoodShell", V, F)
    M.assign(shell, M.plastic(f"hood_{who}", c["parka"], roughness=0.75, coat=0.0))
    core.smooth(shell, 60)
    rng, n = np.random.default_rng(21), 5200
    a, b = rng.uniform(0, 2 * np.pi, n), rng.uniform(0, 2 * np.pi, n)
    rad = np.stack([np.cos(a), np.zeros(n), np.sin(a)], 1)
    N = rad * np.cos(b)[:, None] - np.array([0, 1.0, 0]) * np.sin(b)[:, None]
    C = np.array(o) + rad * np.array([0.137, 0, 0.153]) * k + np.array([0, -0.050 * k, 0])
    fur = tufts(f"{h.name}_HoodFur", C + N * 0.024 * k, N, 0.052 * k, 0.0062 * k, comb=(0, -0.5, 0), lay=0.25, mat=fur_mat(f"hoodfur_{who}", c["trim"], var=0.10), seed=8)
    for ob in (shell, fur):
        _bone_parent(ob, h.arm, "head")
    return shell, fur


def family(who=("father", "mother", "girl", "boy"), frames=60, face="neutral", asleep=False, still=True):
    """The usual places: father on the shelf's edge by the lamp, mother beside him, the children between and behind."""
    spots = {"father": (X_SHELF + 0.15, 0.60, SHELF, -34), "mother": (X_SHELF + 0.80, 0.86, SHELF, -20),
             "girl": (X_SHELF + 1.10, 0.42, SHELF, -20), "boy": (X_SHELF + 0.54, 0.36, SHELF, -22)}
    out = {}
    for i, w in enumerate(who):
        h = person(w)
        x, y, z, a = spots[w]
        lap = seated()
        if w != "father":                      # legs folded on the furs, under a fur
            lap = seated(thigh=(0.55, 0.9, 0.05), calf=(-0.85, -0.15, -0.12), foot=(-0.6, 0.6, -0.3))
        h.pose(1, lap, frames=1, stagger=False).face(1, face, frames=1)
        put(h, x, y, z, a, seat=True)
        if not still:
            h.breathe(1, frames)
        if asleep:
            for lids, shut in ((h.h2.lids_up, 8.0), (h.h2.lids_low, 12.0)):
                for lid in lids:
                    lid.animation_data_clear()
                    lid.rotation_euler.x = math.radians(shut)
        else:
            h.blink(14 + 17 * i)
        if still:
            freeze(h, frames, i)
        out[w] = h
    return out


def freeze(h, frames, i=0):
    """A person who only sits still becomes plain meshes in that pose, so nothing is rebuilt on every frame. The eyelids
    still blink, and the whole body rocks a hair's breadth as it breathes."""
    bpy.context.scene.frame_set(1)
    for ob in list(bpy.data.objects):
        if ob.type != "MESH" or ob.hide_render or not (ob in set(h.coll.objects)):
            continue
        for md in ob.modifiers:
            if md.type == "SUBSURF":
                md.levels = md.render_levels
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    done = []
    for ob in h.coll.objects:
        if ob.type == "MESH" and not ob.hide_render and (len(ob.modifiers) or ob.data.shape_keys):
            done.append((ob, bpy.data.meshes.new_from_object(ob.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)))
    for ob, me in done:
        ob.modifiers.clear()
        ob.data = me
    pb = h.arm.pose.bones["spine_03"]
    a0 = h.arm.rotation_euler.x
    for f in range(1, frames + 2, 6):
        h.arm.rotation_euler.x = a0 + math.radians(0.55) * math.sin(f / 30 * 1.8 + i * 1.3)
        h.arm.keyframe_insert("rotation_euler", index=0, frame=f)
    return h


def furs():
    return pelt("Pelt1", 0.95, 0.75, 0.95, 0.85, color="#7E5230", seed=2, n=6500) + \
        pelt("Pelt2", 1.15, 0.50, 0.62, 0.52, z=SHELF + 0.02, color="#D9C6A2", seed=5, n=3600, hang=False)


# ------------------------------------------------------------------------------------------------------- weather, air
def blizzard(frames, n=900, box=(9, 7, 6), center=(0, 0, 2.2), wind=(5.5, 0.6, -1.3), size=0.0065, stretch=11.0, seed=1,
             layers=3, name="Snowfall"):
    """Driven snow: long thin flakes in a few layers, each a mesh pair that slides along the wind and wraps."""
    mt = M.emissive("flake", "#DCEBFF", 0.55)
    w = Vector(wind)
    d = w.normalized()
    q = d.to_track_quat("X", "Z").to_matrix()
    for L in range(layers):
        rng = np.random.default_rng(seed + L)
        sp = 1.0 + 0.35 * L
        V, F = [], []
        for i in range(n // layers):
            p = Vector([(rng.uniform() - 0.5) * box[k] for k in range(3)])
            s = size * rng.uniform(0.5, 1.5)
            b = len(V)
            for o in ((-stretch, 0, 0), (0, 1, 0), (0, 0, 1), (0, -1, 0), (0, 0, -1), (stretch, 0, 0)):
                V.append(p + q @ (Vector(o) * s))
            for a, c in ((1, 2), (2, 3), (3, 4), (4, 1)):
                F += [(b, b + a, b + c), (b + 5, b + c, b + a)]
        span = abs(box[0] / d.x) if abs(d.x) > 0.2 else box[2] / abs(d.z)
        me = core.mesh_object(f"{name}{L}", V, F).data
        first = bpy.data.objects[f"{name}{L}"]
        obs = [first]
        for k in (1, 2):
            o2 = core.link(bpy.data.objects.new(f"{name}{L}_{k}", me))
            obs.append(o2)
        M.assign(first, mt)
        for f in (1, frames + 1):
            s = sp * w.length * (f - 1) / 30
            for k, o in enumerate(obs):
                o.location = Vector(center) + d * (s - span * k)
                o.keyframe_insert("location", frame=f)
        for o in obs:
            o.visible_shadow = False
            set_linear(o)


def set_linear(ob):
    ad = ob.animation_data
    if not ad or not ad.action:
        return
    try:
        curves = ad.action.fcurves
    except AttributeError:
        curves = [c for la in ad.action.layers for st in la.strips for bag in st.channelbags for c in bag.fcurves]
    for c in curves:
        for k in c.keyframe_points:
            k.interpolation = "LINEAR"
        c.extrapolation = "LINEAR"


def slab(name, x0, x1, y0, y1, color, alpha, z_of, frames, nx=60, ny=16, wave=0.02, z_base=None, step=2, strength=0.9):
    """A body of coloured air with a rippling top: a top sheet plus its front face. z_of(f) -> height of the top."""
    mt = air_mat(f"air_{name}", color, alpha, strength)
    base = z_base if callable(z_base) else (lambda x, y: ground_z(x, y))
    xs, ys = np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)
    X, Y = np.meshgrid(xs, ys)
    B = base(X, Y)

    def verts(f):
        t = f / 30.0
        Zt = z_of(f) + wave * (np.sin(5 * X + 3.1 * t) * 0.6 + np.sin(8 * Y - 2.3 * t + X * 3) * 0.4)
        Zt = np.maximum(Zt, B + 0.002)
        top = np.stack([X, Y, Zt], 2).reshape(-1, 3)
        fr = np.concatenate([np.stack([xs, np.full(nx, y0), Zt[0]], 1), np.stack([xs, np.full(nx, y0), B[0]], 1)])
        return np.concatenate([top, fr])
    F = [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)]
    o = nx * ny
    F += [(o + nx + i, o + nx + i + 1, o + i + 1, o + i) for i in range(nx - 1)]
    ob = core.mesh_object(name, verts(1), F)
    M.assign(ob, mt)
    ob.visible_shadow = False
    ob.shape_key_add(name="Basis")
    fs = list(range(1, frames + step + 1, step))
    for k, f in enumerate(fs):
        kb = ob.shape_key_add(name=f"f{f}")
        kb.data.foreach_set("co", verts(f).astype(np.float32).ravel())
        for g in (fs[k - 1] if k else 0, f, f + step):
            kb.value = 1.0 if g == f else 0.0
            kb.keyframe_insert("value", frame=g)
    set_linear(ob.data.shape_keys)
    return ob, mt


def flow(name, pts, color, f0, f1, radius=0.022, strength=2.2, head=0.075, hold=True, tail=0.55):
    """An arrow of moving air that grows along a smooth path from frame f0 to f1; its tail follows."""
    P = [Vector(p) for p in pts]
    dense = []
    for i in range(len(P) - 1):
        p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for k in range(14):
            t = k / 14
            dense.append(0.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                                + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    dense.append(P[-1])
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    sp.points.add(len(dense) - 1)
    for i, p in enumerate(dense):
        sp.points[i].co = (*p, 1)
        sp.points[i].radius = 0.35 + 0.65 * i / (len(dense) - 1)
    cu.bevel_depth, cu.bevel_resolution, cu.use_fill_caps = radius, 3, True
    ob = core.link(bpy.data.objects.new(name, cu))
    mt = air_mat(f"flow_{color.strip('#')}", color, 1.0, 1.0)      # a pure light colour: no washed-out white
    cu.materials.append(mt)
    ob.visible_shadow = False
    cone = core.lathe(name + "_tip", [(0.0, 0.0), (head * 0.62, 0.0), (0.0, head * 1.35)], 20)
    M.assign(cone, mt)
    cone.visible_shadow = False
    cone.rotation_mode = "QUATERNION"
    n = len(dense) - 1
    for f in range(int(f0) - 1, int(f1) + 2):
        t = ease("inOutSine", (f - f0) / max(1, f1 - f0))
        cu.bevel_factor_end = max(0.001, t)
        cu.bevel_factor_start = max(0.0, t - tail) if tail else 0.0
        cu.keyframe_insert("bevel_factor_end", frame=f)
        cu.keyframe_insert("bevel_factor_start", frame=f)
        i = min(n - 1, int(t * n))
        p = dense[i].lerp(dense[i + 1], t * n - i)
        cone.location = p
        cone.rotation_quaternion = (dense[i + 1] - dense[i]).to_track_quat("Z", "Y")
        cone.scale = (1,) * 3 if t > 0.01 else (0.001,) * 3
        for path in ("location", "rotation_quaternion", "scale"):
            cone.keyframe_insert(path, frame=f)
    ob.hide_render = False
    return ob, cone


# ----------------------------------------------------------------------------------------------------------- the light
def night(strength=0.5, top="#081428", low="#2C4C74", exposure=0.0):
    """A clear dark blue: the sky behind the cut house and the soft light everywhere."""
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new("World")
    sc.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    out, bg = nt.nodes.new("ShaderNodeOutputWorld"), nt.nodes.new("ShaderNodeBackground")
    tc, sx, rp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.elements[0].position, rp.color_ramp.elements[1].position = 0.0, 0.55
    rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = core.hex_lin(low), core.hex_lin(top)
    nt.links.new(tc.outputs["Generated"], sx.inputs["Vector"])
    nt.links.new(sx.outputs["Z"], rp.inputs["Fac"])
    nt.links.new(rp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    nt.links.new(bg.outputs[0], out.inputs["Surface"])
    core.set_color("neutral", exposure=exposure)


def moon(watts=520.0, loc=(-4.5, -4.0, 6.5), color="#A9C9FF", target=(0, 0, 0.6), size=2.4):
    return studio_rig.area_light("Moon", loc, target, size, watts, color=color)


def front_fill(watts=55.0, target=(0.6, 0.6, 0.9), color="#FFD9B4"):
    """The soft light from the camera's side that lets the cut face and the faces read."""
    return studio_rig.area_light("Fill", (-0.7, -3.6, 1.5), target, 2.0, watts, color=color)


def cut_house(frames, storm=True, with_lamp=True, door=False, tunnel=True, shelf=True, lamp_power=26.0, fill=120.0, moon_w=380.0,
              exposure=0.0, n_snow=700, lamp_loc=None):
    night(exposure=exposure)
    d = dome(cut=True, door=door)
    g = ground(cut=True, tunnel=tunnel, shelf=shelf)
    t = tunnel_roof(cut=True) if tunnel else None
    moon(moon_w)
    front_fill(fill)
    L = None
    if with_lamp:
        L = lamp(lamp_loc or LAMP, power=lamp_power)
        flicker(*L, frames)
    if storm:                                            # it stays BEHIND and above the house: never inside the room
        blizzard(frames, n=n_snow, box=(9, 3.5, 7), center=(0, 4.6, 2.4))
    return dict(dome=d, ground=g, tunnel=t, lamp=L)


def full_house(frames, glow=0.62, joints=5.0, n_snow=3000, storm=True, exposure=0.0, moon_w=80.0):
    night(exposure=exposure)
    d = dome(cut=False, mat=snow_mat("snow_block_lit", glow=glow))
    j = joint_glow(joints)
    g = ground(cut=False, tunnel=True, shelf=False)
    t = tunnel_roof(cut=False, mat=snow_mat("snow_block"))
    li = bpy.data.lights.new("DoorGlow", "POINT")
    li.energy, li.color, li.shadow_soft_size = 18.0, core.hex_rgb(WARM), 0.1
    lo = core.link(bpy.data.objects.new("DoorGlow", li))
    lo.location = (X_OUT + 0.55, 0, -0.35)
    moon(moon_w)
    if storm:
        blizzard(frames, n=n_snow, box=(10, 9, 7), center=(0, -0.5, 2.6))
    return dict(dome=d, joints=j, ground=g, tunnel=t)


def build_up(d, glow, start=-14, end=40, drop=10, keep=2):
    """The dome builds itself: every block flies in and lands, row by row; the warm joints light up as the wall rises.
    keep = how many rows already stand on the first frame."""
    bpy.ops.object.select_all(action="DESELECT")
    d.select_set(True)
    bpy.context.view_layer.objects.active = d
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.separate(type="LOOSE")
    bpy.ops.object.mode_set(mode="OBJECT")
    bl = []
    for ob in list(bpy.context.selected_objects):
        co = np.array([v.co for v in ob.data.vertices])
        c = Vector((co.min(0) + co.max(0)) / 2)
        ob.data.transform(Matrix.Translation(-c))
        ob.location = c
        bl.append((c, ob))
    top = max(c.z for c, _ in bl)
    bl.sort(key=lambda t: (round(t[0].z / 0.16), math.atan2(t[0].y, t[0].x)))
    low = [t for t in bl if t[0].z < 0.34 * keep]
    fly = [t for t in bl if t[0].z >= 0.34 * keep]
    rnd = random.Random(8)
    marks = []
    for i, (c, ob) in enumerate(fly):
        land = start + drop + (end - start - drop) * i / max(1, len(fly) - 1)
        flat = Vector((c.x, c.y, 0)).normalized() if c.xy.length > 0.3 else Vector((0.2, -1, 0))
        a = c + flat * rnd.uniform(1.1, 1.7) + Vector((0, 0, rnd.uniform(1.0, 1.7)))
        spin = [math.radians(rnd.uniform(-75, 75)) for _ in range(3)]
        f0 = land - drop
        for f in range(int(math.floor(f0)), int(math.ceil(land)) + 1):
            if f < 0:
                continue
            u = min(1.0, max(0.0, (f - f0) / drop))
            v = u * u * (3 - 2 * u)
            ob.location = a.lerp(c, v) + Vector((0, 0, 0.35 * math.sin(math.pi * v)))
            ob.rotation_euler = [q * (1 - v) for q in spin]
            ob.scale = (min(1.0, 0.25 + 2.2 * u),) * 3
            for path in ("location", "rotation_euler", "scale"):
                ob.keyframe_insert(path, frame=f)
            if f == int(math.floor(f0)) and f > 0:
                for vis, fr in ((True, f - 1), (False, f)):
                    ob.hide_render = vis
                    ob.keyframe_insert("hide_render", frame=fr)
        marks.append((land, c.z))
    # the glow shell exists only as high as the wall does
    nt = glow.data.materials[0].node_tree
    out = next(x for x in nt.nodes if x.type == "OUTPUT_MATERIAL")
    em = out.inputs["Surface"].links[0].from_socket
    tc, sx, gt, mx, tr = (nt.nodes.new(x) for x in ("ShaderNodeNewGeometry", "ShaderNodeSeparateXYZ", "ShaderNodeMath", "ShaderNodeMixShader", "ShaderNodeBsdfTransparent"))
    gt.operation = "GREATER_THAN"
    nt.links.new(tc.outputs["Position"], sx.inputs[0])
    nt.links.new(sx.outputs["Z"], gt.inputs[0])
    nt.links.new(gt.outputs[0], mx.inputs[0])
    nt.links.new(em, mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    z = 0.34 * keep - 0.17
    for f in range(0, end + 3):
        done = [q for land, q in marks if land <= f]
        z = max(z, (max(done) - 0.30) if done else z)
        gt.inputs[1].default_value = z if f < end else top + 1
        gt.inputs[1].keyframe_insert("default_value", frame=f)
    return bl


# ------------------------------------------------------------------------------------- the air you can see (heat map)
def _roof(x, y):
    q = 1 - (x * x + y * y) / (R * R)
    if q > 0:
        return H * math.sqrt(q)
    if x > 0 or abs(y) > TW:
        return None
    return 0.0 if x > -(R + T) else (0.32 if x > X_OUT else None)


def air_sheet(frames, cold=None, warm=None, level=None, front=None, warm_from=0.75, ys=(0.012, 0.55), seed=0.0, tunnel=True,
              shelf=True, spread=0.22):
    """The air inside the house as thin see-through sheets: blue where it is cold, orange where it is warm.
    cold / warm / level / front are [(frame, value), ...]: how strong the blue and the orange are, how high the cold
    reaches (z), and how far in from the door it has come (x)."""
    m = bpy.data.materials.new("AirSheet")
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new

    def val(v):
        n = N("ShaderNodeValue")
        for f, x in (v if isinstance(v, (list, tuple)) else [(1, v)]):
            n.outputs[0].default_value = x
            n.outputs[0].keyframe_insert("default_value", frame=f)
        return n.outputs[0]

    def mth(op, a, b=None, clamp=False):
        n = N("ShaderNodeMath")
        n.operation, n.use_clamp = op, clamp
        for i, q in enumerate((a, b)):
            if q is None:
                continue
            if isinstance(q, (int, float)):
                n.inputs[i].default_value = q
            else:
                L(q, n.inputs[i])
        return n.outputs[0]

    def step(x, lo, wd):                                  # 0 below lo, 1 above lo + wd, soft
        t = mth("DIVIDE", mth("SUBTRACT", x, lo), wd, True)
        return mth("MULTIPLY", mth("MULTIPLY", t, t), mth("SUBTRACT", 3.0, mth("MULTIPLY", t, 2.0)))
    tc, sx = N("ShaderNodeTexCoord"), N("ShaderNodeSeparateXYZ")
    L(tc.outputs["Object"], sx.inputs[0])
    nz = N("ShaderNodeTexNoise")
    nz.noise_dimensions = "4D"
    nz.inputs["Scale"].default_value, nz.inputs["Detail"].default_value = 2.1, 2.0
    L(tc.outputs["Object"], nz.inputs["Vector"])
    L(val([(1, seed), (max(2, frames), seed + frames / 55.0)]), nz.inputs["W"])
    wob = mth("MULTIPLY", mth("SUBTRACT", nz.outputs["Fac"], 0.5), 0.55)
    z = mth("ADD", sx.outputs["Z"], wob)
    x = mth("ADD", sx.outputs["X"], wob)
    lv = val(level if level is not None else 0.25)
    blue = mth("MULTIPLY", mth("SUBTRACT", 1.0, step(z, mth("SUBTRACT", lv, spread), spread)), val(cold or 0.0))
    if front is not None:
        blue = mth("MULTIPLY", blue, mth("SUBTRACT", 1.0, step(x, mth("SUBTRACT", val(front), 0.35), 0.35)))
    warm_a = mth("MULTIPLY", step(z, warm_from, 0.95), val(warm or 0.0))
    alpha = mth("ADD", blue, warm_a, True)
    tr, mix, mix2 = N("ShaderNodeBsdfTransparent"), N("ShaderNodeMixShader"), N("ShaderNodeMixShader")
    eb, eo = N("ShaderNodeEmission"), N("ShaderNodeEmission")
    eb.inputs[0].default_value, eo.inputs[0].default_value = core.hex_lin("#1787FF"), core.hex_lin("#FF7A12")
    eb.inputs[1].default_value, eo.inputs[1].default_value = 0.85, 1.0
    many = len(ys)                                       # many thin sheets, so no single edge shows
    share = mth("SUBTRACT", 1.0, mth("POWER", mth("SUBTRACT", 1.0, mth("MULTIPLY", alpha, 0.96)), 1.6 / max(1.6, many)))
    L(mth("DIVIDE", warm_a, mth("ADD", alpha, 1e-4), True), mix2.inputs[0])
    L(eb.outputs[0], mix2.inputs[1])
    L(eo.outputs[0], mix2.inputs[2])
    L(share, mix.inputs[0])
    L(tr.outputs[0], mix.inputs[1])
    L(mix2.outputs[0], mix.inputs[2])
    out = N("ShaderNodeOutputMaterial")
    L(mix.outputs[0], out.inputs["Surface"])
    obs = []
    for y in ys:
        xs = sorted(set(np.round(np.r_[np.linspace(X_OUT, R - 0.002, 150), np.linspace(X_LIP - 0.09, X_LIP + 0.03, 9),
                                       np.linspace(X_SHELF - 0.06, X_SHELF + 0.05, 9), -(R + T), -(R + T) + 0.002, -R - 0.001,
                                       -R + 0.004], 4)))
        V, F, last = [], [], None
        for xx in xs:
            top = _roof(xx, y)
            if top is None or (not tunnel and xx < -R - T):
                last = None
                continue
            if not tunnel and top == 0.0:
                top = 0.9
            b = float(ground_z(xx, y, tunnel, shelf)) if abs(xx) < R + 0.4 or tunnel else 0.0
            if top <= b:
                last = None
                continue
            k = len(V)
            V += [(xx, y, b + 0.002), (xx, y, top)]
            if last is not None:
                F.append((last, k, k + 1, last + 1))
            last = k
        ob = core.mesh_object(f"Air{len(obs)}", V, F, smooth_shade=False)
        M.assign(ob, m)
        ob.visible_shadow = ob.visible_diffuse = ob.visible_glossy = False
        obs.append(ob)
    return obs


# ------------------------------------------------------------------------------------------------------------ the dog
def dog(loc, turn=0.0, scale=1.0, open_at=None, frames=60):
    """A sled dog asleep in a curl, nose by its tail. Its near eyelid lifts at frame open_at."""
    root = core.empty("Dog", (0, 0, 0))
    grey, white, dark = fur_mat("dog_grey", "#6E7480"), fur_mat("dog_white", "#EDE9E0", 0.08), M.plastic("dog_nose", "#17171A", 0.35)
    parts, rng = [], np.random.default_rng(3)

    def blob(name, c, r_, mt, n=2600, ln=0.05, rot=0.0, comb=(0, 0, -1), hair=True):
        Rz = np.array(Matrix.Rotation(rot, 3, "Z"))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=18, radius=1)
        o = bpy.context.object
        o.name = name
        o.data.transform(Matrix.Translation(c) @ Matrix.Rotation(rot, 4, "Z") @ Matrix.Diagonal((*r_, 1)))
        for p in o.data.polygons:
            p.use_smooth = True
        M.assign(o, mt)
        parts.append(o)
        if hair:
            u = rng.normal(0, 1, (n, 3))
            u /= np.linalg.norm(u, axis=1)[:, None]
            P = (u * np.array(r_)) @ Rz.T + np.array(c)
            N = (u / np.array(r_)) @ Rz.T
            parts.append(tufts(name + "_h", P, N, ln, 0.0042, comb=comb, lay=0.86, jitter=0.18, mat=mt, seed=len(parts) + 1))
        return o
    # the curled back: overlapping rounds along three quarters of a ring
    for i in range(9):
        a = math.radians(-20 + 215 * i / 8)
        w = 0.135 + 0.035 * math.sin(math.pi * min(1, i / 7))
        blob(f"DogB{i}", (0.20 * math.cos(a), 0.17 * math.sin(a), w * 0.86), (w * 1.05, w, w * 0.92), grey, 2600,
             comb=(-math.sin(a), math.cos(a), -0.4))
    for i in range(7):                                                      # the brush of a tail, over to the nose
        a = math.radians(195 + 88 * i / 6)
        w = 0.055 + 0.028 * math.sin(math.pi * i / 6)
        blob(f"DogT{i}", (0.235 * math.cos(a), 0.215 * math.sin(a), 0.075), (w, w, w), white if i > 3 else grey, 1300, 0.060,
             comb=(-math.sin(a), math.cos(a), 0))
    hc = Vector((0.115, -0.185, 0.150))                                     # the head lies on the front of the curl
    blob("DogHead", hc, (0.105, 0.100, 0.088), grey, 3000, 0.024, comb=(0.3, 0.6, 0.2))
    blob("DogCheek", hc + Vector((-0.035, -0.035, -0.026)), (0.082, 0.068, 0.052), white, 1800, 0.020, comb=(0.6, 0.2, 0))
    blob("DogMuz", hc + Vector((-0.105, -0.045, -0.034)), (0.066, 0.042, 0.036), white, 1200, 0.011, comb=(1, 0, 0))
    blob("DogNose", hc + Vector((-0.168, -0.048, -0.018)), (0.018, 0.020, 0.015), dark, hair=False)
    for sx in (-1, 1):
        e = core.lathe(f"DogEar{sx}", [(0.0, 0.0), (0.036, 0.0), (0.030, 0.035), (0.014, 0.078), (0.0, 0.092)], 16)
        e.data.transform(Matrix.Translation(hc + Vector((0.035 + 0.010 * sx, 0.050 * sx - 0.006, 0.070)))
                         @ Matrix.Rotation(math.radians(-16 * sx), 4, "X") @ Matrix.Rotation(math.radians(24), 4, "Y"))
        M.assign(e, grey)
        parts.append(e)
    ec = hc + Vector((-0.062, -0.070, 0.022))                               # the near eye
    eye = blob("DogEye", ec, (0.0185,) * 3, M.plastic("dog_eye", "#3B8ED0", 0.08, 0.8), hair=False)
    blob("DogPupil", ec + Vector((-0.0055, -0.0148, 0.001)), (0.0085, 0.0055, 0.0085), dark, hair=False)
    blob("DogGlint", ec + Vector((-0.0068, -0.0190, 0.0065)), (0.0026,) * 3, M.emissive("dog_glint", "#FFFFFF", 2.5), hair=False)
    lid = core.lathe("DogLid", [(0.0215 * math.cos(a), 0.0215 * math.sin(a)) for a in np.linspace(0, math.pi / 2 - 0.001, 12)] , 28)
    M.assign(lid, M.plastic("dog_lid", "#3E434C", 0.7, 0.0))
    lid.location = ec
    shut, up = math.radians(100), math.radians(28)
    lid.rotation_euler = (shut, 0, math.radians(-18))
    if open_at:
        animate(lid, "rotation_euler", [(1, shut, "linear"), (open_at, shut, "linear"), (open_at + 7, up, "backOutSoft"),
                                        (frames + 1, up, "linear")], index=0)
    parts.append(lid)
    for p in parts:
        p.parent = root
    root.location, root.scale = loc, (scale,) * 3
    root.rotation_euler = (0, 0, math.radians(turn))
    for f in range(1, frames + 1, 3):                                       # slow breathing
        root.scale = (scale, scale, scale * (1 + 0.018 * math.sin(f / 30 * 2.2)))
        root.keyframe_insert("scale", frame=f)
    return root, ec


# ------------------------------------------------------------------------------------------------------ inside the snow
def grains(x0, x1, z0, z1, depth=0.16, r=0.030, seed=1, name="Grain", y=0.0, mat=None, sparse=0.42):
    """Packed snow close up: rounded ice grains touching each other, with air between them."""
    rng = np.random.default_rng(seed)
    pts = []
    pitch = r * 1.78
    for j, z in enumerate(np.arange(z0, z1, pitch * 0.88)):
        for i, x in enumerate(np.arange(x0, x1, pitch)):
            for k, yy in enumerate(np.arange(0, depth, pitch * 0.9)):
                if rng.uniform() < sparse:
                    continue
                pts.append((x + (j % 2) * pitch / 2 + rng.normal(0, r * 0.22), y + yy + rng.normal(0, r * 0.2),
                            z + (k % 2) * pitch * 0.4 + rng.normal(0, r * 0.22)))
    m = mat or M.tactile("ice_grain", "#EAF4FF", roughness=0.25, sss=0.15, coat=0.35, radius=(0.4, 0.7, 1.0), scale=0.02)
    meshes = []
    for v in range(5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r)
        o = bpy.context.object
        for w in o.data.vertices:
            n = w.co.normalized()
            w.co = w.co * (1 + 0.13 * math.sin(3 * n.x + v) * math.cos(3 * n.y + 2 * v) + 0.08 * math.sin(5 * n.z + v))
        for p in o.data.polygons:
            p.use_smooth = True
        M.assign(o, m)
        meshes.append(o.data)
        bpy.data.objects.remove(o)
    for i, p in enumerate(pts):
        o = core.link(bpy.data.objects.new(f"{name}{i}", meshes[int(rng.integers(5))]))
        o.location = p
        o.rotation_euler = tuple(rng.uniform(0, 6.28, 3))
        o.scale = (rng.uniform(0.82, 1.18),) * 3
    return len(pts)


def bounce(name, start, turn_at, end, f0, f1, **kw):
    """Heat that goes in, meets the still air, and turns back: a U-turn arrow."""
    s, t, e = Vector(start), Vector(turn_at), Vector(end)
    return flow(name, [s, s.lerp(t, 0.6), t + Vector((0, 0, (e.z - s.z) * 0.18)), t + Vector((0, 0, (e.z - s.z) * 0.82)),
                       e.lerp(Vector((t.x, t.y, e.z)), 0.6), e], ORANGE, f0, f1, **kw)


def glow_copy(m, strength=1.0):
    """The same colours as a flat light: what the surface colour was, it now shines. Clear parts (cornea) stay as they are."""
    if m.name.endswith("_glow"):
        return m
    done = bpy.data.materials.get(m.name + "_glow")
    if done:
        return done
    b = next((x for x in m.node_tree.nodes if x.type == "BSDF_PRINCIPLED"), None) if m.node_tree else None
    print("EYE", m.name, [x.type for x in m.node_tree.nodes] if m.node_tree else None)
    if b is None or b.inputs["Transmission Weight"].default_value > 0.3 or b.inputs["Alpha"].default_value < 0.95:
        return m
    g = m.copy()
    g.name = m.name + "_glow"
    nt = g.node_tree
    b = next(x for x in nt.nodes if x.type == "BSDF_PRINCIPLED")
    em = nt.nodes.new("ShaderNodeEmission")
    col = b.inputs["Base Color"]
    em.inputs[0].default_value = col.default_value
    if col.links:
        nt.links.new(col.links[0].from_socket, em.inputs[0])
    em.inputs[1].default_value = strength
    out = next(x for x in nt.nodes if x.type == "OUTPUT_MATERIAL" and x.is_active_output)
    nt.links.new(em.outputs[0], out.inputs[0])
    return g


EYE_PARTS = ("iris", "eye", "lid", "cornea", "pupil", "lash", "glint", "sclera", "catch")


def heat_view(people, hot_extra=(), frames=60, lamp_parts=(), keep_eyes=False):
    """The heat camera: the room goes deep blue, living bodies glow (bright in the middle, red at the edge)."""
    def th(name, mid, edge, s):
        m = bpy.data.materials.new(name)
        try:
            m.use_nodes = True
        except Exception:
            pass
        nt = m.node_tree
        nt.nodes.clear()
        lw, rp, em, o = (nt.nodes.new(k) for k in ("ShaderNodeLayerWeight", "ShaderNodeValToRGB", "ShaderNodeEmission",
                                                   "ShaderNodeOutputMaterial"))
        lw.inputs[0].default_value = 0.42
        rp.color_ramp.elements[0].color, rp.color_ramp.elements[1].color = core.hex_lin(mid), core.hex_lin(edge)
        rp.color_ramp.elements[1].position = 0.85
        nt.links.new(lw.outputs["Facing"], rp.inputs[0])
        nt.links.new(rp.outputs[0], em.inputs[0])
        nt.links.new(em.outputs[0], o.inputs[0])
        em.inputs[1].default_value = s
        return m
    face, cloth, hair = th("t_face", "#FFF08A", "#FF9A1A", 1.15), th("t_cloth", "#FF9420", "#C81E3C", 1.0), \
        th("t_hair", "#E0452A", "#7A1450", 0.9)
    cold = th("t_cold", "#1B2F86", "#0A1245", 0.8)
    colder = th("t_cut", "#101B58", "#0A1040", 0.7)
    lidm = th("t_lid", "#FFD060", "#E8641E", 1.05)
    body = set()
    for h in people:
        for ob in h.coll.objects:
            body.add(ob)
        for ob in bpy.data.objects:
            if ob.name.startswith(h.name + "_"):
                body.add(ob)
    for ob in bpy.data.objects:
        if ob.type not in ("MESH", "CURVE") or ob.name.startswith(("Flame", "Air", "Flow", "Snowfall")):
            continue
        if ob in body:
            nm = ob.name.lower()
            if keep_eyes and any(k in nm for k in EYE_PARTS):
                if "lid" in nm:
                    m = face                   # open lids: plain skin
                else:                          # the family's own friendly eyes, glowing by themselves (no grain, no lamp)
                    for s in ob.material_slots:
                        if s.material:
                            s.material = glow_copy(s.material)
                    continue
            elif "stache" in nm:
                m = face
            elif "lid" in nm:
                m = lidm                       # shut eyes: skin with a soft warm edge, never dark holes
            elif any(k in nm for k in ("iris", "eye", "lid", "cornea", "brow", "mouth", "teeth", "tongue", "lash", "glint")):
                m = hair
            elif "hair" in nm or "lock" in nm or "cap" in nm:
                m = hair
            elif any(k in nm for k in ("body", "head", "neck", "h2", "ear", "nose")):
                m = face
            else:
                m = cloth
        elif ob.name.startswith(("LampDish", "LampOil")):
            m = cloth
        else:
            m = colder if "Cut" in ob.name else cold
        for i in range(max(1, len(ob.data.materials))):
            if len(ob.data.materials) == 0:
                ob.data.materials.append(m)
            else:
                ob.data.materials[i] = m
