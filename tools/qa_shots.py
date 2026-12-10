#!/usr/bin/env python3
"""qa_shots.py — the "director's eye" check for a rendered Short (owner request 2026-12-10, moment_v3_1 analysis).

qa_frames.py judges single pictures; qa_video.py catches static shots > 4 s and crossfades. This one judges the
CINEMATOGRAPHY across the whole video, by numbers:

  SHOTS     cut list, shot lengths, average shot length, shots longer than 3.5 s
  DEADCAM   stretches ≥ 2.0 s where almost nothing moves outside the caption band (the camera and the actors are idle)
  REPEAT    two shots whose framing is nearly the same picture (same size, same place in frame) — reuse a framing only
            with a new angle (CLAUDE.md §3 "callbacks use a new angle")
  HOOK      frame-0 contrast + a bright focal accent, motion in the first second, a visible change by 1.0 s,
            the first cut by 2.8 s (swipe-stopper contract)
  CAPFACE   a face (smooth round skin blob with two dark eyes, + chin/beard) inside the caption band (y 60–74 %).
            Rough finder tuned on our toon rig — a WARN only; look at the printed times.

Usage:  python3 tools/qa_shots.py video.mp4 [--sheet out/qa_shots.png]
Exit code 1 if any FAIL. Thresholds were tuned on moment_v3_1 (2026-12-10); adjust with care.
"""
import argparse, subprocess, sys
import numpy as np

FPS = 10
W, H = 108, 192
CAP0, CAP1 = int(H * 0.60), int(H * 0.74)      # caption band (CAPTION_LOCK y 62–72 % + margin)


def frames(path):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo',
           '-pix_fmt', 'rgb24', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H * 3
    out = []
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        out.append(np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255.0)
    return np.stack(out)


def lum(img):
    return 0.2126 * img[..., 0] + 0.7152 * img[..., 1] + 0.0722 * img[..., 2]


def no_caps(a):
    """Remove the caption band so changing caption words don't count as motion."""
    return np.concatenate([a[:CAP0], a[CAP1:]], 0)


def skin_mask(img):
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    mx, mn = img.max(-1), img.min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # our rig's skin: warm, clearly saturated, r > g > b, mid-bright (thief / Christ / Paul tones measured 2026-12-10)
    return (r > g) & (g > b) & (s > 0.28) & (s < 0.62) & (mx > 0.45) & (mx < 0.93) & ((r - g) > 0.07) & ((g - b) > 0.06)


def faces(img):
    """Rough face finder for our toon rig: a smooth, round skin blob (flat fill) with two dark eye spots in its
    upper half. Returns [(top, bottom_estimate)] in pixels; the bottom adds the chin/beard below the skin blob."""
    from scipy import ndimage as nd
    L = lum(img)
    sd = np.sqrt(np.maximum(nd.uniform_filter(L * L, 3) - nd.uniform_filter(L, 3) ** 2, 0))
    m = nd.binary_opening(skin_mask(img) & (sd < 0.012), iterations=1)
    lab, _ = nd.label(m)
    out = []
    for k, sl in enumerate(nd.find_objects(lab)):
        if sl is None:
            continue
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        a = (lab[sl] == k + 1).sum()
        if a < 0.015 * m.size or not (0.7 <= h / w <= 1.5) or not (0.35 <= a / (h * w) <= 0.62):
            continue
        y0, y1 = sl[0].start + int(0.2 * h), sl[0].start + int(0.7 * h)
        dark = (L[y0:y1, sl[1]] < 0.2)
        _, ne = nd.label(dark)
        if ne >= 2:
            out.append((sl[0].start, min(H, sl[0].stop + int(0.45 * h))))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--sheet', help='write a PNG strip: the middle frame of every shot, with its number')
    a = ap.parse_args()
    F = frames(a.video)
    n = len(F)
    L = lum(F)
    Lc = np.stack([no_caps(x) for x in L])
    diff = np.abs(np.diff(Lc, axis=0)).mean(axis=(1, 2))           # per-step motion (outside captions)
    # --- cuts: a big jump that is also much bigger than the local motion
    cuts = [0]
    for i, d in enumerate(diff):
        loc = np.median(diff[max(0, i - 5):i + 6])
        if d > 0.055 and d > 3.0 * max(loc, 0.004) and (i + 1) - cuts[-1] >= 4:
            cuts.append(i + 1)
    cuts.append(n)
    shots = [(cuts[k], cuts[k + 1]) for k in range(len(cuts) - 1)]
    fails, warns = [], []

    print(f'SHOTS ({len(shots)}):')
    lens = []
    for k, (s, e) in enumerate(shots):
        dur = (e - s) / FPS
        lens.append(dur)
        mot = diff[s:e - 1].mean() if e - s > 1 else 0
        flag = ' LONG' if dur > 3.5 else ''
        print(f'  #{k + 1:02d}  {s / FPS:5.1f}–{e / FPS:5.1f} s  {dur:4.1f} s  motion {mot * 1000:5.1f}{flag}')
    asl = float(np.mean(lens))
    long_ = [k + 1 for k, d in enumerate(lens) if d > 3.5]
    print(f'  average shot length {asl:.2f} s (target 1.8–2.8 s for a Christian Short); longest {max(lens):.1f} s')
    if asl > 3.2:
        warns.append(f'SHOTS average shot length {asl:.1f} s — cut or move more often')
    if long_:
        warns.append(f'SHOTS {len(long_)} shot(s) longer than 3.5 s: #{", #".join(map(str, long_))} — each needs a visible change inside it (new size, reveal, actor move)')

    # --- dead camera: rolling windows of near-zero motion
    dead, i = [], 0
    while i < len(diff):
        if diff[i] < 0.0025:
            j = i
            while j < len(diff) and diff[j] < 0.0025:
                j += 1
            if (j - i) / FPS >= 2.0:
                dead.append((i / FPS, j / FPS))
            i = j
        else:
            i += 1
    for s, e in dead:
        warns.append(f'DEADCAM {s:.1f}–{e:.1f} s ({e - s:.1f} s): camera and actors nearly still — add drift, a push, an actor beat or a cut')

    # --- repeated framings: compare middle frames of non-adjacent shots
    thumbs = []
    for s, e in shots:
        m = L[(s + e) // 2]
        t = m.reshape(16, H // 16, 12, W // 12).mean(axis=(1, 3))
        t = (t - t.mean()) / (t.std() + 1e-6)
        thumbs.append(t)
    for p in range(len(shots)):
        for q in range(p + 2, len(shots)):
            c = float((thumbs[p] * thumbs[q]).mean())
            if c > 0.80:
                warns.append(f'REPEAT shot #{p + 1} ({shots[p][0] / FPS:.1f} s) and #{q + 1} ({shots[q][0] / FPS:.1f} s) look like the same framing (corr {c:.2f}) — change size or angle')

    # --- hook
    f0 = F[0]
    l0 = no_caps(L[0])
    rng = float(np.percentile(l0, 98) - np.percentile(l0, 2))
    mx, mn = f0.max(-1), f0.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    accent = float(((no_caps(L[0]) > 0.72) | (no_caps(sat) > 0.55)).mean())
    m1 = float(diff[:FPS].mean()) if len(diff) >= FPS else 0
    ch1 = float(np.abs(Lc[min(FPS, n - 1)] - Lc[0]).mean())
    first_cut = shots[1][0] / FPS if len(shots) > 1 else n / FPS
    print(f'HOOK: frame-0 value range {rng:.2f} (≥ 0.55) · bright/vivid accent {accent * 100:.1f} % (≥ 3 %) · '
          f'motion 0–1 s {m1 * 1000:.1f} (≥ 4) · change by 1 s {ch1 * 1000:.0f} (≥ 25) · first cut {first_cut:.1f} s (≤ 2.8)')
    if rng < 0.55:
        fails.append(f'HOOK frame 0 is flat (value range {rng:.2f}) — one bright subject on a darker ground, darkest dark + lightest light at the focal point')
    if accent < 0.03:
        warns.append(f'HOOK frame 0 has no bright/vivid focal accent ({accent * 100:.1f} %) — light the subject, add a key colour')
    if m1 < 0.004:
        warns.append('HOOK little motion in the first second — action on frame 0 (punch-in, actor move, prop, weather)')
    if ch1 < 0.025:
        warns.append('HOOK no clear visual change by 1.0 s (swipe-stopper: change at 1 s)')
    if first_cut > 2.8:
        fails.append(f'HOOK first cut at {first_cut:.1f} s (≤ 2.8 s)')

    # --- caption band over faces
    hits = []
    for i in range(0, n, FPS // 2):
        for top, bot in faces(F[i]):
            ov = min(bot, CAP1) - max(top, CAP0)
            if ov > 0.35 * (CAP1 - CAP0):
                hits.append(i / FPS)
                break
    if hits:
        spans, cur = [], [hits[0], hits[0]]
        for t in hits[1:]:
            if t - cur[1] <= 0.6:
                cur[1] = t
            else:
                spans.append(cur); cur = [t, t]
        spans.append(cur)
        warns.append('CAPFACE a face (eyes to chin/beard) sits in the caption band at ' +
                     ', '.join(f'{s:.1f}–{e:.1f} s' for s, e in spans) +
                     ' — on close-ups put the eyes at y 28–38 % so mouth + beard end above 60 %, or move the caption')

    if a.sheet:
        import PIL.Image as I, PIL.ImageDraw as D
        tiles = []
        for k, (s, e) in enumerate(shots):
            im = I.fromarray((F[(s + e) // 2] * 255).astype(np.uint8)).resize((W * 2, H * 2))
            D.Draw(im).text((6, 6), f'#{k + 1} {s / FPS:.1f}s', fill=(255, 230, 60))
            tiles.append(im)
        sheet = I.new('RGB', (W * 2 * min(10, len(tiles)), H * 2 * ((len(tiles) + 9) // 10)))
        for k, im in enumerate(tiles):
            sheet.paste(im, ((k % 10) * W * 2, (k // 10) * H * 2))
        sheet.save(a.sheet)
        print('sheet →', a.sheet)

    print('\nRESULT')
    for f in fails:
        print('  FAIL', f)
    for w in warns:
        print('  WARN', w)
    print('  ' + ('FAIL' if fails else 'PASS') + f' — {len(fails)} FAIL, {len(warns)} WARN')
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
