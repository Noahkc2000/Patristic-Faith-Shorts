#!/usr/bin/env python3
"""cine_lib.py: what tools/camera_pick.py (plan) and tools/qa_cine.py share (camera upgrade, 2026-12-28).

It holds: the camera ENERGY of every move (0 to 10), the order of the shot sizes, the sequence library
(docs/ideas/camera_sequences.json), the story energy of a beat sheet, and the planner that drafts a whole
docs/<video>/camera_plan.json from docs/<video>/beats.md.

It is a library. Run `python tools/camera_pick.py plan <video>` or `python tools/qa_cine.py`.

HONEST LIMITS
- Story energy is COUNTED from words (action words, pacing words, the place in the video). It is a first guess for a person
  to correct in the plan (`story`), not a reading of the story.
- The planner cannot see a picture. It proposes; whoever builds the shot decides, and writes the reason in the story's words.
- The energy of a move is our own scale (docs/research/CAMERA_2027/raw/B1_camera_craft.md, "ENERGY RULES"). Nobody tested it on viewers.
"""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEQ_FILE = os.path.join(ROOT, 'docs', 'ideas', 'camera_sequences.json')
LOG = os.path.join(ROOT, 'docs', 'camera_log.md')

# camera energy of a move, 0 (locked) to 10 (the single peak). Ours.
MOVE_ENERGY = {'hold': 0.5, 'rack focus': 2.0, 'slow push in': 2.5, 'pull out': 3.0, 'tilt up': 3.5, 'pan with': 4.0, 'arc': 4.5,
               'pan reveal': 4.5, 'enter by a doorway': 4.5, 'follow behind': 5.0, 'follow lead': 5.0, 'follow beside': 5.0,
               'crane up': 5.5, 'handheld': 6.5, 'punch in': 8.0, 'dolly zoom': 8.0, 'whip pan': 9.0}
STILL = ('hold', 'rack focus')
SIZE_RANK = {'EWS': 0, 'WS': 1, 'FS': 2, 'MS': 3, 'MCU': 4, 'CU': 5, 'ECU': 6, 'INSERT': 5}
SIZES_WIDE_TO_TIGHT = ['EWS', 'WS', 'FS', 'MS', 'MCU', 'CU']
NEVER_AUTO = ('whip pan', 'dolly zoom')            # a person may write them in; the planner never proposes them

ACTION = set('''run runs ran running fall falls fell falling strike strikes struck storm storms fire burns burning shout shouts shouted cried
cries breaks broke slam slams slammed chase chased flee fled fight fights fought throws threw hurls hurled crash crashes burst bursts rush
rushes rushed attack attacks charge charges tears tore drowns sinks sank earthquake army armies sword swords kill killed dies died
knock knocks pounds seize seized grabs grabbed shut shuts slams hungry starving dead death judgment shudder shudders demons
betrayed denied crucified tomb blood'''.split())
QUIET = set('''pray prays prayed praying wait waits waited waiting sit sits sat write writes wrote writing read reads reading sleep sleeps
slept alone still quiet quietly wept weeps grief silence silent thinks thought remember remembered listens listened breath breathes whisper
whispers kneels knelt'''.split())
PACE_UP = set('fast quick quickly rapid rapidly hit hits impact snap staccato hard-cut cuts'.split())
PACE_DOWN = set('hold held holds silence silent slow slowly still quiet rest breath breathe pause linger lingers'.split())
FLAT = set('''page pages book scroll letter card cards map finger fingertip insert text verse line lines ink quill word words printed
manuscript parchment tag tags slip label coin inscription tablet document'''.split())
WALK = set('walk walks walked walking runs run ran running follows follow journey travels travelled traveled marches marched climbs climbed crosses crossed approaches'.split())
DOOR = set('door doorway gate gates threshold entrance enters entered'.split())
LOW_WORDS = set('king giant tower temple mountain throne emperor governor army towers looms judge colossus wall walls statue idol awe glory heavens sky'.split())
HIGH_WORDS = set('alone small lost crowd crowds thousands fallen lies lay map valley scattered tiny'.split())
POV_WORDS = set('sees saw looks looked watches watched reads read notices noticed finds found stares'.split())
OTS_WORDS = set('asks asked answers answered tells told says said replies replied'.split())


def W(s):
    return [w.lower() for w in re.findall(r"[A-Za-z][A-Za-z'’-]*", s or '')]


def load_sequences():
    with open(SEQ_FILE, encoding='utf-8') as f:
        return json.load(f)


def last_sequences(n=2):
    """the sequence ids of the newest n videos in docs/camera_log.md (the rotation)"""
    if not os.path.exists(LOG):
        return []
    rows = [l for l in open(LOG, encoding='utf-8') if l.startswith('|') and not l.startswith('| Date') and not l.startswith('|---')]
    out = []
    for l in rows[-n:]:
        c = [x.strip() for x in l.strip().strip('|').split('|')]
        if len(c) >= 3:
            out += [x.strip() for x in c[2].split(',') if x.strip()]
    return out


def log_plan(video, date, seq_ids, peak, score=''):
    head = '# Camera log: which sequences and which peak each video used (the rotation)\n\nWritten by `python tools/camera_pick.py plan <video> --log`. ' \
           'A sequence is not used again within two videos.\n\n| Date | Video | Sequences | Peak (camera energy, at) | Camera score |\n|---|---|---|---|---|\n'
    rows = []
    if os.path.exists(LOG):
        rows = [l for l in open(LOG, encoding='utf-8') if l.startswith('|') and not l.startswith('| Date') and not l.startswith('|---')]
    rows = [l for l in rows if [x.strip() for x in l.strip().strip('|').split('|')][1:2] != [video]]
    rows.append(f"| {date} | {video} | {', '.join(seq_ids) or 'none'} | {peak} | {score} |\n")
    with open(LOG, 'w', encoding='utf-8', newline='\n') as f:
        f.write(head + ''.join(rows))


# ------------------------------------------------------------------------------------------------ the beat sheet
def read_beats(video):
    """-> (spine, beats). A beat: id, t0, t1, vo, vis, sfx (plain strings)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location('qa_story', os.path.join(ROOT, 'tools', 'qa_story.py'))
    qs = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(qs)
    p = os.path.join(ROOT, 'docs', video, 'beats.md')
    if not os.path.exists(p):
        raise SystemExit(f'no docs/{video}/beats.md: the camera plan is drafted from the beat sheet (skill christian-storytelling-master)')
    spine, beats = qs.parse(open(p, encoding='utf-8').read())
    out = []
    for b in beats:
        vis = ' '.join(b['free']['vis'] + [v for k in b['keys'] if b['where'].get(k) == 'vis' for v in b['keys'][k]])
        sfx = ' '.join(b['free']['sfx'] + [v for k in b['keys'] if b['where'].get(k) == 'sfx' for v in b['keys'][k]])
        out.append({'id': b['id'], 't0': b['t0'], 't1': b['t1'], 'vo': re.sub(r'\([^)]*\)|\*', '', b['vo']).strip(), 'vis': vis, 'sfx': sfx, 'title': b['title']})
    # a sheet without times: spread by words at 155 a minute
    if any(b['t0'] is None for b in out):
        t = 0.0
        for b in out:
            d = max(1.2, len(W(b['vo'])) / 2.583)
            b['t0'], b['t1'] = round(t, 2), round(t + d, 2); t += d
    return spine, out


def story_energy(beats):
    """one number a beat, 0 to 10, and why. A first guess from words: a person corrects it in the plan."""
    n = len(beats)
    dur = beats[-1]['t1'] if beats else 1
    raw = []
    for i, b in enumerate(beats):
        w = set(W(b['vo'] + ' ' + b['vis'])); s = set(W(b['sfx']))
        e, why = 4.0, []
        a = len(w & ACTION); q = len(w & QUIET)
        if a: e += min(3.0, 1.5 * a); why.append('action words')
        if q: e -= min(1.6, 0.8 * q); why.append('quiet words')
        if s & PACE_UP: e += 1.5; why.append('fast pacing')
        if s & PACE_DOWN: e -= 1.0; why.append('held pacing')
        if b['vo'].strip().endswith('?'): e += 0.5
        if i == 0: e = max(e, 6.0); why.append('the hook')
        raw.append([max(1.5, min(9.0, e)), why])
    # the peak: the strongest beat between 45 % and 88 % of the time (the turn usually sits at 60 to 75 %)
    cand = [i for i, b in enumerate(beats) if 0.45 * dur <= (b['t0'] + b['t1']) / 2 <= 0.88 * dur] or list(range(n))
    peak = max(cand, key=lambda i: (raw[i][0], -abs((beats[i]['t0'] + beats[i]['t1']) / 2 / dur - 0.68)))
    raw[peak][0] = max(8.0, min(10.0, raw[peak][0] + 2)); raw[peak][1].append('the peak')
    if n >= 2:
        raw[-1][1].append('the answer'); raw[-1][0] = max(raw[-1][0], 6.0)
    return [round(x[0], 1) for x in raw], [', '.join(x[1]) or 'plain' for x in raw], peak


def flat_shot(text):
    w = W(text)
    return len(set(w) & FLAT) >= 2 or bool(re.search(r'\b(close on|insert|the page|a page|verse card|on the card)\b', text, re.I))


# ------------------------------------------------------------------------------------------------ the planner
def place_sequences(beats, sits, holy, lib, avoid, want):
    """-> list of (start, end_exclusive, sequence, score, weak)"""
    found = []
    for q in lib['sequences']:
        qw = set(q['words'])
        for i in range(len(beats)):
            for j in range(i + 1, min(len(beats), i + 6) + 1):
                T = beats[j - 1]['t1'] - beats[i]['t0']
                if T < 0.7 * q['total']:
                    continue
                if T > 1.6 * q['total']:
                    break
                text = ' '.join(b['vo'] + ' ' + b['vis'] for b in beats[i:j])
                hits = len(set(W(text)) & qw)
                sit_ok = any(s in q['situations'] for s in sits[i:j])
                if hits < (2 if sit_ok else 3):
                    continue
                sc = hits + (2 if sit_ok else 0) - abs(T - q['total']) / q['total']
                if any(holy[i:j]) and q['holy'].startswith('only'):
                    continue
                if q['id'] == 'hand_and_witness' and not any(holy[i:j]):
                    continue
                if q.get('spare'): sc -= 1.5
                if q['id'] in avoid: sc -= 2.5
                if i == 0: sc -= 3                       # the opening has its own gate (swipe-stopper): leave it alone
                found.append((sc, i, j, q))
    found.sort(key=lambda x: -x[0])
    used, out, ids = set(), [], set()
    for sc, i, j, q in found:
        if len(out) >= want:
            break
        if q['id'] in ids or any(k in used for k in range(i, j)):
            continue
        if sc < 4.0 and out:
            break
        out.append((i, j, q, round(sc, 1), sc < 4.0)); used |= set(range(i, j)); ids.add(q['id'])
    return sorted(out, key=lambda x: x[0])


def split_text(text, n):
    """the words of a span spread over n shots, by sentences where it can"""
    parts = [p.strip() for p in re.split(r'(?<=[.!?])["”\']?\s+', text) if p.strip()] or ['']
    if len(parts) >= n:
        k, out = len(parts) / n, []
        for a in range(n):
            out.append(' '.join(parts[int(round(a * k)):int(round((a + 1) * k))]))
        return out
    return parts + [''] * (n - len(parts))


def draft_plan(video, cp, keys=None):
    """cp = the camera_pick module (its table, its reverence guard). keys = names and terms from docs/<video>/clarity.json"""
    T = cp.Table()
    lib = load_sequences()
    spine, beats = read_beats(video)
    if not beats:
        raise SystemExit(f'docs/{video}/beats.md has no beats')
    holy_list = [h for h in re.split(r'[,;]', re.sub(r'\([^)]*\)', '', spine.get('holy', ''))) if h.strip()]
    holy_rx = re.compile('|'.join(r'\b' + re.escape(h.strip().split()[-1]) + r'\b' for h in holy_list), re.I) if holy_list else None
    story, story_why, peak = story_energy(beats)
    dur = beats[-1]['t1']
    sits, holy, hname = [], [], []
    for b in beats:
        text = b['vo'] + ' ' + b['vis']
        seen = b['vis'] or text                      # holy = who is IN THE PICTURE, not who the voice speaks about
        hw = cp.holy_in(seen)
        hl = holy_rx.findall(seen) if holy_rx else []
        is_h = bool(hw or hl)
        holy.append(is_h); hname.append(sorted({re.sub(r"['’]s?$", '', x.lower()).title() for x in (hl or hw)})[:2] if is_h else [])
        m = T.match(b['vis'] or b['vo'])
        sits.append(m[0][1]['id'] if m else ('holy' if is_h else 'speaks'))
    sits[0] = 'hook'
    if len(beats) > 1:
        sits[-1] = 'answer'
    seqs = place_sequences(beats, sits, holy, lib, set(last_sequences(2)), max(1, int(round(dur / 35.0))))
    in_seq = {}
    for i, j, q, sc, weak in seqs:
        for k in range(i, j):
            in_seq[k] = (i, j, q, sc, weak)
    keys = keys or {}
    rows = []

    def key_of(text):
        low = text.lower()
        for k in sorted(keys, key=len, reverse=True):
            if re.search(r'\b' + re.escape(k.lower()) + r'\b', low):
                return k
        m = re.search(r'\b(\d[\d,.]*\s?(?:%|percent|years?|days?|men|people)?)', text)
        return m.group(1).strip() if m else None

    def base_row(rid, text, vis, t0, t1, sit, is_h, hn, st):
        r = {'id': rid, 'at': round(t0, 2), 'seconds': round(t1 - t0, 2), 'beat': (text + ' || ' + vis).strip(' |')[:300], 'line': text}
        if is_h:
            r['holy'] = ', '.join(hn) or 'yes'
        elif holy_rx is not None:
            r['holy'] = 'none'                     # the spine lists every holy figure of this video, and none is named in this beat
        r['situation'] = sit; r['story'] = st
        return r

    i = 0
    while i < len(beats):
        b = beats[i]
        if i in in_seq and in_seq[i][0] == i:
            a, j, q, sc, weak = in_seq[i]
            t0, t1 = beats[a]['t0'], beats[j - 1]['t1']
            texts = split_text(' '.join(x['vo'] for x in beats[a:j]), len(q['shots']))
            tot = q['total']; t = t0
            span_h = any(holy[a:j]); hn = sorted({n for k in range(a, j) for n in hname[k]})
            for n_, s in enumerate(q['shots']):
                d = (t1 - t0) * s['seconds'] / tot
                bi = next((k for k in range(a, j) if beats[k]['t0'] <= t + d / 2 < beats[k]['t1']), j - 1)
                st = story[bi]
                shot_h = span_h and not s.get('no_holy') and s.get('tag') != 'witness'
                r = base_row(f"{beats[a]['id']}{'abcdefgh'[n_]}", texts[n_], s['what'], t, t + d, sits[a], shot_h, hn, st)
                c = {'size': s['size'], 'angle': s['angle'], 'lens': {'EWS': 24, 'WS': 28, 'FS': 35, 'MS': 50, 'MCU': 65, 'CU': 85, 'INSERT': 50}[s['size']], 'move': s['move']}
                if span_h and s.get('holy_swap'):
                    c.update(s['holy_swap'])
                if s.get('no_holy') and span_h:
                    r['holy'] = 'none'; r['note'] = 'the land or the sky only: no holy figure may stand in this frame (it looks down or rises)'
                r.update(c)
                r['seq'] = q['id']; r['seq_shot'] = n_ + 1
                if s.get('same_as'): r['same_as'] = f"{beats[a]['id']}{'abcdefgh'[s['same_as'] - 1]}"
                if s.get('tag'): r['tag'] = s['tag']
                if s.get('turned'): r['turned'] = s['turned']
                if s.get('key'): r['key'] = key_of(texts[n_]) or 'the thing named in the line'
                r['why'] = f"{q['name']}, shot {n_ + 1}: {s['what']}."
                r['why_from'] = 'sequence'
                r['_i'] = bi
                rows.append(r); t += d
            i = j
            continue
        text = b['vo']
        d = b['t1'] - b['t0']
        flat = flat_shot(b['vis'])
        pieces = [(text, b['vis'], b['t0'], b['t1'], '')]
        if d > 4.4 and i != 0:
            tx = split_text(text, 2)
            mid = b['t0'] + d * (0.55 if not tx[1] else max(0.35, min(0.65, len(W(tx[0])) / max(1, len(W(text))))))
            second = 'CUT TO A FACE: who reads this, who cares? (a page alone cannot feel)' if flat else 'CUT IN: the thing the line names, closer, or the listener'
            pieces = [(tx[0], b['vis'], b['t0'], mid, ''), (tx[1], second, mid, b['t1'], 'b')]
        for n_, (tx, vis, t0, t1, suf) in enumerate(pieces):
            r = base_row(b['id'] + ('a' if len(pieces) > 1 and not suf else suf), tx, vis, t0, t1, sits[i], holy[i], hname[i], story[i])
            r['_flat'] = flat and n_ == 0
            r['_i'] = i; r['_second'] = n_ == 1
            rows.append(r)
        i += 1

    # ---- energy, size, angle, move for the rows outside a sequence
    for n_, r in enumerate(rows):
        r['_peak'] = False
    peak_rows = [r for r in rows if r.get('_i') == peak] or [max(rows, key=lambda r: r['story'])]
    peak_rows[-1]['_peak'] = True
    prev_moves, prev_sizes, count = [], [], {}
    for n_, r in enumerate(rows):
        is_h = r.get('holy') not in (None, 'none')
        unsaid = 'holy' not in r
        if 'seq' in r:
            c = {k: r[k] for k in ('size', 'angle', 'lens', 'move')}
            c['seconds'] = [r['seconds'], r['seconds']]
            if is_h or unsaid:
                c2, ch = cp.guarded(T, c)
                if ch:
                    r.update({k: c2[k] for k in ('size', 'angle', 'lens', 'move')}); r['note'] = (r.get('note', '') + ' reverence: ' + '; '.join(ch)).strip()
            fixed = r.get('tag') in ('proof', 'twin', 'count', 'still', 'map') or r.get('key') or r.get('same_as')
            near_pk = any(0 <= x < len(rows) and rows[x].get('_peak') for x in (n_ - 1, n_ + 1))
            if r.get('_peak') and not fixed and r['seconds'] >= 1.2:
                # the story's peak falls inside the pattern: its strongest allowed move goes here
                mv = 'arc' if (is_h or unsaid) else 'punch in'
                if mv in T.moves and (not (is_h or unsaid) or T.moves[mv].get('holy', False)):
                    r['move'] = mv; r['note'] = (r.get('note', '') + " the story's peak: the strongest move this frame may have.").strip()
            elif near_pk and not r.get('_peak') and MOVE_ENERGY.get(r['move'], 3) > 2.0:
                r['move'] = 'hold'; r['note'] = (r.get('note', '') + ' held: the peak needs stillness beside it.').strip()
            elif not fixed and r['move'] == 'hold' and r['story'] >= 6.0 and r['seconds'] >= 1.5 and not near_pk:
                r['move'] = 'slow push in'
            r['cam'] = MOVE_ENERGY.get(r['move'], 3)
            if r.get('_peak'): r['tag'] = 'peak'
            prev_moves.append(r['move']); prev_sizes.append(r['size']); count[r['move']] = count.get(r['move'], 0) + 1
            continue
        text = r['line'] + ' ' + r['beat']
        w = set(W(text))
        ch = cp.choose(T, r['beat'] or r['line'], holy_flag=is_h, ordinary=(r.get('holy') == 'none'), walks=False, as_id=r['situation'], n=2)
        first, alt = ch['choices'][0], ch['choices'][-1]
        flat = r.pop('_flat', False); second = r.pop('_second', False); pk = r.pop('_peak', False); bi = r.pop('_i', None)
        last = n_ == len(rows) - 1
        key = key_of(r['line'])
        # the camera energy this row should have
        target = r['story'] * 0.75
        if is_h: target = min(target, 5.0)
        if flat: target = min(target, 3.0)
        if key or last: target = min(target, 1.0)                  # the camera rests when the key word is said, and on the answer
        if pk and not is_h and not flat: target = max(target, 7.5)
        nb = [x for x in (n_ - 1, n_ + 1) if 0 <= x < len(rows) and rows[x].get('_peak')]
        if nb and not pk: target = min(target, 2.0)                # the drop beside the peak
        # candidates
        if flat:
            cands = ['hold', 'slow push in', 'rack focus', 'pan reveal']
        elif w & WALK and not second:
            cands = ['follow behind', 'follow lead', 'follow beside', 'pan with', 'hold']
        else:
            cands = ['hold', 'slow push in'] if second else ['hold', 'slow push in', 'pull out', 'rack focus', 'tilt up', 'arc', 'pan reveal']
            if w & DOOR: cands.append('enter by a doorway')
            if not is_h and not unsaid: cands += ['crane up'] + (['punch in'] if pk else []) + (['handheld'] if r['situation'] == 'danger' else [])
        if r['seconds'] < 1.2:
            cands = ['hold']                                         # a move needs time to start and to end at rest
        best, bc = None, 1e9
        for mv in cands:
            if mv in NEVER_AUTO or mv not in T.moves:
                continue
            if (is_h or unsaid) and not T.moves[mv].get('holy', False):
                continue
            cost = abs(MOVE_ENERGY[mv] - target)
            if mv in (first['move'], alt['move']): cost -= 0.5
            if prev_moves and mv == prev_moves[-1]: cost += 1.5 if mv != 'hold' else 0.6
            if len(prev_moves) > 1 and mv == prev_moves[-2] == prev_moves[-1]: cost += 2.0
            if n_ >= 5 and count.get(mv, 0) / float(n_) > 0.38: cost += 1.2
            if cost < bc:
                best, bc = mv, cost
        mv = best or 'hold'
        src = first if mv == first['move'] else alt if mv == alt['move'] else None
        # size
        size = 'INSERT' if flat else (src or first)['size']
        if second:
            size = 'MCU'
            if prev_sizes and prev_sizes[-1] in ('MCU', 'CU'): size = 'MS'
        if pk and not flat: size = 'MCU' if (is_h or unsaid) else 'CU'
        if not flat and prev_sizes and size == prev_sizes[-1] and size in SIZES_WIDE_TO_TIGHT:
            k = SIZES_WIDE_TO_TIGHT.index(size)
            wider = len(prev_sizes) > 1 and SIZE_RANK.get(prev_sizes[-2], 3) >= SIZE_RANK[size]
            k2 = max(1, k - 1) if (wider or k >= 4) else min(4, k + 1)
            size = SIZES_WIDE_TO_TIGHT[k2]
        if (is_h or unsaid) and size in ('CU', 'ECU'): size = 'MCU'
        if flat and prev_sizes[-3:] == ['INSERT'] * 3:
            r['note'] = (r.get('note', '') + ' FOUR INSERTS IN A ROW: give this one to a face (MS or MCU of who reads or who cares).').strip()
        # angle
        angle = (src or first)['angle']
        if flat: angle = 'pov' if w & POV_WORDS else 'eye'
        elif w & LOW_WORDS: angle = 'low'
        elif w & HIGH_WORDS and not is_h and not unsaid and size in ('WS', 'EWS', 'FS'): angle = 'high'
        elif size in ('MS', 'MCU') and w & OTS_WORDS and not second and r['situation'] in ('speaks', 'listens', 'refuses'): angle = 'ots'
        lens = (src or {}).get('lens') or {'EWS': 24, 'WS': 28, 'FS': 35, 'MS': 50, 'MCU': 65, 'CU': 85, 'INSERT': 50}.get(size, 35)
        c = {'size': size, 'angle': angle, 'lens': lens, 'move': mv, 'seconds': [r['seconds'], r['seconds']]}
        if is_h or unsaid:
            c, chg = cp.guarded(T, c)
            if chg: r['note'] = (r.get('note', '') + ' reverence: ' + '; '.join(chg)).strip()
        r.update({k: c[k] for k in ('size', 'angle', 'lens', 'move')})
        r['cam'] = MOVE_ENERGY.get(r['move'], 3)
        if key: r['key'] = key
        if pk: r['tag'] = 'peak'
        if last: r['tag'] = 'answer'
        if src and src['move'] == r['move']:
            r['why'] = src['why']; r['why_from'] = 'table'
        else:
            r['why'] = {'hold': 'The picture carries this line; a moving camera would compete with it.',
                        'slow push in': 'The line narrows to one thing: we go nearer as it is said, and settle on the word.',
                        'pull out': 'The detail was not the whole story: we draw back to see what stands around it.',
                        'rack focus': 'Two things are in the frame; the line moves from the first to the second.',
                        'tilt up': 'The size of the thing is the point: from its foot to its top.',
                        'arc': 'A small move round the person: we see what they cannot say.',
                        'pan reveal': 'The line turns from one thing to another; the camera turns with it.',
                        'enter by a doorway': 'We cross the threshold with the story: a new place, a new part.',
                        'crane up': 'One person becomes small in a large place.',
                        'punch in': 'The one hard beat of the video: the key word lands on the face.',
                        'handheld': 'Unrest: nothing here stands firm.'}.get(r['move'], 'The camera goes with the one who moves.')
            r['why_from'] = 'planner'
        prev_moves.append(r['move']); prev_sizes.append(r['size']); count[r['move']] = count.get(r['move'], 0) + 1
    for r in rows:
        for k in ('_flat', '_second', '_peak', '_i'):
            r.pop(k, None)
        r['seconds'] = round(r['seconds'], 2)
    # at least three heights when the video has eight shots or more with a real camera
    real = [r for r in rows if r['size'] != 'INSERT']
    kinds = {r['angle'] for r in real}
    notes = []
    if len(real) >= 8 and len(kinds) < 3:
        for r in real:
            if r['angle'] == 'eye' and r['size'] in ('WS', 'EWS', 'FS') and 'seq' not in r:
                r['angle'] = 'low'; r['note'] = (r.get('note', '') + ' height: this wide shot was put LOW so the video has more than one height; choose by eye.').strip()
                kinds.add('low')
                if len(kinds) >= 3 or sum(1 for x in real if x['angle'] == 'low') >= max(2, len(real) // 6):
                    break
        if len(kinds) < 3:
            notes.append('Fewer than three camera heights: put one more shot low (authority, awe) or, with no holy figure in it, high (smallness, how many).')
    faces = [r for r in rows if r['size'] in ('MCU', 'CU')]
    if not faces:
        notes.append('No close shot of a face in the whole plan: the viewer has nobody to feel with.')
    plan = {
        'video': video,
        '_how': 'A DRAFT made by `python tools/camera_pick.py plan` from docs/%s/beats.md. One row a shot, in order. Change any row; keep a reason in the STORY\'S words in `why` '
                '(a row whose `why_from` is still "table", "planner" or "sequence" has a borrowed reason and earns half in the camera score: rewrite it and delete `why_from`). '
                '`story` = story energy 0 to 10 (a first guess from words: correct it). `cam` = camera energy 0 to 10 of the move. `key` = the thing the viewer must SEE when its word is said: '
                'centred, the camera at rest. `holy`: the holy person in the picture, or "none". Check: python tools/camera_pick.py check %s ; score: python tools/qa_cine.py plan %s' % (video, video, video),
        'length': round(dur, 2),
        'peak': next((r['id'] for r in rows if r.get('tag') == 'peak'), None),
        'sequences': [{'id': q['id'], 'name': q['name'], 'from': beats[i]['id'], 'to': beats[j - 1]['id'], 'fit': sc, 'weak_fit': weak, 'check': q['check'], 'holy': q['holy_note']} for i, j, q, sc, weak in seqs],
        'energy': [{'beat': b['id'], 'at': b['t0'], 'story': story[k], 'why': story_why[k]} for k, b in enumerate(beats)],
        'notes': notes,
        'shots': rows,
    }
    return plan


def energy_graph(rows, width=60):
    """two lines of text: the story and the camera, over time"""
    if not rows:
        return ''
    dur = rows[-1]['at'] + rows[-1]['seconds']
    bars = ' ▁▂▃▄▅▆▇█'
    def line(key):
        out = ''
        for c in range(width):
            t = (c + 0.5) / width * dur
            r = next((x for x in rows if x['at'] <= t < x['at'] + x['seconds']), rows[-1])
            out += bars[max(0, min(8, int(round(float(r.get(key) or 0) / 10.0 * 8))))]
        return out
    return 'story   ' + line('story') + '\ncamera  ' + line('cam')
