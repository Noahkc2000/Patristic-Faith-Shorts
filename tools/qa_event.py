#!/usr/bin/env python3
"""EVENT SIZE CHECK: how much of the picture really MOVES in the first second (owner 2026-12-21: "people leave if they
aren't engaged in the first 2 seconds").

Why it exists. The event rule (swipe-stopper/references/FIRST_2_DEVICES.md section 2) says that by 1.0 s something HAPPENS in
the world. Cana v5 and the Goliath re-cut both met the rule on paper and both openings were almost a still picture at phone
size: a stream a few pixels wide turning red, a small grey stone hanging in the air. The older checks could not see it:
qa_first2s F7/F8 measure the mean change of the WHOLE frame, so a slow push-in passes them and a label popping in passes them.

What this measures. For the first shot of the video (up to the first hard cut, at most 2 s):
  1. the CAMERA is taken out: each frame is lined up with frame 0 (shift + zoom + turn), so a push-in or a drift counts as nothing;
  2. WORDS are taken out: outlined caption / headline pixels are masked, so a label popping in counts as nothing;
  3. what is left is the WORLD moving. Two numbers:
       SWEPT  = the share of the frame that anything moved through between frame 0 and 1.0 s (and 2.0 s)
       PEAK   = the biggest share of the frame that differs from frame 0 at any one moment in that time
  A thing flying across the frame sweeps a lot. A face that changes sweeps the face. A glint or a thin stream sweeps almost nothing.

  python tools/qa_event.py final.mp4 [--map out/qa/event_map.png] [--json] [--stats docs/<video>/stats.json]
  python tools/qa_event.py --self-test

Rows (thresholds are a first calibration on our own openings, see docs/research/2026-12-21_GREAT_STORY_ANIMATION.md; WARN, not FAIL,
until three uploads agree):
  E1 world motion by 1.0 s (swept)     WARN < 4 %   "almost a still"     PASS >= 4 %
  E2 world motion by 2.0 s (swept)     WARN < 8 %
  E3 peak change vs frame 0            info
  E4 camera share                      info: how much of the raw change was only the camera
"""
import argparse, json, os, sys
import numpy as np

try:
    import cv2
except ImportError:  # pragma: no cover
    cv2 = None

FPS = 30
W, H = 270, 480          # working size: a phone held at arm's length shows no more detail than this
DIFF = 22                # a pixel "changed" when its colour is this far outside every colour near it in the other frame
LAYER = 12               # pixels a whole region may slide against the rest and still be 'the camera' (12 here = 48 px of 1080)
SLIDE = 4                # pixels of slide that are forgiven (4 here = 16 px of the 1080 frame): parallax, breathing, sway
CUT = 22.0               # mean frame-to-frame change that means a hard cut
E1_WARN, E2_WARN = 0.04, 0.08


def text_mask(bgr):
    """outlined caption / headline pixels (yellow or white strokes beside near-black outline), grown a little."""
    b, g, r = [bgr[..., i].astype(np.int16) for i in range(3)]
    yellow = (r > 215) & (g > 180) & (b < 130)
    white = (r > 235) & (g > 235) & (b > 235)
    black = (r < 40) & (g < 40) & (b < 40)
    near = cv2.dilate(black.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    m = ((yellow | white) & near).astype(np.uint8)
    return cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0


def read(path, n):
    cap = cv2.VideoCapture(path)
    out = []
    while len(out) < n:
        ok, f = cap.read()
        if not ok:
            break
        out.append(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA))
    return out


def align(ref_g, g):
    """the camera move from `g` back to `ref_g` (shift + zoom + turn). Returns the 2x3 matrix, or None when it cannot be found."""
    warp = np.eye(2, 3, dtype=np.float32)
    try:
        crit = (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 60, 1e-5)
        _, warp = cv2.findTransformECC(ref_g, g, warp, cv2.MOTION_AFFINE, crit, None, 5)
    except cv2.error:
        return None
    sx = float(np.hypot(warp[0, 0], warp[1, 0]))
    # a wild answer means it locked onto the moving subject, not the set: refuse it
    if not (0.6 < sx < 1.6) or abs(warp[0, 2]) > W * 0.5 or abs(warp[1, 2]) > H * 0.5:
        return None
    return warp


def changed(a, b, valid):
    """pixels of `a` and `b` that differ AND cannot be explained by a small slide of the picture.

    A plain difference lights up the outline of every figure: the 2D people and the 3D set do not move as one layer under a
    camera push (parallax), and the rig breathes and sways. Those are a few pixels of slide, not an event. So a pixel only
    counts when its colour is found NOWHERE within SLIDE pixels in the other frame (a colour envelope of the neighbourhood),
    looked at both ways: something new arrived here, or something that was here is gone."""
    k = np.ones((2 * SLIDE + 1, 2 * SLIDE + 1), np.uint8)

    def unexplained(x, y):
        lo, hi = cv2.erode(y, k).astype(np.int16), cv2.dilate(y, k).astype(np.int16)
        xi = x.astype(np.int16)
        return ((xi < lo - DIFF) | (xi > hi + DIFF)).any(axis=2)

    m = ((unexplained(a, b) | unexplained(b, a)) & valid).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    return m > 0


def layers(ref_u8, g_u8):
    """the camera seen as LAYERS: up to three big groups of points that each move as one flat sheet between frame 0 and this
    frame (the far set, the near figure, a foreground piece). A camera truck past a close head slides the far hills by 100 px
    or more, and that is still only the camera. Each group must hold many points spread over a real part of the frame, so a
    small thing that flies (a stone, a hand) never becomes a 'layer'."""
    pts = cv2.goodFeaturesToTrack(ref_u8, 500, 0.01, 5)
    if pts is None or len(pts) < 20:
        return []
    nxt, st, _ = cv2.calcOpticalFlowPyrLK(ref_u8, g_u8, pts, None, winSize=(21, 21), maxLevel=3)
    a, b = pts[st[:, 0] == 1].reshape(-1, 2), nxt[st[:, 0] == 1].reshape(-1, 2)
    out = []
    for _ in range(3):
        if len(a) < 14:
            break
        m, inl = cv2.estimateAffinePartial2D(b, a, method=cv2.RANSAC, ransacReprojThreshold=2.0)
        if m is None or inl is None:
            break
        inl = inl[:, 0] == 1
        if inl.sum() < 14:
            break
        x0, y0, x1, y1 = a[inl][:, 0].min(), a[inl][:, 1].min(), a[inl][:, 0].max(), a[inl][:, 1].max()
        if (x1 - x0) * (y1 - y0) >= 0.06 * W * H and 0.6 < float(np.hypot(m[0, 0], m[1, 0])) < 1.6:
            out.append(m.astype(np.float32))          # maps this frame -> frame 0
        a, b = a[~inl], b[~inl]
    return out


def unslide(ref_g, bgr):
    """take out what is left of the camera after the line-up: LAYERS. The 2D people and the 3D set slide against each other
    under a push or a truck (parallax), often by 40 px or more of the 1080 frame when a head is close. Each small region is
    slid back by up to LAYER pixels to where it was in frame 0. A thing that really travels (further than that) stays."""
    g = cv2.GaussianBlur(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (5, 5), 0)
    flow = cv2.calcOpticalFlowFarneback(ref_g.astype(np.uint8), g, None, 0.5, 4, 25, 3, 7, 1.5, 0)
    mag = np.maximum(1e-6, np.hypot(flow[..., 0], flow[..., 1]))
    k = np.minimum(1.0, LAYER / mag)
    xs, ys = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    return cv2.remap(bgr, xs + flow[..., 0] * k, ys + flow[..., 1] * k, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)


def measure(frames):
    n = len(frames)
    gray = [cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32) for f in frames]
    # the first shot ends at the first hard cut
    end = n
    for i in range(1, n):
        if float(np.abs(gray[i] - gray[i - 1]).mean()) > CUT:
            end = i
            break
    text = np.zeros((H, W), bool)
    for f in frames[:end]:
        text |= text_mask(f)
    swept = np.zeros((H, W), bool)
    peak, raw_peak = 0.0, 0.0
    by = {}
    zoom = 1.0
    u8 = [g.astype(np.uint8) for g in gray]
    for i in range(1, end):
        if i % 2 and i not in (15, 45) and i != end - 1:      # every second frame is enough, and twice as quick
            continue
        hyp = []
        m = align(gray[0], gray[i])
        if m is not None:
            hyp.append(cv2.invertAffineTransform(m))          # ECC gives frame 0 -> this frame
            zoom = float(np.hypot(m[0, 0], m[1, 0]))
        hyp += layers(u8[0], u8[i])
        if not hyp:
            hyp = [np.eye(2, 3, dtype=np.float32)]
        vs0 = np.ones((H, W), bool)
        seen = np.zeros((H, W), bool)
        for hm in hyp:                                        # a pixel counts only when NO layer of the camera explains it
            al = cv2.warpAffine(frames[i], hm, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            ones = cv2.warpAffine(np.ones((H, W), np.uint8), hm, (W, H), flags=cv2.INTER_NEAREST)
            inside = cv2.erode(ones, np.ones((7, 7), np.uint8)) > 0
            vs0 &= changed(unslide(gray[0], al), frames[0], np.ones((H, W), bool)) | ~inside
            seen |= inside
        vs0 &= ~text & seen                                   # the strip a push-in leaves at the edges is not judged
        swept |= vs0
        peak = max(peak, float(vs0.mean()))
        raw_peak = max(raw_peak, float(changed(frames[i], frames[0], ~text).mean()))
        if i in (15, 30, 45, 60) or i == end - 1:
            by[i] = float(swept.mean())
    e1 = by.get(30, by.get(end - 1, 0.0)) if end > 30 else by.get(end - 1, 0.0)
    e2 = by.get(60, by.get(end - 1, 0.0)) if end > 60 else by.get(end - 1, 0.0)
    cam_share = 0.0 if raw_peak <= 1e-6 else max(0.0, 1.0 - peak / raw_peak)
    return dict(shot_end=end, e1=e1, e2=e2, peak=peak, raw_peak=raw_peak, cam_share=cam_share, zoom=zoom,
                text=float(text.mean()), swept=swept, by=by)


def verdict(r):
    rows = []
    end_s = r['shot_end'] / FPS
    note = '' if r['shot_end'] > 30 else f' (first shot ends at {end_s:.1f} s)'
    rows.append(('E1', 'world motion by 1.0 s (swept)', f"{r['e1'] * 100:.1f} %", 'WARN' if r['e1'] < E1_WARN else 'PASS',
                 'almost a still picture: by 1 s something must cross or change a real part of the frame (a thing in flight, '
                 'a hand entering, a face changing, the light of the place). A push-in, a label or a glint is not an event' + note))
    rows.append(('E2', 'world motion by 2.0 s (swept)', f"{r['e2'] * 100:.1f} %", 'WARN' if r['e2'] < E2_WARN else 'PASS',
                 'the first shot stays nearly the same picture for 2 s: let the event carry on (the thing lands, the face answers it)'))
    rows.append(('E3', 'peak change vs frame 0', f"{r['peak'] * 100:.1f} %", 'INFO', ''))
    rows.append(('E4', 'camera share of the raw change', f"{r['cam_share'] * 100:.0f} %", 'INFO', ''))
    return rows


def self_test():
    """planted cases: a still, a push-in on a still, a label popping in, a small glint, and a ball that flies across."""
    rng = np.random.RandomState(7)
    base = np.zeros((H, W, 3), np.uint8)
    base[:] = (170, 190, 205)
    for _ in range(40):                                       # a textured "set" so the line-up has something to hold
        x, y = rng.randint(0, W - 30), rng.randint(0, H - 30)
        c = tuple(int(v) for v in rng.randint(60, 230, 3))
        cv2.rectangle(base, (x, y), (x + rng.randint(8, 30), y + rng.randint(8, 30)), c, -1)
    base = cv2.GaussianBlur(base, (3, 3), 0)

    def clip(fn):
        return [fn(i) for i in range(61)]

    def push(i):
        s = 1 + 0.0015 * i
        m = cv2.getRotationMatrix2D((W / 2, H / 2), 0, s)
        return cv2.warpAffine(base, m, (W, H), borderMode=cv2.BORDER_REFLECT)

    def label(i):
        f = base.copy()
        if i >= 20:
            cv2.putText(f, 'LABEL', (40, 200), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (0, 0, 0), 9)
            cv2.putText(f, 'LABEL', (40, 200), cv2.FONT_HERSHEY_SIMPLEX, 1.4, (255, 255, 255), 3)
        return f

    def glint(i):
        f = base.copy()
        cv2.circle(f, (135, 240), 3, (255, 255, 255) if i % 10 < 5 else (40, 40, 40), -1)
        return f

    def ball(i):
        f = push(i)
        x = int(20 + (W - 60) * min(1.0, i / 24.0))
        cv2.circle(f, (x, 220), 26, (30, 40, 200), -1)
        cv2.circle(f, (x, 220), 26, (20, 20, 20), 3)
        return f

    cases = [('still', clip(lambda i: base.copy()), False), ('push-in only', clip(push), False),
             ('label pops in', clip(label), False), ('small glint', clip(glint), False), ('ball flies across', clip(ball), True)]
    bad = 0
    for name, fr, want in cases:
        r = measure(fr)
        got = r['e1'] >= E1_WARN
        ok = got == want
        bad += not ok
        print(f"  {'ok  ' if ok else 'BAD '} {name:<20} swept by 1 s {r['e1'] * 100:5.1f} %   event {'yes' if got else 'no '} (want {'yes' if want else 'no'})")
    print(f"\n  {'PASS' if not bad else 'FAIL'}: {len(cases) - bad} of {len(cases)} planted cases")
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('--map', help='write a picture: frame 0 with everything that moved in the first shot marked in red')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--stats', help='docs/<video>/stats.json: write the two numbers there as opening.e1 / opening.e2 (the page WHAT_HOLDS_OUR_VIEWERS shows them beside "stayed to watch")')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if cv2 is None:
        sys.exit('needs opencv-python')
    if a.self_test:
        sys.exit(self_test())
    if not a.video:
        ap.error('give a video')
    frames = read(a.video, 2 * FPS + 1)
    if len(frames) < 8:
        sys.exit('could not read the video')
    r = measure(frames)
    if a.map:
        os.makedirs(os.path.dirname(os.path.abspath(a.map)), exist_ok=True)
        vis = frames[0].copy()
        red = np.zeros_like(vis)
        red[:] = (0, 0, 255)
        vis[r['swept']] = (0.45 * vis[r['swept']] + 0.55 * red[r['swept']]).astype(np.uint8)
        cv2.imwrite(a.map, cv2.resize(vis, (W * 2, H * 2), interpolation=cv2.INTER_NEAREST))
    if a.stats:
        S = json.load(open(a.stats, encoding='utf-8')) if os.path.exists(a.stats) else {}
        S.setdefault('opening', {}).update(e1=round(r['e1'] * 100, 1), e2=round(r['e2'] * 100, 1), measured_on=os.path.basename(a.video))
        json.dump(S, open(a.stats, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    if a.json:
        print(json.dumps({k: v for k, v in r.items() if k != 'swept'}))
        return
    rows = verdict(r)
    print(f'\nEVENT SIZE CHECK: {a.video}')
    for c in rows:
        print(f'  {c[0]:<3} {c[3]:<4} {c[1]:<32} {c[2]:>8}   {"" if c[3] in ("PASS", "INFO") else "-> " + c[4]}')
    warns = sum(c[3] == 'WARN' for c in rows)
    print(f"\n  {'WARN' if warns else 'PASS'}: first shot runs to {r['shot_end'] / FPS:.1f} s, camera zoom over it x{r['zoom']:.3f}")
    sys.exit(0)


if __name__ == '__main__':
    main()
