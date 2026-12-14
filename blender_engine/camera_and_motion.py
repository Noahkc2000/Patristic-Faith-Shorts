"""Camera choreography + tactile object motion, baked per frame (exact, repeatable, never linear).

CAMERA (CamRig): the camera is described by an orbit around a TARGET point —
    target (x,y,z) · dist (m) · az (deg, 0 = camera on −Y looking +Y, + = swings to the right) · el (deg up) ·
    lens (mm, 24–28 = wide macro) · roll (deg, dutch) · fstop
Moves are eased segments on those numbers, then bake() writes one keyframe per frame:
    rig.hook_whip(1, frames=12, to_dist=…)      fast push-in that decelerates (easeOutExpo) …
    rig.creep(13, 90, scale=0.94)               … into a slow continuous creep (easeInOutSine)
    rig.orbit(40, 70, deg=22)                   cutaway-reveal arc (15–30°)
    rig.shake(55, amp=…, frames=5)              micro damped spring on an impact
    rig.drift = 0.004                           handheld micro-drift so no frame is ever frozen
Shots are 9:16 (1080x1920); frame the subject in the upper 20–62 % (captions live at y≈72 %).

OBJECTS: animate(obj, 'location'|'rotation_euler'|'scale', [(frame, value, ease), …]) — 'backOut' = overshoot + settle,
         pop_in(obj, frame) — springy appearance, press(obj, frame) — button press with squash and rebound.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, field

import bpy
from mathutils import Euler, Matrix, Quaternion, Vector

from .core import link, log


# ------------------------------------------------------------------------------------------------------------- easings
def clamp01(t):
    return 0.0 if t < 0 else 1.0 if t > 1 else t


EASE = {
    "linear": lambda t: t,                       # only for constant-rate things (conveyor belt, spinning fan)
    "inOutCubic": lambda t: 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2,
    "outCubic": lambda t: 1 - (1 - t) ** 3,
    "inCubic": lambda t: t ** 3,
    "outExpo": lambda t: 1.0 if t >= 1 else 1 - 2 ** (-10 * t),
    "inOutExpo": lambda t: 0 if t <= 0 else 1 if t >= 1 else (2 ** (20 * t - 10) / 2 if t < 0.5 else (2 - 2 ** (-20 * t + 10)) / 2),
    "inOutSine": lambda t: -(math.cos(math.pi * t) - 1) / 2,
    "outSine": lambda t: math.sin(t * math.pi / 2),
    "outQuart": lambda t: 1 - (1 - t) ** 4,
    "backOut": lambda t, s=1.70158: 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,   # overshoot ≈ 10 %, then settle
    "backOutSoft": lambda t, s=1.0: 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,     # overshoot ≈ 5 %
    "inBack": lambda t, s=1.70158: (s + 1) * t ** 3 - s * t ** 2,                       # anticipation (dips first)
    "elasticOut": lambda t: 0 if t <= 0 else 1 if t >= 1 else 2 ** (-10 * t) * math.sin((t * 10 - 0.75) * (2 * math.pi) / 3) + 1,
}


def ease(name: str, t: float) -> float:
    return EASE[name](clamp01(t))


def spring(t_frames: float, freq_hz=7.0, damping=6.0, fps=30) -> float:
    """Damped spring impulse response (starts at 1, rings, decays) — for shakes and wobbles."""
    t = t_frames / fps
    return math.exp(-damping * t) * math.cos(2 * math.pi * freq_hz * t)


# ---------------------------------------------------------------------------------------------------------- camera rig
@dataclass
class _Seg:
    f0: float
    f1: float
    key: str
    to: object
    ease: str
    add: bool = False


@dataclass
class CamRig:
    target: tuple = (0.0, 0.0, 1.0)
    dist: float = 2.6
    az: float = 0.0
    el: float = 8.0
    lens: float = 26.0
    roll: float = 0.0
    fstop: float = 2.8
    focus_offset: tuple = (0.0, 0.0, 0.0)   # focus point = target + offset (rack focus by moving it)
    drift: float = 0.0035                   # handheld micro-drift (fraction of distance); 0 = locked off
    name: str = "Cam"
    sensor: float = 36.0
    segs: list = field(default_factory=list)
    shakes: list = field(default_factory=list)

    def __post_init__(self):
        cam = bpy.data.cameras.new(self.name)
        cam.lens = self.lens
        cam.sensor_width = self.sensor
        cam.sensor_fit = "AUTO"  # 36 mm across the LONG (vertical) side, like a phone held upright
        cam.clip_start = 0.01
        cam.clip_end = 200
        cam.dof.use_dof = True
        cam.dof.aperture_fstop = self.fstop
        cam.dof.aperture_blades = 7
        self.cam_ob = link(bpy.data.objects.new(self.name, cam))
        bpy.context.scene.camera = self.cam_ob
        self.focus = link(bpy.data.objects.new(self.name + "_Focus", None))
        self.focus.empty_display_size = 0.1
        cam.dof.focus_object = self.focus

    # -------- moves (all return self so they can be chained)
    def move(self, f0, f1, ease="inOutCubic", **to):
        """Any of target/dist/az/el/lens/roll/fstop/focus_offset → new value between frames f0..f1."""
        for k, v in to.items():
            self.segs.append(_Seg(f0, f1, k, v, ease))
        return self

    def hook_whip(self, f0=1, frames=12, to_dist=None, **to):
        """The hook: fast push-in over ~0.4 s that decelerates hard (easeOutExpo)."""
        return self.move(f0, f0 + frames, "outExpo", dist=to_dist if to_dist is not None else self.dist * 0.62, **to)

    def creep(self, f0, f1, scale=0.95, **to):
        """Slow continuous creep after a move so the frame is never static."""
        return self.move(f0, f1, "inOutSine", dist=("*", scale), **to)

    def orbit(self, f0, f1, deg=22.0, ease="inOutSine", el=None):
        """Cutaway reveal: arc 15–30° around the subject while the casing opens."""
        self.segs.append(_Seg(f0, f1, "az", deg, ease, add=True))
        if el is not None:
            self.segs.append(_Seg(f0, f1, "el", el, ease))
        return self

    def whip_pan(self, f0, frames=8, deg=35.0):
        """Whip pan (fast az swing, expo in-out) — cut on its blurred middle; pair with a whoosh 2 frames before."""
        self.segs.append(_Seg(f0, f0 + frames, "az", deg, "inOutExpo", add=True))
        return self

    def journey(self, keys, ease="inOutCubic"):
        """SCALE-SHIFT JOURNEY (one continuous camera, no cuts): keys = [(frame, dict(target=…, dist=…, az=…, el=…,
        lens=…)), …] — the camera travels leg by leg (e.g. whole ship → engine room → one valve → the crack inside it).
        The first key's values are where it already is; every leg is eased so the speed never jumps."""
        for (fa, _), (fb, to) in zip(keys, keys[1:]):
            self.move(fa, fb, ease, **to)
        return self

    def rack_focus(self, f0, f1, offset, ease="inOutSine"):
        """Pull focus from the target to target + offset (m) — foreground → background reveal without a cut."""
        return self.move(f0, f1, ease, focus_offset=tuple(offset))

    def dolly_zoom(self, f0, f1, lens_to, ease="inOutCubic"):
        """Vertigo move: the lens changes while the distance compensates, so the subject keeps its size and the
        background stretches/compresses (unease, sudden realisation). Use at most once per video."""
        st = self.state(f0)
        return self.move(f0, f1, ease, lens=lens_to, dist=st["dist"] * lens_to / st["lens"])

    def shake(self, frame, amp=0.012, frames=5, freq=9.0):
        """Impact micro-shake: damped spring, 3–5 frames, amp in metres at 1 m distance (scaled by dist)."""
        self.shakes.append((frame, amp, frames, freq))
        return self

    # -------- evaluation
    def _val(self, key, f):
        v = getattr(self, key)
        v = Vector(v) if isinstance(v, tuple) else v
        for s in sorted((s for s in self.segs if s.key == key), key=lambda s: s.f0):
            if f <= s.f0:
                break
            t = ease(s.ease, (f - s.f0) / max(1e-6, s.f1 - s.f0))
            if s.add:
                goal = v + s.to
            elif isinstance(s.to, tuple) and len(s.to) == 2 and s.to[0] == "*":
                goal = v * s.to[1]
            else:
                goal = Vector(s.to) if isinstance(s.to, tuple) else s.to
            v = v + (goal - v) * t
        return v

    def state(self, f):
        return {k: self._val(k, f) for k in ("target", "dist", "az", "el", "lens", "roll", "fstop", "focus_offset")}

    def pose_at(self, f):
        st = self.state(f)
        tgt = Vector(st["target"])
        az, el = math.radians(st["az"]), math.radians(st["el"])
        off = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * st["dist"]
        pos = tgt + off
        fwd = (tgt - pos).normalized()
        q = fwd.to_track_quat("-Z", "Y")
        q = q @ Quaternion((0, 0, 1), math.radians(st["roll"]))
        right = q @ Vector((1, 0, 0))
        up = q @ Vector((0, 1, 0))
        # handheld drift: incommensurate sines (seeded by fixed phases), tiny
        d = self.drift * st["dist"]
        pos += right * d * (math.sin(f * 0.071 + 1.3) + 0.5 * math.sin(f * 0.173 + 0.4))
        pos += up * d * (math.sin(f * 0.059 + 2.1) + 0.5 * math.sin(f * 0.137 + 3.3))
        for (f0, amp, n, freq) in self.shakes:
            if f0 <= f <= f0 + n * 3:
                k = spring(f - f0, freq_hz=freq, damping=18.0 / max(1, n) * 3)
                pos += right * amp * st["dist"] * k + up * amp * 0.7 * st["dist"] * spring(f - f0 + 1.3, freq * 1.13, 18.0 / max(1, n) * 3)
        return pos, q, st

    def bake(self, f_start=None, f_end=None):
        sc = bpy.context.scene
        f_start = f_start or sc.frame_start
        f_end = f_end or sc.frame_end
        ob, cam = self.cam_ob, self.cam_ob.data
        prev = None
        for f in range(f_start, f_end + 1):
            pos, q, st = self.pose_at(f)
            eul = q.to_euler("XYZ", prev) if prev is not None else q.to_euler("XYZ")
            prev = eul
            ob.location = pos
            ob.rotation_euler = eul
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_euler", frame=f)
            cam.lens = st["lens"]
            cam.keyframe_insert("lens", frame=f)
            cam.dof.aperture_fstop = st["fstop"]
            cam.dof.keyframe_insert("aperture_fstop", frame=f)
            self.focus.location = Vector(st["target"]) + Vector(st["focus_offset"])
            self.focus.keyframe_insert("location", frame=f)
        log("camera baked", f_start, "-", f_end)
        return self


# ------------------------------------------------------------------------------------------------------ object motion
def animate(ob, path: str, keys, index=None):
    """keys = [(frame, value, ease_into_this_key), …]. Values are floats or 3-tuples. Bakes one key per frame between
    the first and last key, so 'backOut' (overshoot + settle), 'inBack' (anticipation) etc. are exact."""
    keys = sorted(keys, key=lambda k: k[0])
    as_vec = isinstance(keys[0][1], (tuple, list, Vector))
    for (fa, va, _), (fb, vb, e) in zip(keys, keys[1:]):
        for f in range(int(fa), int(fb) + 1):
            t = ease(e, (f - fa) / max(1e-6, fb - fa))
            if as_vec:
                setattr(ob, path, Vector(va) + (Vector(vb) - Vector(va)) * t)
            else:
                cur = getattr(ob, path)
                if index is None:
                    setattr(ob, path, va + (vb - va) * t)
                else:
                    cur[index] = va + (vb - va) * t
            ob.keyframe_insert(path, frame=f, index=-1 if index is None else index)
    return ob


def pop_in(ob, frame, frames=8, final=None):
    """Springy appearance: scale 0 → 1 with ~10 % overshoot and settle."""
    final = Vector(final or ob.scale)
    return animate(ob, "scale", [(frame - 1, (0.0, 0.0, 0.0), "linear"), (frame, final * 0.001, "linear"),
                                 (frame + frames, final, "backOut")])


def press(ob, frame, depth=0.008, axis=2, frames=6):
    """Button press: anticipation dip, fast push, rebound overshoot, settle."""
    base = Vector(ob.location)
    d = Vector((0, 0, 0))
    d[axis] = -depth
    return animate(ob, "location", [(frame - 3, base, "linear"), (frame, base + d * 1.0, "outExpo"),
                                    (frame + frames, base - d * 0.08, "backOut"), (frame + frames + 4, base, "inOutSine")])


def slide(ob, f0, f1, to, ease_name="inOutCubic"):
    """Casing slides away / part moves: eased, with optional overshoot (ease_name='backOutSoft')."""
    return animate(ob, "location", [(f0, Vector(ob.location), "linear"), (f1, Vector(to), ease_name)])


def spin(ob, f0, f1, turns=1.0, axis=2, ease_name="inOutCubic"):
    r0 = ob.rotation_euler[axis]
    return animate(ob, "rotation_euler", [(f0, r0, "linear"), (f1, r0 + turns * 2 * math.pi, ease_name)], index=axis)
