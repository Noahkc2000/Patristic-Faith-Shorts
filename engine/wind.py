"""Wind and sway (NATURE_MOTION.md §2).

    wind = WindField(base=0.35, direction_deg=0)            # 0° = blowing left → right on screen
    wind.add_gust(t0=0.8, strength=0.9, speed=700, width=260) # a gust FRONT that travels across the scene
    w = wind.at(x, t)                                        # strength where a thing stands, when the gust reaches it

Everything that sways is a spring (acceleration = −k·(angle − target) − c·velocity, 4 substeps per frame): heavy/stiff things
(trunks, poles, bodies) slow and small; light things (leaves, grass tips, hair, cloth edges, flames) fast and big. Each blade,
branch and leaf gets its own stiffness and phase so nothing moves in sync. Motion builds from base to tip.

Classes: Spring, WindField, OliveTree, RoundTree, Cypress, GrassField, Cloth (flag/banner/sheet/sail/robe hem/veil),
SwayChain (hair, beard ends, prayer rope, hanging lamp, tassels), Flame, Smoke, Leaves. All draw on engine.common.Canvas.
`sway_track()` exports per-frame sway angles as JSON for the 2D character rig (robes/hair react to the same wind).
"""
import json
import math
import random

import numpy as np

from .common import Canvas, INK, hexc, lerp


class Spring:
    def __init__(self, k=8.0, c=3.0, x=0.0, sub=4):
        self.k, self.c, self.x, self.v, self.sub = k, c, x, 0.0, sub

    def step(self, target, dt):
        h = dt / self.sub
        for _ in range(self.sub):
            self.v += (-(self.x - target) * self.k - self.v * self.c) * h
            self.x += self.v * h
        return self.x


class WindField:
    """Base wind = a few overlapping slow sines; gusts = moving bumps in strength. Positions in output pixels along the
    wind direction (or metres if you prefer — keep units consistent)."""

    def __init__(self, base=0.35, direction_deg=0.0, var=0.12, seed=0):
        self.base, self.var, self.dir = base, var, math.radians(direction_deg)
        self.gusts = []
        self.ph = random.Random(seed).uniform(0, 6.28)

    def add_gust(self, t0, strength=1.0, speed=700.0, width=260.0, start=-200.0):
        self.gusts.append((t0, strength, speed, width, start))
        return self

    def at(self, x, t):
        w = self.base + self.var * math.sin(t * 0.9 + self.ph) + self.var * 0.4 * math.sin(t * 2.3 + 1 + self.ph)
        for t0, s, sp, wd, x0 in self.gusts:
            xc = x0 + (t - t0) * sp           # the gust front travels across the scene
            w += s * math.exp(-((x - xc) / wd) ** 2)
        return max(0.0, w)

    @property
    def vec(self):
        """Unit vector of the wind on screen (for clouds, smoke, rain angle, leaves — everything must agree)."""
        return math.cos(self.dir), math.sin(self.dir)


# ------------------------------------------------------------------ trees
class _Tree:
    def __init__(self, x, ground_y, height, seed=0, k=6.0, c=2.2, lean=0.045):
        self.x, self.gy, self.h = x, ground_y, height
        self.trunk = Spring(k, c)          # heavy: low response, slow, small amplitude
        self.lean = lean
        self.rng = random.Random(seed)

    def sway(self, wind, t, dt):
        return self.trunk.step(wind.at(self.x, t) * self.lean, dt)


class OliveTree(_Tree):
    """Gnarled olive: twisting split trunk, silver-green leaf clumps (dark underside, light top). Higher clumps move more;
    leaf flutter is fast and small."""

    def __init__(self, x, ground_y, height=330.0, seed=0, palette=('#3f5a3a', '#6f8a5c', '#a7b98e'), trunk='#5a4632'):
        super().__init__(x, ground_y, height, seed)
        r = self.rng
        self.clumps = [(r.uniform(-0.78, 0.78), r.uniform(-1.12, -0.6), r.uniform(0.12, 0.22), r.uniform(0, 6.3)) for _ in range(20)]  # wide, broken canopy
        self.clumps.sort(key=lambda c: c[1])
        self.pal = [hexc(c) for c in palette]
        self.trunk_col = hexc(trunk)

    def draw(self, cv: Canvas, wind, t, dt, outline=4.0, shadow=True, xf=None):
        """xf: optional (x, y) -> (x, y, scale) transform about the tree (e.g. a 3D fall); clumps stay round, only move/scale."""
        a = self.sway(wind, t, dt)
        X = (lambda x, y: xf(x, y)[:2]) if xf else (lambda x, y: (x, y))
        SC = (lambda x, y: xf(x, y)[2]) if xf else (lambda x, y: 1.0)
        x, gy, H = self.x, self.gy, self.h
        wv = wind.at(x, t)
        top = (x + math.sin(a) * H * 0.62, gy - math.cos(a) * H * 0.62)
        if shadow:
            cv.ellipse(x, gy + 2, H * 0.36, H * 0.045, fill=(0, 0, 0, 60))      # contact shadow
        # twisted trunk in two strands, splitting into branches
        for side, w0 in ((-1, 0.07), (1, 0.06)):
            mid = (x + side * H * 0.05 + math.sin(a) * H * 0.3, gy - H * 0.32)
            end = (top[0] + side * H * 0.22 + math.sin(a * 1.6) * H * 0.08, top[1] + H * 0.05)
            pts = [(x + side * H * w0, gy), (mid[0] + side * H * 0.035, mid[1]), (end[0] + side * H * 0.015, end[1]),
                   (end[0] - side * H * 0.015, end[1] - H * 0.02), (mid[0] - side * H * 0.02, mid[1] - H * 0.02), (x - side * H * 0.01, gy)]
            cv.poly([X(px, py) for px, py in pts], self.trunk_col, INK, outline)
        for dx, dy, r, ph in self.clumps:
            hfac = -dy
            off = math.sin(a * 1.4) * H * 0.22 * hfac + math.sin(t * 5.5 + ph) * 2.2 * wv + math.sin(t * 2.1 + ph) * 1.4
            cx = x + dx * H + off
            cy = gy + dy * H * 0.92 + abs(off) * 0.06
            R = r * H * SC(cx, cy)
            cx, cy = X(cx, cy)
            cv.ellipse(cx, cy, R * 1.25, R * 0.82, fill=(*self.pal[0], 255), outline=INK, width=outline * 0.75)
            cv.ellipse(cx - R * 0.18, cy - R * 0.16, R * 1.0, R * 0.6, fill=(*self.pal[1], 255))
            # silver flicker: leaves flip their pale undersides in the gust
            sil = 0.5 + 0.5 * math.sin(t * 9 + ph * 3) if wv > 0.6 else 0.0
            cv.ellipse(cx - R * 0.35, cy - R * 0.3, R * 0.55, R * 0.3, fill=(*lerp(self.pal[2], (230, 236, 222), sil * 0.6), 255))
        return a


class RoundTree(_Tree):
    """Broadleaf tree: heavy trunk, branches inherit the trunk motion plus lag, leaf clumps flutter."""

    def __init__(self, x, ground_y, height=330.0, seed=0):
        super().__init__(x, ground_y, height, seed)
        self.clumps = [(0, -1.0, 0.34), (-0.33, -0.82, 0.27), (0.33, -0.85, 0.28), (-0.15, -1.22, 0.25), (0.2, -1.2, 0.24),
                       (-0.45, -1.05, 0.2), (0.45, -1.08, 0.21), (0.02, -0.68, 0.25)]
        self.ph = [self.rng.uniform(0, 6.3) for _ in self.clumps]

    def draw(self, cv: Canvas, wind, t, dt, outline=4.0):
        a = self.sway(wind, t, dt)
        x, gy, H = self.x, self.gy, self.h
        wv = wind.at(x, t)
        top = (x + math.sin(a) * H * 0.75, gy - math.cos(a) * H * 0.75)
        cv.ellipse(x, gy + 2, H * 0.33, H * 0.04, fill=(0, 0, 0, 60))
        cv.poly([(x - 0.06 * H, gy), (x + 0.06 * H, gy), (top[0] + 0.025 * H, top[1]), (top[0] - 0.025 * H, top[1])], hexc('#5a3c26'), INK, outline)
        for (dx, dy, r), ph in zip(self.clumps, self.ph):
            off = math.sin(a * 1.4) * H * 0.25 * -dy + math.sin(t * 5.5 + ph) * 3 * wv + math.sin(t * 2.1 + ph) * 2
            cx, cy, R = x + dx * H + off, gy + dy * H * 0.95 + abs(off) * 0.08, r * H
            cv.ellipse(cx, cy, R, R, fill=hexc('#2f6b34') + (255,), outline=INK, width=outline * 0.75)
            cv.ellipse(cx - R * 0.12, cy - R * 0.15, R * 0.85, R * 0.85, fill=hexc('#3f8a3f') + (255,))
            cv.ellipse(cx - R * 0.35, cy - R * 0.35, R * 0.45, R * 0.45, fill=hexc('#5aa652') + (255,))
        return a


class Cypress(_Tree):
    """Tall stiff cypress: almost no trunk sway, a slow lean at the tip."""

    def __init__(self, x, ground_y, height=420.0, seed=0, col='#24402f'):
        super().__init__(x, ground_y, height, seed, k=9.0, c=3.0, lean=0.02)
        self.col = hexc(col)

    def draw(self, cv: Canvas, wind, t, dt, outline=3.0):
        a = self.sway(wind, t, dt)
        x, gy, H = self.x, self.gy, self.h
        tipx = x + math.sin(a) * H
        pts = [(x - H * 0.09, gy - H * 0.05), (x - H * 0.1 + (tipx - x) * 0.3, gy - H * 0.45), (tipx, gy - H),
               (x + H * 0.1 + (tipx - x) * 0.3, gy - H * 0.45), (x + H * 0.09, gy - H * 0.05)]
        cv.poly(pts, self.col, INK, outline)
        cv.line([(x + H * 0.03, gy - H * 0.2), (tipx + H * 0.01, gy - H * 0.85)], lerp(self.col, (90, 130, 100), 0.4), 3)


# ------------------------------------------------------------------ grass
class GrassField:
    """Hundreds of springy blades: root fixed, the bend grows toward the tip, the tip lags behind; each blade has its own
    stiffness and phase, and reacts when the gust reaches its x."""

    def __init__(self, n=420, y0=1540, y1=1960, x0=-20, x1=1100, height=(40, 95), seed=11,
                 cols=('#3f8a3a', '#7cc35a'), flowers=0.0):
        r = random.Random(seed)
        self.b = []
        for _ in range(n):
            y = r.uniform(y0, y1)
            near = (y - y0) / max(1, y1 - y0)
            self.b.append(dict(x=r.uniform(x0, x1), y=y, h=r.uniform(*height) * (0.7 + near * 0.9), k=r.uniform(14, 26), c=r.uniform(4, 7),
                               th=0.0, v=0.0, ph=r.uniform(0, 6.3), col=lerp(hexc(cols[0]), hexc(cols[1]), r.random()),
                               flower=r.random() < flowers, fcol=r.choice([(232, 216, 108), (226, 120, 120), (240, 240, 240), (170, 140, 220)])))
        self.b.sort(key=lambda b: b['y'])

    def draw(self, cv: Canvas, wind, t, dt, gain=0.55):
        for b in self.b:
            w = wind.at(b['x'], t)
            target = w * gain * (1.0 + 0.15 * math.sin(t * 3 + b['ph']))
            h = dt / 4
            for _ in range(4):
                b['v'] += (-(b['th'] - target) * b['k'] - b['v'] * b['c']) * h
                b['th'] += b['v'] * h
            th, hg = b['th'], b['h']
            root = (b['x'], b['y'])
            tip = (root[0] + math.sin(th) * hg, root[1] - math.cos(th) * hg * 0.95)
            ctrl = (root[0] + math.sin(th * 0.35) * hg * 0.5, root[1] - hg * 0.55)
            pts = [((1 - u) ** 2 * root[0] + 2 * (1 - u) * u * ctrl[0] + u * u * tip[0], (1 - u) ** 2 * root[1] + 2 * (1 - u) * u * ctrl[1] + u * u * tip[1])
                   for u in np.linspace(0, 1, 7)]
            for j in range(6):
                cv.line([pts[j], pts[j + 1]], b['col'], max(1.0, 3.6 - j * 0.45))
            if b['flower']:
                cv.ellipse(tip[0], tip[1], 4.5, 4.5, fill=(*b['fcol'], 255), outline=INK, width=1.0)


# ------------------------------------------------------------------ cloth
class Cloth:
    """A strip attached along one edge (a banner on a pole, a sheet on a line, a sail, a robe hem, a veil).
    A wave travels from the attached edge to the free edge, its amplitude growing toward the free end; strong wind = a
    faster wave and the cloth stretches out flatter; weak wind = it droops with gravity. Folds facing the light are lighter.

    mode 'banner': attached on the left edge (pole), flies downwind.  mode 'hanging': attached along the top edge (a line,
    a robe's waist), the free bottom edge flutters downwind."""

    def __init__(self, anchor, length=150, width=70, mode='banner', col='#b8323a', n=24, k=8.0, c=3.0, gain=1.0):
        self.ax, self.ay = anchor
        self.L, self.Wd, self.mode, self.col, self.n, self.gain = length, width, mode, hexc(col), n, gain
        self.s = Spring(k, c)

    def draw(self, cv: Canvas, wind, t, dt, outline=3.0):
        fw = self.s.step(wind.at(self.ax, t) * self.gain, dt)
        n, L, Wd = self.n, self.L, self.Wd
        light, dark = lerp(self.col, (255, 255, 255), 0.25), lerp(self.col, (0, 0, 0), 0.25)
        if self.mode == 'banner':
            ext = L * (0.55 + 0.45 * min(1.2, fw))
            droop = (1 - min(1, fw)) * 0.4 * L
            top, bot = [], []
            for i in range(n + 1):
                u = i / n
                amp = (u ** 1.4) * 0.12 * L * (0.5 + fw)
                wave = math.sin(u * 8 - t * 9 * (0.6 + fw)) * amp
                x = self.ax + u * ext
                yt = self.ay + wave + droop * u * u
                top.append((x, yt))
                bot.append((x - u * 6, yt + Wd - u * 8 + wave * 0.3))
            for i in range(n):
                sl = (top[i + 1][1] - top[i][1]) / (top[i + 1][0] - top[i][0] + 1e-6)
                cv.poly([top[i], top[i + 1], bot[i + 1], bot[i]], lerp(dark, light, 0.5 - sl * 1.5))
            cv.line(top, INK, outline * 0.8)
            cv.line(bot, INK, outline * 0.8)
            cv.line([top[-1], bot[-1]], INK, outline * 0.8)
        else:  # hanging: top edge fixed between ax and ax+Wd; free bottom edge blows downwind
            cols = []
            for i in range(n + 1):
                u = i / n
                x0 = self.ax + u * Wd
                pts = []
                for j in range(9):
                    v = j / 8
                    amp = (v ** 1.6) * (0.10 + 0.32 * min(1.3, fw)) * L
                    wave = math.sin(u * 7 - t * 7 * (0.5 + fw) + v * 2.0) * amp * 0.35
                    blow = amp * min(1.2, fw) * 0.9
                    pts.append((x0 + blow * self._dirx(wind) + wave, self.ay + v * L * (1 - 0.25 * min(1, fw) * v)))
                cols.append(pts)
            for i in range(n):
                q = [cols[i][0], cols[i + 1][0], cols[i + 1][-1], cols[i][-1]]
                dxs = cols[i + 1][-1][0] - cols[i][-1][0]
                cv.poly(q, lerp(dark, light, 0.5 + (dxs / max(1, Wd / n) - 1) * 1.5))
            cv.line([c[0] for c in cols], INK, outline * 0.8)
            cv.line([c[-1] for c in cols], INK, outline * 0.8)
            cv.line(cols[0], INK, outline * 0.8)
            cv.line(cols[-1], INK, outline * 0.8)

    @staticmethod
    def _dirx(wind):
        return wind.vec[0]


# ------------------------------------------------------------------ chains (hair, beard ends, tassels, hanging lamps)
class SwayChain:
    """Follow-through for things hanging from a moving anchor: each link is a spring that trails the one before it, with
    delay and overshoot, and leans with the scene wind. Indoors use a tiny wind (only walking past and candle drafts)."""

    def __init__(self, links=6, length=60.0, k0=18.0, kdrop=0.75, c=4.0, wind_gain=0.25):
        self.n, self.L = links, length
        self.sp = [Spring(k0 * (kdrop ** i), c) for i in range(links)]
        self.wind_gain = wind_gain
        self.prev = None

    def angles(self, anchor_x, wind_w, dt):
        vel = 0.0 if self.prev is None else (anchor_x - self.prev) / dt
        self.prev = anchor_x
        out, acc = [], 0.0
        for i, s in enumerate(self.sp):
            target = -vel * 0.0015 * (i + 1) + wind_w * self.wind_gain
            acc = s.step(target, dt)
            out.append(acc)
        return out

    def points(self, anchor, wind_w, dt):
        ang = self.angles(anchor[0], wind_w, dt)
        pts = [anchor]
        x, y = anchor
        seg = self.L / self.n
        tot = 0.0
        for a in ang:
            tot = a
            x += math.sin(tot) * seg
            y += math.cos(tot) * seg
            pts.append((x, y))
        return pts


def sway_track(wind: WindField, x, frames, fps=30, k=10.0, c=3.5, gain=0.3, path=None):
    """Per-frame sway angles (radians) for a character standing at screen x — for robe hems, veils, hair and beard
    ends in the Remotion rig, so characters react to the same gusts as the scenery. Optionally saved as JSON."""
    s = Spring(k, c)
    out = [s.step(wind.at(x, f / fps) * gain, 1 / fps) for f in range(frames)]
    if path:
        json.dump({'fps': fps, 'x': x, 'angles': out}, open(path, 'w'))
    return out


# ------------------------------------------------------------------ fire, smoke, leaves
class Flame:
    """Candle/lamp flame: flickers in height (irregular 6–12 Hz), leans with the air; calm indoors, gutters in gusts."""

    def __init__(self, x, y, h=26.0, seed=0.0):
        self.x, self.y, self.h, self.seed = x, y, h, seed
        self.lean = Spring(30.0, 6.0)

    def draw(self, cv: Canvas, t, draft=0.0, dt=1 / 30):
        s = self.seed
        n = 0.5 * math.sin(t * 2 * math.pi * 7.3 + s) + 0.3 * math.sin(t * 2 * math.pi * 11.1 + s * 1.7) + 0.2 * math.sin(t * 2 * math.pi * 2.3 + s)
        hh = self.h * (1 + 0.08 * n - 0.35 * min(1, draft))
        ln = self.lean.step(draft * 0.9 + 0.05 * n, dt)
        tip = (self.x + math.sin(ln) * hh, self.y - math.cos(ln) * hh)
        w = self.h * 0.28
        outer = [(self.x - w, self.y), (self.x - w * 0.8, self.y - hh * 0.35), tip, (self.x + w * 0.8, self.y - hh * 0.35), (self.x + w, self.y),
                 (self.x, self.y + w * 0.5)]
        o = cv.overlay()
        o.ellipse(self.x + (tip[0] - self.x) * 0.3, self.y - hh * 0.35, self.h * 1.8, self.h * 1.8, fill=(255, 200, 110, 40))
        cv.merge(o)
        cv.poly(outer, (255, 193, 77), (224, 122, 31), 1.5)
        inner = [(p[0] * 0.55 + self.x * 0.45, p[1] * 0.55 + (self.y - hh * 0.15) * 0.45) for p in outer]
        cv.poly(inner, (255, 243, 196))


class Smoke:
    """Smoke/incense: puffs rise, slow, spread and drift with the air, swirl slightly, fade as they widen."""

    def __init__(self, x, y, rate=6.0, rise=60.0, seed=0, col=(200, 196, 204)):
        self.x, self.y, self.rate, self.rise, self.col = x, y, rate, rise, col
        self.p = []
        self.acc = 0.0
        self.r = random.Random(seed)

    def draw(self, cv: Canvas, wind, t, dt=1 / 30):
        self.acc += self.rate * dt
        while self.acc >= 1:
            self.acc -= 1
            self.p.append([self.x + self.r.uniform(-3, 3), self.y, 0.0, self.r.uniform(0, 6.3)])
        o = cv.overlay()
        keep = []
        vx, vy = wind.vec
        for q in self.p:
            q[2] += dt
            age = q[2]
            w = wind.at(q[0], t)
            q[0] += (vx * w * 70 * min(1, age) + math.sin(t * 2 + q[3]) * 8) * dt
            q[1] -= self.rise * math.exp(-age * 0.5) * dt
            r = 6 + age * 22
            a = int(110 * max(0, 1 - age / 4))
            if a > 0:
                o.ellipse(q[0], q[1], r, r * 0.85, fill=(*self.col, a))
                keep.append(q)
        self.p = keep
        cv.merge(o)


class Leaves:
    """Leaves torn off in gusts: blown by the wind + turbulence + gravity, spinning."""

    def __init__(self, seed=0, col='#4e7a3f'):
        self.l = []
        self.r = random.Random(seed)
        self.col = hexc(col)

    def emit(self, x, y, wind, t, rate=0.12, spread=90):
        if self.r.random() < rate * wind.at(x, t):
            self.l.append([x + self.r.uniform(-spread, spread), y + self.r.uniform(-spread * 0.5, spread * 0.4), 0.0, 0.0,
                           self.r.uniform(0, 360), self.r.uniform(-200, 200)])

    def draw(self, cv: Canvas, wind, t, dt=1 / 30):
        keep = []
        vx, _ = wind.vec
        for lf in self.l:
            w = wind.at(lf[0], t)
            lf[2] += (vx * w * 260 - lf[2]) * dt * 1.5
            lf[3] += (60 - lf[3]) * dt * 0.8 + math.sin(t * 6 + lf[4]) * 40 * dt
            lf[0] += lf[2] * dt
            lf[1] += lf[3] * dt
            lf[4] += lf[5] * dt
            if -40 < lf[0] < 1120 and lf[1] < 1960:
                r = 8
                a = math.radians(lf[4])
                c, s = math.cos(a), math.sin(a)
                q = [(lf[0] + c * r, lf[1] + s * r), (lf[0] - s * r * 0.4, lf[1] + c * r * 0.4), (lf[0] - c * r, lf[1] - s * r), (lf[0] + s * r * 0.4, lf[1] - c * r * 0.4)]
                cv.poly(q, self.col, INK, 1.0)
                keep.append(lf)
        self.l = keep
