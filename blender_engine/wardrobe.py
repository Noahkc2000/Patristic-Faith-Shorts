"""Look-only wardrobe for Hard to Fathom people (2026-12-29): clothes that are CLOTHES.

The base garments in human.py are the body's own surface pushed outward: good cloth, but no collar, no seam, nothing
that says a job. This file adds real parts ON those garments, each with its own thickness, each following the body
(skin-bound): a folded shirt collar, a stand collar, a tie, epaulettes, a placket with buttons, a hi-vis vest with
reflective bands, a stethoscope, a lanyard with a card, backpack straps, a wetsuit with panels and a zip.

Used only when a person is built with a look AND a job:  Human(look="film", job="pilot").
Nothing here runs for a person built without a look, so finished videos are untouched.
All parts are self-made geometry (no downloaded models)."""
import math

import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

from . import materials as M

# job -> the base garments (human.py `outfit`) and the parts put on them
OUTFITS = {
    "pilot": dict(outfit=dict(shirt="#9FB2CE", top="tshirt", neck="open", pants="#1C2540",
                              shoes="#15171C", sole="#22252B"),
                  parts=["placket", "collar", "tie", "epaulettes"]),
    # (2026-12-29: no shirt collar under the vest. Collar and vest crossed each other and read as "melted together".)
    "engineer": dict(outfit=dict(shirt="#44506A", top="tshirt", neck="crew", pants="#3A3F4A", shoes="#5A4632",
                                 sole="#2A2623"),
                     parts=["vest"]),
    "doctor": dict(outfit=dict(shirt="#2FA7A2", top="tshirt", neck="v", pants="#2B9590", shoes="#F2F2F0"),
                   parts=["pocket", "stethoscope"]),
    "student": dict(outfit=dict(shirt="#F0806E", top="tshirt", neck="crew", pants="#3F5E8C", shoes="#F2F2F0"),
                    parts=["straps"]),
    "diver": dict(outfit=dict(shirt="#1D2027", top="longsleeve", neck="high", fit="tight", pants="#1D2027",
                              shoes="#16181C", sole="#16181C"),
                  parts=["suit_panels", "stand_collar", "zip"]),
    "teacher": dict(outfit=dict(shirt="#8D7CC9", top="longsleeve", neck="open", pants="#33363F", shoes="#6B4A3A"),
                    parts=["placket", "collar", "lanyard"]),
}


def _shade(hx, k):
    hx = hx.lstrip("#")
    return "#%02X%02X%02X" % tuple(max(0, min(255, int(int(hx[i:i + 2], 16) * k))) for i in (0, 2, 4))


def outfit_for(job):
    return dict(OUTFITS[job]["outfit"]) if job in OUTFITS else None


# ----------------------------------------------------------------------------------------------------------- surface
class Surf:
    """The rest-pose surface things are laid on: the shirt where there is one, the body elsewhere."""

    def __init__(self, h):
        from .human import BODY_END
        self.h = h
        bv = [Vector(v) for v in h.V[:BODY_END]]
        self.body = BVHTree.FromPolygons(bv, [list(p.vertices) for p in h.body.data.polygons])
        sh = (h.clothes or {}).get("shirt")
        self.shirt = None
        if sh is not None:
            mw = sh.matrix_world
            self.shirt = BVHTree.FromPolygons([mw @ v.co for v in sh.data.vertices],
                                              [list(p.vertices) for p in sh.data.polygons])
        j = h.joints
        self.nk = np.array(j["joint-neck"], dtype=float)
        self.sh = {s: np.array(j[f"joint-{s}-shoulder"], dtype=float) for s in ("l", "r")}
        self.sh_z = (self.sh["l"][2] + self.sh["r"][2]) / 2
        self.cloth = 0.011                       # the shirt's own thickness (human.py)

    def cyl(self, th, z, off=0.0, cloth=True, axis=None):
        """Point on the surface seen from the body's vertical axis: angle th (0 = front, + = the person's left),
        height z. Returns (point, outward normal)."""
        ax = self.nk if axis is None else axis
        o = Vector((ax[0], ax[1], z))
        d = Vector((math.sin(th), -math.cos(th), 0.0))
        best = None
        for tree, extra in ((self.shirt if cloth else None, self.cloth), (self.body, 0.0)):
            if tree is None:
                continue
            hit = tree.ray_cast(o, d, 0.6)
            if hit[0] is None:
                continue
            n = hit[1] if hit[1].dot(d) > 0 else -hit[1]
            r = hit[3] + extra
            if best is None or r > best[0]:
                best = (r, hit[0], n, extra)
        if best is None:
            return np.array(o + d * 0.1), np.array(d)
        r, p, n, extra = best
        n = (n * 0.6 + d * 0.4).normalized()          # a little of the ray's own direction: steadier on slopes
        return np.array(p + n * (extra + off)), np.array(n)

    def near(self, p, off=0.0, cloth=True):
        """The nearest surface point to p (for things that go OVER the shoulder, where a side ray cannot reach)."""
        p = Vector(p)
        best = None
        trees = ((self.shirt, self.cloth),) if (cloth and self.shirt is not None) else ((self.body, 0.0),)
        for tree, extra in trees:                    # on the shirt where there is one (never the jaw or the cheek)
            hit = tree.find_nearest(p)
            if hit[0] is None:
                continue
            dist = (hit[0] - p).length - extra
            if best is None or dist < best[0]:
                n = (p - hit[0])
                n = n.normalized() if n.length > 1e-6 else hit[1]
                best = (dist, hit[0], n, extra)
        d, q, n, extra = best
        return np.array(q + n * (extra + off)), np.array(n)


def _resample(pts, step):
    pts = [np.array(p, dtype=float) for p in pts]
    out = [pts[0]]
    for a, b in zip(pts[:-1], pts[1:]):
        n = max(1, int(np.linalg.norm(b - a) / step))
        for k in range(1, n + 1):
            out.append(a + (b - a) * k / n)
    return out


def _smooth_path(P, it=3):
    P = [p.copy() for p in P]
    for _ in range(it):
        Q = [P[0]] + [0.25 * P[i - 1] + 0.5 * P[i] + 0.25 * P[i + 1] for i in range(1, len(P) - 1)] + [P[-1]]
        P = Q
    return P


def _finish(h, name, verts, faces, mat, thick=0.0, smooth=True, subdiv=True, bind=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in verts], [], faces)
    me.update()
    if smooth:
        me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    h.coll.objects.link(ob)
    M.assign(ob, mat)
    if bind:
        h._skin_bind(ob)
    if thick:
        so = ob.modifiers.new("Thickness", "SOLIDIFY")
        so.thickness = thick
        so.offset = 0.0
    if not subdiv:
        ob["no_subdiv"] = 1
    return ob


def strip(h, surf, name, pts, width, mat, off=0.004, thick=0.003, mode="cyl", widths=None, cloth=True, step=0.012,
          side_hint=None):
    """A flat band lying on the surface along a path. pts: (th, z) pairs for mode 'cyl', xyz for mode 'near'."""
    if mode == "cyl":
        raw = _resample([np.array([a, b, 0.0]) for a, b in pts], step * 0.9)
        proj = [surf.cyl(p[0], p[1], off + thick / 2, cloth) for p in raw]
    else:
        raw = _resample(pts, step)
        proj = [surf.near(p, off + thick / 2, cloth) for p in raw]
    P = _smooth_path([p for p, _ in proj], 2)
    N = [n for _, n in proj]
    n = len(P)
    ws = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(widths)), widths) if widths else [width] * n
    verts, faces = [], []
    for i in range(n):
        t = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]
        t /= np.linalg.norm(t) + 1e-9
        s = np.cross(t, N[i])
        if side_hint is not None and np.linalg.norm(s) < 0.3:
            s = np.array(side_hint, dtype=float)
        s /= np.linalg.norm(s) + 1e-9
        for k in (-1.0, 0.0, 1.0):
            verts.append(P[i] + s * k * ws[i] / 2 + N[i] * (0.0012 if k == 0 else 0.0))
    for i in range(n - 1):
        for k in (0, 1):
            a = i * 3 + k
            faces.append((a, a + 1, a + 4, a + 3))
    return _finish(h, f"{h.name}_{name}", verts, faces, mat, thick)


def tube(h, surf, name, pts, radius, mat, off=0.003, mode="cyl", cloth=True, segs=8, step=0.01):
    if mode == "cyl":
        raw = _resample([np.array([a, b, 0.0]) for a, b in pts], step)
        proj = [surf.cyl(p[0], p[1], off + radius, cloth) for p in raw]
    else:
        raw = _resample(pts, step)
        proj = [surf.near(p, off + radius, cloth) for p in raw]
    P = _smooth_path([p for p, _ in proj], 3)
    N = [n for _, n in proj]
    n = len(P)
    verts, faces = [], []
    for i in range(n):
        t = P[min(i + 1, n - 1)] - P[max(i - 1, 0)]
        t /= np.linalg.norm(t) + 1e-9
        a = N[i] - t * np.dot(N[i], t)
        a /= np.linalg.norm(a) + 1e-9
        b = np.cross(t, a)
        for k in range(segs):
            an = 2 * math.pi * k / segs
            verts.append(P[i] + (a * math.cos(an) + b * math.sin(an)) * radius)
    for i in range(n - 1):
        for k in range(segs):
            a0, a1 = i * segs + k, i * segs + (k + 1) % segs
            faces.append((a0, a1, a1 + segs, a0 + segs))
    faces.append(tuple(range(segs - 1, -1, -1)))
    faces.append(tuple((n - 1) * segs + k for k in range(segs)))
    return _finish(h, f"{h.name}_{name}", verts, faces, mat), P, N


def disc(h, name, p, n, radius, height, mat, segs=20, subdiv=False):
    """A small flat cylinder (button, chest piece) standing on the surface at p with normal n."""
    n = np.array(n, dtype=float)
    n /= np.linalg.norm(n) + 1e-9
    a = np.cross(n, [0.0, 0.0, 1.0])
    if np.linalg.norm(a) < 0.2:
        a = np.cross(n, [1.0, 0.0, 0.0])
    a /= np.linalg.norm(a)
    b = np.cross(n, a)
    verts, faces = [], []
    for hh in (0.0, height):
        for k in range(segs):
            an = 2 * math.pi * k / segs
            verts.append(np.array(p) + n * hh + (a * math.cos(an) + b * math.sin(an)) * radius)
    for k in range(segs):
        k2 = (k + 1) % segs
        faces.append((k, k2, k2 + segs, k + segs))
    faces.append(tuple(range(segs, 2 * segs)))
    faces.append(tuple(range(segs - 1, -1, -1)))
    return _finish(h, f"{h.name}_{name}", verts, faces, mat, smooth=False, subdiv=subdiv)


# ------------------------------------------------------------------------------------------------------------- parts
def _neckline(surf, th, kind):
    """Height of the shirt's neck opening at angle th (the same curves human.py cuts the shirt with)."""
    front = (1 + math.cos(th)) / 2
    if kind == "v":
        drop = 0.012 + 0.03 * front + 0.07 * max(0.0, 1 - abs(th) / 0.6)
    elif kind == "open":
        drop = 0.012 + 0.03 * front + 0.035 * max(0.0, 1 - abs(th) / 0.35)
    elif kind == "high":
        drop = 0.004 + 0.012 * front
    else:
        drop = 0.012 + 0.045 * front ** 1.5
    return surf.nk[2] - drop


def collar(h, surf, mat, neck="open", gap=0.2, stand=0.024, leaf=0.03, point=0.034, fold=True, name="Collar",
           spread=0.16, over=0.0):
    """A shirt collar: a band that stands up round the neck and folds over into two flat leaves with crisp points.
    Rebuilt 2026-12-29 after the blind review called the first one "melted": it was 3 mm thick, subdivided round,
    and its points were round lobes. Now thin, not subdivided, a sharp fold, and each leaf runs straight to a
    point at its FRONT edge, which also swings a little outward (the spread)."""
    nth = 112
    ths = np.linspace(gap, 2 * math.pi - gap, nth) if gap > 0 else np.linspace(0, 2 * math.pi, nth, endpoint=False)
    T = [(th + math.pi) % (2 * math.pi) - math.pi for th in ths]                 # -pi..pi, 0 = front
    rows = 6 if fold else 3
    base, mid, top, r_edge, z_edge, t_edge = [], [], [], [], [], []
    for t in T:
        zn = _neckline(surf, t, neck)
        front = (1 + math.cos(t)) / 2
        zt = zn + stand * (1 - 0.25 * front)
        # a stand collar (no fold) starts ON the garment, so it covers the garment's cut edge at the neck
        mid.append(surf.cyl(t, zn + 0.45 * (zt - zn), 0.003, cloth=False)[0])
        p2 = surf.cyl(t, zt, 0.0045, cloth=False)[0]
        top.append(p2)
        if fold:
            base.append(surf.cyl(t, zn - 0.012, 0.001, cloth=False)[0])
        else:                                                               # a short skirt over the garment's edge,
            pb = surf.cyl(t, zn - 0.014, 0.004, cloth=True)[0]             # never a cape: at most 14 mm wider than
            r_t = np.hypot(p2[0] - surf.nk[0], p2[1] - surf.nk[1])          # the collar's own top
            r_b = np.hypot(pb[0] - surf.nk[0], pb[1] - surf.nk[1])
            if r_b > r_t + 0.014:
                kq = (r_t + 0.014) / r_b
                pb = np.array([surf.nk[0] + (pb[0] - surf.nk[0]) * kq, surf.nk[1] + (pb[1] - surf.nk[1]) * kq, pb[2]])
            base.append(pb)
        if fold:
            u = max(0.0, 1 - (abs(t) - gap) / 0.62) if gap > 0 else 0.0     # 1 at the leaf's front edge
            lf = leaf + point * u ** 1.15
            t2 = t + math.copysign(spread * u ** 2, t) if gap > 0 else t        # the point swings outward
            zd = zt - lf
            q = surf.cyl(t2, zd, 0.0, cloth=True)[0]
            r_top = np.hypot(p2[0] - surf.nk[0], p2[1] - surf.nk[1])
            r_q = min(np.hypot(q[0] - surf.nk[0], q[1] - surf.nk[1]), r_top + lf * 0.9) + 0.0045 + over
            r_edge.append(r_q); z_edge.append(zd); t_edge.append(t2)
    verts, faces = [], []
    if fold:
        r_edge = np.array(r_edge)
        k = np.array([1, 2, 3, 2, 1], float) / 9                                  # even the leaf edge out along the neck
        pad = np.r_[r_edge[:2][::-1], r_edge, r_edge[-2:][::-1]] if gap > 0 else np.r_[r_edge[-2:], r_edge, r_edge[:2]]
        r_edge = np.convolve(pad, k, mode="valid")
    for i, t in enumerate(T):
        row = [base[i], mid[i], top[i]]
        if fold:
            d = np.array([math.sin(t), -math.cos(t), 0.0])
            d2 = np.array([math.sin(t_edge[i]), -math.cos(t_edge[i]), 0.0])
            p3 = top[i] + d * 0.0042 + np.array([0, 0, -0.0015])                  # the sharp fold
            p5 = np.array([surf.nk[0] + d2[0] * r_edge[i], surf.nk[1] + d2[1] * r_edge[i], z_edge[i]])
            p4 = p3 + (p5 - p3) * 0.5 + d * 0.0012
            row += [p3, p4, p5]
        verts += row
    n = len(T)
    for i in range(n - 1 if gap > 0 else n):
        i2 = (i + 1) % n
        for kk in range(rows - 1):
            faces.append((i * rows + kk, i2 * rows + kk, i2 * rows + kk + 1, i * rows + kk + 1))
    ob = _finish(h, f"{h.name}_{name}", verts, faces, mat, thick=(0.0022 if fold else 0.005), subdiv=False)
    bv = ob.modifiers.new("Edge", "BEVEL")
    bv.width = 0.0006
    bv.segments = 2
    bv.limit_method = "ANGLE"
    bv.angle_limit = math.radians(50)
    return ob


def _band_fac(nt, rest, axis, centre, width, edge=0.0015):
    """Shader: 1 inside a band |coord - centre| < width/2 on one rest-space axis, 0 outside (crisp, not per-vertex)."""
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(rest, sep.inputs[0])
    sub = nt.nodes.new("ShaderNodeMath")
    sub.operation = "SUBTRACT"
    nt.links.new(sep.outputs["XYZ".index(axis)], sub.inputs[0])
    sub.inputs[1].default_value = centre
    ab = nt.nodes.new("ShaderNodeMath")
    ab.operation = "ABSOLUTE"
    nt.links.new(sub.outputs[0], ab.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = width / 2 - edge
    mr.inputs["From Max"].default_value = width / 2 + edge
    mr.inputs["To Min"].default_value = 1.0
    mr.inputs["To Max"].default_value = 0.0
    nt.links.new(ab.outputs[0], mr.inputs["Value"])
    return mr.outputs["Result"]


def paint_bands(ob, bands, colour, rough=None):
    """Bands of a second colour on a garment, placed in REST space (they stay put when the body moves).
    bands: list of (axis, centre, width) or (axis, centre, width, (axis2, lo, hi)) to limit a band on another axis."""
    me = ob.data
    if "rest" not in me.attributes:
        at = me.attributes.new("rest", "FLOAT_VECTOR", "POINT")
        mw = ob.matrix_world
        at.data.foreach_set("vector", np.array([tuple(mw @ v.co) for v in me.vertices], dtype=np.float32).ravel())
    mat = ob.data.materials[0].copy()
    ob.data.materials[0] = mat
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    an = nt.nodes.new("ShaderNodeAttribute")
    an.attribute_name = "rest"
    rest = an.outputs["Vector"]
    fac = None
    for bd in bands:
        f = _band_fac(nt, rest, bd[0], bd[1], bd[2])
        if len(bd) > 3:
            ax2, lo, hi = bd[3]
            g = _band_fac(nt, rest, ax2, (lo + hi) / 2, hi - lo)
            mu = nt.nodes.new("ShaderNodeMath")
            mu.operation = "MULTIPLY"
            nt.links.new(f, mu.inputs[0])
            nt.links.new(g, mu.inputs[1])
            f = mu.outputs[0]
        if fac is None:
            fac = f
        else:
            mx = nt.nodes.new("ShaderNodeMath")
            mx.operation = "MAXIMUM"
            nt.links.new(fac, mx.inputs[0])
            nt.links.new(f, mx.inputs[1])
            fac = mx.outputs[0]
    _, mfac, A, B, res = M.mix_rgb(nt)
    base = b.inputs["Base Color"]
    if base.is_linked:
        nt.links.new(base.links[0].from_socket, A)
    else:
        A.default_value = base.default_value
    B.default_value = M.hex_lin(colour)
    nt.links.new(fac, mfac)
    nt.links.new(res, base)
    if rough is not None and not b.inputs["Roughness"].is_linked:
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value = b.inputs["Roughness"].default_value
        mr.inputs["To Max"].default_value = rough
        nt.links.new(fac, mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], b.inputs["Roughness"])
    return mat


def dress(h):
    """Put the job's parts on a person who was built with a look and a job."""
    job = h.job
    if job not in OUTFITS or not (h.clothes or {}).get("shirt"):
        return {}
    o = OUTFITS[job]["outfit"]
    parts = OUTFITS[job]["parts"]
    surf = Surf(h)
    nk, sh_z = surf.nk, surf.sh_z
    j = h.joints
    hip_z = (j["joint-l-upper-leg"][2] + j["joint-pelvis"][2]) / 2
    hem = hip_z + 0.11 - o.get("hem", 0.12)
    neck = o.get("neck", "crew")
    zf = _neckline(surf, 0.0, neck)                 # the front of the neck opening
    made = {}
    shirt = h.clothes["shirt"]
    cloth = lambda key, col, **kw: h._cloth_mat(key, col, **kw)

    if "placket" in parts:                           # the buttoned front: a folded band and its buttons
        made["placket"] = strip(h, surf, "Placket", [(0.0, zf - 0.004), (0.0, hem + 0.03)], 0.03,
                                cloth("placket", o["shirt"]), off=0.0005, thick=0.0024)
        bm_ = M.plastic(f"{h.name}_button", _shade(o["shirt"], 0.8),
                        roughness=0.35, coat=0.3)
        made["buttons"] = []
        z = zf - 0.04
        while z > hem + 0.06:
            p, n = surf.cyl(0.0, z, 0.0036)
            made["buttons"].append(disc(h, f"Button{len(made['buttons'])}", p, n, 0.0058, 0.0022, bm_))
            z -= 0.075
    if "collar" in parts:
        gap = 0.085 if "tie" in parts else 0.21
        made["collar"] = collar(h, surf, cloth("collar", o["shirt"]), neck=neck, gap=gap,
                                over=(0.026 if "vest" in parts else 0.0))      # the leaf lies ON a vest, not in it
    if "stand_collar" in parts:
        made["collar"] = collar(h, surf, cloth("collar", "#14161B", rough=0.6), neck=neck, gap=0.0, stand=0.03,
                                fold=False, name="StandCollar")
    if "tie" in parts:
        tm = cloth("tie", "#14171E", rough=0.5, sheen=0.5)
        made["tie"] = strip(h, surf, "Tie", [(0.0, zf - 0.03), (0.0, hem + 0.2), (0.0, hem + 0.15)], 0.05, tm,
                            off=0.0045, thick=0.004, widths=[0.03, 0.04, 0.056, 0.066, 0.004])
        made["knot"] = strip(h, surf, "TieKnot", [(0.0, zf + 0.004), (0.0, zf - 0.036)], 0.04, tm, off=0.008,
                             thick=0.011, widths=[0.046, 0.04, 0.03], cloth=False)
    if "epaulettes" in parts:
        em = cloth("epaulette", "#141A2C", rough=0.6)
        gold = M.plastic(f"{h.name}_gold", "#E3B23C", roughness=0.35, coat=0.2)
        made["epaulettes"] = []
        for s in ("l", "r"):
            sx = 1.0 if surf.sh[s][0] > 0 else -1.0
            a = np.array([nk[0] + sx * 0.088, nk[1] + 0.004, sh_z + 0.12])
            b = np.array([surf.sh[s][0] - sx * 0.022, surf.sh[s][1] + 0.004, sh_z + 0.12])
            made["epaulettes"].append(strip(h, surf, f"Epaulette_{s}", [a, b], 0.046, em, off=0.003, thick=0.005,
                                            mode="near", step=0.01, side_hint=(0, 1, 0)))
            for k, f in enumerate((0.3, 0.48, 0.66, 0.84)):
                c = a + (b - a) * f
                made["epaulettes"].append(strip(h, surf, f"Bar_{s}{k}", [c + np.array([0, -0.024, 0]),
                                                                        c + np.array([0, 0.024, 0])], 0.0085, gold,
                                                off=0.0085, thick=0.0016, mode="near", step=0.008,
                                                side_hint=(1, 0, 0)))
    if "vest" in parts:
        made["vest"] = _vest(h, surf, hem)
    if "belt" in parts:
        zb = hip_z + 0.11 + 0.0
        ring = [(-math.pi + 0.001 + k * (2 * math.pi - 0.002) / 12, zb) for k in range(13)]
        made["belt"] = strip(h, surf, "Belt", ring, 0.034, M.plastic(f"{h.name}_belt", "#17191E", roughness=0.45),
                             off=0.0015, thick=0.004)
        p, n = surf.cyl(0.0, zb, 0.0055)
        made["buckle"] = strip(h, surf, "Buckle", [(-0.11, zb), (0.11, zb)], 0.04,
                               M.plastic(f"{h.name}_buckle", "#C9B26A", roughness=0.3, coat=0.3), off=0.0058,
                               thick=0.003, step=0.02)
    if "pocket" in parts:
        pm = cloth("pocket", _shade(o["shirt"], 0.93))
        zc = sh_z - 0.13
        made["pocket"] = strip(h, surf, "Pocket", [(0.36, zc), (0.36, zc - 0.085)], 0.085, pm, off=0.0004,
                               thick=0.0022)
    if "stethoscope" in parts:
        made["stethoscope"] = _stethoscope(h, surf, zf)
    if "lanyard" in parts:
        made["lanyard"] = _lanyard(h, surf, zf)
    if "straps" in parts:
        sm = cloth("strap", "#2C3850", rough=0.65)
        made["straps"] = []
        for s in ("l", "r"):
            sx = 1.0 if surf.sh[s][0] > 0 else -1.0
            x = nk[0] + sx * 0.105
            # down the chest, then out to the side and under the arm, where a backpack strap really goes
            # (2026-12-30: the strap ended at the ribs, "straps with no bag". It now runs down to the waist.)
            pts = [np.array([x + sx * 0.15, nk[1] + 0.02, sh_z - 0.33]), np.array([x + sx * 0.10, nk[1] - 0.3, sh_z - 0.31]),
                   np.array([x + sx * 0.035, nk[1] - 0.3, sh_z - 0.24]), np.array([x + sx * 0.012, nk[1] - 0.3, sh_z - 0.16]),
                   np.array([x, nk[1] - 0.3, sh_z - 0.08]),
                   np.array([x, nk[1] - 0.12, sh_z + 0.02]),
                   np.array([x - sx * 0.004, nk[1] - 0.04, sh_z + 0.12]), np.array([x - sx * 0.004, nk[1] + 0.05, sh_z + 0.12]),
                   np.array([x, nk[1] + 0.14, sh_z + 0.02]),
                   np.array([x, nk[1] + 0.3, sh_z - 0.07]), np.array([x + sx * 0.01, nk[1] + 0.3, sh_z - 0.2])]
            made["straps"].append(strip(h, surf, f"Strap_{s}", pts, 0.036, sm, off=0.002, thick=0.006, mode="near",
                                        step=0.014, side_hint=(1, 0, 0)))
    if "straps" in parts:                            # ... and there IS a bag: a soft pack on the back, seen past the
        import bmesh                                 # shoulders and the waist from the front
        from .human import _bone_parent
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x *= 0.37
            v.co.y *= 0.17
            v.co.z *= 0.40
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=0.06, segments=6, profile=0.5, affect="EDGES")
        me = bpy.data.meshes.new(f"{h.name}_Pack")
        bm.to_mesh(me)
        bm.free()
        me.shade_smooth()
        pack = bpy.data.objects.new(f"{h.name}_Pack", me)
        h.coll.objects.link(pack)
        M.assign(pack, cloth("pack", "#33415C", rough=0.7))
        back_y = float(surf.near(np.array([nk[0], nk[1] + 0.3, sh_z - 0.15]))[0][1])
        pack.location = (float(nk[0]), back_y + 0.075, float(sh_z - 0.165))
        pack["no_subdiv"] = 1
        _bone_parent(pack, h.arm, "spine_03")
        made["pack"] = pack
    if "suit_panels" in parts:
        # a wetsuit: coloured panels down the sides and along the arms, thick seams, in the neoprene itself
        paint_bands(shirt, [("Z", sh_z - 0.075, 0.034), ("Z", sh_z - 0.118, 0.012)], "#1E88E5")
        pants = h.clothes.get("pants")
        if pants is not None:
            kz = j["joint-l-knee"][2]
            paint_bands(pants, [("Z", kz + 0.1, 0.03)], "#1E88E5")
    if "zip" in parts:
        zm = M.plastic(f"{h.name}_zip", "#B9C0C8", roughness=0.3, coat=0.2)
        made["zip"] = strip(h, surf, "Zip", [(0.0, zf + 0.02), (0.0, zf - 0.2)], 0.008, zm, off=0.001, thick=0.0025)
        p, n = surf.cyl(0.0, zf - 0.2, 0.002)
        made["zip_pull"] = strip(h, surf, "ZipPull", [(0.0, zf - 0.2), (0.0, zf - 0.232)], 0.011, zm, off=0.003,
                                 thick=0.003)
    for ob in list(_flat(made)):
        ob["htf_part"] = 1
    return made


def _flat(d):
    for v in d.values():
        if isinstance(v, (list, tuple)):
            for x in v:
                if x is not None and hasattr(x, "data"):
                    yield x
        elif v is not None and hasattr(v, "data"):
            yield v


def _vest(h, surf, hem):
    """A hi-vis vest: its own garment OVER the shirt. It is cut from a copy of the shirt (so it hangs exactly as the
    shirt hangs and moves with it), pushed outward, with bound edges and reflective bands."""
    import bmesh
    shirt = h.clothes["shirt"]
    nk, sh_z = surf.nk, surf.sh_z
    ob = shirt.copy()
    ob.data = shirt.data.copy()
    ob.name = f"{h.name}_Vest"
    h.coll.objects.link(ob)
    mw = ob.matrix_world
    P = np.array([tuple(mw @ v.co) for v in ob.data.vertices])
    x_sh = min(abs(surf.sh["l"][0] - nk[0]), abs(surf.sh["r"][0] - nk[0]))
    keep = (P[:, 2] > hem + 0.045) & (np.abs(P[:, 0] - nk[0]) < x_sh + 0.02)
    d_cut = 1.0 + (x_sh - 0.006 - np.abs(P[:, 0] - nk[0])) / 0.03          # 1.0 = on the side edge
    rel = P - nk
    th = np.arctan2(rel[:, 0], -rel[:, 1])
    rad = np.linalg.norm(rel[:, :2], axis=1)
    front = (1 + np.cos(th)) / 2
    # the neck: one round scoop, cut IN THE MATERIAL, not in the mesh. Three mesh cuts (a slot, a V, an ellipsoid with
    # snapped vertices) all followed the coarse shirt mesh and left steps and drips; reviewers called it a bib. Each
    # vertex stores how far it is from the scoop (1.0 = on the edge) and the material is clear below 1.0: a clean curve.
    c_n = nk + np.array([0.0, -0.02, 0.01])
    r_n = np.array([0.082, 0.085, 0.135])
    d_n = np.linalg.norm((P - c_n) / r_n, axis=1)
    keep &= d_n >= 0.6
    for s_ in ("l", "r"):                                  # armholes
        d = (P - (surf.sh[s_] + np.array([0.0, 0.0, -0.03]))) * np.array([1.0, 0.75, 0.62])
        keep &= np.linalg.norm(d, axis=1) > 0.066 * 0.55    # (smaller and lower: the straps reach over the shoulders)
        d_cut = np.minimum(d_cut, np.linalg.norm(d, axis=1) / 0.066)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.verts.ensure_lookup_table()
    d_cut = np.minimum(d_cut, d_n)[keep]                    # per kept vertex, in the order they stay in
    bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(~keep)[0]], context="VERTS")
    bm.to_mesh(ob.data)
    bm.free()
    mat = h._cloth_mat("vest", "#EDF020", rough=0.62, sheen=0.3)
    ob.data.materials.clear()
    ob.data.materials.append(mat)
    att = ob.data.attributes.new("cut_d", "FLOAT", "POINT")
    assert len(d_cut) == len(ob.data.vertices)
    for v in ob.data.vertices:
        att.data[v.index].value = float(d_cut[v.index])
    nt = mat.node_tree
    out_ = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    if out_.inputs["Surface"].links and not nt.nodes.get("NeckCut"):
        src = out_.inputs["Surface"].links[0].from_socket
        an = nt.nodes.new("ShaderNodeAttribute")
        an.attribute_name = "cut_d"
        gt = nt.nodes.new("ShaderNodeMath")
        gt.name = "NeckCut"
        gt.operation = "GREATER_THAN"
        gt.inputs[1].default_value = 1.0
        nt.links.new(an.outputs["Fac"], gt.inputs[0])
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(gt.outputs[0], mx.inputs[0])
        nt.links.new(tr.outputs[0], mx.inputs[1])
        nt.links.new(src, mx.inputs[2])
        nt.links.new(mx.outputs[0], out_.inputs["Surface"])
    for md in ob.modifiers:
        if md.type == "SOLIDIFY":
            md.thickness = 0.006
    dp = ob.modifiers.new("OverShirt", "DISPLACE")
    dp.strength = 0.019
    dp.mid_level = 0.0
    try:
        with bpy.context.temp_override(object=ob):
            bpy.ops.object.modifier_move_to_index(modifier="OverShirt", index=1)
    except Exception as e:                                 # noqa
        print("[wardrobe] vest order:", e)
    zc = sh_z - 0.2
    paint_bands(ob, [("Z", zc - 0.07, 0.042), ("Z", zc - 0.16, 0.042),
                     ("X", nk[0] + 0.098, 0.028, ("Z", zc - 0.05, zc + 0.4)),
                     ("X", nk[0] - 0.098, 0.028, ("Z", zc - 0.05, zc + 0.4))], "#C9CFD6", rough=0.3)
    return ob


def _stethoscope(h, surf, zf):
    nk, sh_z = surf.nk, surf.sh_z
    rub = M.rubber(f"{h.name}_steth", "#20242C")
    steel = M.plastic(f"{h.name}_steel", "#C9CED4", roughness=0.18, coat=0.4)
    zb = nk[2] + 0.012
    out = []
    # round the back of the neck, over both shoulders, down the chest
    path = [(-0.42, zf - 0.13), (-0.5, zf - 0.03), (-0.95, nk[2] - 0.02), (-1.7, zb), (math.pi, zb + 0.006)]
    path = path + [(2 * math.pi - a, z) for a, z in reversed(path[:-1])]
    path = [(a if a <= math.pi else a, z) for a, z in path]
    # the angle must run on continuously through pi
    cont = [(-0.42, zf - 0.13), (-0.5, zf - 0.03), (-0.95, nk[2] - 0.02), (-1.7, zb), (-math.pi, zb + 0.006),
            (-2 * math.pi + 1.7, zb), (-2 * math.pi + 0.95, nk[2] - 0.02), (-2 * math.pi + 0.5, zf - 0.03),
            (-2 * math.pi + 0.42, zf - 0.15)]
    ob, P, N = tube(h, surf, "StethTube", cont, 0.0048, rub, off=0.002)
    out.append(ob)
    # one end: the chest piece
    out.append(disc(h, "StethHead", P[-1] - np.array([0, 0, 0.012]) + N[-1] * 0.002, N[-1], 0.021, 0.01, steel,
                    subdiv=False))
    out.append(disc(h, "StethRing", P[-1] - np.array([0, 0, 0.012]) + N[-1] * 0.012, N[-1], 0.014, 0.003, rub,
                    subdiv=False))
    # the other end: the two thin metal ear tubes
    a0, z0 = cont[0]
    for k, da in enumerate((-0.09, 0.09)):
        ob2, P2, _ = tube(h, surf, f"StethEar{k}", [(a0, z0 + 0.004), (a0 + da * 0.6, z0 - 0.04), (a0 + da, z0 - 0.085)],
                          0.0026, steel, off=0.003, segs=6)
        out.append(ob2)
        p, n = surf.cyl(a0 + da, z0 - 0.09, 0.004)
        out.append(disc(h, f"StethTip{k}", p, n, 0.0062, 0.008, rub, segs=10, subdiv=True))
    return out


def _lanyard(h, surf, zf):
    nk = surf.nk
    lm = h._cloth_mat("lanyard", "#E2475B", rough=0.55, sheen=0.4)
    zb = nk[2] + 0.004
    zc = zf - 0.2
    cont = [(-0.02, zc), (-0.3, zf - 0.07), (-0.8, nk[2] - 0.03), (-1.7, zb), (-math.pi, zb + 0.004),
            (-2 * math.pi + 1.7, zb), (-2 * math.pi + 0.8, nk[2] - 0.03), (-2 * math.pi + 0.3, zf - 0.07),
            (-2 * math.pi + 0.02, zc)]
    out = [strip(h, surf, "Lanyard", cont, 0.011, lm, off=0.001, thick=0.0018)]
    # the card: a small hard plate with a coloured header
    p, n = surf.cyl(0.0, zc - 0.05, 0.004)
    card = M.plastic(f"{h.name}_card", "#F4F5F7", roughness=0.4, coat=0.2)
    head = M.plastic(f"{h.name}_cardhead", "#2F6FDB", roughness=0.4, coat=0.2)
    out.append(strip(h, surf, "Card", [(0.0, zc - 0.012), (0.0, zc - 0.098)], 0.06, card, off=0.004, thick=0.0022,
                     step=0.03))
    out.append(strip(h, surf, "CardHead", [(0.0, zc - 0.014), (0.0, zc - 0.034)], 0.06, head, off=0.0056,
                     thick=0.0016, step=0.02))
    out.append(strip(h, surf, "CardClip", [(0.0, zc + 0.004), (0.0, zc - 0.016)], 0.014,
                     M.plastic(f"{h.name}_clip", "#B9C0C8", roughness=0.3), off=0.004, thick=0.003, step=0.02))
    return out
