#!/usr/bin/env python3
"""RETENTION SCORECARD for a finished Short (picture + sound + words) — owner 2026-12-06: "tight, scannable pacing, quick
cuts, clear on-screen text, hooked even on mute". Complements qa_pacing.py (script/VO) and qa_video.py (static shots,
crossfades). Rules and evidence: docs/research/RETENTION_RESEARCH.md, docs/CHANNEL_DIRECTION.md §8.

  python3 tools/qa_retention.py final.mp4 [src/data/NAME_words.json] [--json out.json] [--plan docs/NAME/hook_plan.json]
  --plan (Christian channel, 2026-12-16): the final score = half this picture score + half the 0-7 s HOOK SCORECARD
  (tools/hook_scorecard.py). Picture checks alone ranked Forgive v7 (50 % stayed) ABOVE Joseph (70 %); the blend ranks
  Joseph > Forgive v10 > Forgive v7, like the real numbers. Without --plan the score is unchanged.

Checks (PASS / WARN / FAIL, plus a 0–100 score):
  R1 frame-1 motion: the picture is already moving in the first 0.5 s (no still title frame)
  R2 frame-1 readability: frame 1 has strong value contrast (works as the swipe-feed "thumbnail")
  R3 sound on frame 1: audio starts <= 0.30 s; first word <= 0.30 s (if words given)
  R4 first visual change (cut / punch-in / new element) by 1.5 s
  R5 change cadence: a visible change every 1.5–3 s; longest gap without a change; % of gaps > 3 s
  R6 rhythm variety: shot lengths are not all the same (long-short-short-long beats a metronome)
  R7 mute test: captions visible during speech (caption band has bold light-on-dark text) — coverage % and gaps
  R8 hidden ending: the video ends 0.3–0.7 s after the last word, the picture is still moving, sound runs to the end
  R9 loop: how much the last frame resembles frame 1 (higher = smoother loop into the replay)
Exit code 1 if any FAIL."""
import json, os, subprocess, sys, warnings
import numpy as np
warnings.filterwarnings('ignore', category=RuntimeWarning)

args = [a for a in sys.argv[1:] if not a.startswith('--')]
jout = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
if jout in args: args.remove(jout)
plan = sys.argv[sys.argv.index('--plan') + 1] if '--plan' in sys.argv else None
if plan in args: args.remove(plan)
path = args[0]
words = json.load(open(args[1])) if len(args) > 1 else None

W, H, FPS = 108, 192, 15
_cb = os.environ.get('CAP_BAND', '380,800')
# CAP_BAND=auto (Christian channel, 2026-12-16): read three bands (hook headline 300-800, mid 800-1150, standing captions
# 1150-1500) and count a frame as captioned if ANY band has caption text. The old single band missed the y 62-72 % captions
# and scored Forgive 12 % 'mute coverage' while it was captioned throughout. Default (one band) unchanged.
_bands = [(300, 800), (800, 1150), (1150, 1500)] if _cb == 'auto' else [tuple(int(v) for v in _cb.split(','))]
_band = list(_bands[0])   # caption band in 1920-px video rows
CAP0, CAP1 = int(_band[0] / 1920 * H), int(_band[1] / 1920 * H)  # default: Christian channel (top ≈ 430, 2 lines);
# Stickman one-word captions sit at y ≈ 1440 → CAP_BAND=1300,1500


def probe(key):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', f'stream={key}', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()
    return out


dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip())
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={FPS},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
rgb = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W, 3).astype(np.float32)
lum = rgb @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
n = len(lum)
t_of = lambda i: i / FPS

# picture minus the caption band (captions change every word: they must not count as "visual change")
pic = lum.copy(); pic[:, CAP0:CAP1, :] = np.nan
def gridm(f, g=(8, 6)):
    a = f.reshape(g[0], H // g[0], g[1], W // g[1])
    return np.nanmean(a, axis=(1, 3))
grid = np.stack([gridm(f) for f in pic])                            # n × 8 × 6 coarse layout
d1 = np.nanmean(np.abs(np.diff(pic, axis=0)), axis=(1, 2))           # frame-to-frame motion
LAG = int(0.5 * FPS)
nov = np.zeros(n)
nov[LAG:] = np.nanmean(np.abs(grid[LAG:] - grid[:-LAG]), axis=(1, 2))   # how different the layout is from 0.5 s ago

score, fails, report = 100, 0, {}
def say(key, level, msg, penalty=0):
    global score, fails
    fails += level == 'FAIL'
    score -= penalty if level != 'PASS' else 0
    report[key] = {'level': level, 'msg': msg}
    print(f'{level:4s}  {key} {msg}')

# R1 motion in the first 0.5 s
m0 = float(np.nanmean(d1[:LAG])) if n > LAG else 0
say('R1', 'PASS' if m0 > 0.8 else ('WARN' if m0 > 0.3 else 'FAIL'), f'frame-1 motion: {m0:.2f} mean change/frame in the first 0.5 s (target > 0.8: something already moving)', 6 if m0 > 0.3 else 12)

# R2 frame-1 value contrast (RMS contrast of luminance, captions included — that is what the viewer sees)
c0 = float(np.std(lum[0]) / 255)
say('R2', 'PASS' if c0 > 0.2 else ('WARN' if c0 > 0.13 else 'FAIL'), f'frame-1 contrast: {c0:.2f} (target > 0.20: a dark crisp subject on a bright ground or the reverse)', 5 if c0 > 0.13 else 10)

# R3 sound on frame 1
sil = subprocess.run(['ffmpeg', '-loglevel', 'info', '-t', '3', '-i', path, '-af', 'silencedetect=n=-40dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True).stderr
a0 = 0.0
# only a silence that begins AT the start counts (2026-12-16 fix: the old substring test 'silence_start: 0' also matched a
# short breath gap at 0.62 s, so a voice that started at 0.05 s was reported as 'sound starts at 0.73 s')
starts = [float(l.split('silence_start:')[1].split()[0]) for l in sil.splitlines() if 'silence_start:' in l]
if starts and starts[0] <= 0.02:
    for line in sil.splitlines():
        if 'silence_end' in line: a0 = float(line.split('silence_end:')[1].split('|')[0]); break
w0 = words[0]['start'] if words else None
lvl = 'PASS' if a0 <= 0.3 and (w0 is None or w0 <= 0.3) else ('WARN' if a0 <= 0.6 and (w0 is None or w0 <= 0.6) else 'FAIL')
say('R3', lvl, f'sound starts at {a0:.2f} s' + (f', first word at {w0:.2f} s' if w0 is not None else '') + ' (target <= 0.30 s)', 6 if lvl == 'WARN' else 12)

# change events = peaks of the layout novelty (a cut, a punch-in, a big new element), at least 0.6 s apart
thr = max(6.0, float(np.nanpercentile(nov[LAG:], 60)) * 0.9) if n > LAG else 6
ev = []
for i in range(1, n - 1):
    if nov[i] >= thr and nov[i] >= nov[i - 1] and nov[i] >= nov[i + 1] and (not ev or i - ev[-1] >= int(0.6 * FPS)):
        ev.append(i)
cuts = [i + 1 for i in range(len(d1)) if d1[i] > 18]                 # hard cuts (whole picture jumps)
events = sorted(set(ev) | set(cuts))
merged = []
for e in events:
    if not merged or e - merged[-1] >= int(0.6 * FPS): merged.append(e)
times = [t_of(e) for e in merged]

# R4 first change by 1.5 s
first = next((t for t in times if t > 0.2), None)
say('R4', 'PASS' if first is not None and first <= 1.5 else ('WARN' if first is not None and first <= 2.5 else 'FAIL'), f'first visual change at {first if first is None else round(first, 2)} s (target <= 1.5 s)', 5 if first and first <= 2.5 else 10)

# R5 cadence
pts = [0.0] + times + [dur]
gaps = np.diff(pts)
long = [(round(pts[i], 1), round(g, 1)) for i, g in enumerate(gaps) if g > 3.5]
pct3 = float(np.mean(gaps > 3.0) * 100) if len(gaps) else 100
med = float(np.median(gaps)) if len(gaps) else dur
lvl = 'PASS' if not long and pct3 <= 15 else ('WARN' if all(g <= 4.5 for _, g in long) else 'FAIL')
say('R5', lvl, f'change cadence: {len(times)} changes in {dur:.1f} s, median gap {med:.1f} s, {pct3:.0f}% of gaps > 3 s; gaps > 3.5 s at {long or "none"} (target: every 1.5–3 s)', 8 if lvl == 'WARN' else 16)

# R6 rhythm variety (coefficient of variation of the gaps)
cv = float(np.std(gaps) / np.mean(gaps)) if len(gaps) > 2 else 0
say('R6', 'PASS' if 0.25 <= cv <= 0.9 else 'WARN', f'rhythm variety: gap CV {cv:.2f} (0.25–0.9 = varied beats; lower = metronome, higher = erratic)', 4)

# R7 mute test — bold caption text = many near-white/yellow pixels next to near-black outline pixels in the band
# (read the band at 1/4 size so the black outline survives: outlined text = light pixels touching dark pixels)
BW, BH = 270, 105
def _band_caps(b0, b1):
    bandraw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={FPS},crop=iw:ih*{b1-b0}/1920:0:ih*{b0}/1920,scale={BW}:{BH},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    bl = np.frombuffer(bandraw, dtype=np.uint8).reshape(-1, BH, BW).astype(np.int16)[:n]
    L = bl > 200
    D = bl < 60
    Dd = D.copy()
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (-1, -1), (2, 0), (0, 2), (-2, 0), (0, -2)):
        Dd |= np.roll(np.roll(D, dy, axis=1), dx, axis=2)
    return (L & Dd).mean(axis=(1, 2)) > 0.006
_hc = [_band_caps(b0, b1) for b0, b1 in _bands]
_m = min(len(h) for h in _hc)
has_cap = np.logical_or.reduce([h[:_m] for h in _hc])
if len(has_cap) < n: has_cap = np.concatenate([has_cap, np.zeros(n - len(has_cap), bool)])
if words:
    speech = np.zeros(n, bool)
    for w in words:
        speech[int(w['start'] * FPS):int(w['end'] * FPS) + 1] = True
    sp = speech[:n]
    cov = float(has_cap[sp].mean() * 100) if sp.any() else 0
    holes, run = [], 0
    for i in range(n):
        run = run + 1 if (sp[i] and not has_cap[i]) else 0
        if run == int(0.6 * FPS): holes.append(round(t_of(i - run + 1), 1))
    lvl = 'PASS' if cov >= 85 and not holes else ('WARN' if cov >= 65 else 'FAIL')
    say('R7', lvl, f'mute test: captions on screen during {cov:.0f}% of speech; speech without captions > 0.6 s at {holes or "none"} (target >= 85%)', 6 if lvl == 'WARN' else 14)
else:
    cov = float(has_cap.mean() * 100)
    say('R7', 'PASS' if cov >= 60 else 'WARN', f'mute test (no word timings given): captions visible in {cov:.0f}% of frames', 6)

# R8 hidden ending
end_motion = float(np.nanmean(d1[-LAG:])) if n > LAG else 0
tail = subprocess.run(['ffmpeg', '-loglevel', 'info', '-sseof', '-1.0', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
mv = next((float(l.split('mean_volume:')[1].split('dB')[0]) for l in tail.splitlines() if 'mean_volume' in l), -99)
msgs, lvl = [], 'PASS'
if words:
    after = dur - words[-1]['end']
    msgs.append(f'ends {after:.2f} s after the last word (target 0.3–0.7)')
    if not 0.2 <= after <= 0.9: lvl = 'WARN' if after <= 1.5 else 'FAIL'
msgs.append(f'last 0.5 s motion {end_motion:.2f} (target > 0.3: camera still moving)')
if end_motion <= 0.3 and lvl == 'PASS': lvl = 'WARN'
msgs.append(f'last 1 s audio {mv:.1f} dB mean (silence < -50 dB = a dead ending)')
if mv < -50: lvl = 'FAIL'
say('R8', lvl, 'hidden ending: ' + '; '.join(msgs), 6 if lvl == 'WARN' else 12)

# R9 loop similarity (coarse layout, 0–100)
sim = float(100 - np.nanmean(np.abs(grid[-1] - grid[0])) / 255 * 100 * 3)
say('R9', 'PASS' if sim >= 70 else 'WARN', f'loop: last frame vs frame 1 similarity {max(0, sim):.0f}/100 (>= 70 = the replay flows on; or end on a line that sends viewers back to the start)', 3)

score = max(0, score)
if plan and words:
    _hs = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hook_scorecard.py'),
                          '--video', path, '--words', args[1], '--plan', plan], capture_output=True, text=True).stdout
    import re as _re
    _m = _re.search(r'SCORE (\d+)/100', _hs)
    if _m:
        hook = int(_m.group(1))
        print(f'\npicture score {score}/100 · 0-7 s hook score {hook}/100 (hook_scorecard.py) -> blended 50/50')
        if hook < 70: fails += 1
        score = round((score + hook) / 2)
print(f'\nRETENTION SCORE {score}/100  ' + ('(strong)' if score >= 85 else '(fix the WARN/FAIL lines)' if score >= 65 else '(needs work before upload)'))
print('change times (s):', ', '.join(f'{t:.1f}' for t in times))
if jout:
    json.dump({'score': score, 'checks': report, 'change_times': times, 'duration': dur}, open(jout, 'w'), indent=1)
sys.exit(1 if fails else 0)
