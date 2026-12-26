#!/usr/bin/env python
"""qa_truemotion.py (stage 3, physics, 2026-12-25; NOT tools/qa_motion.py, the older check that reads the pixels of a video): does anything in a draft move in a way a real body or thing cannot?

It reads an every-frame rig probe and measures what is really on the screen, frame by frame:

    GL=angle node tools/probe_scene.mjs <Comp> --every 1 --out out/qa/<Comp>_e1_probe.json
    python tools/qa_truemotion.py out/qa/<Comp>_e1_probe.json [--name v] [--json out.json] [--only thing|people] [--from a --to b]
    python tools/qa_truemotion.py --self-test

PEOPLE (every <Person> reports itself; nothing to add to the scene):
    JUMP    a person is somewhere else in the next frame, and it is not a cut                          FAIL
    SNAP    a body goes from rest to full speed in one frame (up from a seat in 5 frames)              FAIL
    GLIDE   a body travels over the ground for 10 frames or more and the legs do not walk             FAIL (WARN if the camera may be moving)
    LIFT    a body goes down or up by a quarter of a metre or more: look if the legs bend              WARN (the rig's own kneel also shows here)
THINGS (only what the scene marks: <PhysMark id kind at /> from src/engine/physics/PhysMark.tsx):
    JUMP        it is somewhere else in the next frame
    TURN        it turns more than 40 degrees in one frame (lands and snaps upright)
    FALL        falls, thrown: the speed must grow as gravity makes it grow (0.6 to 1.6 of 9.81 m/s2)
    LINEAR      falls at one speed
    BRAKE       slows down before it lands
    THROUGH     its middle is lower than the ground allows
    START/STOP  pushed, rolls (a heavy thing): full speed on its first frame, or dead on its last
    SLIP        rolls: it does not turn as far as it travels

Limits, said plainly: the check sees positions, not drawings. It cannot see that a leg does not bend, that a flame does
not rise or that water does not move. A person alone in a shot who jumps is read as a cut. A camera that moves in a flat
(2D) scene moves everybody: then GLIDE is a WARN, to be looked at. Speeds are in metres through the rig's own scale
(the neck is 430 units above the feet, 400 units = 1 m)."""
import argparse
import json
import math
import sys
from statistics import median

G = 9.81
NECK_M = 430 / 400.0


def load(path):
    d = json.load(open(path, encoding='utf-8'))
    vw = (d.get('viewport') or [d.get('width', 1080), 0])[0] or d.get('width', 1080)
    k = d.get('width', 1080) / vw                         # probe px -> composition px
    cams = d.get('cams') or {}
    fps = d.get('fps', 30)
    tracks = {}
    people = {}                                           # person -> frame -> every time that person is drawn in that frame
    for fs, reps in sorted(d['frames'].items(), key=lambda q: int(q[0])):
        f = int(fs)
        for r in reps:
            scr, info = r.get('scr') or {}, r.get('info') or {}
            if r.get('part') == 'rig' and 'foot' in scr and 'neck' in scr:
                if info.get('layer') not in (None, 'all', 'body'):
                    continue
                key = ('person', 'seed %s %s' % (info.get('seed'), info.get('robe')))
                fx, fy = scr['foot'][0] * k, scr['foot'][1] * k
                nx, ny = scr['neck'][0] * k, scr['neck'][1] * k
                ppm = math.hypot(nx - fx, ny - fy) / NECK_M
                if ppm < 8:
                    continue
                people.setdefault(key, {}).setdefault(f, []).append({'x': fx, 'y': fy, 'ppm': ppm, 'walk': bool(info.get('walking')), 'pose': info.get('pose'),
                                                                     'holy': info.get('holy'), 'back': info.get('back')})
            elif r.get('part') == 'thing' and 'c' in scr and 'm' in scr:
                key = ('thing', str(info.get('id')))
                cx, cy = scr['c'][0] * k, scr['c'][1] * k
                ppm = math.hypot(scr['m'][0] * k - cx, scr['m'][1] * k - cy)
                rot = None
                if 'up' in scr:
                    rot = math.degrees(math.atan2(scr['up'][0] * k - cx, -(scr['up'][1] * k - cy)))
                fl = scr['floor'][1] * k if 'floor' in scr else None
                tracks.setdefault(key, {})[f] = {'x': cx, 'y': cy, 'ppm': max(ppm, 1e-6), 'rot': rot, 'floor': fl, 'kind': info.get('kind'),
                                                 'half': (info.get('half') or 0) * ppm / (info.get('upm') or 400), 'mass': info.get('mass'), 'radius': info.get('radius'), 'upm': info.get('upm') or 400}
    # One person can be drawn TWICE in a frame: two shots lie over each other in a transition, or a split screen. Each
    # drawing is followed on its own (the nearest in place and size to where it was), so the change-over is not a jump.
    for key, by_f in people.items():
        subs = []                                         # [last frame, last state, track key]
        for f in sorted(by_f):
            free = []
            for c in by_f[f]:                             # the same drawing reported twice (two layers of one figure) counts once
                if not any(math.hypot(c['x'] - q['x'], c['y'] - q['y']) / q['ppm'] < 0.02 and abs(c['ppm'] - q['ppm']) / q['ppm'] < 0.02 for q in free):
                    free.append(c)
            live = [q for q in subs if q[0] == f - 1]
            pairs = sorted(((math.hypot(c['x'] - q[1]['x'], c['y'] - q[1]['y']) / q[1]['ppm'] + abs(c['ppm'] - q[1]['ppm']) / q[1]['ppm'], i, j)
                            for i, q in enumerate(live) for j, c in enumerate(free)), key=lambda t: t[0])
            used_q, used_c = set(), set()
            for _, i, j in pairs:
                if i in used_q or j in used_c:
                    continue
                used_q.add(i); used_c.add(j)
                live[i][0], live[i][1] = f, free[j]
                tracks[live[i][2]][f] = free[j]
            for j, c in enumerate(free):
                if j in used_c:
                    continue
                idle = next((q for q in subs if q[0] < f - 1 and not any(q is x for x in live)), None) if len(free) == 1 else None
                if idle is not None:
                    idle[0], idle[1] = f, c; tracks[idle[2]][f] = c
                else:
                    tk = key if not subs else (key[0], key[1] + ' (drawn again %d)' % len(subs))
                    subs.append([f, c, tk]); tracks.setdefault(tk, {})[f] = c
    camkey = {int(f): json.dumps([c.get('cam') for c in v], sort_keys=True) for f, v in cams.items()}
    return fps, tracks, camkey


def runs_of(tr):
    """split one item's frames into runs of consecutive frames"""
    fs = sorted(tr)
    out, cur = [], []
    for f in fs:
        if cur and f != cur[-1] + 1:
            out.append(cur); cur = []
        cur.append(f)
    if cur:
        out.append(cur)
    return out


def cuts_of(tracks):
    """frames f at which the picture CUTS between f-1 and f: nearly every item seen in both frames is somewhere else, or the cast changes"""
    frames = sorted({f for tr in tracks.values() for f in tr})
    cut = set()
    for f in frames:
        both = [k for k, tr in tracks.items() if f in tr and f - 1 in tr]
        prev = [k for k, tr in tracks.items() if f - 1 in tr]
        now = [k for k, tr in tracks.items() if f in tr]
        if not prev:
            continue
        if not both:
            cut.add(f); continue
        far = 0
        for k in both:
            a, b = tracks[k][f - 1], tracks[k][f]
            step = math.hypot(b['x'] - a['x'], b['y'] - a['y']) / a['ppm']
            size = abs(b['ppm'] - a['ppm']) / a['ppm']
            if step > 0.3 or size > 0.12:
                far += 1
        changed = len(set(prev) ^ set(now))
        if far == len(both) and (len(both) >= 2 or changed >= 1 or far and both[0][0] == 'person'):
            cut.add(f)
        elif changed >= max(2, len(prev)) and far >= 1:
            cut.add(f)
    return cut


def split_at_cuts(run, cut):
    out, cur = [], []
    for f in run:
        if f in cut and cur:
            out.append(cur); cur = []
        cur.append(f)
    if cur:
        out.append(cur)
    return out


def frame_shift(tracks, f, me):
    """how far the REST of the picture moved between f-1 and f (px): the median of the other items. None = nobody else to compare with"""
    dx, dy = [], []
    for k, tr in tracks.items():
        if k == me or f not in tr or f - 1 not in tr:
            continue
        dx.append(tr[f]['x'] - tr[f - 1]['x']); dy.append(tr[f]['y'] - tr[f - 1]['y'])
    if not dx:
        return None
    return median(dx), median(dy)


def tsec(f, fps):
    s = f / fps
    return '%d:%04.1f' % (int(s // 60), s % 60)


def check_person(key, tr, tracks, cut, camkey, fps, out):
    name = key[1]
    for run0 in runs_of(tr):
        for run in split_at_cuts(run0, cut):
            if len(run) < 3:
                continue
            # per-frame velocity in m/s, relative to the rest of the picture when there is one
            vx, vy, alone, camstill = {}, {}, {}, {}
            for f in run[1:]:
                a, b = tr[f - 1], tr[f]
                sh = frame_shift(tracks, f, key)
                ox, oy = sh if sh else (0.0, 0.0)
                # others that move themselves are no reference: use them only if they are nearly still
                ref = sh is not None and math.hypot(ox, oy) / a['ppm'] * fps < 0.15
                if not ref:
                    ox, oy = 0.0, 0.0
                vx[f] = (b['x'] - a['x'] - ox) / a['ppm'] * fps
                vy[f] = (b['y'] - a['y'] - oy) / a['ppm'] * fps
                alone[f] = not ref
                camstill[f] = f in camkey and f - 1 in camkey and camkey[f] == camkey[f - 1]
            fl = sorted(vx)
            # JUMP
            stepm = {f: math.hypot(vx[f], vy[f]) / fps for f in fl}
            for i, f in enumerate(fl):
                step = stepm[f]
                # a jump is ONE frame that is far out of line with the frames beside it (a fast move that builds is not a jump)
                near = [stepm[fl[j]] for j in (i - 2, i - 1, i + 1, i + 2) if 0 <= j < len(fl)]
                med = median(near) if near else 0.0
                if step > 0.35 and step > 3.0 * max(med, 0.03) and abs(tr[f]['ppm'] - tr[f - 1]['ppm']) / tr[f - 1]['ppm'] < 0.12:
                    out.append(('FAIL', 'JUMP', name, f, '%s jumps %.2f m in one frame (frame %d to %d, %s); the frames beside it move %.2f m' % (name, step, f - 1, f, tsec(f, fps), med)))
            # SNAP: from (near) rest to a speed no body reaches in one frame
            for i, f in enumerate(fl):
                sp = math.hypot(vx[f], vy[f])
                before = math.hypot(vx[fl[i - 1]], vy[fl[i - 1]]) if i > 0 else 0.0
                if i > 0 and before < 0.4 and 2.2 < sp and sp / fps <= 0.35:
                    # how long does the move last?
                    j = i
                    while j < len(fl) and math.hypot(vx[fl[j]], vy[fl[j]]) > 0.4:
                        j += 1
                    dist = sum(math.hypot(vx[g], vy[g]) for g in fl[i:j]) / fps
                    lev = 'FAIL' if (not alone[f] or camstill[f]) else 'WARN'
                    out.append((lev, 'SNAP', name, f, '%s goes from rest to %.1f m/s in ONE frame and travels %.2f m in %d frames (from frame %d, %s)%s' % (
                        name, sp, dist, j - i, f, tsec(f, fps), '' if lev == 'FAIL' else ' (or the camera moved: look)')))
            # GLIDE: 10 frames or more over the ground without a walk
            i = 0
            while i < len(fl):
                f = fl[i]
                if abs(vx[f]) > 0.3 and not tr[f]['walk'] and tr[f]['pose'] not in ('walk', 'run'):
                    j, sgn = i, 1 if vx[f] > 0 else -1
                    while j < len(fl) and abs(vx[fl[j]]) > 0.2 and (vx[fl[j]] > 0) == (sgn > 0) and not tr[fl[j]]['walk']:
                        j += 1
                    if j - i >= 10:
                        dist = abs(sum(vx[g] for g in fl[i:j])) / fps
                        sure = all((not alone[g]) or camstill[g] for g in fl[i:j])
                        if dist > 0.25:
                            out.append(('FAIL' if sure else 'WARN', 'GLIDE', name, f, '%s travels %.2f m in %d frames (%.1f m/s) and the legs do not walk (frames %d to %d, %s)%s' % (
                                name, dist, j - i, dist / ((j - i) / fps), f, fl[j - 1], tsec(f, fps), '' if sure else ' (or the camera moves: look)')))
                    i = max(j, i + 1)
                else:
                    i += 1
            # LIFT: down or up by a quarter of a metre
            i = 0
            while i < len(fl):
                f = fl[i]
                if abs(vy[f]) > 0.4:
                    j, sgn = i, vy[f] > 0
                    while j < len(fl) and abs(vy[fl[j]]) > 0.15 and (vy[fl[j]] > 0) == sgn:
                        j += 1
                    dist = abs(sum(vy[g] for g in fl[i:j])) / fps
                    if dist >= 0.25 and j - i >= 2:
                        out.append(('WARN', 'LIFT', name, f, '%s goes %s %.2f m in %d frames (frames %d to %d, %s): look if the legs bend and the feet stay on the ground' % (
                            name, 'DOWN' if sgn else 'UP', dist, j - i, f, fl[j - 1], tsec(f, fps))))
                    i = max(j, i + 1)
                else:
                    i += 1


def quad_fit(ts, ys):
    """least squares y = a + b t + c t^2 -> (a, b, c)"""
    n = len(ts)
    s = [sum(t ** k for t in ts) for k in range(5)]
    r = [sum(y * t ** k for t, y in zip(ts, ys)) for k in range(3)]
    A = [[s[0], s[1], s[2]], [s[1], s[2], s[3]], [s[2], s[3], s[4]]]
    # Cramer
    def det(m):
        return (m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]))
    D = det(A)
    if abs(D) < 1e-12 or n < 3:
        return None
    res = []
    for i in range(3):
        m = [row[:] for row in A]
        for j in range(3):
            m[j][i] = r[j]
        res.append(det(m) / D)
    return res


def check_thing(key, tr, cut, fps, out):
    name = key[1]
    for run0 in runs_of(tr):
        for run in split_at_cuts(run0, cut) if cut else [run0]:
            if len(run) < 3:
                continue
            kind = tr[run[0]]['kind']
            P = [tr[f] for f in run]
            xm = [(p['x'] - P[0]['x']) / p['ppm'] for p in P]      # metres from the first frame
            ym = [(p['y'] - P[0]['y']) / p['ppm'] for p in P]
            step = [math.hypot(xm[i] - xm[i - 1], ym[i] - ym[i - 1]) for i in range(1, len(P))]
            # JUMP
            for i, s in enumerate(step):
                near = [step[j] for j in (i - 2, i - 1, i + 1, i + 2) if 0 <= j < len(step)]
                med = median(near) if near else 0
                if s > 0.25 and s > 3.0 * max(med, 0.02):
                    out.append(('FAIL', 'JUMP', name, run[i + 1], '%s jumps %.2f m in ONE frame (frame %d to %d, %s); the frames beside it move %.2f m' % (name, s, run[i], run[i + 1], tsec(run[i + 1], fps), med)))
            # TURN
            for i in range(1, len(P)):
                if P[i]['rot'] is None or P[i - 1]['rot'] is None:
                    continue
                d = (P[i]['rot'] - P[i - 1]['rot'] + 180) % 360 - 180
                if abs(d) > 40:
                    out.append(('FAIL', 'TURN', name, run[i], '%s turns %.0f degrees in ONE frame (frame %d to %d, %s)' % (name, abs(d), run[i - 1], run[i], tsec(run[i], fps))))
            # THROUGH
            for i, p in enumerate(P):
                if p['floor'] is not None and (p['y'] + p['half'] - p['floor']) / p['ppm'] > 0.04:
                    out.append(('FAIL', 'THROUGH', name, run[i], '%s is %.2f m below the ground (frame %d, %s)' % (name, (p['y'] + p['half'] - p['floor']) / p['ppm'], run[i], tsec(run[i], fps))))
                    break
            if kind in ('falls', 'thrown'):
                # the air: frames that move, up to the first landing (the first frame after which it moves up again or stops)
                vyl = [(ym[i] - ym[i - 1]) * fps for i in range(1, len(P))]
                i0 = next((i for i, v in enumerate(vyl) if abs(v) > 0.15 or step[i] * fps > 0.15), None)
                if i0 is None:
                    continue
                i1 = i0
                while i1 < len(vyl) - 1:
                    nxt = vyl[i1 + 1]
                    if vyl[i1] > 0.3 and nxt < vyl[i1] * 0.35:      # was falling, now it is not: it has landed
                        break
                    i1 += 1
                air = list(range(i0, i1 + 2))                        # indices into P
                jumped = any(s > 0.25 and s > 3.0 * max(median([step[j] for j in (k - 2, k - 1, k + 1, k + 2) if 0 <= j < len(step)] or [0]), 0.02) for k, s in enumerate(step) if i0 <= k <= i1)
                if len(air) >= 5 and not jumped:
                    # it lands BETWEEN two frames: the last step is cut short by the ground. That is not a brake, and
                    # that frame is left out of the gravity fit.
                    vprev = vyl[i1 - 1] if i1 - 1 >= i0 else vyl[i1]
                    cut = vyl[i1] < vprev and len(air) >= 6
                    fa = air[:-1] if cut else air
                    ts = [(k - fa[0]) / fps for k in fa]
                    fit = quad_fit(ts, [ym[k] for k in fa])
                    drop = ym[air[-1]] - min(ym[k] for k in air)
                    if fit and drop > 0.12:
                        acc = 2 * fit[2]
                        ratio = acc / G
                        vpk = max(vyl[i0:i1 + 1])
                        vend = vyl[i1]
                        where = 'frames %d to %d, %s' % (run[air[0]], run[air[-1]], tsec(run[air[0]], fps))
                        if abs(ratio) < 0.25:
                            out.append(('FAIL', 'LINEAR', name, run[air[0]], '%s falls %.2f m at one speed: no gravity curve (%s)' % (name, drop, where)))
                        elif ratio < 0.6:
                            out.append(('FAIL', 'FALL', name, run[air[0]], '%s falls too slowly: %.1f m/s2, %.2f of gravity (%s)' % (name, acc, ratio, where)))
                        elif ratio > 1.6:
                            out.append(('FAIL', 'FALL', name, run[air[0]], '%s falls too fast: %.1f m/s2, %.2f of gravity (%s)' % (name, acc, ratio, where)))
                        else:
                            out.append(('ok', 'FALL', name, run[air[0]], '%s falls %.2f m in %d frames at %.1f m/s2, %.2f of gravity (%s)' % (name, drop, len(air) - 1, acc, ratio, where)))
                        if vend < 0.6 * vpk and vprev < 0.85 * vpk and vpk > 0.8:
                            out.append(('FAIL', 'BRAKE', name, run[air[-1]], '%s slows down before it lands: %.1f m/s at the top speed, %.1f m/s on the last frame (%s)' % (name, vpk, vend, where)))
            if kind in ('pushed', 'rolls'):
                sp = [s * fps for s in step]
                moving = [i for i, v in enumerate(sp) if v > 0.05]
                if moving:
                    a, b = moving[0], moving[-1]
                    heavy = (P[0]['mass'] or 100) >= 80
                    lim = 0.35 if heavy else 1.2
                    if sp[a] > lim:
                        out.append(('FAIL', 'START', name, run[a + 1], '%s is at %.1f m/s on its FIRST moving frame%s (frame %d, %s): a heavy thing starts slowly' % (name, sp[a], ' (%d kg)' % P[0]['mass'] if P[0]['mass'] else '', run[a + 1], tsec(run[a + 1], fps))))
                    if b + 1 < len(sp) and sp[b] > lim:
                        out.append(('FAIL', 'STOP', name, run[b + 1], '%s stops dead from %.1f m/s (frame %d, %s)' % (name, sp[b], run[b + 1], tsec(run[b + 1], fps))))
                    if a != b and sp[a] <= lim:
                        out.append(('ok', 'START', name, run[a + 1], '%s starts at %.2f m/s, top speed %.2f m/s, %d frames of travel' % (name, sp[a], max(sp), b - a + 1)))
                    if kind == 'rolls' and P[0]['radius'] and P[0]['rot'] is not None:
                        dist = abs(xm[-1] - xm[0])
                        turn = 0.0
                        for i in range(1, len(P)):
                            if P[i]['rot'] is not None and P[i - 1]['rot'] is not None:
                                turn += (P[i]['rot'] - P[i - 1]['rot'] + 180) % 360 - 180
                        want = math.degrees(dist / (P[0]['radius'] / P[0]['upm']))
                        if dist > 0.2 and abs(abs(turn) - want) > 0.35 * want:
                            out.append(('FAIL', 'SLIP', name, run[0], '%s rolls %.2f m and turns %.0f degrees; without slipping it turns %.0f' % (name, dist, abs(turn), want)))


def run(path, name=None, only=None, a=None, b=None, quiet=False):
    fps, tracks, camkey = load(path)
    if a is not None or b is not None:
        tracks = {k: {f: v for f, v in tr.items() if (a is None or f >= a) and (b is None or f <= b)} for k, tr in tracks.items()}
        tracks = {k: tr for k, tr in tracks.items() if tr}
    cut = cuts_of(tracks)
    out = []
    for key, tr in sorted(tracks.items()):
        if key[0] == 'person' and only != 'thing':
            check_person(key, tr, tracks, cut, camkey, fps, out)
        if key[0] == 'thing' and only != 'people':
            check_thing(key, tr, cut, fps, out)
    out.sort(key=lambda r: (r[3], r[1]))
    n_p = len([k for k in tracks if k[0] == 'person']); n_t = len([k for k in tracks if k[0] == 'thing'])
    fails = [r for r in out if r[0] == 'FAIL']; warns = [r for r in out if r[0] == 'WARN']
    if not quiet:
        print('MOTION CHECK  %s  (%d people, %d marked things, %d cuts, %d fps)' % (name or path, n_p, n_t, len(cut), fps))
        for r in out:
            print('  %-4s %-7s %s' % (r[0], r[1], r[4]))
        kinds = {}
        for r in fails + warns:
            kinds[r[1]] = kinds.get(r[1], 0) + 1
        print('  RESULT: %s (%d fail, %d warn%s)' % ('FAIL' if fails else 'PASS', len(fails), len(warns), ': ' + ', '.join('%s %d' % kv for kv in sorted(kinds.items())) if kinds else ''))
        if not n_t and only != 'people':
            print('  note: no thing is marked in this video, so falls, throws and pushes of OBJECTS were not measured (<PhysMark>).')
    return {'name': name or path, 'people': n_p, 'things': n_t, 'cuts': len(cut), 'rows': [{'level': r[0], 'kind': r[1], 'who': r[2], 'frame': r[3], 'text': r[4]} for r in out], 'fail': len(fails), 'warn': len(warns)}


# ----------------------------------------------------------------------------------------------------------------- self-test
def _probe(things=None, people=None, n=60, fps=30):
    """a made-up probe: things = {id: (kind, fn(f) -> (x, y, rot), extra)}, people = {seed: fn(f) -> (x, y, walking)}; 100 px = 1 m"""
    frames = {}
    for f in range(n):
        reps = []
        for tid, (kind, fn, extra) in (things or {}).items():
            q = fn(f)
            if q is None:
                continue
            x, y, rot = q
            a = math.radians(rot)
            scr = {'c': [x, y], 'm': [x + 100, y], 'up': [x + math.sin(a) * 25, y - math.cos(a) * 25]}
            if 'floor' in extra:
                scr['floor'] = [x, extra['floor']]
            reps.append({'rid': 't' + tid, 'part': 'thing', 'info': dict({'id': tid, 'kind': kind, 'upm': 400}, **{k: v for k, v in extra.items() if k != 'floor'}), 'scr': scr})
        for seed, fn in (people or {}).items():
            q = fn(f)
            if q is None:
                continue
            x, y, w = q
            reps.append({'rid': 'p%s' % seed, 'part': 'rig', 'info': {'seed': seed, 'robe': '#000', 'walking': w, 'layer': 'all'}, 'scr': {'foot': [x, y], 'neck': [x, y - 107.5]}})
        frames[str(f)] = reps
    return {'fps': fps, 'width': 1080, 'viewport': [1080, 1920], 'frames': frames, 'cams': {}}


def self_test():
    import os
    import tempfile
    ok = True
    g = G * 100 / 900.0                                   # px per frame^2 at 100 px a metre

    def go(name, probe, want_fail, want_kind=None, only=None):
        nonlocal ok
        fd, p = tempfile.mkstemp(suffix='.json'); os.close(fd)
        json.dump(probe, open(p, 'w'))
        r = run(p, quiet=True, only=only)
        os.remove(p)
        kinds = {x['kind'] for x in r['rows'] if x['level'] == 'FAIL'}
        good = (bool(r['fail']) == want_fail) and (want_kind is None or want_kind in kinds)
        print('  %s  %-58s %s' % ('ok  ' if good else 'BAD ', name, 'fails: ' + ', '.join(sorted(kinds)) if kinds else 'no fail'))
        ok = ok and good

    fall = lambda f: (300, min(600, 200 + 0.5 * g * f * f), 0) if f < 40 else (300, 600, 0)
    go('a true fall of 4 m passes', _probe({'a': ('falls', fall, {'floor': 600})}), False)
    typed = lambda f: (300, 200 + 48 * (f / 5) ** 2, 0) if f <= 5 else (300, 580, 0)
    go('a crown that falls 0.5 m in 5 frames and then jumps 3.3 m', _probe({'a': ('falls', typed, {})}), True, 'JUMP')
    lin = lambda f: (300, min(600, 200 + 12 * f), 0)
    go('a fall at one speed', _probe({'a': ('falls', lin, {})}), True, 'LINEAR')
    slow = lambda f: (300, min(600, 200 + 0.5 * g * 0.4 * f * f), 0)
    go('a fall at 0.4 of gravity', _probe({'a': ('falls', slow, {})}), True, 'FALL')
    fast = lambda f: (300, min(600, 200 + 0.5 * g * 2.5 * f * f), 0)
    go('a fall at 2.5 times gravity', _probe({'a': ('falls', fast, {})}), True, 'FALL')
    ease = lambda f: (300, 200 + 400 * (1 - (1 - min(1, f / 14)) ** 2), 0)
    go('a thing that brakes before it lands (ease out)', _probe({'a': ('falls', ease, {})}), True)
    snap = lambda f: (300, 600, 110 if f < 20 else 0)
    go('a bag that turns 110 degrees in one frame', _probe({'a': ('falls', snap, {})}), True, 'TURN')
    deep = lambda f: (300, 640, 0)
    go('a thing 0.4 m under the ground', _probe({'a': ('falls', deep, {'floor': 600})}), True, 'THROUGH')
    full = lambda f: (200 + (0 if f < 10 else min(120, (f - 10) * 6)), 600, 0)
    go('a 350 kg slab at full speed on its first frame', _probe({'a': ('pushed', full, {'mass': 350})}), True, 'START')

    def slowstart(f):
        u = max(0.0, min(1.0, (f - 10) / 40.0))
        return (200 + 120 * (u * u * u * (u * (u * 6 - 15) + 10)), 600, 0)
    go('the same slab with a slow start and a slow stop passes', _probe({'a': ('pushed', slowstart, {'mass': 350})}), False)
    still = lambda f: (700, 900, False)
    glide = lambda f: (200 + 3.0 * f, 900, False)
    go('a man who travels 1.8 m in 2 s without a walk (another stands)', _probe(people={1: glide, 2: still}), True, 'GLIDE', only='people')
    walk = lambda f: (200 + 3.0 * f, 900, True)
    go('the same man with the walk on passes', _probe(people={1: walk, 2: still}), False, only='people')
    up = lambda f: (300, 900 - (0 if f < 20 else 42 * (1 - (1 - min(1, (f - 20) / 5.0)) ** 3)), False)
    go('a king who is up 0.42 m in 5 frames, from full speed', _probe(people={1: up, 2: still}), True, 'SNAP', only='people')

    def up2(f):
        u = max(0.0, min(1.0, (f - 20) / 16.0))
        return (300, 900 - 42 * (u * u * u * (u * (u * 6 - 15) + 10)), False)
    go('the same rise over 16 frames with a soft start passes', _probe(people={1: up2, 2: still}), False, only='people')
    cutp = lambda f: (200, 900, False) if f < 30 else (800, 700, False)
    cutq = lambda f: (700, 900, False) if f < 30 else (300, 500, False)
    go('a cut (everybody is somewhere else) is not a jump', _probe(people={1: cutp, 2: cutq}), False, only='people')
    tele = lambda f: (200, 900, False) if f < 30 else (600, 900, False)
    go('one person jumps 4 m while another stands', _probe(people={1: tele, 2: still}), True, 'JUMP', only='people')
    # two shots lie over each other for 7 frames (a wipe): the same man is drawn twice, small in the old shot and large in the new
    first = lambda f: (200, 900, False) if f < 35 else None
    pr = _probe(people={1: first, 2: lambda f: (700, 900, False) if f < 35 else None})
    for f in range(28, 60):
        pr['frames'][str(f)].append({'rid': 'p1b', 'part': 'rig', 'info': {'seed': 1, 'robe': '#000', 'walking': False, 'layer': 'all'}, 'scr': {'foot': [620, 1500], 'neck': [620, 1240]}})
    go('a man drawn twice while two shots overlap is not a jump', pr, False, only='people')
    print('SELF-TEST: %s' % ('PASS' if ok else 'FAIL'))
    return ok


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('probe', nargs='?')
    ap.add_argument('--name'); ap.add_argument('--json'); ap.add_argument('--only', choices=['thing', 'people'])
    ap.add_argument('--from', dest='a', type=int); ap.add_argument('--to', dest='b', type=int)
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(0 if self_test() else 1)
    if not a.probe:
        ap.error('give a probe file')
    r = run(a.probe, a.name, a.only, a.a, a.b)
    if a.json:
        import os
        os.makedirs(os.path.dirname(os.path.abspath(a.json)), exist_ok=True)      # out/qa/motion/ does not exist on the first video
        json.dump(r, open(a.json, 'w', encoding='utf-8', newline='\n'), indent=1)
    sys.exit(1 if r['fail'] else 0)


if __name__ == '__main__':
    main()
