#!/usr/bin/env python3
"""qa_eyetrace.py — EYE-TRACE across every cut (Mastery 6/7 cinematography, 2026-12-18).

Plain words: when a film cuts, the viewer's eyes are still where the last shot put them. If the next shot's subject is
somewhere else, the eyes must jump to find it; a big jump on every cut feels choppy, a small one makes the cut "invisible".
Walter Murch lists eye-trace among his six criteria for a good cut (In the Blink of an Eye); in fast cutting editors rank it
much higher (No Film School 2018, editor Jeff Bartsch). Eye-tracking research tells us where eyes go in moving pictures:
  - viewers look at nearly the same spot at the same time ("attentional synchrony", the "tyranny of film":
    Loschky, Larson, Magliano & Smith 2015, PLoS ONE 10(11):e0142474), so ONE focal point per frame is a fair model;
  - motion and flicker are the strongest predictors of where gaze clusters (Mital, Smith, Hill & Henderson 2011,
    Cognitive Computation 3:5–24), then faces and local contrast;
  - after a cut, gaze is pulled toward the frame centre (Tseng, Carmi, Cameron, Munoz & Itti 2009, Journal of Vision 9(7):4).
So for each frame we build a simple saliency map (motion + centre-surround contrast + skin/face colour + a centre prior),
take its peak as the focal point, and compare the focal point just before each cut with the one just after it.

  CUTS       detected from the picture (or --cuts 1.8,4.2 / --plan docs/<video>/shots.json t0 times)
  JUMP       distance between the out-focus and the in-focus, in FRAME WIDTHS (1.0 = 1080 px). ≤ 0.20 smooth ·
             0.20–0.33 noticeable · > 0.33 WARN (the eye has to hunt) unless the cut is tagged 'eyejump' in the plan
  LOST       the in-shot has no clear focal point for its first 0.2 s (saliency spread over the frame) — INFO
  ONMOTION   share of cuts made while something moves across them (cut on action hides cuts: Smith & Henderson 2008) — INFO
The caption band (y 58–76 %) is masked: captions sit there on purpose for the whole video.

Usage:  python3 tools/qa_eyetrace.py video.mp4 [--sheet out/x_eyetrace.png] [--plan docs/<v>/shots.json] [--cuts a,b,c]
                                    [--json out.json] [--thr 0.33]
Exit code 1 only if a FAIL (none defined yet — eye-trace is a judgement aid, every finding is WARN/INFO).
"""
import argparse, json, subprocess, sys
import numpy as np
import cv2

W, H = 144, 256                 # analysis size (9:16)
CAP0, CAP1 = 0.58, 0.76         # caption band (masked)
LOST_CONF = 0.07                # share of saliency within 0.15 frame widths of the peak; a flat map gives ~0.04


def read_frames(path, fps):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={fps},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H * 3
    out = []
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        out.append(np.frombuffer(b, np.uint8).reshape(H, W, 3))
    return out


def probe_fps(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', path],
                       capture_output=True, text=True).stdout.strip()
    a, b = (r.split('/') + ['1'])[:2]
    return float(a) / float(b or 1)


def detect_cuts(gray, fps):
    d = np.array([0.0] + [float(np.mean(np.abs(gray[i] - gray[i - 1]))) for i in range(1, len(gray))])
    cuts = []
    for i in range(1, len(d)):
        lo, hi = max(1, i - 6), min(len(d), i + 7)
        local = np.median(np.r_[d[lo:i], d[i + 1:hi]]) if hi - lo > 2 else 0.0
        if d[i] > 0.10 and d[i] > 3.0 * local + 0.03 and (not cuts or i - cuts[-1] > fps * 0.4):
            cuts.append(i)
    return cuts, d


_yy, _xx = np.mgrid[0:H, 0:W]
CENTRE = 0.55 + 0.45 * np.exp(-(((_xx / W - 0.5) ** 2) + ((_yy / H - 0.42) * (H / W) ** 0.5) ** 2) / (2 * 0.32 ** 2))
CAPMASK = np.ones((H, W), np.float32)
CAPMASK[int(H * CAP0):int(H * CAP1), :] = 0.0


def norm01(a):
    m = float(a.max())
    return a / m if m > 1e-6 else a


def saliency(rgb, gray, gray_prev):
    """motion + centre-surround contrast + skin colour, times a centre prior; caption band masked."""
    g = gray
    cs = np.abs(cv2.GaussianBlur(g, (0, 0), 2.0) - cv2.GaussianBlur(g, (0, 0), 10.0))
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    hh, ss, vv = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    sat_cs = np.abs(cv2.GaussianBlur(ss, (0, 0), 2.0) - cv2.GaussianBlur(ss, (0, 0), 12.0))
    # the rig's skin: warm hue 12–40°, saturation 0.22–0.65, value 0.35–0.97 (toon skin + shadow tone)
    skin = ((hh > 10) & (hh < 42) & (ss > 0.22) & (ss < 0.68) & (vv > 0.33)).astype(np.float32)
    skin = cv2.GaussianBlur(skin, (0, 0), 4.0)
    mot = np.zeros_like(g) if gray_prev is None else cv2.GaussianBlur(np.abs(g - gray_prev), (0, 0), 3.0)
    S = 0.32 * norm01(mot) + 0.28 * norm01(cs) + 0.12 * norm01(sat_cs) + 0.28 * norm01(skin)
    S = cv2.GaussianBlur(S, (0, 0), 6.0) * CENTRE * CAPMASK
    return S


def focus_of(S):
    y, x = np.unravel_index(int(np.argmax(S)), S.shape)
    tot = float(S.sum()) + 1e-9
    r = 0.15 * W
    near = float(S[(_xx - x) ** 2 + (_yy - y) ** 2 < r * r].sum())
    return x / W, y / H, near / tot


def mean_focus(frames, grays, idxs, lo, hi):
    """focal point averaged over the frames idxs; motion is measured only against frames of the SAME shot (lo <= i-1 < hi)."""
    pts = []
    for i in idxs:
        prev = grays[i - 1] if lo <= i - 1 < hi else (grays[i + 1] if lo <= i + 1 < hi else None)
        S = saliency(frames[i], grays[i], prev)
        pts.append(focus_of(S))
    if not pts:
        return None
    a = np.array(pts)
    w = a[:, 2] + 1e-3          # weight by confidence so one noisy frame does not drag the point
    return float(np.average(a[:, 0], weights=w)), float(np.average(a[:, 1], weights=w)), float(a[:, 2].mean())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--sheet', help='PNG: every cut as out|in frames with the focal points and the jump line')
    ap.add_argument('--plan', help='shots.json (Continuity format): use its t0 as the cuts; tags eyejump exempt a cut')
    ap.add_argument('--cuts', help='comma-separated cut times (s)')
    ap.add_argument('--json')
    ap.add_argument('--thr', type=float, default=0.33)
    ap.add_argument('--fps', type=float, default=0, help='analysis fps (default: the video\'s own)')
    a = ap.parse_args()

    fps = a.fps or probe_fps(a.video)
    frames = read_frames(a.video, fps)
    if len(frames) < 10:
        print('could not read the video'); sys.exit(2)
    grays = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255 for f in frames]
    exempt = set()
    if a.plan:
        plan = json.load(open(a.plan, encoding='utf8'))
        cuts = [int(round(s['t0'] * fps)) for s in plan[1:]]
        exempt = {int(round(s['t0'] * fps)) for s in plan[1:] if 'eyejump' in (s.get('tags') or [])}
    elif a.cuts:
        cuts = [int(round(float(x) * fps)) for x in a.cuts.split(',') if x.strip()]
    else:
        cuts, _ = detect_cuts(grays, fps)
    cuts = [c for c in cuts if 3 <= c < len(frames) - 3]
    n_out, n_in = max(2, int(round(0.2 * fps))), max(2, int(round(0.2 * fps)))
    rows = []
    for k, c in enumerate(cuts):
        prev_cut = cuts[k - 1] if k else 0
        next_cut = cuts[k + 1] if k + 1 < len(cuts) else len(frames)
        out_idx = [i for i in range(c - n_out, c) if i >= prev_cut]
        in_idx = [i for i in range(c, c + n_in) if i < next_cut]
        fo, fi = mean_focus(frames, grays, out_idx, prev_cut, c), mean_focus(frames, grays, in_idx, c, next_cut)
        if not fo or not fi:
            continue
        jump = float(np.hypot(fi[0] - fo[0], (fi[1] - fo[1]) * H / W))
        motion = float(np.mean([np.mean(np.abs(grays[i] - grays[i - 1])) for i in out_idx[1:]] or [0]))
        lvl = 'OK'
        if jump > a.thr and c not in exempt:
            lvl = 'WARN'
        elif jump > 0.20:
            lvl = 'note'
        if fi[2] < LOST_CONF and lvl != 'WARN':
            lvl = 'lost'
        rows.append({'t': round(c / fps, 2), 'frame': c, 'out': [round(fo[0], 3), round(fo[1], 3)], 'in': [round(fi[0], 3), round(fi[1], 3)],
                     'jump': round(jump, 3), 'conf_in': round(fi[2], 2), 'moving': round(motion * 100, 2), 'level': lvl, 'exempt': c in exempt})

    print(f'EYE-TRACE  {a.video}  ({len(frames)} frames @ {fps:g} fps, {len(rows)} cuts)')
    print('   t (s)   out (x,y)     in (x,y)      jump   in-conf  moving  ')
    for r in rows:
        print(f"  {r['t']:6.2f}  ({r['out'][0]:.2f},{r['out'][1]:.2f})   ({r['in'][0]:.2f},{r['in'][1]:.2f})   {r['jump']:.2f}   {r['conf_in']:.2f}     {r['moving']:5.2f}   {r['level']}{' (eyejump)' if r['exempt'] else ''}")
    if rows:
        J = np.array([r['jump'] for r in rows])
        smooth = float(np.mean(J <= 0.20) * 100)
        onmotion = float(np.mean([r['moving'] > 0.6 for r in rows]) * 100)
        centre = float(np.mean([abs(r['in'][0] - 0.5) < 0.08 and abs(r['out'][0] - 0.5) < 0.08 for r in rows]) * 100)
        warns = [r for r in rows if r['level'] == 'WARN']
        score = max(0, round(100 - 12 * len(warns) - 25 * max(0.0, float(J.mean()) - 0.15)))
        print(f'\n  mean jump {J.mean():.2f} frame widths · smooth cuts (≤ 0.20) {smooth:.0f} % · cuts on motion {onmotion:.0f} % · '
              f'both focal points dead-centre {centre:.0f} %')
        print('\nRESULT')
        for r in warns:
            why = 'the eye must hunt for the new subject'
            print(f"  WARN EYEJUMP {r['t']:.2f} s jump {r['jump']:.2f} ({why}) → put the next subject near ({r['out'][0]:.2f}, {r['out'][1]:.2f}), "
                  "or lead the eye there (a look, a point, motion), or tag the cut 'eyejump' if the jolt is wanted")
        for r in [r for r in rows if r['level'] == 'lost']:
            print(f"  INFO LOST    {r['t']:.2f} s: no clear focal point in the first 0.2 s of the new shot (one bright/moving/face subject helps)")
        if centre > 70:
            print(f'  INFO CENTRED  {centre:.0f} % of cuts go centre → centre: smooth, but every subject in the middle reads as a "school photo";'
                  ' place subjects on thirds and keep the EYE continuous by placing the next subject where the last one was')
        print(f'  INFO ONMOTION {onmotion:.0f} % of cuts happen during movement (cut on action hides the cut; aim ≥ 30 % in action stretches)')
        print(f'  SCORE {score}/100 — {"PASS" if not warns else "check the WARN cuts"}')
    if a.json:
        json.dump(rows, open(a.json, 'w'), indent=1)
    if a.sheet and rows:
        from PIL import Image, ImageDraw
        cap = cv2.VideoCapture(a.video)
        tw, th = 180, 320
        cols = 6
        n = len(rows)
        R = (n + cols - 1) // cols
        sheet = Image.new('RGB', (cols * (2 * tw + 14), R * (th + 26)), 'white')
        dr = ImageDraw.Draw(sheet)
        for k, r in enumerate(rows):
            imgs = []
            for fr in (r['frame'] - 2, r['frame'] + 1):
                cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, int(round(fr * (cap.get(cv2.CAP_PROP_FPS) or fps) / fps))))
                ok, im = cap.read()
                imgs.append(Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).resize((tw, th)) if ok else Image.new('RGB', (tw, th)))
            x0, y0 = (k % cols) * (2 * tw + 14), (k // cols) * (th + 26)
            sheet.paste(imgs[0], (x0, y0)); sheet.paste(imgs[1], (x0 + tw, y0))
            col = (220, 30, 30) if r['level'] == 'WARN' else (255, 200, 0) if r['level'] == 'note' else (40, 200, 60)
            ox, oy = x0 + r['out'][0] * tw, y0 + r['out'][1] * th
            ix, iy = x0 + tw + r['in'][0] * tw, y0 + r['in'][1] * th
            for (cx, cy) in ((ox, oy), (ix, iy)):
                dr.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], outline=col, width=3)
            # the jump drawn on the IN frame: where the eye was (hollow) → where it must go
            gx, gy = x0 + tw + r['out'][0] * tw, y0 + r['out'][1] * th
            dr.ellipse([gx - 5, gy - 5, gx + 5, gy + 5], outline=(255, 255, 255), width=2)
            dr.line([gx, gy, ix, iy], fill=col, width=3)
            dr.line([x0 + tw, y0, x0 + tw, y0 + th], fill=(0, 0, 0), width=2)
            dr.text((x0 + 4, y0 + th + 4), f"{r['t']:.2f}s  jump {r['jump']:.2f}  {r['level']}", fill=(0, 0, 0))
        sheet.save(a.sheet)
        print('sheet:', a.sheet)
    sys.exit(0)


if __name__ == '__main__':
    main()
