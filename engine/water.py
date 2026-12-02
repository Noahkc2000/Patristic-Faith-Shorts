"""Water (NATURE_MOTION.md §1): calm seas, storms, rivers, reflections, ripples, splashes and floating objects.

    field = WaveField.calm()                       # 3–6 directional deep-water waves, ω = sqrt(g·k)
    sea = Sea(cam, field, palette)                 # perspective water: marks grow + spread toward the camera
    sea.draw(cv, t, upto_z=None)                   # draw far → near (pass upto_z to stop at an object's distance)
    boat = Floater(k_heave=30, c_heave=7, k_pitch=22, c_pitch=6);  boat.step(target_h, target_angle, dt)
    storm = StormSea(layers=StormSea.default_layers()); storm.draw_layer(cv, i, t, flash)
    river = River(...);  Ripples().add(...);  Splash(...);  Glitter(...)

Everything draws onto engine.common.Canvas in channel style (flat tones, crest highlights only where the light hits).
"""
import math
import random

import numpy as np

from .common import Canvas, INK, hexc, lerp, lerp_np, rot

G = 9.81


# ------------------------------------------------------------------ wave fields
class WaveField:
    """Sum of directional deep-water waves. waves = [(amplitude m, wavelength m, direction deg (90 = toward camera), phase)]."""

    def __init__(self, waves, steep=0.0):
        self.w = [(A, 2 * math.pi / L, math.radians(dg), ph, math.sqrt(G * 2 * math.pi / L)) for A, L, dg, ph in waves]
        self.steep = steep

    @classmethod
    def calm(cls, scale=1.0):
        # big+slow → small+fast, spread ±45° around the wind so crests never form neat stripes
        return cls([(0.10 * scale, 9.0, 80, 0.0), (0.06 * scale, 5.0, 105, 1.3), (0.035 * scale, 2.6, 60, 2.1),
                    (0.02 * scale, 1.4, 125, 0.7), (0.012 * scale, 0.8, 95, 2.9)])

    @classmethod
    def swell(cls, scale=1.0):
        return cls([(0.35 * scale, 22.0, 85, 0.3), (0.18 * scale, 11.0, 100, 1.9), (0.08 * scale, 5.0, 70, 2.4),
                    (0.04 * scale, 2.2, 115, 0.6)])

    def height(self, X, Z, t):
        """Surface height and slopes (dh/dx, dh/dz) at world points (vectorised)."""
        X = np.asarray(X, float)
        Z = np.asarray(Z, float)
        y = np.zeros(np.broadcast(X, Z).shape)
        dx = np.zeros_like(y)
        dz = np.zeros_like(y)
        for A, k, dr, ph, w in self.w:
            kx, kz = k * math.cos(dr), k * math.sin(dr)
            a = kx * X + kz * Z - w * t + ph
            y += A * np.sin(a)
            dx += A * kx * np.cos(a)
            dz += A * kz * np.cos(a)
        return y, dx, dz


def gerstner(xs, t, comps):
    """Trochoidal (sharp-crested) profile in screen space. comps = [(A px, wavelength px, speed px/s, Q steepness, phase)].
    x = x0 − Q·A·sin θ, y = −A·cos θ. Q is clamped to 0.9 so crests never loop."""
    s = np.asarray(xs, float)
    X = s.copy()
    Y = np.zeros_like(s)
    for A, L, c, Q, ph in comps:
        k = 2 * np.pi / L
        th = k * s - k * c * t + ph
        X -= min(Q, 0.9) * A * np.sin(th)
        Y -= A * np.cos(th)
    return X, Y


# ------------------------------------------------------------------ floating objects
class Floater:
    """A floating object follows surface height (heave) and slope (pitch/roll) through a spring-damper, so it has weight
    and lags slightly: heavy boats → low k, more damping; small objects → high k, bob quickly."""

    def __init__(self, k_heave=30.0, c_heave=7.0, k_pitch=22.0, c_pitch=6.0, sub=4):
        self.y = self.vy = self.a = self.va = 0.0
        self.k, self.c, self.kp, self.cp, self.sub = k_heave, c_heave, k_pitch, c_pitch, sub
        self.started = False

    def step(self, target_y, target_angle, dt):
        if not self.started:
            self.y, self.a, self.started = target_y, target_angle, True
        h = dt / self.sub
        for _ in range(self.sub):
            self.vy += (-(self.y - target_y) * self.k - self.vy * self.c) * h
            self.y += self.vy * h
            self.va += (-(self.a - target_angle) * self.kp - self.va * self.cp) * h
            self.a += self.va * h
        return self.y, self.a


# ------------------------------------------------------------------ calm sea in perspective
class Sea:
    """Perspective sea seen from a level camera at eye height E above the water.
    Rows from the horizon to the camera: colour goes from the sky's horizon colour (reflection) to deep water near the
    camera; wave marks get bigger, thicker and farther apart toward the camera; highlights only on crests, brightest
    under the light (glitter column)."""

    def __init__(self, field, eye=1.6, horizon_y=880.0, focal=700.0, far_col='#d9907c', near_col='#1f3a60', hi_far='#ffd3b0',
                 hi_near='#9cc3e6', light_x=540.0, z_far=80.0, z_near=0.9):
        self.f, self.E, self.hy, self.focal = field, eye, horizon_y, focal
        self.far, self.near = hexc(far_col), hexc(near_col)
        self.hi_far, self.hi_near = hexc(hi_far), hexc(hi_near)
        self.light_x = light_x
        zs, z = [], z_far
        while z > z_near:
            zs.append(z)
            z *= 0.94 if z > 6 else 0.972
        self.zs = zs

    def screen(self, X, Z, h):
        return 540 + self.focal * X / Z, self.hy + self.focal * (self.E - h) / Z

    def surface_y(self, sx, Z, t):
        """Screen y of the water surface at screen x and distance Z (for placing floaters), plus the slope in degrees."""
        X = (sx - 540) / self.focal * Z
        h, dx, _ = self.f.height(np.array([X]), np.array([Z]), t)
        return self.hy + self.focal * (self.E - h[0]) / Z, math.degrees(math.atan(dx[0]))

    def rows(self, z_min=0.0, z_max=1e9):
        return [z for z in self.zs if z_min <= z < z_max]

    def draw(self, cv: Canvas, t, z_min=0.0, z_max=1e9, highlights=True):
        for z in self.rows(z_min, z_max):
            near = min(1.0, 1.6 / z)
            col = lerp(self.far, self.near, near ** 0.6)
            hi = lerp(self.hi_far, self.hi_near, near ** 0.6)
            lo = lerp(col, (15, 32, 56), 0.35)
            step = max(2.0, 3 * min(4, 8 / z))
            xs = np.arange(-20, 1100, step)
            X = (xs - 540) / self.focal * z
            h, _, _ = self.f.height(X, np.full_like(X, z), t)
            ys = self.hy + self.focal * (self.E - h) / z
            pts = list(zip(xs, ys))
            cv.poly(pts + [(1100, 1925), (-20, 1925)], col)
            if not highlights:
                continue
            crest = (h[1:-1] > h[:-2]) & (h[1:-1] >= h[2:]) & (h[1:-1] > -0.01)
            for i in np.where(crest)[0] + 1:
                # brighter and longer under the light (the glitter column), thin and dim elsewhere
                under = math.exp(-((xs[i] - self.light_x) / (90 + 900 / z)) ** 2)
                L = min(80, (14 + 120 / z) * (0.6 + h[i] * 4)) * (0.7 + 0.6 * under)
                wdt = max(1.2, min(6, 1.4 + 4 / z))
                c = lerp(lerp(col, hi, 0.55), hi, under)
                cv.line([(xs[i] - L / 2, ys[i] + wdt), (xs[i] + L / 2, ys[i] + wdt)], c, wdt)
            if z < 8:
                trough = (h[1:-1] < h[:-2]) & (h[1:-1] <= h[2:])
                for i in np.where(trough)[0] + 1:
                    cv.line([(xs[i] - 6 / z, ys[i] + 2), (xs[i] + 6 / z, ys[i] + 2)], lo, max(1.0, 2 / z))


class Glitter:
    """Sun/moon glitter column: many short horizontal strokes under the light, each twinkling on its own cycle,
    widening toward the camera."""

    def __init__(self, n=170, seed=3):
        r = random.Random(seed)
        self.g = [(r.uniform(-1, 1), r.uniform(0, 1), r.uniform(0, 6.28), r.uniform(4, 8)) for _ in range(n)]

    def draw(self, cv: Canvas, sea: Sea, t, col=(255, 240, 200), z_min=0.0, z_max=1e9):
        for gx, gz, ph, sp in self.g:
            z = 1.2 + gz ** 1.8 * 40
            if not (z_min <= z < z_max):
                continue
            y0 = sea.hy + sea.focal * sea.E / z
            spread = 20 + 140 / z
            b = 0.5 + 0.5 * math.sin(t * sp + ph * 3)
            if b > 0.62:
                w = (3 + 30 / z) * b
                x = sea.light_x + gx * spread
                cv.line([(x - w, y0), (x + w, y0)], col, max(1.0, 1 + 5 / z))


class Ripples:
    """Concentric rings that expand, get thinner and fade over ~2 s; squashed into ellipses by perspective (exact:
    each ring is a world circle projected through the sea camera). Several rings per event, ~0.2 s apart. Rings can
    drift with a current."""

    def __init__(self):
        self.ev = []

    def add(self, X, Z, t0, rings=3, speed=0.45, life=2.2, drift=(0.0, 0.0)):
        self.ev.append((X, Z, t0, rings, speed, life, drift))

    def draw(self, cv: Canvas, sea: Sea, t, col=(255, 230, 205)):
        o = cv.overlay()
        for X, Z, t0, rings, speed, life, (vx, vz) in self.ev:
            rt = t - t0
            if not (0 < rt < life):
                continue
            cx, cz = X + vx * rt, Z + vz * rt
            for k in range(rings):
                r = (rt - k * 0.22) * speed
                if r <= 0:
                    continue
                a = int(210 * (1 - rt / life) * (1 - 0.18 * k))
                pts = []
                for i in range(40):
                    th = 2 * math.pi * i / 40
                    sx, sy = sea.screen(cx + r * math.cos(th), cz + r * math.sin(th), 0.0)
                    pts.append((sx, sy))
                pts.append(pts[0])
                o.line(pts, (*col, a), max(1.0, 3.2 * (1 - rt / life) * sea.focal / 700 * 2.2 / max(1.0, cz)))
        cv.merge(o)


class Splash:
    """Droplets thrown up then pulled down by gravity (parabolas) + a short white crown; schedule ripples after."""

    def __init__(self, X, Z, t0, n=26, power=2.4, seed=1):
        r = random.Random(seed)
        self.X, self.Z, self.t0 = X, Z, t0
        self.d = [(r.uniform(-1, 1) * 0.9, r.uniform(-0.4, 0.4), r.uniform(0.6, 1.0) * power, r.uniform(1.5, 3.5)) for _ in range(n)]

    def draw(self, cv: Canvas, sea: Sea, t, col=(240, 246, 250)):
        rt = t - self.t0
        if not (0 <= rt < 1.2):
            return
        o = cv.overlay()
        if rt < 0.35:  # crown
            k = rt / 0.35
            for i in range(9):
                a = math.pi * (0.15 + 0.7 * i / 8)
                bx, by = sea.screen(self.X + math.cos(a) * 0.25 * (0.4 + k), self.Z, 0.0)
                tx, ty = sea.screen(self.X + math.cos(a) * 0.35 * (0.4 + k), self.Z, 0.35 * math.sin(math.pi * k))
                o.line([(bx, by), (tx, ty)], (*col, int(230 * (1 - k))), 3)
        for vx, vz, vy, size in self.d:
            x = self.X + vx * rt
            zz = self.Z + vz * rt
            h = vy * rt - 0.5 * G * rt * rt
            if h < -0.05:
                continue
            sx, sy = sea.screen(x, zz, h)
            r = size * sea.focal / 700 * 3 / max(1.0, zz)
            o.ellipse(sx, sy, r, r, fill=(*col, int(235 * max(0, 1 - rt / 1.2))))
        cv.merge(o)


# ------------------------------------------------------------------ storm sea (screen-space depth layers)
class StormSea:
    """Sharp-crested storm waves in depth layers (far: small, slow, hazy; near: big, fast, dark), foam clusters on crests,
    streaks on the faces, wind-blown spray particles (wind + gravity, fade within ~1 s)."""

    def __init__(self, layers=None, wind=1.0, seed=5):
        self.layers = layers or self.default_layers()
        self.spray = []
        self.rng = random.Random(seed)
        self.wind = wind

    @staticmethod
    def default_layers():
        # base y (output px), gerstner comps (A px, wavelength px, speed px/s, Q, phase), colour, foam
        return [
            (900, [(14, 300, 70, 0.6, 0.0), (6, 130, 95, 0.5, 1.2)], '#566f7e', False),
            (1060, [(32, 520, 110, 0.75, 0.7), (11, 200, 135, 0.6, 2.0)], '#3a5869', True),
            (1310, [(58, 800, 150, 0.8, 2.2), (17, 290, 180, 0.6, 0.4)], '#25414f', True),
            (1660, [(88, 1050, 190, 0.85, 1.1), (22, 380, 220, 0.6, 2.7)], '#152b37', True),
        ]

    def profile(self, i, t, shake=0.0):
        by, comps, col, foam = self.layers[i]
        xs = np.arange(-200, 1280, 4.0)
        X, Y = gerstner(xs, t, comps)
        return X, by + Y + shake * (i / 3), comps

    def surface_at(self, i, sx, t, shake=0.0):
        X, Y, _ = self.profile(i, t, shake)
        j = int(np.clip(np.searchsorted(X, sx), 1, len(X) - 2))
        slope = (Y[j + 1] - Y[j - 1]) / (X[j + 1] - X[j - 1] + 1e-6)
        return float(Y[j]), math.degrees(math.atan(slope))

    def draw_layer(self, cv: Canvas, i, t, flash=0.0, shake=0.0, dt=1 / 30):
        by, comps, col, foam = self.layers[i]
        X, Yp, _ = self.profile(i, t, shake)
        c = lerp(hexc(col), (200, 214, 224), flash * 0.35)
        cv.poly(list(zip(X, Yp)) + [(1280, 1925), (-200, 1925)], c)
        # a thin lighter rim along the crest line = light catching the wave tops
        cv.line(list(zip(X, Yp + 1.5)), lerp(c, (170, 190, 200), 0.35 + flash * 0.4), 2.0)
        if not foam:
            return
        A = comps[0][0]
        Y = Yp - by
        o = cv.overlay()
        for j in range(1, len(X) - 1, 2):
            if Y[j] < -A * 0.72 and Y[j] <= Y[j - 1] and Y[j] <= Y[j + 1]:
                for k in range(6):  # foam clusters on the crest top (thinning clumps)
                    r2 = random.Random(j * 7 + k + i * 100)
                    fx = X[j] + r2.uniform(-28, 28) * (i / 2 + 0.5)
                    fy = Yp[j] + abs(fx - X[j]) * 0.25 + r2.uniform(0, 8)
                    rr = 5 + i * 4.5
                    o.ellipse(fx, fy, rr, rr * 0.6, fill=(226, 236, 240, 245))
                if self.rng.random() < 0.3 * self.wind:
                    self.spray.append([X[j], Yp[j], self.rng.uniform(60, 180) * self.wind, -self.rng.uniform(70, 220), 0.0, i])
        for j in range(0, len(X) - 6, 9):   # streaks on the wave faces
            if Y[j] < -A * 0.2:
                o.line([(X[j], Yp[j] + 9), (X[j + 5], Yp[j + 5] + 13)], (*lerp(c, (220, 230, 235), 0.45), 200), 1.4)
        cv.merge(o)

    def draw_spray(self, cv: Canvas, dt=1 / 30):
        o = cv.overlay()
        keep = []
        for sp in self.spray:
            sp[2] *= 0.985
            sp[3] += 330 * dt
            sp[0] += sp[2] * dt
            sp[1] += sp[3] * dt
            sp[4] += dt
            a = int(220 * max(0, 1 - sp[4] / 0.9))
            if a > 0:
                r = 1.2 + sp[5] * 0.6
                o.ellipse(sp[0], sp[1], r, r, fill=(235, 242, 245, a))
                keep.append(sp)
        self.spray = keep[-700:]
        cv.merge(o)


class Rain:
    """Thin streaks at the wind angle, falling fast, varied lengths and speeds, 30–50 % opacity."""

    def __init__(self, n=340, angle_deg=17, seed=9):
        r = random.Random(seed)
        self.d = [(r.uniform(0, 1180), r.uniform(0, 1920), r.uniform(0.7, 1.3)) for _ in range(n)]
        self.ang = math.radians(angle_deg)

    def draw(self, cv: Canvas, t, col=(205, 218, 228, 120)):
        o = cv.overlay()
        sp = 1500
        vx, vy = math.sin(self.ang), math.cos(self.ang)
        for x, y, s in self.d:
            yy = (y + t * sp * s * vy) % 1920
            xx = (x + t * sp * s * vx) % 1180 - 50
            L = 62 * s
            o.line([(xx, yy), (xx - vx * L, yy - vy * L)], col, 2.2)
        cv.merge(o)


class Lightning:
    """1–2 frames of a bright bolt + near-white flash, then the flash decays exponentially over ~0.5 s."""

    def __init__(self, t0, x=300, seed=42, top=0, bottom=880):
        self.t0, self.x, self.seed, self.top, self.bottom = t0, x, seed, top, bottom

    def flash(self, t):
        lt = t - self.t0
        if lt < 0 or lt > 0.7:
            return 0.0
        return 1.0 if lt < 2 / 30 else math.exp(-(lt - 2 / 30) * 7) * 0.8

    def draw_bolt(self, cv: Canvas, t):
        lt = t - self.t0
        if 0 <= lt < 0.22:
            r = random.Random(self.seed)
            x, y = self.x, self.top
            pts = [(x, y)]
            while y < self.bottom * 0.95:
                x += r.uniform(-28, 28)
                y += r.uniform(24, 48)
                pts.append((x, y))
            cv.line(pts, (235, 240, 255), 5)
            cv.line(pts, (255, 255, 255), 2)


# ------------------------------------------------------------------ river
class River:
    """A river surface below `horizon_y`: a mirrored, darker + bluer reflection of the scene above, each row shifted by
    moving sine waves (wobble grows toward the camera), flow streaks drifting downstream (faster in the middle of the
    channel and near the camera), ripples drifting with the current."""

    def __init__(self, horizon_y, flow_dir=1, speed=1.0, tint=(40, 70, 90), seed=2):
        self.hy, self.dir, self.speed, self.tint = horizon_y, flow_dir, speed, np.array(tint, np.float32)
        r = random.Random(seed)
        self.streaks = [(r.uniform(0.03, 1.0), r.uniform(0, 1), r.uniform(0.6, 1.4)) for _ in range(80)]

    def reflection(self, above_rgb, S, t, calm=1.0):
        """above_rgb: supersampled RGB array of the scene ABOVE the waterline (rows 0..hy·S). Returns the water array."""
        hyS = int(self.hy * S)
        H = above_rgb.shape[0]
        Wd = above_rgb.shape[1]
        waterH = H - hyS
        src = above_rgb[:hyS][::-1].astype(np.float32)
        out = np.empty((waterH, Wd, 3), np.float32)
        r = np.arange(waterH)
        depth = r / waterH
        shift = ((np.sin(r * 0.09 / S * (1 + depth * 0.2) - t * 3.2) * 6 + np.sin(r * 0.031 / S - t * 1.7) * 4) * S * (0.4 + depth * 1.6) / calm).astype(int)
        srcrow = np.minimum(src.shape[0] - 1, (r * 0.9).astype(int))
        a = (0.35 + 0.4 * depth)[:, None]
        for i in range(waterH):
            row = np.roll(src[srcrow[i]], shift[i], axis=0)
            lum = row.mean(axis=1, keepdims=True)
            ai = a[i] * (1 - np.clip((lum - 200) / 50, 0, 1) * 0.85)   # very bright things (the sun) stay bright in the mirror
            out[i] = row * (1 - ai) + self.tint * ai
        return out

    def depth_speed(self, y):
        depth = (y - self.hy) / max(1, 1920 - self.hy)
        return depth, (40 + 260 * depth) * self.speed

    def draw_flow(self, cv: Canvas, t, light=(243, 217, 168), dark=(188, 211, 223)):
        for fy, fx, s in self.streaks:
            y = self.hy + fy * (1920 - self.hy)
            depth, sp = self.depth_speed(y)
            mid = 1 - abs(fx - 0.5) * 0.6          # faster mid-channel
            x = (fx * 1080 + self.dir * t * sp * s * mid) % 1280 - 100
            L = (10 + 60 * depth) * s
            cv.line([(x, y), (x + self.dir * L, y)], lerp(light, dark, depth), max(1.0, 1 + 2 * depth))

    def sun_column(self, cv: Canvas, t, x, col=(255, 236, 190), n=90, seed=7):
        """The low sun's reflection: short twinkling horizontal strokes in a column under the sun, widening toward the
        camera and drifting a little with the current (instead of a dull mirrored disc)."""
        r = random.Random(seed)
        for i in range(n):
            fy, fx, ph, sp = r.random(), r.uniform(-1, 1), r.uniform(0, 6.3), r.uniform(4, 8)
            y = self.hy + 6 + fy ** 1.6 * (1920 - self.hy - 6)
            depth = (y - self.hy) / (1920 - self.hy)
            b = 0.5 + 0.5 * math.sin(t * sp + ph * 3)
            if b < 0.55:
                continue
            w = (4 + 34 * depth) * b
            xx = x + fx * (14 + 120 * depth) + math.sin(t * 2 + i) * 4 * depth
            cv.line([(xx - w, y), (xx + w, y)], col, max(1.0, 1 + 3 * depth))

    def ripple_rings(self, cv: Canvas, t, events, col=(255, 240, 215)):
        """events = [(t0, sx, sy)]: perspective ellipses (h ≈ 0.25 w) drifting downstream, fading over 2.5 s."""
        o = cv.overlay()
        for t0, sx, sy in events:
            rt = t - t0
            if not (0 < rt < 2.5):
                continue
            _, sp = self.depth_speed(sy)
            cx = sx + self.dir * rt * sp * 0.25
            for k in range(4):
                rr = (rt - k * 0.22) * 90 * (0.5 + (sy - self.hy) / 900)
                if rr > 0:
                    o.ellipse(cx, sy, rr, rr * 0.25, outline=(*col, int(230 * (1 - rt / 2.5) * (1 - k * 0.2))), width=3.0)
        cv.merge(o)
