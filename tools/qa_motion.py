#!/usr/bin/env python3
"""MOTION QA — measures how things actually MOVE in a rendered video (both channels).

The other QA tools look at still frames. This one measures the motion CURVES from the pixels, the way an animator
reads a spacing chart: it catches the motion mistakes a still frame can never show.

  M1 camera POPS       a one-frame jump in the camera path (a key without easing, a bad clamp, a hold that snaps)
  M2 LINEAR moves      the camera moves at a constant speed with a hard start or stop (no ease in / out)
  M3 camera JITTER     fast zig-zag shake outside impacts (noise too fast or too strong; handheld must be slow)
  M4 SUBJECT pops      a one-frame burst of motion in the action area that is not a cut (a limb teleport, a pose snap,
                        a prop appearing without an entrance, a swap between two drawings)
  M5 DEAD subjects     > 2.0 s where the camera moves but nothing in the action area moves by itself (frozen people)
  M6 ALL-STOP          > 0.7 s where nothing at all moves (no camera, no subject) — unless it is a planned freeze
  M7 SPEED SPIKES      camera speed above the motion-blur threshold (≈ 40 px/frame at 1080 wide) without blur

Usage:  python3 tools/qa_motion.py draft.mp4 [--plot out/motion.png] [--shake 3.2,7.5] [--freeze 12.0-12.4]
        --shake  times (s) of deliberate impact shakes (ignored by M1/M3 for 0.4 s)
        --freeze time ranges (s) of deliberate freezes (ignored by M5/M6)
Exit code 1 when a FAIL is found. Needs: numpy, opencv (pip install opencv-python-headless) — scipy optional.
"""
import argparse, subprocess, sys, json
import numpy as np

try:
    import cv2
except ImportError:
    sys.exit('qa_motion needs OpenCV: pip install --break-system-packages opencv-python-headless')

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--plot', default=None)
ap.add_argument('--shake', default='')
ap.add_argument('--freeze', default='')
ap.add_argument('--json', default=None, help='write the measured curves as JSON')
ap.add_argument('--width', type=int, default=270, help='analysis width in px (height follows 9:16)')
ap.add_argument('--probe', default=None, help='the rig probe of this composition (out/qa/<Comp>_probe.json, from tools/probe_scene.mjs): its RECORDED camera path and kit texts are read, so a flickering fire, a big close figure or a landing word is not called a camera jump')
a = ap.parse_args()

# ---------- read frames (grey, small) ----------
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate',
                        '-of', 'json', a.video], capture_output=True, text=True)
st = json.loads(probe.stdout)['streams'][0]
num, den = st['r_frame_rate'].split('/')
FPS = float(num) / float(den)
SRC_W, SRC_H = int(st['width']), int(st['height'])
W = a.width
H = int(round(W * SRC_H / SRC_W / 2) * 2)
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', a.video, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True).stdout
F = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W)
N = len(F)
SCALE = SRC_W / W  # px in the source per analysis px
print(f'{a.video}: {N} frames, {FPS:.2f} fps, {SRC_W}x{SRC_H}  (analysed at {W}x{H})')

shakes = [float(x) for x in a.shake.split(',') if x.strip()]
freezes = []
for r in a.freeze.split(','):
    if '-' in r:
        s, e = r.split('-'); freezes.append((float(s), float(e)))
def in_shake(t): return any(abs(t - s) < 0.4 for s in shakes)
def in_freeze(t): return any(s - 0.1 <= t <= e + 0.1 for s, e in freezes)

# caption band (y 62–72 % new standard, 22–40 % old) and the bottom UI band are masked out of subject motion
mask = np.ones((H, W), np.float32)
for y0, y1 in ((0.20, 0.42), (0.57, 0.77), (0.80, 1.0)):
    mask[int(y0 * H):int(y1 * H)] = 0
act = np.zeros((H, W), np.float32); act[int(0.12 * H):int(0.62 * H), int(0.06 * W):int(0.86 * W)] = 1  # action area
act *= mask  # caption bands removed from the action area

# ---------- shot boundaries ----------
small = F[:, ::4, ::4].astype(np.float32)
hist_d = np.zeros(N)
for i in range(1, N):
    h1 = np.histogram(small[i - 1], 32, (0, 255))[0]; h2 = np.histogram(small[i], 32, (0, 255))[0]
    hist_d[i] = np.abs(h1 - h2).sum() / small[i].size
pix_d = np.r_[0, np.abs(np.diff(small, axis=0)).mean(axis=(1, 2))]
cut = np.zeros(N, bool)
for i in range(1, N):
    lo = max(1, i - 6); hi = min(N, i + 7)
    local = np.median(pix_d[lo:hi])
    if (hist_d[i] > 0.35 and pix_d[i] > 3 * max(local, 1.0)) or pix_d[i] > 40:
        cut[i] = True
cuts = [i for i in range(N) if cut[i]]
print(f'shots: {len(cuts) + 1} (cuts at s: {", ".join(f"{c / FPS:.2f}" for c in cuts[:40])}{" …" if len(cuts) > 40 else ""})')

# ---------- camera path: global similarity transform per frame (ORB + RANSAC), phase-correlation fallback ----------
orb = cv2.ORB_create(nfeatures=700, fastThreshold=10)
orb_mask = (mask > 0).astype(np.uint8) * 255          # captions / UI bands never count as camera motion
band = (mask == 0)
cap_d = np.r_[0, [np.abs(F[i].astype(np.float32) - F[i - 1])[band].mean() for i in range(1, N)]]
cap_swap = np.zeros(N, bool)
for i in range(1, N):
    if cap_d[i] > 2.5 * max(np.median(cap_d[max(1, i - 8):i + 8]), 0.5): cap_swap[max(0, i - 1):i + 2] = True
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
cam = np.zeros((N, 4))   # dx, dy (source px / frame), log-zoom, rot (deg) between frame i-1 and i
good = np.zeros(N, bool)
mats = [np.eye(3) for _ in range(N)]   # frame i-1 → frame i, analysis px
win = cv2.createHanningWindow((W, H), cv2.CV_32F)
kp_prev = des_prev = None
for i in range(N):
    kp, des = orb.detectAndCompute(F[i], orb_mask)
    if i > 0 and not cut[i] and des is not None and des_prev is not None and len(kp) > 12 and len(kp_prev) > 12:
        m = bf.match(des_prev, des)
        if len(m) >= 12:
            p0 = np.float32([kp_prev[x.queryIdx].pt for x in m]); p1 = np.float32([kp[x.trainIdx].pt for x in m])
            M, inl = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC, ransacReprojThreshold=1.5)
            if M is not None and inl is not None and inl.sum() >= 10:
                s = float(np.hypot(M[0, 0], M[1, 0])); r = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
                # translation measured at the frame centre (zoom about the centre is not a pan)
                cx, cy = W / 2, H / 2
                tx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2] - cx; ty = M[1, 0] * cx + M[1, 1] * cy + M[1, 2] - cy
                cam[i] = [tx * SCALE, ty * SCALE, np.log(s), r]; good[i] = True; mats[i] = np.vstack([M, [0, 0, 1]])
    if i > 0 and not cut[i] and not good[i]:
        (sx, sy), resp = cv2.phaseCorrelate(F[i - 1].astype(np.float32) * mask, F[i].astype(np.float32) * mask, win)
        if resp > 0.08:
            cam[i] = [sx * SCALE, sy * SCALE, 0, 0]; good[i] = True; mats[i] = np.array([[1, 0, sx], [0, 1, sy], [0, 0, 1.0]])
    kp_prev, des_prev = kp, des

# speed of the frame content in source px / frame (pan + zoom expressed as the movement of a point at 1/3 frame width)
zoom_px = cam[:, 2] * (SRC_W / 3)
speed = np.sqrt(cam[:, 0] ** 2 + cam[:, 1] ** 2 + zoom_px ** 2)
speed[cut] = 0

# ---------- subject (local) motion: residual after removing the camera, inside the action area ----------
subj = np.zeros(N)
def residual(i, k):
    """camera-compensated change in the action area between frame i-k and frame i (None if a cut is in between)"""
    if i - k < 0 or any(cut[j] or not good[j] for j in range(i - k + 1, i + 1)): return None
    T = np.eye(3)
    for j in range(i - k + 1, i + 1): T = mats[j] @ T
    A = cv2.warpAffine(F[i - k].astype(np.float32), T[:2], (W, H), borderMode=cv2.BORDER_REFLECT)
    d = np.abs(cv2.GaussianBlur(F[i].astype(np.float32), (3, 3), 0) - cv2.GaussianBlur(A, (3, 3), 0))
    d = np.where(d > 6, d, 0)        # ignore grain / dither / compression noise
    return (d * act).sum() / max(act.sum(), 1)
for i in range(1, N):
    r = residual(i, 1)
    subj[i] = r if r is not None else 0
# life over a third of a second: slow breathing, blinks and drifts are below one frame's threshold, so compare frames 10 apart
K = max(2, int(round(FPS / 3)))
life = np.full(N, np.nan)
for i in range(K, N):
    r = residual(i, K)
    if r is not None: life[i] = r
total = np.full(N, np.nan)   # everything (camera included) over the same window, masked bands removed
for i in range(K, N):
    if not any(cut[j] for j in range(i - K + 1, i + 1)):
        total[i] = (np.abs(F[i].astype(np.float32) - F[i - K]) * (mask > 0)).mean()

fails, warns, notes = [], [], []
def t(i): return i / FPS
def near_cut(i, k=2): return any(abs(i - c) <= k for c in cuts)

# ---------- the RECORDED camera and the kit texts (2026-12-21) ----------
# The camera numbers above are ESTIMATED from the pixels. On a 3D set with 2D people, a fire that fills the frame, a big close
# figure or a key word that slams in all move many pixels at once and read as "the camera jumped". When the probe of the same
# composition is given, the camera path the scene really used is known: a pixel mark where the RECORDED camera moves evenly is
# not a camera fault. It is printed as a note (still to be looked at), not counted as a FAIL. A real jump in the recorded path
# stays a FAIL. Text: a kit text (not a caption) that appears, leaves or changes on the marked frame is a word landing.
REC = None
if a.probe:
    try:
        PB = json.load(open(a.probe, encoding='utf-8'))
        EV = int(PB.get('every', 3))
        CAMS = {int(k): v[0]['cam'] for k, v in PB.get('cams', {}).items() if v and v[0].get('cam')}
        TXT = {int(k): frozenset((it.get('role'), it.get('text')) for it in v.get('items', []) if it.get('role') != 'caption' and it.get('op', 1) > 0.3)
               for k, v in PB.get('texts', {}).items()}
        # where each of those texts is (2026-12-22): a key word that slams in overshoots and settles for several frames AFTER it has landed;
        # it is the same text in both samples, so the rule above did not see it and the settle was reported as a body snap (Nicholas, 3.27 s)
        TBOX = {int(k): {(it.get('role'), it.get('text')): it.get('box') for it in v.get('items', []) if it.get('role') != 'caption' and it.get('op', 1) > 0.3 and it.get('box')}
                for k, v in PB.get('texts', {}).items()}
        REC = True
    except Exception as e:
        print(f'(--probe could not be read: {e})')

def _cam_px(f0, f1):
    """how far the picture moves (px at the source size) between two recorded camera samples"""
    c0, c1 = CAMS.get(f0), CAMS.get(f1)
    if not c0 or not c1: return None
    p0, p1 = np.array(c0['pos'], float), np.array(c1['pos'], float); g0, g1 = np.array(c0['target'], float), np.array(c1['target'], float)
    d0, d1 = g0 - p0, g1 - p1; n0, n1 = np.linalg.norm(d0), np.linalg.norm(d1)
    if n0 < 1e-6 or n1 < 1e-6: return None
    foc = (SRC_H / 2) / np.tan(np.radians(c0.get('fov', 40)) / 2)
    ang = np.arccos(np.clip(np.dot(d0 / n0, d1 / n1), -1, 1))
    return float(ang * foc + np.linalg.norm(p1 - p0) / max(n0, 0.5) * foc + abs(c1.get('fov', 40) - c0.get('fov', 40)) / max(c0.get('fov', 40), 1) * SRC_H / 2)

def rec_even(i, span=5):
    """True: the recorded camera moves evenly round frame i (no jump, no shake). False: it really jumps. None: no record."""
    if not REC: return None
    # A JUMP is one step of the recorded path that stands far above BOTH the step before it and the step after it. An eased
    # move never does that: each step lies between its neighbours (242, 113, 19 px as a jib comes to rest is a move ending,
    # not a jump; the first version compared a step with the median of the whole window and called that ending a jump).
    f = (i // EV) * EV
    st = {g: _cam_px(g, g + EV) for g in range(f - 3 * EV, f + 3 * EV, EV)}
    if st.get(f - EV) is None or st.get(f) is None: return None
    for g in (f - EV, f):
        a_, b_ = st.get(g - EV), st.get(g + EV)
        if a_ is None or b_ is None: return None
        if st[g] > 3.0 * (max(a_, b_) + 1.0): return False
    return True

def rec_calm(i0, i1):
    """True: across these frames the recorded camera does not ZIG-ZAG. An eased push or pull changes its speed in one
    direction (faster, faster, faster; or slower, slower); one fast move or a cut is one rise and one fall. A shake is
    speed going up and down again and again: two or more reversals of more than 2.5 px inside the window."""
    if not REC: return None
    st = [s for g in range((i0 // EV) * EV, i1, EV) for s in [_cam_px(g, g + EV)] if s is not None]
    if len(st) < 3: return None
    d = [x for x in np.diff(st) if abs(x) > 2.5 * SRC_W / 1080]
    flips = sum(1 for a_, b_ in zip(d, d[1:]) if a_ * b_ < 0)
    return flips <= 1

def text_event(i):
    """the kit text (not a caption) that appears, leaves or changes within a sample of frame i, or None"""
    if not REC: return None
    f = (i // EV) * EV
    for g in (f - EV, f, f + EV):
        s0, s1 = TXT.get(g), TXT.get(g + EV)
        if s0 is None and s1 is None: continue
        d = (s0 or frozenset()) ^ (s1 or frozenset())
        if d: return sorted(x[1] for x in d if x[1])[0] if any(x[1] for x in d) else 'a text'
        b0, b1 = TBOX.get(g) or {}, TBOX.get(g + EV) or {}
        for key in b0.keys() & b1.keys():                       # the same text, still growing, shrinking or travelling
            (x0, y0, w0, h0), (x1, y1, w1, h1) = b0[key][:4], b1[key][:4]
            if abs(w1 - w0) > 0.012 * max(w0, 1) or abs(h1 - h0) > 0.012 * max(h0, 1) or abs(x1 + w1 / 2 - x0 - w0 / 2) > 4 or abs(y1 + h1 / 2 - y0 - h0 / 2) > 4:
                return key[1] or 'a text'
    return None

# M1 camera pops: acceleration spike, isolated, not at a cut
# (2026-12-21) A camera jump moves the whole picture, so it must also show in the PIXELS. In a blurred close-up the only sharp
# points can sit on one turning object, and the camera estimate then spikes for a frame while the picture barely changes
# (Goliath re-cut, 5.03 s: frame differences 2.9, 2.9, 2.85 across the 'pop'). A pop now also needs the frame-to-frame
# pixel change (caption bands masked) to stand 1.5 x above its neighbours.
pix_d = np.r_[0, [(np.abs(F[i].astype(np.float32) - F[i - 1]) * mask).mean() for i in range(1, N)]]
acc = np.zeros(N); acc[2:] = np.abs(np.diff(speed))[1:]
pops = []
for i in range(3, N - 3):
    if near_cut(i, 3) or not good[i] or in_shake(t(i)) or cap_swap[i]: continue
    base = np.median(np.r_[speed[i - 6:i - 1], speed[i + 2:i + 7]]) if i > 7 else 0
    if speed[i] > 6 and speed[i] > 4 * max(base, 1.0) and speed[i - 1] < speed[i] * 0.3 and speed[i + 1] < speed[i] * 0.3:
        seen = pix_d[i] > 1.5 * max(float(np.median(np.r_[pix_d[i - 6:i - 1], pix_d[i + 2:i + 7]])), 0.2) if i > 7 else True
        if seen and rec_even(i) is True:
            te = text_event(i)
            notes.append(f'M1 at {t(i):.2f} s: the pixels jump but the RECORDED camera moves evenly there' + (f' (the text "{te}" lands or leaves on that frame)' if te else ' (flames, a big close figure or a light change): look at the frame'))
        elif seen: pops.append(round(t(i), 2))
if pops: fails.append(f'M1 camera pop (one-frame jump) at s: {pops[:12]}')
print(f'M1 camera pops: {"none" if not pops else pops[:20]}')

# M2 linear moves: a run of ≥ 10 frames at near-constant non-trivial speed that starts or ends with a step
lin = []
i = 1
while i < N - 1:
    if speed[i] < 2.5 or cut[i]: i += 1; continue
    j = i
    while j + 1 < N and not cut[j + 1] and speed[j + 1] > 2.5 and abs(speed[j + 1] - speed[i]) < 0.12 * speed[i] + 0.4: j += 1
    if j - i + 1 >= 10:
        hard_start = speed[i - 1] < 0.35 * speed[i]
        hard_stop = j + 1 < N and speed[j + 1] < 0.35 * speed[j]
        if hard_start or hard_stop:
            lin.append((round(t(i), 2), round(t(j), 2), round(float(speed[i]), 1), 'hard start' if hard_start else 'hard stop'))
    i = j + 1
print(f'M2 linear (un-eased) camera moves: {"none" if not lin else lin[:12]}')
if lin: warns.append(f'M2 {len(lin)} camera move(s) at constant speed with a hard start/stop: {lin[:6]}')

# M3 jitter: high-frequency energy of the camera path (frame-to-frame sign flips) outside shake windows
jit = []
vx, vy = cam[:, 0], cam[:, 1]
for s0 in range(0, N - 15, 15):
    seg = range(s0, s0 + 15)
    if any(cut[k] for k in seg) or any(in_shake(t(k)) for k in seg): continue
    hx = np.abs(np.diff(vx[s0:s0 + 15], 2)).mean(); hy = np.abs(np.diff(vy[s0:s0 + 15], 2)).mean()
    if max(hx, hy) > 3.5 * SRC_W / 1080:
        if rec_calm(s0, s0 + 15) is True: notes.append(f'M3 at {t(s0):.1f} s: the pixels shake but the RECORDED camera does not (an eased move, one fast move or a cut the pixels did not show; or fire, embers, a big moving figure): look at it')
        else: jit.append(round(t(s0), 1))
print(f'M3 camera jitter (fast shake outside impacts): {"none" if not jit else jit[:20]}')
if len(jit) >= 6: fails.append(f'M3 jittery camera in {len(jit)} half-second windows, from s {jit[:6]} — handheld must be slow (< 1 Hz) and small')
elif jit: warns.append(f'M3 camera jitter at s {jit}')

# M4 subject pops: one-frame burst of local motion, not at a cut, flanked by calm frames
spops = []
for i in range(3, N - 3):
    if near_cut(i, 2) or in_shake(t(i)) or cap_swap[i]: continue
    base = np.median(np.r_[subj[max(1, i - 8):i - 1], subj[i + 2:i + 9]])
    if subj[i] > 0.9 and subj[i] > 5 * max(base, 0.12) and subj[i - 1] < 0.45 * subj[i] and subj[i + 1] < 0.45 * subj[i]:
        te = text_event(i)
        if te: notes.append(f'M4 at {t(i):.2f} s: the text "{te}" lands, leaves, changes or is still settling on that frame (a word on screen, not a body snap)')
        else: spops.append(round(t(i), 2))
print(f'M4 subject pops (one-frame snaps in the action area): {"none" if not spops else spops[:20]}')
if spops: (fails if len(spops) > 2 else warns).append(f'M4 one-frame snap(s) in the action area at s {spops[:10]} — check those frames (pose snap, prop pop, teleport)')

# M5 dead subjects: camera moving, action area still, for > 2 s;  M6 all-stop > 0.7 s
dead, allstop = [], []
run = run2 = 0
for i in range(K, N):
    if np.isnan(life[i]) or in_freeze(t(i)): run = run2 = 0; continue
    run = run + 1 if life[i] < 0.05 else 0
    run2 = run2 + 1 if (not np.isnan(total[i]) and total[i] < 0.35) else 0
    if run == int(2.0 * FPS): dead.append(round(t(i) - 2.0, 1))
    if run2 == int(0.7 * FPS): allstop.append(round(t(i) - 0.7, 1))
print(f'M5 dead subjects (> 2 s, nothing in the action area moves by itself): {"none" if not dead else dead}')
print(f'M6 all-stop (> 0.7 s, nothing moves at all): {"none" if not allstop else allstop}')
if dead: warns.append(f'M5 frozen action area from s {dead} — idle life (breath, blinks, weight shift) should always read')
if allstop: fails.append(f'M6 dead frames from s {allstop} (not a planned --freeze)')

# M7 speed spikes above the blur threshold (40 px/frame at 1080 wide); whip-pans with blur are fine — check by eye
thr = 40 * SRC_W / 1080
fast = [round(t(i), 2) for i in range(N) if speed[i] > thr]
print(f'M7 camera faster than {thr:.0f} px/frame: {"none" if not fast else fast[:20]}  (needs motion blur / a WhipCut)')

# summary of the motion "feel"
moving = speed[speed > 0.5]
print(f'camera: moving {100 * len(moving) / max(N, 1):.0f} % of frames · median speed {np.median(moving) if len(moving) else 0:.1f} px/f · '
      f'subject motion median {np.median(subj[subj > 0]) if (subj > 0).any() else 0:.2f}')

if a.json:
    json.dump({'fps': FPS, 'cuts': cuts, 'cam': cam.round(3).tolist(), 'speed': speed.round(3).tolist(), 'subject': subj.round(3).tolist(), 'life': np.nan_to_num(life).round(3).tolist()},
              open(a.json, 'w'))
if a.plot:
    try:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        tt = np.arange(N) / FPS
        fig, ax = plt.subplots(2, 1, figsize=(14, 6), sharex=True)
        ax[0].plot(tt, speed, lw=1, color='#2b6cb0'); ax[0].set_ylabel('camera px/frame')
        ax[1].plot(tt, subj, lw=1, color='#c05621', label='per frame'); ax[1].plot(tt, np.nan_to_num(life), lw=1, color='#2f855a', alpha=0.7, label='per 1/3 s (life)'); ax[1].set_ylabel('subject motion'); ax[1].legend(loc='upper left')
        for c in cuts:
            for x in ax: x.axvline(c / FPS, color='#999', lw=0.5)
        for p in pops: ax[0].axvline(p, color='red', lw=1.2)
        for p in spops: ax[1].axvline(p, color='red', lw=1.2)
        for s, e, *_ in lin: ax[0].axvspan(s, e, color='orange', alpha=0.25)
        for d0 in dead: ax[1].axvspan(d0, d0 + 2, color='purple', alpha=0.15)
        ax[1].set_xlabel('seconds  (grey = cuts · red = pops · orange = linear move · purple = frozen action area)')
        fig.tight_layout(); fig.savefig(a.plot, dpi=110)
        print(f'plot: {a.plot}')
    except ImportError:
        print('(matplotlib not installed — no plot)')

for n_ in notes: print('note', n_)
for w in warns: print('WARN', w)
for f in fails: print('FAIL', f)
print('RESULT:', 'FAIL' if fails else ('PASS with warnings' if warns else 'PASS'))
sys.exit(1 if fails else 0)
