"""Storm on the Sea of Galilee: sharp-crested Gerstner waves in 4 depth layers (far small/slow/hazy → near big/fast/dark),
foam on crests + streaks on faces, wind-blown spray (wind + gravity, fades in ~1 s), rain at the wind angle, one lightning
strike (2 bright frames, then an exponential fade that lights the wave tops), the boat pitching with the slope through a
spring (sitting IN its wave), continuous camera shake (stronger on the flash). Wind blows LEFT → RIGHT: clouds, rain, spray agree.
Run:  python3 -m engine.demos.storm engine/out/storm.mp4"""
import math
import random
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, vignette, grain, hexc, lerp, FPS
from engine.water import StormSea, Rain, Lightning, Floater
from engine.scenery import hills, galilean_boat

T = float(sys.argv[2]) if len(sys.argv) > 2 else 6.0
N = int(T * FPS)
S = 2
HY = 880
storm = StormSea(wind=1.0)
rain = Rain(300, angle_deg=17)
bolt = Lightning(3.1, x=310, bottom=HY)
boat = Floater(k_heave=22, c_heave=5.0, k_pitch=16, c_pitch=4.0)
BX, BL = 560, 1        # boat x, rides wave layer 1
r = random.Random(5)
clouds = [(r.uniform(-0.2, 1.2), r.uniform(0.04, 0.4), r.uniform(70, 160), r.uniform(0.6, 1.4)) for _ in range(26)]
base = sky(S, '#1d252d', '#46535c', '#6c7a80', HY)

out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/storm.mp4'
wr = Writer(out)
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    flash = bolt.flash(t)
    for cx, cy, rr, sp in clouds:   # low storm clouds drifting with the wind
        x = ((cx + t * 0.035 * sp) % 1.4 - 0.2) * 1080
        cv.ellipse(x, cy * 1920, rr * 1.7, rr * 0.6, fill=lerp(lerp(hexc('#29323a'), hexc('#3d4952'), sp - 0.6), (220, 226, 240), flash * 0.35) + (255,))
    bolt.draw_bolt(cv, t)
    hills(cv, HY, [(HY - 26, 20, '#3b4650'), (HY - 8, 12, '#303a44')], '#6c7a80', seed=8)
    shake = (math.sin(t * 37) * 2 + math.sin(t * 23) * 1.5) * (1 + 4 * flash)
    for i in range(len(storm.layers)):
        storm.draw_layer(cv, i, t, flash, shake)
        if i == BL:
            wy, slope = storm.surface_at(BL, BX, t, shake)
            by, ba = boat.step(wy, slope * 0.9, 1 / FPS)
            galilean_boat(cv, BX, by + 4, 0.7, -ba)
            # the boat's OWN wave is drawn again in front of the hull: it sits in the water up to the waterline
            X, Yp, _ = storm.profile(BL, t, shake)
            m = (X > BX - 130) & (X < BX + 130)
            Xs, Ys = X[m], Yp[m]
            c = lerp(hexc(storm.layers[BL][2]), (200, 214, 224), flash * 0.35)
            cv.poly([(Xs[0], Ys[0] + 0)] + list(zip(Xs, Ys + 7)) + [(Xs[-1], Ys[-1] + 60), (Xs[0], Ys[0] + 60)], c)
            cv.line(list(zip(Xs, Ys + 7)), (226, 236, 240), 2.2)
    storm.draw_spray(cv)
    rain.draw(cv, t)
    if flash > 0:
        o = cv.overlay()
        o.d.rectangle([0, 0, 1080 * S, 1920 * S], fill=(230, 236, 255, int(85 * flash)))
        cv.merge(o)
    img = grain(vignette(cv.frame(), 0.5), 3.0, fr)
    wr.write(img)
wr.close()
print('done', out)
