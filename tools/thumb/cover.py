"""THE COVER FRAME: one frame of the finished video to choose as the Short's thumbnail in the YouTube phone app.

A mock is a plan for a picture somebody still has to draw. A cover frame needs no drawing at all: the owner picks it by
sliding along the video in the app. So it is judged AS IT IS: nothing is reframed, no lettering is taken out, no words are
added, and it must be easy to HIT, because a finger is a coarse tool.

  the steps   support.google.com/youtube/answer/10343433, read 2026-12-24 (Android wording; the iPhone page was not read):
              before upload: the last upload screen, Edit on the video's thumbnail, choose a frame, Done. After upload: channel
              page, Your videos, More beside the Short, Edit, choose a frame, Done. The app can do this, Studio cannot.

  refuse()    what no cover frame may be: no face, eyes shut, a head cut by the tiles, words over the face, a verse card, a red
              ring, a shock face, a picture of the reveal or the ending, the answer written on it, words another upload of this
              story already has on its thumbnail, too dark
  look        (given by thumb_lab.cover_look) opens the full-size picture of each frame about to be named: a three-bar cross
              refuses it, the hat is measured, and a short caption the small picture hid is found
  score()     100 points, every weight our own choice: figure 22 (big and whole in what the tiles show, known, not one of a
              crowd) · what happens 18 · eyes 16 · words 14 (none is best; a caption is half a sentence; three texts are too
              many) · story 12 · easy to hit 10 (how long the picture holds still, or the very start) · light and ground 8
  pick()      the best frame, moved to the middle of its still stretch when that costs next to nothing, and two spares from
              other scenes

Nothing here is a forecast. The swipe feed shows no thumbnail at all: this helps only where a Short is a tile among others."""
import math
from . import measure as ME, mock as MK, story as ST, surfaces as SF

W, H = 1080, 1920
WEIGHTS = {'figure': 22, 'event': 18, 'eyes': 16, 'words': 14, 'story': 12, 'hold': 10, 'light': 8}
HOLD = (0.2, 1.2)          # seconds the picture holds still: no points under the first, all from the second (our guess: the strip in the app is about 45 s wide)
SAME = 0.20                # head half-widths the head may drift, and
SIZE = 0.12                # ... the share its size may change, and it is still the same picture for a finger (our guess)
START = 0.05               # seconds: a picture that begins with the video is easy to hit, however short: the slider stays at the far left
CAPTION_TALL = 45          # px: unlisted lettering lower than this in the caption band is not a caption (Daniel's drawn page has rows of short strokes there; our captions stand 62 to 75)
CAPTION_X = 490            # px: the middle of the house captions (measured on Goliath, Cana, Daniel)
CAPTION_BAND = (0.60, 0.75)     # where the house captions stand (their middle, as a share of the height): lettering the probe does not list is a caption there, a headline elsewhere
HAT_CUT = 0.15             # the tiles may take this share of a tall hat's height; the bare head they may not touch (our guess)
FACE_COVERED = 0.02        # share of the head's box under lettering
DARK = 40                  # mean brightness: under this a tile is a black patch (our guess)
CLOSE = 2.0                # points: a frame nearer the middle of the still stretch is taken when it scores within this of the best
APART = 3.0                # seconds between the pick and a spare
STEPS = ('Before you upload: on the last upload screen tap Edit on the video\'s thumbnail, slide to the frame, tap Done.',
         'After you upload: your channel page, Your videos, the three dots beside the Short, Edit, slide to the frame, tap Done.')
SOURCE = 'support.google.com/youtube/answer/10343433, read 2026-12-24 (the Android wording; the iPhone buttons may differ a little)'


def _ramp(x, lo, hi): return max(0.0, min(1.0, (x - lo) / (hi - lo)))


def lettering(s):
    """what is written in the picture as it is -> (captions, other known words, headline lines the probe does not list). A caption
    the probe does not list stands in as '...'"""
    cap, kit, found = [], [], 0
    for t in s.get('texts') or []:
        if t.get('text'): (cap if t.get('role') == 'caption' else kit).append(t['text'].strip())
        elif t.get('role') == 'found':
            if in_caption_band(t['box']): cap.append('...')
            else: found += 1
    listed = [c for c in cap if c != '...']                        # one caption is on screen at a time: a listed one is that one
    return listed or cap, kit, found


def in_caption_band(box): return box[3] >= CAPTION_TALL and CAPTION_BAND[0] <= (box[1] + box[3] / 2) / H <= CAPTION_BAND[1]


def caption_words(s, story):
    """the caption's words. One the probe does not list cannot be read, so the words SPOKEN within 0.6 s stand in for it: a caption
    says what is being said"""
    cap = lettering(s)[0]; t = s.get('t', 0.0)
    if '...' not in cap: return ' '.join(cap)
    return ' '.join([c for c in cap if c != '...'] + [w['word'] for w in story.words if w['end'] >= t - 0.6 and w['start'] <= t + 0.6])


def tells_answer(s, story):
    """do the words baked into this picture hold the answer itself?"""
    return story.gives_answer(' '.join([caption_words(s, story)] + lettering(s)[1]))


def tells_ending(s, story):
    """does the lettering tell how it ends (OUT ALIVE)?"""
    return any(story.outcome(t, 'SCREEN')[0] for t in lettering(s)[1] + [caption_words(s, story)] if t)


def twin_words(s, story):
    """does the lettering hold the thumbnail words of another upload of this story? Two uploads with one thumbnail are twins"""
    have = [f' {ST.same_words(t)} ' for t in lettering(s)[1] + [caption_words(s, story)]]
    return any(ST.same_words(u) and f' {ST.same_words(u)} ' in h for u in story.used for h in have)


def in_view(p):
    """(share of the head from the top of its hair or hat to the chin that every tile shows, share that also stays above the
    title the phone's search tile writes, share of the bare head that every tile shows)"""
    safe = SF.safe_middle(W, H); top = MK.head_top(p); low = p['cy'] + p['rx']; tall = max(1.0, low - top)
    title = SF.from_tile(SF.by_id('shelf'), next(o['box'] for o in SF.by_id('shelf')['over'] if o['what'] == 'title'))[1] * H
    wide = max(0.0, min(W, p['cx'] + p['rx']) - max(0.0, p['cx'] - p['rx'])) / (2 * p['rx'])
    share = lambda floor: wide * max(0.0, min(floor, low) - max(safe[1], top)) / tall
    bare = wide * max(0.0, min(safe[3], low) - max(safe[1], p['cy'] - p['rx'])) / (2 * p['rx'])
    return share(safe[3]), share(title), bare


def refuse(s, story):
    """why this frame can never be the cover, in plain words; '' = it may be. s = a sample of thumb_lab.watch() with its 'q'"""
    q = s['q']; p = q.get('person')
    if p is None or p.get('nobody') or q.get('gate') == 'no front face': return 'no front face'
    if p.get('back'): return 'the back of a head'
    if q.get('open', 0) < 0.5 or p.get('seen') is False: return 'the eyes are shut or do not show'
    view = in_view(p)
    if view[0] < 1 - HAT_CUT or view[2] < 0.97: return 'the tiles cut the head'
    if q.get('text_over_head', 0) > FACE_COVERED: return 'words lie over the face'
    if p.get('face_clear', 1) < 0.75: return 'something covers the face'
    if q.get('shock'): return 'a shock face'
    if s.get('graphics'): return 'a verse card or page fills the picture'
    if q.get('place', 1) <= 0.55: return 'a picture of the reveal or the ending'
    if tells_answer(s, story): return 'the words on it give the answer'
    if tells_ending(s, story): return 'the words on it tell how it ends'
    if twin_words(s, story): return "another upload of this story has these words on its thumbnail"
    if s.get('luma', 99) < DARK: return 'too dark for a small tile'
    if q.get('event_kind') != 'fire' and ME.red_ring_or_arrow(s['small']) > ME.RED_MARK: return 'a red ring or arrow is drawn on it'
    return ''


def still(samples, i, story):
    """how far to each side the picture stays the same picture -> (first index, last index)"""
    p = samples[i]['q']['person']
    def same(j):
        o = samples[j]; r = o['q'].get('person')
        return (o['shot'] == samples[i]['shot'] and r is not None and not o['q'].get('_no') and math.hypot(r['cx'] - p['cx'], r['cy'] - p['cy']) < SAME * p['rx']
                and abs(r['rx'] / p['rx'] - 1) < SIZE)
    a = b = i
    while a > 0 and same(a - 1): a -= 1
    while b < len(samples) - 1 and same(b + 1): b += 1
    return a, b


def cut_text(s):
    """is a line of the lettering cut by the tiles' top or bottom? (a fifth of its box is air and outline)"""
    safe = SF.safe_middle(W, H); lines = [(t['box'][1], t['box'][3]) for t in s.get('texts') or [] if t.get('box') and t['box'][3] > 0]
    return any(0.2 < max(0.0, min(y + h, safe[1]) - y) / h < 1 or 0.2 < max(0.0, y + h - max(y, safe[3])) / h < 1 for y, h in lines)


def score(samples, i, story):
    """-> {'score', 'parts', 'a', 'b', 'hold', 'notes'} for a frame that is not refused"""
    s = samples[i]; q = s['q']; p = q['person']; a, b = still(samples, i, story); hold = samples[b]['t'] - samples[a]['t']
    share, above, _ = in_view(p); size = _ramp(2 * p['rx'] / W, 0.10, 0.38); cap, kit, found = lettering(s)
    sg = ME.subject_ground(s['small'], p['cx'] / 4, p['cy'] / 4, p['rx'] / 4)
    texts = (1 if cap else 0) + len(kit) + (1 if found else 0)
    words = max(0.0, (1.0 if not texts else 0.8 if texts == 1 and not cap else 0.6 if texts == 1 else 0.3 if texts == 2 else 0.0) - (0.2 if cut_text(s) else 0.0))
    parts = {'figure': (0.65 * size + 0.35 * q.get('known', 0.0)) * (0.5 + 0.5 * above) * (0.6 + 0.4 * q.get('one_s', 1.0)) * (0.5 + 0.5 * share), 'event': q.get('event', 0.0), 'eyes': q.get('eyes', 0.0), 'story': q.get('place', 0.0), 'hold': 1.0 if samples[a]['t'] <= START else _ramp(hold, *HOLD),
             'words': words, 'light': 0.4 * _ramp(s['luma'], DARK, 65) + 0.2 * _ramp(s['range'], 90, 135) + 0.4 * _ramp(sg['dL'], 8, 40)}
    return {'score': sum(WEIGHTS[k] * parts[k] for k in WEIGHTS), 'parts': parts, 'a': a, 'b': b, 'hold': hold, 'above': above, 'share': share, 'start': samples[a]['t'] <= START}


def why(s, r):
    """the reason, in plain words"""
    q = s['q']; p = q['person']; bits = []
    if q.get('known', 0) >= 1: bits.append('the figure people already know')
    bits.append(f"a face {2 * p['rx'] / W * 100:.0f} % of the picture's width, {'the face' if p.get('hat_room') is None else 'head and hat'} whole on every tile" if r['share'] > 0.97 else f"a face {2 * p['rx'] / W * 100:.0f} % of the picture's width")
    if q.get('event', 0) >= 0.3: bits.append(q['event_word'])
    if q.get('eyes', 0) >= 0.6: bits.append('eyes open' + (', on what happens' if q.get('eyes_word') == 'on what happens' else ', on the viewer'))
    bits.append(q['place_word'])
    bits.append('it is the very start of the video: leave the slider at the far left' if r['start'] else f"the picture holds still for {r['hold']:.1f} s, so a finger can find it" if r['hold'] >= 0.6 else 'the strongest picture the tool found')
    return '; '.join(bits)


def weak(s, r):
    """what is weak about it, said plainly ('' = nothing the tool can see)"""
    q = s['q']; p = q['person']; out = []; cap, kit, found = lettering(s)
    if r['share'] <= 0.97: out.append('the tiles cut the top of the hair or hat')
    if cut_text(s): out.append('the tiles cut a line of the lettering')
    if cap: out.append((f"the caption \"{' '.join(cap)}\"" if '...' not in cap else 'a caption') + " is in the picture (half a sentence)")
    if kit: out.append(f"the words \"{' · '.join(kit)}\" are in the picture")
    if found: out.append("the video's own headline is in the picture, and the tool did not read it: see that it neither repeats the title nor gives the answer")
    if q.get('event', 0) < 0.3: out.append('nothing happens in it: a resting face')
    if q.get('eyes', 0) < 0.6: out.append('the eyes: ' + str(q.get('eyes_word', '')))
    if 2 * p['rx'] / W < 0.22: out.append('the face is small on a tile')
    if r['above'] < 0.93: out.append("the phone's search tile writes the title over the chin")
    if r['hold'] < 0.6 and not r['start']: out.append(f"it holds still for only {r['hold']:.1f} s: check the picture before you tap Done")
    if q.get('others', 0) >= 2: out.append(f"{q['others'] + 1} heads of like size")
    return '; '.join(out)


def pick(samples, story, spares=2, look=None):
    """-> (picks, refused). picks = [{'i', 't', 'f', 'score', 'parts', 'from', 'to', 'hold', 'why', 'weak', 'words', 'said'}], the
    pick first, then up to `spares` from other scenes; refused = {reason: how many samples}. [] when no frame may be the cover.
    look(i, a, b) opens the full-size picture of sample i, which stays the same from a to b: it returns why that picture may not be
    the cover ('' = it may) and may add to the samples what only the full size shows (the hat's height, a short caption)."""
    refused = {}
    for s in samples:
        s['q']['_no'] = refuse(s, story)
        if s['q']['_no']: refused[s['q']['_no']] = refused.get(s['q']['_no'], 0) + 1
    rated = {i: score(samples, i, story) for i, s in enumerate(samples) if not s['q']['_no']}
    order = sorted(rated, key=lambda i: (-rated[i]['score'], i)); out = []; bad = set()
    for i in order:
        if len(out) > spares: break
        if i in bad: continue
        r = rated[i]; mid = (samples[r['a']]['t'] + samples[r['b']]['t']) / 2
        near = [j for j in range(r['a'], r['b'] + 1) if j in rated and rated[j]['score'] >= r['score'] - CLOSE]
        named = lambda j: bool(set(ST.content(' '.join(lettering(samples[j])[1]))) & set(ST.content(story.title)))      # the label there says a word of the title: a stranger knows it
        j = min(near or [i], key=lambda j: (not named(j), abs(samples[j]['t'] - mid), j)); kit = lettering(samples[j])[1]; a = b = j       # a label changes inside the stretch: only the part with this label is the same picture
        while a > r['a'] and lettering(samples[a - 1])[1] == kit: a -= 1
        while b < r['b'] and lettering(samples[b + 1])[1] == kit: b += 1
        if (a, b) != (r['a'], r['b']):
            mid = (samples[a]['t'] + samples[b]['t']) / 2; j = min([n for n in near if a <= n <= b] or [j], key=lambda n: (abs(samples[n]['t'] - mid), n))
        s = samples[j]; r = dict(rated[j], a=a, b=b, hold=samples[b]['t'] - samples[a]['t'], start=samples[a]['t'] <= START)
        if samples[r['a']]['t'] <= START and r['a'] in rated and rated[r['a']]['score'] >= r['score'] - 2 * CLOSE: j = r['a']; s = samples[j]; r = dict(rated[j], a=r['a'], b=r['b'], hold=r['hold'])      # the far left end of the slider
        if any(o['shot'] == s['shot'] or abs(o['t'] - s['t']) < APART for o in out): continue
        if look:
            no = look(j, r['a'], r['b']) or refuse(s, story)
            if no:
                refused[no] = refused.get(no, 0) + 1; bad.update(range(r['a'], r['b'] + 1)); bad.add(i); continue
            new = score(samples, j, story); r = dict(r, **{k: new[k] for k in ('score', 'parts', 'above', 'share')})
        cap, kit, found = lettering(s)
        out.append({'i': j, 't': s['t'], 'f': s['f'], 'shot': s['shot'], 'score': r['score'], 'parts': r['parts'], 'from': samples[r['a']]['t'], 'to': samples[r['b']]['t'], 'hold': r['hold'],
                    'why': why(s, r), 'weak': weak(s, r), 'words': ' / '.join(kit + ([' '.join(cap)] if cap else [])) or ("the video's headline" if found else ''), 'said': story.said_at(s['t'], 0.4)})
    out.sort(key=lambda o: -o['score'])                             # the full-size look can change the order
    return out, refused


def clock(t): return f"{int(t // 60)}:{t % 60:04.1f}"


def one_line(p, dur):
    """the pick as one sentence: where to stop, and why"""
    return f"{clock(p['t'])} (frame {p['f']}, {p['t'] / max(1e-6, dur) * 100:.0f} % of the way along; anywhere from {p['from']:.1f} to {p['to']:.1f} s is the same picture): {p['why']}"


def sheet(picks, frames, title, path):
    """the picks as they will look: each frame whole, and beside it the two tiles where it is seen most"""
    from PIL import Image, ImageDraw
    fw, fh, pad, head = 360, 640, 16, 74; tiles = [('shelf', 'phone search'), ('grid3', 'your Shorts tab (size: our guess)')]
    cell = fw + 170 + pad; im = Image.new('RGB', (len(picks) * (cell + pad) + pad, fh + head + 2 * pad), (24, 24, 28)); d = ImageDraw.Draw(im)
    for n, p in enumerate(picks):
        x = pad + n * (cell + pad); y = pad + head; fr = frames[p['f']]
        d.text((x, pad), ('THE COVER FRAME' if n == 0 else f'spare {n}') + f"  ·  {clock(p['t'])}  ·  frame {p['f']}", font=MK.font(24, 'uib'), fill=(255, 217, 59) if n == 0 else (225, 225, 228))
        d.text((x, pad + 32), f"score {p['score']:.0f}  ·  same picture from {p['from']:.1f} to {p['to']:.1f} s", font=MK.font(17, 'ui'), fill=(200, 200, 205))
        im.paste(MK.to_pil(fr).resize((fw, fh), Image.LANCZOS), (x, y)); ty = y
        for sid, name in tiles:
            t = MK.tile(fr, SF.by_id(sid), 0.92 if sid == 'shelf' else 1.0, title, 'dark')
            im.paste(t, (x + fw + 8, ty), t if t.mode == 'RGBA' else None); d.text((x + fw + 8, ty + t.height + 3), name[:26], font=MK.font(12, 'ui'), fill=(170, 170, 175)); ty += t.height + 28
    im.save(path, quality=92)
