#!/usr/bin/env python
"""MOUTH CHECK (stage 3, 2026-12-25): do the mouths land on the sounds?

It reads an EVERY-FRAME rig probe of a draft (what each mouth really did, frame by frame) and the mouth track of the voice
(`tools/mouth_track.py`: every sound with its time, and the loudness), and measures, for every person whose mouth moves:

  LAG      how many frames the mouth runs behind (+) or ahead (-) of the sounds, and how well it follows them (r, 0 to 1)
  ONSET    the frame the mouth first opens against the first sound of the line
  END      the frame the mouth is shut again against the end of the last sound
  M B P    on how many of these sounds the lips are really shut on their frame
  PAUSES   frames the mouth stays open inside a pause of the line
  FLICKER  shapes that last one frame
  SILENT   frames a mouth talks while no word is heard (and, on the new rig path, while it is not that person's line)

  GL=angle node tools/probe_scene.mjs <Comp> --every 1 --out out/qa/<Comp>_e1_probe.json
  python tools/mouth_track.py <voice> src/data/<name>_words.json --out src/data/<name>_phones.json
  python tools/qa_mouth.py out/qa/<Comp>_e1_probe.json --phones src/data/<name>_phones.json [--name <video>] [--strict]
                           [--offset 0] [--json out.json] [--strip out.png --video draft.mp4]
  python tools/qa_mouth.py --self-test

--offset   seconds: the probe's frame 0 is this time of the recording (a test clip that plays one line of a longer file).
--strict   exit 1 on FAIL (use it on every new draft). Without it the tool only measures (finished videos).
--strip    also write the picture strip of every line: each frame with the sound under it (needs --video = the draft's mp4).

WHAT PASSES (a new draft; where each number comes from: docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_RESEARCH.md):
  lag between -3 and +1 frames with r 0.45 or more (a late mouth is noticed at 45 ms = 1.4 frames, an early one at 125 ms);
  first opening at most 3.75 frames before and 1.5 frames after the first sound; shut again no earlier than 2 frames before
  the last sound ends and no later than 5 frames after; lips shut on 9 of 10 M B P; no pause of 0.25 s or more kept open (and
  shut at least once in one of 0.16 s); no flicker; no mouth that talks in silence or outside its own line.
  Words that mouth_track.py could not time ("spread") are named: for them the check measures against a guess.
A PASS says the mouth follows the sounds. It does not say the mouth LOOKS right: open the strip and look."""
import argparse, json, math, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHAPES = json.load(open(os.path.join(HERE, '..', 'src', 'data', 'mouth_shapes.json'), encoding='utf-8'))
SND, STRESS = SHAPES['sounds'], SHAPES['stress']
# how open each drawn Rhubarb letter is (0..1), the rig's own ellipse heights; X and A are shut, P is parted lips
VIS_OPEN = {'X': 0.0, 'A': 0.0, 'P': 0.22, 'G': 0.3, 'B': 0.35, 'F': 0.5, 'E': 0.75, 'H': 0.6, 'C': 0.65, 'D': 1.0}
SHUT_AT = 0.08


def base(p): return p.rstrip('012')
def is_shut(p): return bool(SND.get(base(p), {}).get('shut'))
def is_tuck(p): return SND.get(base(p), {}).get('tuck', 0) >= 0.5          # F V: the lip is on the teeth, the mouth hardly opens
def is_vowel(p): return p[-1:] in '012'


def jaw_of(p: str, u: float) -> float:
    """the jaw target of sound p at share u (0..1) of its length"""
    s = SND.get(base(p))
    if not s: return 0.2
    j = s['jaw']
    if 'to' in s and u > 0.6: j = j + (SND[s['to']]['jaw'] - j) * ((u - 0.6) / 0.4)
    return j * (STRESS.get(p[-1], 1.0) if is_vowel(p) else 1.0)


class Track:
    def __init__(self, d: dict, offset=0.0):
        self.words = d['words']; self.offset = offset
        self.ph = [(p[0], p[1] - offset, p[2] - offset, wi) for wi, w in enumerate(d['words']) for p in w['ph']]
        self.loud = d.get('loud')

    def expected(self, t: float) -> float:
        """how open the mouth should be at time t (0..1), from the sounds alone; a gap under 0.12 s is bridged"""
        prev = nxt = None
        for p in self.ph:
            if p[1] <= t < p[2]: return jaw_of(p[0], (t - p[1]) / max(1e-6, p[2] - p[1]))
            if p[2] <= t: prev = p
            elif nxt is None and p[1] > t: nxt = p
        if prev and nxt and nxt[1] - prev[2] < 0.12:
            u = (t - prev[2]) / max(1e-6, nxt[1] - prev[2]); return jaw_of(prev[0], 1) * (1 - u) + jaw_of(nxt[0], 0) * u
        return 0.0

    def sound_at(self, t: float) -> str:
        for p in self.ph:
            if p[1] <= t < p[2]: return p[0]
        return ''

    def loud_at(self, t: float) -> int:
        L = self.loud
        if not L: return -1
        i = int(round((t + self.offset - L['t0']) / L['dt']))
        return L['v'][i] if 0 <= i < len(L['v']) else 0

    def words_in(self, a: float, b: float, sound=False) -> list:
        """the words of the line a mouth speaks between a and b. Quotation marks in the captions mark a line exactly: words
        before an opening mark or after a closing mark belong to the narrator and are left out.
        sound=True: a and b are exact (the rig said when its line runs), so a word is in when its whole SOUND is."""
        if sound: return [i for i, w in enumerate(self.words) if w['ph'] and a <= w['ph'][0][1] - self.offset and w['ph'][-1][2] - self.offset <= b]
        mid = lambda w: (w['s'] + w['e']) / 2
        got = [i for i, w in enumerate(self.words) if w['ph'] and a <= mid(w) - self.offset <= b]
        opens = [k for k, i in enumerate(got) if self.words[i]['w'].lstrip("'([").startswith(('"', '\u201c'))]
        if opens and opens[0] > 0 and opens[0] <= 2: got = got[opens[0]:]
        closes = [k for k, i in enumerate(got) if self.words[i]['w'].rstrip('.,!?;:').endswith(('"', '\u201d')) or self.words[i]['w'].endswith(('"', '\u201d'))]
        if closes and closes[-1] < len(got) - 1 and len(got) - 1 - closes[-1] <= 2: got = got[:closes[-1] + 1]
        return got


HEADS: dict = {}          # person -> frame -> (centre x, centre y, half width, bottom y) on the screen: where the strip looks


def read_probe(path: str):
    d = json.load(open(path, encoding='utf-8'))
    fps = d.get('fps', 30)
    people = {}
    HEADS.clear(); HEADS['_view'] = (d.get('viewport') or [d.get('width', 1080)])[0]
    for f, reps in d['frames'].items():
        f = int(f)
        whose = {r.get('rid'): f"seed {(r.get('info') or {}).get('seed')} robe {(r.get('info') or {}).get('robe')}" for r in reps if r.get('part') == 'rig'}
        for r in reps:
            if r.get('part') == 'head' and r.get('rid') in whose and r.get('scr'):
                q = r['scr']
                if all(k in q for k in ('c', 'r', 'b')):
                    HEADS.setdefault(whose[r['rid']], {})[f] = (q['c'][0], q['c'][1], abs(q['r'][0] - q['c'][0]), q['b'][1])
        for r in reps:
            if r.get('part') != 'rig': continue
            i = r.get('info') or {}
            key = f"seed {i.get('seed')} robe {i.get('robe')}"
            vis, m, mo = i.get('vis'), i.get('m') or [0, 0, 0, 0], i.get('mo') or 0
            if isinstance(vis, str) and i.get('says') is None:
                op = VIS_OPEN.get(vis, 0.35); letter = vis
            else:
                op = max(0.0, m[2]) / 19.0 + mo * 20 / 19.0; letter = None
                if (i.get('mp') or 0) > 0.5: op = min(op, 0.02)
            st = {'open': op, 'vis': letter, 'says': i.get('says'), 'hide': bool(i.get('back')) or i.get('layer') == 'body'}
            cur = people.setdefault(key, {}).get(f)
            if cur is None or st['open'] > cur['open'] or (st['vis'] and not cur['vis']): people[key][f] = st
    return fps, people, d


def corr(a: list, b: list) -> float:
    n = len(a)
    if n < 4: return 0.0
    ma, mb = sum(a) / n, sum(b) / n
    va = sum((x - ma) ** 2 for x in a); vb = sum((y - mb) ** 2 for y in b)
    if va < 1e-9 or vb < 1e-9: return 0.0
    return sum((x - ma) * (y - mb) for x, y in zip(a, b)) / math.sqrt(va * vb)


def stretches(ser: dict) -> list:
    """the runs of frames in which this mouth TALKS: [first frame, last frame]"""
    fs = sorted(ser)
    if any(ser[f]['says'] is not None for f in fs):
        act = [f for f in fs if ser[f]['says']]
    else:
        act = []
        for f in fs:
            s, p = ser[f], ser.get(f - 1)
            if s['vis'] is not None: on = s['vis'] != 'X'
            else: on = p is not None and abs(s['open'] - p['open']) > 0.03 and max(s['open'], p['open']) > 0.05
            if on: act.append(f)
    runs = []
    for f in act:
        # one line: a gap of 12 frames or less, or a mouth that stays OPEN across the gap (held open in a pause)
        if runs and (f - runs[-1][1] <= 12 or (f - runs[-1][1] <= 45 and all(ser[g]['open'] > 0.12 for g in range(runs[-1][1], f) if g in ser))): runs[-1][1] = f
        else: runs.append([f, f])
    out = []
    for a, b in runs:
        d = [ser[f]['open'] for f in range(a - 1, b + 1) if f in ser]
        if any(ser[f]['vis'] or ser[f]['says'] for f in range(a, b + 1) if f in ser): out.append([a, b]); continue
        turns, last = 0, 0
        for i in range(1, len(d)):
            dv = d[i] - d[i - 1]
            if abs(dv) < 0.02: continue
            sg = 1 if dv > 0 else -1
            if last and sg != last: turns += 1
            last = sg
        if b - a >= 8 and turns >= 3: out.append([a, b])              # a face that only changes its look once is not talking
    return out


def measure(ser: dict, a: int, b: int, T: Track, fps: int) -> dict:
    D = lambda f: ser[f]['open'] if f in ser else None
    # a rig that plays a mouth track says so on every frame (`says`), from flagBefore before its first sound to flagAfter
    # after its last: then the line is known exactly. A mouth drawn any other way: the caption words around its moving.
    flagged = all(ser[f]['says'] for f in (a, b) if f in ser) and ser[a]['says'] is not None
    TMG = SHAPES['timing']
    # the flag starts on the first frame at or after (first sound - lead - flagBefore) and ends on the last frame at or before
    # (last sound - lead + flagAfter): so the line's first sound starts after `lo` and its last sound ends before `hi`
    lo = a / fps + TMG.get('flagBefore', 0.15) - 1 / fps - 0.01
    hi = b / fps - TMG.get('flagAfter', 0.3) + 1 / fps + 2 * TMG.get('lead', 0.025) + 0.01
    wi = T.words_in(lo, hi, True) if flagged else T.words_in((a - 8) / fps, (b + 8) / fps)
    line = ' '.join(T.words[i]['w'] for i in wi)
    res = {'frames': [a, b], 'words': line, 'n_words': len(wi)}
    if not wi:
        res['silent_frames'] = b - a + 1; return res
    # the rig's own line may be SHORTER than the quote that is heard (its first or last word left out): the words of the
    # same quotation that are heard while this person is in the picture and that the line does not hold
    res['quote_missing'] = []; res['narrator_words'] = []
    res['untimed'] = [T.words[i]['w'] for i in wi if T.words[i].get('src') == 'spread']      # times that are a guess
    if flagged:
        for i0, i1 in quoted_spans(T):
            if i1 < wi[0] or i0 > wi[-1]: continue
            # ... and the other way round: the line runs on into the narrator's words after (or before) the quotation
            res['narrator_words'] += [T.words[i]['w'] for i in wi if (i < i0 or i > i1) and not any(a2 <= i <= b2 for a2, b2 in quoted_spans(T))]
            for i in list(range(i0, wi[0])) + list(range(wi[-1] + 1, i1 + 1)):
                w = T.words[i]
                if not w['ph']: continue
                fa, fb = int((w['ph'][0][1] - T.offset) * fps), int((w['ph'][-1][2] - T.offset) * fps)
                if sum(1 for f in range(fa, fb + 1) if f in ser) >= 0.5 * (fb - fa + 1): res['quote_missing'].append(w['w'])
    ph = [p for p in T.ph if p[3] in wi]
    # ---- lag and fit
    fr = [f for f in range(a - 6, b + 7) if f in ser]
    d = [ser[f]['open'] for f in fr]
    best = (-9.0, 0.0)
    r0 = 0.0
    for q in range(-20, 21):
        tau = q / 4.0                                                   # frames; + = the drawn mouth is LATE
        e = [T.expected((f + 0.5 - tau) / fps) for f in fr]
        r = corr(d, e)
        if q == 0: r0 = r
        if r > best[0]: best = (r, tau)
    res.update({'r0': round(r0, 2), 'r': round(best[0], 2), 'lag': best[1]})
    # ---- onset and end
    opens = [f for f in range(a, b + 1) if f in ser and ser[f]['open'] > SHUT_AT]
    # the first and the last sound that OPEN the mouth: not M B P (shut) and not F V (the lip on the teeth)
    first = next((p for p in ph if not is_shut(p[0]) and not is_tuck(p[0])), ph[0]); last = next((p for p in reversed(ph) if not is_shut(p[0]) and not is_tuck(p[0])), ph[-1])
    if opens:
        f0, f1 = opens[0], opens[-1]
        cut_in = (f0 - 1) not in ser or (a - 1) not in ser and f0 == a and ser[a]['open'] > 0.3
        cut_out = (f1 + 1) not in ser
        res['onset'] = None if cut_in else round(f0 - first[1] * fps, 1)
        res['end'] = None if cut_out else round((f1 + 1) - last[2] * fps, 1)
        res['cut'] = ('in ' if cut_in else '') + ('out' if cut_out else '')
    # ---- M B P
    shut = [p for p in ph if is_shut(p[0])]
    hit, two, miss = 0, 0, []
    for p in shut:
        fa, fb = int(math.floor((p[1] - 0.034) * fps)), int(math.floor(p[2] * fps))
        seen = [f for f in range(fa, fb + 1) if f in ser]
        if not seen: continue
        n = sum(1 for f in seen if ser[f]['open'] <= SHUT_AT)
        hit += n >= 1; two += n >= 2
        if n < 1: miss.append(f"{base(p[0])} in \"{T.words[p[3]]['w']}\" f{int(p[1] * fps)}")
    res.update({'mbp': len([p for p in shut if any(f in ser for f in range(int((p[1] - 0.034) * fps), int(p[2] * fps) + 1))]), 'mbp_shut': hit, 'mbp_two': two, 'mbp_missed': miss})
    # ---- pauses inside the line
    po, pn, kept = 0, 0, []
    for p, q in zip(ph, ph[1:]):
        gap = q[1] - p[2]
        if 0.16 <= gap < 0.25 and not is_shut(q[0]):
            # a short pause (5 to 7 frames): the mouth comes shut at least once in it (a blind reviewer saw the first
            # version stay parted through such pauses)
            mid = [ser[f]['open'] for f in range(int(math.ceil(p[2] * fps)), int(math.floor(q[1] * fps))) if f in ser]
            if mid and min(mid) > 0.12: kept.append(f"never shut in the short pause after \"{T.words[p[3]]['w']}\" ({gap:.2f} s)")
        if gap < 0.25: continue
        fa, fb = int(math.ceil((p[2] + 0.1) * fps)), int(math.floor((q[1] - 0.1) * fps)) - 1
        inside = [f for f in range(fa, fb + 1) if f in ser]
        o = sum(1 for f in inside if ser[f]['open'] > 0.12)
        pn += len(inside); po += o
        if inside and o > len(inside) / 2: kept.append(f"after \"{T.words[p[3]]['w']}\" ({gap:.2f} s)")
    res.update({'pause_frames': pn, 'pause_open': po, 'pauses_kept_open': kept})
    # ---- flicker: a shape that lasts one frame
    fl = []
    seq = [(f, ser[f]) for f in range(a, b + 1) if f in ser]
    for k in range(1, len(seq) - 1):
        (fp, p), (f, s), (fn, n) = seq[k - 1], seq[k], seq[k + 1]
        if fn - fp != 2: continue
        if s['vis'] is not None:
            if s['vis'] != p['vis'] and s['vis'] != n['vis'] and not (s['vis'] in 'AX' and is_shut(T.sound_at((f + 0.5) / fps) or 'x')): fl.append(f)
        else:
            up = s['open'] - p['open'], s['open'] - n['open']
            if (up[0] > 0.15 and up[1] > 0.15) or (up[0] < -0.15 and up[1] < -0.15 and not any(is_shut(T.sound_at((f + k2) / fps) or 'x') for k2 in (0, 0.5, 1))): fl.append(f)
    res['flicker'] = fl
    # ---- stressed vowels that the mouth opens for
    top = max(d) if d else 0
    sv = [p for p in ph if p[0].endswith('1') and SND.get(base(p[0]), {}).get('jaw', 0) >= 0.5]
    hv = 0
    for p in sv:
        seen = [ser[f]['open'] for f in range(int((p[1] - 0.05) * fps), int(p[2] * fps) + 1) if f in ser]
        hv += bool(seen) and max(seen) >= 0.45 * top
    res.update({'vowels': len(sv), 'vowels_open': hv})
    # ---- frames inside the stretch with no word near (the mouth talks on in silence)
    res['silent_frames'] = sum(1 for f in range(a, b + 1) if f in ser and ser[f]['open'] > 0.12 and not any(p[1] - 0.2 <= (f + 0.5) / fps <= p[2] + 0.3 for p in T.ph))
    return res


def verdict(m: dict) -> list:
    bad = []
    if m.get('n_words', 0) == 0: return [f"the mouth moves for {m.get('silent_frames', 0)} frames while no word is heard"]
    if m['r'] < 0.45: bad.append(f"the mouth does not follow the sounds (r {m['r']:.2f}, 0.45 needed)")
    elif m['lag'] > 1.0: bad.append(f"the mouth is {m['lag']:.2f} frames LATE (1 at most)")
    elif m['lag'] < -3.0: bad.append(f"the mouth is {-m['lag']:.2f} frames early (3 at most)")
    if m.get('onset') is not None and m['onset'] > 1.5: bad.append(f"opens {m['onset']:.1f} frames after the first sound")
    if m.get('end') is not None and m['end'] < -2: bad.append(f"shut {-m['end']:.1f} frames before the last sound ends")
    if m.get('onset') is not None and m['onset'] < -3.75: bad.append(f"opens {-m['onset']:.1f} frames BEFORE the first sound (3.75 at most: 125 ms early is noticed)")
    if m.get('end') is not None and m['end'] > 5: bad.append(f"still open {m['end']:.1f} frames after the last sound (5 at most)")
    if m['mbp'] and m['mbp_shut'] < math.ceil(0.9 * m['mbp']): bad.append(f"lips shut on only {m['mbp_shut']} of {m['mbp']} M B P ({'; '.join(m['mbp_missed'][:3])})")
    if m['pauses_kept_open']: bad.append('open in a pause ' + '; '.join(m['pauses_kept_open'][:2]))
    if m['flicker']: bad.append(f"{len(m['flicker'])} one-frame shapes (frames {', '.join(map(str, m['flicker'][:5]))})")
    if m.get('silent_frames', 0) > 3: bad.append(f"talks on for {m['silent_frames']} frames with no word near")
    if m.get('narrator_words'): bad.append('the mouth also speaks words OUTSIDE the quotation: ' + ' '.join(m['narrator_words'][:4]) + ' (only the person\'s own words move the mouth: end the line at the last sound of the quote)')
    if m.get('quote_missing'): bad.append('the quote is longer than the mouth\'s line: ' + ' '.join(m['quote_missing'][:4]) + ' is heard and not spoken (give the line its whole quote: from / to)')
    return bad


def quoted_spans(T: Track) -> list:
    """every QUOTED line of the captions: (index of its first word, index of its last word)"""
    spans, cur = [], None
    for i, w in enumerate(T.words):
        if cur is None and w['w'].lstrip("'([").startswith(('"', '\u201c')): cur = i
        if cur is not None and (w['w'].endswith(('"', '\u201d')) or w['w'].rstrip('.,!?;:').endswith(('"', '\u201d'))): spans.append((cur, i)); cur = None
    return spans


def unspoken_of(people: dict, lines: list, T: Track, fps: int) -> list:
    """quoted lines that are heard while people are on screen and NO mouth speaks them. A frozen mouth on a quoted speaker
    is a fault; the check cannot know if the speaker is one of the people in the picture, so this is a row to LOOK at."""
    talk = set()
    for m in lines:
        if m.get('n_words', 0) > 0: talk.update(range(m['frames'][0], m['frames'][1] + 1))
    seen = {}
    for ser in people.values():
        for f, st in ser.items():
            if not st['hide']: seen[f] = seen.get(f, 0) + 1
    out = []
    for i0, i1 in quoted_spans(T):
        ws = [w for w in T.words[i0:i1 + 1] if w['ph']]
        if not ws: continue
        fa, fb = int((ws[0]['ph'][0][1] - T.offset) * fps), int((ws[-1]['ph'][-1][2] - T.offset) * fps)
        if fb - fa < 6: continue
        fr = range(fa, fb + 1)
        if sum(1 for f in fr if seen.get(f)) < 0.5 * len(fr): continue          # nobody in the picture: a voice over a place or a thing
        cov = sum(1 for f in fr if f in talk)
        if cov < 0.5 * len(fr):
            out.append({'frames': [fa, fb], 'words': ' '.join(w['w'] for w in T.words[i0:i1 + 1]), 'spoken': round(cov / len(fr), 2)})
    return out


def run(probe: str, phones: str, offset=0.0, name=None, quiet=False) -> dict:
    fps, people, d = read_probe(probe)
    T = Track(json.load(open(phones, encoding='utf-8')), offset)
    out = {'video': name or d.get('comp'), 'probe': probe, 'phones': phones, 'fps': fps, 'lines': []}
    for key in sorted(people):
        ser = {f: s for f, s in people[key].items() if not s['hide']}
        for a, b in stretches(ser):
            m = measure(ser, a, b, T, fps); m['who'] = key; m['bad'] = verdict(m); out['lines'].append(m)
        # the new rig path says whose line it is: a mouth that opens outside it is a fault of its own
        off = [f for f, s in ser.items() if s['says'] == 0 and s['open'] > 0.12 and any(p[1] <= (f + 0.5) / fps <= p[2] for p in T.ph)]
        if len(off) > 3: out['lines'].append({'who': key, 'frames': [min(off), max(off)], 'words': '', 'n_words': -1, 'bad': [f'the mouth is open on {len(off)} frames of somebody else\'s words']})
    L = [m for m in out['lines'] if m.get('n_words', 0) > 0]
    med = lambda v: (sorted(v)[len(v) // 2] if v else None)
    out['summary'] = {'lines': len(L), 'lag_median': med([m['lag'] for m in L]), 'lag_worst': max((m['lag'] for m in L), key=abs, default=None), 'r_median': med([m['r'] for m in L]),
                      'onset_abs_median': med([abs(m['onset']) for m in L if m.get('onset') is not None]), 'onset_worst': max((m['onset'] for m in L if m.get('onset') is not None), key=abs, default=None),
                      'mbp': sum(m['mbp'] for m in L), 'mbp_shut': sum(m['mbp_shut'] for m in L), 'mbp_two': sum(m['mbp_two'] for m in L),
                      'pause_frames': sum(m['pause_frames'] for m in L), 'pause_open': sum(m['pause_open'] for m in L),
                      'flicker': sum(len(m['flicker']) for m in L), 'vowels': sum(m['vowels'] for m in L), 'vowels_open': sum(m['vowels_open'] for m in L),
                      'silent_frames': sum(m.get('silent_frames', 0) for m in out['lines']), 'fail_lines': sum(1 for m in out['lines'] if m['bad'])}
    out['unspoken'] = unspoken_of({k: {f: st for f, st in v.items()} for k, v in people.items()}, out['lines'], T, fps)
    return out


def run_cues(cues_path: str, phones: str, name=None, fps=30, refine=False) -> dict:
    """measure a Rhubarb cue file itself, shown the way the old `viseme` prop shows it (each cue swapped in on its frame),
    over every QUOTED line of the captions (or the whole recording when the captions hold no quotation marks)"""
    cues = json.load(open(cues_path, encoding='utf-8'))['mouthCues']
    T = Track(json.load(open(phones, encoding='utf-8')))
    end = max(c['end'] for c in cues)
    def at(t):
        for c in cues:
            if c['start'] <= t < c['end']: return c['value']
        return 'X'
    W = T.words; spans, cur = [], None
    for i, w in enumerate(W):
        if not w['ph']: continue
        if cur is None and w['w'].lstrip("'([").startswith(('"', '\u201c')): cur = i
        if cur is not None and (w['w'].endswith(('"', '\u201d')) or w['w'].rstrip('.,!?;:').endswith(('"', '\u201d'))): spans.append((cur, i)); cur = None
    if not spans: spans = [(0, len(W) - 1)]
    out = {'video': name, 'probe': cues_path, 'phones': phones, 'fps': fps, 'lines': []}
    for a_i, b_i in spans:
        t0, t1 = W[a_i]['ph'][0][1], W[b_i]['ph'][-1][2]
        fa, fb = int(t0 * fps) - 9, int(t1 * fps) + 12
        ser = {}
        for f in range(max(0, fa), min(int(end * fps), fb) + 1):
            v = at(f / fps) if (t0 - 0.02 <= f / fps <= t1 + 0.3) else 'X'
            ser[f] = {'open': VIS_OPEN.get(v, 0.35), 'vis': v, 'says': None, 'hide': False}
        for a, b in stretches(ser):
            m = measure(ser, a, b, T, fps); m['who'] = 'the cue file'; m['bad'] = verdict(m); out['lines'].append(m)
    L = [m for m in out['lines'] if m.get('n_words', 0) > 0]
    med = lambda v: (sorted(v)[len(v) // 2] if v else None)
    out['summary'] = {'lines': len(L), 'lag_median': med([m['lag'] for m in L]), 'lag_worst': max((m['lag'] for m in L), key=abs, default=None), 'r_median': med([m['r'] for m in L]),
                      'onset_abs_median': med([abs(m['onset']) for m in L if m.get('onset') is not None]), 'onset_worst': max((m['onset'] for m in L if m.get('onset') is not None), key=abs, default=None),
                      'mbp': sum(m['mbp'] for m in L), 'mbp_shut': sum(m['mbp_shut'] for m in L), 'mbp_two': sum(m['mbp_two'] for m in L),
                      'pause_frames': sum(m['pause_frames'] for m in L), 'pause_open': sum(m['pause_open'] for m in L),
                      'flicker': sum(len(m['flicker']) for m in L), 'vowels': sum(m['vowels'] for m in L), 'vowels_open': sum(m['vowels_open'] for m in L),
                      'silent_frames': sum(m.get('silent_frames', 0) for m in out['lines']), 'fail_lines': sum(1 for m in out['lines'] if m['bad'])}
    return out


def show(o: dict) -> None:
    s = o['summary']
    print(f"MOUTH CHECK  {o['video']}  ({o['fps']} fps; + = the mouth is late)")
    look = o.get('unspoken') or []
    def looks():
        for u in look:
            print(f"  LOOK  a quoted line is heard and no mouth speaks it, frames {u['frames'][0]} to {u['frames'][1]}: \"{u['words'][:70]}\"")
        if look: print('        People are in the picture. If the speaker is one of them, the mouth must move (a frozen mouth on a quoted speaker is a fault).')
    if not o['lines']:
        print('  no mouth talks in this probe.'); looks(); return
    for m in o['lines']:
        a, b = m['frames']
        print(f"  {m['who']}, frames {a} to {b}: \"{m['words'][:70]}\"")
        if m.get('n_words', 0) > 0:
            on = 'cut' if m.get('onset') is None else f"{m['onset']:+.1f}"
            en = 'cut' if m.get('end') is None else f"{m['end']:+.1f}"
            print(f"      lag {m['lag']:+.2f} f (fit r {m['r']:.2f}; as drawn r {m['r0']:.2f}) | first opening {on} f | shut again {en} f | M B P shut {m['mbp_shut']} of {m['mbp']} (two frames: {m['mbp_two']})"
                  f" | open in pauses {m['pause_open']} of {m['pause_frames']} f | one-frame shapes {len(m['flicker'])} | stressed open vowels opened {m['vowels_open']} of {m['vowels']}")
        for x in m['bad']: print(f"      FAULT: {x}")
        if m.get('untimed'): print(f"      LOOK: the sound track could not time these words, their sounds are spread by guess: {' '.join(m['untimed'][:8])}")
    if s['lines']:
        print(f"  SUMMARY: {s['lines']} line(s). Lag median {s['lag_median']:+.2f} f, worst {s['lag_worst']:+.2f} f; fit r median {s['r_median']:.2f}; "
              f"first opening off by a median {s['onset_abs_median'] if s['onset_abs_median'] is not None else 'n/a'} f (worst {s['onset_worst'] if s['onset_worst'] is not None else 'n/a'}); "
              f"M B P shut {s['mbp_shut']} of {s['mbp']}; open in pauses {s['pause_open']} of {s['pause_frames']} f; one-frame shapes {s['flicker']}; talks in silence {s['silent_frames']} f.")
    looks()
    print('  RESULT: ' + ('PASS' if not s['fail_lines'] else f"FAIL ({s['fail_lines']} line(s) with a fault)") + (f'; {len(look)} quoted line(s) to look at' if look else ''))


def strip(o: dict, T: Track, video: str, out_png: str, probe_people: dict, crop=None) -> None:
    """one row per line: every frame of the mouth, and under it the frame number, the sound and the loudness"""
    from PIL import Image, ImageDraw, ImageFont
    fps = o['fps']
    try: font = ImageFont.truetype('arial.ttf', 15); small = ImageFont.truetype('arial.ttf', 12)
    except Exception: font = small = ImageFont.load_default()
    rows = []
    for m in o['lines']:
        if m.get('n_words', 0) <= 0: continue
        a, b = max(0, m['frames'][0] - 4), m['frames'][1] + 6
        n = b - a + 1
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{a / fps:.4f}', '-i', video, '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        w, h = map(int, subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', video], capture_output=True, text=True, check=True).stdout.strip().split(','))
        fsz = w * h * 3
        cw = 150
        per = 16
        for r0 in range(0, n, per):
            cells = min(per, n - r0)
            im = Image.new('RGB', (cells * cw, 150 + 62), (24, 24, 28)); dr = ImageDraw.Draw(im)
            for k in range(cells):
                i = r0 + k; f = a + i
                if (i + 1) * fsz > len(raw): break
                fr_im = Image.frombytes('RGB', (w, h), raw[i * fsz:(i + 1) * fsz])
                c = crop
                if c is None:
                    # no --crop: follow this speaker's head and show its lower half (the mouth), frame by frame
                    hd = (probe_people or {}).get(m.get('who'), {})
                    near = min(hd, key=lambda g: abs(g - f)) if hd else None
                    if near is not None:
                        k2 = w / float((probe_people or {}).get('_view') or w)          # a probe made at a small scale
                        cx, cy, hw, by = (v * k2 for v in hd[near])
                        vm = (probe_people or {}).get('_map')                           # --view: the video lays the picture out differently
                        if vm: cx, cy, hw, by = vm[2] + vm[0] * cx, vm[3] + vm[1] * cy, vm[0] * hw, vm[3] + vm[1] * by
                        side = max(40.0, (by - cy) * 1.05)
                        c = (int(max(0, cx - side / 2)), int(max(0, cy + (by - cy) * 0.05)), int(min(w, cx + side / 2)), int(min(h, cy + (by - cy) * 0.05 + side)))
                c = c or (0, 0, w, h)
                fr_im = fr_im.crop(c).resize((cw - 4, 146))
                im.paste(fr_im, (k * cw + 2, 2))
                t = (f + 0.5) / fps
                snd = T.sound_at(t) or '-'
                dr.text((k * cw + 4, 152), f'f{f}', fill=(170, 170, 180), font=small)
                dr.text((k * cw + 52, 150), snd, fill=(255, 217, 59) if is_shut(snd) else (255, 255, 255), font=font)
                lv = T.loud_at(t)
                if lv >= 0:
                    dr.rectangle([k * cw + 4, 172, k * cw + 4 + int((cw - 10) * lv / 99), 180], fill=(90, 200, 120))
                    dr.text((k * cw + 4, 184), f'loud {lv}', fill=(150, 200, 160), font=small)
                wd = next((q['w'] for q in T.words if q['ph'] and q['s'] - T.offset <= t < q['e'] - T.offset), '')
                dr.text((k * cw + 70, 184), wd[:10], fill=(200, 200, 210), font=small)
            rows.append(im)
    if not rows: return
    W = max(r.width for r in rows); H = sum(r.height + 6 for r in rows)
    sheet = Image.new('RGB', (W, H), (10, 10, 12)); y = 0
    for r in rows: sheet.paste(r, (0, y)); y += r.height + 6
    os.makedirs(os.path.dirname(os.path.abspath(out_png)), exist_ok=True)
    sheet.save(out_png)
    print(f'  strip -> {out_png}')


def self_test() -> int:
    ok, count = True, 0
    def t(name, cond):
        nonlocal ok, count
        count += 1
        print(('  ok   ' if cond else '  FAIL ') + name); ok = ok and cond
    fps = 30
    words = [{'w': 'My', 's': 1.0, 'e': 1.25, 'ph': [['M', 1.0, 1.08], ['AY1', 1.08, 1.25]]},
             {'w': 'papa', 's': 1.3, 'e': 1.7, 'ph': [['P', 1.3, 1.38], ['AA1', 1.38, 1.5], ['P', 1.5, 1.58], ['AH0', 1.58, 1.7]]},
             {'w': 'saw', 's': 2.2, 'e': 2.6, 'ph': [['S', 2.2, 2.32], ['AO1', 2.32, 2.6]]}]
    T = Track({'words': words})
    def series(shift=0.0, keep_open=False, flick=None, drop_p=False):
        ser = {}
        for f in range(0, 110):
            tt = (f + 0.5) / fps - shift
            e = T.expected(tt)
            if drop_p and e < 0.1 and 1.25 < tt < 1.75: e = 0.4
            if keep_open and 1.7 < tt < 2.2: e = 0.5
            ser[f] = {'open': e, 'vis': None, 'says': None, 'hide': False}
        if flick is not None: ser[flick]['open'] = ser[flick]['open'] + 0.6
        return ser
    good = series(-0.03)
    st = stretches(good)
    t('one talking stretch is found', len(st) == 1)
    m = measure(good, st[0][0], st[0][1], T, fps)
    t('a mouth one frame early passes', not verdict(m) and -1.5 <= m['lag'] <= -0.5)
    late = series(0.1); s2 = stretches(late)[0]; m2 = measure(late, s2[0], s2[1], T, fps)
    t('a mouth three frames late fails', any('LATE' in x for x in verdict(m2)) and 2.5 <= m2['lag'] <= 3.5)
    np_ = series(-0.03, drop_p=True); s3 = stretches(np_)[0]; m3 = measure(np_, s3[0], s3[1], T, fps)
    t('open lips on P fail', any('M B P' in x for x in verdict(m3)))
    ko = series(-0.03, keep_open=True); s4 = stretches(ko)[0]; m4 = measure(ko, s4[0], s4[1], T, fps)
    t('a mouth left open in a pause fails', any('pause' in x for x in verdict(m4)))
    fk = series(-0.03, flick=42); s5 = stretches(fk)[0]; m5 = measure(fk, s5[0], s5[1], T, fps)
    t('a one-frame shape fails', any('one-frame' in x for x in verdict(m5)))
    flap = {f: {'open': 0.5 if (f // 3) % 2 else 0.0, 'vis': None, 'says': None, 'hide': False} for f in range(0, 110)}
    s6 = stretches(flap); m6 = measure(flap, 30, 78, T, fps)
    t('a mouth that only flaps does not follow the sounds', m6['r'] < 0.45 or bool(verdict(m6)))
    quiet = {f: {'open': 0.0, 'vis': 'X', 'says': None, 'hide': False} for f in range(0, 110)}
    t('a shut mouth is no line', stretches(quiet) == [])
    gasp = {f: {'open': min(0.5, max(0, (f - 20) * 0.05)), 'vis': None, 'says': None, 'hide': False} for f in range(0, 110)}
    t('a face that opens once (a gasp) is not talking', stretches(gasp) == [])
    t('the two-part vowel glides shut', jaw_of('AY1', 0.2) > jaw_of('AY1', 1.0))
    TQ = Track({'words': [dict(words[0], w='"My'), words[1], dict(words[2], w='saw."')]})
    t('a quoted line with people on screen and no mouth is a row to look at', len(unspoken_of({'a': quiet}, [], TQ, fps)) == 1)
    t('the same line with a speaking mouth is not', unspoken_of({'a': quiet}, [{'frames': [28, 80], 'n_words': 3}], TQ, fps) == [])
    t('a quoted line over an empty picture is not', unspoken_of({}, [], TQ, fps) == [])
    # a rig line that begins at the second word of the quote ("papa saw") while the first ("My") is heard
    fb_, fa_ = SHAPES['timing'].get('flagBefore', 0.15), SHAPES['timing'].get('flagAfter', 0.3)
    part = {f: dict(st, says=(1 if (1.3 - 0.025 - fb_) * fps <= f <= (2.6 - 0.025 + fa_) * fps else 0)) for f, st in series(-0.03).items()}
    for f in part:
        if (f + 0.5) / fps < 1.27: part[f]['open'] = 0.0
    sp = [x for x in stretches(part)]
    mp = measure(part, sp[0][0], sp[0][1], TQ, fps) if sp else {}
    t('a line that leaves out the first word of its quote fails', any('quote is longer' in x for x in verdict(mp)) if mp else False)
    whole = {f: dict(st, says=(1 if (1.0 - 0.025 - fb_) * fps <= f <= (2.6 - 0.025 + fa_) * fps else 0)) for f, st in series(-0.03).items()}
    sw_ = stretches(whole); mw = measure(whole, sw_[0][0], sw_[0][1], TQ, fps)
    t('a line that holds its whole quote does not', not any('quote is longer' in x for x in verdict(mw)))
    # the quote is "My papa" and the mouth talks on through the narrator's "saw"
    TN = Track({'words': [dict(words[0], w='"My'), dict(words[1], w='papa"'), words[2]]})
    mn = measure(whole, sw_[0][0], sw_[0][1], TN, fps)
    t('a line that runs on into the narrator\'s words fails', any('OUTSIDE the quotation' in x for x in verdict(mn)))
    t('a line that ends with its quote does not', not any('OUTSIDE the quotation' in x for x in verdict(mw)))
    print('SELF-TEST: ' + ('PASS' if ok else 'FAIL') + f', {count} cases')
    return 0 if ok else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('probe', nargs='?'); ap.add_argument('--phones'); ap.add_argument('--name'); ap.add_argument('--offset', type=float, default=0.0)
    ap.add_argument('--json'); ap.add_argument('--strict', action='store_true'); ap.add_argument('--self-test', action='store_true')
    ap.add_argument('--who', help='only the lines of the person whose label holds this text (as printed, e.g. "seed 31")')
    ap.add_argument('--cues', help='measure a Rhubarb cue file (src/data/<name>_mouth.json) instead of a probe');
    ap.add_argument('--strip'); ap.add_argument('--video'); ap.add_argument('--crop', help='x,y,w,h of the face in the video, for the strip (left out: the strip follows the speaker\'s head from the probe)')
    ap.add_argument('--view', help='sx,sy,ox,oy: where a point of the probe is in the VIDEO (x*sx+ox, y*sy+oy), for a strip cut from a comparison clip that shows the shot smaller or lower')
    a = ap.parse_args()
    if a.self_test: return self_test()
    if (not a.probe and not a.cues) or not a.phones: ap.print_usage(); return 2
    o = run_cues(a.cues, a.phones, a.name) if a.cues else run(a.probe, a.phones, a.offset, a.name)
    if a.who: o['lines'] = [m for m in o['lines'] if a.who in m['who']]
    show(o)
    if a.json:
        os.makedirs(os.path.dirname(os.path.abspath(a.json)), exist_ok=True)
        with open(a.json, 'w', encoding='utf-8', newline='\n') as f: json.dump(o, f, indent=1); f.write('\n')
    if a.strip and a.video:
        c = None
        if a.view: HEADS['_map'] = tuple(float(v) for v in a.view.split(','))
        if a.crop: x, y, w, h = map(int, a.crop.split(',')); c = (x, y, x + w, y + h)
        strip(o, Track(json.load(open(a.phones, encoding='utf-8')), a.offset), a.video, a.strip, HEADS, c)
    return 1 if (a.strict and o['summary']['fail_lines']) else 0


if __name__ == '__main__':
    sys.exit(main())
