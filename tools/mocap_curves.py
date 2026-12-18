#!/usr/bin/env python3
"""mocap_curves.py — read FREE motion-capture clips (CMU ASF/AMC, any BVH, C3D markers) and measure what our 2D rig needs:
timings, velocity profiles, joint ranges, arm swing, shoulder lift on reach, turn order (eyes/head → chest → hips).

Mastery workstream 2 (arms, mannerisms, whole-body movement), 2026-12-17. Data: assets/mocap/cmu/ (git-ignored; CMU Graphics
Lab Motion Capture Database, http://mocap.cs.cmu.edu — free to use, may not be resold as data; see LICENSES.md).

USAGE
  python tools/mocap_curves.py report  [--dir assets/mocap/cmu]          # every measurement used in 02_ARMS_MANNERISMS_BODY.md
  python tools/mocap_curves.py curves CLIP [--out file.json]             # 2D front/side joint curves of one clip (rig units)
  python tools/mocap_curves.py reach CLIP --side r                       # hand-speed profile of each reach in the clip
  python tools/mocap_curves.py bvh FILE.bvh                              # same 2D curves from any BVH file

COORDINATES: every clip is turned into the BODY frame of each frame (x = the subject's own right → screen right in a front
view, y = up, z = forward), measured from the pelvis, and scaled so the UPPER ARM = 98 rig units (our Person.tsx L1).
That gives curves we can lay straight over the rig's own hand targets (rig y is DOWN-negative: rig_y = −height).
Pure numpy; no plotting library needed (`--svg` writes a small SVG plot).
"""
from __future__ import annotations
import argparse, json, math, os, re, sys
import numpy as np

RIG_UPPER_ARM = 98.0   # Person.tsx L1


# ------------------------------------------------------------------ rotations
def rx(a):
    c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def ry(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rz(a):
    c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
ROT = {'x': rx, 'y': ry, 'z': rz}

def euler(angles_deg, order='XYZ'):
    """static-axis XYZ (CMU ASF): applied X first, then Y, then Z → M = Rz·Ry·Rx"""
    M = np.eye(3)
    for ax, a in zip(order.lower(), angles_deg):
        M = ROT[ax](math.radians(a)) @ M
    return M


# ------------------------------------------------------------------ ASF / AMC
class Bone:
    def __init__(self):
        self.name = ''; self.dir = np.zeros(3); self.length = 0.0; self.axis = np.zeros(3); self.order = 'XYZ'
        self.dof: list[str] = []; self.parent = None; self.children: list[str] = []

def read_asf(path):
    txt = open(path, encoding='latin-1').read()
    bones: dict[str, Bone] = {}
    unit_len = 1.0
    m = re.search(r'length\s+([\d.]+)', txt.split(':root')[0])
    if m: unit_len = float(m.group(1))
    root = Bone(); root.name = 'root'; root.dof = ['tx', 'ty', 'tz', 'rx', 'ry', 'rz']; bones['root'] = root
    for blk in re.findall(r'begin(.*?)end', txt.split(':bonedata')[1].split(':hierarchy')[0], re.S):
        b = Bone()
        for line in blk.strip().splitlines():
            p = line.split()
            if not p: continue
            if p[0] == 'name': b.name = p[1]
            elif p[0] == 'direction': b.dir = np.array([float(v) for v in p[1:4]])
            elif p[0] == 'length': b.length = float(p[1])
            elif p[0] == 'axis': b.axis = np.array([float(v) for v in p[1:4]]); b.order = p[4] if len(p) > 4 else 'XYZ'
            elif p[0] == 'dof': b.dof = p[1:]
        bones[b.name] = b
    hier = txt.split(':hierarchy')[1]
    for line in hier.splitlines():
        p = line.split()
        if len(p) >= 2 and p[0] not in ('begin', 'end'):
            for c in p[1:]:
                bones[c].parent = p[0]; bones[p[0]].children.append(c)
    # length unit: inches/0.45 → metres  (CMU: length 0.45 means 1 unit = 1/0.45 in)
    scale = (1.0 / unit_len) * 0.0254
    for b in bones.values(): b.length *= scale
    return bones, scale

def read_amc(path):
    frames, cur = [], None
    for line in open(path, encoding='latin-1'):
        line = line.strip()
        if not line or line[0] in '#:': continue
        if line.isdigit():
            cur = {}; frames.append(cur); continue
        p = line.split(); cur[p[0]] = [float(v) for v in p[1:]]
    return frames

def fk_asf(bones, scale, fr):
    """world positions (metres, Y up) of every bone END (and 'root')."""
    pos, rot = {}, {}
    r = fr['root']
    pos['root'] = np.array(r[0:3]) * scale
    rot['root'] = euler(r[3:6], 'XYZ')
    order = ['root']
    i = 0
    while i < len(order):
        for c in bones[order[i]].children: order.append(c)
        i += 1
    for name in order[1:]:
        b = bones[name]
        C = euler(b.axis, b.order); Ci = C.T
        ang = {'rx': 0.0, 'ry': 0.0, 'rz': 0.0}
        for d, v in zip(b.dof, fr.get(name, [])): ang[d] = v
        M = euler([ang['rx'], ang['ry'], ang['rz']], 'XYZ')
        R = rot[b.parent] @ C @ M @ Ci
        rot[name] = R
        pos[name] = pos[b.parent] + R @ (b.dir * b.length)
    return pos

def load_clip(clip, d):
    sub = clip.split('_')[0]
    bones, scale = read_asf(os.path.join(d, f'{sub}.asf'))
    frames = read_amc(os.path.join(d, f'{clip}.amc'))
    P = [fk_asf(bones, scale, f) for f in frames]
    names = list(P[0].keys())
    arr = {n: np.array([p[n] for p in P]) for n in names}
    return arr, 120.0

# ------------------------------------------------------------------ BVH (generic)
def read_bvh(path):
    toks = open(path).read().split()
    i = 0; joints = []; stack = []; chans = []
    def J(name, parent):
        joints.append({'name': name, 'parent': parent, 'off': np.zeros(3), 'ch': []}); return len(joints) - 1
    cur = None
    while toks[i] != 'MOTION':
        t = toks[i]
        if t in ('ROOT', 'JOINT'):
            cur = J(toks[i + 1], stack[-1] if stack else None); i += 2; continue
        if t == 'End':
            cur = J(joints[stack[-1]]['name'] + '_end', stack[-1]); i += 2; continue
        if t == '{': stack.append(cur); i += 1; continue
        if t == '}': stack.pop(); i += 1; continue
        if t == 'OFFSET': joints[cur]['off'] = np.array([float(x) for x in toks[i + 1:i + 4]]); i += 4; continue
        if t == 'CHANNELS':
            n = int(toks[i + 1]); joints[cur]['ch'] = toks[i + 2:i + 2 + n]; chans += [(cur, c) for c in joints[cur]['ch']]; i += 2 + n; continue
        i += 1
    nf = int(toks[i + 2]); ft = float(toks[i + 5]); data = np.array([float(x) for x in toks[i + 6:]]).reshape(nf, -1)
    out = {j['name']: np.zeros((nf, 3)) for j in joints}
    for f in range(nf):
        R = {}; P = {}; k = 0; vals = {}
        for (j, c) in chans: vals[(j, c)] = data[f, k]; k += 1
        for ji, j in enumerate(joints):
            t = np.array([vals.get((ji, 'Xposition'), 0), vals.get((ji, 'Yposition'), 0), vals.get((ji, 'Zposition'), 0)]) if j['parent'] is None else j['off']
            M = np.eye(3)
            for c in j['ch']:
                if c.endswith('rotation'): M = M @ ROT[c[0].lower()](math.radians(vals[(ji, c)]))
            if j['parent'] is None: R[ji] = M; P[ji] = t
            else: R[ji] = R[j['parent']] @ M; P[ji] = P[j['parent']] + R[j['parent']] @ j['off']
            out[j['name']][f] = P[ji]
    return out, 1.0 / ft

# ------------------------------------------------------------------ body frame + 2D projection
def body_frame(A):
    """per-frame body axes from the hips: x = subject's right, y = up, z = forward (all horizontal except y)."""
    lh, rh = A['lhipjoint'], A['rhipjoint']
    xr = rh - lh; xr[:, 1] = 0; xr /= np.linalg.norm(xr, axis=1, keepdims=True)
    up = np.tile([0, 1.0, 0], (len(xr), 1))
    fwd = np.cross(xr, up)  # subject faces +fwd  (right × up = toward the back for a right-handed Y-up… fixed below)
    # orientation check: the toes are in front of the ankles
    toes = A.get('ltoes', A.get('lfoot')); foot = A.get('lfoot', A.get('ltibia'))
    if toes is not None and foot is not None:
        if np.median(np.einsum('ij,ij->i', toes - foot, fwd)) < 0: fwd = -fwd
    return xr, up, fwd

def to_body(A, smooth_frame=True):
    xr, up, fwd = body_frame(A)
    if smooth_frame:  # the facing direction changes slowly; smooth it so arm motion is not read as body yaw
        k = 25
        ker = np.ones(k) / k
        for M in (xr, fwd):
            for c in range(3): M[:, c] = np.convolve(np.pad(M[:, c], (k // 2, k - 1 - k // 2), mode='edge'), ker, mode='valid')
            M /= np.linalg.norm(M, axis=1, keepdims=True)
    o = A['root']
    B = {}
    for n, P in A.items():
        d = P - o
        B[n] = np.stack([np.einsum('ij,ij->i', d, xr), d[:, 1] - 0, np.einsum('ij,ij->i', d, fwd)], axis=1)
    # put the feet at y = 0
    floor = np.percentile(np.minimum(A['ltoes'][:, 1], A['rtoes'][:, 1]), 5) - o[:, 1].mean() if 'ltoes' in A else 0
    for n in B: B[n][:, 1] -= floor
    return B

def rig_scale(A):
    ua = np.linalg.norm(A['rhumerus'] - A['rclavicle'], axis=1).mean()
    return RIG_UPPER_ARM / ua

# ------------------------------------------------------------------ helpers
def speed(P, fps):
    v = np.gradient(P, axis=0) * fps
    s = np.linalg.norm(v, axis=1)
    k = max(1, int(fps * 0.05)); ker = np.ones(k) / k
    return np.convolve(s, ker, mode='same')

def segments(s, fps, thr_frac=0.12, min_dur=0.2, min_peak=None):
    """movement segments: hand speed above thr_frac of the clip's 95th-percentile speed."""
    pk = np.percentile(s, 95); thr = thr_frac * pk
    on = s > thr; out = []; i = 0; n = len(s)
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]: j += 1
            if (j - i) / fps >= min_dur and (min_peak is None or s[i:j].max() >= min_peak): out.append((i, j))
            i = j
        else: i += 1
    return out

def bell_stats(s, a, b, fps):
    seg = s[a:b]; k = int(np.argmax(seg))
    return {'dur_s': round((b - a) / fps, 3), 'peak_at': round(k / max(1, len(seg) - 1), 3), 'peak_mps': round(float(seg[k]), 2)}

def minjerk_shape(u):
    return 30 * u ** 2 * (1 - u) ** 2   # normalised minimum-jerk speed profile (Flash & Hogan 1985), peak 1.875 at u = 0.5

def shape_error(s, a, b):
    seg = s[a:b]; u = np.linspace(0, 1, len(seg)); m = minjerk_shape(u)
    seg = seg / (seg.mean() + 1e-9); return float(np.sqrt(np.mean((seg - m) ** 2)))

# ------------------------------------------------------------------ C3D markers (acromion = shoulder elevation)
def read_c3d(path):
    import c3d  # MIT licence, `pip install c3d`
    c3d.Reader._check_metadata = lambda self: None   # CMU files declare an analog rate the strict check rejects; points are fine
    with open(path, 'rb') as h:
        r = c3d.Reader(h)
        labels = [l.strip() for l in r.point_labels]
        frames = []
        for _, p, _ in r.read_frames():
            q = p[:, :3].astype(float).copy(); q[p[:, 3] < 0] = np.nan   # negative residual = marker not seen
            frames.append(q)
        fps = float(r.header.frame_rate)
    P = np.array(frames)
    M = {}
    for i, l in enumerate(labels):
        k = l.split(':')[-1]
        if k not in M: M[k] = P[:, i, :]
    return M, fps

def shoulder_rise(path):
    """acromion (SHO marker) rise vs arm elevation: how far the shoulder point lifts as the elbow goes up (C3D, Z up).
    Reference = the sternal notch marker CLAV, so whole-body bobbing cancels out."""
    M, fps = read_c3d(path)
    out = {}
    for s in ('R', 'L'):
        sho, elb, clav = M.get(f'{s}SHO'), M.get(f'{s}ELB'), M.get('CLAV')
        if sho is None or elb is None or clav is None: continue
        up = 2
        ua = elb - sho
        elev = np.degrees(np.arctan2(np.linalg.norm(ua[:, :2], axis=1), -ua[:, up]))   # 0 = arm hanging, 90 = horizontal
        rise = sho[:, up] - clav[:, up]
        ok = ~np.isnan(elev) & ~np.isnan(rise)
        uaL = np.nanmedian(np.linalg.norm(ua[ok], axis=1))
        e, r = elev[ok], rise[ok] / uaL
        bins = [(0, 25), (25, 45), (45, 70), (70, 95), (95, 120), (120, 150), (150, 180)]
        base = np.median(r[e < 25]) if (e < 25).sum() > 5 else np.median(r)
        out[s] = {f'{a}-{b}': (round(float(np.median(r[(e >= a) & (e < b)] - base)), 3) if ((e >= a) & (e < b)).sum() > 5 else None) for a, b in bins}
        out[s]['upper_arm_mm'] = round(float(uaL), 0)
        out[s]['note'] = 'acromion rise above its hanging-arm height, in UPPER-ARM lengths, by arm elevation (deg)'
    return out

def turn_order(path):
    """eyes/head → chest → hips: yaw of the head (LFHD→RFHD), shoulders (LSHO→RSHO) and pelvis (LFWT→RFWT) from C3D markers.
    For each turn of the head ≥ 25°: onset (20 % of own peak speed) of each segment relative to the head, and its share."""
    M, fps = read_c3d(path)
    def yawof(a, b):
        A, B = M.get(a), M.get(b)
        d = B - A; y = np.arctan2(d[:, 1], d[:, 0])
        y = np.where(np.isnan(y), np.nan, y)
        good = ~np.isnan(y); yi = np.interp(np.arange(len(y)), np.where(good)[0], y[good])
        return np.degrees(np.unwrap(yi))
    H, S, P = yawof('LFHD', 'RFHD'), yawof('LSHO', 'RSHO'), yawof('LFWT', 'RFWT')
    def sm(v, k=9): return np.convolve(np.pad(v, (k // 2, k // 2), mode='edge'), np.ones(k) / k, mode='valid')
    H, S, P = sm(H), sm(S), sm(P)
    vh = np.abs(np.gradient(H)) * fps
    out = []
    for a, b in segments(vh, fps, 0.25, 0.2):
        amp = H[b - 1] - H[a]
        if abs(amp) < 25: continue
        w0, w1 = max(0, a - int(fps * 0.6)), min(len(H), b + int(fps * 0.8))
        def onset(Y):
            v = np.abs(np.gradient(Y[w0:w1])) * fps; pk = v.max()
            idx = np.where(v > 0.2 * pk)[0]; return (idx[0] + w0) if len(idx) else None
        def peak(Y):
            v = np.abs(np.gradient(Y[w0:w1])) * fps; return int(np.argmax(v)) + w0
        oh, os_, op = onset(H), onset(S), onset(P)
        out.append({'head_deg': round(float(amp), 0), 'head_dur_s': round((b - a) / fps, 2),
                    'chest_share': round(float((S[w1 - 1] - S[w0]) / (H[w1 - 1] - H[w0] + 1e-9)), 2),
                    'hips_share': round(float((P[w1 - 1] - P[w0]) / (H[w1 - 1] - H[w0] + 1e-9)), 2),
                    'chest_onset_after_head_s': round((os_ - oh) / fps, 3) if None not in (os_, oh) else None,
                    'hips_onset_after_head_s': round((op - oh) / fps, 3) if None not in (op, oh) else None,
                    'chest_peak_after_head_peak_s': round((peak(S) - peak(H)) / fps, 3),
                    'hips_peak_after_head_peak_s': round((peak(P) - peak(H)) / fps, 3)})
    return out

# ------------------------------------------------------------------ analyses
def angle(a, b, c):
    """angle at b (deg) between b→a and b→c"""
    u, v = a - b, c - b
    cs = np.einsum('ij,ij->i', u, v) / (np.linalg.norm(u, axis=1) * np.linalg.norm(v, axis=1) + 1e-9)
    return np.degrees(np.arccos(np.clip(cs, -1, 1)))

def yaw(P_l, P_r):
    d = P_r - P_l; return np.degrees(np.unwrap(np.arctan2(d[:, 2], d[:, 0])))

def report(d):
    R = {}
    def have(c): return os.path.exists(os.path.join(d, f'{c}.amc'))
    # 1. conversation gestures: speed bells, how much of the time each hand is busy, gesture space, elbow angles, asymmetry
    for clip in ['18_08', '19_08', '18_10', '80_48']:
        if not have(clip): continue
        A, fps = load_clip(clip, d); B = to_body(A); k = rig_scale(A)
        res = {}
        for s in ('r', 'l'):
            hand = A[f'{s}hand']; sp = speed(hand - A['root'], fps)
            segs = segments(sp, fps, 0.15, 0.15)
            st = [bell_stats(sp, a, b, fps) for a, b in segs]
            busy = sum(b - a for a, b in segs) / len(sp)
            hb = B[f'{s}hand']; sh = B[f'{s}humerus'] * 0 + B[f'{s}clavicle']
            rel = (hb - sh) * k     # hand relative to its own shoulder joint, rig units (x right, y up, z fwd)
            el = angle(A[f'{s}clavicle'], A[f'{s}humerus'], A[f'{s}wrist'])
            res[s] = {
                'movements': len(segs), 'busy_share': round(busy, 2),
                'move_dur_median_s': round(float(np.median([x['dur_s'] for x in st])), 2) if st else None,
                'peak_at_median': round(float(np.median([x['peak_at'] for x in st])), 2) if st else None,
                'hand_below_shoulder_rig_p10_p50_p90': [round(float(np.percentile(-rel[:, 1], q)), 0) for q in (10, 50, 90)],
                'hand_side_rig_p10_p50_p90': [round(float(np.percentile(rel[:, 0] * (1 if s == 'r' else -1), q)), 0) for q in (10, 50, 90)],
                'hand_forward_rig_p10_p50_p90': [round(float(np.percentile(rel[:, 2], q)), 0) for q in (10, 50, 90)],
                'elbow_bend_deg_p10_p50_p90': [round(float(np.percentile(180 - el, q)), 0) for q in (10, 50, 90)],
            }
        hr, hl = B['rhand'][:, 1], B['lhand'][:, 1]
        res['lr_height_corr'] = round(float(np.corrcoef(np.gradient(hr), np.gradient(hl))[0, 1]), 2)
        res['frames'] = len(hr); res['fps'] = fps
        R[f'gesture_{clip}'] = res
    # 2. reaches (lean forward + reach; jump/tiptoe reach): bell-shaped speed, duration, peak position, shape vs min-jerk
    for clip in ['15_06', '13_10', '143_19', '26_09']:
        if not have(clip): continue
        A, fps = load_clip(clip, d)
        out = []
        for s in ('r', 'l'):
            sp = speed(A[f'{s}hand'] - A['root'], fps)
            for a, b in segments(sp, fps, 0.12, 0.3):
                st = bell_stats(sp, a, b, fps); st['side'] = s; st['minjerk_rms'] = round(shape_error(sp, a, b), 2); out.append(st)
        out.sort(key=lambda x: -x['peak_mps'])
        R[f'reach_{clip}'] = {'n': len(out), 'top': out[:8],
                              'dur_median': round(float(np.median([x['dur_s'] for x in out])), 2) if out else None,
                              'peak_at_median': round(float(np.median([x['peak_at'] for x in out])), 2) if out else None}
    # 3. sit → stand / stand → sit: trunk flexion peak, durations, hip-rise timing
    for clip in ['143_18', '13_01', '143_19']:
        if not have(clip): continue
        A, fps = load_clip(clip, d); B = to_body(A)
        hipy = A['root'][:, 1]; thor = B['thorax']
        trunk = np.degrees(np.arctan2(thor[:, 2], thor[:, 1]))     # forward lean of the trunk (deg)
        hs = np.gradient(hipy) * fps
        ups = segments(np.clip(hs, 0, None), fps, 0.2, 0.3); dns = segments(np.clip(-hs, 0, None), fps, 0.2, 0.3)
        ev = []
        for kind, segs in (('stand_up', ups), ('sit_down', dns)):
            for a, b in segs:
                pre = max(0, a - int(fps * 1.0))
                lean_pk = int(np.argmax(trunk[pre:b])) + pre
                ev.append({'kind': kind, 'hip_move_s': round((b - a) / fps, 2), 'trunk_peak_deg': round(float(trunk[lean_pk] - np.median(trunk)), 1),
                           'trunk_peak_before_hip_end_s': round((b - lean_pk) / fps, 2), 'hip_travel_m': round(float(abs(hipy[b - 1] - hipy[a])), 2)})
        R[f'sitstand_{clip}'] = ev
    # 4. turn order: head vs thorax vs pelvis yaw during turns
    for clip in ['36_02', '77_01']:
        if not have(clip): continue
        A, fps = load_clip(clip, d)
        pel = yaw(A['lhipjoint'], A['rhipjoint']); tho = yaw(A['lclavicle'], A['rclavicle'])
        hd = A['head'] - A['upperneck'] if 'upperneck' in A else None
        def onset(y):
            v = np.abs(np.gradient(y)) * fps; return v
        vp, vt = onset(pel), onset(tho)
        segs = segments(vp, fps, 0.3, 0.3)
        lags = []
        for a, b in segs:
            w0, w1 = max(0, a - int(fps)), min(len(vp), b + int(fps * 0.5))
            # onset = first frame above 20 % of each segment's own peak
            def first(v):
                pk = v[w0:w1].max(); idx = np.where(v[w0:w1] > 0.2 * pk)[0]; return (idx[0] + w0) if len(idx) else None
            tp, tt = first(vp), first(vt)
            if tp is not None and tt is not None:
                lags.append({'thorax_leads_pelvis_s': round((tp - tt) / fps, 3), 'turn_deg': round(float(abs(pel[b - 1] - pel[a])), 0), 'dur_s': round((b - a) / fps, 2)})
        R[f'turn_{clip}'] = lags[:10]
    # 5. idle / waiting: sway frequency and amplitude, weight-shift intervals, hand drift, how often the arms move
    for clip in ['140_06', '140_07', '141_20', '82_08', '40_10']:
        if not have(clip): continue
        A, fps = load_clip(clip, d); B = to_body(A, smooth_frame=True); k = rig_scale(A)
        # sideways sway of the pelvis in the BODY frame, minus a 3-s moving average (so stepping/repositioning drops out)
        xr, _, _ = body_frame(A)
        lat0 = np.einsum('ij,ij->i', A['root'] - A['root'].mean(0), xr) * k
        kk = int(fps * 3); lat = lat0 - np.convolve(np.pad(lat0, (kk // 2, kk - 1 - kk // 2), mode='edge'), np.ones(kk) / kk, mode='valid')
        lat = np.abs(lat)
        f = np.fft.rfftfreq(len(lat), 1 / fps); P = np.abs(np.fft.rfft(lat - lat.mean()))
        band = (f > 0.05) & (f < 2)
        hand_moves = []
        for s in ('r', 'l'):
            sp = speed(A[f'{s}hand'] - A['root'], fps)
            sg = segments(sp, fps, 0.25, 0.25, min_peak=0.25)
            hand_moves.append(len(sg) / (len(sp) / fps) * 60)
        R[f'idle_{clip}'] = {'dur_s': round(len(lat) / fps, 1), 'root_sway_rig_p95': round(float(np.percentile(lat, 95)), 1),
                             'sway_peak_hz': round(float(f[band][np.argmax(P[band])]), 2),
                             'hand_moves_per_min_r_l': [round(m, 1) for m in hand_moves]}
    # 6. walk arm swing (front + side view)
    if have('36_02'):
        A, fps = load_clip('36_02', d); B = to_body(A); k = rig_scale(A)
        hz = (B['rhand'] - B['rclavicle'])[:, 2] * k
        el = angle(A['rclavicle'], A['rhumerus'], A['rwrist'])
        ua = A['rhumerus'] - A['rclavicle']
        sw = np.degrees(np.arctan2((B['rhumerus'] - B['rclavicle'])[:, 2], -(B['rhumerus'] - B['rclavicle'])[:, 1]))
        R['walk_36_02'] = {'hand_fwd_back_rig_p5_p95': [round(float(np.percentile(hz, 5)), 0), round(float(np.percentile(hz, 95)), 0)],
                           'shoulder_swing_deg_p5_p95': [round(float(np.percentile(sw, 5)), 0), round(float(np.percentile(sw, 95)), 0)],
                           'elbow_bend_deg_p10_p90': [round(float(np.percentile(180 - el, 10)), 0), round(float(np.percentile(180 - el, 90)), 0)]}
    # 7. shoulder rise with arm elevation (C3D acromion markers)
    for clip in ['13_10', '141_16', '13_26', '15_06', '18_08', '141_21']:
        p = os.path.join(d, f'{clip}.c3d')
        if os.path.exists(p):
            try: R[f'shoulder_rise_{clip}'] = shoulder_rise(p)
            except Exception as e: R[f'shoulder_rise_{clip}'] = {'error': str(e)}
    # 8. turn order head → chest → hips (C3D head / shoulder / pelvis markers)
    for clip in ['77_01', '36_02', '139_01', '18_10']:
        p = os.path.join(d, f'{clip}.c3d')
        if os.path.exists(p):
            try:
                T = turn_order(p)
                def med(key): v = [x[key] for x in T if x[key] is not None]; return round(float(np.median(v)), 3) if v else None
                R[f'turnorder_{clip}'] = {'n': len(T), 'median': {k: med(k) for k in ('head_dur_s', 'chest_share', 'hips_share', 'chest_onset_after_head_s', 'hips_onset_after_head_s', 'chest_peak_after_head_peak_s', 'hips_peak_after_head_peak_s')}, 'turns': T[:8]}
            except Exception as e: R[f'turnorder_{clip}'] = {'error': str(e)}
    return R

def curves(clip, d):
    A, fps = load_clip(clip, d); B = to_body(A); k = rig_scale(A)
    keep = ['root', 'thorax', 'head', 'rclavicle', 'lclavicle', 'rhumerus', 'lhumerus', 'rradius', 'lradius', 'rhand', 'lhand']
    # rig frame: y down-negative, shoulders → x ±80, mid-shoulder at y −405
    sh = (B['rclavicle'] + B['lclavicle']) / 2
    out = {'fps': fps, 'frames': len(B['root']), 'scale_rig_per_m': round(k, 1)}
    for n in keep:
        P = (B[n] - sh) * k
        out[n] = [[round(float(p[0]), 1), round(float(-p[1] - 405), 1), round(float(p[2]), 1)] for p in P[::4]]   # 30 fps
    out['fps'] = fps / 4
    return out

def write_svg(path, series, title, w=900, h=360):
    """tiny line plot: series = [(name, xs, ys, colour)]"""
    allx = np.concatenate([np.asarray(s[1]) for s in series]); ally = np.concatenate([np.asarray(s[2]) for s in series])
    x0, x1, y0, y1 = allx.min(), allx.max(), ally.min(), ally.max()
    if y1 - y0 < 1e-9: y1 = y0 + 1
    X = lambda x: 60 + (x - x0) / (x1 - x0 + 1e-9) * (w - 80); Y = lambda y: h - 40 - (y - y0) / (y1 - y0) * (h - 80)
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" font-family="monospace" font-size="13"><rect width="100%" height="100%" fill="#fff"/>',
             f'<text x="60" y="22" font-size="15">{title}</text>',
             f'<line x1="60" y1="{h - 40}" x2="{w - 20}" y2="{h - 40}" stroke="#999"/><line x1="60" y1="40" x2="60" y2="{h - 40}" stroke="#999"/>',
             f'<text x="{w - 120}" y="{h - 20}">{x1:.2f}</text><text x="60" y="{h - 20}">{x0:.2f}</text><text x="4" y="44">{y1:.1f}</text><text x="4" y="{h - 40}">{y0:.1f}</text>']
    for i, (name, xs, ys, col) in enumerate(series):
        pts = ' '.join(f'{X(a):.1f},{Y(b):.1f}' for a, b in zip(xs, ys))
        parts.append(f'<polyline points="{pts}" fill="none" stroke="{col}" stroke-width="2.5"/>')
        parts.append(f'<text x="{w - 260}" y="{50 + i * 18}" fill="{col}">{name}</text>')
    parts.append('</svg>')
    open(path, 'w').write('\n'.join(parts))

def norm_profile(sp, a, b, n=60):
    seg = sp[a:b]; u = np.linspace(0, 1, len(seg)); U = np.linspace(0, 1, n)
    y = np.interp(U, u, seg); return y / (y.mean() + 1e-9)

def compare(d, rig_json, out_png):
    """rig vs mocap: normalised hand-speed profiles (speed / mean speed over normalised time) for a reach and a gesture
    stroke; PNG plot (PIL) + numbers. rig_json from `npx tsx tools/rig_motion_curves.ts`."""
    from PIL import Image, ImageDraw
    R = json.load(open(rig_json)); fr = R['fps']
    def rig_prof(key):
        P = np.array(R[key], dtype=float); sp = np.linalg.norm(np.gradient(P, axis=0), axis=1) * fr
        on = np.where(sp > 0.05 * sp.max())[0]; a, b = on[0], on[-1] + 1
        return norm_profile(sp, a, b), (b - a) / fr, float(np.argmax(sp[a:b]) / max(1, b - a - 1))
    res = {}
    mocap = {}
    for key, clip, side, lo, hi in [('reach', '15_06', 'r', 0.5, 0.95), ('gesture', '19_08', 'r', 0.3, 1.0)]:
        A, fps = load_clip(clip, d); sp = speed(A[f'{side}hand'] - A['root'], fps)
        profs = []
        for x, y in segments(sp, fps, 0.12, 0.25):
            st = bell_stats(sp, x, y, fps)
            if lo <= st['dur_s'] <= hi: profs.append(norm_profile(sp, x, y))
        mocap[key] = np.mean(profs, axis=0) if profs else None
        res[f'mocap_{key}_n'] = len(profs)
        if profs: res[f'mocap_{key}_peak_at'] = round(float(np.argmax(mocap[key]) / 59), 3)
    series = {}
    for key in ['reach', 'gesture', 'gestureV2']:
        prof, dur, pk = rig_prof(key); series[key] = prof
        ref = mocap['reach' if key == 'reach' else 'gesture']
        res[f'rig_{key}_dur_s'] = round(dur, 3); res[f'rig_{key}_peak_at'] = round(pk, 3)
        if ref is not None: res[f'rig_{key}_rms_vs_mocap'] = round(float(np.sqrt(np.mean((prof - ref) ** 2))), 3)
    U = np.linspace(0, 1, 60); mj = minjerk_shape(U); mj = mj / mj.mean()
    W, H = 1000, 720
    im = Image.new('RGB', (W, H), 'white'); g = ImageDraw.Draw(im)
    def panel(y0, title, lines):
        g.text((60, y0 + 6), title, fill='black')
        g.line([(60, y0 + 330), (W - 20, y0 + 330)], fill='#999'); g.line([(60, y0 + 30), (60, y0 + 330)], fill='#999')
        ymax = max(float(np.max(l[1])) for l in lines if l[1] is not None) * 1.05
        for i, (name, ys, col) in enumerate(lines):
            if ys is None: continue
            pts = [(60 + u * (W - 80), y0 + 330 - v / ymax * 290) for u, v in zip(U, ys)]
            g.line(pts, fill=col, width=4); g.text((W - 330, y0 + 30 + i * 16), name, fill=col)
    panel(0, 'REACH: hand speed over the movement (normalised)', [('CMU 15_06 reaches (mean)', mocap['reach'], '#1a6'), ('rig reachAt (BodyTiming)', series['reach'], '#c33'), ('minimum jerk', mj, '#999')])
    panel(360, 'GESTURE (rest -> apex): hand speed', [('CMU 19_08 strokes (mean)', mocap['gesture'], '#1a6'), ('rig gestureAt offer (default)', series['gesture'], '#c33'), ('rig gestureAt offer (fluid: true)', series['gestureV2'], '#36c'), ('minimum jerk', mj, '#999')])
    im.save(out_png)
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['report', 'curves', 'reach', 'bvh', 'compare'])
    ap.add_argument('clip', nargs='?')
    ap.add_argument('--dir', default='assets/mocap/cmu')
    ap.add_argument('--out')
    ap.add_argument('--side', default='r')
    a = ap.parse_args()
    if a.cmd == 'report':
        R = report(a.dir); s = json.dumps(R, indent=1)
        if a.out: open(a.out, 'w').write(s)
        print(s)
    elif a.cmd == 'curves':
        C = curves(a.clip, a.dir); s = json.dumps(C)
        if a.out: open(a.out, 'w').write(s)
        else: print(s[:2000])
    elif a.cmd == 'reach':
        A, fps = load_clip(a.clip, a.dir); sp = speed(A[f'{a.side}hand'] - A['root'], fps)
        for x, y in segments(sp, fps, 0.12, 0.3):
            print(bell_stats(sp, x, y, fps), 'minjerk_rms', round(shape_error(sp, x, y), 2), 'frames', x, y)
    elif a.cmd == 'compare':
        print(json.dumps(compare(a.dir, a.clip, a.out or 'out/mastery/rig_vs_mocap.png'), indent=1))
    elif a.cmd == 'bvh':
        P, dt = read_bvh(a.clip)
        print(json.dumps({'joints': list(P.keys()), 'frames': len(next(iter(P.values()))), 'fps': round(1 / dt, 2)}))

if __name__ == '__main__':
    main()
