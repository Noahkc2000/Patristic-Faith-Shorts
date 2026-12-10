#!/usr/bin/env python3
"""ACT IT OUT → ANIMATION.  Turns a phone video of a real person acting a beat into animation data for our rigs.

Top studios shoot "video reference" of every important action and animate FROM it: the real timing (how many frames the
anticipation, the move, the overshoot and the settle take), the real arcs, which body part leads. This tool does that
automatically with Google MediaPipe pose tracking (runs offline here, free).

  python3 tools/ref_motion.py ref.mp4 --name pray_lift [--mirror] [--start 1.2 --end 5.0] [--sheet out/ref_pray_lift.png]

Writes src/data/ref_<name>.json with, for every frame (resampled to 30 fps):
  hands {l, r}   hand targets in Christian-rig units (shoulders at (±80, −405), upper arm 98, forearm 92; 'l' = screen-left)
                 rebuilt from the real 3D arm directions, so foreshortening is kept and the length always fits the rig
  lean           torso lean in degrees (+ = toward screen-right) · hip [x, y] pelvis shift/bob in rig units (400 = 1 m)
  tilt, turn, pitch   head roll (deg), head turn −1…1, head pitch −1 (up)…1 (down)
  knee {l, r}    knee bend in degrees (0 = straight)
  conf           tracking confidence 0…1
plus  actions[]  every hand move: start / peak / end frame, anticipation and overshoot frames, peak speed (the TIMING)
      keys[]     key-pose frames (the holds and extremes between moves) — block these first.

In a scene:  import ref from '../data/ref_pray_lift.json';  const r = refAt(ref, t - T.lift);  <CharacterRig hands={r.hands} … />
(src/engine/RefMotion.ts — also retimes, mirrors, blends with the pose and runs every target through ikLimited.)

HOW TO FILM (the rules that make it work): phone on a shelf at chest height, 3–4 m away, WHOLE body in frame, plain
background, good light, 30 or 60 fps, the actor faces the camera (or 3/4 if the shot is 3/4); act the beat 3–5 times while
the voice-over line plays out loud, so the timing fits the words. One person in frame.
"""
import argparse, json, os, subprocess, sys, urllib.request
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--name', required=True)
ap.add_argument('--mirror', action='store_true', help='flip left/right (the actor used the other hand)')
ap.add_argument('--start', type=float, default=0.0)
ap.add_argument('--end', type=float, default=None)
ap.add_argument('--fps', type=float, default=30.0, help='output frame rate (the video is resampled to it)')
ap.add_argument('--smooth', type=int, default=5, help='smoothing window in output frames (odd; 1 = off)')
ap.add_argument('--sheet', default=None, help='PNG: tracked skeleton over the key frames + the rig-space result')
ap.add_argument('--out', default=None)
a = ap.parse_args()

try:
    import cv2, mediapipe as mp
    from mediapipe.tasks.python import vision, BaseOptions
except ImportError:
    sys.exit('needs: pip install --break-system-packages mediapipe   (brings OpenCV too)')

MODEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'models', 'pose_landmarker_full.task')
if not os.path.exists(MODEL):
    os.makedirs(os.path.dirname(MODEL), exist_ok=True)
    url = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task'
    print('downloading the pose model (9 MB, once) …'); urllib.request.urlretrieve(url, MODEL)

# ---------- read the video at the output fps ----------
vf = f'fps={a.fps}'
args = ['ffmpeg', '-loglevel', 'error', '-ss', str(a.start), '-i', a.video] + (['-t', str(a.end - a.start)] if a.end else [])
probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:stream_tags=rotate',
                                   '-of', 'json', a.video], capture_output=True, text=True).stdout)['streams'][0]
w0, h0 = int(probe['width']), int(probe['height'])
scale = 720 / max(w0, h0)
W, H = int(w0 * scale) // 2 * 2, int(h0 * scale) // 2 * 2
raw = subprocess.run(args + ['-vf', f'{vf},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
if len(frames) == 0: sys.exit('no frames read')
print(f'{a.video}: {len(frames)} frames at {a.fps} fps ({W}x{H})')

opts = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=MODEL), running_mode=vision.RunningMode.VIDEO,
                                    num_poses=1, min_pose_detection_confidence=0.4, min_tracking_confidence=0.4)
lm2d = np.full((len(frames), 33, 3), np.nan)   # x, y (image px), visibility
lm3d = np.full((len(frames), 33, 3), np.nan)   # world metres, hip-centred, y down
with vision.PoseLandmarker.create_from_options(opts) as det:
    for i, fr in enumerate(frames):
        res = det.detect_for_video(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(fr)), int(i * 1000 / a.fps))
        if res.pose_landmarks:
            lm2d[i] = [[p.x * W, p.y * H, p.visibility] for p in res.pose_landmarks[0]]
            lm3d[i] = [[p.x, p.y, p.z] for p in res.pose_world_landmarks[0]]
found = ~np.isnan(lm2d[:, 0, 0])
print(f'person found in {found.sum()}/{len(frames)} frames')
legvis = np.nanmean(lm2d[found][:, [25, 26, 27, 28], 2])
if legvis < 0.5: print(f'NOTE: legs hardly visible (visibility {legvis:.2f}) — knee/hip values are guesses; film the whole body for them')
if found.sum() < 3: sys.exit('no person tracked — film the whole body, one person, plain background, good light')

# fill gaps + smooth (keeps timing: a short centred window)
def fill(X):
    X = X.copy(); idx = np.arange(len(X)); ok = ~np.isnan(X[:, 0, 0])
    for j in range(X.shape[1]):
        for c in range(X.shape[2]): X[:, j, c] = np.interp(idx, idx[ok], X[ok, j, c])
    return X
lm2d, lm3d = fill(lm2d), fill(lm3d)
if a.smooth > 1:
    try:
        from scipy.signal import savgol_filter
        wl = a.smooth if a.smooth % 2 else a.smooth + 1
        if len(lm3d) > wl:
            lm3d = savgol_filter(lm3d, wl, 2, axis=0); lm2d[..., :2] = savgol_filter(lm2d[..., :2], wl, 2, axis=0)
    except ImportError:
        pass

# MediaPipe indices
NOSE, LEYE, REYE, LEAR, REAR = 0, 2, 5, 7, 8
LSH, RSH, LEL, REL, LWR, RWR, LHIP, RHIP, LKN, RKN, LAN, RAN = 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28
L1, L2, SHX, SHY = 98.0, 92.0, 80.0, -405.0
RIG_PER_M = 400.0

def ang(v): return np.degrees(np.arctan2(v[..., 0], -v[..., 1]))   # 0 = straight up, + = toward screen-right

out = []
# which body side is on screen-left?  the actor faces the camera, so their RIGHT side (MediaPipe "right") is screen-left.
# --mirror swaps it (left-handed take, or match a character facing the other way).
for i in range(len(frames)):
    P = lm3d[i]; Q = lm2d[i]
    sides = {'l': (RSH, REL, RWR, RHIP, RKN, RAN), 'r': (LSH, LEL, LWR, LHIP, LKN, LAN)}
    if a.mirror: sides = {'l': sides['r'], 'r': sides['l']}
    sx = -1 if a.mirror else 1   # MediaPipe world x runs toward screen-right like the image; --mirror flips it
    hands, knees = {}, {}
    for k, (sh, el, wr, hp, kn, an) in sides.items():
        side = -1 if k == 'l' else 1
        u = P[el] - P[sh]; f = P[wr] - P[el]
        u3 = np.linalg.norm(u) + 1e-6; f3 = np.linalg.norm(f) + 1e-6
        # keep the projected (x, y) part: an arm pointing at the lens shortens on screen, like the real thing
        S = np.array([side * SHX, SHY])
        E = S + L1 * np.array([sx * u[0], u[1]]) / u3
        Hh = E + L2 * np.array([sx * f[0], f[1]]) / f3
        hands[k] = [round(float(Hh[0]), 1), round(float(Hh[1]), 1)]
        th = P[kn] - P[hp]; sh_ = P[an] - P[kn]
        cosk = np.dot(th, sh_) / (np.linalg.norm(th) * np.linalg.norm(sh_) + 1e-6)
        knees[k] = round(float(np.degrees(np.arccos(np.clip(cosk, -1, 1)))), 1)
    msh = (P[LSH] + P[RSH]) / 2; mhip = (P[LHIP] + P[RHIP]) / 2
    lean = float(ang(np.array([sx * (msh - mhip)[0], (msh - mhip)[1]])))
    # head: roll from the eye line (image space), turn from the nose between the ears, pitch from nose vs ear height
    eye = Q[LEYE, :2] - Q[REYE, :2]
    tilt = float(np.degrees(np.arctan2(eye[1], eye[0]))) * (1 if not a.mirror else -1)
    ear_mid = (Q[LEAR, :2] + Q[REAR, :2]) / 2; ear_w = abs(Q[LEAR, 0] - Q[REAR, 0]) + 1e-6
    turn = float(np.clip((Q[NOSE, 0] - ear_mid[0]) / (0.5 * ear_w), -1, 1)) * (-1 if a.mirror else 1)
    pitch = float(np.clip((Q[NOSE, 1] - ear_mid[1]) / (0.6 * ear_w) - 0.15, -1, 1))
    vis = float(np.nanmean(Q[[LSH, RSH, LEL, REL, LWR, RWR, LHIP, RHIP], 2]))
    out.append({'f': i, 'hands': hands, 'lean': round(lean, 2), 'hipW': mhip.tolist(), 'tilt': round(tilt, 2),
                'turn': round(turn, 3), 'pitch': round(pitch, 3), 'knee': knees, 'conf': round(vis, 2)})

# pelvis shift and bob relative to the first frames, in rig units (world metres → 400/m)
h0 = np.mean([o['hipW'] for o in out[:5]], axis=0)
for o in out:
    d = np.array(o.pop('hipW')) - h0
    o['hip'] = [round(float(sx * d[0] * RIG_PER_M), 1), round(float(d[1] * RIG_PER_M), 1)]

# ---------- timing analysis: every hand move ----------
fps = a.fps
def analyse(k):
    Hk = np.array([o['hands'][k] for o in out])
    v = np.r_[0, np.linalg.norm(np.diff(Hk, axis=0), axis=1)] * fps   # rig units / s
    acts = []
    thr = max(60.0, 0.25 * np.percentile(v, 98))
    i = 1
    while i < len(v):
        if v[i] < thr: i += 1; continue
        j = i
        while j + 1 < len(v) and v[j + 1] >= thr * 0.5: j += 1
        pk = i + int(np.argmax(v[i:j + 1]))
        s = i
        while s > 0 and v[s - 1] > 0.12 * v[pk]: s -= 1
        e = j
        while e + 1 < len(v) and v[e + 1] > 0.12 * v[pk]: e += 1
        main = Hk[e] - Hk[s]
        # anticipation: before the start, a small move AGAINST the main direction
        ant = 0; lo = max(0, s - 12)
        if np.linalg.norm(main) > 8:
            back = (Hk[lo:s + 1] - Hk[s]) @ (main / np.linalg.norm(main))
            if len(back) and back.max() > 3: ant = int(s - (lo + int(np.argmax(back))))
        # overshoot: after the end, the hand passes the rest point and comes back
        ov = 0; hi = min(len(Hk) - 1, e + 15)
        if np.linalg.norm(main) > 8:
            past = (Hk[e:hi + 1] - Hk[min(hi, e + 12)]) @ (main / np.linalg.norm(main))
            if len(past) and past.max() > 3: ov = int(np.argmax(past))
        if np.linalg.norm(main) < 15 or e - s < 2 or min(o['conf'] for o in out[s:e + 1]) < 0.3: i = e + 1; continue
        acts.append({'hand': k, 'start': int(s), 'peak': int(pk), 'end': int(e), 'frames': int(e - s), 'anticipation_frames': ant,
                     'overshoot_frames': ov, 'peak_speed': round(float(v[pk]), 1), 'travel': round(float(np.linalg.norm(main)), 1)})
        i = e + 1
    return acts, v
acts_l, vl = analyse('l'); acts_r, vr = analyse('r')
actions = sorted(acts_l + acts_r, key=lambda x: x['start'])
vb = np.maximum(vl, vr)
keys = [0]
for i in range(2, len(vb) - 2):
    if vb[i] <= vb[i - 1] and vb[i] <= vb[i + 1] and vb[i] < 40 and i - keys[-1] >= 6: keys.append(i)
if keys[-1] != len(out) - 1: keys.append(len(out) - 1)

res = {'source': os.path.basename(a.video), 'fps': fps, 'mirror': a.mirror, 'frames': out, 'actions': actions, 'keys': keys,
       'note': 'hands in Christian-rig units; Stickman: scale x/y by the rig arm length (see RefMotion.ts toStick)'}
dst = a.out or f'src/data/ref_{a.name}.json'
os.makedirs(os.path.dirname(dst) or '.', exist_ok=True)
json.dump(res, open(dst, 'w'), separators=(',', ':'))
print(f'wrote {dst}: {len(out)} frames, {len(actions)} hand moves, key poses at frames {keys}')
for ac in actions:
    print(f"  {ac['hand']}-hand move f{ac['start']}–{ac['end']} ({ac['frames']} f, peak f{ac['peak']}, {ac['peak_speed']:.0f} u/s): "
          f"anticipation {ac['anticipation_frames']} f · overshoot {ac['overshoot_frames']} f")

if a.sheet:
    pick = keys[:8] if len(keys) <= 8 else [keys[int(round(x))] for x in np.linspace(0, len(keys) - 1, 8)]
    BONES = [(LSH, RSH), (LSH, LEL), (LEL, LWR), (RSH, REL), (REL, RWR), (LSH, LHIP), (RSH, RHIP), (LHIP, RHIP),
             (LHIP, LKN), (LKN, LAN), (RHIP, RKN), (RKN, RAN), (LEAR, REAR)]
    tiles = []
    for i in pick:
        img = cv2.cvtColor(frames[i], cv2.COLOR_RGB2BGR).copy()
        for p, q in BONES:
            cv2.line(img, tuple(int(x) for x in lm2d[i, p, :2]), tuple(int(x) for x in lm2d[i, q, :2]), (40, 220, 255), 3)
        img = cv2.resize(img, (int(W * 480 / H), 480))
        # rig-space stick figure of the output (shoulders, elbows rebuilt by the same lengths, hands)
        rig = np.full((480, 300, 3), 245, np.uint8)
        def R(pt): return (int(150 + pt[0] * 0.55), int(470 + pt[1] * 0.55))
        o = out[i]
        cv2.circle(rig, R((0, -545)), int(125 * 0.55 * 0.8), (60, 60, 60), 2)
        cv2.line(rig, R((-80, -405)), R((80, -405)), (60, 60, 60), 3); cv2.line(rig, R((0, -405)), R((0, -120)), (60, 60, 60), 3)
        for k, side in (('l', -1), ('r', 1)):
            S = np.array([side * 80, -405.0]); T = np.array(o['hands'][k])
            d = np.linalg.norm(T - S); d = min(d, L1 + L2 - 0.1)
            cosA = (L1 ** 2 + d ** 2 - L2 ** 2) / (2 * L1 * d + 1e-6)
            base = np.arctan2(*(T - S)[::-1]); A = np.arccos(np.clip(cosA, -1, 1))
            E = S + L1 * np.array([np.cos(base - side * A), np.sin(base - side * A)])
            if E[1] < S[1]: E = S + L1 * np.array([np.cos(base + side * A), np.sin(base + side * A)])
            col = (200, 90, 40) if k == 'l' else (40, 120, 200)
            cv2.line(rig, R(S), R(E), col, 4); cv2.line(rig, R(E), R(T), col, 4); cv2.circle(rig, R(T), 7, col, -1)
        cv2.putText(rig, f'f{i}', (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
        tiles.append(np.hstack([img, rig]))
    rows = [np.hstack(tiles[r:r + 4]) for r in range(0, len(tiles), 4)]
    wmax = max(r.shape[1] for r in rows)
    rows = [np.pad(r, ((0, 0), (0, wmax - r.shape[1]), (0, 0)), constant_values=255) for r in rows]
    cv2.imwrite(a.sheet, np.vstack(rows)); print(f'sheet: {a.sheet}')
