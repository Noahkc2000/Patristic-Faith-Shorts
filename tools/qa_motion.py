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

fails, warns = [], []
def t(i): return i / FPS
def near_cut(i, k=2): return any(abs(i - c) <= k for c in cuts)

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
        if seen: pops.append(round(t(i), 2))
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
    if max(hx, hy) > 3.5 * SRC_W / 1080: jit.append(round(t(s0), 1))
print(f'M3 camera jitter (fast shake outside impacts): {"none" if not jit else jit[:20]}')
if len(jit) >= 6: fails.append(f'M3 jittery camera in {len(jit)} half-second windows, from s {jit[:6]} — handheld must be slow (< 1 Hz) and small')
elif jit: warns.append(f'M3 camera jitter at s {jit}')

# M4 subject pops: one-frame burst of local motion, not at a cut, flanked by calm frames
spops = []
for i in range(3, N - 3):
    if near_cut(i, 2) or in_shake(t(i)) or cap_swap[i]: continue
    base = np.median(np.r_[subj[max(1, i - 8):i - 1], subj[i + 2:i + 9]])
    if subj[i] > 0.9 and subj[i] > 5 * max(base, 0.12) and subj[i - 1] < 0.45 * subj[i] and subj[i + 1] < 0.45 * subj[i]:
        spops.append(round(t(i), 2))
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

for w in warns: print('WARN', w)
for f in fails: print('FAIL', f)
print('RESULT:', 'FAIL' if fails else ('PASS with warnings' if warns else 'PASS'))
sys.exit(1 if fails else 0)
