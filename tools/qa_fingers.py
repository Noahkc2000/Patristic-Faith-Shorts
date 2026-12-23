#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""THE FINGER COUNTER, picture half (Ultra T10, 2026-12-19). Run by tools/qa_fingers.mjs; can be re-run alone:

    python tools/qa_fingers.py out/qa/fingers/<name> [--all-evidence]

For every hand the rig reported (marks.json) it opens the rendered picture and checks, in plain terms:

  HIDDEN    the hand is big enough to read (>= 40 px) but most of the fingers the hand model shows are not skin in the
            picture: a prop, hair, a sleeve or another person is painted over the hand.                          FAIL
  MITTEN    neighbouring fingers that should both show have no dark line between them.                           FAIL
            (some pairs merged, some separate)                                                                   WARN
  CONTACT   the hand is not where the plan promised (contact marks from src/engine/hands/TwoHands.ts).           FAIL
  ALONG     the fingers run ALONG a held shaft instead of across it (< 50 degrees).                              FAIL
  AIM       the grip could not be lined up with the shaft / the fingers could not point where asked (> 14 deg).  WARN
  COVERED   one or two fingers the model shows are covered in the picture.                                       WARN
  UNDER     (note only) the hand lies under the person's other hand, which reads cleanly: nothing to fix.

Hands smaller than 40 px are only checked for HIDDEN (at < 30 px the three outer fingers are drawn as one mass on purpose).
Evidence pictures (each flagged hand, 4x, with the sample points and the lines that were tested) go beside the report.
"""
import json, math, os, sys
from PIL import Image, ImageDraw

MIN_COUNT_PX = 40      # the owner's rule: count the fingers on every hand at least this big
FINGER = ['index', 'middle', 'ring', 'little', 'thumb']   # the hand model's own numbering


def hex_rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def is_skin(px, skin):
    """a lit or shaded skin pixel: every channel is a similar fraction of the skin colour (ink is ~0.1, cloth is off-hue)"""
    r = [px[i] / max(skin[i], 1) for i in range(3)]
    if 0.60 <= min(r): return max(r) <= 1.22 and (max(r) - min(r)) <= 0.17
    # 2026-12-22: a figure inside a light plan is DIMMED (a room at night, a figure away from the lamp) and the flesh look
    # adds a shadow side to every finger: such skin reads 0.40 to 0.60 of its colour with the hue kept. It was counted as
    # "not skin", so plainly visible hands failed as HIDDEN (Nicholas: a palm flat on a table, Santa's open hand). Ink is
    # about 0.1 and a dark robe or bag is off-hue (its channels differ by 0.2 or more), so both still fail here.
    return 0.40 <= min(r) and (max(r) - min(r)) <= 0.12


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    if len(sys.argv) < 2:
        print(__doc__); sys.exit(2)
    d = sys.argv[1]
    all_ev = '--all-evidence' in sys.argv
    data = json.load(open(os.path.join(d, 'marks.json'), encoding='utf-8'))
    findings, rows, evidence = [], [], []
    for shot in data['shots']:
        img = Image.open(os.path.join(d, shot['file'])).convert('RGB')
        W, H = img.size
        k = W / (shot.get('viewport') or [shot['width'], 0])[0]      # picture pixels per layout pixel
        px = img.load()
        P = lambda p: (p[0] * k, p[1] * k)
        get = lambda x, y: px[min(W - 1, max(0, int(round(x)))), min(H - 1, max(0, int(round(y))))]
        rr = max(1, int(round(k * 1.2)))                              # look this far round each sample point
        RNG = range(-rr, rr + 1)
        marks = shot['marks']
        cells = [m for m in marks if m['part'] == 'cell']
        hands = [m for m in marks if m['part'] in ('handl', 'handr') and m.get('op', 1) > 0.5 and 'w' in m['scr']]
        contacts = [m for m in marks if m['part'] == 'contact']
        # Ultra T14: a hand that is out of sight ON PURPOSE (round a person's back, under water, inside a bag) is declared by
        # the scene with an 'unseen' mark (centre c, radius point r); a hand the rig put BEHIND the body says so itself
        unseen = [m for m in marks if m['part'] == 'unseen' and 'c' in m['scr'] and 'r' in m['scr']]
        n_unseen = 0
        recs = []

        def cell_of(p):
            for c in cells:
                a, b = c['scr']['a'], c['scr']['b']
                if a[0] <= p[0] <= b[0] and a[1] <= p[1] <= b[1]:
                    return c
            return None

        for h in hands:
            info, scr = h['info'], h['scr']
            w, x = P(scr['w']), P(scr['x'])
            size = math.hypot(x[0] - w[0], x[1] - w[1])              # hand length in picture pixels
            size_css = size / k                                      # ... and at the video's real size
            cell = cell_of(scr['w'])
            if cells and cell is None:
                continue                                             # outside every cell (clipped away)
            # a hand cut by the edge of the picture (or of its cell on a QA sheet) cannot be judged: skip it
            lim = (cell['scr']['a'] + cell['scr']['b']) if cell else [0, 0, shot['viewport'][0], shot['viewport'][1]]
            inside = lambda q: lim[0] + 2 <= q[0] <= lim[2] - 2 and lim[1] + 2 <= q[1] <= lim[3] - 2
            if not all(inside(q) for q in scr.values()):
                continue
            if info.get('behind'):
                n_unseen += 1
                continue
            _w = scr['w']
            if any(math.hypot(_w[0] - u['scr']['c'][0], _w[1] - u['scr']['c'][1]) <= math.hypot(u['scr']['r'][0] - u['scr']['c'][0], u['scr']['r'][1] - u['scr']['c'][1]) for u in unseen):
                n_unseen += 1
                continue
            skin = hex_rgb(info['skin'])
            where = f"{shot['comp']} f{shot['frame']}" + (f" · {cell['info']['job']} ({cell['info']['size']})" if cell else '') + f" · {'left' if info['side'] < 0 else 'right'} hand ({info['kind']})"
            # where in the picture (frame pixels), so a finding on a sheet of many figures can be found (Ultra T14)
            _cx, _cy = sum(q[0] for q in scr.values()) / len(scr), sum(q[1] for q in scr.values()) / len(scr)
            where += f" at {int(_cx)},{int(_cy)}"
            # --- which fingers show skin
            seen, model = {}, {}
            pts = {}
            for key, q in scr.items():
                if key[0] in 'ab' and key[1:].isdigit():
                    f = int(key[1:])
                    qx, qy = P(q)
                    ok = any(is_skin(get(qx + dx, qy + dy), skin) for dx in RNG for dy in RNG)
                    # a finger that goes BEHIND the held object is allowed to be covered by it
                    if not ok and info.get('held') and f not in (info.get('front') or []):
                        continue
                    model[f] = True
                    pts.setdefault(f, []).append(((qx, qy), ok))
                    seen[f] = seen.get(f, False) or ok
            n_model, n_seen = len(model), sum(1 for v in seen.values() if v)
            # --- lines between neighbouring fingers
            pairs = []
            if size_css >= MIN_COUNT_PX and info.get('detail') != 'far':
                for f in (0, 1, 2):
                    if seen.get(f) and seen.get(f + 1):
                        best = None
                        for (pa, oka) in pts[f]:
                            for (pb, okb) in pts[f + 1]:
                                if not (oka and okb):
                                    continue
                                dist = math.hypot(pb[0] - pa[0], pb[1] - pa[1])
                                if dist < 2.5 * k:
                                    continue
                                n = max(4, int(dist * 2))
                                along = [lum(get(pa[0] + (pb[0] - pa[0]) * i / n, pa[1] + (pb[1] - pa[1]) * i / n)) for i in range(n + 1)]
                                lo, hi = min(along), max(along)
                                # a dark line (shaded skin stays above 0.6) ... OR, on the FLESH look (2026-12-21), a line in a darker
                                # SKIN tone: clearly darker than the lit skin beside it (a finger's own shadow side is about 0.85 of it,
                                # a thin skin-tone line reads 0.5 to 0.75). Measured against the lit skin ON THIS HAND, so a hand in the
                                # figure's shadow is judged the same way as one in the light.
                                sep = lo < 0.56 * lum(skin) or lo < 0.78 * hi
                                if best is None or (sep and not best[2]):
                                    best = (pa, pb, sep)
                        if best:
                            pairs.append((f, best))
            n_sep = sum(1 for _, b in pairs if b[2])
            flags = []
            # a hand AT REST (hanging relaxed, or a loose fist, holding nothing) that is out of sight is behind something: a
            # caption in its band, a person standing nearer, flames. That is staging, not a hand fault: a WARN to look at. A hand
            # that is DOING something (holding, pointing, an open or raised palm, a grip) and cannot be seen stays a FAIL.
            resting = info.get('kind') in ('relaxed', 'fist') and not info.get('held')
            if size_css >= MIN_COUNT_PX and n_model >= 3 and n_seen <= max(1, n_model - 3):
                if resting:
                    flags.append(('WARN', 'COVERED', f'a resting hand is out of sight (the model shows {n_model} fingers, skin on {n_seen}): it is behind something, look at it'))
                else:
                    flags.append(('FAIL', 'HIDDEN', f'the model shows {n_model} fingers, the picture shows skin on {n_seen}: something is painted over this hand'))
            elif size_css >= MIN_COUNT_PX and n_seen < n_model:
                miss = [FINGER[f] for f in sorted(model) if not seen.get(f)]
                flags.append(('WARN', 'COVERED', f"covered in the picture: {', '.join(miss)}"))
            if pairs and n_sep == 0:
                flags.append(('FAIL', 'MITTEN', f'{len(pairs)} neighbouring finger pair(s) show, none has a line between them'))
            elif pairs and n_sep < len(pairs):
                merged = [f'{FINGER[f]}+{FINGER[f + 1]}' for f, b in pairs if not b[2]]
                flags.append(('WARN', 'MITTEN', f"no line between {', '.join(merged)}"))
            if info.get('shaft') and info.get('held') and info.get('across') is not None and info['across'] < 50:
                flags.append(('FAIL', 'ALONG', f"the fingers run along the shaft ({info['across']} degrees; across is 90)"))
            if info.get('aimErr') is not None and info['aimErr'] > 14:
                flags.append(('WARN', 'AIM', f"the wrist could not reach the asked direction (off by {info['aimErr']} degrees): move the hand or the elbow"))
            recs.append({'where': where, 'px': round(size_css, 1), 'detail': info.get('detail'), 'model': n_model, 'seen': n_seen, 'pairs': len(pairs), 'sep': n_sep,
                         'flags': flags, 'w': w, 'x': x, 'size': size, 'pts': pts, 'pl': pairs, 'cell': cell})

        # a hand lying UNDER the person's other hand: its marks fall on the upper hand's skin, so the tests above mean
        # nothing for it. When the hand on top reads cleanly, the lower one is noted, not flagged.
        def seg_d(q, a, b):
            vx, vy = b[0] - a[0], b[1] - a[1]
            u = max(0.0, min(1.0, ((q[0] - a[0]) * vx + (q[1] - a[1]) * vy) / (vx * vx + vy * vy or 1e-9)))
            return math.hypot(q[0] - a[0] - vx * u, q[1] - a[1] - vy * u)
        bad = lambda r: sum(2 if f[0] == 'FAIL' else 1 for f in r['flags'])
        for r in recs:
            if not r['flags']:
                continue
            mine = [q for lst in r['pts'].values() for (q, _) in lst]
            for o in recs:
                if o is r or o['cell'] is not r['cell'] or not mine:
                    continue
                tip = (o['w'][0] + (o['x'][0] - o['w'][0]) * 1.1, o['w'][1] + (o['x'][1] - o['w'][1]) * 1.1)
                inside = sum(1 for q in mine if seg_d(q, o['w'], tip) < 0.5 * o['size'])
                if inside >= 0.4 * len(mine) and bad(o) < bad(r):
                    r['flags'] = [('NOTE', 'UNDER', 'lies under the other hand: ' + '; '.join(f[1].lower() for f in r['flags']))]
                    break
        for r in recs:
            rows.append({kk: r[kk] for kk in ('where', 'px', 'detail', 'model', 'seen', 'pairs', 'sep')} | {'flags': [f[1] for f in r['flags']]})
            for sev, code, msg in r['flags']:
                findings.append((sev, code, r['where'], msg))
            if r['flags'] or all_ev:
                evidence.append((img, r['w'], r['x'], r['pts'], r['pl'], r['where'], [f[0] + ' ' + f[1] for f in r['flags']], k))

        # --- contacts: the hand is where the plan promised
        for c in contacts:
            cp = c['scr'].get('c')
            if not cp or 'tol' not in c['info']:        # contact marks of src/engine/contact (Ultra T15) belong to tools/qa_contact.ts
                continue
            cell = cell_of(cp)
            if cells and cell is None:
                continue
            zoom = cell['info']['zoom'] if cell else 1.0
            side = -1 if c['info']['side'] == 'l' else 1
            cand = [h for h in hands if h['info']['side'] == side and 'h' in h['scr'] and (not cells or cell_of(h['scr']['w']) is cell)]
            if not cand:
                findings.append(('WARN', 'CONTACT', f"{shot['comp']} f{shot['frame']} · {c['info']['job']}", f"no hand found for the contact '{c['info']['name']}'"))
                continue
            dist = min(math.hypot(h['scr']['h'][0] - cp[0], h['scr']['h'][1] - cp[1]) for h in cand) / zoom   # rig units
            tol = c['info']['tol']
            rows.append({'where': f"{shot['comp']} f{shot['frame']} · {c['info']['job']} ({cell['info']['size'] if cell else ''}) · contact: {c['info']['name']}", 'gap': round(dist, 1), 'tol': tol,
                         'flags': ['CONTACT'] if dist > tol else []})
            if dist > tol:
                findings.append(('FAIL', 'CONTACT', f"{shot['comp']} f{shot['frame']} · {c['info']['job']} ({cell['info']['size'] if cell else ''})", f"'{c['info']['name']}': the hand is {dist:.1f} rig units from where the plan put it (allowed {tol})"))

    # --- evidence sheets
    files = []
    T = 300
    for n in range(0, len(evidence), 24):
        chunk = evidence[n:n + 24]
        cols = 4
        sheet = Image.new('RGB', (cols * (T + 8) + 8, ((len(chunk) + cols - 1) // cols) * (T + 46) + 8), '#F4EEDC')
        dr = ImageDraw.Draw(sheet)
        for i, (img, w, x, pts, pairs, where, flags, k) in enumerate(chunk):
            allp = [w, x] + [p for v in pts.values() for (p, _) in v]
            cx, cy = sum(p[0] for p in allp) / len(allp), sum(p[1] for p in allp) / len(allp)
            half = max(26.0, max(max(abs(p[0] - cx), abs(p[1] - cy)) for p in allp) * 1.35)
            box = (cx - half, cy - half, cx + half, cy + half)
            tile = img.crop(tuple(int(v) for v in box)).resize((T, T), Image.NEAREST if half < 40 else Image.LANCZOS)
            td = ImageDraw.Draw(tile)
            sc = T / (2 * half)
            tp = lambda p: ((p[0] - box[0]) * sc, (p[1] - box[1]) * sc)
            for f, (pa, pb, sep) in pairs:
                td.line([tp(pa), tp(pb)], fill='#17A04A' if sep else '#E0281E', width=2)
            for f, lst in pts.items():
                for (p, ok) in lst:
                    q = tp(p)
                    td.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], outline='#17A04A' if ok else '#E0281E', width=2)
            ox, oy = 8 + (i % cols) * (T + 8), 8 + (i // cols) * (T + 46)
            sheet.paste(tile, (ox, oy))
            dr.text((ox, oy + T + 2), where[-52:], fill='#1B1611')
            dr.text((ox, oy + T + 16), ', '.join(flags)[:52] or 'ok', fill='#B0201A' if any(f.startswith('FAIL') for f in flags) else '#8A5A10' if flags else '#2A7A3A')
        fn = os.path.join(d, f'evidence_{n // 24:02d}.png')
        sheet.save(fn); files.append(fn)

    fails = [f for f in findings if f[0] == 'FAIL']
    warns = [f for f in findings if f[0] == 'WARN']
    notes = [f for f in findings if f[0] == 'NOTE']
    hand_rows = [r for r in rows if 'px' in r]
    big = [r for r in hand_rows if r['px'] >= MIN_COUNT_PX]
    con = [r for r in rows if 'gap' in r]
    print(f"\nFINGER COUNTER · {data['name']} · {len(data['shots'])} picture(s)")
    print(f"  hands looked at: {len(hand_rows)}  ({len(big)} are {MIN_COUNT_PX} px or bigger, where every finger must count)")
    if big:
        print(f"  finger pairs with a line between them: {sum(r['sep'] for r in big)} of {sum(r['pairs'] for r in big)}")
        print(f"  fingers the model shows that are skin in the picture: {sum(r['seen'] for r in big)} of {sum(r['model'] for r in big)}")
    if con:
        print(f"  contacts kept: {sum(1 for r in con if not r['flags'])} of {len(con)}  (worst gap {max(r['gap'] for r in con)} rig units)")
    for sev, lst in (('FAIL', fails), ('WARN', warns), ('note', notes)):
        for (_, code, where, msg) in lst:
            print(f"  {sev} {code:8s} {where}: {msg}")
    json.dump({'name': data['name'], 'fails': len(fails), 'warns': len(warns), 'findings': findings, 'rows': rows}, open(os.path.join(d, 'report.json'), 'w', encoding='utf-8'), indent=1)
    if files:
        print('  evidence: ' + ', '.join(files))
    print(f"  RESULT: {'FAIL' if fails else 'PASS'}  ({len(fails)} fail, {len(warns)} warn)\n")
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
