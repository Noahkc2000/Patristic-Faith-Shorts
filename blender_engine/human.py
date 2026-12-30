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
           hair styles: bald, buzz, short, side_part, curly, long_bob, bun, ponytail; clothes: tshirt / longsleeve / tank + pants / shorts +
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
    "surprise": {"mouth-open": 0.55, **_both("eyebrows-*-up", 0.9), **_both("eye-*-opened-up", 0.4)},
    "shock": {"mouth-open": 0.85, "mouth-retraction": 0.15, **_both("eyebrows-*-up", 1.0), **_both("eye-*-opened-up", 0.5),
              "neck-platysma": 0.4},
    "fear": {"mouth-open": 0.3, "mouth-retraction": 0.55, **_both("eyebrows-*-inner-up", 0.9), **_both("eye-*-opened-up", 0.35),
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
              "spread": 1.0,
              "spine_03": [("X", -5)], "head": [("X", -7)]},
    "hand_chest": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
                   # the palm lies ON the chest (the forearm pointed forward and the hand floated ~8 cm in front
                   # of the shirt with flat splayed fingers, 2026-12-14)
                   "upperarm_r": (0.18, 0.3, -0.94), "lowerarm_r": (-0.72, 0.3, 0.5), "hand_r": (-0.72, 0.0, 0.62),
                   "curl": 0.35, "curl_r": 0.12},
    "think": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
              "upperarm_r": (0.14, 0.42, -0.9), "lowerarm_r": (-0.32, 0.3, 0.9), "hand_r": (-0.2, 0.2, 0.96),
              "curl": 0.35, "curl_r": 0.7, "head": [("X", 4), ("Y", -5)]},
    "present": {"upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
                "upperarm_r": (0.42, 0.38, -0.82), "lowerarm_r": (0.6, 0.78, 0.05), "hand_r": (0.7, 0.7, 0.1),
                "curl": 0.35, "curl_r": 0.1, "head": [("Z", -8)]},
    "wave": {"spread_r": 0.8, "upperarm": (0.13, 0.03, -1), "lowerarm": (0.06, 0.16, -1), "hand": (0.04, 0.18, -1),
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

HAIR_STYLES = ("bald", "buzz", "short", "side_part", "curly", "long_bob", "bun", "ponytail")


# -------------------------------------------------------------------------------------------------------------- Human
class Human:
    def __init__(self, name="Person", gender=0.5, age=0.5, muscle=0.5, weight=0.5, height=0.5, proportions=0.6,
                 ancestry=(1 / 3, 1 / 3, 1 / 3), face=None, seed=0, skin="skin_light", lip=None,
                 eye_color=None, hair="short", hair_color="#2A1E17", brows=True, outfit=None, loc=(0, 0, 0),
                 subdiv=1, look=None, job=None, head2=None):
        from . import looks as _looks
        self.L = _looks.get(look)      # None = the people as they always were (finished videos); see looks.py
        self.h2 = None
        if self.L and self.L.get("head2"):          # look only: the self-made stylised head brings its own hair and brows
            hair, brows = "bald", False
        self.job = job
        if self.L and self.L.get("rest"):
            self.REST_FACE = dict(self.L["rest"])
        if not (DATA / "3dobjs" / "base.obj").exists():
            raise FileNotFoundError("CC0 human data missing → run: bash tools/get_human_assets.sh")
        self.name = name
        if 0.19 < age < 0.5:
            # MakeHuman blends the CHILD shape in below 0.5 (0.4 ≈ 20 yrs but 32 % child): an "adult" at 0.4 looked
            # about twelve (2026-12-14). Adults: age 0.5 (25 yrs) … 0.9.
            log(f"note: age {age} blends in the child body/face — use ≥ 0.5 for adults")
        v0, vt, faces, fuv, fgroup, groups = _base()
        self.groups = groups
        af, as_, ca = ancestry
        # ---- shape: macro targets + a unique face (seeded small offsets on face targets)
        w = macro_weights(gender, age, muscle, weight, height, proportions, af, as_, ca)
        self.gender = gender
        w.update(self._face_targets(face, seed, gender))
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
        self._hs = None
        if self.L and abs(self.L.get("head", 1.0) - 1.0) > 1e-6:
            V, self._hs = self._big_head(V, groups, float(self.L["head"]))
        if self.L and self.L.get("eye_big", 1.0) != 1.0:
            V = self._big_eyes(V, groups, float(self.L["eye_big"]))
        self._adj = None
        if self.L and self.L.get("soften"):
            V = self._soften_skin(V, groups, faces, fgroup, self.L["soften"])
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
                if "eyelashes" in part:
                    # the CC0 lash cards are long (made for an alpha texture); drawn solid they read as a thick black
                    # eyeliner band → pull every lash point 45 % of the way back to the lid edge it grows from
                    # (roots = the lash points lying on the lid; each point moves toward its nearest root)
                    from scipy.spatial import cKDTree
                    lid_ids = np.where(np.linalg.norm(self.V[:BODY_END] - self.V[ids].mean(axis=0), axis=1) < 0.04)[0]
                    d_body, _ = cKDTree(self.V[lid_ids]).query(self.V[ids])
                    roots = self.V[ids][d_body <= np.percentile(d_body, 30)]
                    _, nn = cKDTree(roots).query(self.V[ids])
                    root = roots[nn]
                    lash_len = float(self.L.get("lash_len", self.LASH_LEN)) if self.L else self.LASH_LEN
                    self.V[ids] = root + (self.V[ids] - root) * (lash_len + 0.12 * float(np.clip(1 - 2 * gender, 0, 1)))
                ob = self._mesh(f"{name}_{part.split('-', 1)[1]}", ids, [faces[i] for i in fi], None, None)
                self.parts[part] = ob
        self._unit_keys()
        self.arm = self._rig()
        self._skin_weights()
        tone = M.PAL.get(skin, skin)
        if lip is None:    # lips a little deeper and rosier than the skin itself (one pink for all looked like lipstick)
            lip = _mix_hex(_shade_hex(tone, 0.86), "#B0545A", 0.38)
        if eye_color is None:   # brown is the world's most common eye colour; lighter skin may draw from more
            rng_e = np.random.default_rng(seed + 7)
            lum = sum(int(tone.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)) / 765
            pool = ["#5B3A24", "#4A2F1E", "#6B4A2E"] + (["#4E6E8E", "#5D7A4A", "#7A6A4A"] if lum > 0.62 else [])
            eye_color = pool[int(rng_e.integers(len(pool)))]
        self._materials(skin, lip)
        self._eyes(eye_color)
        hcol_ = _shade_hex(hair_color, self.L.get("hair_shade", 1.0)) if self.L else hair_color   # look: deeper hair
        self.hair = self._hair(hair, hcol_) if hair and hair != "bald" else None
        if self.L and self.L.get("root_shade") and self.hair is not None and getattr(self, "_hair_grid", None):
            self._hairline_shade(hcol_, skin, float(self.L["root_shade"]))
        if brows:
            # brows stay a touch darker than grey/blond hair (white brows on an older man washed the face out) and
            # women get the thinner, higher-arched profile
            lum_h = sum(int(hair_color.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)) / 765
            bcol = _mix_hex(hair_color, "#3A2C24", 0.45) if lum_h > 0.4 else hair_color
            self.brows = self._brows(bcol, "thin" if gender < 0.35 else "natural")
        else:
            self.brows = None
        if self.L and self.job and not outfit:
            from . import wardrobe                   # look only: a real outfit for the job
            outfit = wardrobe.outfit_for(self.job)
        self.clothes = self._outfit(outfit or {})
        if self.L and self.job:
            from . import wardrobe
            self.wardrobe = wardrobe.dress(self)
        if self.L and self.L.get("head2"):
            from . import head2 as _h2               # look only: the new head on the same skeleton and controls
            self.h2 = _h2.attach(self, self.L["head2"], head2, M.PAL.get(self._tone_used, self._tone_used))
        for ob in self.coll.objects:
            if ob.type == "MESH" and subdiv and ob not in (self.eye_l, self.eye_r, self.cornea_l, self.cornea_r) \
                    and not ob.get("no_subdiv"):
                s = ob.modifiers.new("Subdiv", "SUBSURF")
                s.levels = 0
                s.render_levels = subdiv
        self.arm.location = loc
        self._pose_cache = {}
        log(f"human '{name}' built: {len(self.body.data.vertices)} body verts, "
            f"{len(self.body.data.shape_keys.key_blocks) - 1} face units")

    # ---------------------------------------------------------------- build helpers
    def _face_targets(self, face, seed, gender=0.5):
        """A unique face: explicit {'nose/nose-scale-horiz-incr': 0.4, …} plus small seeded variety."""
        # house style: slightly larger eyes read better at phone size (applied to everyone, before the seeded variety)
        # + smooth, non-anatomical chests (all-ages explainer look; under knit shirts the point showed through)
        # + OPEN eyes: the CC0 base lids sit half-closed (sleepy, "dead" stare at full size — owner asked for
        #   characters that look pleasing and normal, 2026-12-14): raise the lid height and the upper fold
        out = {"eyes/l-eye-scale-incr": 0.35, "eyes/r-eye-scale-incr": 0.35, "breast/breast-point-decr": 1.0}
        for sd in ("l", "r"):
            out.update({f"eyes/{sd}-eye-height1-incr": 0.5, f"eyes/{sd}-eye-height2-incr": 0.7,
                        f"eyes/{sd}-eye-height3-incr": 0.4, f"eyes/{sd}-eye-eyefold-up": 0.5})
        # FEMININE face for women (owner 2026-12-14: the bun woman read as a man — broad jaw, thick neck, low flat
        # brows). MakeHuman's gender macro alone leaves the jaw and neck wide; scaled by how female the person is.
        fem = float(np.clip(1.0 - 2.0 * gender, 0.0, 1.0))
        if fem > 0:
            for path, val in (("chin/chin-width-decr", 0.45), ("chin/chin-triangle", 0.15), ("head/head-oval", 0.35),
                              ("neck/neck-scale-horiz-decr", 0.5), ("neck/measure-neck-circ-decr", 0.35),
                              ("mouth/mouth-upperlip-volume-incr", 0.3), ("mouth/mouth-lowerlip-volume-incr", 0.35),
                              ("mouth/mouth-cupidsbow-incr", 0.35), ("eyebrows/eyebrows-trans-up", 0.35),
                              ("nose/nose-scale-horiz-decr", 0.2), ("cheek/l-cheek-bones-incr", 0.2),
                              ("cheek/r-cheek-bones-incr", 0.2),
                              # an ADULT face: a little longer and narrower, eyes not enlarged as much (with the
                              # house eye boost the bob woman read as a 12-year-old, 2026-12-14)
                              ("head/head-scale-vert-incr", 0.18), ("head/head-scale-horiz-decr", 0.12),
                              ("cheek/l-cheek-volume-decr", 0.25), ("cheek/r-cheek-volume-decr", 0.25),
                              ("eyes/l-eye-scale-incr", -0.12), ("eyes/r-eye-scale-incr", -0.12)):
                out[path] = out.get(path, 0.0) + val * fem
        L = getattr(self, "L", None)
        if L:
            for path, val in {**L.get("face", {}), **L.get("body", {})}.items():
                for p_ in ([path.replace("{s}", "l"), path.replace("{s}", "r")] if "{s}" in path else [path]):
                    out[p_] = out.get(p_, 0.0) + val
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
            manly = ("chin/chin-width-incr", "head/head-square", "neck/neck-scale-horiz-incr", "nose/nose-hump-incr",
                     "nose/nose-scale-horiz-incr", "chin/chin-prominent-incr")
            for paths, lo, hi in pool:
                if fem > 0 and paths[0] in manly:          # women draw only the softer half of these ranges
                    hi = lo + (hi - lo) * (1 - 0.7 * fem)
                v = float(rng.uniform(lo, hi))
                if L:
                    v *= L.get("variety", 1.0)
                    if "eye-bag" in paths[0]:
                        v = 0.0
                for p in paths:
                    if (DATA / "targets" / (p + ".target.gz")).exists() and p not in (face or {}):
                        out[p] = out.get(p, 0.0) + v
        return {k + ("" if k.endswith(".gz") else ".target.gz"): v for k, v in out.items()}

    def _big_head(self, V, groups, s):
        """Look only: the head grows by `s` about the base of the neck, blended in smoothly up the neck, so the same
        body carries a bigger, friendlier head. Returns the new vertices and the per-vertex scale (the face units are
        scaled by it too, or a smile on a bigger head would be a smaller smile)."""
        neck = V[_group_indices(groups, "joint-neck")].mean(axis=0)
        head = V[_group_indices(groups, "joint-head")].mean(axis=0)
        # starts ABOVE the collar line (lower, the shoulders grew too and skin showed beside the neckband)
        z0, z1 = neck[2] + 0.03, neck[2] + 0.8 * (head[2] - neck[2]) + 0.02
        t = np.clip((V[:, 2] - z0) / max(1e-6, z1 - z0), 0, 1)
        w = t * t * (3 - 2 * t)
        near = np.abs(V[:, 0] - neck[0]) < 0.16          # never the raised hand of a posed helper: the head only
        k = 1.0 + (s - 1.0) * w * near
        piv = np.array([neck[0], neck[1], z0])
        return piv + (V - piv) * k[:, None], k

    def _big_eyes(self, V, groups, k):
        """Look only: each eye, with its lids, lashes and socket, grows by `k` about its own centre, fading out over
        the brow and cheek. (The CC0 'eye scale' target barely changes the size once the head itself is bigger; a
        designed face needs eyes that are clearly a size up.) The face units there are scaled with it."""
        V = V.copy()
        mid_x = (V[_group_indices(groups, "helper-l-eye")].mean(axis=0)[0]
                 + V[_group_indices(groups, "helper-r-eye")].mean(axis=0)[0]) / 2
        for side in ("l", "r"):
            ids = _group_indices(groups, f"helper-{side}-eye")
            c = V[ids].mean(axis=0)
            r_eye = float(np.linalg.norm(V[ids] - c, axis=1).mean())
            rel = V - c
            d = np.linalg.norm(rel * np.array([1.0, 0.7, 1.0]), axis=1)
            r0, r1 = r_eye * 1.45, r_eye * 3.0
            t = np.clip((r1 - d) / (r1 - r0), 0, 1)
            w = t * t * (3 - 2 * t)
            sgn = 1.0 if c[0] > mid_x else -1.0
            w = w * np.clip(((V[:, 0] - mid_x) * sgn + 0.004) / 0.008, 0, 1)      # stops at the middle of the nose
            f = 1.0 + (k - 1.0) * w
            V = c + rel * f[:, None]
            # the eye also moves OUT by about what it grew, so the inner corners stay where they were (grown in
            # place, the two eyes closed in on the nose and pinched the bridge into creases)
            V[:, 0] += sgn * (k - 1.0) * r_eye * 0.95 * w
            # and a little FORWARD: a deep-set enlarged eye sat in a shadowed hollow (dark rings on deep skin)
            V[:, 1] -= float(self.L.get("eye_fwd", 0.0)) * w
            if self._hs is not None:
                self._hs = self._hs * f
            else:
                self._hs = f
        return V

    def _soften_skin(self, V, groups, faces, fgroup, cfg):
        """Look only: the head and neck lose the small REAL forms (the hollow under the eye, the fold from nose to
        mouth, neck sinews) and keep the big designed ones. Blind review 2026-12-29: the hollow under an enlarged eye
        read as bruised rings on deep skin, and a lined neck read as old. A weighted Laplacian pass on the body
        vertices; the lid rims, the lips and the ears are held so eyes still close and the mouth keeps its line."""
        import scipy.sparse as sp
        V = V.copy()
        nb = BODY_END
        rows, cols = [], []
        for i, f in enumerate(faces):
            if fgroup[i] != "body" or max(f) >= nb:
                continue
            n = len(f)
            for k in range(n):
                a_, b_ = f[k], f[(k + 1) % n]
                rows += [a_, b_]
                cols += [b_, a_]
        A = sp.coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(nb, nb)).tocsr()
        A.data[:] = 1.0
        deg = np.asarray(A.sum(axis=1)).ravel()
        deg[deg == 0] = 1.0
        A = sp.diags(1.0 / deg) @ A
        self._adj = A
        B = V[:nb]
        ce = [V[_group_indices(groups, f"helper-{sd}-eye")].mean(axis=0) for sd in ("l", "r")]
        r_eye = float(np.linalg.norm(V[_group_indices(groups, "helper-l-eye")] - ce[0], axis=1).mean())
        neck = V[_group_indices(groups, "joint-neck")].mean(axis=0)
        mouth = V[np.r_[_group_indices(groups, "helper-upper-teeth"), _group_indices(groups, "helper-lower-teeth")]]
        mc = mouth.mean(axis=0)
        mc[1] = mouth[:, 1].min()
        eye_z = (ce[0][2] + ce[1][2]) / 2
        cx = (ce[0][0] + ce[1][0]) / 2

        def ss(x):
            x = np.clip(x, 0, 1)
            return x * x * (3 - 2 * x)

        w = np.full(nb, float(cfg.get("base", 0.0)))
        # stronger where the real small forms sit: under the eyes, the cheeks, round the mouth, the neck
        low = np.zeros(nb)
        for c in ce:
            rel = B - c
            u = ss((2.1 * r_eye - np.abs(rel[:, 0])) / (0.7 * r_eye)) * ss((-rel[:, 2] - 0.55 * r_eye) / (0.5 * r_eye)) \
                * ss((rel[:, 2] + 3.6 * r_eye) / (1.0 * r_eye)) * (rel[:, 1] < 1.6 * r_eye)
            low = np.maximum(low, u)
        w = np.maximum(w, low * float(cfg.get("under_eye", 1.0)))
        front = (np.abs(B[:, 0] - cx) < 0.8 * r_eye) & (B[:, 1] < mc[1] + 0.02) & (B[:, 2] > neck[2]) & (B[:, 2] < mc[2])
        chin_z = float(B[front, 2].min()) if front.any() else eye_z - 6.5 * r_eye
        nk = ss((chin_z - 0.012 - B[:, 2]) / 0.012)                            # clearly below the chin: the neck
        w = np.maximum(w, nk * float(cfg.get("neck", 0.9)))
        # held: lid rims, lips, ears, and everything below the base of the neck
        for c in ce:
            d = np.linalg.norm(B - c, axis=1)
            w *= ss((d - 1.12 * r_eye) / (0.4 * r_eye))
        dm = np.linalg.norm((B - mc) * np.array([0.8, 1.0, 1.6]), axis=1)
        w *= float(cfg.get("lips", 0.3)) + (1 - float(cfg.get("lips", 0.3))) * ss((dm - 1.6 * r_eye) / (0.9 * r_eye))
        band = (B[:, 2] > eye_z + 2.4 * r_eye) & (B[:, 2] < eye_z + 3.6 * r_eye)
        hw = float(np.abs(B[band, 0] - cx).max()) if band.any() else 0.08
        ear = ss((np.abs(B[:, 0] - cx) - 0.96 * hw) / (0.06 * hw)) * (B[:, 2] > eye_z - 4.5 * r_eye) \
            * (B[:, 2] < eye_z + 2.4 * r_eye)
        w *= 1 - 0.85 * ear
        w *= ss((B[:, 2] - (neck[2] - 0.02)) / 0.03)
        lam = float(cfg.get("lam", 0.5))
        for _ in range(int(cfg.get("passes", 14))):
            B = B + (w * lam)[:, None] * (A @ B - B)
        fill = float(cfg.get("under_fill", 0.0))
        if fill:
            # the groove under the lower lid is FILLED (moved forward). Measured 2026-12-29: with all skin paint off
            # the dark ring on deep skin was still there, so it is the shadow of the lid rim over a groove, not colour.
            for c in ce:
                rel = B - c
                g = np.exp(-0.5 * ((rel[:, 2] + 1.6 * r_eye) / (0.68 * r_eye)) ** 2) \
                    * ss((2.3 * r_eye - np.abs(rel[:, 0])) / (0.9 * r_eye)) * (rel[:, 1] < 1.6 * r_eye)
                B[:, 1] -= fill * g
        moved = np.linalg.norm(B - V[:nb], axis=1)
        log(f"soften: {int((w > 0.05).sum())} vertices, moved max {moved.max() * 1000:.1f} mm, mean {moved[w > 0.05].mean() * 1000:.2f} mm")
        V[:nb] = B
        return V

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
            if self.L and self._adj is not None and u.startswith("mouth-") and self.L.get("unit_soften", 0):
                D = np.zeros((BODY_END, 3))
                for gi, d in acc.items():
                    if gi < BODY_END:
                        D[gi] = d
                for _ in range(int(self.L["unit_soften"])):
                    D = D + 0.5 * (self._adj @ D - D)
                for gi in np.where(np.linalg.norm(D, axis=1) > 2e-5)[0]:
                    acc[int(gi)] = D[gi]
            for ob in objs:
                ids = ob["mh_ids"]
                lookup = {v: i for i, v in enumerate(ids)}
                kb = ob.shape_key_add(name=u, from_mix=False)
                for gi, d in acc.items():
                    li = lookup.get(gi)
                    if li is not None:
                        if self._hs is not None:
                            d = d * float(self._hs[gi])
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
        self._tone = tone
        if self.L and self.L.get("skin_rich"):
            # look only: living skin is a little deeper and more coloured than the base tones, which washed out to
            # pale wax under the soft key; deep tones gain saturation instead of going grey
            import colorsys
            hx = M.PAL.get(tone, tone).lstrip("#")
            r_, g_, b_ = (int(hx[i:i + 2], 16) / 255 for i in (0, 2, 4))
            hh, ss, vv = colorsys.rgb_to_hsv(r_, g_, b_)
            k = float(self.L["skin_rich"])
            # deep tones (blind review 2026-12-29: "muddy", "over-saturated red-orange"): no extra colour, and a
            # little LIGHTER, so the face keeps its form in the same light as everyone else
            deep_ = float(np.clip((0.72 - vv) / 0.3, 0, 1))
            ss = min(1.0, ss * (1 + 0.2 * k * (1 - deep_) - 0.1 * k * deep_))
            hh = (hh - 0.012 * k * vv) % 1.0          # light tones a little pinker, never yellow
            vv = min(1.0, vv * (1 - 0.13 * k * vv) * (1 + 0.2 * k * deep_))
            tone = "#%02X%02X%02X" % tuple(int(round(c * 255)) for c in colorsys.hsv_to_rgb(hh, ss, vv))
        self._tone_used = tone
        sk = M.skin(f"{self.name}_skin", tone)
        nt = sk.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        if self.L and self.L.get("skin"):          # softer, less glossy skin: gloss is what reads as plastic
            sp = self.L["skin"]
            for key, inp in (("rough", "Roughness"), ("coat", "Coat Weight"), ("sss", "Subsurface Weight")):
                if key in sp and inp in bsdf.inputs and not bsdf.inputs[inp].is_linked:
                    val = sp[key]
                    if key == "rough":       # the same gloss reads far stronger on a dark tone
                        hx = M.PAL.get(tone, tone).lstrip("#")
                        val = min(0.8, val + 0.22 * (1 - sum(int(hx[i:i + 2], 16) for i in (0, 2, 4)) / 765))
                    bsdf.inputs[inp].default_value = val
        # lips + nails from the CC0 UV masks (multiply a little colour into the skin)
        base_link = bsdf.inputs["Base Color"].links[0].from_socket if bsdf.inputs["Base Color"].is_linked else None
        col = base_link
        for mask, colour, amt in (("mpfb_lips.jpg", lip, (self.L.get("lip_amt", 0.55) if self.L else 0.55)),
                                  ("mpfb_fingernails.jpg", "#F0C8BE", 0.6),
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
        # living-skin tint (cheeks, nose, ears warmer; lids a touch darker) + the eye-socket shade, painted per vertex
        tint, socket = self._skin_paint()
        if col is not None:
            at = nt.nodes.new("ShaderNodeAttribute")
            at.attribute_name = "skin_tint"
            _, fac, A, B, res = M.mix_rgb(nt, "MULTIPLY")
            fac.default_value = 1.0
            nt.links.new(col, A)
            nt.links.new(at.outputs["Color"], B)
            sa = nt.nodes.new("ShaderNodeAttribute")
            sa.attribute_name = "eye_socket"
            _, fac2, A2, B2, res2 = M.mix_rgb(nt)
            nt.links.new(res, A2)
            B2.default_value = hex_lin("#6E4440")          # shadowed conjunctiva pink, never a red SSS glow
            if self.L:      # look only: the lid rim is the skin, a shade deeper (a dark ring read as tired eyes)
                B2.default_value = hex_lin(_mix_hex(M.PAL.get(tone, tone), "#7A4A44", 0.38))
            nt.links.new(sa.outputs["Fac"], fac2)
            col = res2
            # no subsurface glow inside the socket
            inv = nt.nodes.new("ShaderNodeMath")
            inv.operation = "MULTIPLY_ADD"
            inv.inputs[1].default_value = -bsdf.inputs["Subsurface Weight"].default_value
            inv.inputs[2].default_value = bsdf.inputs["Subsurface Weight"].default_value
            nt.links.new(sa.outputs["Fac"], inv.inputs[0])
            nt.links.new(inv.outputs[0], bsdf.inputs["Subsurface Weight"])
        if col is not None:
            nt.links.new(col, bsdf.inputs["Base Color"])
        M.assign(self.body, sk)
        teeth = M.tactile("teeth", "#F3EEE3", roughness=0.25, sss=0.2, coat=0.3, variation=0)
        if self.L and self.L.get("teeth_glow"):
            # look only: inside an open mouth the teeth get almost no light and the mouth read as a black, toothless
            # slot (blind review 2026-12-29). A little light of their own keeps them a clean off-white row.
            teeth = M.tactile("teeth_look", "#F3EEE3", roughness=0.3, sss=0.0, coat=0.2, variation=0)
            for n_ in teeth.node_tree.nodes:
                if n_.type == "BSDF_PRINCIPLED":
                    n_.inputs["Emission Color"].default_value = (0.9, 0.86, 0.78, 1)
                    n_.inputs["Emission Strength"].default_value = float(self.L["teeth_glow"])
        tongue = M.tactile("tongue", "#8E4148", roughness=0.45, sss=0.1, coat=0.1, variation=0)   # (bright red = a "bean")
        lash = M.plastic("lashes", (self.L.get("lash_color", "#3B2B22") if self.L else "#3B2B22"), roughness=0.7,
                         coat=0.0, spec=0.1)
        for k, ob in self.parts.items():
            if "teeth" in k:
                M.assign(ob, teeth)
            elif "tongue" in k:
                M.assign(ob, tongue)
            elif "eyelashes" in k:
                M.assign(ob, lash)

    def _skin_paint(self):
        """Per-vertex colour on the body: 'skin_tint' (RGB multiplier — real faces are warmer/redder on the cheeks, nose
        tip and ears and slightly darker on the eyelids; flat one-colour skin reads as plastic) and 'eye_socket'
        (1 on the inner socket surface that curves back behind the eyeball: its normal faces the eye centre)."""
        V = self.V[:BODY_END]
        me = self.body.data
        N = np.zeros((len(me.vertices), 3))
        me.vertices.foreach_get("normal", N.ravel())
        tint = np.ones((len(V), 3))
        sock = np.zeros(len(V))
        red = np.array([1.0, 0.80, 0.78])           # multiply toward this = warmer, redder
        blush = float(self.L.get("blush", 1.0)) if self.L else 1.0
        if self.L and self.L.get("blush_bright"):
            # look only: a multiply toward red also DARKENS; on deep skin the cheek blush under the eye read as a
            # bruise (blind review 2026-12-29). Keep most of the brightness: the cheek gets redder, not darker.
            lum = 0.2126 * red[0] + 0.7152 * red[1] + 0.0722 * red[2]
            red = red / (1 - float(self.L["blush_bright"]) * (1 - lum))
        def warm(center, radius, amount):
            amount = min(0.95, amount * blush)
            w = np.exp(-np.sum((V - center) ** 2, axis=1) / (2 * radius ** 2)) * amount
            tint[:] = tint * (1 - w[:, None]) + tint * red * w[:, None]
        eyes = []
        for side in ("l", "r"):
            c0 = self.V[_group_indices(self.groups, f"helper-{side}-eye")].mean(axis=0)
            eyes.append(c0)
            rel = V - c0
            d = np.linalg.norm(rel, axis=1)
            if self.L:
                # look only: bigger heads and eyes — measure everything in units of THIS eye (the fixed millimetres
                # below were tuned on the base head and landed on the cheek of a bigger one)
                lid_now = float(np.sort(d)[:8].mean())
                d = d * (self.LID0 / max(1e-6, lid_now))
                tl_ = hex_lin(M.PAL.get(self._tone, self._tone))
                deep_e = float(np.clip((0.22 - (0.2126 * tl_[0] + 0.7152 * tl_[1] + 0.0722 * tl_[2])) / 0.16, 0, 1))
                if self.L.get("crease"):
                    up_ = rel[:, 2] > 0.002
                    band = np.exp(-((d - 0.0235) / 0.0022) ** 2) * up_ * (np.abs(rel[:, 0]) < 0.03)
                    # (on deep skin every darkening round the eye adds up to a ring: almost none there)
                    tint *= 1 - (band * float(self.L["crease"]) * (1 - 0.8 * deep_e))[:, None] * np.array([1.0, 1.15, 1.2])
            near = d < 0.021
            inward = np.einsum("ij,ij->i", N, -rel / (d[:, None] + 1e-9))
            sk_ = near * np.clip((inward - 0.05) / 0.35, 0, 1)
            if self.L:      # look only: under the eye the socket shade drew a tired ring (tested with it off)
                sk_ = sk_ * np.where(rel[:, 2] < 0.0, float(self.L.get("socket_low", 1.0)), 1.0) * (1 - 0.7 * deep_e)
            sock = np.maximum(sock, sk_)
            # eyelids: a soft, slightly cooler darkening just above and below the opening
            lid = np.exp(-((d - 0.017) / 0.004) ** 2) * (d < 0.024)
            tint *= 1 - (lid * (0.07 * (1 - 0.9 * deep_e) if self.L else 0.07))[:, None] * np.array([1.0, 1.25, 1.1])
            out = 1 if c0[0] > 0 else -1
            kk = (lid_now / self.LID0) if self.L else 1.0
            if self.L and self.L.get("blush_bright"):
                warm(c0 + np.array([out * 0.018, -0.004, -0.041]) * kk, 0.02 * kk, 0.55)      # cheek apple, clear of the eye
                if self.L.get("under_eye_lift"):
                    # the skin right under the eye a little LIGHTER (what a make-up artist does): the shaded hollow
                    # there read as tired rings, most of all on deep skin, where it gets a bigger lift
                    tl = hex_lin(M.PAL.get(self._tone, self._tone))
                    deep = float(np.clip((0.22 - (0.2126 * tl[0] + 0.7152 * tl[1] + 0.0722 * tl[2])) / 0.16, 0, 1))
                    ce_ = c0 + np.array([out * 0.002, -0.006, -0.0185]) * kk
                    q_ = (V - ce_) / (np.array([0.019, 0.02, 0.0095]) * kk)
                    wl = np.exp(-0.5 * np.sum(q_ ** 2, axis=1)) * float(self.L["under_eye_lift"]) * (1 + 2.4 * deep)
                    tint *= (1 + wl)[:, None] * np.array([1.0, 0.985, 0.97])
            else:
                warm(c0 + np.array([out * 0.016, -0.004, -0.034]) * kk, (0.023 if self.L else 0.017) * kk, 0.55)      # cheek
        # MOUTH interior (lining behind the lips): faces whose normal points back toward the middle of the mouth,
        # behind the front of the teeth. Lit by SSS it glowed bright red in every open mouth (2026-12-14).
        tids = np.r_[_group_indices(self.groups, "helper-upper-teeth"), _group_indices(self.groups, "helper-lower-teeth")]
        if len(tids):
            tc = self.V[tids].mean(axis=0)
            front_y = self.V[tids][:, 1].min()
            rel = tc - V
            d = np.linalg.norm(rel, axis=1)
            inward = np.einsum("ij,ij->i", N, rel / (d[:, None] + 1e-9))
            inside = (d < 0.045) & (V[:, 1] > front_y - 0.004)
            sock = np.maximum(sock, inside * np.clip((inward - 0.0) / 0.3, 0, 1) * 1.0)
        mid = (eyes[0] + eyes[1]) / 2
        face = V[np.abs(V[:, 0] - mid[0]) < 0.01]
        face = face[(face[:, 2] < mid[2] - 0.015) & (face[:, 2] > mid[2] - 0.06)]
        tip = face[np.argmin(face[:, 1])]
        warm(tip, 0.011, 0.45)                                                   # nose tip
        for sgn in (1, -1):                                                      # ears
            ear = V[(np.sign(V[:, 0] - mid[0]) == sgn) & (np.abs(V[:, 2] - (mid[2] - 0.025)) < 0.03)]
            if len(ear):
                e = ear[np.argmax(np.abs(ear[:, 0] - mid[0]))]
                warm(e, 0.02, 0.45)
        ca = me.color_attributes.new("skin_tint", "FLOAT_COLOR", "POINT")
        ca.data.foreach_set("color", np.c_[np.clip(tint, 0, 1.6 if self.L else 1), np.ones(len(V))].ravel())
        sa = me.attributes.new("eye_socket", "FLOAT", "POINT")
        sa.data.foreach_set("value", sock)
        return tint, sock

    def _eyes(self, iris_hex):
        """Eyeballs sized from the base-mesh eye helpers; front (iris) points along −Y; cornea = clear gloss shell."""
        self.look_target = bpy.data.objects.new(f"{self.name}_LookAt", None)
        self.coll.objects.link(self.look_target)
        mat = self._eye_material(iris_hex)
        cor = M.glass("cornea", tint="#FFFFFF", roughness=0.02, ior=1.376, transmission=1.0)
        if self.L and self.L.get("catch"):
            cor = self._cornea_look(self.L["catch"])
        out = []
        for side in ("l", "r"):
            ids = _group_indices(self.groups, f"helper-{side}-eye")
            pts = self.V[ids]
            c = pts.mean(axis=0)
            r_help = float(np.linalg.norm(pts - c, axis=1).mean())
            lid = float(np.sort(np.linalg.norm(self.V[:BODY_END] - c, axis=1))[:8].mean())
            r = min(r_help * 0.98, lid * 0.955)        # the ball sits just inside the lids (never pokes through)
            # A bigger ball whose centre sits further BACK: the front (cornea) stays where it was, but the sides fill
            # the outer corner of the socket (2026-12-14 close-up: a red sliver of the head's inside showed there
            # once the lids were opened). The pivot also moves back toward a real eyeball's centre.
            grow = float(self.L.get("eye_grow", self.EYE_GROW)) if self.L else self.EYE_GROW
            if self.L:
                # look only: enlarged eyes open the LOWER lid away from the ball on some faces; a dark gap showed
                # under the eye (read as tired rings). Lower the ball toward the lower lid by part of that gap.
                B_ = self.V[:BODY_END] - c
                dB = np.linalg.norm(B_, axis=1)
                low = (B_[:, 2] < -0.55 * dB) & (B_[:, 1] < 0.004) & (dB < 0.03)
                if low.sum() >= 6:
                    lid_low = float(np.sort(dB[low])[:6].mean())
                    drop_ = float(np.clip(0.8 * (lid_low - lid), 0.0, 0.0028))
                    log(f"eye {side}: lid {lid * 1000:.1f} mm, lower lid {lid_low * 1000:.1f} mm, ball lowered {drop_ * 1000:.2f} mm")
                    c = c + np.array([0.0, 0.0, -drop_])
            c = c + np.array([0.0, r * (grow - 1.0), 0.0])
            r = r * grow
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

    def _cornea_look(self, c):
        """Look only: the clear cornea plus a PAINTED catchlight, the way animated films do it. A small bright spot sits
        at one fixed place on each eye as the camera sees it (up and to the left), in every shot and under any light:
        an eye without a catchlight is the 'dead stare'. Only the camera sees it (it lights nothing)."""
        m = M.glass(f"{self.name}_cornea", tint="#FFFFFF", roughness=0.02, ior=1.376, transmission=1.0)
        nt = m.node_tree
        out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
        surf = out.inputs["Surface"].links[0].from_socket
        geo = nt.nodes.new("ShaderNodeNewGeometry")

        def vm(op, a, b=None, scale=None):
            n = nt.nodes.new("ShaderNodeVectorMath")
            n.operation = op
            for sock, val in ((n.inputs[0], a), (n.inputs[1], b)):
                if val is None:
                    continue
                if hasattr(val, "is_linked") or hasattr(val, "node"):
                    nt.links.new(val, sock)
                else:
                    sock.default_value = val
            if scale is not None:
                n.inputs["Scale"].default_value = scale
            return n.outputs["Value"] if op == "DOT_PRODUCT" else n.outputs["Vector"]

        inc, nor = geo.outputs["Incoming"], geo.outputs["Normal"]
        right = vm("NORMALIZE", vm("CROSS_PRODUCT", (0.0, 0.0, 1.0), inc))       # screen right, whatever the camera
        up = vm("CROSS_PRODUCT", inc, right)
        cz = (max(0.0, 1.0 - c["x"] ** 2 - c["y"] ** 2)) ** 0.5
        hdir = vm("NORMALIZE", vm("ADD", vm("ADD", vm("SCALE", right, scale=c["x"]), vm("SCALE", up, scale=c["y"])),
                                  vm("SCALE", inc, scale=cz)))
        d = vm("DOT_PRODUCT", nor, hdir)
        mr = nt.nodes.new("ShaderNodeMapRange")
        mr.interpolation_type = "SMOOTHSTEP"
        mr.inputs["From Min"].default_value = c.get("size", 0.9935)
        mr.inputs["From Max"].default_value = min(0.9999, c.get("size", 0.9935) + 0.0022)
        nt.links.new(d, mr.inputs["Value"])
        lp = nt.nodes.new("ShaderNodeLightPath")
        mu = nt.nodes.new("ShaderNodeMath")
        mu.operation = "MULTIPLY"
        nt.links.new(mr.outputs["Result"], mu.inputs[0])
        nt.links.new(lp.outputs["Is Camera Ray"], mu.inputs[1])
        em = nt.nodes.new("ShaderNodeEmission")
        em.inputs["Color"].default_value = (1.0, 0.98, 0.95, 1.0)
        em.inputs["Strength"].default_value = c.get("strength", 3.0)
        mx = nt.nodes.new("ShaderNodeMixShader")
        nt.links.new(mu.outputs[0], mx.inputs["Fac"])
        nt.links.new(surf, mx.inputs[1])
        nt.links.new(em.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs["Surface"])
        return m

    def _eye_material(self, iris_hex):
        if self.L and self.L.get("iris_gain"):
            # look only: a lighter, more coloured iris (a very dark iris is a black hole at phone size)
            g = float(self.L["iris_gain"])
            rgb = [int(iris_hex.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
            mx_ = max(rgb)
            rgb = [min(255, int((mx_ - (mx_ - v) * 1.15) * g + 10)) for v in rgb]
            iris_hex = "#%02X%02X%02X" % tuple(max(0, v) for v in rgb)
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
        # iris a touch larger than anatomy (≈32° half-angle) and a generous pupil: friendlier, more alive at phone size
        dk = "#%02X%02X%02X" % tuple(int(int(iris_hex[i:i + 2], 16) * 0.45) for i in (1, 3, 5))
        lt = "#%02X%02X%02X" % tuple(min(255, int(int(iris_hex[i:i + 2], 16) * 1.22 + 12)) for i in (1, 3, 5))
        ik = float(self.L.get("iris", 1.0)) if self.L else 1.0
        ip = (lambda p: p) if ik == 1.0 else (lambda p: float(np.cos(min(1.2, np.arccos(p) * ik))))
        for pos, colr in ((0.83, "#E9E1D8"), (0.842, "#1B2024"),        # soft sclera edge + dark limbal ring
                          (0.856, dk), (0.90, iris_hex), (0.935, lt), (0.948, lt), (0.953, "#07090B")):
            pos = ip(pos)
            e = cr.elements.new(pos)
            e.color = hex_lin(colr)
        nt.links.new(dot.outputs["Value"], ramp.inputs["Fac"])
        # radial fibres: noise driven by the angle around the eye's axis, only inside the iris band
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(nrm.outputs[0], sep.inputs[0])
        at = nt.nodes.new("ShaderNodeMath")
        at.operation = "ARCTAN2"
        nt.links.new(sep.outputs["X"], at.inputs[0])
        nt.links.new(sep.outputs["Z"], at.inputs[1])
        cmb = nt.nodes.new("ShaderNodeCombineXYZ")
        sc_a = nt.nodes.new("ShaderNodeMath")
        sc_a.operation = "MULTIPLY"
        sc_a.inputs[1].default_value = 7.0
        nt.links.new(at.outputs[0], sc_a.inputs[0])
        nt.links.new(sc_a.outputs[0], cmb.inputs["X"])
        sc_d = nt.nodes.new("ShaderNodeMath")
        sc_d.operation = "MULTIPLY"
        sc_d.inputs[1].default_value = 12.0
        nt.links.new(dot.outputs["Value"], sc_d.inputs[0])
        nt.links.new(sc_d.outputs[0], cmb.inputs["Y"])
        fib = nt.nodes.new("ShaderNodeTexNoise")
        fib.inputs["Scale"].default_value = 3.0
        fib.inputs["Detail"].default_value = 6.0
        nt.links.new(cmb.outputs[0], fib.inputs["Vector"])
        band = nt.nodes.new("ShaderNodeMapRange")              # 1 inside the iris band, 0 elsewhere
        band.interpolation_type = "SMOOTHSTEP"
        band.inputs["From Min"].default_value = ip(0.842)
        band.inputs["From Max"].default_value = ip(0.86)
        nt.links.new(dot.outputs["Value"], band.inputs["Value"])
        cut = nt.nodes.new("ShaderNodeMapRange")
        cut.interpolation_type = "SMOOTHSTEP"
        cut.inputs["From Min"].default_value = ip(0.953)
        cut.inputs["From Max"].default_value = ip(0.948)
        nt.links.new(dot.outputs["Value"], cut.inputs["Value"])
        m2 = nt.nodes.new("ShaderNodeMath")
        m2.operation = "MULTIPLY"
        nt.links.new(band.outputs["Result"], m2.inputs[0])
        nt.links.new(cut.outputs["Result"], m2.inputs[1])
        amp = nt.nodes.new("ShaderNodeMapRange")
        amp.inputs["To Min"].default_value = 0.65
        amp.inputs["To Max"].default_value = 1.35
        nt.links.new(fib.outputs["Fac"], amp.inputs["Value"])
        _, fac, A, B, res = M.mix_rgb(nt)          # A = ramp colour, B = ramp × fibre brightness
        mul = nt.nodes.new("ShaderNodeVectorMath")
        mul.operation = "SCALE"
        nt.links.new(ramp.outputs["Color"], mul.inputs[0])
        nt.links.new(amp.outputs["Result"], mul.inputs["Scale"])
        nt.links.new(ramp.outputs["Color"], A)
        if self.L and self.L.get("iris_depth"):
            gr = nt.nodes.new("ShaderNodeMapRange")       # eye-local Z: top of the iris darker, bottom lighter
            gr.inputs["From Min"].default_value = -0.5
            gr.inputs["From Max"].default_value = 0.5
            gr.inputs["To Min"].default_value = 1.0 + float(self.L["iris_depth"])
            gr.inputs["To Max"].default_value = 1.0 - 0.8 * float(self.L["iris_depth"])
            nt.links.new(sep.outputs["Z"], gr.inputs["Value"])
            mul2 = nt.nodes.new("ShaderNodeVectorMath")
            mul2.operation = "SCALE"
            nt.links.new(mul.outputs[0], mul2.inputs[0])
            nt.links.new(gr.outputs["Result"], mul2.inputs["Scale"])
            nt.links.new(mul2.outputs[0], B)
        else:
            nt.links.new(mul.outputs[0], B)
        nt.links.new(m2.outputs[0], fac)
        nt.links.new(res, b.inputs["Base Color"])
        b.inputs["Roughness"].default_value = 0.35
        b.inputs["Subsurface Weight"].default_value = 0.1
        return m

    # ---- derived parts: hair, brows, clothes. Clothes + brows are made from the body's own faces, so they carry the
    # same skin weights and face shape keys and bend with every pose and expression.
    def _derived(self, name, vmask, thickness, mat, smooth=0, straighten=6, offset_group=None, edit=None, taper=None,
                 rest_smooth=0, relax=None):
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
        if relax is not None:
            # relax = (weight_fn(co) → 0..1, radius m): SPATIAL gaussian smoothing there = cloth stretched over the
            # chest. (A topological Laplacian left the body's dense nipple patch behind as points, 2026-12-14.)
            from scipy.spatial import cKDTree
            wfn, rad = relax
            wv = wfn(co)
            import collections as _c                     # never move the open edges (collar, sleeves, hem) or the
            ecr = _c.Counter()                           # ring next to them: the collar lifted off the skin and
            adj_r = _c.defaultdict(set)                  # showed holes under the rib band (2026-12-14)
            for f in fl:
                for i in range(len(f)):
                    ecr[tuple(sorted((f[i], f[i - 1])))] += 1
                    adj_r[f[i]].add(f[i - 1])
                    adj_r[f[i - 1]].add(f[i])
            edge = {v for e, c in ecr.items() if c == 1 for v in e}
            near = set(edge)
            for _ in range(3):
                near |= {n for v in near for n in adj_r[v]}
            wv[list(near)] = 0.0
            sel = np.where(wv > 1e-3)[0]
            if len(sel):
                for _ in range(3):
                    kd = cKDTree(new)
                    # each point counts by the AREA it stands for (1 / local crowding): the body's dense nipple and
                    # navel patches otherwise out-voted their surroundings and stayed as points
                    crowd = np.array([len(x) for x in kd.query_ball_point(new, rad * 0.35)], dtype=float)
                    nb = kd.query_ball_point(new[sel], rad)
                    avg = np.empty((len(sel), 3))
                    for t, (v, ns) in enumerate(zip(sel, nb)):
                        ns = np.array(ns)
                        w = np.exp(-np.sum((new[ns] - new[v]) ** 2, axis=1) / (2 * (rad / 2) ** 2)) / crowd[ns]
                        avg[t] = (new[ns] * w[:, None]).sum(0) / w.sum()
                    new[sel] = new[sel] + wv[sel, None] * (avg - new[sel])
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
            sol.thickness_vertex_group = 0.3        # (0.12 let the skin ring under the collar poke through)
        M.assign(ob, mat)
        ob["inner_mask"] = [int(v) for v in self._inner(vmask)]
        return ob

    def _close_mask(self, m, frac=0.6, passes=3):
        """Fill pin-holes in a garment mask: a vertex left out while most of its neighbours are in (a lone vertex on
        the trapezius was cut by the neckline test and left two small triangular holes beside the collar showing
        skin, 2026-12-14). Open edges (neckline, sleeve ends) are not affected: there most neighbours are out."""
        if not hasattr(self, "_vadj"):
            import collections
            adj = collections.defaultdict(set)
            for p in self.body.data.polygons:
                vs = list(p.vertices)
                for i in range(len(vs)):
                    adj[vs[i]].add(vs[i - 1])
                    adj[vs[i - 1]].add(vs[i])
            self._vadj = adj
        m = m.copy()
        for _ in range(passes):
            add = [v for v in np.where(~m)[0] if self._vadj.get(v) and
                   np.mean([m[n] for n in self._vadj[v]]) >= frac]
            if not add:
                break
            m[add] = True
        return m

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
        # the light a garment BOUNCES onto skin is mostly desaturated: a saturated green shirt painted a green patch
        # under the jaw of a dark-skinned man (2026-12-14). Camera rays still see the full colour.
        nt = m.node_tree
        src = b.inputs["Base Color"].links[0].from_socket if b.inputs["Base Color"].is_linked else None
        lp = nt.nodes.new("ShaderNodeLightPath")
        bw = nt.nodes.new("ShaderNodeRGBToBW")
        _, fac, A, B, res = M.mix_rgb(nt)
        if src is not None:
            nt.links.new(src, A)
            nt.links.new(src, bw.inputs[0])
        else:
            A.default_value = b.inputs["Base Color"].default_value
            bw.inputs[0].default_value = b.inputs["Base Color"].default_value
        cmb = nt.nodes.new("ShaderNodeCombineColor")
        for k in range(3):
            nt.links.new(bw.outputs[0], cmb.inputs[k])
        nt.links.new(cmb.outputs[0], B)
        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = 0.75
        mx_r = nt.nodes.new("ShaderNodeMath")          # diffuse OR glossy bounce (skin reflects the shirt too)
        mx_r.operation = "MAXIMUM"
        nt.links.new(lp.outputs["Is Diffuse Ray"], mx_r.inputs[0])
        nt.links.new(lp.outputs["Is Glossy Ray"], mx_r.inputs[1])
        nt.links.new(mx_r.outputs[0], mul.inputs[0])
        nt.links.new(mul.outputs[0], fac)
        nt.links.new(res, b.inputs["Base Color"])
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
    REST_FACE = {"mouth-corner-puller": 0.14, "mouth-upward-retraction": 0.04}   # never a blank, flat mouth
    LID0 = 0.0129       # base distance eye centre → nearest lid points (m); looks rescale their eye paint by it
    LASH_LEN = 0.35     # lash cards shortened to this fraction (see __init__)
    EYE_GROW = 1.12     # eyeball radius × this, centre moved back by the same amount (see _eyes)

    HAIR = {   # hairline height as a fraction brows(0) → crown(1) at the front / side (temple) / back (negative =
        #        below the ear line, i.e. the nape), thickness on top (m), drop below the ears for hanging styles (m),
        #        extra crown lift (m). Measured against full-size close-ups 2026-12-14.
        "buzz": dict(front=0.42, thick=0.003, side_thick=0.002, drop=0.0, lift=0.0, sheen=0.2, strands=7000,
                     strand_len=0.012, strand_lift=0.0006, strand_r=0.00018, clump=0.2, clump_size=12),
        "short": dict(front=0.40, thick=0.011, side_thick=0.004, drop=0.0, lift=0.004, sheen=0.3, strands=9000,
                      strand_len=0.045, strand_lift=0.0018, clump=0.55),
        "side_part": dict(front=0.37, thick=0.013, side_thick=0.004, drop=0.0, lift=0.006, sheen=0.35, part=0.035,
                          strands=10000, strand_len=0.06, strand_lift=0.002, clump=0.6),
        "curly": dict(front=0.36, thick=0.02, side_thick=0.012, drop=0.0, lift=0.008, sheen=0.12, curl=1.0,
                      strands=11000, strand_len=0.022, strand_lift=0.004, strand_r=0.0003, clump=0.35, coils=3.0,
                      coil_r=0.0018, clump_size=10),
        "long_bob": dict(front=0.40, thick=0.009, part=0.03, side_thick=0.007, drop=0.11, lift=0.004, sheen=0.35, flow="down",
                         strands=14000, strand_len=0.2, strand_lift=0.003, clump=0.6, temple=0.0, sideburn=-0.01),
        "bun": dict(front=0.36, thick=0.005, side_thick=0.004, drop=0.0, lift=0.002, sheen=0.35, bun=True,
                    flow="back", strands=9000, strand_len=0.09, strand_lift=0.0012, clump=0.45, temple=0.0,
                    sideburn=-0.01),
        "ponytail": dict(front=0.36, thick=0.005, side_thick=0.004, drop=0.0, lift=0.002, sheen=0.35, tail=True,
                         flow="back", strands=9000, strand_len=0.09, strand_lift=0.0012, clump=0.45, temple=0.0,
                         sideburn=-0.01),
    }

    def _hair(self, style, color):
        import bmesh
        cfg_full = self.HAIR.get(style, self.HAIR["short"])
        if self.L:
            hm = self.L.get("hair", {})
            cfg_full = dict(cfg_full)
            cfg_full["side_thick"] = cfg_full.get("side_thick", min(cfg_full["thick"], 0.005)) * hm.get("side", 1.0)
            cfg_full["thick"] = cfg_full["thick"] * hm.get("thick", 1.0)
            cfg_full["lift"] = cfg_full["lift"] * hm.get("lift", 1.0)
            cfg_full.update(self.L.get("hair_styles", {}).get(style, {}))
        # hanging styles: the solid shell is only the scalp cap; the STRANDS fall from it and drape around the jaw,
        # neck and shoulders (a hanging shell read as a box / cape with a hollow plate under the chin, 2026-12-14)
        cfg = dict(cfg_full, drop=0.0, hang=cfg_full["drop"])
        V, dom, j = self._region_masks()
        headv = V[dom == "head"]
        top = headv[:, 2].max()
        eye = (j["joint-l-eye"] + j["joint-r-eye"]) / 2
        brow_z = eye[2] + 0.018
        ear_z = eye[2] - 0.02
        cx = headv[:, 0].mean()
        skull0 = headv[(headv[:, 2] > eye[2] + 0.02) & (headv[:, 2] < eye[2] + 0.07)]
        # centre on the SKULL (the mean of all head vertices sits forward, in the dense face)
        cy = float((skull0[:, 1].min() + skull0[:, 1].max()) / 2) if len(skull0) else headv[:, 1].mean()
        cz = (top + ear_z) / 2
        R = float(np.percentile(np.linalg.norm(headv - [cx, cy, cz], axis=1), 98)) * 1.25
        me = bpy.data.meshes.new(f"{self.name}_hair")
        bm = bmesh.new()
        # an ICOSPHERE (no poles): the UV sphere's top pole left a dark knot on every crown, 2026-12-14
        bmesh.ops.create_icosphere(bm, subdivisions=6, radius=R)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f"{self.name}_Hair", me)
        self.coll.objects.link(ob)
        ob.location = (cx, cy, cz)
        # RADIAL wrap: every shell point travels straight toward the skull centre and stops at the first surface it
        # meets (own ray-cast against the smoothed rest body). Nearest-surface-point wrapping pulled the whole temple
        # onto the sticking-out ear (bald temples); Blender's Shrinkwrap PROJECT sent a few crown rays through the
        # scalp into the head and left a hole on top (2026-12-14).
        from mathutils.bvhtree import BVHTree
        loc = np.array([cx, cy, cz])
        co = np.array([v.co for v in me.vertices]) + loc
        hang = np.zeros(len(co))
        for m in self.body.modifiers:
            m.show_viewport = m.type not in ("MASK", "SUBSURF")
        tmp_sd = self.body.modifiers.new("WrapSmooth", "SUBSURF")    # wrap onto a SMOOTH head, not its flat faces
        tmp_sd.levels = 2
        bpy.context.view_layer.update()
        dg = bpy.context.evaluated_depsgraph_get()
        tree = BVHTree.FromObject(self.body, dg)
        W = co.copy()
        for i in range(len(co)):
            d = Vector(loc - co[i])
            dist = d.length
            hit = tree.ray_cast(Vector(co[i]), d.normalized(), dist)
            if hit[0] is not None:
                W[i] = hit[0]
            else:                       # (should not happen) fall back to the nearest surface point
                W[i] = tree.find_nearest(Vector(co[i]))[0]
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
        # HAIRLINE as a height for every angle around the head (0 = front centre, ±π = back), drawn like a real one:
        # forehead → slightly higher temples → a sideburn down in front of the ear → up and OVER the ear → down
        # behind it → the nape. (First version cut a big oval "ear notch" that left the whole temple bald, 2026-12-14.)
        rel = W - [cx, cy, cz]
        # angles are measured around the SKULL's middle (the mean of the head vertices sits far forward because the
        # face is dense — from there the ear came out at 126° and the sideburn landed on the temple, 2026-12-14)
        skull = headv[(headv[:, 2] > eye[2] + 0.02) & (headv[:, 2] < eye[2] + 0.07)]
        cy_s = float((skull[:, 1].min() + skull[:, 1].max()) / 2) if len(skull) else cy
        theta = np.arctan2(W[:, 0] - cx, -(W[:, 1] - cy_s))
        ath = np.abs(theta)
        lat = np.abs(headv[:, 0] - cx)
        ear_pts = headv[(lat > 0.86 * lat.max()) & (headv[:, 2] < eye[2] + 0.025) & (headv[:, 2] > eye[2] - 0.07)]
        if len(ear_pts) > 4:
            ear_th = float(np.mean(np.abs(np.arctan2(ear_pts[:, 0] - cx, -(ear_pts[:, 1] - cy_s)))))
            ear_top = float(ear_pts[:, 2].max())
        else:
            ear_th, ear_top = 1.6, eye[2] + 0.005
        self.ear_theta, self.ear_top = ear_th, ear_top
        front_z = brow_z + (top - brow_z) * cfg["front"]
        temple_z = front_z + cfg.get("temple", 0.006)
        side_z = eye[2] + cfg.get("sideburn", -0.022)
        nape_z = eye[2] + cfg.get("nape", -0.088)
        kt = [0.0, 0.5, 0.95, ear_th - 0.34, ear_th - 0.17, ear_th + 0.02, ear_th + 0.3, ear_th + 0.62, np.pi]
        if cfg.get("hang"):      # long hair covers the ears: the cap comes down over them
            kz = [front_z, front_z - 0.003, front_z - 0.012, eye[2] - 0.005, eye[2] - 0.03, eye[2] - 0.04,
                  eye[2] - 0.05, eye[2] - 0.065, nape_z]
        else:
            kz = [front_z, front_z + 0.002, temple_z, side_z, side_z, ear_top + 0.007, ear_top + 0.002,
                  eye[2] - 0.05, nape_z]
        if getattr(self, "gender", 0.5) < 0.35 and not cfg.get("hang"):
            # a woman's hairline is a ROUNDED arch that starts curving down early and meets the ear without a corner
            # or a sideburn (the short-hair knots gave the bun woman a square, mannish cap, 2026-12-14)
            kz = [front_z, front_z - 0.003, front_z - 0.014, side_z + 0.012, side_z + 0.004, ear_top + 0.006,
                  ear_top + 0.002, eye[2] - 0.05, nape_z]
        if self.L and getattr(self, "gender", 0.5) < 0.35 and not cfg.get("hang"):
            # look only: one unbroken arch from the forehead down to the ear (the knots above left a square corner
            # at the temple, which with the hair tied back read as a swimming cap)
            kz = [front_z, front_z - 0.007, front_z - 0.028, side_z + 0.022, side_z + 0.006, ear_top + 0.006,
                  ear_top + 0.002, eye[2] - 0.05, nape_z]
        order = np.argsort(kt)
        g = np.linspace(0, np.pi, 721)
        lg = np.interp(g, np.array(kt)[order], np.array(kz)[order])
        # round every knot (the linear segments left hard corners at the temples): gaussian along the angle,
        # mirrored at 0 and π so the front centre and the nape stay level
        hl = (self.L.get("hairline") or {}) if self.L else {}
        rnd_ = hl.get("round", 0.10)
        if hl and getattr(self, "gender", 0.5) < 0.35:
            rnd_ = hl.get("round_f", 0.11)
        sig = rnd_ / (np.pi / 720)
        kk = np.arange(-int(3 * sig), int(3 * sig) + 1)
        ker = np.exp(-0.5 * (kk / sig) ** 2)
        ker /= ker.sum()
        pad = len(kk) // 2
        lg = np.convolve(np.r_[lg[pad:0:-1], lg, lg[-2:-pad - 2:-1]], ker, mode="valid")
        line = np.interp(ath, g, lg)
        self._hair_grid = (g.copy(), lg.copy(), float(cx), float(cy_s), float(eye[2]))
        if hl.get("wobble"):      # look only: a living, slightly uneven edge (a ruler-straight fringe reads as a wig)
            line = line + hl["wobble"] * (0.6 * np.sin(theta * 7 + 1.3) + 0.4 * np.sin(theta * 15 + 0.4)) * (ath < 2.4)
        if cfg["drop"] > 0:   # hanging styles: sides and back go down to the drop line, the face stays open
            face_open = ath < cfg.get("open", 1.05)
            line = np.where(face_open, line, ear_z - cfg["drop"])
        keep = W[:, 2] >= line
        # keep the shell off the ear itself: just above the ear the line already passes over it; below it (hanging
        # styles) the hair falls OUTSIDE the ear, so nothing is cut there
        # volume: thin on the sides (short-back-and-sides), fuller on top, rising smoothly from 0 at the hairline
        # over ~1.2 cm (the first version jutted out over the forehead like a mushroom cap, 2026-12-14)
        nrm = rel / (np.linalg.norm(rel, axis=1, keepdims=True) + 1e-9)
        topw = np.clip((W[:, 2] - (eye[2] + 0.03)) / max(1e-4, top - eye[2] - 0.03), 0, 1) ** 1.2
        side_t = cfg.get("side_thick", min(cfg["thick"], 0.005))
        vol = side_t + (cfg["thick"] - side_t) * topw + cfg["lift"] * topw ** 2
        h_above = W[:, 2] - line
        taper = np.clip(h_above / cfg.get("taper", 0.012), 0, 1)
        taper = taper * taper * (3 - 2 * taper)
        vol = vol * taper + 0.0004
        if self.L and cfg.get("quiff"):
            # look only: the front of the hair stands up and forward a little (a fringe with body), fading over the top
            vol = vol + cfg["quiff"] * np.exp(-(ath / 0.9) ** 2) * np.clip(h_above / 0.025, 0, 1) \
                * np.exp(-np.clip(h_above - 0.025, 0, None) / 0.045)
        # sculpted flow (only faint: the strand layer carries the texture now)
        if cfg.get("curl"):
            cf = cfg.get("curl_freq", 1.0)
            g = (np.sin(W[:, 0] * 260 * cf) * np.sin(W[:, 1] * 240 * cf) * np.sin(W[:, 2] * 250 * cf))
            if cfg.get("curl_round"):      # look only: round soft clumps (the product of sines dug holes: a sponge)
                g = np.abs(g) ** 0.6
            vol = vol * (1 + cfg.get("curl_amp", 0.3) * g)
        elif cfg["thick"] > 0.006 and not (self.STRANDS and cfg.get("strands", 1)):
            # (grooves only on shell-only hair: they all meet at the whorl and piled up into a knot on the crown)
            crown = np.array([cx, cy + 0.045, top])        # the whorl sits at the back of the crown
            rc = W - crown
            az = np.arctan2(rc[:, 0], -rc[:, 1])
            wob = np.sin(W[:, 2] * 90 + az * 3)
            g = np.sin(az * 22 + wob * 0.8)
            vol = vol * (1 + 0.08 * g * topw)
        if cfg.get("part"):
            vol *= 1 + 0.35 * np.clip(rel[:, 0] / 0.06, -1, 1) * topw
        lk = cfg.get("locks") if self.L else None
        if lk:
            # look only: the hair is SCULPTED into big clear locks (rounded ridges with a sharp valley between them),
            # the way animated films design hair. One smooth cap with fine combed lines is the 'helmet'.
            if lk.get("mode", "back") == "crown":     # hair that falls from the whorl: locks run down, round the head
                rc = W - np.array([cx, cy + 0.045, top])
                u = np.arctan2(rc[:, 0], -rc[:, 1])
                sl = np.linalg.norm(rc, axis=1)
            else:                                     # combed back: locks run from the front to the back
                u = np.arctan2(W[:, 0] - cx - lk.get("off", 0.0), W[:, 2] - (eye[2] + 0.02))
                sl = W[:, 1]
            u2 = u + lk.get("wave", 0.05) * np.sin(sl * 55 + u * 2.0) + 0.09 * np.sin(u * 2.3 + 1.1)
            ridge = np.abs(np.sin(u2 * lk.get("n", 16) * 0.5 + 0.7)) ** lk.get("sharp", 0.7)
            vol = vol * (1 - lk.get("amp", 0.4) + lk.get("amp", 0.4) * ridge) \
                + lk.get("depth", 0.003) * (ridge - 0.45) * taper * (0.35 + 0.65 * topw)
        self._hair_line = (theta, line)
        W = W + nrm * vol[:, None]
        for i, v in enumerate(me.vertices):
            v.co = W[i] - loc
        if hl.get("feather"):     # look only: 0 at the hairline → 1 a little above it; the shell fades out there
            fa = me.attributes.new("hair_edge", "FLOAT", "POINT")
            fa.data.foreach_set("value", np.clip(h_above / hl["feather"], 0, 1).astype(np.float32))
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
        crown = np.array([cx, cy + 0.045, top - 0.004])
        back_y = headv[:, 1].max()
        if cfg.get("bun"):
            self._bun_point = np.array([cx, back_y + 0.01, top - 0.03])
        elif cfg.get("tail"):
            self._bun_point = np.array([cx, back_y + 0.006, eye[2] - 0.02])
        self.hair_strands = None
        if self.STRANDS and cfg.get("strands", 1):
            self.hair_strands = self._hair_strands(me, loc, cfg_full, color, crown, (cx, cy, cz), eye, top, ear_z)
        sol = ob.modifiers.new("Thickness", "SOLIDIFY")
        sol.thickness = 0.004 if cfg["drop"] == 0 else 0.014     # hanging hair is a MASS, never a thin hood
        sol.offset = -1
        sol.use_rim = True
        # under strands the shell is the shadowed depth of the hair (darker); without strands it is the hair itself
        # (a look keeps the shell close to the hair colour: where the hairs thin out at the hairline a dark shell
        # showed between them as a black star)
        mat = self._hair_mat(color if self.hair_strands is None else _shade_hex(color, 0.88 if self.L else 0.6), cfg)
        M.assign(ob, mat)
        _bone_parent(ob, self.arm, "head")
        if self.hair_strands is not None:
            _bone_parent(self.hair_strands, self.arm, "head")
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
            if self.hair_strands is not None:      # the bun / tail itself is wrapped hair, not a smooth ball
                rad_b = 0.042 if cfg.get("bun") else 0.03
                bs = self._coil_strands(np.array(bun.matrix_world.translation), rad_b, np.array([cx, cy, cz]), color, cfg_full,
                                        tail=bool(cfg.get("tail")), tilt=math.radians(-15))
                _bone_parent(bs, self.arm, "head")
                self.bun_strands = bs
        return ob

    def _hairline_shade(self, hair_hex, skin, amount):
        """Look only: the skin just under the hairline is tinted toward the hair colour, fading out over 1.5 cm (the
        way a designed character's hairline is painted: soft roots). A solid hair edge straight onto bare skin read
        as a wig cap on tied-back hair (blind review 2026-12-29); thin separate hairs there read as balding."""
        g, lg, cx, cy, eye_z = self._hair_grid
        V = self.V[:BODY_END]
        me = self.body.data
        ca = me.color_attributes.get("skin_tint")
        if ca is None:
            return
        col = np.zeros(len(V) * 4, dtype=np.float32)
        ca.data.foreach_get("color", col)
        col = col.reshape(-1, 4)
        th = np.abs(np.arctan2(V[:, 0] - cx, -(V[:, 1] - cy)))
        below = np.interp(th, g, lg) - V[:, 2]
        w = np.clip(1 - below / 0.016, 0, 1) ** 1.6 * (below > -0.006) * (V[:, 2] > eye_z) * (th < 2.3)
        hair = np.array(hex_lin(hair_hex)[:3])
        base = np.array(hex_lin(M.PAL.get(skin, skin))[:3])
        ratio = np.clip(hair / np.maximum(base, 1e-4), 0.2, 1.3)
        a_ = (w * amount)[:, None]
        col[:, :3] = col[:, :3] * (1 - a_) + col[:, :3] * ratio * a_
        ca.data.foreach_set("color", col.ravel())
        log(f"hairline shade: {int((w > 0.05).sum())} vertices")

    def _coil_strands(self, c, R, head_c, color, cfg, tail=False, tilt=0.0):
        """Strands lying ON a bun (concentric twisted loops around the axis that points away from the head) or along
        a ponytail (from its root to its tip with a slow twist)."""
        rng = np.random.default_rng(abs(hash(self.name + "bun")) % (2 ** 31))
        n, segs = (2600, 14) if not tail else (2200, 16)
        out = np.zeros((n, segs + 1, 3))
        if not tail:
            ax = c - head_c
            ax /= np.linalg.norm(ax)
            e1 = np.cross(ax, [0, 0, 1.0])
            e1 /= np.linalg.norm(e1)
            e2 = np.cross(ax, e1)
            for i in range(n):
                phi0 = np.arccos(rng.uniform(-0.55, 0.98))           # from the tip of the dome to under its belly
                a0 = rng.uniform(0, 2 * np.pi)
                span = rng.uniform(1.6, 3.2)
                for k in range(segs + 1):
                    t = k / segs
                    a = a0 + span * t
                    phi = phi0 + 0.25 * (t - 0.5)
                    d = np.sin(phi) * (np.cos(a) * e1 + np.sin(a) * e2) + np.cos(phi) * ax
                    out[i, k] = c + d * R * (1.02 + 0.02 * rng.random())
        else:
            ca, sa = np.cos(tilt), np.sin(tilt)
            for i in range(n):
                a0 = rng.uniform(0, 2 * np.pi)
                rr = rng.uniform(0.55, 1.0)
                for k in range(segs + 1):
                    t = k / segs
                    zt = 0.95 - 1.9 * t                                # top → tip of the stretched sphere
                    w = np.sqrt(max(0.0, 1 - zt * zt)) * rr
                    a = a0 + 0.6 * t
                    x, y, z = w * np.cos(a) * 0.8 * R, w * np.sin(a) * 0.8 * R, zt * 3.2 * R
                    out[i, k] = c + np.array([x, y * ca - z * sa, y * sa + z * ca]) * 1.03
        cv = bpy.data.hair_curves.new(f"{self.name}_bunstrands")
        cv.add_curves([segs + 1] * n)
        cv.position_data.foreach_set("vector", out.astype(np.float32).ravel())
        r0 = cfg.get("strand_r", 0.00026)
        ra = cv.attributes.get("radius") or cv.attributes.new("radius", "FLOAT", "POINT")
        ra.data.foreach_set("value", np.full(n * (segs + 1), r0, np.float32))
        ob = bpy.data.objects.new(f"{self.name}_BunStrands", cv)
        self.coll.objects.link(ob)
        cv.materials.append(self._strand_mat(color, cfg))
        return ob

    STRAND_DENSITY = 1.0
    STRANDS = True      # strand layer on top of the sculpted shell (False = shell only, the old look)

    def _radial_profile(self, cx, cy, z0, z1, dz=0.004, nth=96):
        """Outer radius of the body around the vertical axis (cx, cy) per (angle, height): a cheap collider so falling
        hair drapes over the jaw, neck and shoulders instead of passing through them."""
        V = self.V[:BODY_END]
        sel = (V[:, 2] > z0 - 0.01) & (V[:, 2] < z1 + 0.01)
        P = V[sel]
        th = np.arctan2(P[:, 0] - cx, -(P[:, 1] - cy))
        r = np.hypot(P[:, 0] - cx, P[:, 1] - cy)
        nz = int((z1 - z0) / dz) + 1
        ti = ((th + np.pi) / (2 * np.pi) * nth).astype(int) % nth
        zi = np.clip(((P[:, 2] - z0) / dz).astype(int), 0, nz - 1)
        grid = np.zeros((nth, nz))
        np.maximum.at(grid, (ti, zi), r)
        for z in range(nz):                       # fill empty angle bins from their neighbours (circular)
            col = grid[:, z]
            if (col > 0).sum() >= 3:
                idx = np.where(col > 0)[0]
                grid[:, z] = np.interp(np.arange(nth), idx, col[idx], period=nth)
        for t in range(nth):                      # and empty heights
            row = grid[t]
            if (row > 0).sum() >= 2:
                idx = np.where(row > 0)[0]
                grid[t] = np.interp(np.arange(nz), idx, row[idx])
        # hanging hair falls STRAIGHT DOWN from the widest point above it (temple, ear, cheekbone) like a curtain;
        # hugging the body's own outline laid strands flat on the cheeks, where they read as blotches (2026-12-14)
        curtain = np.maximum.accumulate(grid[:, ::-1], axis=1)[:, ::-1]
        def r_at(theta, z, tuck=0.0):
            t = int((theta + np.pi) / (2 * np.pi) * nth) % nth
            k = int(np.clip((z - z0) / dz, 0, nz - 1))
            body = max(grid[(t - 1) % nth, k], grid[t, k], grid[(t + 1) % nth, k])
            hang = max(curtain[(t - 1) % nth, k], curtain[t, k], curtain[(t + 1) % nth, k])
            return max(body, hang - tuck)
        return r_at

    def _hair_strands(self, me, loc, cfg, color, crown, centre, eye, top, ear_z=None):
        """Thousands of thick stylised strands combed over the shell along a flow field, gathered into soft clumps.
        Gives the hairline, parting and silhouette a real, soft edge (the bare shell read as a plastic helmet)."""
        from mathutils.bvhtree import BVHTree
        from scipy.spatial import cKDTree
        cx, cy, cz = centre
        P = np.array([v.co[:] for v in me.vertices]) + loc
        F = [list(p.vertices) for p in me.polygons]
        tree = BVHTree.FromPolygons([Vector(x) for x in P], F)
        rng = np.random.default_rng(abs(hash(self.name)) % (2 ** 31))
        if self.L:      # look only: the same hair on every run (Python's hash of a name changes per run)
            import zlib
            rng = np.random.default_rng(zlib.crc32(self.name.encode()))
        # ---- roots: area-weighted samples on the shell (triangulated quads)
        tris = []
        for f in F:
            for k in range(1, len(f) - 1):
                tris.append((f[0], f[k], f[k + 1]))
        tris = np.array(tris)
        A, B, C = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
        area = 0.5 * np.linalg.norm(np.cross(B - A, C - A), axis=1)
        n = int(cfg.get("strands", 9000) * self.STRAND_DENSITY)
        he = me.attributes.get("hair_edge")
        if he is not None and self.L:
            # look only: fewer hairs right at the hairline, so the hair starts as fine separate hairs and thickens
            # over a centimetre (every hair starting at full density on one line is the brim of a helmet)
            ev = np.zeros(len(P), dtype=np.float32)
            he.data.foreach_get("value", ev)
            area = area * (0.18 + 0.82 * ev[tris].mean(axis=1) ** 1.5)
        pick = rng.choice(len(tris), size=n, p=area / area.sum())
        u, v = rng.random(n), rng.random(n)
        flip = u + v > 1
        u[flip], v[flip] = 1 - u[flip], 1 - v[flip]
        roots = A[pick] + (B[pick] - A[pick]) * u[:, None] + (C[pick] - A[pick]) * v[:, None]
        style = cfg.get("flow", "radial")
        part_x = cx + cfg.get("part", 0.0) * 0.7 if cfg.get("part") else None
        bun_at = getattr(self, "_bun_point", None)

        def field(p, nrm):
            if style == "down":
                d = np.array([0.0, 0.0, -1.0]) + 0.35 * (p - crown) / (np.linalg.norm(p - crown) + 1e-9)
                if p[1] < cy - 0.02 and p[2] > eye[2] + 0.015:       # front: parted off-centre and swept OFF
                    w = np.clip((cy - 0.02 - p[1]) / 0.03, 0, 1)         # the face, out and back to both sides
                    sg = np.sign(p[0] - cx - 0.012) or 1.0               # (a blunt fringe read as a doll's wig)
                    d = d * (1 - 0.85 * w) + np.array([sg * 1.0, 0.45, -0.15]) * w
            elif style == "back" and bun_at is not None:
                d = bun_at - p
            elif style == "swept":
                # look only: at the front the hair grows UP and BACK from the hairline (and a little to one side), so
                # the hairline is roots with skin between them; combed forward from the crown, every tip stopped on
                # one line and that line was the brim of a helmet. Sides and back still fall from the crown.
                d = p - crown
                d = d / (np.linalg.norm(d) + 1e-9)
                wf = float(np.clip((cy + 0.01 - p[1]) / 0.05, 0, 1) * np.clip((p[2] - eye[2] - 0.025) / 0.03, 0, 1))
                if wf > 0:
                    d = d * (1 - wf) + np.array([cfg.get("sweep", 0.3), 0.75, 0.55]) * wf
            else:
                d = p - crown
                if part_x is not None and p[2] > eye[2] + 0.04 and p[1] < cy + 0.02:
                    sgn = np.sign(p[0] - part_x) or 1.0
                    w = np.clip((p[2] - eye[2] - 0.04) / 0.04, 0, 1)
                    d = d * (1 - 0.8 * w) + np.array([sgn * 0.06, 0.012, 0.0]) * w
            d = d - np.dot(d, nrm) * nrm
            return d / (np.linalg.norm(d) + 1e-9)

        hang = cfg["drop"] > 0
        segs = 16 if hang else 9
        L0 = cfg.get("strand_len", 0.05)
        lift = cfg.get("strand_lift", 0.0016)
        out = np.zeros((n, segs + 1, 3))
        endk = np.full(n, segs)                 # last real point of each strand (the rest repeat it)
        if hang:
            z_end_base = ear_z - cfg["drop"]
            r_at = self._radial_profile(cx, cy, z_end_base - 0.12, ear_z + 0.03)
            layer = rng.uniform(0.004, 0.013, n)          # each strand rests at its own depth → volume
            z_end = z_end_base + rng.normal(0, cfg.get("end_var", 0.006), n)
        for i in range(n):
            p = roots[i]
            loc_n = tree.find_nearest(Vector(p))
            nrm = np.array(loc_n[1]) if loc_n[1] is not None else np.array([0, 0, 1.0])
            d = field(p, nrm)
            L = L0 * (rng.uniform(1.1, 1.4) if hang else rng.uniform(0.7, 1.25))
            ds = L / segs
            out[i, 0] = p + nrm * 0.0003
            free = False
            for k in range(1, segs + 1):
                q = p + d * ds
                if not free:
                    hit = tree.find_nearest(Vector(q))
                    if hit[0] is None:
                        out[i, k:] = out[i, k - 1]
                        endk[i] = k - 1
                        break
                    qs, nn = np.array(hit[0]), np.array(hit[1])
                    if np.linalg.norm(q - qs) > 0.0045:          # walked off the edge of the shell
                        th_q = abs(np.arctan2(q[0] - cx, -(q[1] - cy)))
                        if hang and q[2] < eye[2] and th_q > 1.15:
                            free = True                              # hanging hair falls on below the shell
                                                                     # (never in front of the face: strays crossed it)
                        else:
                            out[i, k:] = out[i, k - 1]               # short hair simply ends at the hairline
                            endk[i] = k - 1
                            break
                    if not free:
                        nrm = nn
                        q = qs + nrm * (0.0003 + lift * (k / segs) ** 0.8)
                        d = 0.6 * d + 0.4 * field(q, nrm)
                        d = d - np.dot(d, nrm) * nrm
                        d /= np.linalg.norm(d) + 1e-9
                if free:
                    d = 0.35 * d + np.array([0, 0, -1.0])
                    if k / segs > 0.72:                                # tips tuck in toward the neck
                        tw = np.array([cx, cy, q[2]]) - q
                        d = d + 0.9 * tw / (np.linalg.norm(tw) + 1e-9)
                    d /= np.linalg.norm(d) + 1e-9
                    q = p + d * ds
                    th = np.arctan2(q[0] - cx, -(q[1] - cy))
                    rr = np.hypot(q[0] - cx, q[1] - cy)
                    rb = r_at(th, q[2], tuck=0.012 * max(0.0, k / segs - 0.6) / 0.4) + layer[i]
                    if rr < rb:                                       # drape OVER the body, never through it
                        q[0] = cx + (q[0] - cx) * rb / max(rr, 1e-6)
                        q[1] = cy + (q[1] - cy) * rb / max(rr, 1e-6)
                    if q[2] < z_end[i]:
                        out[i, k:] = q
                        endk[i] = k
                        break
                out[i, k] = q
                p = q
        # ---- clumps: strands lean toward a guide strand, more toward the tip
        m = max(8, n // cfg.get("clump_size", 28))
        gi = rng.choice(n, size=m, replace=False)
        _, owner = cKDTree(roots[gi]).query(roots)
        t = (np.arange(segs + 1) / segs) ** 1.3 * cfg.get("clump", 0.55)
        # a strand bends toward its guide only by a little and only along its OWN length: a short strand that ended
        # at the temple was pulled down the guide's hanging path and drew wisps across the cheek (2026-12-14)
        delta = (out[gi[owner]] - out) * t[None, :, None]
        dn = np.linalg.norm(delta, axis=2, keepdims=True)
        delta *= np.minimum(1.0, cfg.get("clump_max", 0.008) / (dn + 1e-9))
        out = out + delta
        ks = np.arange(segs + 1)[None, :]
        past = ks > endk[:, None]
        last = out[np.arange(n), endk]
        out = np.where(past[:, :, None], last[:, None, :], out)
        # keep every point above the shell after clumping
        for i in range(n):
            for k in range(1, segs + 1):
                hit = tree.find_nearest(Vector(out[i, k]))
                if hit[0] is None:
                    continue
                qs, nn = np.array(hit[0]), np.array(hit[1])
                h = np.dot(out[i, k] - qs, nn)
                if h < 0.0003 and np.linalg.norm(out[i, k] - qs) < 0.006:
                    out[i, k] = qs + nn * 0.0003
        if hang:                                                      # the collider again after clumping
            for i in range(n):
                for k in range(1, segs + 1):
                    q = out[i, k]
                    if q[2] > ear_z + 0.01:
                        continue
                    th = np.arctan2(q[0] - cx, -(q[1] - cy))
                    rr = np.hypot(q[0] - cx, q[1] - cy)
                    rb = r_at(th, q[2], tuck=0.012 * max(0.0, k / segs - 0.6) / 0.4) + 0.003
                    if rr < rb:
                        q[0] = cx + (q[0] - cx) * rb / max(rr, 1e-6)
                        q[1] = cy + (q[1] - cy) * rb / max(rr, 1e-6)
        if cfg.get("curl"):                                           # tight coils around each strand's path
            ph = rng.random(n)[:, None] * 6.28
            ang = np.linspace(0, cfg.get("coils", 3.0) * 6.28, segs + 1)[None, :] + ph
            rad = cfg.get("coil_r", 0.0016)
            out[:, :, 0] += np.cos(ang) * rad * (np.arange(segs + 1) > 0)
            out[:, :, 2] += np.sin(ang) * rad * (np.arange(segs + 1) > 0)
        # ---- curves object
        cv = bpy.data.hair_curves.new(f"{self.name}_strands")
        cv.add_curves([segs + 1] * n)
        cv.position_data.foreach_set("vector", out.astype(np.float32).ravel())
        r0 = cfg.get("strand_r", 0.00026)
        rad = np.tile(r0 * (1 - cfg.get("tip_taper", 0.7) * (np.arange(segs + 1) / segs) ** 1.5), n).astype(np.float32)
        ra = cv.attributes.get("radius") or cv.attributes.new("radius", "FLOAT", "POINT")
        ra.data.foreach_set("value", rad)
        ob = bpy.data.objects.new(f"{self.name}_Strands", cv)
        self.coll.objects.link(ob)
        cv.materials.append(self._strand_mat(color, cfg))
        try:
            bpy.context.scene.cycles_curves.shape = "THICK"
            bpy.context.scene.cycles_curves.subdivisions = 2
        except Exception:
            pass
        log(f"hair strands: {n} × {segs + 1} points ({style})")
        return ob

    def _strand_mat(self, color, cfg):
        m = bpy.data.materials.new(f"{self.name}_strandmat")
        m.use_nodes = True
        nt = m.node_tree
        for nd in list(nt.nodes):
            if nd.type != "OUTPUT_MATERIAL":
                nt.nodes.remove(nd)
        out = next(nd for nd in nt.nodes if nd.type == "OUTPUT_MATERIAL")
        hb = nt.nodes.new("ShaderNodeBsdfHairPrincipled")
        try:
            hb.parametrization = "COLOR"
        except Exception:
            pass
        rgb = [int(color.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
        lum, sat = sum(rgb) / 765, (max(rgb) - min(rgb)) / max(1, max(rgb))
        c = _shade_hex(color, 1.25 if lum < 0.35 else 1.0)     # (×1.25 on grey hair read as bright blue-white)
        if lum > 0.35 and sat < 0.12:                         # grey/white hair: a little warmth, like real grey
            c = _mix_hex(c, "#9C8B7A", 0.22)
        hb.inputs["Color"].default_value = hex_lin(c)
        # satin, not wet-look: the coat and low roughness made a hard white streak under the rim light (2026-12-14)
        for k, val in (("Roughness", 0.4), ("Radial Roughness", 0.5), ("Coat", 0.0), ("Random Color", 0.12),
                       ("Random Roughness", 0.15), ("IOR", 1.45)):
            if k in hb.inputs:
                hb.inputs[k].default_value = val
        # a share of plain diffuse in the hair's own colour: the hair BSDF's white grazing highlight under the rim
        # light read as a GREY streak on black hair (bun woman, 2026-12-14)
        df = nt.nodes.new("ShaderNodeBsdfDiffuse")
        df.inputs["Color"].default_value = hex_lin(c)
        mx = nt.nodes.new("ShaderNodeMixShader")
        mx.inputs["Fac"].default_value = 0.35 if lum < 0.35 else 0.2
        nt.links.new(hb.outputs[0], mx.inputs[1])
        nt.links.new(df.outputs[0], mx.inputs[2])
        nt.links.new(mx.outputs[0], out.inputs["Surface"])
        return m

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
        hl = (self.L.get("hairline") or {}) if self.L else {}
        if hl.get("feather"):
            # a soft hairline: the solid shell fades into fine streaks at its edge instead of ending in a hard brim
            # (the hard brim is what made the hair a helmet); the strand layer keeps real hairs across the fade
            at = nt.nodes.new("ShaderNodeAttribute")
            at.attribute_name = "hair_edge"
            mp2 = nt.nodes.new("ShaderNodeMapping")
            mp2.inputs["Scale"].default_value = (260, 260, 14)
            nz2 = nt.nodes.new("ShaderNodeTexNoise")
            nz2.inputs["Scale"].default_value = 1.0
            nz2.inputs["Detail"].default_value = 2.0
            nt.links.new(tc.outputs["Object"], mp2.inputs["Vector"])
            nt.links.new(mp2.outputs["Vector"], nz2.inputs["Vector"])
            ad = nt.nodes.new("ShaderNodeMath")
            ad.operation = "MULTIPLY_ADD"                  # edge + (noise − 0.5) × 0.7
            ad.inputs[1].default_value = 0.7
            nt.links.new(nz2.outputs["Fac"], ad.inputs[0])
            sb = nt.nodes.new("ShaderNodeMath")
            sb.operation = "SUBTRACT"
            sb.inputs[1].default_value = 0.35
            nt.links.new(at.outputs["Fac"], sb.inputs[0])
            nt.links.new(sb.outputs[0], ad.inputs[2])
            al = nt.nodes.new("ShaderNodeMapRange")
            al.interpolation_type = "SMOOTHSTEP"
            al.inputs["From Min"].default_value = 0.2
            al.inputs["From Max"].default_value = 0.7
            nt.links.new(ad.outputs[0], al.inputs["Value"])
            nt.links.new(al.outputs["Result"], b.inputs["Alpha"])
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
        if self.L:      # a brow is sized to the face, not to the enlarged eye (it wrapped round the temple)
            r = r / float(self.L.get("eye_big", 1.0)) ** 0.7
        mat = self._brow_mat(color)
        out = []
        prof = {"natural": (1.42, 0.30, 0.55, 0.14), "straight": (1.45, 0.12, 0.5, 0.16),
                "thick": (1.40, 0.26, 0.72, 0.2), "thin": (1.5, 0.32, 0.36, 0.1)}[shape]
        base_h, arch_h, thick, tail = prof
        if self.L and self.L.get("brow"):          # look only: fuller, lower brows that carry the feeling
            bw = self.L["brow"]
            thick, tail = thick * bw.get("thick", 1.0), tail * bw.get("tail", 1.0)
            base_h, arch_h = base_h * bw.get("height", 1.0), arch_h * bw.get("arch", 1.0)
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
            uvl = me.uv_layers.new(name="UVMap")          # u along the brow (0 = inner head), v across it
            for poly in me.polygons:
                for li in poly.loop_indices:
                    vi = me.loops[li].vertex_index
                    uvl.data[li].uv = ((vi // (nv + 1)) / nu, (vi % (nv + 1)) / nv)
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
            if self.L and self.L.get("brow_gain") and ob.data.shape_keys:
                # look only: a brow travels further than the skin under it (the units move the skin a few
                # millimetres; at phone size the brows "did not change" in fear: blind review 2026-12-29)
                kbs = ob.data.shape_keys.key_blocks
                g_ = float(self.L["brow_gain"])
                for kb in kbs[1:]:
                    if kb.name.startswith("eyebrows-"):
                        for i_ in range(len(kb.data)):
                            b0 = kbs[0].data[i_].co
                            kb.data[i_].co = b0 + (kb.data[i_].co - b0) * g_
            out.append(ob)
        return out

    def _brow_mat(self, color):
        """Painted brows: hair strokes along the brow, edges and the inner head feathered into the skin (alpha), a
        colour a little lighter than the hair. (First version: a solid ribbed slab — read as a stamp, 2026-12-14.)"""
        m, b = M._new(f"{self.name}_browmat")
        nt = m.node_tree
        uv = nt.nodes.new("ShaderNodeUVMap")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        nt.links.new(uv.outputs["UV"], sep.inputs[0])
        def ss(src, a, b_, name=None):
            n = nt.nodes.new("ShaderNodeMapRange")
            n.interpolation_type = "SMOOTHSTEP"
            n.inputs["From Min"].default_value = a
            n.inputs["From Max"].default_value = b_
            nt.links.new(src, n.inputs["Value"])
            return n.outputs["Result"]
        def mul(x, y):
            n = nt.nodes.new("ShaderNodeMath")
            n.operation = "MULTIPLY"
            nt.links.new(x, n.inputs[0])
            nt.links.new(y, n.inputs[1])
            return n.outputs[0]
        across = mul(ss(sep.outputs["Y"], 0.0, 0.32), ss(sep.outputs["Y"], 1.0, 0.68))     # soft top/bottom edges
        along = mul(ss(sep.outputs["X"], 0.0, 0.16), ss(sep.outputs["X"], 1.0, 0.86))      # feathered head + tail
        # strokes: noise stretched along u, slanted a little like brow hairs growing up-and-out
        cmb = nt.nodes.new("ShaderNodeCombineXYZ")
        sk = nt.nodes.new("ShaderNodeMath")
        sk.operation = "MULTIPLY_ADD"
        sk.inputs[1].default_value = 0.35
        nt.links.new(sep.outputs["Y"], sk.inputs[0])
        nt.links.new(sep.outputs["X"], sk.inputs[2])
        s1 = nt.nodes.new("ShaderNodeMath")
        s1.operation = "MULTIPLY"
        s1.inputs[1].default_value = 90.0
        nt.links.new(sk.outputs[0], s1.inputs[0])
        nt.links.new(s1.outputs[0], cmb.inputs["X"])
        s2 = nt.nodes.new("ShaderNodeMath")
        s2.operation = "MULTIPLY"
        s2.inputs[1].default_value = 4.0
        nt.links.new(sep.outputs["Y"], s2.inputs[0])
        nt.links.new(s2.outputs[0], cmb.inputs["Y"])
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 1.0
        nz.inputs["Detail"].default_value = 3.0
        nt.links.new(cmb.outputs[0], nz.inputs["Vector"])
        strokes = ss(nz.outputs["Fac"], 0.32, 0.62)
        dens = nt.nodes.new("ShaderNodeMapRange")              # strokes thin out the alpha, never punch holes
        dens.inputs["To Min"].default_value = 0.55
        dens.inputs["To Max"].default_value = 1.0
        nt.links.new(strokes, dens.inputs["Value"])
        alpha = mul(mul(across, along), dens.outputs["Result"])
        a2 = nt.nodes.new("ShaderNodeMath")
        a2.operation = "MULTIPLY"
        a2.inputs[1].default_value = 0.92
        nt.links.new(alpha, a2.inputs[0])
        nt.links.new(a2.outputs[0], b.inputs["Alpha"])
        h = color.lstrip("#")
        lift = "#%02X%02X%02X" % tuple(min(255, int(int(h[i:i + 2], 16) * 1.1 + 8)) for i in (0, 2, 4))
        b.inputs["Base Color"].default_value = hex_lin(lift)
        b.inputs["Roughness"].default_value = 0.6
        b.inputs["Sheen Weight"].default_value = 0.3
        b.inputs["Sheen Tint"].default_value = hex_lin(lift)
        if self.L:       # look only: matt brows in the hair's own colour (the sheen turned black brows blue-grey)
            b.inputs["Base Color"].default_value = hex_lin(color)
            b.inputs["Roughness"].default_value = 0.9
            b.inputs["Sheen Weight"].default_value = 0.0
            b.inputs["Specular IOR Level"].default_value = 0.05
        try:
            m.surface_render_method = "DITHERED"
        except Exception:
            pass
        return m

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
            hem = waist_z - o.get("hem", 0.12)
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
            elif neck == "open":         # a buttoned shirt with the top button undone (wardrobe.py adds the collar)
                drop = 0.012 + 0.03 * front + 0.035 * np.clip(1 - np.abs(th) / 0.35, 0, 1)
            elif neck == "high":         # a wetsuit or roll neck
                drop = 0.004 + 0.012 * front
            else:
                drop = 0.012 + 0.045 * front ** 1.5
            rad = np.linalg.norm(rel[:, :2], axis=1)
            m &= ~((V[:, 2] > nk[2] - drop) & (rad < 0.088 + 0.012 * front))
            if top_kind == "tank":
                m &= ~((dom == f"clavicle_l") | (dom == "clavicle_r")) | (np.abs(V[:, 0]) < 0.1)
            sh_z = (j["joint-l-shoulder"][2] + j["joint-r-shoulder"][2]) / 2
            y_mid = j["joint-neck"][1]

            def ramp(x, a, b):
                t = np.clip((x - a) / (b - a), 0, 1)
                return t * t * (3 - 2 * t)

            def chest(c):         # soft weight over the front of the chest (no seam where the smoothing stops)
                return (ramp(c[:, 2], hem + 0.06, hem + 0.13) * (1 - ramp(c[:, 2], sh_z - 0.05, sh_z + 0.0))
                        * (1 - ramp(np.abs(c[:, 0]), 0.11, 0.17)) * (1 - ramp(c[:, 1], y_mid - 0.04, y_mid + 0.01)))

            torso_dom = np.isin(dom, ["spine_01", "spine_02", "spine_03", "pelvis", "thigh_l", "thigh_r"])
            chest_z = sh_z - 0.10

            def loose_tee(co, ids):
                """A T-shirt HANGS from the chest and shoulder blades: below the chest the cloth never follows the
                waist inward (a body-hugging tee showed every curve, 2026-12-14). Per angle around the torso the
                radius is at least 96 % of the widest radius above it (down from the chest line)."""
                out = co.copy()
                sel = torso_dom[ids] & (co[:, 2] < chest_z + 0.02)
                if not sel.any():
                    return out
                P = co[sel]
                th = np.arctan2(P[:, 0], -(P[:, 1] - y_mid))
                r = np.hypot(P[:, 0], P[:, 1] - y_mid)
                nth, dz = 48, 0.01
                ti = ((th + np.pi) / (2 * np.pi) * nth).astype(int) % nth
                zi = np.clip(((chest_z + 0.02 - P[:, 2]) / dz).astype(int), 0, 200)
                grid = np.zeros((nth, zi.max() + 1))
                np.maximum.at(grid, (ti, zi), r)
                cur = np.maximum.accumulate(grid, axis=1)          # widest so far, going DOWN from the chest
                floor = np.maximum(cur[ti, zi], np.maximum(cur[(ti - 1) % nth, zi], cur[(ti + 1) % nth, zi]))
                want = np.maximum(r, 0.96 * floor)
                k = want / np.maximum(r, 1e-6)
                P2 = P.copy()
                P2[:, 0] = P[:, 0] * k
                P2[:, 1] = y_mid + (P[:, 1] - y_mid) * k
                out[sel] = P2
                return out
            made["shirt"] = self._derived(f"{self.name}_Shirt", m, 0.011, self._cloth_mat("shirt", o["shirt"]),
                                          # only the COLLAR thins onto the skin: tapered sleeve ends pinched the
                                          # arm into a puffed "balloon" sleeve (2026-12-14); a real sleeve is an
                                          # open tube
                                          smooth=8, straighten=8, taper=lambda c: c[:, 2] > sh_z + 0.03,
                                          rest_smooth=60, relax=(chest, 0.035),
                                          edit=None if o.get("fit") == "tight" else loose_tee)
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
        if self.h2 is not None:
            self.h2.face_to(frame, expr if isinstance(expr, str) else "neutral", frames)
            return self
        if isinstance(expr, str) and self.L and expr in self.L.get("expr", {}):
            expr = self.L["expr"][expr]
        target = EXPRESSIONS[expr] if isinstance(expr, str) else expr
        target = {**self.REST_FACE, **target}      # a relaxed, pleasant resting face under every expression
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
                if frames <= 1:                  # snap: the expression is already on `frame`
                    kb.value = goal
                    kb.keyframe_insert("value", frame=frame)
                    continue
                kb.keyframe_insert("value", frame=frame)
                for f in range(frame + 1, frame + frames + 1):
                    kb.value = start + (goal - start) * ease(ease_name, (f - frame) / frames)
                    kb.keyframe_insert("value", frame=f)
        return self

    def blink(self, frame, close=2, open_=5):
        """One blink: lids shut in 2–3 frames, reopen in 4–6 (never a symmetric linear blink)."""
        if self.h2 is not None:
            self.h2.blink(frame, close, open_)
            return self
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
        if frames <= 1:                 # snap (frame 1 of a hook already looks into the lens)
            lt.location = b
            lt.keyframe_insert("location", frame=frame)
            return self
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
                q = Quaternion((1, 0, 0), math.radians(ang * self._curl_sign))
                if seg == 1 and base != "thumb":
                    # fingers lie TOGETHER in a relaxed hand: the CC0 rest hand fans them apart (read as a stiff,
                    # splayed "jazz hand" on the chest, 2026-12-14). spread=1 keeps the fan (waves, shock).
                    close = 1.0 - spec.get(f"spread_{side}", spec.get("spread", 0.0))
                    fan = {"index": -1.0, "middle": 0.0, "ring": 1.0, "pinky": 2.0}[base] * self.FINGER_CLOSE * close
                    q = q @ Quaternion((0, 0, 1), math.radians(fan * self._spread_sign * (1 if side == "l" else -1)))
                pb.rotation_quaternion = q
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
    _spread_sign = 1.0
    FINGER_CLOSE = 6.0     # degrees per finger toward the middle finger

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
            if frames <= 1:      # a SNAP: the pose is already there ON `frame` (a hook's frame 1 is the reaction;
                pb.rotation_quaternion = b        # blending to frame+1 left frame 1 in the rest T-pose, 2026-12-14)
                pb.keyframe_insert("rotation_quaternion", frame=frame)
                continue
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


def _mix_hex(a, b, t):
    a, b = a.lstrip("#"), b.lstrip("#")
    return "#%02X%02X%02X" % tuple(int(int(a[i:i + 2], 16) * (1 - t) + int(b[i:i + 2], 16) * t) for i in (0, 2, 4))


def _shade_hex(hx, k):
    h = hx.lstrip("#")
    return "#%02X%02X%02X" % tuple(max(0, min(255, int(int(h[i:i + 2], 16) * k))) for i in (0, 2, 4))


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
