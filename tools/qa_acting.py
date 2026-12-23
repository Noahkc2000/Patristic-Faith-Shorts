#!/usr/bin/env python3
"""ACTING AND STAGING SHARE: how much of a video is "a person standing and facing the lens" (owner 2026-12-21).

Why it exists. The rig audit (tools/qa_rig.mjs) finds a WRONG arm. Nothing counted a DULL one. Read from frame sheets on
2026-12-21, Cana v5 had the main figure standing front-on with clasped hands in about a third of the frames, and most shots
of both newest videos were one person, centred, at eye level. Every rule against that was already written (shot-design,
body-language, the 8 rules of the pro-channel audit); none was measured, so it kept happening.

It reads the probe the rig audit already makes (GL=angle node tools/probe_scene.mjs <Comp> --every 3) and prints, per shot,
who the main person is and what they do, then three shares for the whole video:

  A1 IDLE HANDS     the main person's hands hold nothing and hardly move for the whole shot        WARN over 40 % of screen time
  A2 CLASPED        both hands together at the waist, holding nothing (the "choir" pose)          WARN in more than 1 shot
  A3 SCHOOL PHOTO   one person, centred, facing the lens, level camera                            WARN over 1/3 of the shots
  A4 FRONT-ON       share of screen time the main person faces the lens square-on (no turn)         info

  python tools/qa_acting.py out/qa/<Comp>_probe.json [--say] [--json]
  python tools/qa_acting.py --self-test

These are CRAFT standards (what makes limited animation look directed, see docs/research/2026-12-21_GREAT_STORY_ANIMATION.md).
They are not proven to hold viewers on our channel, so every row is a WARN, never a FAIL. A WARN can be right for the story:
a still, front-on holy figure is the correct choice for a solemn line. The point is the SHARE.
"""
import argparse, json, math, sys
from collections import Counter, defaultdict

IDLE_MOVE = 26        # rig units a hand may drift over a whole shot and still be "doing nothing" (breathing, sway)
CLASP_GAP = 80        # rig units between the two hands that reads as hands together
BELT = (-345, -170)   # rig-local height band of the waist (shoulders are near -405, a hanging hand near -226)
CENTRE = 170          # px from the middle of the 1080 frame that still reads as "centred"
SQUARE = 0.25         # |turn| under this still reads as facing the lens (the BODY always faces it until `yaw` is approved)
LEVEL = 7.0           # degrees of camera tilt that still reads as eye level
A1_WARN, A2_WARN, A3_WARN = 0.40, 1, 1 / 3


def rigs_of(frame):
    out = defaultdict(dict)
    for x in frame:
        out[x['rid']][x['part']] = x
    return out


def head_size(r):
    h = r.get('head')
    if not h or not h.get('scr'):
        return 0.0
    c, e = h['scr'].get('c'), h['scr'].get('r')
    return math.hypot(e[0] - c[0], e[1] - c[1]) if c and e else 0.0


def in_frame(r, w, hgt):
    c = r['head']['scr']['c']
    return -40 < c[0] < w + 40 and -40 < c[1] < hgt + 40


def cam_tilt(cams, key):
    recs = cams.get(key) or []
    if not recs:
        return None
    rec = max(recs, key=lambda q: len(q.get('chars') or []))
    p, t = rec['cam']['pos'], rec['cam']['target']
    hor = math.hypot(t[0] - p[0], t[2] - p[2])
    return math.degrees(math.atan2(t[1] - p[1], max(1e-6, hor))), p


def analyse(D):
    w, hgt = D.get('viewport', [1080, 1920])
    fps, every = D.get('fps', 30), D.get('every', 3)
    keys = sorted(D['frames'].keys(), key=int)
    cams = D.get('cams') or {}
    rows = []
    for k in keys:
        rg = {rid: r for rid, r in rigs_of(D['frames'][k]).items() if 'head' in r and 'rig' in r and head_size(r) > 0 and in_frame(r, w, hgt)}
        if not rg:
            rows.append(dict(f=int(k), main=None))
            continue
        sizes = sorted(((head_size(r), rid) for rid, r in rg.items()), reverse=True)
        big, rid = sizes[0]
        r = rg[rid]
        info, loc = r['rig'].get('info') or {}, r['rig'].get('local') or {}
        hl, hr = loc.get('HL'), loc.get('HR')
        ct = cam_tilt(cams, k)
        rows.append(dict(f=int(k), main=rid, size=big, cx=r['head']['scr']['c'][0], cy=r['head']['scr']['c'][1],
                         turn=float(info.get('turn') or 0), back=bool(info.get('back')), hl=hl, hr=hr,
                         hold=bool(info.get('holdL') or info.get('holdR')), walking=bool(info.get('walking')),
                         pose=info.get('pose'), layer=info.get('layer'),
                         others=sum(1 for s, _ in sizes[1:] if s > 0.45 * big), tilt=ct[0] if ct else None, cam=ct[1] if ct else None))
    # ---- cuts: the main person changes, or their head jumps in place or size, or the camera jumps ----
    cuts = [0]
    for i in range(1, len(rows)):
        a, b = rows[i - 1], rows[i]
        if b['f'] - a['f'] > every * 2:
            cuts.append(i)
            continue
        if (a['main'] is None) != (b['main'] is None):
            cuts.append(i)
            continue
        if a['main'] is None:
            continue
        jump = abs(b['cx'] - a['cx']) > 150 or abs(b['cy'] - a['cy']) > 150 or not (0.8 < b['size'] / max(1e-6, a['size']) < 1.25)
        camj = a['cam'] and b['cam'] and math.dist(a['cam'], b['cam']) > 0.6
        if a['main'] != b['main'] and (jump or camj):
            cuts.append(i)
        elif jump and (camj or a['cam'] is None):
            cuts.append(i)
    cuts.append(len(rows))
    shots = []
    for c in range(len(cuts) - 1):
        seg = [r for r in rows[cuts[c]:cuts[c + 1]]]
        if not seg:
            continue
        t0, t1 = seg[0]['f'] / fps, (seg[-1]['f'] + every) / fps
        ppl = [r for r in seg if r['main'] is not None]
        if len(ppl) < max(2, len(seg) // 3) or (t1 - t0) < 0.35:
            shots.append(dict(t0=t0, t1=t1, main=None))
            continue
        who = Counter(r['main'] for r in ppl).most_common(1)[0][0]
        me = [r for r in ppl if r['main'] == who]
        hands = [(r['hl'], r['hr']) for r in me if r['hl'] and r['hr']]

        def spread(ix):
            xs = [h[ix][0] for h in hands]
            ys = [h[ix][1] for h in hands]
            return math.hypot(max(xs) - min(xs), max(ys) - min(ys)) if hands else 0.0

        move = max(spread(0), spread(1))
        held = any(r['hold'] for r in me)
        walking = sum(r['walking'] for r in me) > len(me) / 2
        idle = bool(hands) and move < IDLE_MOVE and not held and not walking
        clasp = 0
        for hl, hr in hands:
            if math.hypot(hl[0] - hr[0], hl[1] - hr[1]) < CLASP_GAP and BELT[0] < (hl[1] + hr[1]) / 2 < BELT[1]:
                clasp += 1
        # two hands together AROUND A THING are a hold (a bag in two cupped palms, a bowl, a scroll), not the choir pose
        clasped = bool(hands) and clasp > 0.6 * len(hands) and not held
        square = sum(1 for r in me if abs(r['turn']) < SQUARE and not r['back']) / len(me)
        centred = sum(1 for r in me if abs(r['cx'] - w / 2) < CENTRE) / len(me)
        tilts = [abs(r['tilt']) for r in me if r['tilt'] is not None]
        level = (sum(tilts) / len(tilts) < LEVEL) if tilts else True
        alone = sum(r['others'] for r in me) / len(me) < 0.5
        school = square > 0.7 and centred > 0.7 and level and alone
        shots.append(dict(t0=t0, t1=t1, main=who, idle=idle, clasped=clasped, school=school, square=square, centred=centred,
                          level=level, alone=alone, move=move, held=held, walking=walking,
                          tilt=(sum(tilts) / len(tilts)) if tilts else None))
    return shots


def verdict(shots):
    ppl = [s for s in shots if s['main'] is not None]
    tot = sum(s['t1'] - s['t0'] for s in ppl) or 1e-9
    idle_t = sum(s['t1'] - s['t0'] for s in ppl if s['idle']) / tot
    clasped = [s for s in ppl if s['clasped']]
    school = [s for s in ppl if s['school']]
    front_t = sum((s['t1'] - s['t0']) * s['square'] for s in ppl) / tot
    n = max(1, len(ppl))
    rows = [
        ('A1', 'idle hands (share of screen time)', f'{idle_t * 100:.0f} %', 'WARN' if idle_t > A1_WARN else 'PASS',
         'give the main person a job for the hands in more shots: holding, pointing, reaching, counting, working the thing the line is about'),
        ('A2', 'shots with hands clasped at the waist', f'{len(clasped)}', 'WARN' if len(clasped) > A2_WARN else 'PASS',
         'the clasped-hands pose in one shot at most; elsewhere one hand acts and the other rests a different way (never twins)'),
        ('A3', 'school-photo shots (one person, centred, front-on, level)', f'{len(school)} of {n}', 'WARN' if len(school) / n > A3_WARN else 'PASS',
         'at most a third: use a low or high angle, an over-the-shoulder, a close insert, or two people in depth for the rest'),
        ('A4', 'front-on share of screen time', f'{front_t * 100:.0f} %', 'INFO', ''),
    ]
    return rows, dict(idle_share=idle_t, clasped=len(clasped), school=len(school), shots=n, front_share=front_t)


def self_test():
    def fr(f, cx, turn, hl, hr, hold=False, tilt_y=1.5, size=200, rid='r1', others=()):
        parts = [dict(rid=rid, part='head', scr=dict(c=[cx, 600], r=[cx + size, 600]), local={}),
                 dict(rid=rid, part='rig', info=dict(turn=turn, back=False, holdL=hold, holdR=False, walking=False, pose='idle', layer='all'),
                      scr={}, local=dict(HL=hl, HR=hr))]
        for j, ox in enumerate(others):
            parts += [dict(rid=f'o{j}', part='head', scr=dict(c=[ox, 600], r=[ox + size * 0.8, 600]), local={}),
                      dict(rid=f'o{j}', part='rig', info=dict(turn=0.3, back=False), scr={}, local=dict(HL=[-92, -226], HR=[92, -226]))]
        return parts, dict(cam=dict(pos=[0, 1.5, 4], target=[0, tilt_y, 0], fov=30), chars=[])

    def video(spec):
        frames, cams = {}, {}
        f = 0
        for (n, kw) in spec:
            for i in range(n):
                k = dict(kw)
                if callable(k.get('hl')):
                    k['hl'] = k['hl'](i)
                p, c = fr(f, **k)
                frames[str(f)], cams[str(f)] = p, [c]
                f += 3
            f += 30                                      # a gap = a cut
        return dict(frames=frames, cams=cams, fps=30, every=3, viewport=[1080, 1920])

    rest = dict(hl=[-92, -226], hr=[92, -226])
    clasp = dict(hl=[-20, -250], hr=[22, -252])
    cases = [
        ('a school photo with clasped hands, three times', video([(20, dict(cx=540, turn=0, **clasp))] * 3), dict(A1='WARN', A2='WARN', A3='WARN')),
        ('a turned person who reaches, off centre', video([(20, dict(cx=300, turn=0.4, hl=lambda i: [-92 - i * 6, -226 - i * 8], hr=[92, -226]))] * 3),
         dict(A1='PASS', A2='PASS', A3='PASS')),
        ('front-on but holding a thing, low camera', video([(20, dict(cx=540, turn=0, hold=True, tilt_y=2.6, **rest))] * 3), dict(A1='PASS', A2='PASS', A3='PASS')),
        ('two hands together under a thing they hold, three times', video([(20, dict(cx=300, turn=0.3, hold=True, **clasp))] * 3), dict(A1='PASS', A2='PASS')),
        ('two people in depth', video([(20, dict(cx=540, turn=0, others=(820,), **rest))] * 3), dict(A1='WARN', A2='PASS', A3='PASS')),
    ]
    bad = 0
    for name, D, want in cases:
        rows, _ = verdict(analyse(D))
        got = {r[0]: r[3] for r in rows}
        ok = all(got[k] == v for k, v in want.items())
        bad += not ok
        print(f"  {'ok  ' if ok else 'BAD '} {name:<48} " + ' '.join(f'{k}={got[k]}' for k in want))
    print(f"\n  {'PASS' if not bad else 'FAIL'}: {len(cases) - bad} of {len(cases)} planted cases")
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('probe', nargs='?')
    ap.add_argument('--say', action='store_true', help='list every shot')
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    if not a.probe:
        ap.error('give out/qa/<Comp>_probe.json')
    D = json.load(open(a.probe, encoding='utf-8'))
    shots = analyse(D)
    rows, nums = verdict(shots)
    if a.json:
        print(json.dumps(nums))
        return
    print(f"\nACTING AND STAGING SHARE: {a.probe}")
    if a.say:
        for s in shots:
            if s['main'] is None:
                print(f"   {s['t0']:5.1f}-{s['t1']:5.1f} s  (no person leads this shot)")
                continue
            tags = [t for t, on in (('IDLE', s['idle']), ('CLASPED', s['clasped']), ('SCHOOL', s['school'])) if on]
            print(f"   {s['t0']:5.1f}-{s['t1']:5.1f} s  {s['main']:<5} hands move {s['move']:5.0f}  front {s['square'] * 100:3.0f} %  centred {s['centred'] * 100:3.0f} %"
                  f"  tilt {'-' if s['tilt'] is None else format(s['tilt'], '.0f')}  {' '.join(tags)}")
    for c in rows:
        print(f'  {c[0]:<3} {c[3]:<4} {c[1]:<56} {c[2]:>9}   {"" if c[3] in ("PASS", "INFO") else "-> " + c[4]}')
    warns = sum(c[3] == 'WARN' for c in rows)
    print(f"\n  {'WARN' if warns else 'PASS'}: {nums['shots']} shots led by a person. A WARN can be right for the story; the point is the share.")
    sys.exit(0)


if __name__ == '__main__':
    main()
