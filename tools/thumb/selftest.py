"""SELF-TEST of the thumbnail lab: python tools/thumb_lab.py --self-test   (or: python tools/thumb/selftest.py)

It uses ONLY data it makes itself (drawn faces, drawn words, a small probe, a small story, a six second video) inside a
temporary folder that is gone afterwards. No project video, picture or page is read or written.
One line per check: `ok` or `FAIL` with the value seen. run() returns 0 (all passed) or 1.
KNOWN_OPEN lists checks that fail because of a reported bug that is still open: they are printed and do not fail the run."""
import contextlib, io, json, math, os, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE)
if TOOLS not in sys.path: sys.path.insert(0, TOOLS)

KNOWN_OPEN = {                        # check name -> the bug, as written in the bug list
}
VIDEO_NAME = 'zz_selftest_bread'      # a name no real video has

SKIN = (125, 170, 222); HAIR = (28, 34, 48); INK = (17, 22, 27)      # BGR


class Tally:
    def __init__(self): self.rows = []; self.open = []; self.times = []

    def ok(self, name, cond, seen=''):
        cond = bool(cond)
        if not cond and name in KNOWN_OPEN:
            self.open.append((name, KNOWN_OPEN[name])); print(f"  open {name}   [{seen}]"); return cond
        self.rows.append((name, cond)); print(f"  {'ok  ' if cond else 'FAIL'} {name}" + ('' if seen == '' else f"   [{seen}]"))
        return cond

    def section(self, title, fn, *a):
        print(title); t = time.time()
        try: fn(self, *a); self.times.append((title, time.time() - t))
        except Exception as e:
            import traceback
            tb = traceback.extract_tb(e.__traceback__)[-1]
            self.ok(f'{title}: runs to its end', False, f'{type(e).__name__}: {e} ({os.path.basename(tb.filename)}:{tb.lineno})')


# =============================================================== things we draw =============================================
def ground(w=1080, h=1920, top=(70, 45, 30), bottom=(40, 28, 22)):
    """a plain dark ground that gets darker downward"""
    import numpy as np
    k = np.linspace(0, 1, h)[:, None, None]
    return np.broadcast_to(np.array(top) * (1 - k) + np.array(bottom) * k, (h, w, 3)).astype(np.uint8).copy()


def face(img, cx, cy, rx, robe=(60, 60, 150), skin=SKIN, body=True):
    """a house-style person: robe, hair, a skin oval, two glossy dark oval eyes with a white highlight, a small mouth"""
    import cv2
    A = cv2.LINE_AA; e = lambda x, y, a, b, c, t=-1, a0=0, a1=360: cv2.ellipse(img, (int(round(x)), int(round(y))), (max(1, int(round(a))), max(1, int(round(b)))), 0, a0, a1, c, t, A)
    if body: e(cx, cy + 2.35 * rx, 1.35 * rx, 1.55 * rx, INK); e(cx, cy + 2.35 * rx, 1.30 * rx, 1.50 * rx, robe)
    e(cx, cy - 0.12 * rx, 1.07 * rx, 1.10 * rx, HAIR)
    e(cx, cy + 0.08 * rx, 0.93 * rx, 0.95 * rx, skin)
    gap = rx / 1.45; ew = 0.42 * gap; eh = 0.58 * gap
    for s in (-1, 1):
        x, y = cx + s * gap / 2, cy + 0.03 * rx
        e(x, y, ew / 2, eh / 2, (20, 22, 30)); e(x - 0.12 * ew, y - 0.2 * eh, 0.17 * ew, 0.15 * eh, (255, 255, 255))
        cv2.line(img, (int(x - 0.3 * gap), int(y - 0.52 * gap)), (int(x + 0.3 * gap), int(y - 0.55 * gap)), HAIR, max(1, int(0.05 * gap)), A)
    e(cx, cy + 0.5 * rx, 0.16 * rx, 0.06 * rx, (60, 70, 130), max(1, int(0.025 * rx)), 10, 170)
    return img


def words_on(img, text, **k):
    from thumb import mock as MK
    im, lines, fits = MK.draw_words(MK.to_pil(img), text, **k)
    return MK.to_bgr(im), lines, fits


def caption(img, text, y=1240, size=98):
    """a baked caption: white capitals, one yellow word, a thick black outline. -> (picture, box x, y, w, h)"""
    from PIL import ImageDraw
    from thumb import mock as MK
    im = MK.to_pil(img); d = ImageDraw.Draw(im); f = MK.font(size, 'thumb'); st = 9
    b = d.textbbox((0, 0), text, font=f); x = (img.shape[1] - (b[2] - b[0])) / 2 - b[0]
    first, rest = text.split(' ', 1)
    d.text((x, y), text, font=f, fill=MK.WHITE, stroke_width=st, stroke_fill=MK.BLACK)
    d.text((x, y), first, font=f, fill=MK.YELLOW)
    b = d.textbbox((x, y), text, font=f, stroke_width=st)
    return MK.to_bgr(im), (b[0], b[1], b[2] - b[0], b[3] - b[1])


def person_at(cx, cy, rx, **more):
    q = {'rid': 'a', 'cx': cx, 'cy': cy, 'rx': rx, 'top': cy - rx, 'bottom': cy + rx, 'back': False, 'turn': 0.0, 'pitch': 0.0, 'tilt': 0.0, 'lid': [0.12, 0, 0], 'm': [18, 0, 0, 0],
         'face_clear': 1.0, 'cover': {}, 'cover_n': 0, 'hands': [], 'look': {}, 'body': {}, 'id': None, 'frame': 0}
    q.update(more); return q


def near(a, b, tol): return abs(a - b) <= tol


# =============================================================== 1. surfaces ===============================================
def _raises(fn, kind):
    try: fn()
    except kind: return True
    return False


def face_share(S, g, deg): return 2 * S.VIEW_MM['phone'] * math.tan(math.radians(deg / 2)) / (g['tile_w'] * 64.6 / 390)      # so wide a thing, as a share of the picture's width


def own(**k):
    """a surface of our own, so that no check hangs on the numbers of a real one (those change with YouTube)"""
    d = {'id': 'own', 'name': 'our own test surface', 'device': 'phone', 'tile_w': 120, 'ratio': 9 / 16, 'crop': 'fill', 'shows': 'thumbnail', 'over': [], 'weight': 1.0, 'cols': 3, 'source': 'the self-test', 'confidence': 'certain'}
    d.update(k); return d


def t_surfaces(T):
    from thumb import surfaces as S
    real = S.thumb_surfaces(); ids = [s['id'] for s in real]
    T.ok('table: the swipe feed shows the video, not the thumbnail', 'feed' not in ids and S.by_id('feed')['shows'] != 'thumbnail' and len(ids) >= 3, ids)
    T.ok('table: every thumbnail surface has a width, a shape and a confidence word', all(s['tile_w'] > 0 and 0.3 < s['ratio'] < 2.5 and s['confidence'].startswith(('certain', 'strong', 'debated', 'weak', 'our guess')) for s in real), [(s['id'], s['tile_w'], round(s['ratio'], 2), s['confidence']) for s in real])
    T.ok('table: the weights add up to 1', near(sum(s['weight'] for s in S.SURFACES), 1.0, 0.01), round(sum(s['weight'] for s in S.SURFACES), 4))
    T.ok('table: no id is used twice, and an unknown id is an error', len({s['id'] for s in S.SURFACES}) == len(S.SURFACES) and _raises(lambda: S.by_id('no such surface'), KeyError))
    T.ok('table: every covered box lies inside its tile', all(0 <= o['box'][0] < o['box'][2] <= 1 and 0 <= o['box'][1] < o['box'][3] <= 1 for s in S.SURFACES for o in s['over']))
    vis = S.picture_rect(own(ratio=2 / 3))[1]
    T.ok('surfaces: a 2 by 3 tile cuts 7.8 % off the top and the bottom of a 9:16 picture', near(100 * vis[1], 7.8, 0.2) and near(100 * (1 - vis[3]), 7.8, 0.2) and vis[0] == 0 and vis[2] == 1, [round(v, 4) for v in vis])
    a = S.angle_deg(2 * S.VIEW_MM['phone'] * math.tan(math.radians(0.5)), 'phone')
    T.ok('surfaces: a one degree thing at phone distance measures 1.00 degree', near(a, 1.0, 0.001), f'{a:.4f}')
    T.ok('surfaces: the same size is a smaller angle on a computer and smaller still on a television', S.angle_deg(10, 'phone') > S.angle_deg(10, 'desktop') > S.angle_deg(10, 'tv') > 0)
    tb, vis, pw = S.picture_rect(own(ratio=16 / 9, crop='pillar'))
    T.ok('surfaces: a 16:9 slot shows the tall picture whole and narrow', vis == [0, 0, 1, 1] and near(pw, (9 / 16) ** 2, 1e-6) and near(tb[2] - tb[0], pw, 1e-6), f'{pw:.4f} of the tile width')
    sq = {'ratio': 4 / 5, 'crop': 'fill', 'device': 'phone', 'tile_w': 100}
    b = S.to_tile(sq, [0.1, 0.02, 0.9, 0.10]); m = S.to_tile(sq, [0.25, 0.45, 0.75, 0.55])
    T.ok('surfaces: a 4:5 tile cuts words at the very top and keeps the middle', S.inside_share(b) < 0.01 and near(S.inside_share(m), 1.0, 1e-6), f'top {S.inside_share(b):.2f}, middle {S.inside_share(m):.2f}')
    nar = {'ratio': 1 / 2, 'crop': 'fill', 'device': 'phone', 'tile_w': 100}; e = S.to_tile(nar, [0.0, 0.4, 0.2, 0.6])
    T.ok('surfaces: a tile narrower than 9:16 cuts the sides', near(S.inside_share(e), (0.2 - (1 - 8 / 9) / 2) / 0.2, 0.001), f'{S.inside_share(e):.3f}')
    T.ok('surfaces: overlap is the share of the FIRST box', near(S.overlap_share([0, 0, 1, 1], [0.5, 0, 1, 1]), 0.5, 1e-9) and near(S.overlap_share([0.5, 0, 1, 1], [0, 0, 1, 1]), 1, 1e-9) and S.overlap_share([0, 0, .2, .2], [.5, .5, 1, 1]) == 0)
    g = own(); r = S.read_on(g, 0.5, [0.05, 0.16]); mm = 0.5 * g['tile_w'] * 64.6 / 390
    want = math.degrees(2 * math.atan(mm / (2 * S.VIEW_MM['phone'])))
    T.ok('surfaces: a half-width head on a 120 point tile gives the angle worked out by hand', near(r['head_deg'], want, 0.001) and r['face'] == 'reads', f"{r['head_deg']:.3f} degrees, {r['face']}")
    f = [S.read_on(g, h)['face'] for h in [face_share(S, g, S.READ['face_fail'] - 0.05), face_share(S, g, S.READ['face_glance'] - 0.05), face_share(S, g, S.READ['face_glance'] + 0.05)]]
    T.ok('surfaces: a growing face goes from lost to small to reads', f == ['lost', 'small', 'reads'], f)
    cap = lambda deg: face_share(S, g, deg)
    lo, hi = S.READ['word_fail'], S.READ['word_glance']; mid = (lo + hi) / 2
    w = [S.read_on(g, None, [cap(x) for x in c])['words'] for c in ((lo - 0.01, 0.6), (mid, 0.6), (hi + 0.01, 0.6), (mid, mid))]
    T.ok('surfaces: one tiny line loses the words even beside a big key word, and nothing big enough loses them too', w == ['lost', 'small', 'reads', 'lost'], w)
    T.ok('surfaces: the reading floors are in order and in a sane range', 0.2 < lo < hi < 0.6 and S.READ['face_fail'] < S.READ['face_glance'], S.READ)
    o = own(over=[{'what': 'title (two lines)', 'box': [0, 0.8, 1, 1]}, {'what': 'new badge', 'box': [0, 0.7, 0.3, 0.8], 'hides': False}])
    T.ok('surfaces: words under the title are hidden, words beside a badge only may be touched, words on top are clear', [([n for n, _ in h], m) for h, m in (S.covers(o, [0.4, 0.85, 0.9, 0.95]), S.covers(o, [0, 0.7, 0.4, 0.78]), S.covers(o, [0.1, 0.1, 0.9, 0.3]))] == [(['title'], []), ([], ['new badge']), ([], [])])
    b = S.safe_middle(1080, 1920); b2 = S.safe_middle(2160, 3840)
    T.ok('surfaces: the safe middle is centred, 2 wide by 3 high, and grows with the picture', near((b[2] - b[0]) / (b[3] - b[1]), 2 / 3, 1e-6) and near(b[0] + b[2], 1080, 1e-6) and near(b[1] + b[3], 1920, 1e-6) and all(near(2 * x, y, 1e-6) for x, y in zip(b, b2)), b)


# =============================================================== 2. the words and the story ================================
LINES = [('Why did the baker hide?', 0.0), ('Tell no one.', 2.2), ('He baked all night in the cold kitchen.', 3.4), ('Footprints in the snow gave him away.', 6.2), ('He was feeding his enemy.', 9.0)]
TITLE = 'Why the Baker Hid His Bread'
BEATS = """# demo
## THE SPINE
- question: why did the baker hide
- answer: he was feeding his enemy
- who: the baker

## BEATS
### B1 · the empty table
[TIME / BEAT] 0.0 - 2.2
- link: HOOK
- opens: why did he hide
[VOICEOVER]
Why did the baker hide?
[2D VISUAL & CHARACTER ACTING]
- seen: a cold table, a cracked plate, an old chair by the wall
- acting: nobody is in the room

### B2 · hush
[TIME / BEAT] 2.2 - 6.2
- link: BUT he asks for silence
- plants: CLUE
- holds: why did he hide
[VOICEOVER]
Tell no one.
He baked all night in the cold kitchen.
[2D VISUAL & CHARACTER ACTING]
- seen: the baker puts a finger to his lips
- acting: eyes wide on the viewer

### B3 · footprints
[TIME / BEAT] 6.2 - 9.0
- link: BUT the snow keeps his tracks
- pays: REVEAL
[VOICEOVER]
Footprints in the snow gave him away.
[2D VISUAL & CHARACTER ACTING]
- seen: the baker caught in the snow at night, footprints behind him, a loaf under his arm
- acting: he looks back at the viewer, eyes wide

### B4 · the enemy
[TIME / BEAT] 9.0 - 11.0
- link: THEREFORE we follow him
- pays: MAIN
[VOICEOVER]
He was feeding his enemy.
[2D VISUAL & CHARACTER ACTING]
- seen: an old soldier eats the bread
"""


def make_root(root):
    d = os.path.join(root, 'docs', VIDEO_NAME); os.makedirs(d); os.makedirs(os.path.join(root, 'src', 'data'))
    wr = lambda p, s: open(p, 'w', encoding='utf-8', newline='\n').write(s)
    wr(os.path.join(d, 'beats.md'), BEATS)
    wr(os.path.join(d, 'youtube.md'), f'# Upload\n\n## Titles\n1. **{TITLE}**\n2. **Another One**\n\n## Thumbnail\nWords: TELL NO ONE over his face.\n\n## Description\nText\n')
    wr(os.path.join(d, 'hook_lab.json'), json.dumps({'titles': ['A Title From The Lab'], 'base_plan': {'familiar_named': 'baker'}, 'thumbs': [
        {'words': 'CAUGHT AT NIGHT', 'picture': 'the baker caught in the snow at night, a loaf under his arm, footprints behind him', 'proves': 'the footprints in the snow lead to him'}]}))
    ws = []
    for text, t in LINES:
        for w in text.split(): ws.append({'word': w, 'start': round(t, 2), 'end': round(t + 0.28, 2)}); t += 0.32
    wr(os.path.join(root, 'src', 'data', VIDEO_NAME + '_words.json'), json.dumps(ws))
    return ws


def t_story(T, root):
    from thumb import story as ST
    s = ST.Story(root, VIDEO_NAME)
    T.ok('story: the title is the bold first title of the upload page', s.title == TITLE, s.title)
    T.ok('story: a title given by hand wins', ST.find_title(root, VIDEO_NAME, 'By Hand')[0] == 'By Hand')
    T.ok('story: with no upload page the hook lab title is used, with neither there is none', _lab_title(root) == ('A Title From The Lab', ''), _lab_title(root))
    T.ok('story: the upload page names the thumbnail words', ST.pack_thumb_words(root, VIDEO_NAME) == 'TELL NO ONE', ST.pack_thumb_words(root, VIDEO_NAME))
    T.ok('story: tokens keep an apostrophe and drop marks', ST.tokens("Don't tell, ever!") == ["Don't", 'tell', 'ever'], ST.tokens("Don't tell, ever!"))
    T.ok('story: content drops small words and joins plurals', ST.content('the loaves of his bakers') == ST.content('loaves baker'), ST.content('the loaves of his bakers'))
    T.ok('story: the narration splits into its five sentences', [x['text'] for x in s.sentences] == [l for l, _ in LINES], len(s.sentences))
    c = ST.clauses([{'word': w, 'start': i, 'end': i + 1} for i, w in enumerate('Stop, he said. Go'.split())])
    T.ok('story: clauses split at a comma but only a full stop ends a sentence', [x['text'] for x in c] == ['Stop,', 'he said.', 'Go'] and [x['sentence_end'] for x in c] == [False, True, True], [x['text'] for x in c])
    b = {x['id']: x for x in s.beats}
    T.ok('beats: four beats with their times', list(b) == ['B1', 'B2', 'B3', 'B4'] and (b['B3']['t0'], b['B3']['t1']) == (6.2, 9.0), {k: (v['t0'], v['t1']) for k, v in b.items()})
    T.ok('beats: the spoken words of a beat are read, not its picture notes', b['B2']['vo'] == 'Tell no one. He baked all night in the cold kitchen.', b['B2']['vo'])
    T.ok('beats: the answer, the reveal, the question and the clue are told apart', [b[k]['is_answer'] for k in b] == [False, False, False, True] and [b[k]['is_reveal'] for k in b] == [False, False, True, False] and b['B1']['asks'] and b['B2']['clue'] and not b['B3']['clue'])
    T.ok('beats: the spine gives the answer', s.answer == 'he was feeding his enemy', s.answer)
    p = [s.place(t)[0] for t in (3.0, 7.0, 10.0)]
    T.ok('story: a clue beat scores over a reveal, and a reveal over the answer', p[0] > p[1] > p[2], p)
    T.ok('story: what is said at a second', s.said_at(6.5) == LINES[3][0], s.said_at(6.5))
    fl = lambda w: s.check_words(w)[0]
    T.ok('words: a good option passes', fl('TELL NO ONE') == [], fl('TELL NO ONE'))
    T.ok('words: four words fail, three do not', any('4 words' in x for x in fl('TELL NO ONE EVER')) and not any('at most' in x for x in fl('TELL NO ONE')), fl('TELL NO ONE EVER'))
    T.ok('words: repeating the title fails', any('title' in x for x in fl('THE HIDDEN BREAD')) or any('title' in x for x in fl('BAKER BREAD')), fl('BAKER BREAD'))
    T.ok('words: a small word that stands in the title fails too', fl('WHY?') != [] and fl('WHO?') == [], (fl('WHY?'), fl('WHO?')))
    T.ok('words: giving the answer away fails', any('answer' in x for x in fl('FEEDING HIS ENEMY')), fl('FEEDING HIS ENEMY'))
    T.ok('words: bait fails', any('bait' in x for x in fl('SHOCKING NIGHT')) and any('bait' in x for x in fl("YOU WON'T BELIEVE")), fl('SHOCKING NIGHT'))
    T.ok('words: no words at all is a fault', fl('') != [], fl(''))
    T.ok('words: a very long word is a note, not a fault', fl('UNRECOGNISABLE NIGHT') == [] and any('letter' in n for n in s.check_words('UNRECOGNISABLE NIGHT')[1]), s.check_words('UNRECOGNISABLE NIGHT')[1])


def _lab_title(root):
    from thumb import story as ST
    with tempfile.TemporaryDirectory(dir=root) as r2:
        d = os.path.join(r2, 'docs', 'v'); os.makedirs(d); none = ST.find_title(r2, 'v')[0]
        with open(os.path.join(d, 'hook_lab.json'), 'w', encoding='utf-8') as f: json.dump({'titles': ['A Title From The Lab']}, f)
        return ST.find_title(r2, 'v')[0], none


def t_options(T, root):
    from thumb import story as ST
    s = ST.Story(root, VIDEO_NAME)
    at = lambda t, **k: s.options(t, **k)
    snow = at(7.0, people_ids=('baker',), limit=12); empty = at(1.0, limit=12); lips = at(2.6, people_ids=('baker',), limit=12)
    words = lambda o: [x['words'] for x in o]
    T.ok('options: the hook lab idea is offered where the picture proves it', any(o['from'] == 'LAB' and o['words'] == 'CAUGHT AT NIGHT' for o in snow), words(snow)[:4])
    T.ok('options: it is NOT offered at a moment that does not prove it', 'CAUGHT AT NIGHT' not in words(empty), words(empty)[:4])
    T.ok('options: nor at a moment that shares only one of its words', 'CAUGHT AT NIGHT' not in words(lips), words(lips)[:4])
    pv = {w: [round(s.proof(w, t)[0], 2) for t in (1.0, 2.6, 7.0, 10.0)] for w in ('CAUGHT AT NIGHT', 'TELL NO ONE', 'HE IS IT', 'PURPLE CAMEL')}
    T.ok('proof: the exact words said nearby prove an option fully', pv['TELL NO ONE'][1] == 1.0 and pv['TELL NO ONE'][3] < 0.5, pv['TELL NO ONE'])
    T.ok('proof: the picture notes prove it at their own beat most of all', pv['CAUGHT AT NIGHT'][2] == max(pv['CAUGHT AT NIGHT']) >= 0.5 > pv['CAUGHT AT NIGHT'][0], pv['CAUGHT AT NIGHT'])
    T.ok('proof: small words alone, and words from nowhere, prove nothing', pv['HE IS IT'] == [0, 0, 0, 0] and pv['PURPLE CAMEL'] == [0, 0, 0, 0], (pv['HE IS IT'], pv['PURPLE CAMEL']))
    T.ok('proof: a label on the screen counts as proof', s.proof('THREE LOAVES', 1.0, [{'text': 'three loaves'}])[0] >= 0.5 > s.proof('THREE LOAVES', 1.0)[0], (s.proof('THREE LOAVES', 1.0, [{'text': 'three loaves'}]), s.proof('THREE LOAVES', 1.0)))
    T.ok('options: a whole short spoken line is offered where it is said', 'TELL NO ONE' in words(lips), words(lips)[:4])
    T.ok('options: a line said six seconds away is not', 'TELL NO ONE' not in words(at(10.0, limit=30)), words(at(10.0))[:4])
    said = {w['word'].strip('.,?').upper(): w['start'] for w in s.words}      # COLD KITCHEN is said from 5.3 s on
    T.ok('options: spoken words are not offered four seconds before they are said', 'COLD KITCHEN' not in words(at(1.0, limit=30)) and 'COLD KITCHEN' in words(at(5.0, limit=30)), (f"said at {said['COLD']:.1f} s", words(at(1.0, limit=30))))
    g = {w: ST.opens_gap(w) for w in ('TELL NO ONE', 'WHO KNEW?', "DON'T LOOK", '3 LOAVES', 'COLD KITCHEN', 'GAVE HIM AWAY', '')}
    T.ok('options: words that open a gap are told from flat ones', g == {'TELL NO ONE': True, 'WHO KNEW?': True, "DON'T LOOK": True, '3 LOAVES': True, 'COLD KITCHEN': False, 'GAVE HIM AWAY': False, '': False}, g)
    good = [o['gap'] for o in at(2.6, limit=30, screen_texts=[{'text': 'cold snow', 'role': 'label'}]) if not o['faults']]
    T.ok('options: a gap stands before a flat line', True in good and False in good and good == sorted(good, reverse=True), good)
    ws = [{'word': w, 'start': i * 0.4, 'end': i * 0.4 + 0.3} for i, w in enumerate("You'd guess he stole the bread, but he was kind. Then he left.".split())]
    sp = ST.guess_spans(ws); T.ok('options: a guess the video takes back ends at its "but"', len(sp) == 1 and sp[0][0] == 0 and near(sp[0][1], ws[5]['end'], 1e-6), sp)
    s2 = ST.Story(root, VIDEO_NAME); s2.words = ws; s2.clauses = ST.clauses(ws); o = {x['words']: x['faults'] for x in s2.options(1.0, limit=30)}
    T.ok('options: words from such a guess are not offered as clean ones', any('STOLE' in w for w in o) and all(any('guess' in q for q in f) for w, f in o.items() if 'STOLE' in w), o)
    mix = at(8.8, limit=30); bad = [bool(o['faults']) for o in mix]
    T.ok('options: faulty ones never stand before clean ones', any(bad) and not all(bad) and bad == sorted(bad), f'{bad.count(False)} clean, {bad.count(True)} faulty')
    T.ok('options: none that is marked clean has more than three words', all(len(ST.tokens(o['words'])) <= 3 for t in (1.0, 2.6, 7.0, 9.5) for o in at(t, limit=30) if not o['faults']))
    scr = at(1.0, screen_texts=[{'role': 'label', 'text': 'THREE LOAVES'}, {'role': 'caption', 'text': 'COLD PLATE'}], limit=30)
    T.ok('options: a label on screen is offered, a caption is not', any(o['from'] == 'SCREEN' and o['words'] == 'THREE LOAVES' for o in scr) and 'COLD PLATE' not in words(scr), words(scr)[:4])


# =============================================================== 3. the probe =============================================
def make_probe(path):
    head = lambda rid, x, y, r, op=1, **i: {'rid': rid, 'part': 'head', 'op': op, 'info': i, 'scr': {'c': [x, y], 'r': [x + r, y], 't': [x, y - 1.1 * r], 'b': [x, y + 1.2 * r]}, 'cover': {'n': 10, 'face': 8, 'text': 2}}
    rig = lambda rid, **i: {'rid': rid, 'part': 'rig', 'info': i, 'scr': {'neck': [540, 1000]}}
    cam = lambda x: {'cam': {'pos': [x, 1.5, 10], 'target': [x, 1.5, 0], 'fov': 30}, 'chars': [{'id': 'baker', 'pos': [0, 0, 0], 'h': 1.9}, {'id': 'soldier', 'pos': [1.0, 0, 0], 'h': 1.9}]}
    fr = [head('p1', 540, 953, 100), rig('p1', turn=0, lid=[0.12, 0, 0], m=[18, 0, 0, 0]),
          {'rid': 'p1', 'part': 'handr', 'op': 1, 'info': {'kind': 'point', 'held': False}, 'scr': {'w': [560, 1100], 'x': [560, 1010]}},
          head('p2', 900, 953, 60, back=True), rig('p2'), head('ghost', 200, 900, 80, op=0.2)]
    p = {'comp': 'Demo', 'every': 3, 'viewport': [1080, 1920], 'frames': {'0': fr, '3': fr, '6': fr}, 'cams': {'0': [cam(0)], '3': [cam(0.05)], '6': [cam(4)]},
         'texts': {'0': {'items': [{'role': 'label', 'text': 'HI', 'op': 1, 'box': [1, 2, 3, 4]}, {'role': 'label', 'text': 'GONE', 'op': 0.1, 'box': [1, 2, 3, 4]}]}}}
    with open(path, 'w', encoding='utf-8') as f: json.dump(p, f)


def t_probe(T, tmp):
    from thumb import probe as P
    path = os.path.join(tmp, 'demo_probe.json'); make_probe(path); p = P.load(path)
    q = {x['rid']: x for x in P.people(p, 1)}
    T.ok('probe: visible heads are read, a faded one is left out', set(q) == {'p1', 'p2'}, sorted(q))
    a = q['p1']
    T.ok('probe: the head has its centre, half width, top, bottom and clear share', (a['cx'], a['cy'], round(a['rx'], 3), round(a['top'], 2), round(a['bottom'], 2), a['face_clear']) == (540, 953, 100, 843, 1073, 0.8), (a['cx'], a['cy'], a['rx'], a['top'], a['bottom'], a['face_clear']))
    T.ok('probe: heads get the names of the people who stand there', (q['p1']['id'], q['p2']['id']) == ('baker', 'soldier'), (q['p1']['id'], q['p2']['id']))
    T.ok('probe: a frame far from any probed one gives nobody', P.people(p, 60) == [])
    T.ok('probe: only texts that can be seen are read', [t['text'] for t in P.texts(p, 0)] == ['HI'], [t['text'] for t in P.texts(p, 0)])
    T.ok('probe: a camera jump is a cut, a small drift is not', P.cuts(p) == [6], P.cuts(p))
    cam = {'pos': [0, 1.5, 10], 'target': [0, 1.5, 0], 'fov': 30}
    x, y, dep = P.project(cam, [0, 1.5, 0]); H = 2 * 10 * math.tan(math.radians(15))
    T.ok('camera: the point looked at is the middle of the picture', near(x, 540, 1e-6) and near(y, 960, 1e-6) and near(dep, 10, 1e-6), (round(x, 2), round(y, 2), round(dep, 2)))
    x2, y2, _ = P.project(cam, [1, 2.5, 0])
    T.ok('camera: one metre right and up moves by 1920 / picture height pixels', near(x2 - 540, 1920 / H, 0.01) and near(960 - y2, 1920 / H, 0.01), (round(x2, 1), round(y2, 1)))
    T.ok('camera: the picture height at the subject', near(P.shot_height(cam, [0, 1.5, 0]), H, 1e-6), round(P.shot_height(cam, [0, 1.5, 0]), 3))
    yw, el = P.yaw_elev({'pos': [5, 5 * math.sqrt(2), 5]}, [0, 0, 0])
    T.ok('camera: yaw and elevation of 45 degrees', near(yw, 45, 1e-6) and near(el, 45, 1e-6), (round(yw, 2), round(el, 2)))
    e = lambda **k: P.eyes_state(person_at(540, 900, 100, **k))
    T.ok('eyes: open and on the viewer', e()[0] == 1 and e()[1] == 1 and e()[2] == 'on the viewer', e())
    T.ok('eyes: shut, half shut, turned away and the back of the head', [e(lid=[0.9, 0, 0])[2], e(lid=[0.55, 0, 0])[2], e(turn=-0.62)[2], e(back=True)[2]] == ['shut', 'half shut', 'turned away', 'back of the head'], [e(lid=[0.9, 0, 0])[2], e(lid=[0.55, 0, 0])[2], e(turn=-0.62)[2], e(back=True)[2]])
    f = lambda **k: P.feeling(person_at(540, 900, 100, **k))
    T.ok('feeling: a resting face scores nothing, a strong one scores more', f()[0] < 0.05 and f()[1] == 'a resting face' and f(lid=[0, 0, 0], m=[18, -8, 9, 0])[0] > 0.6, (f(), f(lid=[0, 0, 0], m=[18, -8, 9, 0])))
    T.ok('feeling: a smile and a turned-down mouth are told apart', 'smile' in f(m=[18, 8, 0, 0])[1] and 'down' in f(m=[18, -8, 0, 0])[1], (f(m=[18, 8, 0, 0])[1], f(m=[18, -8, 0, 0])[1]))
    T.ok('feeling: a wide open mouth is a shock face, a speaking one is not', P.shock_face(person_at(540, 900, 100, m=[18, 0, 16, 0])) and not P.shock_face(person_at(540, 900, 100, m=[18, 0, 4, 0])))
    h = lambda x, y, **k: P.gesture(person_at(540, 900, 100, hands=[dict({'side': 'r', 'w': [x, y + 60], 'tip': [x, y], 'kind': 'x', 'held': False, 'behind': False}, **k)], body={'neck': [540, 1010]}))
    T.ok('gesture: at the face, raised, holding, idle', [h(560, 960)[0], h(760, 850)[0], h(700, 1300, held=True)[0], h(700, 1300)[0]] == [1.0, 0.7, 0.45, 0.0], [h(560, 960)[0], h(760, 850)[0], h(700, 1300, held=True)[0], h(700, 1300)[0]])
    T.ok('gesture: a hand behind the body does not count', h(560, 960, behind=True)[0] == 0)


# =============================================================== 4. faces, letters, measures ===============================
def t_faces(T):
    import numpy as np
    from thumb import faces as F
    for name, (cx, cy, rx) in {'close': (540, 1100, 270), 'medium': (400, 900, 110), 'far': (700, 800, 48)}.items():
        d = F.find_faces(face(ground(), cx, cy, rx))
        good = len(d) == 1 and math.hypot(d[0]['cx'] - cx, d[0]['cy'] - cy) < 0.15 * rx and near(d[0]['rx'] / rx, 1, 0.12)
        T.ok(f'faces: a {name} drawn face is found at its place and size', good, [(round(x['cx']), round(x['cy']), round(x['rx'])) for x in d])
    two = face(face(ground(), 300, 900, 130), 780, 900, 130)
    d = F.find_faces(two); T.ok('faces: two people are two faces', sorted(round(x['cx'] / 100) for x in d) == [3, 8], [round(x['cx']) for x in d])
    import cv2
    d = F.find_faces(cv2.resize(face(ground(), 540, 1100, 270), (540, 960), interpolation=cv2.INTER_AREA))
    T.ok('faces: a half-size picture gives the answer in its own pixels', len(d) == 1 and near(d[0]['cx'], 270, 8) and near(d[0]['rx'], 135, 16), [(round(x['cx']), round(x['rx'])) for x in d])
    q = person_at(540, 1100, 270); shut = ground(); cv2.ellipse(shut, (540, 1100), (250, 255), 0, 0, 360, SKIN, -1); [cv2.line(shut, (x - 45, 1108), (x + 45, 1108), INK, 9) for x in (447, 633)]
    T.ok('faces: the picture says whether the eyes are open, whatever the probe says', (F.eyes_seen(face(ground(), 540, 1100, 270), q), F.eyes_seen(shut, q), F.eyes_seen(shut, person_at(540, 1100, 30))) == (True, False, None), (F.eyes_seen(face(ground(), 540, 1100, 270), q), F.eyes_seen(shut, q)))
    T.ok('faces: none in a plain picture', F.find_faces(ground()) == [])
    noise = np.random.default_rng(7).integers(0, 256, (960, 1080, 3), dtype=np.uint8)
    T.ok('faces: none in random noise', F.find_faces(noise) == [], len(F.find_faces(noise)))
    blank = ground(); cv2.ellipse(blank, (540, 1100), (260, 270), 0, 0, 360, SKIN, -1)
    T.ok('faces: a skin oval with no eyes is not a face', F.find_faces(blank) == [])
    matte = blank.copy(); [cv2.ellipse(matte, (x, 1108), (39, 54), 0, 0, 360, (20, 22, 30), -1) for x in (447, 633)]
    T.ok('faces: two dull dark holes with no gloss are not eyes', F.find_faces(matte) == [])
    T.ok('faces: dark dots on a blue wall are not a face', F.find_faces(face(ground(), 540, 1100, 270, skin=(200, 150, 90))) == [])


def t_letters(T):
    import numpy as np
    from thumb import letters as LT, surfaces as S
    xy = lambda L: [L['box'][0], L['box'][1], L['box'][0] + L['box'][2], L['box'][1] + L['box'][3]]
    pic, lines, _ = words_on(ground(), 'TELL NO ONE'); f = LT.find_lines(pic); s = LT.summary(f)
    T.ok('letters: TELL / NO ONE is two lines, three words, nine letters', (s['lines'], s['words'], s['letters']) == (2, 3, 9), s)
    T.ok('letters: capital heights match the drawn ones within 6 %', len(f) == 2 and all(near(a['cap'] / b['cap'], 1, 0.06) for a, b in zip(f, lines)), [(round(a['cap']), round(b['cap'])) for a, b in zip(f, lines)])
    T.ok('letters: the lead is white and the key is yellow', [x['colour'] for x in f] == ['white', 'yellow'], [x['colour'] for x in f])
    T.ok('letters: the boxes lie on the drawn words', len(f) == 2 and all(S.overlap_share(xy(a), xy(b)) > 0.97 and S.overlap_share(xy(b), xy(a)) > 0.88 for a, b in zip(f, lines)), [tuple(round(v) for v in x['box']) for x in f])
    n = {w: LT.summary(LT.find_lines(words_on(ground(), w)[0]))['words'] for w in ("DON'T TELL", 'WHO KNEW?', 'CAUGHT')}
    T.ok('letters: an apostrophe and a question mark do not add words', n == {"DON'T TELL": 2, 'WHO KNEW?': 2, 'CAUGHT': 1}, n)
    cap, box = caption(face(ground(), 540, 800, 200), 'COLD KITCHEN'); f = LT.find_lines(cap)
    T.ok('letters: a two-colour caption is one line of two words', len(f) == 1 and f[0]['words'] == 2, [(x['words'], x['letters']) for x in f])
    noise = np.random.default_rng(3).integers(0, 256, (960, 1080, 3), dtype=np.uint8)
    T.ok('letters: none in a plain picture, on a face, or in noise', [len(LT.find_lines(x)) for x in (ground(), face(ground(), 540, 1100, 270), noise)] == [0, 0, 0], [len(LT.find_lines(x)) for x in (ground(), face(ground(), 540, 1100, 270), noise)])


def scene_busy():
    import numpy as np, cv2
    r = np.random.default_rng(1); s = r.integers(0, 256, (48, 27, 3), dtype=np.uint8)
    return cv2.resize(s, (1080, 1920), interpolation=cv2.INTER_NEAREST)


def t_measure(T):
    import cv2, numpy as np
    from thumb import measure as ME
    flat, busy = ground(), scene_busy()
    c0, c1 = ME.clutter(flat), ME.clutter(busy)
    T.ok('measure: a busy picture has more edge and more patches than a flat one', c0['edge'] < 0.02 and c1['edge'] > 0.26 and c1['patches'] > 3 * c0['patches'], (c0, c1))
    grey = cv2.cvtColor(cv2.cvtColor(busy, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    T.ok('measure: a grey picture has no colour, a colourful one is over 45', ME.colourfulness(grey) < 1 and ME.colourfulness(busy) > 45, (round(ME.colourfulness(grey), 1), round(ME.colourfulness(busy), 1)))
    half = np.zeros((100, 100, 3), np.uint8); half[:, 50:] = 200; li = ME.light(half)
    T.ok('measure: light of a half black, half 200 picture', near(li['luma'], 100, 0.5) and near(li['range'], 200, 0.5), li)
    g = cv2.cvtColor(face(ground(), 540, 1100, 270), cv2.COLOR_BGR2GRAY); box = (270, 830, 540, 540)
    a, b = ME.sharp(g, box), ME.sharp(cv2.GaussianBlur(g, (0, 0), 8), box)
    T.ok('measure: a blurred head is far less sharp', a > 10 * b, (round(a, 1), round(b, 1)))
    on = ME.subject_ground(ME.small(face(ground(), 540, 900, 260, body=False), 270), 135, 225, 65)
    pale = np.full((1920, 1080, 3), SKIN, np.uint8); off = ME.subject_ground(ME.small(face(pale, 540, 900, 260, body=False), 270), 135, 225, 65)
    T.ok('measure: a face stands off a dark ground and sinks into a skin-coloured one', on['dL'] > 45 and off['dL'] < 45 and on['dL'] > 2 * off['dL'], (round(on['dL']), round(off['dL'])))
    dot = np.full((1920, 1080), 60, np.uint8); cv2.circle(dot, (270, 480), 60, 240, -1); S = ME.saliency(dot)
    l1, l2 = ME.pull_in(S, [0.17, 0.19, 0.33, 0.31])[1], ME.pull_in(S, [0.67, 0.69, 0.83, 0.81])[1]
    T.ok('measure: the eye is pulled to the one bright dot, not to the empty corner', l1 > 2 and l1 > 3 * l2, (round(l1, 1), round(l2, 1)))
    ring = ground(); cv2.circle(ring, (540, 900), 260, (20, 20, 240), 22, cv2.LINE_AA)
    robe = face(ground(), 540, 800, 260, robe=(20, 20, 240)); robe2 = face(ground(), 540, 800, 260, robe=(40, 40, 160))
    v = [ME.red_ring_or_arrow(x) for x in (ring, robe, robe2)]
    T.ok('measure: a red ring is found, a red robe is not', v[0] > ME.RED_MARK and v[1] <= ME.RED_MARK and v[2] <= ME.RED_MARK, [round(x, 4) for x in v])
    arrow = ground(); cv2.arrowedLine(arrow, (200, 400), (520, 800), (10, 10, 250), 20, cv2.LINE_AA)
    T.ok('measure: a thin red arrow is found', ME.red_ring_or_arrow(arrow) > ME.RED_MARK, round(ME.red_ring_or_arrow(arrow), 4))
    A = face(ground(), 400, 1000, 260); B = cv2.convertScaleAbs(cv2.resize(A, (540, 960), interpolation=cv2.INTER_AREA), alpha=0.9, beta=8); C = face(scene_busy(), 760, 700, 150)
    d = (ME.hash_dist(ME.dhash(A), ME.dhash(B)), ME.hash_dist(ME.dhash(A), ME.dhash(C)))
    T.ok('measure: the fingerprint keeps a resized, dimmer copy near and another picture far', d[0] < 5 and d[1] >= 10, d)


# =============================================================== 5. the mocks ==============================================
def t_mock(T):
    import numpy as np
    from thumb import mock as MK, surfaces as S, faces as F, letters as LT
    T.ok('mock: the first word leads, the rest is the key', [MK.split_words(w) for w in ('caught', 'tell him', 'tell no one', 'tell no / one')] == [('', 'CAUGHT'), ('TELL', 'HIM'), ('TELL', 'NO ONE'), ('TELL NO', 'ONE')])
    rf = MK.reframe(person_at(500, 1000, 120))
    T.ok('mock: the head becomes half the width and sits just below the middle', near(rf['share'], 0.5, 0.01) and near(rf['head']['cx'], 540, 1) and 0.55 * 1920 < rf['head']['cy'] < 0.58 * 1920, (round(rf['share'], 3), round(rf['head']['cx']), round(rf['head']['cy'])))
    T.ok('mock: the crop is 9:16', near(rf['cw'] / rf['ch'], 9 / 16, 1e-6), round(rf['cw'] / rf['ch'], 4))
    sh = [MK.fit_share(person_at(540, 1000, 130, top=1000 - k * 130, look={'head': 'santaCap'}), 'TELL NO ONE') for k in (1.0, 1.4, 5.0)]
    T.ok('mock: the taller the head and hat, the smaller the head is drawn, never under 38 %', 0.52 >= sh[0] > sh[1] > sh[2] == 0.38, sh)
    hat = MK.compose(ground(), person_at(540, 1000, 130, look={'head': 'santaCap'}), 'TELL NO ONE')[1]
    T.ok('mock: above a tall hat the key word is still 140 px high and clear of it', hat['fits'] and hat['lines'][-1]['cap'] >= 138 and hat['lines'][-1]['box'][1] + hat['lines'][-1]['box'][3] < hat['head']['top'], (hat['lines'][-1]['cap'], round(hat['head']['top'])))
    e = MK.reframe(person_at(140, 1000, 120))
    T.ok('mock: a head near the edge stays whole and the crop stays in the frame', e['x0'] >= 0 and e['x0'] + e['cw'] <= 1080 and e['head']['cx'] - e['head']['rx'] >= 0, (round(e['x0']), round(e['head']['cx'] - e['head']['rx'])))
    z = MK.reframe(person_at(500, 1000, 20)); T.ok('mock: a tiny face is not blown up more than 3.2 times', near(z['zoom'], 3.2, 0.01), round(z['zoom'], 2))
    h = MK.reframe(person_at(500, 1000, 120), include=[(735, 1000)]); hx = (735 - h['x0']) / h['cw']
    T.ok('mock: a raised hand beside the head is kept inside', 0 < hx <= 0.931 and (735 - rf['x0']) / rf['cw'] > 0.95, round(hx, 3))
    fr = face(ground(), 420, 900, 130); pic, info = MK.compose(fr, person_at(420, 900, 130), 'TELL NO ONE'); d = F.find_faces(pic); hd = info['head']
    T.ok('mock: after the crop the face is where the mock says it is', pic.shape == (1920, 1080, 3) and len(d) == 1 and math.hypot(d[0]['cx'] - hd['cx'], d[0]['cy'] - hd['cy']) < 30, (round(hd['cx']), round(hd['cy']), [(round(x['cx']), round(x['cy'])) for x in d]))
    T.ok('mock: the words are drawn above the head', info['fits'] and len(info['lines']) == 2 and max(L['box'][1] + L['box'][3] for L in info['lines']) < hd['top'], (round(max(L['box'][1] + L['box'][3] for L in info['lines'])), round(hd['top'])))
    hi = MK.compose(face(ground(), 540, 200, 200), person_at(540, 200, 200))[0]
    T.ok('mock: a head too near the top of the frame still gives a full picture', hi.shape == (1920, 1080, 3))
    close = face(ground(), 540, 520, 380); big, bi = MK.compose(close, person_at(540, 520, 380), None)
    T.ok('mock: a head bigger than a thumbnail wants is pulled back, whole, and not doubled by the filled edge', big.shape == (1920, 1080, 3) and bi['reframe']['share'] < 0.62 and len(F.find_faces(big)) == 1, (round(bi['reframe']['share'], 2), len(F.find_faces(big))))
    _, l1, f1 = words_on(ground(), 'TELL NO ONE', head_top_y=640); _, l2, f2 = words_on(ground(), 'TELL NO ONE', head_top_y=460); _, l3, f3 = words_on(ground(), 'TELL NO ONE', head_top_y=200)
    T.ok('mock: words shrink for a higher head, and say when they do not fit', f1 and f2 and not f3 and l1[1]['cap'] > l2[1]['cap'] > 0, (f1, f2, f3, l1[1]['cap'], l2[1]['cap']))
    _, l4, _ = words_on(ground(), 'UNRECOGNISABLE'); T.ok('mock: a long word is kept inside the picture', l4[0]['box'][0] >= 0 and l4[0]['box'][0] + l4[0]['box'][2] <= 1080, tuple(round(v) for v in l4[0]['box']))
    t = MK.tile(pic, own(tile_w=180), 2.0, 'A title')
    T.ok('mock: a 180 point tile is 360 px at 2 px a point, with round corners', near(t.size[0], 360, 1) and near(t.size[1], 640, 1) and t.getpixel((0, 0))[3] == 0 and t.getpixel((180, 300))[3] == 255, t.size)
    row = MK.row(pic, own(), 2.0, 'A title'); T.ok('mock: a phone row is 390 points wide', row.size[0] == 780 and row.size[1] >= int(240 * 16 / 9), row.size)
    t3 = MK.tile(pic, own(ratio=2 / 3, tile_w=180), 2.0); want = MK.to_pil(pic).crop((0, 150, 1080, 1770)).resize(t3.size); df = np.abs(np.asarray(t3.convert('RGB'))[40:-40, 40:-40].astype(int) - np.asarray(want)[40:-40, 40:-40].astype(int)).mean()
    T.ok('mock: a 2 by 3 tile shows the middle of the picture, not a squeezed one', near(t3.size[0] / t3.size[1], 2 / 3, 0.005) and df < 4, (t3.size, round(float(df), 2)))
    w = MK.tile(pic, own(ratio=16 / 9, crop='pillar', tile_w=350, cols=1), 2.0).size; T.ok('mock: a wide slot is 16:9', near(w[0] / w[1], 16 / 9, 0.01), w)
    G = MK.glance(pic, own()); T.ok('mock: the glance picture has one pixel a point', G.shape[1] == 120 and near(G.shape[0], 120 * 16 / 9, 1.5), G.shape)
    sizes = {q['id']: MK.tile(pic, q, 1.0, 'A title').size for q in S.thumb_surfaces()}
    T.ok('mock: every real surface can be drawn at its own shape', all(near(sizes[q['id']][0] / sizes[q['id']][1], q['ratio'], 0.03 * q['ratio']) for q in S.thumb_surfaces()), sizes)
    sheet = MK.surface_sheet(pic, 'A title', 1.0); arr = np.asarray(sheet)
    T.ok('mock: the sheet has a panel for every surface, with something on it', sheet.size[0] > 700 and sheet.size[1] > 34 * len(S.thumb_surfaces()) + sum(q['tile_w'] / q['ratio'] for q in S.thumb_surfaces()) * 0.5 and arr.std() > 20, sheet.size)


def t_clean(T):
    import cv2, numpy as np
    from thumb import mock as MK, letters as LT, faces as F
    base = face(ground(), 540, 760, 200); base[1100:1900:40, :] = (90, 80, 70)
    pic, box = caption(base, 'COLD KITCHEN'); f = LT.find_lines(pic); t = {'role': 'found', 'box': f[0]['box'], 'cap': f[0]['cap'], 'text': ''}
    out, gfx = MK.clean_plate(pic, [t])
    x, y, w, h = [int(v) for v in box]; m = np.zeros(base.shape[:2], bool); m[max(0, y - 60):y + h + 60, max(0, x - 120):x + w + 120] = True
    err = np.abs(out.astype(int) - base.astype(int)).mean(axis=2); was = np.abs(pic.astype(int) - base.astype(int)).mean(axis=2)
    T.ok('clean: the baked lettering is gone', len(f) == 1 and LT.find_lines(out) == [] and gfx == [], (len(f), len(LT.find_lines(out)), gfx))
    T.ok('clean: away from the words the picture is unchanged', err[~m].max() == 0, float(err[~m].max()))
    T.ok('clean: where the words were it is close to the real ground', err[m].mean() < 0.15 * was[m].mean(), (round(float(err[m].mean()), 2), round(float(was[m].mean()), 2)))
    letters = was > 6; between = np.zeros_like(m); between[y:y + h, x:x + w] = True; between &= ~cv2.dilate(letters.astype(np.uint8), np.ones((51, 51), np.uint8)).astype(bool)
    wide = MK.clean_plate(pic, [{'role': 'found', 'box': (x - 60, y - 160, w + 120, h + 320), 'cap': f[0]['cap'], 'text': ''}])[0]
    ch = np.abs(wide.astype(int) - pic.astype(int)).max(axis=2) > 2; far = ~cv2.dilate(letters.astype(np.uint8), np.ones((81, 81), np.uint8)).astype(bool)
    T.ok('clean: it works by the letter strokes: a box drawn far too large changes only the letters', LT.find_lines(wide) == [] and not (ch & far).any() and letters[ch].mean() > 0.4, round(float(letters[ch].mean()), 2))
    robe = face(ground(), 540, 760, 260, robe=(40, 40, 190)); p2, _ = caption(robe, 'NIGHT BREAD', 1250); f2 = LT.find_lines(p2); o2 = MK.clean_plate(p2, [{'role': 'found', 'box': q['box'], 'cap': q['cap'], 'text': ''} for q in f2])[0]
    e2 = np.abs(o2.astype(int) - robe.astype(int)).mean(axis=2)[1200:1420]; w2 = np.abs(p2.astype(int) - robe.astype(int)).mean(axis=2)[1200:1420]
    T.ok('clean: a caption across a robe and its outline comes off too', len(f2) == 1 and LT.find_lines(o2) == [] and e2.mean() < 0.25 * w2.mean(), (len(f2), round(float(e2.mean()), 1), round(float(w2.mean()), 1)))
    same, _ = MK.clean_plate(base, []); T.ok('clean: with nothing to clean the picture is the same', np.array_equal(same, base))
    T.ok('clean: the face is still found after cleaning', len(F.find_faces(out)) == 1)
    page = base.copy(); cv2.rectangle(page, (140, 1200), (940, 1700), (200, 228, 239), -1); out, gfx = MK.clean_plate(page, [{'role': 'verse', 'box': (200, 1260, 600, 300), 'text': 'x'}])
    T.ok('clean: a verse page is reported and left alone, not smeared', np.array_equal(out, page) and len(gfx) == 1 and near(gfx[0][0], 140, 12) and near(gfx[0][2], 800, 24), [tuple(round(v) for v in g) for g in gfx])
    T.ok('clean: a plain scene has no page in it', LT.find_cards(base) == [])


# =============================================================== 6. checking a finished picture ============================
def no_words(): return face(ground(top=(120, 70, 40), bottom=(60, 40, 30)), 540, 1120, 268, robe=(50, 50, 170))


def good_thumb(path, w=1080):
    import cv2
    pic, _, fits = words_on(no_words(), 'TELL NO ONE', head_top_y=1120 - 1.28 * 268)
    if w != 1080: pic = cv2.resize(pic, (w, w * 16 // 9), interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(path, pic); return fits


def quiet_cv(fn):
    import cv2
    lg = cv2.utils.logging; old = lg.getLogLevel(); lg.setLogLevel(lg.LOG_LEVEL_SILENT)
    try: return fn()
    finally: lg.setLogLevel(old)


def levels(rows, code, bad=('FAIL',)): return [r for r in rows if r[1] == code and r[0] in bad]
def brief(rows): return '; '.join(f'{a} {b}: {c[:60]}' for a, b, c in rows if a != 'PASS') or 'all PASS'


def t_check(T, root, tmp):
    import cv2
    import thumb_lab as TL
    from thumb import story as ST
    story = ST.Story(root, VIDEO_NAME); good = os.path.join(tmp, 'good.png'); good_thumb(good, 2160)
    chk = lambda p, w='TELL NO ONE': TL.check_image(p, story, w)[0]
    mid = os.path.join(tmp, 'mid.png'); good_thumb(mid); base = cv2.imread(mid)
    rows = chk(good); T.ok('check: a good drawn thumbnail passes', not [r for r in rows if r[0] == 'FAIL'], brief(rows))
    T.ok('check: it passes on the rows for size, count, words, face, overlap and safe middle', all(any(r[0] == 'PASS' and r[1] == c for r in rows) for c in ('K0', 'K1', 'K2', 'K4', 'K5', 'K6a')), sorted({r[1] for r in rows if r[0] == 'PASS'}))
    for kind, code, w in (('six_words', 'K1', 'THIS IS WHY HE COMES LATE'), ('on_face', 'K5', 'TELL NO ONE'), ('small_face', 'K4', 'TELL NO ONE'), ('low_words', 'K6', 'TELL NO ONE')):
        p = os.path.join(tmp, kind + '.png'); TL.plant(mid, kind, p); r = chk(p, w)
        T.ok(f'check: planted "{kind}" fails on {code}', levels(r, code), brief(r))
    big = lambda top: words_on(no_words(), 'TELL NO ONE', head_top_y=1919, top=top)[0]
    for name, top, code in (('big words over the eyes', 960, 'K5'), ('big words at the bottom', 1500, 'K6')):
        p = os.path.join(tmp, 'big.png'); cv2.imwrite(p, big(top)); r = chk(p); T.ok(f'check: {name} fail on {code}', levels(r, code), brief(r))
    p = os.path.join(tmp, 'ring.png'); g = base.copy(); cv2.circle(g, (540, 1120), 400, (10, 10, 250), 20, cv2.LINE_AA); cv2.imwrite(p, g)
    r = levels(chk(p), 'K11', ('FAIL', 'WARN')); T.ok('check: a red ring round the head is named on K11', r and not levels(rows, 'K11', ('FAIL', 'WARN')), r)
    p = os.path.join(tmp, 'dim.png'); TL.plant(mid, 'dim', p); r = chk(p)
    T.ok('check: planted "dim" fails on K9', levels(r, 'K9') and not levels(rows, 'K9', ('FAIL', 'WARN')), brief(r))
    r = chk(os.path.join(tmp, 'six_words.png'), None); T.ok('check: six words are counted even when no words are given', levels(r, 'K1'), [x for x in r if x[1] == 'K1'])
    r = levels(chk(mid, 'BAKER BREAD'), 'K2'); T.ok('check: words that repeat the title fail on K2', r, r)
    sq = os.path.join(tmp, 'square.png'); cv2.imwrite(sq, base[300:1380]); r = levels(chk(sq), 'K0'); T.ok('check: a square picture fails on K0', r, r)
    tiny = os.path.join(tmp, 'tiny.png'); cv2.imwrite(tiny, cv2.resize(base, (270, 480), interpolation=cv2.INTER_AREA)); r = chk(tiny)
    T.ok('check: a 270 x 480 picture is too small and fails on K0', levels(r, 'K0'), levels(r, 'K0', ('FAIL', 'WARN')))
    r = chk(mid); T.ok('check: 1080 x 1920 is a warning, 2160 x 3840 a pass', levels(r, 'K0', ('WARN',)) and not levels(r, 'K0') and levels(rows, 'K0', ('PASS',)), levels(r, 'K0', ('WARN',)))
    top = os.path.join(tmp, 'top.png'); cv2.imwrite(top, words_on(no_words(), 'TELL NO ONE', head_top_y=700, top=10)[0]); r = chk(top)
    T.ok('check: words at the very top leave the 2 by 3 middle: a warning on K6a, not a fail', levels(r, 'K6a', ('WARN',)) and not levels(r, 'K6a') and levels(rows, 'K6a', ('PASS',)), levels(r, 'K6a', ('WARN', 'FAIL')))
    bare = os.path.join(tmp, 'bare.png'); cv2.imwrite(bare, no_words()); r = chk(bare, '')
    T.ok('check: a picture with no words at all is allowed', not levels(r, 'K1') and not levels(r, 'K5') and any(x[0] == 'PASS' and x[1] == 'K1' for x in r), brief(r))
    r = chk(bare, 'TELL NO ONE'); T.ok('check: words that are given but not in the picture are pointed out', levels(r, 'K1', ('WARN', 'FAIL')), levels(r, 'K1', ('WARN', 'FAIL')))
    r = quiet_cv(lambda: chk(os.path.join(tmp, 'nothing.png'))); T.ok('check: a file that is not there fails', levels(r, 'K0'))


def call_main(TL, root, *argv):
    """the real command line, with the project folder replaced by our temporary one. -> (exit code, what it printed)"""
    old_root, old_argv = TL.ROOT, sys.argv; buf = io.StringIO()
    TL.ROOT = root; sys.argv = ['thumb_lab.py'] + list(argv)
    try:
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(buf):
            try: code = TL.main()
            except SystemExit as e: code = e.code
    finally: TL.ROOT, sys.argv = old_root, old_argv
    return code, buf.getvalue()


def t_command(T, root, tmp):
    import thumb_lab as TL
    good, bad = os.path.join(tmp, 'good.png'), os.path.join(tmp, 'on_face.png'); ev = os.path.join(root, 'docs', VIDEO_NAME, 'thumb_check.json')
    code, out = call_main(TL, root, '--check', good, '--name', VIDEO_NAME, '--no-write')
    T.ok('command: --check on a good picture exits 0', code == 0, (code, out.strip()[-60:]))
    T.ok('command: --no-write leaves no evidence file', code == 0 and not os.path.exists(ev), os.path.exists(ev))
    code, out = call_main(TL, root, '--check', bad, '--name', VIDEO_NAME); T.ok('command: --check on a faulty picture exits 1', code == 1 and 'FAIL K5' in ' '.join(out.split()), code)
    code, out = call_main(TL, root, '--check', good, '--name', VIDEO_NAME); d = None
    if os.path.exists(ev):
        with open(ev, encoding='utf-8') as f: d = json.load(f)
    T.ok('command: --check with --name writes the evidence file, with the verdict', code == 0 and d and d['verdict'] == 'PASS' and d['fails'] == 0 and d['size'] == [2160, 3840] and d['words'] == 'TELL NO ONE' and any(x['code'] == 'K5' for x in d['rows']), (d['verdict'], d['size']) if d else 'no file')
    import hashlib
    T.ok('command: the evidence names the very file that was checked', d and d['sha1'] == hashlib.sha1(open(good, 'rb').read()).hexdigest(), d and d['sha1'][:10])
    code, out = quiet_cv(lambda: call_main(TL, root, '--check', os.path.join(tmp, 'nothing.png'), '--name', VIDEO_NAME)); T.ok('command: --check on a missing file is an error, not a pass', code not in (0, None), code)
    code, out = call_main(TL, root, '--try-words', 'TELL NO ONE|FEEDING HIS ENEMY', '--name', VIDEO_NAME)
    T.ok('command: --try-words passes one and fails the other', code == 1 and out.count('PASS') == 1 and out.count('FAIL') == 1, code)


# =============================================================== 7. watching a small video ================================
def make_video(path):
    """60 frames at 10 a second: a face that grows (with a caption), an empty yard, a small steady face"""
    import cv2, numpy as np
    vw = cv2.VideoWriter(path, cv2.VideoWriter_fourcc(*'mp4v'), 10.0, (1080, 1920))
    if not vw.isOpened(): raise RuntimeError('cv2 cannot write an mp4 here')
    yard = np.full((1920, 1080, 3), (190, 200, 150), np.uint8); yard[1100:] = (70, 130, 110)
    a = ground(top=(120, 70, 40), bottom=(60, 40, 30)); c = ground(top=(30, 60, 110), bottom=(20, 30, 60))
    for x, y in ((610, 860), (610, 960), (610, 1060), (850, 860), (850, 1000)): cv2.rectangle(c, (x - 45, y - 32), (x + 45, y + 32), (150, 190, 215), -1)      # a stone wall
    for i in range(60):
        if i < 24: fr = caption(face(a.copy(), 540, 800, 60 + 150 * min(1.0, i / 18)), 'COLD KITCHEN', 1330)[0]
        elif i < 39: fr = yard.copy(); cv2.circle(fr, (200 + 9 * i, 400), 50, (240, 240, 240), -1)
        else: fr = face(c.copy(), 700, 1000, 70)
        vw.write(fr)
    vw.release()


def t_watch(T, root, tmp):
    import cv2
    import thumb_lab as TL
    from thumb import story as ST, letters as LT
    mp4 = os.path.join(tmp, 'small.mp4'); make_video(mp4)
    story = ST.Story(root, VIDEO_NAME)
    chosen, cands, wd = TL.propose(mp4, story, None, 3, 6, log=lambda *a: None)
    T.ok('watch: three shots are seen in six seconds', wd['shots'] == 3 and near(wd['dur'], 6.0, 0.1), (wd['shots'], round(wd['dur'], 2)))
    first = [s for s in wd['samples'] if s['f'] < 21 and s['people']]
    T.ok('watch: the growing face is seen growing', len(first) >= 6 and first[-1]['people'][0]['rx'] > 2.5 * first[0]['people'][0]['rx'], [round(s['people'][0]['rx']) for s in first])
    T.ok('watch: the caption is found in the first shot and nowhere else', all(bool(s['texts']) == (s['f'] < 24) for s in wd['samples']), [s['f'] for s in wd['samples'] if s['texts']])
    T.ok('watch: no two proposals carry the same words', len({c['words'] for c in chosen}) == len(chosen), [c['words'] for c in chosen])
    s2 = ST.Story(root, VIDEO_NAME); s2.thumbs = [{'words': 'TELL NO ONE'}]; two = ['COLD KITCHEN', 'GAVE HIM AWAY']      # every moment has only flat lines of its own
    s2.options = lambda *a, **k: [{'words': w, 'from': 'SPOKEN', 'faults': [], 'notes': [], 'proved': [], 'rank': 1.0, 'why': '', 'gap': False} for w in two]
    lent = TL.propose(mp4, s2, None, 3, 6, log=lambda *a: None)[0]; nb = [c['words'] for c in lent if c['words_note'].startswith('borrowed')]
    T.ok('watch: a proven hook-lab idea is lent to exactly one moment, and the others say that their words are flat', len(lent) >= 2 and nb == ['TELL NO ONE'] and all(c['words'] in two and c['words_note'] == ST.FLAT_NOTE for c in lent if not c['words_note'].startswith('borrowed')), [(c['words'], c['words_note'][:12]) for c in lent])
    sc = [round(float(c['score']), 1) for c in chosen]
    T.ok('watch: candidates come back best first', len(chosen) >= 2 and sc == sorted(sc, reverse=True), sc)
    T.ok('watch: the big face wins over the small one', bool(chosen) and chosen[0]['shot'] == 0 and chosen[0]['person']['rx'] > 150, [(c['shot'], round(c['person']['rx'])) for c in chosen])
    T.ok('watch: a moment with nobody in it is not offered', bool(chosen) and all(c['shot'] != 1 for c in cands), [c['shot'] for c in cands])
    T.ok('watch: every score is the sum of its rows and at most 100', all(near(c['score'], sum(r[1] for r in c['rows']), 0.01) and 0 < c['score'] <= 100 for c in chosen) and sum(TL.WEIGHTS.values()) == 100, sum(TL.WEIGHTS.values()))
    T.ok('watch: the caption is not left in the mock picture', bool(chosen) and LT.find_lines(chosen[0]['plain']) == [], len(LT.find_lines(chosen[0]['plain'])))
    T.ok('watch: the words chosen obey the rules', all(not story.check_words(c['words'])[0] for c in chosen if c['words']) and any(c['words'] for c in chosen), [c['words'] for c in chosen])
    out = os.path.join(tmp, 'sheets')
    code, txt = call_main(TL, root, mp4, '--name', VIDEO_NAME, '--out', out, '--top', '2', '--step', '6')
    have = set(os.listdir(out)) if os.path.isdir(out) else set()
    need = {'contact.jpg', 'frames.jpg', 'grid.png', '01_mock.jpg', '01_surfaces.png', 'thumb_lab.json'}
    T.ok('watch: the command writes its sheets', code == 0 and need <= have, sorted(need - have) or 'all there' if code == 0 else txt[-200:])
    im = cv2.imread(os.path.join(out, '01_mock.jpg')); T.ok('watch: the first mock is 1080 x 1920', im is not None and im.shape == (1920, 1080, 3), None if im is None else im.shape)
    md = os.path.join(root, 'docs', VIDEO_NAME, 'thumb_lab.md'); body = open(md, encoding='utf-8').read() if os.path.exists(md) else ''
    with open(os.path.join(out, 'thumb_lab.json'), encoding='utf-8') as f: js = json.load(f)
    T.ok('watch: the page names the title and the same first pick as the data file', TITLE in body and js['candidates'][0]['rank'] == 1 and f"{js['candidates'][0]['t']:.2f} s (frame {js['candidates'][0]['frame']})" in body, js['candidates'][0]['t'])


def t_pick(T):
    import numpy as np
    import thumb_lab as TL
    rng = np.random.default_rng(5); H = [rng.integers(0, 2, 64).astype(bool) for _ in range(20)]
    c = lambda n, score, t, shot, robe, **k: dict({'n': n, 'score': score, 't': t, 'shot': shot, 'beat': None, 'hash': H[n], 'person': {'id': None, 'look': {'robe': robe, 'beard': 'none', 'skin': 's'}}}, **k)
    names = lambda cs, top=6: [x['n'] for x in TL.pick_six(cs, top)]
    many = [c(i, 90 - i, 3.0 * i, i, 'red' if i < 6 else f'other{i}') for i in range(12)]
    got = names(many); T.ok('pick: at most three of the six show one person when others are there', len(got) == 6 and sum(1 for n in got if n < 6) == 3 and got == sorted(got), got)
    T.ok('pick: two moments under a second apart are one moment', names([c(0, 90, 5.0, 0, 'a'), c(1, 89, 5.6, 1, 'b'), c(2, 80, 9.0, 2, 'c')]) == [0, 2])
    T.ok('pick: two pictures that look the same are one picture', names([c(0, 90, 1.0, 0, 'a'), c(1, 89, 5.6, 1, 'b', hash=H[0]), c(2, 80, 9.0, 2, 'c')]) == [0, 2])
    red = [c(0, 95, 1.0, 0, 'a', red_mark=True)] + [c(i, 90 - i, 1 + 3.0 * i, i, f'r{i}') for i in range(1, 5)]
    T.ok('pick: a frame with a red ring waits until moments run out', 0 not in names(red, 4) and 0 in names(red, 6), (names(red, 4), names(red, 6)))
    q = lambda i, robe: {'id': i, 'look': {'robe': robe, 'beard': 'none', 'skin': 's'}}
    ss = [{'people': [q('baker', 'white'), q('king', 'purple')]} for _ in range(20)] + [{'people': [q('king', 'white')]}]
    TL.fix_ids(ss); T.ok('ids: a wrong name for one moment is put right by the clothes', ss[-1]['people'][0]['id'] == 'baker' and ss[0]['people'][1]['id'] == 'king', ss[-1]['people'][0]['id'])


def video_probe(path, shift=0):
    """a probe that says where the drawn faces of make_video() are (shift moves them away: a probe of another video)"""
    head = lambda rid, x, y, q: {'rid': rid, 'part': 'head', 'op': 1, 'info': {}, 'scr': {'c': [x, y], 'r': [x + q, y], 't': [x, y - q], 'b': [x, y + q]}}
    rig = lambda rid, robe: {'rid': rid, 'part': 'rig', 'info': {'turn': 0, 'lid': [0.12, 0, 0], 'm': [18, 0, 0, 0], 'robe': robe, 'skin': '#deaa7d'}, 'scr': {}}
    fr = {}
    for f in range(0, 60, 3):
        if f < 24: fr[str(f)] = [head('soldier', 540 + shift, 800, 60 + 150 * min(1.0, f / 18)), rig('soldier', '#963c3c')]
        elif f < 39: fr[str(f)] = []
        else: fr[str(f)] = [head('baker', 700 + (shift and -400), 1000, 70), rig('baker', '#446688')]
    with open(path, 'w', encoding='utf-8') as fh: json.dump({'comp': 'Small', 'every': 3, 'viewport': [1080, 1920], 'frames': fr}, fh)


def t_with_probe(T, root, tmp):
    import thumb_lab as TL
    from thumb import story as ST, probe as P
    mp4 = os.path.join(tmp, 'small.mp4'); a, b = os.path.join(tmp, 'right_probe.json'), os.path.join(tmp, 'wrong_probe.json'); video_probe(a); video_probe(b, 420)
    ga, gb = TL.probe_agrees(mp4, P.load(a))[0], TL.probe_agrees(mp4, P.load(b))[0]
    T.ok('probe and video: the right probe agrees with the picture, a wrong one does not', ga is not None and ga > 0.9 and gb is not None and gb < 0.5, (ga, gb))
    story = ST.Story(root, VIDEO_NAME); chosen, cands, wd = TL.propose(mp4, story, P.load(a), 3, 6, log=lambda *x: None)
    cast = {r['rids'][0]: (r['known'], round(r['secs'], 1)) for r in wd['cast']}
    T.ok('cast: both people are listed, and only the baker is the known one', set(cast) == {'soldier', 'baker'} and cast['baker'][0] and not cast['soldier'][0], cast)
    T.ok('cast: seconds on screen are counted', near(cast['soldier'][1], 2.4, 0.61) and near(cast['baker'][1], 2.1, 0.61), cast)
    T.ok('eyes: with a probe the picture is asked too, and it sees the open eyes', any(q.get('seen') is True for s in wd['samples'] for q in s['people']) and not any(q.get('seen') is False for s in wd['samples'] for q in s['people']))
    who = {c['person']['rid']: c['parts']['figure'] for c in reversed(cands)}
    base = {c['person']['rid']: c['q']['size_s'] * c['q']['whole_s'] for c in reversed(cands)}
    T.ok('cast: being the known figure is worth points', set(who) == {'soldier', 'baker'} and who['baker'] - 0.5 * base['baker'] > 0.4 and who['soldier'] - 0.5 * base['soldier'] < 0.1, {k: (round(float(who[k]), 2), round(float(base[k]), 2)) for k in who})


# =============================================================== run ======================================================
def run():
    t0 = time.time(); T = Tally(); project = os.path.dirname(TOOLS)
    print('THUMBNAIL LAB SELF-TEST (own drawings only)')
    with tempfile.TemporaryDirectory(prefix='thumb_selftest_', ignore_cleanup_errors=True) as tmp:
        root = os.path.join(tmp, 'root'); os.makedirs(root); make_root(root)
        T.section('surfaces and angles', t_surfaces)
        T.section('title, beats and word rules', t_story, root)
        T.section('word options', t_options, root)
        T.section('probe and camera', t_probe, tmp)
        T.section('faces', t_faces)
        T.section('letters', t_letters)
        T.section('picture numbers', t_measure)
        T.section('mocks', t_mock)
        T.section('cleaning', t_clean)
        T.section('checking a finished picture', t_check, root, tmp)
        T.section('the command line', t_command, root, tmp)
        T.section('choosing the six', t_pick)
        T.section('watching a small video', t_watch, root, tmp)
        T.section('watching it with a probe', t_with_probe, root, tmp)
    T.ok('nothing was written into the project', not os.path.exists(os.path.join(project, 'docs', VIDEO_NAME)) and not os.path.exists(os.path.join(project, 'out', 'thumb', VIDEO_NAME)))
    bad = [n for n, c in T.rows if not c]
    if T.open:
        print('KNOWN OPEN (reported, not counted):')
        for n, why in T.open: print(f'  - {n}: {why}')
    print(f'({time.time() - t0:.0f} s; slowest: ' + ', '.join(f'{n} {v:.0f}' for n, v in sorted(T.times, key=lambda x: -x[1])[:3]) + ')')
    print(f'SELF-TEST: PASS ({len(T.rows)} of {len(T.rows)})' if not bad else f'SELF-TEST: FAIL ({len(bad)} of {len(T.rows)} failed)')
    return 1 if bad else 0


if __name__ == '__main__':
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    sys.exit(run())
