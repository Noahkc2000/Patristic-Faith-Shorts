"""SOMETHING HAPPENS: a calm resting face and a picture with an event in it must not score the same.
  others_hand()   another person's hand at the main person's head, read from the probe's exact hands
  moving_thing()  one compact thing that changes place beside the head, read from the picture itself: the neighbours (0.1 s
                  before and after) are laid over this sample (a slow camera drift is taken out) and only what differs from
                  BOTH is kept, which is the thing where it is NOW. A thing that flew in and then stops is followed for
                  0.8 s more, because a stone that hangs beside the head no longer changes.
  fire_round()    living fire all round the head: flame-coloured ground that MOVES. thumb_lab counts it only when the story
                  itself speaks of fire at that moment: a wall in lamplight has the colour too, but nobody calls it a fire.
Samples are those of thumb_lab.watch(): 'gray' is 270 x 480; every box and head is in 1080 x 1920 pixels. Findings are kept
in the sample under '_happen', so asking twice costs nothing. Every threshold is our guess, set on three finished videos
(Nicholas v5, the furnace v4, Goliath hook 7)."""
import math

S = 0.25                    # 1080 x 1920 pixels -> the small picture
HEAD_MIN = 45               # half-width in px: beside a smaller head nothing can be read on a thumbnail
CHANGED = 14                # grey levels: under this a difference is video noise or an edge that hardly drifts
SHARE = (0.0002, 0.045)     # of the frame: smaller is a dust speck, larger is a person or the set (a whirled sling with its arm is 3 to 4 %)
REACH = 4.5                 # head half-widths: how far from the head a thing still belongs to the same picture
SHIFT, ZOOM = 7.0, 0.025    # small pixels, scale, per 0.1 s: over either the camera itself is moving
ALL = 0.30                  # share of the free picture: when more than this changed, the camera is moving, whatever the follower says
BUSY = (0.020, 0.080)       # share of the free picture that changes BESIDES the thing: up to the first it is alone, past the second it is fire, rain or a crowd
STAYS = 8                   # samples a thing that has stopped is still followed
FIRE = (0.06, 0.20)         # share of the ground round the head that is flame-coloured: nothing under the first, all from the second.
                            # Measured: the man in the furnace door 0.24 to 0.29, every daylight scene 0.00 to 0.02, a wall in lamplight up to 0.31 (it does not move)
FLICKER = 0.012             # share of that ground that changes in 0.1 s, the middle value of the samples near by: the furnace 0.02 to 0.06, the lamplit wall under a still camera 0.000 to 0.01


def _dist(p, q): return math.hypot(p[0] - q[0], p[1] - q[1])
def _ramp(x, lo, hi): return max(0.0, min(1.0, (x - lo) / (hi - lo)))
def _none(why, k=0.0): return {'k': k, 'word': '', 'box': None, 'why': why}


def _shows(small, h, skin):
    """is the owner's skin colour really in the picture along the hand? The probe also lists hands hidden behind a head or a flame"""
    if small is None or not skin: return True
    want = [max(1, int(skin.lstrip('#')[j:j + 2], 16)) for j in (0, 2, 4)]; n = 0
    for a in (0.3, 0.5, 0.7, 0.9):
        x, y = [int((h['w'][j] * (1 - a) + h['tip'][j] * a) * S) for j in (0, 1)]
        if not (0 <= x < 270 and 0 <= y < 480): continue
        b, g, r = [max(1.0, float(v)) for v in small[y, x]]
        n += r > 0.45 * want[0] and abs(r / g * want[1] / want[0] - 1) < 0.15 and abs(g / b * want[2] / want[1] - 1) < 0.25
    return n >= 2


def others_hand(people, main, small=None):
    """a hand of ANOTHER person at the main person's head -> (k 0..1, word, box or None). With the sample's colour picture
    (`small`) a hand that does not show is left out."""
    best = (0.0, '', None); r = main['rx']; c = (main['cx'], main['cy'])
    if r < HEAD_MIN: return best
    top = next((z for z, q in enumerate(people) if q['rid'] == main['rid']), -1)    # the probe lists people in the order they are painted
    for z, q in enumerate(people):
        if q['rid'] == main['rid'] or not 0.5 < q['rx'] / r < 2.2: continue        # a small far figure's hand only LOOKS near
        o = (q['cx'], q['cy']); off = not (0 < o[0] < 1080 and 0 < o[1] < 1920)
        if not off and _dist(o, c) < 1.5 * r: continue                              # two heads side by side are not a touch
        for h in q['hands']:
            d = _dist(h['tip'], c)
            if h['behind'] or not (0 < h['tip'][0] < 1080 and 0 < h['tip'][1] < 1920): continue
            if d > _dist(h['tip'], o) or abs(h['tip'][0] - o[0]) < 0.8 * q['rx']: continue      # nearer its owner's head, or in front of his own chest: his own gesture
            if z < top and abs(h['tip'][0] - c[0]) < 1.1 * r and h['tip'][1] > c[1] - 1.3 * r: continue     # painted earlier and inside his outline: hidden behind him
            k, word = (1.0, "another person's hand at the head") if d <= 1.7 * r else (0.6, "another person's hand reaching in") if d <= 2.6 * r else (0.0, '')
            if k > best[0] and _shows(small, h, q.get('look', {}).get('skin')):
                xs, ys = zip(h['w'], h['tip']); best = (k, word, (min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)))
    return best


def _free(samples, i, near, main):
    """the picture without what always changes: lettering (also what is about to fade in), heads, bodies (0 = left out)"""
    import cv2, numpy as np
    free = np.full((480, 270), 255, np.uint8); shot = samples[i]['shot']
    def out(x0, y0, x1, y1): cv2.rectangle(free, (int(x0 * S), int(y0 * S)), (int(math.ceil(x1 * S)), int(math.ceil(y1 * S))), 0, -1)
    for s in samples[max(0, i - 4):i + 5]:
        for t in s['texts'] if s['shot'] == shot else ():
            x, y, w, h = t['box']; g = 24 + 0.8 * min(h, 100); out(x - g, y - 24, x + w + g, y + h + 24)   # sideways room for the ? and ... the reader misses
    for s in near:
        for q in s['people']:
            r = q['rx']; b = q['body']
            if r < 0.25 * main['rx']: continue
            out(q['cx'] - 1.18 * r, q['cy'] - 1.9 * r, q['cx'] + 1.18 * r, q['cy'] + 1.5 * r)               # with hair, a hat, a beard
            if 'SL' in b and 'SR' in b:
                low = [h[p] for h in q['hands'] for p in ('w', 'tip') if h['w'][1] > q['cy'] + 2.2 * r]           # arms hanging at rest are part of the body
                xs = [b['SL'][0], b['SR'][0]] + [p[0] for p in low]; g = 0.3 * r
                out(min(xs) - g, min(b['SL'][1], b['SR'][1]) - g, max(xs) + g, max(b.get('foot', (0, 1920))[1], q['cy'] + 3 * r))
    return free


def _over(a, g, free):
    """neighbour `a` laid over `g`: as it is, or moved by the camera's own drift, whichever leaves less difference
    -> the absolute difference, or None when the camera is moving"""
    import cv2, numpy as np
    blur = lambda z: cv2.GaussianBlur(z, (3, 3), 0)
    on = free > 0; g3 = blur(g); plain = cv2.absdiff(blur(a), g3); low = float((plain[on] > CHANGED).mean()) if on.any() else 0.0
    p = cv2.goodFeaturesToTrack(g, 200, 0.01, 7, mask=free); M = None
    if p is not None and len(p) >= 12:
        q, st, _ = cv2.calcOpticalFlowPyrLK(g, a, p, None, winSize=(21, 21), maxLevel=3); ok = st.ravel() == 1
        if ok.sum() >= 12: M = cv2.estimateAffinePartial2D(p[ok], q[ok], ransacReprojThreshold=1.0)[0]
    if M is None: return plain if low < ALL else None
    d = cv2.absdiff(blur(cv2.warpAffine(a, M, (270, 480), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)), g3)
    left = float((d[on] > CHANGED).mean()) / max(1e-6, low)                            # how much of the change the camera explains: 1 = none of it
    if _dist(M @ np.array([135, 240, 1.0]), (135, 240)) > SHIFT or abs(math.hypot(M[0, 0], M[1, 0]) - 1) > ZOOM:
        return None if left < 0.72 or low > ALL else plain                             # a big jump that explains nothing was read off a moving person
    return d if left < 0.9 else plain


def _moves(samples, i, main):
    """what changes place at this very sample -> (the finding, every blob with its numbers)"""
    import cv2, numpy as np
    s = samples[i]; near = [samples[j] for j in (i - 1, i + 1) if 0 <= j < len(samples) and samples[j]['shot'] == s['shot']]
    if main['rx'] < HEAD_MIN: return _none('the head is too small'), []
    if any(min(m + main['rx'], top) - max(m - main['rx'], 0) < 0.4 * main['rx'] for m, top in ((main['cx'], 1080), (main['cy'], 1920))):
        return _none('the head is out of the picture'), []                            # less than a fifth of it shows
    if not near: return _none('no neighbour in this shot'), []
    free = _free(samples, i, [s] + near, main); r = main['rx']; ds = [d for d in (_over(n['gray'], s['gray'], free) for n in near) if d is not None]
    if not ds: return _none('the camera is moving'), []
    diff = np.minimum.reduce(ds); diff[free == 0] = 0; diff[:2] = diff[-2:] = 0; diff[:, :2] = diff[:, -2:] = 0
    on = (diff > CHANGED).astype(np.uint8); room = max(1, int((free > 0).sum())); total = int(on.sum())
    cs, _ = cv2.findContours(cv2.morphologyEx(on, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    hands = [(p, q['rx']) for q in s['people'] if q['rx'] >= 0.25 * r for h in q['hands'] for p in (h['w'], h['tip'])]
    gx, gy = cv2.Sobel(s['gray'], cv2.CV_32F, 1, 0), cv2.Sobel(s['gray'], cv2.CV_32F, 0, 1); line = cv2.dilate(cv2.magnitude(gx, gy), np.ones((5, 5), np.uint8))
    best = _none('nothing moves'); blobs = []
    for c in cs:
        x, y, w, h = cv2.boundingRect(c); area = cv2.contourArea(c); share = area / (270 * 480)
        size = math.sqrt(area) / S / r; thin = min(w, h) / max(w, h)                 # in head half-widths; 1 = as wide as it is high
        if not SHARE[0] <= share <= SHARE[1] or size < 0.3: continue
        pts = c[:, 0] / S; d = float(np.hypot(pts[:, 0] - main['cx'], pts[:, 1] - main['cy']).min()) / r
        if d > REACH: continue
        inside = np.zeros_like(on); cv2.drawContours(inside, [c], -1, 1, -1)
        power = float(diff[inside > 0].mean()); solid = area / max(1.0, cv2.contourArea(cv2.convexHull(c)))
        crisp = float(np.median(line[c[:, 0, 1], c[:, 0, 0]]))                      # is a drawn edge there NOW? fire and shadow have soft ones, the place a thing left has none
        own = int(on[inside > 0].sum()); alone = _ramp(own / max(1, total), 0.35, 0.65) * (1 - _ramp((total - own) / room, *BUSY))
        by = [p for p, rr in hands if cv2.pointPolygonTest(c, (float(p[0] * S), float(p[1] * S)), True) > -0.4 * rr * S]
        if by:                                                                       # an arm or what it holds: only beside the head, not a hand at rest
            k, word = (0.6 if d < 2.2 and min(p[1] for p in by) < main['cy'] + 1.9 * r else 0.0), 'something moving beside the head'
        elif main['body'] and not main['hands'] and main['cy'] + r < y / S < main['cy'] + 4 * r and d < 2.2:
            k, word = 0.6, 'something moving beside the head'                         # the probe knows this body but not its hands: most likely his own arm or leg
        elif x <= 3 or x + w >= 267: k, word = 0.8, 'something reaching in beside the head'
        else: k, word = 1.0, 'a thing in the air beside the head'
        k *= _ramp(power, 10, 22) * _ramp(crisp, 30, 70) * (1.0 if by else _ramp(solid, 0.45, 0.7) * _ramp(thin, 0.2, 0.4))
        b = {'k': k * alone, 'word': word, 'box': (x / S, y / S, w / S, h / S), 'why': f'{100 * share:.2f} % of the frame, {d:.1f} head half-widths away'}
        blobs.append(dict(b, seen=0.0 if by else k, crisp=crisp, size=size, thin=thin, solid=solid, power=power, dom=own / max(1, total), rest=(total - own) / room))
        if b['k'] > best['k']: best = b
    if best['k'] < 0.3 and total / room > BUSY[1]: best = _none('the whole background moves', min(best['k'], 0.2))
    return best, blobs


def _now(samples, i, main):
    kept = samples[i].setdefault('_happen', {})
    if main['rid'] not in kept: kept[main['rid']] = _moves(samples, i, main)
    return kept[main['rid']]


def _stays(samples, i, main):
    """a thing that flew or reached in up to STAYS samples ago and is still in the picture, followed from sample to sample"""
    import cv2
    for j in range(i - 1, max(-1, i - 1 - STAYS), -1):
        m = next((q for q in samples[j]['people'] if not q['back'] and _dist((q['cx'], q['cy']), (main['cx'], main['cy'])) < 0.6 * main['rx'] and 0.7 < q['rx'] / main['rx'] < 1.4), None)
        if m is None: return None
        was = _now(samples, j, m)[0]
        if was['k'] < 0.7: continue
        x, y, w, h = [int(round(v * S)) for v in was['box']]; x, y = max(0, x), max(0, y)
        for n in range(j + 1, i + 1):
            look = samples[n - 1]['gray'][y:y + h, x:x + w]; x0, y0 = max(0, x - 14), max(0, y - 14)
            _, v, _, at = cv2.minMaxLoc(cv2.matchTemplate(samples[n]['gray'][y0:y + h + 14, x0:x + w + 14], look, cv2.TM_CCOEFF_NORMED))
            x, y = x0 + at[0], y0 + at[1]
            if v < (0.5 if n == j + 1 else 0.75):                                     # it turned or still flies: is it one of the moving blobs near by?
                near = [b for b in _now(samples, n, main)[1] if b['seen'] >= 0.6 and samples[n]['shot'] == samples[j]['shot'] and _dist(b['box'][:2], (x / S, y / S)) < main['rx']]
                if not near: return None                                              # gone, or the picture was cut
                x, y, w, h = [int(v * S) for v in max(near, key=lambda b: b['seen'])['box']]
        return {'k': 0.95 * was['k'] - 0.03 * (i - j), 'word': 'a thing that has just come beside the head', 'box': (x / S, y / S, w / S, h / S), 'why': f"seen moving {samples[i]['t'] - samples[j]['t']:.1f} s earlier, still there"}
    return None


def moving_thing(samples, i, main):
    """a thing in the air, reaching in or held beside the head -> {'k', 'word', 'box', 'why'}"""
    a = _now(samples, i, main)[0]
    b = _stays(samples, i, main) if a['k'] < 0.9 and main['rx'] >= HEAD_MIN else None
    return b if b and b['k'] > a['k'] else a


def fire_round(samples, i, main):
    """living fire round the main person's head -> (0..1, share of the ground that is flame-coloured, share that flickers)"""
    import cv2, numpy as np
    s = samples[i]; r = main['rx'] * S
    if main['rx'] < HEAD_MIN or s.get('small') is None: return 0.0, 0.0, 0.0
    yy, xx = np.mgrid[0:480, 0:270]; d = np.hypot(xx - main['cx'] * S, yy - main['cy'] * S) / r
    def ground(j):
        o = samples[j]; near = [samples[n] for n in (j - 1, j + 1) if 0 <= n < len(samples) and samples[n]['shot'] == s['shot']]
        free = _free(samples, j, [o] + near, main); return (d > 1.25) & (d < 3) & (free > 0), free, near
    ring, _, _ = ground(i)
    if ring.sum() < 200: return 0.0, 0.0, 0.0
    b, g, red = [s['small'][:, :, c].astype(np.int16) for c in range(3)]
    hot = float(((red > 200) & (g > 90) & (red - b > 90))[ring].mean())
    if hot <= FIRE[0]: return 0.0, hot, 0.0
    moves = []
    for j in range(max(0, i - 3), min(len(samples), i + 4)):
        if samples[j]['shot'] != s['shot']: continue
        ring, free, near = ground(j); ds = [q for q in (_over(n['gray'], samples[j]['gray'], free) for n in near) if q is not None]
        if ds and ring.sum() >= 200: moves.append(float((np.minimum.reduce(ds)[ring] > CHANGED).mean()))
    flick = sorted(moves)[len(moves) // 2] if moves else 0.0
    return (_ramp(hot, *FIRE) if flick >= FLICKER else 0.0), hot, flick


def what_happens(samples, i, main, people):
    """the stronger of the two -> {'k', 'word', 'kind': 'other_hand' | 'thing' | 'none', 'box', 'why'}"""
    k, word, box = others_hand(people, main, samples[i].get('small')); t = moving_thing(samples, i, main)
    if k > 0 and k >= t['k']: return {'k': k, 'word': word, 'kind': 'other_hand', 'box': box, 'why': 'read from the probe'}
    return dict(t, kind='thing' if t['box'] else 'none')
