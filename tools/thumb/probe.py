"""Our own render data: out/qa/<Comp>_probe.json (written by tools/probe_scene.mjs). It knows EXACTLY where every drawn
head, hand and kit text is, which an ordinary face detector cannot: our faces are drawn.

What a probe holds (per probed frame, every `every` frames):
  frames[f]  list of parts: 'head' (screen centre c, right edge r, top t, bottom b; info.back; cover = what lies over the
             face), 'handl' / 'handr' (wrist w, fingertip x), 'rig' (info: turn, pitch, tilt, lid, m (mouth), robe, skin,
             beard, head covering; scr: shoulders, elbows, hands, hips, neck, foot), 'feet'
  cams[f]    the 3D camera (pos, target, fov) and the characters on the 3D floor (id, pos, height)   [newer videos only]
  texts[f]   every kit text on screen: role (caption, label, key, verse, ref, note), text, box, cap height  [newer only]
The rig's face numbers (src/characters/Person.tsx): lid = [upper lid closed 0..1, lid slant, lower lid lifted];
m = [mouth width, corners up (+) or down (-), open, skew]."""
import json, math

NEUTRAL_LID = 0.12
SHOCK_OPEN = 12.0          # m[2] over this = a wide open mouth (three videos: speech 0 to 5, a startled father 8 to 10, Goliath 14.4, the king 17)


def load(path):
    with open(path, encoding='utf-8') as f:
        p = json.load(f)
    p['_keys'] = sorted(int(k) for k in p.get('frames', {}).keys())
    return p


def nearest_key(p, frame):
    ks = p['_keys']
    if not ks: return None
    return min(ks, key=lambda k: abs(k - frame))


def _items(v):
    return v if isinstance(v, list) else list(v.values())


def people(p, frame, tol=None):
    """the people on screen at `frame` (nearest probed frame): one dict per rig that has a head."""
    k = nearest_key(p, frame)
    if k is None: return []
    if tol is None: tol = max(2, int(p.get('every', 3)))
    if abs(k - frame) > tol: return []
    by = {}
    for it in _items(p['frames'][str(k)]):
        by.setdefault(it['rid'], {})[it['part']] = it
    out = []
    for rid, parts in by.items():
        h = parts.get('head')
        if not h or h.get('op', 1) < 0.5: continue
        s = h['scr']; cx, cy = s['c']
        rx = math.hypot(s['r'][0] - cx, s['r'][1] - cy)
        top = math.hypot(s['t'][0] - cx, s['t'][1] - cy); bot = math.hypot(s['b'][0] - cx, s['b'][1] - cy)
        info = (parts.get('rig') or {}).get('info', {})
        rs = (parts.get('rig') or {}).get('scr', {}) or {}
        cov = h.get('cover') or {}
        n = cov.get('n') or 0
        hands = []
        for side in ('handl', 'handr'):
            hd = parts.get(side)
            if hd and hd.get('op', 1) >= 0.5 and 'w' in hd['scr']:
                hs = hd['scr']; tip = hs.get('x', hs['w'])
                hands.append({'side': side[-1], 'w': hs['w'], 'tip': tip, 'kind': hd['info'].get('kind'), 'held': bool(hd['info'].get('held')), 'behind': bool(hd['info'].get('behind'))})
        lid = info.get('lid') or [NEUTRAL_LID, 0, 0]; m = info.get('m') or [18, 0, 0, 0]
        out.append({
            'rid': rid, 'cx': cx, 'cy': cy, 'rx': rx, 'top': cy - top, 'bottom': cy + bot,
            'back': bool(h['info'].get('back')) or bool(info.get('back')),
            'turn': float(info.get('turn', 0) or 0), 'pitch': float(info.get('pitch', 0) or 0), 'tilt': float(info.get('tilt', 0) or 0),
            'lid': [float(x) for x in lid], 'm': [float(x) for x in m],
            'face_clear': (cov.get('face', n) / n) if n else 1.0,
            'cover': {kk: cov.get(kk, 0) for kk in ('ownArm', 'ownProp', 'other', 'text', 'scenery')}, 'cover_n': n,
            'hands': hands, 'scale': float(info.get('scale', 1) or 1),
            'look': {kk: info.get(kk) for kk in ('robe', 'skin', 'beard', 'head', 'pose') if info.get(kk) is not None},
            'body': {kk: rs[kk] for kk in ('SL', 'SR', 'hipL', 'hipR', 'foot', 'neck') if kk in rs},
            'id': None, 'frame': k,
        })
    cam = camera(p, k)
    if cam: _name_people(out, cam, p)
    return out


def camera(p, frame):
    k = nearest_key(p, frame)
    v = (p.get('cams') or {}).get(str(k))
    return v[0] if v else None


def texts(p, frame):
    k = nearest_key(p, frame)
    v = (p.get('texts') or {}).get(str(k))
    if not v: return []
    return [it for it in v.get('items', []) if it.get('op', 1) >= 0.3 and it.get('box')]


def has_texts(p): return bool(p.get('texts'))
def has_cams(p): return bool(p.get('cams'))


# ---- the camera: world point -> frame pixels (same numbers as src/engine/camera/Lens.ts projectPoint) --------------------
def _sub(a, b): return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
def _dot(a, b): return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
def _cross(a, b): return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
def _norm(a):
    L = math.sqrt(_dot(a, a)) or 1.0
    return [a[0] / L, a[1] / L, a[2] / L]


def project(cam, pt, W=1080, H=1920):
    f = _norm(_sub(cam['target'], cam['pos'])); r = _norm(_cross(f, [0, 1, 0])); u = _cross(r, f)
    v = _sub(pt, cam['pos']); depth = _dot(v, f)
    if abs(depth) < 1e-6: depth = 1e-6
    th = math.tan(math.radians(cam['fov']) / 2); asp = W / H
    xn = _dot(v, r) / (depth * th * asp); yn = _dot(v, u) / (depth * th)
    return (xn * 0.5 + 0.5) * W, (-yn * 0.5 + 0.5) * H, depth


def yaw_elev(cam, subject):
    d = _norm(_sub(cam['pos'], subject))
    return math.degrees(math.atan2(d[0], d[2])), math.degrees(math.asin(max(-1, min(1, d[1]))))


def shot_height(cam, subject):
    """metres of picture height at the subject (the H of frameExact)"""
    f = _norm(_sub(cam['target'], cam['pos'])); depth = max(0.01, _dot(_sub(subject, cam['pos']), f))
    return 2 * depth * math.tan(math.radians(cam['fov']) / 2)


def _name_people(ppl, cam, p):
    """match each head to a character on the 3D floor (the one whose head projects nearest)"""
    W, H = (p.get('viewport') or [1080, 1920])[:2]
    chars = [c for c in cam['chars'] if c.get('h', 0) > 0.6]
    for person in ppl:
        best, bd = None, 1e9
        for c in chars:
            head = [c['pos'][0], c['pos'][1] + 0.80 * c['h'], c['pos'][2]]
            x, y, depth = project(cam['cam'], head, W, H)
            if depth <= 0: continue
            d = math.hypot(x - person['cx'], y - person['cy'])
            if d < bd: best, bd = c, d
        if best is not None and bd < max(2.2 * person['rx'], 140):
            person['id'] = best['id']; person['world'] = best['pos']; person['h'] = best['h']


def cuts(p, jump=0.9):
    """frames where the camera jumps (a cut), from the recorded cameras; [] when the probe has none"""
    cams = p.get('cams') or {}
    ks = sorted(int(k) for k in cams.keys() if cams[k])
    out = []; prev = None
    for k in ks:
        c = cams[str(k)][0]['cam']
        if prev is not None:
            d = math.sqrt(sum((a - b) ** 2 for a, b in zip(c['pos'], prev['pos']))) + math.sqrt(sum((a - b) ** 2 for a, b in zip(c['target'], prev['target'])))
            if d > jump or abs(c['fov'] - prev['fov']) > 6: out.append(k)
        prev = c
    return out


# ---- reading a face from the rig's own numbers ---------------------------------------------------------------------------
def eyes_state(person):
    """open (0 shut .. 1 wide), toward the viewer (0 .. 1), and a plain word"""
    lid0 = person['lid'][0]
    open_ = max(0.0, min(1.0, 1 - (lid0 - 0.30) / 0.45))                  # 0.30 heavy-lidded is still open; 0.75 is shut
    turn = abs(person['turn']); pitch = abs(person['pitch'])
    toward = max(0.0, 1 - max(0.0, turn - 0.12) / 0.55) * max(0.0, 1 - max(0.0, pitch - 0.25) / 0.9)
    if person['back']: toward = 0.0
    word = 'back of the head' if person['back'] else 'shut' if open_ < 0.25 else 'half shut' if open_ < 0.6 else 'turned away' if toward < 0.35 else 'three-quarter' if toward < 0.75 else 'on the viewer'
    return open_, toward, word


def feeling(person):
    """how much the face is doing (0 a resting face .. 1 a strong one) and plain words, from the lids and the mouth only
    (the probe does not record the brows: say so wherever this is shown)"""
    lid0, _, low = person['lid'][0], person['lid'][1], person['lid'][2]
    w, curve, opened, skew = (person['m'] + [0, 0, 0, 0])[:4]
    wide = max(0.0, (NEUTRAL_LID - lid0) / NEUTRAL_LID)                    # 0.12 is the neutral lid; 0 is fully wide
    heavy = max(0.0, (lid0 - 0.2) / 0.3)
    parts = []
    if wide > 0.45: parts.append('eyes wide')
    if heavy > 0.5 and lid0 < 0.7: parts.append('heavy lids')
    if low > 0.12: parts.append('eyes smiling')
    if opened > 6: parts.append('mouth open')
    elif opened > 2: parts.append('lips parted')
    if curve > 6: parts.append('smile')
    elif curve < -5: parts.append('mouth turned down')
    if abs(skew) > 5: parts.append('mouth to one side')
    k = min(1.0, 0.55 * wide + 0.3 * min(1, heavy) + 0.9 * min(1, low / 0.3) * 0.4 + min(1, abs(curve) / 12) * 0.5 + min(1, opened / 12) * 0.5 + min(1, abs(skew) / 12) * 0.3)
    return k, (', '.join(parts) if parts else 'a resting face')


def shock_face(person):
    """a wide open mouth: the owner's standard forbids a shock face on a thumbnail"""
    return (person['m'] + [0, 0, 0])[2] > SHOCK_OPEN


def gesture(person):
    """a hand doing something near the face or raised: the story in one picture (0 .. 1) and plain words"""
    best, word = 0.0, ''
    for h in person['hands']:
        if h['behind']: continue
        tx, ty = h['tip']
        d = math.hypot(tx - person['cx'], ty - person['cy']) / max(1.0, person['rx'])
        neck = person['body'].get('neck', [person['cx'], person['bottom']])[1]
        if d < 1.15:
            k, wd = 1.0, 'a hand at the face'
        elif ty < neck - 0.1 * person['rx']:
            k, wd = 0.7, 'a hand raised'
        elif h['held']:
            k, wd = 0.45, 'holding something'
        else:
            k, wd = 0.0, ''
        if k > best: best, word = k, wd
    return best, word
