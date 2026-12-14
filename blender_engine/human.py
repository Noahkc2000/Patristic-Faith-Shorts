"""CC0 3D people for the explainer pipeline — our own loader for the MakeHuman DATA (no MakeHuman/MPFB code is run).

    from blender_engine.human import Human
    h = Human("Dan", gender=1.0, age=0.5, muscle=0.55, weight=0.45, height=0.6, skin="skin_tan",
              hair="short", hair_color="#2A1E17", outfit=dict(shirt="#2F6FE0", pants="#2B2E33", shoes="#1E1F22"))
    h.pose(1, "idle");  h.pose(24, "shock", ease="backOut")
    h.face(20, "surprise");  h.blinks(1, 120);  h.look(1, (0, -2, 1.6))
    h.breathe(1, 120)

What it builds (all CC0 data from assets/models/makehuman_cc0, fetched by tools/get_human_assets.sh):
  body   — the MakeHuman base mesh shaped by the macro targets (gender/age/muscle/weight/height/proportions/ancestry),
           extra face targets for a UNIQUE face per character, subdivision, SSS skin with lips + nails from CC0 masks
  face   — 34 FACS-style expression units as shape keys (blended by ancestry) + named expressions (smile, surprise …)
  eyes   — high-res eyeballs (sclera, iris, pupil, glossy cornea) that look at a target; blinks
  teeth + tongue — from the base-mesh helpers, follow the mouth shape keys
  rig    — the 53-bone game-engine skeleton with CC0 skin weights; named body poses
  hair / eyebrows / clothes — built FROM the body's own faces (so they bend with every pose and expression):
           hair styles: bald, buzz, short, side_part, long_bob, bun; clothes: tshirt / longsleeve / tank + pants / shorts +
           shoes; covered skin is masked away so nothing pokes through.
Coordinates: metres, Z up, feet on z=0, the person faces −Y (toward the default camera).
"""
from __future__ import annotations

import functools
import gzip
import json
import math
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

from . import materials as M
from .camera_and_motion import ease
from .core import MODELS, hex_lin, link, log

DATA = Path(MODELS) / "makehuman_cc0"
BODY_END = 13380          # vertices 0..13379 are the body; the rest are helpers (teeth, eyes, joints, clothes guides)


# ---------------------------------------------------------------------------------------------------------- data I/O
def _mh2bl(a):
    """MakeHuman (decimetres, Y up, faces +Z) → Blender (metres, Z up, faces −Y)."""
    a = np.asarray(a, dtype=np.float64)
    return np.stack([a[..., 0], -a[..., 2], a[..., 1]], axis=-1) * 0.1


@functools.lru_cache(maxsize=1)
def _base():
    v, vt, faces, fuv, fgroup = [], [], [], [], []
    group = None
    with open(DATA / "3dobjs" / "base.obj") as fh:
        for line in fh:
            if line.startswith("v "):
                v.append([float(x) for x in line.split()[1:4]])
            elif line.startswith("vt "):
                vt.append([float(x) for x in line.split()[1:3]])
            elif line.startswith("g "):
                group = line.split()[1]
            elif line.startswith("f "):
                ids, uvs = [], []
                for tok in line.split()[1:]:
                    p = tok.split("/")
                    ids.append(int(p[0]) - 1)
                    uvs.append(int(p[1]) - 1 if len(p) > 1 and p[1] else -1)
                faces.append(ids)
                fuv.append(uvs)
                fgroup.append(group)
    groups = json.loads((DATA / "mesh_metadata" / "basemesh_vertex_groups.json").read_text())
    return _mh2bl(v), np.array(vt), faces, fuv, fgroup, groups


@functools.lru_cache(maxsize=4096)
def _target(rel: str):
    """A .target.gz file → (indices int array, offsets (n,3) in Blender space)."""
    p = DATA / "targets" / rel
    if not p.exists():
        return None
    idx, off = [], []
    with gzip.open(p, "rt") as fh:
        for line in fh:
            s = line.split()
            if len(s) == 4 and not line.startswith("#"):
                idx.append(int(s[0]))
                off.append([float(s[1]), float(s[2]), float(s[3])])
    if not idx:            # e.g. the 'average' universal targets are empty on purpose (no change from the base)
        return None
    return np.array(idx, dtype=np.int64), _mh2bl(off)


def _group_indices(groups, name):
    out = []
    for a, b in groups.get(name, []):
        out.extend(range(a, b + 1))
    return np.array(out, dtype=np.int64)


# --------------------------------------------------------------------------------------------- MakeHuman macro maths
def _piece(x, stops):
    """Piecewise-linear weights between named stops [(value, name), …] (MakeHuman macro modifier behaviour)."""
    out = {n: 0.0 for _, n in stops}
    x = min(max(x, stops[0][0]), stops[-1][0])
    for (a, na), (b, nb) in zip(stops, stops[1:]):
        if a <= x <= b:
            t = 0 if b == a else (x - a) / (b - a)
            out[na] += 1 - t
            out[nb] += t
            break
    return out


def macro_weights(gender=0.5, age=0.5, muscle=0.5, weight=0.5, height=0.5, proportions=0.5,
                  african=1 / 3, asian=1 / 3, caucasian=1 / 3):
    """Return {target_rel_path: weight}. age: 0 = 1 yr, 0.1875 = 11 yrs, 0.5 = 25 yrs, 1 = 90 yrs."""
    g = {"female": 1 - gender, "male": gender}
    a = _piece(age, [(0.0, "baby"), (0.1875, "child"), (0.5, "young"), (1.0, "old")])
    mu = _piece(muscle, [(0.0, "minmuscle"), (0.5, "averagemuscle"), (1.0, "maxmuscle")])
    we = _piece(weight, [(0.0, "minweight"), (0.5, "averageweight"), (1.0, "maxweight")])
    tot = african + asian + caucasian
    race = {"african": african / tot, "asian": asian / tot, "caucasian": caucasian / tot}
    w = {}
    for gn, gw in g.items():
        for an, aw in a.items():
            if gw * aw < 1e-6:
                continue
            for rn, rw in race.items():
                if rw > 1e-6:
                    w[f"macrodetails/{rn}-{gn}-{an}.target.gz"] = gw * aw * rw
            for mn, mw in mu.items():
                for wn, ww in we.items():
                    k = gw * aw * mw * ww
                    if k < 1e-6:
                        continue
                    w[f"macrodetails/universal-{gn}-{an}-{mn}-{wn}.target.gz"] = k
                    if abs(height - 0.5) > 1e-3:
                        hn = "maxheight" if height > 0.5 else "minheight"
                        w[f"macrodetails/height/{gn}-{an}-{mn}-{wn}-{hn}.target.gz"] = k * abs(height - 0.5) * 2
                    if abs(proportions - 0.5) > 1e-3:
                        pn = "idealproportions" if proportions > 0.5 else "uncommonproportions"
                        w[f"macrodetails/proportions/{gn}-{an}-{mn}-{wn}-{pn}.target.gz"] = k * abs(proportions - 0.5) * 2
    return w


# ------------------------------------------------------------------------------------------------- expressions + poses
UNITS = ["eye-left-closure", "eye-right-closure", "eye-left-opened-up", "eye-right-opened-up", "eye-left-slit",
         "eye-right-slit", "eyebrows-left-down", "eyebrows-right-down", "eyebrows-left-up", "eyebrows-right-up",
         "eyebrows-left-inner-up", "eyebrows-right-inner-up", "eyebrows-left-extern-up", "eyebrows-right-extern-up",
         "mouth-open", "mouth-compression", "mouth-corner-puller", "mouth-depression", "mouth-depression-retraction",
         "mouth-elevation", "mouth-eversion", "mouth-parling", "mouth-part-later", "mouth-protusion", "mouth-pursing",
         "mouth-retraction", "mouth-upward-retraction", "neck-platysma", "nose-compression", "nose-depression",
         "nose-left-dilatation", "nose-right-dilatation", "nose-left-elevation", "nose-right-elevation"]


def _both(name, v):
    return {name.replace("*", "left"): v, name.replace("*", "right"): v}


# Named faces = weights on the units (symmetric unless noted). Tuned on full-size close-ups (see SKILL references).
EXPRESSIONS = {
    "neutral": {},
    "smile": {"mouth-corner-puller": 0.65, **_both("eye-*-slit", 0.18), "mouth-upward-retraction": 0.1},
    "big_smile": {"mouth-corner-puller": 0.95, "mouth-open": 0.22, "mouth-retraction": 0.2, **_both("eye-*-slit", 0.32)},
    "surprise": {"mouth-open": 0.55, **_both("eyebrows-*-up", 0.9), **_both("eye-*-opened-up", 0.65)},
    "shock": {"mouth-open": 0.85, "mouth-retraction": 0.15, **_both("eyebrows-*-up", 1.0), **_both("eye-*-opened-up", 0.9),
              "neck-platysma": 0.4},
    "fear": {"mouth-open": 0.3, "mouth-retraction": 0.55, **_both("eyebrows-*-inner-up", 0.9), **_both("eye-*-opened-up", 0.6),
             "neck-platysma": 0.55},
    "pain": {"mouth-retraction": 0.65, "mouth-open": 0.18, **_both("eye-*-slit", 0.7), **_both("eyebrows-*-down", 0.65),
             "nose-compression": 0.5, **_both("nose-*-elevation", 0.4)},
    "disgust": {**_both("nose-*-elevation", 0.8), "mouth-upward-retraction": 0.6, **_both("eyebrows-*-down", 0.5),
                **_both("eye-*-slit", 0.35)},
    "sad": {"mouth-depression": 0.6, **_both("eyebrows-*-inner-up", 0.75), **_both("eye-*-slit", 0.2)},
    "angry": {**_both("eyebrows-*-down", 0.95), "mouth-compression": 0.6, **_both("nose-*-dilatation", 0.5),
              **_both("eye-*-slit", 0.15)},
    "thinking": {"mouth-pursing": 0.25, "eyebrows-left-up": 0.55, "eyebrows-right-down": 0.3, "eye-right-slit": 0.25},
    "worried": {**_both("eyebrows-*-inner-up", 0.6), "mouth-compression": 0.3, "mouth-depression": 0.2},
    "determined": {**_both("eyebrows-*-down", 0.45), "mouth-compression": 0.45, **_both("eye-*-slit", 0.12)},
    "blink": {**_both("eye-*-closure", 1.0)},
    "eyes_closed": {**_both("eye-*-closure", 1.0)},
    "squint": {**_both("eye-*-slit", 0.6), "nose-compression": 0.2},
    # visemes (simple talking): A/E open, O round, M closed-pressed, F lip tuck
    "v_A": {"mouth-open": 0.5}, "v_E": {"mouth-open": 0.25, "mouth-retraction": 0.45},
    "v_O": {"mouth-open": 0.35, "mouth-pursing": 0.6}, "v_M": {"mouth-compression": 0.5},
    "v_F": {"mouth-open": 0.1, "mouth-eversion": 0.35}, "v_X": {},
}

# Body poses are written as DIRECTIONS, measured on the rig (2026-12-14): the CC0 rest pose has the arms out ~45° and
# angled forward, so fixed axis angles were fragile (the first 'idle' raised the arms to a T). Each limb entry gives the
# direction the bone should POINT in character space (out = away from the body's midline, fwd = toward the camera / the
# way the person faces, up), written once for the LEFT side and mirrored for the right unless an "_r" entry is given.
# Spine/neck/head entries are small extra rotations: (axis, degrees) about the armature axes, +X = bend forward,
# +Y = tilt toward the character's left shoulder, +Z = turn toward the character's left.
# curl = finger curl 0 (flat) … 1 (fist); relaxed hands ≈ 0.35.
POSES = {
    "apose": {"curl": 0.0},
    "idle": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1), "curl": 0.35},
    "idle_b": {"upperarm": (0.11, -0.02, -1), "lowerarm": (0.09, 0.22, -1), "hand": (0.06, 0.26, -1), "curl": 0.4,
               "pelvis": [("Y", 2)], "spine_02": [("Y", -1.5)], "head": [("Y", 2), ("Z", 4)]},
    "hands_hips": {"upperarm": (0.72, -0.12, -0.68), "lowerarm": (-0.72, 0.3, -0.36), "hand": (-0.6, 0.2, -0.6),
                   "curl": 0.55},
    "point_forward": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
                      "upperarm_r": (0.12, 1, 0.12), "lowerarm_r": (0.05, 1, 0.1), "hand_r": (0.0, 1, 0.08),
                      "curl": 0.35, "curl_r": 0.8, "point_r": True, "spine_03": [("Z", -6)]},
    "shrug": {"upperarm": (0.32, 0.12, -0.94), "lowerarm": (0.58, 0.8, 0.12), "hand": (0.75, 0.62, 0.15), "curl": 0.15,
              "clavicle_lift": 9, "head": [("Y", 6)]},
    "shock": {"upperarm": (0.42, 0.32, -0.85), "lowerarm": (0.2, 0.55, 0.8), "hand": (0.12, 0.35, 0.93), "curl": 0.1,
              "spine_03": [("X", -5)], "head": [("X", -7)]},
    "hand_chest": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
                   "upperarm_r": (0.18, 0.3, -0.94), "lowerarm_r": (-0.86, 0.42, 0.3), "hand_r": (-0.9, 0.3, 0.3),
                   "curl": 0.35, "curl_r": 0.15},
    "think": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
              "upperarm_r": (0.14, 0.42, -0.9), "lowerarm_r": (-0.32, 0.3, 0.9), "hand_r": (-0.2, 0.2, 0.96),
              "curl": 0.35, "curl_r": 0.7, "head": [("X", 4), ("Y", -5)]},
    "present": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
                "upperarm_r": (0.42, 0.38, -0.82), "lowerarm_r": (0.6, 0.78, 0.05), "hand_r": (0.7, 0.7, 0.1),
                "curl": 0.35, "curl_r": 0.1, "head": [("Z", -8)]},
    "wave": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
             "upperarm_r": (0.88, 0.12, 0.32), "lowerarm_r": (0.16, 0.12, 1), "hand_r": (0.1, 0.05, 1),
             "curl": 0.35, "curl_r": 0.05},
    "arms_up": {"upperarm": (0.42, 0.12, 0.9), "lowerarm": (0.3, 0.12, 0.95), "hand": (0.25, 0.1, 0.96), "curl": 0.1,
                "head": [("X", -6)]},
    "lean_in": {"upperarm": (0.12, 0.12, -1), "lowerarm": (0.05, 0.3, -1), "hand": (0.04, 0.3, -1), "curl": 0.35,
                "spine_01": [("X", 5)], "spine_03": [("X", 6)], "head": [("X", 4)]},
    "slump": {"upperarm": (0.1, 0.12, -1), "lowerarm": (0.05, 0.2, -1), "hand": (0.03, 0.2, -1), "curl": 0.45,
              "spine_02": [("X", 8)], "spine_03": [("X", 8)], "neck_01": [("X", 8)], "head": [("X", 10)],
              "clavicle_lift": -5},
}
LIMBS = ("upperarm", "lowerarm", "hand", "thigh", "calf", "foot")
FINGERS = ("thumb", "index", "middle", "ring", "pinky")

HAIR_STYLES = ("bald", "buzz", "short", "side_part", "long_bob", "bun")


# -------------------------------------------------------------------------------------------------------------- Human
class Human:
    def __init__(self, name="Person", gender=0.5, age=0.5, muscle=0.5, weight=0.5, height=0.5, proportions=0.6,
                 ancestry=(1 / 3, 1 / 3, 1 / 3), face=None, seed=0, skin="skin_light", lip="#C46A6A",
                 eye_color="#4A6B3A", hair="short", hair_color="#2A1E17", brows=True, outfit=None, loc=(0, 0, 0),
                 subdiv=1):
        if not (DATA / "3dobjs" / "base.obj").exists():
            raise FileNotFoundError("CC0 human data missing → run: bash tools/get_human_assets.sh")
        self.name = name
        v0, vt, faces, fuv, fgroup, groups = _base()
        self.groups = groups
        af, as_, ca = ancestry
        # ---- shape: macro targets + a unique face (seeded small offsets on face targets)
        w = macro_weights(gender, age, muscle, weight, height, proportions, af, as_, ca)
        w.update(self._face_targets(face, seed))
        V = v0.copy()
        for rel, k in w.items():
            t = _target(rel)
            if t is None or abs(k) < 1e-6:
                continue
            V[t[0]] += t[1] * k
        ground = V[_group_indices(groups, "joint-ground")].mean(axis=0)
        V[:, 2] -= ground[2]
        V[:, 0] -= ground[0]
        V[:, 1] -= ground[1]
        self.V = V
        self.ancestry = {"african": af, "asian": as_, "caucasian": ca}
        self.joints = {g: V[_group_indices(groups, g)].mean(axis=0) for g in groups if g.startswith("joint-")}
        # ---- objects
        self.coll = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(self.coll)
        body_faces = [i for i, f in enumerate(faces) if max(faces[i]) < BODY_END and fgroup[i] == "body"]
        self.body = self._mesh(f"{name}_Body", range(0, BODY_END), [faces[i] for i in body_faces],
                               [fuv[i] for i in body_faces], vt)
        self.parts = {"body": self.body}
        for part, mat in (("helper-upper-teeth", "teeth"), ("helper-lower-teeth", "teeth"), ("helper-tongue", "tongue"),
                          ("helper-l-eyelashes-2", "lash"), ("helper-r-eyelashes-2", "lash")):
            ids = _group_indices(groups, part)
            fi = [i for i, f in enumerate(faces) if fgroup[i] == part]
            if len(ids) and fi:
                ob = self._mesh(f"{name}_{part.split('-', 1)[1]}", ids, [faces[i] for i in fi], None, None)
                self.parts[part] = ob
        self._unit_keys()
        self.arm = self._rig()
        self._skin_weights()
        self._materials(skin, lip)
        self._eyes(eye_color)
        self.hair = self._hair(hair, hair_color) if hair and hair != "bald" else None
        self.brows = self._brows(hair_color) if brows else None
        self.clothes = self._outfit(outfit or {})
        for ob in self.coll.objects:
            if ob.type == "MESH" and subdiv and ob not in (self.eye_l, self.eye_r, self.cornea_l, self.cornea_r):
                s = ob.modifiers.new("Subdiv", "SUBSURF")
                s.levels = 0
                s.render_levels = subdiv
        self.arm.location = loc
        self._pose_cache = {}
        log(f"human '{name}' built: {len(self.body.data.vertices)} body verts, "
            f"{len(self.body.data.shape_keys.key_blocks) - 1} face units")

    # ---------------------------------------------------------------- build helpers
    def _face_targets(self, face, seed):
        """A unique face: explicit {'nose/nose-scale-horiz-incr': 0.4, …} plus small seeded variety."""
        # house style: slightly larger eyes read better at phone size (applied to everyone, before the seeded variety)
        # + smooth, non-anatomical chests (all-ages explainer look; under knit shirts the point showed through)
        out = {"eyes/l-eye-scale-incr": 0.35, "eyes/r-eye-scale-incr": 0.35, "breast/breast-point-decr": 1.0}
        out.update(face or {})
        if seed:
            rng = np.random.default_rng(seed)
            # (paths that move together — left/right always share one value so faces stay symmetric, amount range)
            pool = [(("nose/nose-scale-horiz-incr",), -0.3, 0.5), (("nose/nose-scale-vert-incr",), -0.3, 0.5),
                    (("nose/nose-hump-incr",), -0.2, 0.6), (("nose/nose-point-width-incr",), -0.3, 0.5),
                    (("nose/nose-nostrils-width-incr",), -0.3, 0.4), (("chin/chin-width-incr",), -0.3, 0.5),
                    (("chin/chin-prominent-incr",), -0.3, 0.5), (("chin/chin-height-incr",), -0.3, 0.4),
                    (("head/head-scale-horiz-incr",), -0.2, 0.3), (("head/head-square",), 0.0, 0.5),
                    (("head/head-oval",), 0.0, 0.5), (("mouth/mouth-scale-horiz-incr",), -0.3, 0.4),
                    (("mouth/mouth-lowerlip-volume-incr",), -0.2, 0.5), (("mouth/mouth-upperlip-volume-incr",), -0.2, 0.4),
                    (("ears/l-ear-scale-incr", "ears/r-ear-scale-incr"), -0.3, 0.4),
                    (("ears/l-ear-flap-incr", "ears/r-ear-flap-incr"), -0.2, 0.4),
                    (("cheek/l-cheek-bones-incr", "cheek/r-cheek-bones-incr"), -0.2, 0.5),
                    (("cheek/l-cheek-volume-incr", "cheek/r-cheek-volume-incr"), -0.3, 0.4),
                    (("eyes/l-eye-scale-incr", "eyes/r-eye-scale-incr"), -0.2, 0.3),
                    (("eyes/l-eye-bag-incr", "eyes/r-eye-bag-incr"), 0.0, 0.4),
                    (("forehead/forehead-scale-vert-incr",), -0.3, 0.4), (("neck/neck-scale-horiz-incr",), -0.2, 0.4)]
            for paths, lo, hi in pool:
                v = float(rng.uniform(lo, hi))
                for p in paths:
                    if (DATA / "targets" / (p + ".target.gz")).exists() and p not in (face or {}):
                        out[p] = out.get(p, 0.0) + v
        return {k + ("" if k.endswith(".gz") else ".target.gz"): v for k, v in out.items()}

    def _mesh(self, name, vids, faces, fuv, vt):
        vids = np.asarray(list(vids))
        remap = {int(v): i for i, v in enumerate(vids)}
        verts = self.V[vids]
        fl = [[remap[i] for i in f] for f in faces]
        me = bpy.data.meshes.new(name)
        me.from_pydata(verts.tolist(), [], fl)
        if fuv is not None and vt is not None and len(vt):
            uv = me.uv_layers.new(name="UVMap")
            k = 0
            for poly, fu in zip(me.polygons, fuv):
                for li, ui in zip(poly.loop_indices, fu):
                    uv.data[li].uv = vt[ui] if ui >= 0 else (0, 0)
                k += 1
        me.validate(clean_customdata=False)
        for p in me.polygons:
            p.use_smooth = True
        ob = bpy.data.objects.new(name, me)
        self.coll.objects.link(ob)
        ob["mh_ids"] = vids.tolist()
        return ob

    def _unit_keys(self):
        """34 face units as shape keys on body, teeth and tongue (blended across ancestries like MakeHuman)."""
        objs = [o for k, o in self.parts.items()]
        for ob in objs:
            ob.shape_key_add(name="Basis", from_mix=False)
        for u in UNITS:
            acc = {}
            for race, rw in self.ancestry.items():
                if rw < 1e-6:
                    continue
                t = _target(f"expression/units/{race}/{u}.target.gz")
                if t is None:
                    continue
                for i, d in zip(t[0], t[1]):
                    acc[int(i)] = acc.get(int(i), 0) + d * rw
            for ob in objs:
                ids = ob["mh_ids"]
                lookup = {v: i for i, v in enumerate(ids)}
                kb = ob.shape_key_add(name=u, from_mix=False)
                for gi, d in acc.items():
                    li = lookup.get(gi)
                    if li is not None:
                        kb.data[li].co = Vector(kb.data[li].co) + Vector(d)
                kb.slider_min, kb.slider_max = -1.0, 1.5
                kb.value = 0.0     # bpy 5.2: a new key starts at 1.0 (all 34 units fully on = eyes shut, mouth open)

    def _rig(self):
        rig = json.loads((DATA / "rigs" / "standard" / "rig.game_engine.json").read_text())
        arm = bpy.data.armatures.new(f"{self.name}_Rig")
        ob = bpy.data.objects.new(f"{self.name}_Rig", arm)
        self.coll.objects.link(ob)
        arm.display_type = "STICK"

        def pos(spec):
            if spec["strategy"] == "CUBE" and spec["cube_name"] in self.joints:
                return Vector(self.joints[spec["cube_name"]])
            if spec["strategy"] == "MEAN":
                return Vector(self.V[spec["vertex_indices"]].mean(axis=0))
            return Vector(spec["default_position"])

        with bpy.context.temp_override(active_object=ob, object=ob, selected_objects=[ob]):
            bpy.context.view_layer.objects.active = ob
            bpy.ops.object.mode_set(mode="EDIT")
            ebs = {}
            for name, b in rig.items():
                eb = arm.edit_bones.new(name)
                eb.head = pos(b["head"])
                eb.tail = pos(b["tail"])
                if (eb.tail - eb.head).length < 1e-4:
                    eb.tail = eb.head + Vector((0, 0, 0.02))
                eb.roll = b.get("roll", 0.0)
                ebs[name] = eb
            for name, b in rig.items():
                if b.get("parent"):
                    ebs[name].parent = ebs[b["parent"]]
                    ebs[name].use_connect = bool(b.get("use_connect", False))
            bpy.ops.object.mode_set(mode="OBJECT")
        for pb in ob.pose.bones:
            pb.rotation_mode = "QUATERNION"
        for o in [p for p in self.parts.values()]:
            o.parent = ob
        return ob

    def _skin_weights(self):
        W = json.loads((DATA / "rigs" / "standard" / "weights.game_engine.json").read_text())["weights"]
        for ob in self.parts.values():
            lookup = {v: i for i, v in enumerate(ob["mh_ids"])}
            groups = {}
            for bone, pairs in W.items():
                for vi, wt in pairs:
                    li = lookup.get(vi)
                    if li is None:
                        continue
                    if bone not in groups:
                        groups[bone] = ob.vertex_groups.new(name=bone)
                    groups[bone].add([li], wt, "REPLACE")
            if not groups:  # helpers without weights ride the head
                g = ob.vertex_groups.new(name="head")
                g.add(list(range(len(ob.data.vertices))), 1.0, "REPLACE")
            m = ob.modifiers.new("Armature", "ARMATURE")
            m.object = self.arm
        # dominant bone per body vertex (used to cut clothes/hair regions)
        dom = np.full(BODY_END, "", dtype=object)
        best = np.zeros(BODY_END)
        for bone, pairs in W.items():
            for vi, wt in pairs:
                if vi < BODY_END and wt > best[vi]:
                    best[vi], dom[vi] = wt, bone
        self.dominant = dom

    def _materials(self, tone, lip):
        sk = M.skin(f"{self.name}_skin", tone)
        nt = sk.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        # lips + nails from the CC0 UV masks (multiply a little colour into the skin)
        base_link = bsdf.inputs["Base Color"].links[0].from_socket if bsdf.inputs["Base Color"].is_linked else None
        col = base_link
        for mask, colour, amt in (("mpfb_lips.jpg", lip, 0.55), ("mpfb_fingernails.jpg", "#F0C8BE", 0.6),
                                  ("mpfb_toenails.jpg", "#F0C8BE", 0.6)):
            p = DATA / "textures" / mask
            if not p.exists():
                continue
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = bpy.data.images.load(str(p), check_existing=True)
            tex.image.colorspace_settings.name = "Non-Color"
            _, fac, A, B, res = M.mix_rgb(nt)
            mult = nt.nodes.new("ShaderNodeMath")
            mult.operation = "MULTIPLY"
            mult.inputs[1].default_value = amt
            nt.links.new(tex.outputs["Color"], mult.inputs[0])
            nt.links.new(mult.outputs[0], fac)
            if col is not None:
                nt.links.new(col, A)
            else:
                A.default_value = bsdf.inputs["Base Color"].default_value
            B.default_value = hex_lin(colour)
            col = res
        if col is not None:
            nt.links.new(col, bsdf.inputs["Base Color"])
        M.assign(self.body, sk)
        teeth = M.tactile("teeth", "#F3EEE3", roughness=0.25, sss=0.2, coat=0.3, variation=0)
        tongue = M.tactile("tongue", "#C9585E", roughness=0.35, sss=0.4, coat=0.2, variation=0)
        lash = M.plastic("lashes", "#2A1E17", roughness=0.65, coat=0.0, spec=0.15)
        for k, ob in self.parts.items():
            if "teeth" in k:
                M.assign(ob, teeth)
            elif "tongue" in k:
                M.assign(ob, tongue)
            elif "eyelashes" in k:
                M.assign(ob, lash)

    def _eyes(self, iris_hex):
        """Eyeballs sized from the base-mesh eye helpers; front (iris) points along −Y; cornea = clear gloss shell."""
        self.look_target = bpy.data.objects.new(f"{self.name}_LookAt", None)
        self.coll.objects.link(self.look_target)
        mat = self._eye_material(iris_hex)
        cor = M.glass("cornea", tint="#FFFFFF", roughness=0.02, ior=1.376, transmission=1.0)
        out = []
        for side in ("l", "r"):
            ids = _group_indices(self.groups, f"helper-{side}-eye")
            pts = self.V[ids]
            c = pts.mean(axis=0)
            r_help = float(np.linalg.norm(pts - c, axis=1).mean())
            lid = float(np.sort(np.linalg.norm(self.V[:BODY_END] - c, axis=1))[:8].mean())
            r = min(r_help * 0.98, lid * 0.955)        # the ball sits just inside the lids (never pokes through)
            me = bpy.data.meshes.new(f"{self.name}_eye_{side}")
            import bmesh
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r)
            bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
            bm.to_mesh(me)
            bm.free()
            for p in me.polygons:
                p.use_smooth = True
            eye = bpy.data.objects.new(f"{self.name}_Eye_{side}", me)
            self.coll.objects.link(eye)
            eye.location = Vector(c)
            M.assign(eye, mat)
            cm = bpy.data.meshes.new(f"{self.name}_cornea_{side}")
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r * 1.03)
            bm.to_mesh(cm)
            bm.free()
            for p in cm.polygons:
                p.use_smooth = True
            corn = bpy.data.objects.new(f"{self.name}_Cornea_{side}", cm)
            self.coll.objects.link(corn)
            corn.parent = eye
            M.assign(corn, cor)
            corn.visible_shadow = False
            # follow the head bone, aim at the look target
            _bone_parent(eye, self.arm, "head")
            con = eye.constraints.new("DAMPED_TRACK")
            con.target = self.look_target
            con.track_axis = "TRACK_NEGATIVE_Y"
            out.append((eye, corn, c, r))
        (self.eye_l, self.cornea_l, cl, self.eye_r_radius), (self.eye_r, self.cornea_r, cr, _) = out
        self.eye_center = Vector((cl + cr) / 2)
        self.look_target.location = self.eye_center + Vector((0, -3.0, 0))

    def _eye_material(self, iris_hex):
        m, b = M._new(f"{self.name}_eye")
        nt = m.node_tree
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nrm = nt.nodes.new("ShaderNodeVectorMath")
        nrm.operation = "NORMALIZE"
        dot = nt.nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = (0, -1, 0)
        nt.links.new(tc.outputs["Object"], nrm.inputs[0])
        nt.links.new(nrm.outputs[0], dot.inputs[0])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        cr = ramp.color_ramp
        cr.interpolation = "LINEAR"
        el = cr.elements
        el[0].position, el[0].color = 0.0, hex_lin("#F4F1EC")          # sclera
        el[1].position, el[1].color = 1.0, hex_lin("#05070A")          # pupil centre
        for pos, colr in ((0.86, "#EDE6DE"), (0.875, "#20262B"),        # limbal ring
                          (0.885, iris_hex), (0.955, iris_hex), (0.962, "#0A0C0E")):
            e = cr.elements.new(pos)
            e.color = hex_lin(colr)
        nt.links.new(dot.outputs["Value"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.35
        b.inputs["Subsurface Weight"].default_value = 0.1
        return m

    # ---- derived parts: hair, brows, clothes. Clothes + brows are made from the body's own faces, so they carry the
    # same skin weights and face shape keys and bend with every pose and expression.
    def _derived(self, name, vmask, thickness, mat, smooth=0, straighten=6, offset_group=None, edit=None, taper=None,
                 rest_smooth=0):
        """New object from the body faces whose vertices are ALL in vmask.
        straighten: iterations of 1-D smoothing along the open borders — face-selected borders are staircases
                    (the first shirt had a jagged neckline); this turns them into clean hems.
        smooth:     Laplacian smoothing AFTER the armature (cloth does not show abs, nipples or toes).
        edit(co, used) → new rest positions for the garment (e.g. straight trouser legs); the same offset is added
                    to every shape key, so expressions still work.
        taper(co) → bool per garment vertex: borders where the cloth should thin down ONTO the skin over 3 rings
                    (collar, sleeve ends) instead of standing off it with a dark gap."""
        import bmesh
        body = self.body
        keep = [p for p in body.data.polygons if all(vmask[v] for v in p.vertices)]
        if not keep:
            return None
        used = sorted({v for p in keep for v in p.vertices})
        remap = {v: i for i, v in enumerate(used)}
        co = np.array([self.V[v] for v in used])
        fl = [[remap[v] for v in p.vertices] for p in keep]
        new = co.copy()
        if edit is not None:
            new = edit(new, np.array(used))
        if rest_smooth:
            # Taubin smoothing (λ/μ) of the garment's REST shape: removes small anatomy (nipples, navel, abs) like a
            # real knit would, without shrinking the garment. Borders stay put.
            import collections
            nbr = collections.defaultdict(set)
            ecount = collections.Counter()
            for f in fl:
                for i in range(len(f)):
                    nbr[f[i]].add(f[i - 1])
                    nbr[f[i - 1]].add(f[i])
                    ecount[tuple(sorted((f[i], f[i - 1])))] += 1
            border = {v for e, c in ecount.items() if c == 1 for v in e}
            idx = np.array([v for v in range(len(new)) if v not in border and nbr[v]])
            lists = [list(nbr[v]) for v in idx]
            for it in range(rest_smooth):
                lam = 0.55 if it % 2 == 0 else -0.58
                avg = np.array([new[l].mean(axis=0) for l in lists])
                new[idx] = new[idx] + lam * (avg - new[idx])
        if straighten:
            me_tmp = bpy.data.meshes.new("tmp")
            me_tmp.from_pydata(new.tolist(), [], fl)
            bm = bmesh.new()
            bm.from_mesh(me_tmp)
            bm.verts.ensure_lookup_table()
            nb = {}
            for e in bm.edges:
                if e.is_boundary:
                    a, b = e.verts[0].index, e.verts[1].index
                    nb.setdefault(a, []).append(b)
                    nb.setdefault(b, []).append(a)
            bm.free()
            bpy.data.meshes.remove(me_tmp)
            ring = [v for v, n in nb.items() if len(n) == 2]
            for _ in range(straighten):
                upd = {v: 0.5 * new[v] + 0.25 * (new[nb[v][0]] + new[nb[v][1]]) for v in ring}
                for v, p in upd.items():
                    new[v] = p
        import collections
        if True:
            adj = collections.defaultdict(set)
            for f in fl:
                for i in range(len(f)):
                    adj[f[i]].add(f[i - 1])
                    adj[f[i - 1]].add(f[i])
            edge_count = collections.Counter()
            for f in fl:
                for i in range(len(f)):
                    edge_count[tuple(sorted((f[i], f[i - 1])))] += 1
            bnd = {v for e, c in edge_count.items() if c == 1 for v in e}
            def rings(start, depth):
                dist = {v: 0 for v in start}
                q = collections.deque(start)
                while q:
                    v = q.popleft()
                    if dist[v] >= depth:
                        continue
                    for n in adj[v]:
                        if n not in dist:
                            dist[n] = dist[v] + 1
                            q.append(n)
                return dist
            smooth_w = np.ones(len(used))
            for v, d in rings(list(bnd), 3).items():
                smooth_w[v] = d / 3.0          # borders are not smoothed (Laplacian pulls a hem off the skin)
            if taper is not None:
                want = taper(new)
                og = np.ones(BODY_END)
                for v, d in rings([v for v in bnd if want[v]], 3).items():
                    og[used[v]] = d / 3.0
                offset_group = og
        delta = new - co
        me = bpy.data.meshes.new(name)
        me.from_pydata(new.tolist(), [], fl)
        for p in me.polygons:
            p.use_smooth = True
        ob = bpy.data.objects.new(name, me)
        self.coll.objects.link(ob)
        ob.parent = self.arm
        ob["mh_ids"] = [int(v) for v in used]
        sk = body.data.shape_keys.key_blocks
        ob.shape_key_add(name="Basis", from_mix=False)
        for kb in sk[1:]:
            kd = np.array([kb.data[v].co for v in used]) + delta
            if np.abs(kd - new).max() < 1e-7:
                continue                                   # this unit does not touch this garment
            nk = ob.shape_key_add(name=kb.name, from_mix=False)
            nk.slider_min, nk.slider_max = kb.slider_min, kb.slider_max
            nk.value = 0.0
            nk.data.foreach_set("co", kd.astype(np.float32).ravel())
        for vg in body.vertex_groups:
            if vg.name in ("covered",):
                continue
            g = None
            for v in used:
                try:
                    w = vg.weight(v)
                except RuntimeError:
                    continue
                if g is None:
                    g = ob.vertex_groups.new(name=vg.name)
                g.add([remap[v]], w, "REPLACE")
        if offset_group is not None:
            g = ob.vertex_groups.new(name="offset")
            for v in used:
                g.add([remap[v]], float(offset_group[v]), "REPLACE")
        a = ob.modifiers.new("Armature", "ARMATURE")
        a.object = self.arm
        if smooth:
            gw = ob.vertex_groups.new(name="smooth_w")
            for i in range(len(used)):
                gw.add([i], float(smooth_w[i]), "REPLACE")
            sm = ob.modifiers.new("ClothSmooth", "SMOOTH")
            sm.factor = 0.75
            sm.iterations = smooth
            sm.vertex_group = "smooth_w"
        # ONE outward Solidify (offset +1 = grows away from the skin). Tested: Displace + Solidify(even offset)
        # together throws long spikes at the toes and fingertips, so no Displace and no even offset.
        sol = ob.modifiers.new("Thickness", "SOLIDIFY")
        sol.thickness = thickness
        sol.offset = 1.0
        sol.use_even_offset = False
        sol.use_quality_normals = True
        sol.use_rim = True
        if offset_group is not None:
            sol.vertex_group = "offset"
            sol.thickness_vertex_group = 0.12
        M.assign(ob, mat)
        ob["inner_mask"] = [int(v) for v in self._inner(vmask)]
        return ob

    def _inner(self, vmask):
        """Body vertices safely UNDER a garment: in the mask and not on a face that leaves it (keeps a 1-ring border
        of skin, so a hem never shows a hole into the body)."""
        inner = vmask.copy()
        for p in self.body.data.polygons:
            vs = list(p.vertices)
            if not all(vmask[v] for v in vs):
                for v in vs:
                    inner[v] = False
        return np.where(inner)[0]

    def _region_masks(self):
        return self.V[:BODY_END], self.dominant, self.joints

    def _cloth_mat(self, key, colour, rough=0.72, sheen=0.25, coat=0.0, weave=0.0):
        m = M.tactile(f"{self.name}_{key}", colour, roughness=rough, sss=0.0, coat=coat, variation=0.05)
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Tint"].default_value = hex_lin(colour)   # default white sheen = white rims on every hem
        if weave:   # a soft woven / denim bump at a scale that survives a phone screen
            nt = m.node_tree
            tc = nt.nodes.new("ShaderNodeTexCoord")
            wv = nt.nodes.new("ShaderNodeTexWave")
            wv.inputs["Scale"].default_value = 180
            wv.inputs["Distortion"].default_value = 2.0
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = weave
            bp.inputs["Distance"].default_value = 0.0004
            nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
            nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
        return m

    # ---- hair: a dense shell wrapped onto the skull, cut along a smooth hairline, styled, then given volume
    HAIR = {   # hairline height as a fraction brows(0) → crown(1) at the front / side (temple) / back (negative =
        #        below the ear line, i.e. the nape), thickness on top (m), drop below the ears for hanging styles (m),
        #        extra crown lift (m). Measured against full-size close-ups 2026-12-14.
        "buzz": dict(front=0.42, side=0.1, back=-0.55, thick=0.004, drop=0.0, lift=0.0, sheen=0.2),
        "short": dict(front=0.40, side=0.08, back=-0.6, thick=0.016, drop=0.0, lift=0.012, sheen=0.3),
        "side_part": dict(front=0.37, side=0.08, back=-0.6, thick=0.018, drop=0.0, lift=0.016, sheen=0.35, part=0.035),
        "curly": dict(front=0.36, side=0.08, back=-0.6, thick=0.026, drop=0.0, lift=0.02, sheen=0.12, curl=1.0),
        "long_bob": dict(front=0.33, side=0.08, back=-0.6, thick=0.014, drop=0.11, lift=0.012, sheen=0.35),
        "bun": dict(front=0.36, side=0.08, back=-0.6, thick=0.008, drop=0.0, lift=0.004, sheen=0.35, bun=True),
        "ponytail": dict(front=0.36, side=0.08, back=-0.6, thick=0.008, drop=0.0, lift=0.004, sheen=0.35, tail=True),
    }

    def _hair(self, style, color):
        import bmesh
        cfg = self.HAIR.get(style, self.HAIR["short"])
        V, dom, j = self._region_masks()
        headv = V[dom == "head"]
        top = headv[:, 2].max()
        eye = (j["joint-l-eye"] + j["joint-r-eye"]) / 2
        brow_z = eye[2] + 0.018
        ear_z = eye[2] - 0.02
        cx, cy = headv[:, 0].mean(), headv[:, 1].mean()
        cz = (top + ear_z) / 2
        R = float(np.percentile(np.linalg.norm(headv - [cx, cy, cz], axis=1), 98)) * 1.25
        me = bpy.data.meshes.new(f"{self.name}_hair")
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=72, radius=R)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f"{self.name}_Hair", me)
        self.coll.objects.link(ob)
        ob.location = (cx, cy, cz)
        # shrink the shell onto the head (static wrap at build time against the rest body)
        tmp_keys = self.body.data.shape_keys
        sw = ob.modifiers.new("wrap", "SHRINKWRAP")
        sw.target = self.body
        sw.wrap_method = "NEAREST_SURFACEPOINT"
        g = ob.vertex_groups.new(name="wrap")
        P = np.array([ob.matrix_world @ v.co for v in me.vertices]) if False else None
        loc = np.array([cx, cy, cz])
        co = np.array([v.co for v in me.vertices]) + loc
        # hanging styles: below the ears the shell keeps a falling shape instead of wrapping the neck
        hang = np.clip((ear_z - co[:, 2]) / 0.04, 0, 1) if cfg["drop"] > 0 else np.zeros(len(co))
        for i, h in enumerate(hang):
            g.add([i], 1.0 - h, "REPLACE")
        sw.vertex_group = "wrap"
        for m in self.body.modifiers:
            m.show_viewport = m.type not in ("MASK", "SUBSURF")
        tmp_sd = self.body.modifiers.new("WrapSmooth", "SUBSURF")    # wrap onto a SMOOTH head, not its flat faces
        tmp_sd.levels = 2
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        wrapped = ob.evaluated_get(dg).to_mesh()
        W = np.array([v.co for v in wrapped.vertices]) + loc
        ob.evaluated_get(dg).to_mesh_clear()
        ob.modifiers.remove(sw)
        self.body.modifiers.remove(tmp_sd)
        for m in self.body.modifiers:
            m.show_viewport = True
        # hanging part: below the ear line the hair falls as a mass that hugs the head and curls IN toward the jaw
        # (first bob flared out like a bell and showed its hollow inside)
        if cfg["drop"] > 0:
            k = hang[:, None]
            d2 = (co[:, :2] - [cx, cy])
            d2 /= np.linalg.norm(d2, axis=1, keepdims=True) + 1e-9
            band = (W[:, 2] > ear_z - 0.005) & (W[:, 2] < ear_z + 0.02)
            ang_w = np.arctan2(W[band, 0] - cx, -(W[band, 1] - cy))
            rad_w = np.linalg.norm(W[band, :2] - [cx, cy], axis=1)
            ang_c = np.arctan2(co[:, 0] - cx, -(co[:, 1] - cy))
            order = np.argsort(ang_w)
            r_at = np.interp(ang_c, ang_w[order], rad_w[order], period=2 * np.pi) + 0.004
            depth = np.clip((ear_z - co[:, 2]) / cfg["drop"], 0, 1)
            r_fall = r_at * (1.0 - 0.10 * depth ** 2)
            fall = co.copy()
            fall[:, :2] = [cx, cy] + d2 * r_fall[:, None]
            fall[:, 2] = np.maximum(co[:, 2], ear_z - cfg["drop"])
            W = W * (1 - k) + fall * k
        # smooth hairline: angle around the head (0 = front) → height fraction between brows and crown
        rel = W - [cx, cy, cz]
        theta = np.arctan2(rel[:, 0], -rel[:, 1])
        fb = (1 - np.cos(theta)) / 2
        side_w = np.sin(np.abs(theta)) ** 2
        frac = (cfg["front"] * (1 - fb) + cfg["back"] * fb) * (1 - side_w) + cfg["side"] * side_w
        line = brow_z + (top - brow_z) * frac
        if cfg["drop"] > 0:   # hanging styles: sides and back go down to the drop line, the face stays open
            face_open = (np.abs(theta) < 1.05)
            line = np.where(face_open, line, ear_z - cfg["drop"])
        keep = W[:, 2] >= line
        # ears stay visible on short styles (cut a soft notch around each ear)
        if cfg["drop"] == 0:
            for side in (1, -1):
                ear_c = np.array([cx + side * (np.abs(headv[:, 0] - cx).max() - 0.006), cy + 0.012, eye[2] - 0.03])
                keep &= np.linalg.norm((W - ear_c) * [0.5, 1.0, 1.0], axis=1) > 0.03
        # volume: thicker on the crown, thin at the hairline; a side part lifts one side
        up = np.clip((W[:, 2] - line) / max(1e-4, (top - brow_z) * 0.45), 0, 1)
        nrm = rel / (np.linalg.norm(rel, axis=1, keepdims=True) + 1e-9)
        vol = cfg["thick"] * up ** 0.7 + cfg["lift"] * np.clip((W[:, 2] - eye[2]) / (top - eye[2]), 0, 1) ** 2
        # sculpted clumps: grooves that run from the crown down/forward like combed hair (curly: round bumps)
        if cfg.get("curl"):
            g = (np.sin(W[:, 0] * 260) * np.sin(W[:, 1] * 240) * np.sin(W[:, 2] * 250))
            vol = vol * (1 + 0.35 * g)
        elif cfg["thick"] > 0.006:
            crown = np.array([cx, cy + 0.045, top])        # the whorl sits at the back of the crown
            rc = W - crown
            az = np.arctan2(rc[:, 0], -rc[:, 1])
            wob = np.sin(W[:, 2] * 90 + az * 3)
            g = np.sin(az * 22 + wob * 0.8)
            vol = vol * (1 + 0.22 * g * up)
        vol = np.where(W[:, 2] - line < 0.004, np.minimum(vol, 0.0006), vol)   # the hairline lies ON the skin
        if cfg.get("part"):
            vol *= 1 + 0.5 * np.clip(rel[:, 0] / 0.06, -1, 1)
        W = W + nrm * vol[:, None]
        for i, v in enumerate(me.vertices):
            v.co = W[i] - loc
        bm = bmesh.new()
        bm.from_mesh(me)
        bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(~keep)[0]], context="VERTS")
        # smooth the whole shell (removes any facet left from the wrap), then straighten the hairline border
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=0.5,
                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
        bmesh.ops.smooth_vert(bm, verts=[v for v in bm.verts if not v.is_boundary], factor=0.5,
                              use_axis_x=True, use_axis_y=True, use_axis_z=True)
        for _ in range(10):
            upd = {}
            for v in bm.verts:
                if v.is_boundary:
                    nb = [e.other_vert(v) for e in v.link_edges if e.is_boundary]
                    if len(nb) == 2:
                        upd[v] = 0.5 * v.co + 0.25 * (nb[0].co + nb[1].co)
            for v, p in upd.items():
                v.co = p
        bm.to_mesh(me)
        bm.free()
        me.shade_smooth()                        # (polygon.use_smooth alone left the shell faceted — first test)
        sol = ob.modifiers.new("Thickness", "SOLIDIFY")
        sol.thickness = 0.004 if cfg["drop"] == 0 else 0.014     # hanging hair is a MASS, never a thin hood
        sol.offset = -1
        sol.use_rim = True
        mat = self._hair_mat(color, cfg)
        M.assign(ob, mat)
        _bone_parent(ob, self.arm, "head")
        if cfg.get("bun") or cfg.get("tail"):
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=0.042 if cfg.get("bun") else 0.03)
            if cfg.get("tail"):
                bmesh.ops.scale(bm, vec=(0.8, 0.8, 3.2), verts=bm.verts)
            me2 = bpy.data.meshes.new(f"{self.name}_bun")
            bm.to_mesh(me2)
            bm.free()
            for p in me2.polygons:
                p.use_smooth = True
            bun = bpy.data.objects.new(f"{self.name}_Bun", me2)
            self.coll.objects.link(bun)
            back_y = headv[:, 1].max()
            bun.location = ((cx, back_y + 0.02, top - 0.03) if cfg.get("bun") else (cx, back_y + 0.025, eye[2] - 0.05))
            if cfg.get("tail"):
                bun.rotation_euler = (math.radians(-15), 0, 0)
            M.assign(bun, mat)
            _bone_parent(bun, self.arm, "head")
        return ob

    def _hair_mat(self, color, cfg):
        """Sculpted-clump hair (not strands): soft sheen + combed streak bump flowing from the crown."""
        m, b = M._new(f"{self.name}_hairmat")
        nt = m.node_tree
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (55, 55, 6) if not cfg.get("curl") else (60, 60, 60)
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 1.0
        nz.inputs["Detail"].default_value = 4.0
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = 0.35
        bp.inputs["Distance"].default_value = 0.002
        nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
        hsv = nt.nodes.new("ShaderNodeHueSaturation")
        hsv.inputs["Color"].default_value = hex_lin(color)
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["To Min"].default_value = 0.8
        mr.inputs["To Max"].default_value = 1.2
        nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
        nt.links.new(mr.outputs["Result"], hsv.inputs["Value"])
        nt.links.new(hsv.outputs["Color"], b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.58
        b.inputs["Sheen Weight"].default_value = cfg.get("sheen", 0.3)
        b.inputs["Sheen Tint"].default_value = hex_lin(color)
        b.inputs["Coat Weight"].default_value = 0.0
        b.inputs["Specular IOR Level"].default_value = 0.3
        return m

    def _skin_bind(self, ob, depth=0.0):
        """Make a separate mesh lying on the skin follow the skin: copies the body's face shape keys and bone weights
        onto it by barycentric interpolation from the nearest body face (rest pose). Render-safe (no Surface Deform,
        which breaks when the body's subdivision changes the vertex count at render time)."""
        from mathutils.bvhtree import BVHTree
        from mathutils.interpolate import poly_3d_calc
        body = self.body
        bv = [Vector(v) for v in self.V[:BODY_END]]
        polys = [list(p.vertices) for p in body.data.polygons]
        tree = BVHTree.FromPolygons(bv, polys)
        me = ob.data
        mw = ob.matrix_world
        binds = []
        for v in me.vertices:
            co = mw @ v.co
            hit = tree.find_nearest(co)
            pi = hit[2]
            ids = polys[pi]
            w = poly_3d_calc([bv[i] for i in ids], hit[0])
            binds.append((ids, w))
        sk = body.data.shape_keys.key_blocks
        if not me.shape_keys:
            ob.shape_key_add(name="Basis", from_mix=False)
        base = np.array([sk[0].data[i].co for i in range(BODY_END)])
        for kb in sk[1:]:
            d_all = np.array([kb.data[i].co for i in range(BODY_END)]) - base
            moved = np.abs(d_all).max(axis=1) > 1e-7
            if not any(moved[ids].any() for ids, _ in binds):
                continue
            nk = ob.shape_key_add(name=kb.name, from_mix=False)
            nk.value = 0.0
            nk.slider_min, nk.slider_max = kb.slider_min, kb.slider_max
            for i, (ids, w) in enumerate(binds):
                d = sum((Vector(d_all[j]) * wj for j, wj in zip(ids, w)), Vector())
                nk.data[i].co = Vector(nk.data[i].co) + d
        groups = {}
        for i, (ids, w) in enumerate(binds):
            acc = {}
            for j, wj in zip(ids, w):
                for g in body.data.vertices[j].groups:
                    name = body.vertex_groups[g.group].name
                    if name in ("covered",):
                        continue
                    acc[name] = acc.get(name, 0.0) + g.weight * wj
            for name, val in acc.items():
                if val > 1e-4:
                    if name not in groups:
                        groups[name] = ob.vertex_groups.new(name=name)
                    groups[name].add([i], val, "REPLACE")
        ob.parent = self.arm
        a = ob.modifiers.new("Armature", "ARMATURE")
        a.object = self.arm
        with bpy.context.temp_override(object=ob):
            bpy.ops.object.modifier_move_to_index(modifier="Armature", index=0)
        return ob

    def _hem_bands(self, garment, colour, want, radius=0.0042, lift=0.005):
        """Rib bands along a garment's open edges (collar, sleeve hems): a smooth tube following each border loop,
        skin-bound so it moves with the body. Real knit has a hem; it also hides the stair-step of the cut edge."""
        import collections
        me = garment.data
        co = np.array([v.co for v in me.vertices])
        ecount = collections.Counter()
        for p in me.polygons:
            vs = list(p.vertices)
            for i in range(len(vs)):
                ecount[tuple(sorted((vs[i], vs[i - 1])))] += 1
        nb = collections.defaultdict(list)
        for (a, b), c in ecount.items():
            if c == 1:
                nb[a].append(b)
                nb[b].append(a)
        seen, loops = set(), []
        for start in nb:
            if start in seen or len(nb[start]) != 2:
                continue
            loop, prev, cur = [start], None, start
            seen.add(start)
            while True:
                nxt = [n for n in nb[cur] if n != prev]
                if not nxt or nxt[0] == start or nxt[0] in seen:
                    break
                prev, cur = cur, nxt[0]
                loop.append(cur)
                seen.add(cur)
            if len(loop) > 8:
                loops.append(loop)
        mat = self._cloth_mat(f"{garment.name}_rib", colour, rough=0.8, sheen=0.3, weave=0.5)
        made = []
        normals = np.array([v.normal for v in me.vertices])
        for li, loop in enumerate(loops):
            P = co[loop]
            if not want(P).all():
                continue
            for _ in range(6):                                      # smooth the path around the loop
                P = 0.5 * P + 0.25 * (np.roll(P, 1, axis=0) + np.roll(P, -1, axis=0))
            Nn = normals[loop]
            P = P + Nn * lift
            n_ring = 10
            verts, faces = [], []
            L = len(P)
            for i in range(L):
                t = P[(i + 1) % L] - P[i - 1]
                t /= np.linalg.norm(t) + 1e-9
                nrm = Nn[i] - t * (Nn[i] @ t)
                nrm /= np.linalg.norm(nrm) + 1e-9
                bi = np.cross(t, nrm)
                for k in range(n_ring):
                    a = 2 * np.pi * k / n_ring
                    verts.append(tuple(P[i] + radius * (np.cos(a) * nrm + np.sin(a) * bi * 1.6)))
            for i in range(L):
                for k in range(n_ring):
                    a0, a1 = i * n_ring + k, i * n_ring + (k + 1) % n_ring
                    b0, b1 = ((i + 1) % L) * n_ring + k, ((i + 1) % L) * n_ring + (k + 1) % n_ring
                    faces.append((a0, a1, b1, b0))
            tm = bpy.data.meshes.new(f"{garment.name}_hem{li}")
            tm.from_pydata(verts, [], faces)
            tm.shade_smooth()
            ob = bpy.data.objects.new(f"{garment.name}_Hem{li}", tm)
            self.coll.objects.link(ob)
            M.assign(ob, mat)
            self._skin_bind(ob)
            made.append(ob)
        return made

    def _brows(self, color, shape="natural"):
        """Brows as their own fine meshes: a tapered crescent (thick inner head, arch at 2/3, thin tail) ray-cast onto
        the brow ridge, then skin-bound so they lift and knit with the face units. (Brows cut from the body's own
        faces came out as dots — the forehead faces are bigger than a brow is thick.)"""
        import bmesh
        from mathutils.bvhtree import BVHTree
        bv = [Vector(v) for v in self.V[:BODY_END]]
        tree = BVHTree.FromPolygons(bv, [list(p.vertices) for p in self.body.data.polygons])
        r = float(getattr(self, "eye_r_radius", 0.012))
        mat = self._cloth_mat("brow", color, rough=0.7, sheen=0.4, weave=0.6)
        out = []
        prof = {"natural": (1.42, 0.30, 0.55, 0.14), "straight": (1.45, 0.12, 0.5, 0.16),
                "thick": (1.40, 0.26, 0.72, 0.2), "thin": (1.5, 0.32, 0.36, 0.1)}[shape]
        base_h, arch_h, thick, tail = prof
        for side in ("l", "r"):
            e = self.joints[f"joint-{side}-eye"]
            sgn = 1 if e[0] > 0 else -1
            nu, nv = 44, 6
            verts = []
            for i in range(nu + 1):
                u = i / nu
                lat = -1.05 * r + u * 3.15 * r
                zc = e[2] + r * (base_h + arch_h * np.sin(np.pi * min(1.0, u / 0.68) / 2)
                                 - 0.42 * max(0.0, u - 0.68) / 0.32 * 1.0)
                h = r * (thick * (1 - 0.55 * u ** 1.6) * min(1.0, 0.45 + u / 0.08) + tail * 0.2)
                for k in range(nv + 1):
                    vv = (k / nv - 0.5)
                    x, z = e[0] + sgn * lat, zc + vv * h - 0.15 * h * u
                    org = Vector((x, e[1] - 0.12, z))
                    hit = tree.ray_cast(org, Vector((0, 1, 0)))
                    if hit[0] is None:
                        hit = tree.find_nearest(Vector((x, e[1], z)))
                    p = hit[0] + hit[1].normalized() * 0.0006
                    verts.append(p)
            faces = [(i * (nv + 1) + k, i * (nv + 1) + k + 1, (i + 1) * (nv + 1) + k + 1, (i + 1) * (nv + 1) + k)
                     for i in range(nu) for k in range(nv)]
            me = bpy.data.meshes.new(f"{self.name}_brow_{side}")
            me.from_pydata([tuple(v) for v in verts], [], faces)
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(me)
            bm.free()
            if me.polygons[0].normal.y > 0:
                me.flip_normals()
            me.shade_smooth()
            ob = bpy.data.objects.new(f"{self.name}_Brow_{side}", me)
            self.coll.objects.link(ob)
            sol = ob.modifiers.new("Thickness", "SOLIDIFY")
            sol.thickness = 0.0012
            sol.offset = 1.0
            M.assign(ob, mat)
            self._skin_bind(ob)
            out.append(ob)
        return out

    def _sneaker(self, side, color, sole_color, style="sneaker"):
        """A clean parametric shoe built around the measured foot (length, width, toe-out angle, ankle height):
        superellipse sections swept heel → toe, a toe box, a lower tongue, a lighter sole slab with a little toe
        spring. Rigid on the foot bone. (Smoothing the foot skin into a 'shoe' kept the toes — first test.)"""
        import bmesh
        V, dom, j = self._region_masks()
        sel = np.isin(dom, [f"foot_{side}", f"ball_{side}"])
        F = V[sel]
        ankle = j[f"joint-{side}-ankle"]
        c2 = F[:, :2].mean(axis=0)
        _, _, vt = np.linalg.svd(F[:, :2] - c2)
        ax = vt[0] / np.linalg.norm(vt[0])
        if ax[1] > 0:
            ax = -ax                                      # forward = toward −Y (the way the person faces)
        lat = np.array([-ax[1], ax[0]])
        proj = (F[:, :2] - c2) @ ax
        heel_s, toe_s = proj.min() - 0.006, proj.max() + 0.012
        L = toe_s - heel_s
        lat_p = (F[:, :2] - c2) @ lat
        Wd = (np.percentile(lat_p, 98) - np.percentile(lat_p, 2)) + 0.014
        latc = (np.percentile(lat_p, 98) + np.percentile(lat_p, 2)) / 2
        sole_h = 0.022 if style == "sneaker" else 0.014
        ank = ankle[2] - 0.004
        st, ring = 40, 48
        rows = []
        for i in range(st + 1):
            t = i / st
            # half width: heel cup → waist → ball (widest) → rounded toe
            if t < 0.72:
                w = Wd / 2 * (0.78 + 0.22 * np.sin(np.pi / 2 * min(1.0, t / 0.6)))
            else:
                w = Wd / 2 * np.sqrt(max(0.0, 1 - ((t - 0.72) / 0.28) ** 2)) * 1.0
            w = max(w, 0.004)
            # top height: collar at the ankle, tongue sloping down, toe box, round nose
            if t < 0.32:
                h = ank + 0.012
            elif t < 0.62:
                h = ank + 0.012 - (ank + 0.012 - 0.078) * ((t - 0.32) / 0.3) ** 0.9
            elif t < 0.9:
                h = 0.078 - (0.078 - 0.05) * ((t - 0.62) / 0.28)
            else:
                h = sole_h + (0.05 - sole_h) * np.sqrt(max(0.0, 1 - ((t - 0.9) / 0.1) ** 2))
            spring = 0.012 * max(0.0, (t - 0.82) / 0.18) ** 2      # toe spring lifts the nose a little
            s_along = heel_s + t * L
            cxy = c2 + ax * s_along + lat * latc
            rows.append((cxy, w, h + spring, sole_h + spring, spring))
        def sweep(name, widen, top_of, bot_of, n=2.6):
            verts, faces = [], []
            for (cxy, w, h, zb, spring) in rows:
                ww = w + widen
                for k in range(ring):
                    ph = 2 * np.pi * k / ring
                    cs, sn = np.cos(ph), np.sin(ph)
                    xl = ww * np.sign(cs) * abs(cs) ** (2 / n)
                    top, bot = top_of(h, zb, spring), bot_of(h, zb, spring)
                    mid = (top + bot) / 2
                    z = mid + (top - mid) * np.sign(sn) * abs(sn) ** (2 / n)
                    p = cxy + lat * xl
                    verts.append((p[0], p[1], z))
            for i in range(st):
                for k in range(ring):
                    a0, a1 = i * ring + k, i * ring + (k + 1) % ring
                    b0, b1 = a0 + ring, a1 + ring
                    faces.append((a0, a1, b1, b0))
            faces.append(tuple(reversed(range(ring))))
            faces.append(tuple(range(st * ring, (st + 1) * ring)))
            me = bpy.data.meshes.new(name)
            me.from_pydata(verts, [], faces)
            bm = bmesh.new()
            bm.from_mesh(me)
            bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0008)
            bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
            bm.to_mesh(me)
            bm.free()
            for p in me.polygons:
                p.use_smooth = True
            ob = bpy.data.objects.new(name, me)
            self.coll.objects.link(ob)
            sd = ob.modifiers.new("Subdiv", "SUBSURF")
            sd.levels, sd.render_levels = 1, 2
            return ob
        upper = sweep(f"{self.name}_Shoe_{side}", 0.0, lambda h, zb, sp: h, lambda h, zb, sp: zb - 0.004)
        sole = sweep(f"{self.name}_Sole_{side}", 0.0035, lambda h, zb, sp: zb + 0.003, lambda h, zb, sp: 0.0005 + sp * 0.8,
                     n=3.2)
        M.assign(upper, self._cloth_mat("shoe", color, rough=0.48, sheen=0.1, coat=0.2))
        M.assign(sole, self._cloth_mat("sole", sole_color, rough=0.62, sheen=0.0))
        for ob in (upper, sole):
            _bone_parent(ob, self.arm, f"foot_{side}")
        cover = sel | (np.isin(dom, [f"calf_{side}"]) & (V[:, 2] < ank - 0.005))
        return upper, cover

    def _outfit(self, o):
        """o = dict(shirt=hex, top='tshirt'|'longsleeve'|'tank', pants=hex, bottom='pants'|'shorts'|'skirt',
        shoes=hex, sole=hex). Garments overlap where they meet (shirt hem OVER the waistband) — the first test left
        a dark gap at the waist, where the hidden skin showed the inside of the body."""
        V, dom, j = self._region_masks()
        made = {}
        hip_z = (j["joint-l-upper-leg"][2] + j["joint-pelvis"][2]) / 2
        waist_z = hip_z + 0.11
        ankle_z = j["joint-l-ankle"][2]
        inner = []
        top_kind = o.get("top", "tshirt")
        if o.get("shirt"):
            torso = np.isin(dom, ["spine_01", "spine_02", "spine_03", "clavicle_l", "clavicle_r", "neck_01"])
            hem = waist_z - 0.12
            pelvis_up = (dom == "pelvis") & (V[:, 2] > hem)
            thighs_up = np.isin(dom, ["thigh_l", "thigh_r"]) & (V[:, 2] > hem)
            arms = np.zeros(BODY_END, dtype=bool)
            for s in ("l", "r"):
                sh, el, wr = j[f"joint-{s}-shoulder"], j[f"joint-{s}-elbow"], j[f"joint-{s}-hand"]
                seg = el - sh
                tpar = ((V - sh) @ seg) / (seg @ seg)
                upper = dom == f"upperarm_{s}"
                if top_kind == "tshirt":
                    arms |= upper & (tpar < 0.52)
                elif top_kind == "longsleeve":
                    seg2 = wr - el
                    t2 = ((V - el) @ seg2) / (seg2 @ seg2)
                    arms |= upper | ((dom == f"lowerarm_{s}") & (t2 < 0.9))
                elif top_kind == "tank":
                    arms |= upper & (tpar < 0.05)
            m = torso | pelvis_up | thighs_up | arms
            # neckline: a smooth curve around the neck — low at the front, high at the back (crew) or a V
            nk = j["joint-neck"]
            rel = V - nk
            th = np.arctan2(rel[:, 0], -rel[:, 1])
            front = (1 + np.cos(th)) / 2
            neck = o.get("neck", "crew")
            if neck == "v":
                drop = 0.012 + 0.03 * front + 0.07 * np.clip(1 - np.abs(th) / 0.6, 0, 1)
            else:
                drop = 0.012 + 0.045 * front ** 1.5
            rad = np.linalg.norm(rel[:, :2], axis=1)
            m &= ~((V[:, 2] > nk[2] - drop) & (rad < 0.088 + 0.012 * front))
            if top_kind == "tank":
                m &= ~((dom == f"clavicle_l") | (dom == "clavicle_r")) | (np.abs(V[:, 0]) < 0.1)
            made["shirt"] = self._derived(f"{self.name}_Shirt", m, 0.011, self._cloth_mat("shirt", o["shirt"]),
                                          smooth=8, straighten=8, taper=lambda c: c[:, 2] > hem + 0.05,
                                          rest_smooth=60)
            if made["shirt"] is not None:
                made["shirt_hems"] = self._hem_bands(made["shirt"], o.get("rib", o["shirt"]),
                                                     want=lambda P: P[:, 2] > hem + 0.05)
            inner.append(made["shirt"])
        if o.get("pants"):
            kind = o.get("bottom", "pants")
            legs = np.isin(dom, ["thigh_l", "thigh_r", "calf_l", "calf_r"]) | ((dom == "pelvis") & (V[:, 2] <= waist_z + 0.03))
            legs &= V[:, 2] <= waist_z + 0.03
            if kind == "shorts":
                for s in ("l", "r"):
                    kn = j[f"joint-{s}-knee"]
                    legs &= ~(dom == f"calf_{s}")
                    legs &= ~((dom == f"thigh_{s}") & (V[:, 2] < kn[2] + 0.08))
            else:
                legs &= V[:, 2] > ankle_z + 0.03

            def straight_legs(co, ids):
                """Trouser legs hang straight from the knee to the cuff (no calf muscle showing through)."""
                out = co.copy()
                if kind == "shorts":
                    return out
                for s in ("l", "r"):
                    kn, an = j[f"joint-{s}-knee"], j[f"joint-{s}-ankle"]
                    sel = np.isin(dom[ids], [f"calf_{s}"]) | (np.isin(dom[ids], [f"thigh_{s}"]) & (co[:, 2] < kn[2] + 0.06))
                    if not sel.any():
                        continue
                    axis = an - kn
                    t = np.clip(((co[sel] - kn) @ axis) / (axis @ axis), -0.3, 1.0)
                    foot = kn + t[:, None] * axis
                    rv = co[sel] - foot
                    rv[:, 2] = 0
                    r = np.linalg.norm(rv, axis=1) + 1e-9
                    r_knee = np.percentile(r[np.abs(t) < 0.1], 85) if (np.abs(t) < 0.1).any() else r.max()
                    r_t = r_knee * (1 - 0.18 * np.clip(t, 0, 1)) + 0.004
                    k = np.clip((t + 0.3) / 0.3, 0, 1)            # blends in just above the knee
                    rn = np.maximum(r, r * (1 - k) + r_t * k)
                    out[sel] = foot + rv / r[:, None] * rn[:, None]
                    out[sel, 2] = co[sel, 2]
                return out

            made["pants"] = self._derived(f"{self.name}_Pants", legs, 0.008,
                                          self._cloth_mat("pants", o["pants"], rough=0.78, sheen=0.25, weave=0.15),
                                          smooth=6, straighten=8, edit=straight_legs)
            inner.append(made["pants"])
        if o.get("shoes"):
            covered = np.zeros(BODY_END, dtype=bool)
            made["shoes"] = []
            for side in ("l", "r"):
                ob, cov = self._sneaker(side, o["shoes"], o.get("sole", "#ECE9E4"), o.get("shoe_style", "sneaker"))
                made["shoes"].append(ob)
                covered |= cov
            self._shoe_cover = covered
        # hide skin that is under clothes (prevents poke-through when posing)
        idx = {int(i) for ob in inner if ob is not None for i in ob["inner_mask"]}
        if getattr(self, "_shoe_cover", None) is not None:
            idx |= {int(i) for i in np.where(self._shoe_cover)[0]}
        idx = sorted(idx)
        if idx:
            g = self.body.vertex_groups.new(name="covered")
            g.add(idx, 1.0, "REPLACE")
            mk = self.body.modifiers.new("HideCovered", "MASK")
            mk.vertex_group = "covered"
            mk.invert_vertex_group = True
            with bpy.context.temp_override(object=self.body):
                bpy.ops.object.modifier_move_to_index(modifier="HideCovered", index=0)
        return made

    # ------------------------------------------------------------------------------------------------- animation API
    def _keyed_objects(self):
        return [o for o in self.coll.objects if o.type == "MESH" and o.data.shape_keys]

    def face(self, frame, expr, amount=1.0, frames=6, ease_name="outCubic", hold_from=None):
        """Blend to a named expression (or dict of units) over `frames`, ending at `frame + frames`.
        Faces change 4–8 frames BEFORE the line that motivates them (biomechanical-acting rule)."""
        target = EXPRESSIONS[expr] if isinstance(expr, str) else expr
        objs = self._keyed_objects()
        for ob in objs:
            kbs = ob.data.shape_keys.key_blocks
            for u in UNITS:
                if u not in kbs:
                    continue
                kb = kbs[u]
                start = kb.value
                goal = target.get(u, 0.0) * amount
                if hold_from is None and abs(goal - start) < 1e-4 and not kb.id_data.animation_data:
                    continue
                kb.keyframe_insert("value", frame=frame)
                for f in range(frame + 1, frame + frames + 1):
                    kb.value = start + (goal - start) * ease(ease_name, (f - frame) / frames)
                    kb.keyframe_insert("value", frame=f)
        return self

    def blink(self, frame, close=2, open_=5):
        """One blink: lids shut in 2–3 frames, reopen in 4–6 (never a symmetric linear blink)."""
        for ob in self._keyed_objects():
            kbs = ob.data.shape_keys.key_blocks
            for u in ("eye-left-closure", "eye-right-closure"):
                if u in kbs:
                    kb = kbs[u]
                    base = kb.value
                    for f, v in ((frame, base), (frame + close, 1.0), (frame + close + 1, 1.0), (frame + close + 1 + open_, base)):
                        kb.value = v
                        kb.keyframe_insert("value", frame=f)
        return self

    def blinks(self, f0, f1, seed=1, min_gap=75, max_gap=140):
        rng = np.random.default_rng(seed)
        f = f0 + int(rng.integers(10, 40))
        while f < f1 - 8:
            self.blink(f)
            if rng.random() < 0.15:
                self.blink(f + 10)
            f += int(rng.integers(min_gap, max_gap))
        return self

    def look(self, frame, point, frames=4):
        """Saccade: eyes snap to `point` in ~4 frames (ease out) and hold."""
        lt = self.look_target
        a = Vector(lt.location)
        b = Vector(point)
        lt.keyframe_insert("location", frame=frame)
        for f in range(frame + 1, frame + frames + 1):
            lt.location = a.lerp(b, ease("outCubic", (f - frame) / frames))
            lt.keyframe_insert("location", frame=f)
        return self

    def _q(self, bone, rots):
        """Rotation(s) about ARMATURE axes, expressed in the bone's local rest frame."""
        b = self.arm.data.bones[bone]
        R = Matrix.Identity(3)
        for axis, deg in rots:
            R = Matrix.Rotation(math.radians(deg), 3, axis) @ R
        L = b.matrix_local.to_3x3()
        return (L.inverted() @ R @ L).to_quaternion()

    # -------------------------------------------------------------------------------- poses (direction solver)
    def _char_dir(self, v, side):
        """(out, fwd, up) in character space → a world-space direction (the person faces −Y; left side is +X)."""
        o, f, u = v
        sx = 1.0 if side == "l" else -1.0
        d = Vector((o * sx, -f, u))
        return d.normalized()

    def _ordered_bones(self):
        if not hasattr(self, "_order"):
            depth = lambda b: 0 if b.parent is None else 1 + depth(b.parent)
            self._order = sorted(self.arm.pose.bones, key=lambda pb: depth(pb.bone))
        return self._order

    def solve_pose(self, pose, amount=1.0):
        """Absolute pose → {bone: local quaternion}. Limbs are AIMED (minimal twist) in hierarchy order on the live
        rig; spine/head use small armature-axis rotations; fingers curl about their own bend axis."""
        spec = dict(POSES[pose] if isinstance(pose, str) else pose)
        pbs = self.arm.pose.bones
        saved = {pb.name: pb.rotation_quaternion.copy() for pb in pbs}
        for pb in pbs:
            pb.rotation_quaternion = Quaternion()
        bpy.context.view_layer.update()
        out = {}
        for pb in self._ordered_bones():
            name = pb.name
            base, side = (name.rsplit("_", 1) + [""])[:2] if name.endswith(("_l", "_r")) else (name, "")
            rots = spec.get(name)
            if base in LIMBS and side:
                d = spec.get(f"{base}_{side}", spec.get(base))
                if d is not None:
                    cur = pb.matrix.to_3x3()
                    y = cur.col[1].normalized()
                    tgt = self._char_dir(d, side)
                    tgt = y.lerp(tgt, amount).normalized()
                    R = y.rotation_difference(tgt).to_matrix()
                    m = (R @ cur).to_4x4()
                    m.translation = pb.matrix.translation
                    pb.matrix = m
                    bpy.context.view_layer.update()
            elif base == "clavicle" and side and spec.get("clavicle_lift"):
                ang = spec["clavicle_lift"] * amount * (1 if side == "l" else -1)
                pb.rotation_quaternion = self._q(name, [("Y", -ang)])
                bpy.context.view_layer.update()
            elif base.split("_")[0] in FINGERS and side:
                base = base.split("_")[0]
                curl = spec.get(f"curl_{side}", spec.get("curl", 0.35)) * amount
                if spec.get(f"point_{side}") and base == "index":
                    curl = 0.05
                seg = int(name.split("_")[1])
                ang = curl * ({1: 35, 2: 70, 3: 45}[seg] if base != "thumb" else {1: 10, 2: 25, 3: 30}[seg])
                pb.rotation_quaternion = Quaternion((1, 0, 0), math.radians(ang * self._curl_sign))
                bpy.context.view_layer.update()
            elif rots:
                pb.rotation_quaternion = self._q(name, [(ax, dg * amount) for ax, dg in rots])
                bpy.context.view_layer.update()
            out[name] = pb.rotation_quaternion.copy()
        for pb in pbs:
            pb.rotation_quaternion = saved[pb.name]
        bpy.context.view_layer.update()
        return out

    _curl_sign = 1.0

    def pose(self, frame, pose, frames=10, ease_name="inOutCubic", amount=1.0, stagger=True):
        """Blend every bone to a named pose (POSES) or a spec dict over `frames`; the pose ARRIVES at frame+frames.
        ease 'backOut' = snappy gesture with overshoot + settle. stagger=True delays the chain like a real arm
        (shoulder 0 → upper arm +1 → forearm +2 → hand +3 → fingers +4 frames), so joints never stop together."""
        targets = self.solve_pose(pose, amount)
        delay = {"clavicle": 0, "upperarm": 1, "lowerarm": 2, "hand": 3, "head": 2, "neck_01": 1}
        for pb in self.arm.pose.bones:
            a = pb.rotation_quaternion.copy()
            b = targets.get(pb.name, Quaternion())
            if a.dot(b) < 0:
                b = -b
            if a.rotation_difference(b).angle < 1e-4 and not self._pose_cache.get(pb.name):
                continue
            self._pose_cache[pb.name] = True
            base = pb.name[:-2] if pb.name.endswith(("_l", "_r")) else pb.name
            dl = (4 if base.split("_")[0] in FINGERS else delay.get(base, 0)) if stagger else 0
            f0 = frame + dl
            pb.keyframe_insert("rotation_quaternion", frame=frame)
            for f in range(f0 + 1, f0 + frames + 1):
                t = ease(ease_name, (f - f0) / frames)
                pb.rotation_quaternion = a.slerp(b, t) if 0 <= t <= 1 else _slerp_extrap(a, b, t)
                pb.keyframe_insert("rotation_quaternion", frame=f)
        return self

    def breathe(self, f0, f1, period=105, depth=0.012):
        """Chest rises and fills on a ~3.5 s cycle. Uses the chest's SCALE channel (spine_03), so it never fights the
        rotation keys of poses — breathing runs underneath every pose."""
        pb = self.arm.pose.bones["spine_03"]
        for f in range(f0, f1 + 1, 3):
            k = depth * (0.5 - 0.5 * math.cos(2 * math.pi * (f - f0) / period))
            pb.scale = (1 + k * 0.6, 1 + k * 0.25, 1 + k)
            pb.keyframe_insert("scale", frame=f)
        return self

    def head_point(self, name="head"):
        """World position of a joint (e.g. 'joint-head-2' top of head, 'joint-mouth') at rest — for camera aims."""
        return Vector(self.joints.get(name if name.startswith("joint-") else f"joint-{name}", self.joints["joint-head"])) + self.arm.location


def _bone_parent(ob, arm, bone):
    """Parent to a bone WITHOUT moving the object. (matrix_world is stale until the view layer updates — copying it
    straight after setting .location gave identity and dropped both eyeballs at the world origin; bug 2026-12-14.)"""
    bpy.context.view_layer.update()
    mw = ob.matrix_world.copy()
    ob.parent = arm
    ob.parent_type = "BONE"
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = mw


def _slerp_extrap(a, b, t):
    """Slerp that can overshoot past b (t > 1) for 'backOut' poses."""
    d = a.rotation_difference(b)
    axis, ang = d.to_axis_angle()
    return a @ Quaternion(axis, ang * t)
