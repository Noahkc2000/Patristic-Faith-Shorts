"""SELF-TEST of the thumbnail lab: python tools/thumb_lab.py --self-test   (or: python tools/thumb/selftest.py)

It uses ONLY data it makes itself (drawn faces, drawn words, a small probe, a small story, a six second video) inside a
temporary folder that is gone afterwards. No project video, picture or page is read or written.
One line per check: `ok` or `FAIL` with the value seen. run() returns 0 (all passed) or 1.
KNOWN_OPEN lists checks that fail because of a reported bug that is still open: they are printed and do not fail the run."""
import contextlib, io, json, math, os, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE)
if TOOLS not in sys.path: sys.path.insert(0, TOOLS)

KNOWN_OPEN = {}                      # check name -> the bug, as written in the bug list. None is open (three were fixed on 2026-12-24)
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


def hat_on(img, cx, cy, rx, top, colour=(120, 80, 40), ink=True):
    """a tall hat of one plain colour on a head, inked all round like the rig draws; the ink's upper edge is at y = top"""
    import cv2, numpy as np
    y = top + (4.5 if ink else 0); pts = np.array([(cx - 0.95 * rx, cy - 0.62 * rx), (cx + 0.95 * rx, cy - 0.62 * rx), (cx + 0.3 * rx, y), (cx - 0.3 * rx, y)], np.int32)
    cv2.fillPoly(img, [pts], colour, cv2.LINE_AA)
    if ink: cv2.polylines(img, [pts], True, INK, 9, cv2.LINE_AA)
    return img


def words_on(img, text, top=150, lead_size=None, key_size=None):
    """the words as <ThumbText> draws them -> (picture, the lines as the tool says it drew them)"""
    from thumb import mock as MK
    im, lines = MK.draw_words(MK.to_pil(img), text, top, lead_size, key_size)
    return MK.to_bgr(im), lines


def drawn_plan(P, head_dy=0, words_dy=0, hat_top=None):
    """a layout plan drawn as a real picture: a face at the plan's own place and size, the words at the plan's own numbers"""
    g = face(ground(top=(120, 70, 40), bottom=(60, 40, 30)), P['hx'], P['hy'] + head_dy, P['rx'], robe=(50, 50, 170))
    if hat_top is not None: hat_on(g, P['hx'], P['hy'] + head_dy, P['rx'], hat_top)
    return words_on(g, P['words'], P['top'] + words_dy, P['lead_size'], P['key_size'])[0] if P['words'] else g


@contextlib.contextmanager
def swapped(obj, name, new):
    """for one test, a function or a number of the tool is another one; it is put back whatever happens"""
    old = getattr(obj, name); setattr(obj, name, new)
    try: yield
    finally: setattr(obj, name, old)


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


def make_root(root, ideas=True):
    """a small project with one made-up video. ideas=False: nobody wrote any words for its thumbnail"""
    d = os.path.join(root, 'docs', VIDEO_NAME); os.makedirs(d); os.makedirs(os.path.join(root, 'src', 'data'))
    wr = lambda p, s: open(p, 'w', encoding='utf-8', newline='\n').write(s)
    wr(os.path.join(d, 'beats.md'), BEATS)
    wr(os.path.join(d, 'youtube.md'), f'# Upload\n\n## Titles\n1. **{TITLE}**\n2. **Another One**\n\n## Thumbnail\n{'Words: TELL NO ONE over his face.' if ideas else 'Not decided yet.'}\n\n## Description\nText\n')
    thumbs = [{'words': 'CAUGHT AT NIGHT', 'picture': 'the baker caught in the snow at night, a loaf under his arm, footprints behind him', 'proves': 'the footprints in the snow lead to him'}]
    wr(os.path.join(d, 'hook_lab.json'), json.dumps({'titles': ['A Title From The Lab'], 'base_plan': {'familiar_named': 'baker'}, 'thumbs': thumbs if ideas else []}))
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
    T.ok('options: the hook lab idea is offered, to be drawn, where the picture proves it', any(o['from'] == 'PLAN' and o['draw'] and o['words'] == 'CAUGHT AT NIGHT' for o in snow), [(o['words'], o['from']) for o in snow][:4])
    T.ok('options: it is NOT offered at a moment that does not prove it', 'CAUGHT AT NIGHT' not in words(empty), words(empty)[:4])
    T.ok('options: nor at a moment that shares only one of its words', 'CAUGHT AT NIGHT' not in words(lips), words(lips)[:4])
    pv = {w: [round(s.proof(w, t)[0], 2) for t in (1.0, 2.6, 7.0, 10.0)] for w in ('CAUGHT AT NIGHT', 'TELL NO ONE', 'HE IS IT', 'PURPLE CAMEL')}
    T.ok('proof: the exact words said nearby prove an option fully', pv['TELL NO ONE'][1] == 1.0 and pv['TELL NO ONE'][3] < 0.5, pv['TELL NO ONE'])
    T.ok('proof: the picture notes prove it at their own beat most of all', pv['CAUGHT AT NIGHT'][2] == max(pv['CAUGHT AT NIGHT']) >= 0.5 > pv['CAUGHT AT NIGHT'][0], pv['CAUGHT AT NIGHT'])
    T.ok('proof: small words alone, and words from nowhere, prove nothing', pv['HE IS IT'] == [0, 0, 0, 0] and pv['PURPLE CAMEL'] == [0, 0, 0, 0], (pv['HE IS IT'], pv['PURPLE CAMEL']))
    T.ok('proof: a label on the screen counts as proof', s.proof('THREE LOAVES', 1.0, [{'text': 'three loaves'}])[0] >= 0.5 > s.proof('THREE LOAVES', 1.0)[0], (s.proof('THREE LOAVES', 1.0, [{'text': 'three loaves'}]), s.proof('THREE LOAVES', 1.0)))
    bare = ST.Story(root, VIDEO_NAME); bare.thumbs, bare.pack_ideas = [], []; line = next((o for o in bare.options(2.6, limit=30) if o['words'] == 'TELL NO ONE'), None)      # the same video with no word idea written by anybody
    T.ok('options: a whole short spoken line is listed where it is said, and never drawn', line and line['from'] == 'SAID' and not line['draw'], line and (line['from'], line['draw']))
    T.ok('options: a line said six seconds away is not', 'TELL NO ONE' not in words(at(10.0, limit=30)), words(at(10.0))[:4])
    said = {w['word'].strip('.,?').upper(): w['start'] for w in s.words}      # COLD KITCHEN is said from 5.3 s on
    T.ok('options: spoken words are not offered four seconds before they are said', 'COLD KITCHEN' not in words(at(1.0, limit=30)) and 'COLD KITCHEN' in words(at(5.0, limit=30)), (f"said at {said['COLD']:.1f} s", words(at(1.0, limit=30))))
    g = {w: ST.opens_gap(w) for w in ('TELL NO ONE', 'WHO KNEW?', "DON'T LOOK", '3 LOAVES', 'COLD KITCHEN', 'GAVE HIM AWAY', '')}
    T.ok('options: words that open a gap are told from flat ones', g == {'TELL NO ONE': True, 'WHO KNEW?': True, "DON'T LOOK": True, '3 LOAVES': True, 'COLD KITCHEN': False, 'GAVE HIM AWAY': False, '': False}, g)
    good = [(o['words'], o['draw'], o['gap']) for o in at(2.6, limit=30, screen_texts=[{'text': 'cold snow', 'role': 'label'}, {'text': 'who knew?', 'role': 'label'}])]; dr = [d for _, d, _ in good]
    T.ok('options: words to draw stand before words that are only listed', True in dr and False in dr and dr == sorted(dr, reverse=True), good)
    T.ok("options: the video's own words on screen are drawn when they open a question, never when they are flat", ('WHO KNEW?', True, True) in good and ('COLD SNOW', False, False) in good, good)
    ws = [{'word': w, 'start': i * 0.4, 'end': i * 0.4 + 0.3} for i, w in enumerate("You'd guess he stole the bread, but he was kind. Then he left.".split())]
    sp = ST.guess_spans(ws); T.ok('options: a guess the video takes back ends at its "but"', len(sp) == 1 and sp[0][0] == 0 and near(sp[0][1], ws[5]['end'], 1e-6), sp)
    s2 = ST.Story(root, VIDEO_NAME); s2.words = ws; s2.clauses = ST.clauses(ws); o = {x['words']: x['faults'] for x in s2.options(1.0, limit=30)}
    T.ok('options: words from such a guess are not offered as clean ones', any('STOLE' in w for w in o) and all(any('guess' in q for q in f) for w, f in o.items() if 'STOLE' in w), o)
    mix = at(8.8, limit=30); bad = [bool(o['faults']) for o in mix]
    T.ok('options: faulty ones never stand before clean ones', any(bad) and not all(bad) and bad == sorted(bad), f'{bad.count(False)} clean, {bad.count(True)} faulty')
    T.ok('options: none that is marked clean has more than three words', all(len(ST.tokens(o['words'])) <= 3 for t in (1.0, 2.6, 7.0, 9.5) for o in at(t, limit=30) if not o['faults']))
    scr = at(1.0, screen_texts=[{'role': 'label', 'text': 'THREE LOAVES'}, {'role': 'caption', 'text': 'COLD PLATE'}], limit=30)
    T.ok('options: a label on screen is offered, a caption is not', any(o['from'] == 'SCREEN' and o['words'] == 'THREE LOAVES' for o in scr) and 'COLD PLATE' not in words(scr), words(scr)[:4])


# =============================================================== 2b. whose words, and which are fit to draw ===============
def t_ideas(T, root, tmp):
    from thumb import story as ST
    s = ST.Story(root, VIDEO_NAME); words = lambda o: [x['words'] for x in o]
    scr = [{'text': 'cold snow', 'role': 'label'}, {'text': 'who knew?', 'role': 'key'}]
    allo = [o for t in (1.0, 2.6, 5.0, 7.0, 8.8, 10.0) for o in s.options(t, scr, limit=30, given=['WHY NOW', 'FEEDING HIS ENEMY'])]
    by = {k: [o for o in allo if o['from'] == k] for k in ('GIVEN', 'PLAN', 'SCREEN', 'SAID')}
    T.ok('ideas: words come from a person, the plan, the screen or the narration, and from nowhere else', all(by.values()) and sum(map(len, by.values())) == len(allo), {k: len(v) for k, v in by.items()})
    T.ok('ideas: words cut out of the narration are listed with a reason, never drawn', by['SAID'] and not any(o['draw'] for o in by['SAID']) and all(o['why_not'] for o in by['SAID']), by['SAID'] and by['SAID'][0]['why_not'])
    T.ok('ideas: what a person or the plan wrote is drawn, unless it breaks a rule', all(o['draw'] == (not o['faults']) for o in by['GIVEN'] + by['PLAN']) and any(o['faults'] for o in by['GIVEN']), sorted({(o['words'], o['draw']) for o in by['GIVEN'] + by['PLAN']}))
    T.ok('ideas: flat words from the screen are not drawn, a question from the screen is', {(o['words'], o['draw']) for o in by['SCREEN']} == {('COLD SNOW', False), ('WHO KNEW?', True)}, {(o['words'], o['draw']) for o in by['SCREEN']})
    # the plan's own ideas
    r2 = os.path.join(tmp, 'ideas'); d = os.path.join(r2, 'docs', 'v'); os.makedirs(d)
    with open(os.path.join(d, 'youtube.md'), 'w', encoding='utf-8') as f: f.write('# Upload\n\n## Title\n**A Title**\n\n## Thumbnail\nThe pick is **ONE SPOT** over the bare patch.\nAlso good: WHO KNEW? or NOT HIM. Made with `RUN THIS TOOL`.\n\n## Description\nNEVER READ THIS\n')
    with open(os.path.join(d, 'hook_lab.json'), 'w', encoding='utf-8') as f: json.dump({'thumbs': [{'words': 'CAUGHT AT NIGHT', 'picture': 'x', 'proves': 'y'}]}, f)
    got = ST.Story(r2, 'v').ideas(); names = [i['words'].rstrip('.') for i in got]
    T.ok('ideas: the upload page and the hook lab are both read, the rest of the page is not', set(names) == {'ONE SPOT', 'WHO KNEW?', 'NOT HIM', 'CAUGHT AT NIGHT'}, names)
    T.ok("ideas: the page's own pick stands first and is marked, no other one is", names[0] == 'ONE SPOT' and [bool(i['pick']) for i in got] == [True] + [False] * (len(got) - 1), [(i['words'], i['pick']) for i in got])
    T.ok('ideas: a tool named in `code marks` is not an idea', not any('TOOL' in n for n in names), names)
    # the answer
    spot = ST.Story(root, VIDEO_NAME, None, 'Why He Hid', 'left one spot bare: his forehead'); fl = lambda st, w, src=None: st.check_words(w, src)[0]; says = lambda f, w: any(w in x for x in f)
    T.ok('answer: words that hold the answer itself fail', says(fl(spot, 'HIS FOREHEAD'), 'answer'), fl(spot, 'HIS FOREHEAD'))
    T.ok('answer: words that only lead up to it pass', fl(spot, 'ONE SPOT') == [], fl(spot, 'ONE SPOT'))
    three = ST.Story(root, VIDEO_NAME, None, 'Why He Hid', 'he saved three loaves')
    T.ok('answer: a number word it shares gives nothing away, the thing itself does', fl(three, 'THREE NIGHTS') == [] and says(fl(three, 'SAVED LOAVES'), 'answer'), (fl(three, 'THREE NIGHTS'), fl(three, 'SAVED LOAVES')))
    # how it ends
    T.ok('ending: the tool never takes words that tell how it ends off the screen or the narration', all(says(fl(s, 'SOLDIERS DIED', k), 'how it ends') for k in ('SCREEN', 'SAID')), fl(s, 'SOLDIERS DIED', 'SCREEN'))
    f, n = s.check_words('SOLDIERS DIED', 'PLAN'); T.ok("ending: a person's own such words are only noted when the video does not confirm them", f == [] and any('DIED' in x for x in n) and s.check_words('SOLDIERS DIED', 'GIVEN')[0] == [], (f, n))
    T.ok('ending: with a question mark they ask, so they pass', all(not says(fl(s, 'SOLDIERS DIED?', k), 'how it ends') for k in ('SCREEN', 'SAID', 'PLAN')))
    g = ST.Story(root, VIDEO_NAME); g.question_plan = {'guess': 'the soldiers died'}
    T.ok('ending: they fail when they are the guess everybody starts from', says(fl(g, 'SOLDIERS DIED', 'PLAN'), 'how it ends') and says(fl(g, 'SOLDIERS DIED', 'GIVEN'), 'how it ends'), fl(g, 'SOLDIERS DIED', 'PLAN'))
    e = ST.Story(root, VIDEO_NAME); e.sentences = e.sentences[:-1] + [{'text': 'And the soldiers died.', 'start': 9.0, 'end': 10.5}]
    T.ok('ending: they fail when the video says them at its end', says(fl(e, 'SOLDIERS DIED', 'PLAN'), 'how it ends') and says(fl(e, 'SOLDIERS DIED', 'GIVEN'), 'how it ends'), fl(e, 'SOLDIERS DIED', 'PLAN'))
    # what a moment proves
    pv = [round(s.proof('TELL NO ONE', t)[0], 2) for t in (2.6, 5.0, 10.0)]
    T.ok('proof: said here counts full, said elsewhere in the same scene 0.85, not said nothing', pv[0] == 1.0 and pv[1] == 0.85 and pv[2] < 0.5, pv)
    near_, far_ = s.proof('COLD KITCHEN', 5.4)[0], s.proof('COLD KITCHEN', 2.4)[0]; T.ok('proof: of two moments in one scene the one where the words are said wins', near_ > far_ > 0, (near_, far_))
    idea = lambda pic: {'words': 'PURPLE CAMEL', 'picture': pic, 'proves': '', 'pick': False, 'src': 'x'}
    m = {k: round(s.match(idea(p), 7.0)[0], 3) for k, p in {'all': 'baker caught snow footprints loaf', 'some': 'baker snow footprints camel desert', 'few': 'baker camel desert tent dune palm', 'remark': 'baker caught snow footprints loaf (camel desert tent dune palm oasis water sand)'}.items()}
    T.ok("match: a moment that looks like the plan's own picture shows the idea", m['all'] == 0.9 and near(m['some'], 0.54, 0.01), m)
    T.ok('match: a picture of which little fits shows nothing', m['few'] < 0.36, m)
    T.ok('match: a remark in brackets is not part of the picture', m['remark'] == m['all'], m)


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
    hat = lambda r, up, col, ink=True: hat_on(face(ground(), 540, 1100, r), 540, 1100, r, 1100 - up * r, col, ink); top = lambda g, r, k=F.CROWN_BELOW: F.crown_top(g, 540, 1100 - k * r, r)
    v = [(round(1100 - u * r), top(hat(r, u, col), r)) for r, u, col in ((150, 1.6, (40, 40, 170)), (227, 1.9, (150, 90, 40)), (264, 2.34, (60, 120, 60)))]
    T.ok('hat: the top of a hat is measured in the picture', all(y is not None and near(x, y, 8) for x, y in v), v)
    T.ok('hat: when the hat has the colour of the ground, the picture does not say', top(hat(227, 2.2, tuple(int(x) for x in ground()[800, 540]), False), 227) is None)
    T.ok('hat: a bare head has nothing above its hair', top(face(ground(), 540, 1100, 227), 227, 1.22) is None, top(face(ground(), 540, 1100, 227), 227, 1.22))
    def spiked(r, up=2.0, tall=0.27, col=(40, 110, 170)):                # a helmet's spike: the hat's own colour, standing on its top inside its own ink line
        g = hat(r, up, col); y = 1100 - up * r; tri = np.array([(540 - 0.10 * r, y + 3), (540 + 0.10 * r, y + 3), (540, y - tall * r)], np.int32)
        cv2.fillPoly(g, [tri], col, cv2.LINE_AA); cv2.polylines(g, [tri], True, INK, max(3, int(0.03 * r)), cv2.LINE_AA); return g, y - tall * r
    v = [(round(tip), top(g, r)) for r in (150, 227, 290) for g, tip in [spiked(r)]]
    T.ok("hat: a spike of the hat's own colour that stands on its top is measured too", all(y is not None and near(x, y, 0.07 * 290) for x, y in v), v)
    g, tip = spiked(227, col=(40, 110, 170)); far = g.copy(); cv2.circle(far, (540, int(tip - 120)), 14, (40, 110, 170), -1); cv2.circle(far, (540, int(tip - 120)), 14, INK, 3)
    T.ok('hat: a thing of that colour that floats well above the hat is not taken for its top', near(top(far, 227), top(g, 227), 3), (top(far, 227), top(g, 227)))
    plain = top(hat(227, 2.0, (40, 110, 170)), 227); box = (540 - 60, tip - 12, 120, 0.27 * 227 + 20)
    T.ok('hat: a letter or a digit that stands on a hat is not part of it', near(F.crown_top(g, 540, 1100 - F.CROWN_BELOW * 227, 227, avoid=[box]), plain, 3) and top(g, 227) < plain - 30, (F.crown_top(g, 540, 1100 - F.CROWN_BELOW * 227, 227, avoid=[box]), plain, top(g, 227)))
    v = (F.typical_room([1.04, 1.05, 1.04, 1.03, 0.8, 0.8, 1.9]), F.typical_room([0.16, 0.16, 0.44, 0.48]), F.typical_room([0.2, 0.9, 1.6]), F.typical_room([]), F.typical_room([None, 0.5]))
    T.ok('hat: one hat, one height: what most frames of a person agree on, the lower of two equal groups, nothing when no two agree', near(v[0], 1.04, 0.011) and v[1:] == (0.16, None, None, None), v)
    capped = hat(227, 2.0, (40, 110, 170)); up_right = person_at(540, 1100, 227); bowed = person_at(540, 1100 - 0.3 * 227, 227)      # the probe has the bowed head 68 px above where it is drawn
    hp, hb = F.head_place(capped, up_right), F.head_place(capped, bowed)
    T.ok("hat: an upright head is where the probe has it, to the pixel; a bowed head is where the picture shows it", hp == (540, 1100 - 227, False) and hb is not None and hb[2] and near(hb[1], 1100 - 227, 12) and F.head_place(ground(), up_right) is None, (hp, hb))
    v = (F.hat_room(capped, up_right), F.hat_room(capped, bowed))
    T.ok('hat: the room above a bowed head is measured at the head the picture shows, not at the place the probe gives', all(x is not None and near(x, 1.0, 0.06) for x in v), v)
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
    pic, lines = words_on(ground(), 'TELL NO ONE'); f = LT.find_lines(pic); s = LT.summary(f)
    T.ok('letters: TELL / NO ONE is two lines, three words, nine letters', (s['lines'], s['words'], s['letters']) == (2, 3, 9), s)
    T.ok('letters: capital heights match the drawn ones within 6 %', len(f) == 2 and all(near(a['cap'] / b['cap'], 1, 0.06) for a, b in zip(f, lines)), [(round(a['cap']), round(b['cap'])) for a, b in zip(f, lines)])
    T.ok('letters: the lead is white and the key is yellow', [x['colour'] for x in f] == ['white', 'yellow'], [x['colour'] for x in f])
    T.ok('letters: the boxes lie on the drawn words', len(f) == 2 and all(S.overlap_share(xy(a), xy(b)) > 0.95 and S.overlap_share(xy(b), xy(a)) > 0.88 for a, b in zip(f, lines)), [tuple(round(v) for v in x['box']) for x in f])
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
    from thumb import mock as MK, surfaces as S, faces as F, layout as LY
    T.ok('mock: the first word leads, the rest is the key', [MK.split_words(w) for w in ('caught', 'tell him', 'tell no one', 'tell no / one')] == [('', 'CAUGHT'), ('TELL', 'HIM'), ('TELL', 'NO ONE'), ('TELL NO', 'ONE')])
    p1 = person_at(500, 1000, 120); fr1 = face(ground(), 500, 1000, 120)
    shot = lambda p, words=None, fr=None, points=(), wide=(-1, 1), **k: MK.compose(fr if fr is not None else ground(), p, words, (), points, wide, **k)
    rf = shot(p1, 'TELL NO ONE', fr1)[1]; R, PL = rf['reframe'], rf['plan']
    T.ok("mock: with words the head becomes half the width, in the middle, at the height the layout plan says", near(R['share'], 0.5, 0.01) and near(rf['head']['cx'], 540, 1) and near(rf['head']['cy'], PL['hy'], 1), (round(R['share'], 3), round(rf['head']['cx']), round(rf['head']['cy'])))
    T.ok('mock: the crop is 9:16', near(R['cw'] / R['ch'], 9 / 16, 1e-6), round(R['cw'] / R['ch'], 4))
    hat = shot(person_at(540, 1000, 130, look={'head': 'santaCap'}), 'TELL NO ONE')[1]
    T.ok('mock: a tall hat makes the head smaller, never under the floor', LY.HEAD_FLOOR <= hat['reframe']['share'] < R['share'] - 0.03, (hat['reframe']['share'], R['share']))
    low = hat['lines'][-1]['box'][1] + hat['lines'][-1]['box'][3]
    T.ok('mock: above a tall hat the key word is still 120 px high and clear of the hat', hat['fits'] and hat['lines'][-1]['cap'] >= 120 and low < hat['plan']['hat_top'], (round(hat['lines'][-1]['cap']), round(low), round(hat['plan']['hat_top'])))
    bare, capped = face(ground(), 540, 1000, 130), hat_on(face(ground(), 540, 1000, 130), 540, 1000, 130, 1000 - 2.2 * 130); p = person_at(540, 1000, 130); est = MK.head_top(p)
    T.ok('mock: a hat nobody named is seen in the picture, and the head gets its room', MK.head_top(p, capped) < est - 60 and near(MK.head_top(p, capped), 1000 - 2.2 * 130, 8) and shot(p, 'TELL NO ONE', capped)[1]['reframe']['share'] < shot(p, 'TELL NO ONE', bare)[1]['reframe']['share'], (round(est), round(MK.head_top(p, capped))))
    bow = person_at(540, 1000 - 0.3 * 130, 130); v = (MK.head_top(bow, capped), MK.head_top(person_at(540, 1000, 130, hat_room=1.7), capped), MK.head_top(person_at(540, 1000, 130, hat_room=1.7)))
    T.ok('mock: the hat of a bowed head is where the picture shows it, and a height the frames agreed on wins over one frame', near(v[0], 1000 - 2.2 * 130, 10) and near(v[1], 1000 - 130 - 1.7 * 130, 1e-6) and v[2] == v[1], [round(x) for x in v])
    pn = person_at(540, 1000, 130, look={'head': 'santaCap'}); T.ok('mock: what is seen may raise the estimate, never lower it', MK.head_top(p, bare) == est and MK.head_top(pn, bare) == MK.head_top(pn) < est, (round(est), round(MK.head_top(p, bare)), round(MK.head_top(pn))))
    e, o = shot(person_at(180, 1000, 120))[1], shot(person_at(140, 1000, 120))[1]; E, O = e['reframe'], o['reframe']
    T.ok('mock: for a head near the edge the crop slides back into the frame and the head stays whole', E['x0'] >= 0 and E['x0'] + E['cw'] <= 1080 and e['head']['cx'] - e['head']['rx'] >= 30 and E['fill'] < 0.01, (round(E['x0']), round(e['head']['cx'] - e['head']['rx'])))
    T.ok('mock: right at the edge the head is kept near the middle, and the part outside the frame is counted', near(o['head']['cx'], 540, 181) and near(O['fill'], max(0, -O['x0']) / O['cw'], 0.02) and O['fill'] > 0.05, (round(o['head']['cx']), round(O['fill'], 2)))
    z = shot(person_at(500, 1000, 40))[1]['reframe']; T.ok('mock: how far a small face was blown up is said', near(z['zoom'], 0.56 * 1080 / 80, 0.01), round(z['zoom'], 2))
    far = 235 / 120; h = shot(p1, None, None, [(far, 0.0)], (-1, far + 0.3))[1]['reframe']; hx = (735 - h['x0']) / h['cw']; w0 = shot(p1)[1]['reframe']
    T.ok('mock: a raised hand beside the head is kept inside', 0 < hx <= 0.95 and (735 - w0['x0']) / w0['cw'] > 0.95, (round(hx, 3), round((735 - w0['x0']) / w0['cw'], 3)))
    fr = face(ground(), 420, 900, 130); pic, info = shot(person_at(420, 900, 130), 'TELL NO ONE', fr); d = F.find_faces(pic); hd = info['head']
    T.ok('mock: after the crop the face is where the mock says it is', pic.shape == (1920, 1080, 3) and len(d) == 1 and math.hypot(d[0]['cx'] - hd['cx'], d[0]['cy'] - hd['cy']) < 30, (round(hd['cx']), round(hd['cy']), [(round(x['cx']), round(x['cy'])) for x in d]))
    low = max(L['box'][1] + L['box'][3] for L in info['lines'])
    T.ok('mock: the words are drawn above the hair', info['fits'] and len(info['lines']) == 2 and low < info['plan']['hat_top'], (round(low), round(info['plan']['hat_top'])))
    hi = shot(person_at(540, 200, 200), None, face(ground(), 540, 200, 200))[0]
    T.ok('mock: a head too near the top of the frame still gives a full picture', hi.shape == (1920, 1080, 3))
    big, bi = shot(person_at(540, 520, 380), None, face(ground(), 540, 520, 380))
    T.ok('mock: a head bigger than a thumbnail wants is pulled back, whole, and not doubled by the filled edge', big.shape == (1920, 1080, 3) and bi['reframe']['share'] < 0.62 and len(F.find_faces(big)) == 1, (round(bi['reframe']['share'], 2), len(F.find_faces(big))))
    l4 = words_on(ground(), 'UNRECOGNISABLE')[1]; T.ok('mock: a long word is kept inside the picture', l4[0]['box'][0] >= 0 and l4[0]['box'][0] + l4[0]['box'][2] <= 1080, tuple(round(v) for v in l4[0]['box']))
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


# =============================================================== 5b. the layout planner ===================================
WORD_SETS = ('', 'TELL NO ONE', 'ONE SPOT', 'WHO IS FOURTH?', 'DID IT BURN?')


@contextlib.contextmanager
def quick_check(TL, hands=False):
    """the search for crosses and for hands takes most of a check's time: it runs only where crosses or hands are the question"""
    with swapped(TL.MA, 'find_crosses', lambda *a, **k: []), swapped(TL.MA, 'find_leaning', lambda *a, **k: []), swapped(TL.MA, 'hands_in', TL.MA.hands_in if hands else (lambda *a, **k: [])): yield


def t_layout(T, root, tmp):
    import cv2, numpy as np
    import thumb_lab as TL
    from thumb import layout as LY, mock as MK, letters as LT, story as ST
    plans = {(u, w): LY.plan(u, w) for u in (1.5, 1.9, 2.24) for w in WORD_SETS}
    bad = {k: [r for r in P['rows'] if r[0] == 'FAIL'] for k, P in plans.items() if P['fails'] or (k[1] and not P['fits'])}
    T.ok('layout: every plan passes its own rules, for a bare head, a cap and a tall hat', not bad, bad or f'{len(plans)} plans, 0 FAIL')
    # THE KEY PROOF: what is planned is drawn as a picture, and the check of a finished picture agrees
    story = ST.Story(root, VIDEO_NAME); path = os.path.join(tmp, 'plan.png'); codes = ('K5', 'K6', 'K6a', 'K7', 'K8')
    def look(img, words):
        cv2.imwrite(path, img)
        with quick_check(TL): return TL.check_image(path, story, words)[0]
    for name, up, w in (('a bare head under two lines of words', 1.5, 'TELL NO ONE'), ('a tall hat under two lines of words', 2.24, 'TELL NO ONE'), ('a head with no words', 1.5, '')):
        P = LY.plan(up, w); pic = drawn_plan(P, hat_top=P['hat_top'] if up > 2 else None)
        r = look(pic, w); T.ok(f'layout: {name}, drawn as planned, passes the check of a finished picture', not [x for x in r if x[0] == 'FAIL' and x[1] in codes] and any(x[0] == 'PASS' and x[1] == 'K4' for x in r), brief(r))
        dy = 90 if w else 300                      # with no words the head has room to spare: it takes more to push it under the title
        r = look(drawn_plan(P, head_dy=dy), w); T.ok(f'layout: {name}: {dy} px lower is caught on K6', levels(r, 'K6', ('FAIL', 'WARN')), brief(r))
        if w: r = look(drawn_plan(P, words_dy=-120), w); T.ok(f'layout: {name}: words 120 px higher are caught on K6', levels(r, 'K6', ('FAIL', 'WARN')), brief(r))
    P = LY.plan(2.24, 'TELL NO ONE'); k5 = lambda gap: [x for x in look(drawn_plan(P, hat_top=P['words_bottom'] + gap), 'TELL NO ONE') if x[1] == 'K5']
    v = {g: k5(g) for g in (0, 8)}; T.ok('hat: a hat that touches the words is a warning on K5, never a fail', all(len(x) == 1 and x[0][0] == 'WARN' and 'hair or hat' in x[0][2] for x in v.values()), v)
    v = k5(48); T.ok('hat: 40 px lower the words are clear, and the check says by how much', len(v) == 1 and v[0][0] == 'PASS' and 'above its hair or hat' in v[0][2], v)
    grid = list(plans.values()) + [LY.plan(2.34, w, [(0.34, 0.885)]) for w in WORD_SETS]; bad = [(P['up'], P['asked']) for P in grid if any('hair or hat (' in x[2] for x in P['rows']) or (P['words'] and not any('above its hair or hat' in x[2] for x in P['rows']))]
    T.ok('hat: no plan ever sets the words on the hat, and every plan says its gap', not bad and LY.GAP > LY.TOUCH, bad or f'{len(grid)} plans')
    f = {'cx': 540, 'cy': 1100, 'rx': 250, 'ry': 250}; L = [{'box': (300, 300, 480, 150), 'cap': 150, 'role': 'key'}]; low = 450 + LY.STROKE['key']; j = lambda y: [x[0] for x in LY.judge(dict(f, hat_top=y), L)[0] if x[1] == 'K5']
    T.ok('hat: the line is drawn at 12 px', j(low + 11) == ['WARN'] and j(low + 13) == ['PASS'] and LY.TOUCH == 12, (j(low + 11), j(low + 13)))
    # letting the words start inside the common tile
    A, B = (LY.plan(2.34, 'TELL NO ONE', [(0.34, 0.885)], from_tile=k) for k in (False, True)); w = [x for x in B['rows'] if x[0] != 'PASS']
    T.ok('layout: words that may start inside the common tile give a tall hat a bigger head', B['share'] >= A['share'] + 0.02 and B['lines'][0]['box'][1] < 230 < 260 < A['lines'][0]['box'][1], (A['share'], B['share'], round(A['lines'][0]['box'][1]), round(B['lines'][0]['box'][1])))
    T.ok('layout: the price is one warning, the big search card, and the careful plan has none', A['fails'] == A['warns'] == B['fails'] == 0 and len(w) == 1 and w[0][:2] == ('WARN', 'K6') and 'search card' in w[0][2] and 'words are cut by the crop' in w[0][2], w)
    T.ok('layout: a plan remembers what it was asked for', (B['up'], B['points'], tuple(B['wide'])) == (2.34, [(0.34, 0.885)], (-1.0, 1.0)), (B['up'], B['points'], B['wide']))
    # the words are drawn like the real component draws them
    T.ok('words: drawing them gives back two things, the picture and the lines', len(MK.draw_words(MK.to_pil(ground()), 'TELL HIM', 200, 150, 220)) == 2)
    for w, top, a, b in (('TELL HIM', 200, 150, 220), ('TELL HIM', 340, 110, 180), ('KILN', 260, 0, 200)):
        pic, told = words_on(ground(), w, top, a, b); f = LT.find_lines(pic)
        want = ([(top + 0.138 * a, 0.70 * a)] if a else []) + [(top + a + 10 + 0.138 * b, 0.70 * b)]
        seen = [(x['box'][1], x['cap']) for x in f]; says = [(x['box'][1], x['cap']) for x in told]
        same = lambda p, q: len(p) == len(q) and all(near(u[0], v[0], 3.2) and near(u[1], v[1], 3.2) for u, v in zip(p, q))
        T.ok(f'words: {w} at {a} and {b} px stands in the picture where the real component puts it, and the tool says the same', same(seen, want) and same(says, want), ([tuple(round(v) for v in x) for x in seen], [tuple(round(v) for v in x) for x in want]))
    P = plans[(1.5, 'TELL NO ONE')]; line = LY.thumbtext('TELL NO ONE', P)
    T.ok("words: the line to paste carries the plan's own numbers", line == f"<ThumbText lead=\"TELL\" keyWord=\"NO ONE\" leadSize={{{round(P['lead_size'])}}} keySize={{{round(P['key_size'])}}} top={{{round(P['top'])}}} />", line)
    one = LY.thumbtext('CAUGHT', LY.plan(1.5, 'CAUGHT')); T.ok('words: one word alone has an empty lead of size 0', 'lead=""' in one and 'leadSize={0}' in one and 'keyWord="CAUGHT"' in one, one)
    T.ok('words: a stroke says where the line breaks', LY.split_words('tell no / one') == ('TELL NO', 'ONE') and 'lead="TELL NO" keyWord="ONE"' in LY.thumbtext('TELL NO / ONE', LY.plan(1.5, 'TELL NO / ONE')), LY.split_words('tell no / one'))
    # how big the head is
    sh = {k: P['share'] for k, P in plans.items()}
    T.ok('layout: a head with words is at most half the width, a head alone at most 56 %', max(v for (u, w), v in sh.items() if w) == 0.50 and max(v for (u, w), v in sh.items() if not w) == 0.56, sorted(set(sh.values())))
    up = [LY.plan(u, w) for u in (1.5, 2.24, 2.6, 3.2, 4.0) for w in ('', 'TELL NO ONE')]
    T.ok('layout: however tall the hat, the head never gets smaller than its floor', all(P['share'] >= LY.HEAD_FLOOR - 1e-9 for P in up) and LY.HEAD_FLOOR >= 0.30, [P['share'] for P in up])
    row = [LY.plan(u, 'TELL NO ONE') for u in (1.5, 1.9, 2.24, 2.5)]
    T.ok('layout: a taller hat makes the head smaller, and the words stay above the hat', all(a['share'] > b['share'] for a, b in zip(row, row[1:])) and all(P['fits'] and P['words_bottom'] < P['hat_top'] for P in row), [(P['share'], round(P['words_bottom']), round(P['hat_top'])) for P in row])
    # what belongs to the head
    P0, P1 = LY.plan(1.5, 'TELL NO ONE'), LY.plan(1.5, 'TELL NO ONE', [(0.2, 0.95)]); y = lambda P, d: P['hy'] + d * P['rx']
    T.ok('layout: a hand at the face is kept above the title, where a head alone would sit lower', y(P1, 0.95) <= LY.title_top() < y(P0, 0.95), (round(y(P1, 0.95)), round(LY.title_top()), round(y(P0, 0.95))))
    S1, S2 = LY.plan(1.5, 'TELL NO ONE', soft=[(0.3, 0.7)]), LY.plan(1.5, 'TELL NO ONE', soft=[(0.3, 2.2)])
    T.ok('layout: a hand at the chest that would make the head much smaller is let go, and said', S2['dropped'] == [(0.3, 2.2)] and S2['share'] == P0['share'] and S1['dropped'] == [] and LY.plan(1.5, 'TELL NO ONE', [(0.3, 2.2)])['share'] < P0['share'] - 0.04, (S1['dropped'], S2['dropped']))
    # the crop out of the video's frame
    p = person_at(540, 900, 130); q = person_at(800, 900, 60, rid='b'); P = LY.plan(1.5, '')
    part = lambda R, o: max(0.0, min(o['cx'] + o['rx'], R['x0'] + R['cw']) - max(o['cx'] - o['rx'], R['x0'])) / (2 * o['rx'])
    a, b = LY.frame_crop(p, P), LY.frame_crop(p, P, others=[q])
    T.ok("crop: it slides aside so that somebody else's head is not cut in half", 0.08 < part(a, q) < 0.92 and not 0.08 < part(b, q) < 0.92 and b['half'] == 0 and abs(b['head']['cx'] - P['hx']) <= 181, (round(part(a, q), 2), round(part(b, q), 2), round(b['head']['cx'] - P['hx'])))
    two = [person_at(540 + s * 236, 900, 110, rid=str(s)) for s in (-1, 1)]; c = LY.frame_crop(p, P, others=two)
    T.ok('crop: when no slide helps, the half head is counted', c['half'] >= 1, c['half'])
    fr = np.full((1920, 1080, 3), 120, np.uint8); fr[:, (np.arange(1080) // 20) % 2 == 0] = 230      # upright stripes: carried out plainly they would go on to the very top
    R = LY.frame_crop(person_at(540, 260, 200), P); out = MK.crop_picture(fr, R).astype(float); t = int(-R['y0'] * R['k']); band = out[:max(1, int(0.6 * t))]; inside = out[t + 200:t + 500]
    T.ok("crop: what lies outside the video's frame is a soft dark ground, never stripes", t > 100 and band.std(axis=1).mean() < 0.15 * inside.std(axis=1).mean() and band.mean() < 0.90 * inside.mean(), (t, round(band.std(axis=1).mean(), 1), round(inside.std(axis=1).mean(), 1), round(band.mean()), round(inside.mean())))


# =============================================================== 6. checking a finished picture ============================
def no_words(): return face(ground(top=(120, 70, 40), bottom=(60, 40, 30)), 540, 1120, 268, robe=(50, 50, 170))


def good_thumb(path, w=1080):
    """a thumbnail drawn from the tool's own layout plan"""
    import cv2
    from thumb import layout as LY
    pic = drawn_plan(LY.plan(1.5, 'TELL NO ONE'))
    if w != 1080: pic = cv2.resize(pic, (w, w * 16 // 9), interpolation=cv2.INTER_CUBIC)
    cv2.imwrite(path, pic)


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
    story = ST.Story(root, VIDEO_NAME); good = os.path.join(tmp, 'good.png'); good_thumb(good, 2160)      # the command-line test below checks it once more in full
    def chk(p, w='TELL NO ONE'):
        with quick_check(TL): return TL.check_image(p, story, w)[0]
    mid = os.path.join(tmp, 'mid.png'); good_thumb(mid); base = cv2.imread(mid)
    rows = chk(good); T.ok('check: a good drawn thumbnail passes', not [r for r in rows if r[0] == 'FAIL'], brief(rows))
    T.ok('check: it passes on the rows for size, count, words, face, overlap and safe middle', all(any(r[0] == 'PASS' and r[1] == c for r in rows) for c in ('K0', 'K1', 'K2', 'K4', 'K5', 'K6a')), sorted({r[1] for r in rows if r[0] == 'PASS'}))
    for kind, code, w in (('six_words', 'K1', 'THIS IS WHY HE COMES LATE'), ('on_face', 'K5', 'TELL NO ONE'), ('small_face', 'K4', 'TELL NO ONE'), ('low_words', 'K6', 'TELL NO ONE')):
        p = os.path.join(tmp, kind + '.png'); TL.plant(mid, kind, p); r = chk(p, w)
        T.ok(f'check: planted "{kind}" fails on {code}', levels(r, code), brief(r))
    big = lambda top: words_on(no_words(), 'TELL NO ONE', top, 150, 200)[0]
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
    top = os.path.join(tmp, 'top.png'); cv2.imwrite(top, words_on(no_words(), 'TELL NO ONE', 10, 150, 200)[0]); r = chk(top)
    T.ok('check: words at the very top leave the 2 by 3 middle: a warning on K6a, not a fail', levels(r, 'K6a', ('WARN',)) and not levels(r, 'K6a') and levels(rows, 'K6a', ('PASS',)), levels(r, 'K6a', ('WARN', 'FAIL')))
    bare = os.path.join(tmp, 'bare.png'); cv2.imwrite(bare, no_words()); r = chk(bare, '')
    T.ok('check: a picture with no words at all is allowed', not levels(r, 'K1') and not levels(r, 'K5') and any(x[0] == 'PASS' and x[1] == 'K1' for x in r), brief(r))
    r = chk(bare, 'TELL NO ONE'); T.ok('check: words that are given but not in the picture are pointed out', levels(r, 'K1', ('WARN', 'FAIL')), levels(r, 'K1', ('WARN', 'FAIL')))
    r = quiet_cv(lambda: chk(os.path.join(tmp, 'nothing.png'))); T.ok('check: a file that is not there fails', levels(r, 'K0'))


def hand_on(img, cx, cy):
    """a plain open hand: skin colour, inked all round, clear of the head and of the arms"""
    import cv2
    out = img.copy()
    for col, grow in ((INK, 9), (SKIN, 0)):
        cv2.ellipse(out, (cx, cy), (58 + grow, 70 + grow), 0, 0, 360, col, -1, cv2.LINE_AA); cv2.ellipse(out, (cx + 66, cy - 18), (14 + grow, 36 + grow), -35, 0, 360, col, -1, cv2.LINE_AA)
        for k in range(4): cv2.ellipse(out, (cx - 42 + 28 * k, cy - 78), (13 + grow, 34 + grow), 0, 0, 360, col, -1, cv2.LINE_AA)
    return out


def t_marks(T, root, tmp):
    """(a cross accepted with a reason: see t_evidence)"""
    import cv2
    import thumb_lab as TL
    from thumb import story as ST, marks as MA
    story = ST.Story(root, VIDEO_NAME); mid = os.path.join(tmp, 'mid.png'); base = cv2.imread(mid); path = os.path.join(tmp, 'mark.png'); any_ = ('FAIL', 'WARN')
    chk = lambda p, **k: TL.check_image(p, story, 'TELL NO ONE', **k)[0]
    def put(img): cv2.imwrite(path, img); return path
    r = chk(put(MA.draw_cross(base, 60, 520, 190, 1))); T.ok('cross: a plain cross in the picture is not a fault', not levels(r, 'K12', any_), brief(r))
    bar = os.path.join(tmp, 'three_bar.png'); TL.plant(mid, 'three_bar', bar)
    r = chk(bar); T.ok('cross: a three-bar cross fails on K12', len(levels(r, 'K12')) == 1, brief(r))
    band = TL.title_band()
    with quick_check(TL, hands=True):
        TL.plant(mid, 'low_hand', path); r = chk(path); k = levels(r, 'K6h', any_); T.ok("hands: a hand where the phone writes the video's title (planted \"low_hand\") is one warning on K6h, never a fail", len(k) == 1 and k[0][0] == 'WARN', brief(r))
        r = chk(put(hand_on(base, 300, int(band[1]) - 200))); T.ok('hands: the same hand above the title is no fault', not levels(r, 'K6h', any_), brief(r))
    with quick_check(TL):
        r = chk(mid, keep=[('the gift', 300, 1380, 160, 200)]); k = levels(r, 'K6k'); T.ok('keep: what must be seen and lies under the title fails on K6k, by its name', k and all('the gift' in x[2] for x in k), brief(r))
        r = chk(mid, keep=[('the gift', 460, 900, 160, 200)]); T.ok('keep: in the clear middle it is no fault', not levels(r, 'K6k', any_), brief(r))
        r = chk(mid, keep=[('the gift', 460, 20, 160, 200)]); k = levels(r, 'K6k', any_); T.ok('keep: at the very top, where the tiles cut the picture, it is named', k and any('cut' in x[2] for x in k), brief(r))
        TL.plant(mid, 'head_low', path); r = chk(path); T.ok('check: planted "head_low" fails on K6: the head is under the title', any('the head is under the title' in x[2] for x in levels(r, 'K6')), brief(r))
        hatted = os.path.join(tmp, 'hatted.png'); cv2.imwrite(hatted, hat_on(face(ground(), 540, 1100, 227), 540, 1100, 227, 1100 - 2.2 * 227))      # the plant needs a hat it can measure
        TL.plant(hatted, 'words_on_hat', path); r = chk(path); k = levels(r, 'K5', any_); T.ok('check: planted "words_on_hat" is one warning on K5 (the words sit on the hair or hat), never a fail', len(k) == 1 and k[0][0] == 'WARN' and 'hat' in k[0][2], brief(r))
    T.ok('check: every planted fault can be asked for by name', {'three_bar', 'low_hand', 'head_low', 'words_on_hat'} <= set(TL.PLANTS), sorted(TL.PLANTS))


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
    with quick_check(TL): code, out = call_main(TL, root, '--check', good, '--name', VIDEO_NAME, '--no-write')
    T.ok('command: --check on a good picture exits 0', code == 0, (code, out.strip()[-60:]))
    T.ok('command: --no-write leaves no evidence file', code == 0 and not os.path.exists(ev), os.path.exists(ev))
    with quick_check(TL): code, out = call_main(TL, root, '--check', bad, '--name', VIDEO_NAME)
    T.ok('command: --check on a faulty picture exits 1', code == 1 and 'FAIL K5' in ' '.join(out.split()), code)
    code, out = call_main(TL, root, '--check', good, '--name', VIDEO_NAME); d = None
    if os.path.exists(ev):
        with open(ev, encoding='utf-8') as f: d = json.load(f)
    T.ok('command: --check with --name writes the evidence file, with the verdict', code == 0 and d and d['verdict'] == 'PASS' and d['fails'] == 0 and d['size'] == [2160, 3840] and d['words'] == 'TELL NO ONE' and any(x['code'] == 'K5' for x in d['rows']), (d['verdict'], d['size']) if d else 'no file')
    import hashlib
    T.ok('command: the evidence names the very file that was checked', d and d['sha1'] == hashlib.sha1(open(good, 'rb').read()).hexdigest(), d and d['sha1'][:10])
    code, out = quiet_cv(lambda: call_main(TL, root, '--check', os.path.join(tmp, 'nothing.png'), '--name', VIDEO_NAME)); T.ok('command: --check on a missing file is an error, not a pass', code not in (0, None), code)
    code, out = call_main(TL, root, '--try-words', 'TELL NO ONE|FEEDING HIS ENEMY', '--name', VIDEO_NAME)
    T.ok('command: --try-words passes one and fails the other', code == 1 and out.count('PASS') == 1 and out.count('FAIL') == 1, code)
    lay = lambda *a: call_main(TL, root, '--layout', *a); a, b, c = lay('TELL NO ONE'), lay('TELL NO ONE', '--name', VIDEO_NAME, '--up', '2.24'), lay('')
    T.ok('command: --layout prints the line to paste and exits 0 when the words fit', a[0] == b[0] == c[0] == 0 and '<ThumbText lead="TELL" keyWord="NO ONE"' in a[1] and '<ThumbText' in b[1] and a[1] != b[1] and '<ThumbText' not in c[1], (a[0], b[0], c[0]))
    v = {w: lay(w, '--name', VIDEO_NAME)[0] for w in ('NEVER TELL THEM NOW', 'BAKER BREAD', 'FEEDING HIS ENEMY')}; T.ok('command: --layout exits 1 when the words break a word rule', all(x == 1 for x in v.values()), v)
    v = lay('NEVER TELL THEM NOW')[0]; T.ok('command: --layout without --name still counts the words', v == 1, f'exit {v}')
    a, b = lay('TELL NO ONE', '--up', '2.34', '--points', '0.34,0.885'), lay('TELL NO ONE', '--up', '2.34', '--points', '0.34,0.885', '--from-tile')
    T.ok('command: --from-tile lets the words start higher, still exits 0, and names the price', a[0] == b[0] == 0 and '0 FAIL, 0 WARN' in a[1] and '0 FAIL, 1 WARN' in b[1] and 'words are cut by the crop' in b[1], (a[0], b[0]))
    a, b = lay('TELL NO ONE', '--points', '0.2,0.95'), lay('TELL NO ONE', '--points', 'zero'); T.ok('command: --layout takes points to keep above the title, and refuses ones it cannot read', a[0] == 0 and '1 point' in a[1] and b[0] == 2, (a[0], b[0]))


def t_evidence(T, root, tmp):
    import shutil
    import thumb_lab as TL
    from thumb import evidence as EV
    pic = os.path.join(tmp, 'evidence.png'); shutil.copy(os.path.join(tmp, 'mid.png'), pic); ev = os.path.join(root, 'docs', VIDEO_NAME, 'thumb_check.json')
    state = lambda n=VIDEO_NAME: EV.state(root, n)['state']; ask = lambda n=VIDEO_NAME: call_main(TL, root, '--fresh', n)[0]
    if os.path.exists(ev): os.remove(ev)
    seen = [(state(), ask())]
    with quick_check(TL): code, _ = call_main(TL, root, '--check', pic, '--name', VIDEO_NAME)
    st = EV.state(root, VIDEO_NAME); seen.append((st['state'], ask()))
    T.ok('evidence: before any check it is missing, after a check it is fresh and carries the verdict', code == 0 and seen == [('MISSING', 1), ('FRESH', 0)] and st['verdict'] == 'PASS' and st['fails'] == 0 and st['words'] == 'TELL NO ONE', (seen, st['verdict'], st['words']))
    with open(ev, encoding='utf-8') as f: d = json.load(f)
    with open(ev, 'w', encoding='utf-8') as f: json.dump(dict(d, verdict='FAIL', fails=1), f)
    T.ok('evidence: --fresh says no when the check was fresh but failed', (state(), ask()) == ('FRESH', 1), (state(), ask()))
    with open(ev, 'w', encoding='utf-8') as f: json.dump(d, f)
    with open(pic, 'r+b') as f: f.seek(-1, 2); last = f.read(1); f.seek(-1, 2); f.write(bytes([last[0] ^ 1]))
    a = (state(), ask()); os.remove(pic); b = (state(), ask())
    T.ok('evidence: one changed byte makes it stale', a == ('STALE', 1), a)
    T.ok('evidence: with the picture gone it says so', b == ('NOFILE', 1), b)
    T.ok('evidence: a video that was never checked has none', (state('zz_never'), ask('zz_never')) == ('MISSING', 1))
    # an accepted cross and a kept box are written down
    bar = os.path.join(tmp, 'accepted.png'); TL.plant(os.path.join(tmp, 'mid.png'), 'three_bar', bar); why = 'it is the old icon the story is about'
    code, out = call_main(TL, root, '--check', bar, '--name', VIDEO_NAME, '--accept', 'K12=' + why, '--keep', 'the gift:460,900,160,200')
    with open(ev, encoding='utf-8') as f: d = json.load(f)
    T.ok('command: --accept turns the three-bar cross into a warning that carries the reason, and the evidence keeps it', code == 0 and d['accepted'] == {'K12': why} and [(x['level'], why in x['message']) for x in d['rows'] if x['code'] == 'K12'] == [('WARN', True)], (code, d['accepted']))
    T.ok('command: --keep is kept in the evidence too', [(k['what'], [round(v) for v in k['box']]) for k in d['keep']] == [('the gift', [460, 900, 160, 200])], d['keep'])
    use = lambda *a: call_main(TL, root, '--check', bar, '--name', VIDEO_NAME, *a)[0]
    v = [use('--accept', 'K5=a long enough reason'), use('--accept', 'K12=short'), use('--accept', 'K12')]; T.ok('command: only K12 can be accepted, and only with a real reason', v == [2, 2, 2], v)
    v = [use('--keep', x) for x in ('the gift', 'the gift:1,2,3', 'the gift:a,b,c,d')]; T.ok('command: a --keep that cannot be read is a mistake in the command, not a pass', v == [2, 2, 2], v)


PACK_TOOL = os.path.join(TOOLS, 'qa_package.py')


def t_pack(T, tmp):
    """tools/qa_package.py, run as a program on a small project of our own: its row K2 about the thumbnail"""
    import hashlib, subprocess
    name = 'zz_selftest_pack'; d = os.path.join(tmp, 'pack', 'docs', name); os.makedirs(d); png, ev, md = (os.path.join(d, x) for x in ('thumb.png', 'thumb_check.json', 'youtube.md'))
    page = f'# Upload\n\n## Title\n**{TITLE}**\n\n## Thumbnail\nThe pick is **TELL NO ONE** over his face.\n\n## Description\nA baker hides his bread.\n\n#Shorts #Bread #History\n\nAltered or synthetic content: yes.\n'
    with open(md, 'w', encoding='utf-8') as f: f.write(page)
    def run_it():
        r = subprocess.run([sys.executable, PACK_TOOL, md], capture_output=True, encoding='utf-8', errors='replace', env=dict(os.environ, PYTHONUTF8='1', PYTHONDONTWRITEBYTECODE='1'))
        return [l.split()[0] for l in r.stdout.splitlines() if len(l.split()) > 1 and l.split()[1] == 'K2'], r.returncode, r.stdout + r.stderr
    def picture(data): 
        with open(png, 'wb') as f: f.write(data)
    def evidence(verdict='PASS', words='TELL NO ONE'):
        with open(png, 'rb') as f: sha = hashlib.sha1(f.read()).hexdigest()
        with open(ev, 'w', encoding='utf-8') as f: json.dump({'file': f'docs/{name}/thumb.png', 'sha1': sha, 'time': 'now', 'words': words, 'verdict': verdict, 'fails': int(verdict == 'FAIL'), 'warns': 0}, f)
    none = run_it(); picture(b'one picture'); evidence(); good = run_it(); evidence('FAIL'); fail = run_it(); evidence(words='CAUGHT AT NIGHT'); other = run_it(); evidence(); picture(b'another picture'); old = run_it()
    T.ok('pack: a thumbnail that was checked and passed gives no K2 row', good[0] == [], good[2][-200:] if good[0] or good[1] else 'no row')
    T.ok('pack: a thumbnail that was never checked is a warning', none[0] == ['WARN'], none[:2])
    T.ok('pack: a picture changed after its check is a warning', old[0] == ['WARN'], old[:2])
    T.ok('pack: a thumbnail that failed its check fails the pack', fail[0] == ['FAIL'] and fail[1] == 1 and good[1] == 0, (fail[:2], good[:2]))
    T.ok('pack: words on the picture that the page does not name are a warning', other[0] == ['WARN'], other[:2])


# =============================================================== 7a. what happens in a moment =============================
def moments(kind, **more):
    """three neighbouring samples of one drawn scene. kind: rest · own (a hand at the face) · thing (a ball flies past the
    head) · other (somebody else's hand at the head) · beside (somebody stands there, hands down)"""
    import cv2, numpy as np
    out = []; hand = lambda x, y, wx, wy: dict(side='r', w=[wx, wy], tip=[x, y], kind='x', held=False, behind=False)
    for i in range(3):
        fr = face(ground(), 540, 900, 150); ppl = [dict(person_at(540, 900, 150, body={'neck': [540, 1060]}), **more)]
        if kind == 'thing': cv2.circle(fr, (820 + 60 * i, 760), 40, (200, 200, 200), -1, cv2.LINE_AA)
        if kind == 'own': ppl[0]['hands'] = [hand(560, 960, 600, 1080)]
        if kind in ('other', 'beside'): ppl.append(person_at(930, 900, 150, rid='b', body={'neck': [930, 1060]}, hands=[hand(640, 900, 760, 960) if kind == 'other' else hand(930, 1300, 930, 1200)]))
        sm = cv2.resize(fr, (270, 480), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY); lo, hi = np.percentile(g, [2, 98]); t = 2.5 + 0.1 * i
        out.append({'f': int(t * 30), 't': t, 'small': sm, 'gray': g, 'people': ppl, 'texts': [], 'graphics': [], 'luma': float(g.mean()), 'range': float(hi - lo), 'diff': 0.0, 'shot': 0})
    return out, fr


def brief_numbers(T, story):
    """the brief's camera line, worked out backwards: does the head land where the brief's own layout line says?"""
    import re
    import thumb_lab as TL
    from thumb import probe as P
    cam = {'pos': [0.2, 1.7, 7.0], 'target': [0.0, 1.45, 0.0], 'fov': 34}; world, tall = [0.1, 0.0, 0.0], 1.78; eye = [world[0], world[1] + 0.843 * tall, world[2]]; ex, ey, _ = P.project(cam, eye)
    sm, fr = moments('rest', cx=ex + 34, cy=ey - 26, top=ey - 176, bottom=ey + 124, world=world, h=tall)      # the figure leans: its head is drawn 34 px beside and 26 px above that point
    f = sm[1]['f']; pr = {'every': 3, '_keys': [f], 'viewport': [1080, 1920], 'frames': {str(f): []}, 'cams': {str(f): [{'cam': cam, 'chars': []}]}}
    sm[1]['q'] = TL.quick_score(sm[1], 1, 1080, story, False, sm); c = TL.candidate(sm[1], 1, sm, fr, [], 'TELL NO ONE', story, False); text = '\n'.join(TL.builder_brief(c, pr, story)); n = r'(-?[0-9.]+)'
    a = re.search(rf'frameExact\(0, \[{n}, {n}, {n}\], {n}, {n}, {n}, {n}, {n}, {n}\)', text); b = re.search(rf'its centre at x {n}, y {n}', text); seen = None
    if a and b:
        v = [float(x) for x in a.groups()]; k = P.shot_height(cam, eye) / v[3]; seen = [round(v[8] + 34 * k), round(v[4] - 26 * k), round(float(b[1])), round(float(b[2]))]      # the picture is v[3] m high: everything grows k times
    T.ok("brief: the camera line puts the head where the layout line says, also when the figure leans", seen and near(seen[0], seen[2], 4) and near(seen[1], seen[3], 4) and near(k * 150, c['info']['plan']['rx'], 3), seen or text[:200])
    T.ok('brief: it names the command that works the layout out again', f"--up {c['info']['plan']['up']:.3f}" in text and '<ThumbText lead="TELL"' in text, c['info']['plan']['up'])
    c['info']['plan'].update(TL.LY.plan(2.34, 'TELL NO ONE', [(0.34, 0.885)])); low = '\n'.join(TL.builder_brief(c, pr, story))
    T.ok('brief: a small head is explained, with the command for a bigger one, a big head is not', 'Why the head is only' not in text and 'Why the head is only 37 %' in low and '--from-tile' in low and '--points "0.340,0.885"' in low, [l for l in low.split('\n') if 'Why the head' in l])


def t_event(T, root):
    import thumb_lab as TL
    from thumb import story as ST, faces as F
    s = ST.Story(root, VIDEO_NAME)
    def score(kind, **more): sm, _ = moments(kind, **more); return TL.quick_score(sm[1], 1, 1080, s, False, sm)
    T.ok('weights: they add up to 100', sum(TL.WEIGHTS.values()) == 100, sum(TL.WEIGHTS.values()))
    nobody = {'id': None, 'rid': 'r8', 'look': {'robe': '#8E2A22'}}
    T.ok('known: a figure the probe does not name can be named by its robe colour', TL.matches_known(nobody, ['#8e2a22']) and not TL.matches_known(nobody, ['#c9b08a']) and not TL.matches_known(nobody, ['goliath']))
    T.ok('weights: what happens weighs more than anything else', all(TL.WEIGHTS['event'] > v for k, v in TL.WEIGHTS.items() if k != 'event'), TL.WEIGHTS)
    q = {k: score(k) for k in ('rest', 'own', 'thing', 'other', 'beside')}; pts = {k: round(v['quick'], 1) for k, v in q.items()}
    for k, name in (('own', "the person's own hand at the face"), ('thing', 'a thing in the air beside the head')): T.ok(f'event: {name} beats a calm face, all else equal', pts[k] > pts['rest'] + 10, pts)
    T.ok("event: somebody else's hand at the head beats that person standing by", pts['other'] > pts['beside'] + 10, pts)
    T.ok('event: each is told apart, and its place is known when it is not the own hand', [TL.event_group(q[k]) for k in ('rest', 'own', 'thing', 'other', 'beside')] == ['rest', 'hand_at_face', 'thing', 'other_hand', 'rest'] and q['thing']['event_box'] and q['other']['event_box'], {k: TL.event_group(v) for k, v in q.items()})
    sh = score('own', m=[18, 0, 16, 0]); T.ok('event: a shock face gets no points for what happens', sh['shock'] and sh['event'] == 0 and sh['quick'] < pts['own'] - 10 and TL.event_group(sh) == 'rest', (round(sh['quick'], 1), pts['own']))
    g = lambda **k: TL.event_group(dict({'event': 1.0, 'event_kind': 'rest', 'gest_k': 0}, **k))
    got = [g(event=0.1, event_kind='own_hand', gest_k=1.0), g(event=0.5, event_kind='face'), g(event_kind='own_hand', gest_k=1.0), g(event=0.7, event_kind='own_hand', gest_k=0.7), g(event=0.7, event_kind='thing'), g(event=0.9, event_kind='thing'), g(event_kind='other_hand')]
    T.ok('event: too little is rest, a weak "thing" is the own arm', got == ['rest', 'feeling', 'hand_at_face', 'gesture', 'gesture', 'thing', 'other_hand'], got)
    # eyes on what happens
    a, b, c, d = score('thing', turn=0.35, eye_dx=0.15), score('thing', turn=0.35, eye_dx=-0.15), score('rest', turn=0.35, eye_dx=0.15), score('thing', turn=0.35)
    T.ok('eyes: a three-quarter face that looks at what happens is not looking away', near(a['toward'], TL.LOOKS_AT, 1e-9) and near(TL.LOOKS_AT, 0.85, 1e-9) and a['eyes_word'] == 'on what happens' and a['quick'] > b['quick'], (a['toward'], a['eyes_word']))
    T.ok('eyes: the same face turned away from it, or with nothing there, gets nothing', all(x['toward'] < 0.7 and x['eyes_word'] != 'on what happens' for x in (b, c, d)), [(round(x['toward'], 2), x['eyes_word']) for x in (b, c, d)])
    dx = []
    for off in (60, 0, -60): p = person_at(540, 900, 270); F.eyes_seen(face(ground(), 540 + off, 900, 270), p); dx.append(p.get('eye_dx'))
    T.ok('eyes: the picture says to which side of the head the eyes sit', None not in dx and dx[0] > 0.1 and abs(dx[1]) < 0.05 and dx[2] < -0.1, [d if d is None else round(d, 2) for d in dx])
    # where a hand is, and the numbers the builder gets
    h = lambda **k: dict({'side': 'r', 'w': [570, 1190], 'tip': [690, 1080], 'kind': 'x', 'held': False, 'behind': False}, **k); pt = lambda *hs: TL.story_points(person_at(540, 900, 264, hands=list(hs)), {'event_box': None})
    hard, soft, wide = pt(h()); T.ok('hands: a hand lies between its wrist and its fingertips', len(hard) == 1 and near(hard[0][0], 0.34, 0.01) and near(hard[0][1], 0.89, 0.01) and soft == [], hard)
    T.ok('hands: one behind the body, or far from the head, does not count', pt(h(behind=True))[:2] == ([], []) and pt(h(tip=[540, 900 + 1.75 * 264], w=[540, 1300]))[:2] == ([], []))
    brief_numbers(T, s)
    # what a mock loses for its edges
    sm, fr = moments('own'); sm[1]['q'] = TL.quick_score(sm[1], 1, 1080, s, False, sm); cand = TL.candidate(sm[1], 1, sm, fr, [], '', s, False); R = cand['info']['reframe']; v = []
    for fill, half in ((0, 0), (TL.FILL_MAX / 2, 0), (TL.FILL_MAX, 0), (0, 1)): R['fill'], R['half'] = fill, half; TL.full_score(cand, s, False); v.append((round(cand['parts']['clean'], 2), round(cand['score'], 1)))
    T.ok('clean: a filled-in edge costs points, a bigger one more', v[0][0] > v[1][0] > v[2][0] and v[0][1] > v[2][1], v[:3])
    R['half'] = 0; R['zoom'] = 3.0; TL.full_score(cand, s, False); w1 = cand['watch']; R['zoom'] = 1.5; TL.full_score(cand, s, False)
    T.ok('clean: a face that had to be blown up a lot is pointed out on the page', 'small in the video' in w1 and 'small in the video' not in cand['watch'], w1)
    T.ok('clean: half a head at the edge costs points', v[3][0] < v[0][0] and v[3][1] < v[0][1], (v[0], v[3]))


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
    T.ok('watch: no two proposals carry the same words', len({c['words'] for c in chosen if c['words']}) == sum(1 for c in chosen if c['words']), [c['words'] for c in chosen])
    T.ok('watch: no proposal carries words cut out of the narration', all((c['words'] == '') == (c['words_from'] == '') and c['words_from'] in ('', 'PLAN', 'GIVEN', 'SCREEN') for c in chosen) and any(o['from'] == 'SAID' for c in cands for o in c['options']), [(c['words'], c['words_from']) for c in chosen])
    T.ok('watch: twins and fillers are left out, so fewer than six come back', 0 < len(chosen) < 6 and len(chosen) < len(cands), (len(chosen), len(cands)))
    sc = [round(float(c['score']), 1) for c in chosen]
    T.ok('watch: candidates come back best first', len(chosen) >= 2 and sc == sorted(sc, reverse=True), sc)
    T.ok('watch: the big face wins over the small one', bool(chosen) and chosen[0]['shot'] == 0 and chosen[0]['person']['rx'] > 150, [(c['shot'], round(c['person']['rx'])) for c in chosen])
    T.ok('watch: a moment with nobody in it is not offered', bool(chosen) and all(c['shot'] != 1 for c in cands), [c['shot'] for c in cands])
    T.ok('watch: every score is the sum of its rows and at most 100', all(near(c['score'], sum(r[1] for r in c['rows']), 0.01) and 0 < c['score'] <= 100 for c in chosen) and sum(TL.WEIGHTS.values()) == 100, sum(TL.WEIGHTS.values()))
    T.ok('watch: the caption is not left in the mock picture', bool(chosen) and LT.find_lines(chosen[0]['plain']) == [], len(LT.find_lines(chosen[0]['plain'])))
    T.ok('watch: the words chosen obey the rules', all(not story.check_words(c['words'])[0] for c in chosen if c['words']) and any(c['words'] for c in chosen), [c['words'] for c in chosen])
    out = os.path.join(tmp, 'sheets'); os.makedirs(out); old = ('07_mock.jpg', '07_surfaces.png', '07_note.jpg', 'mine_mock.jpg')
    for n in old: open(os.path.join(out, n), 'w').close()
    with swapped(TL, 'watch', lambda *a, **k: wd): code, txt = call_main(TL, root, mp4, '--name', VIDEO_NAME, '--out', out, '--top', '2')      # the frames read above, not a second time
    have = set(os.listdir(out)) if os.path.isdir(out) else set()
    need = {'contact.jpg', 'frames.jpg', 'grid.png', '01_mock.jpg', '01_surfaces.png', 'thumb_lab.json'}
    T.ok('watch: the command writes its sheets', code == 0 and need <= have, sorted(need - have) or 'all there' if code == 0 else txt[-200:])
    T.ok('watch: numbered pictures left from an earlier run are taken away, nothing else is', [n in have for n in old] == [False, False, True, True], [n for n in old if n in have])
    im = cv2.imread(os.path.join(out, '01_mock.jpg')); T.ok('watch: the first mock is 1080 x 1920', im is not None and im.shape == (1920, 1080, 3), None if im is None else im.shape)
    md = os.path.join(root, 'docs', VIDEO_NAME, 'thumb_lab.md'); body = open(md, encoding='utf-8').read() if os.path.exists(md) else ''
    with open(os.path.join(out, 'thumb_lab.json'), encoding='utf-8') as f: js = json.load(f)
    r2 = os.path.join(tmp, 'no_ideas'); os.makedirs(r2); make_root(r2, ideas=False); out2 = os.path.join(tmp, 'sheets2')      # nobody wrote any words; the same frames, not read a second time
    with swapped(TL, 'watch', lambda *a, **k: wd): code2, txt2 = call_main(TL, r2, mp4, '--name', VIDEO_NAME, '--out', out2, '--top', '1')
    md2 = os.path.join(r2, 'docs', VIDEO_NAME, 'thumb_lab.md'); body2 = open(md2, encoding='utf-8').read() if os.path.exists(md2) else ''
    js2 = json.load(open(os.path.join(out2, 'thumb_lab.json'), encoding='utf-8')) if os.path.exists(os.path.join(out2, 'thumb_lab.json')) else {'candidates': []}
    T.ok('watch: when nobody wrote words the pictures have none, and the page says NO WORDS', code2 == 0 and js2['candidates'] and all(not c['words'] for c in js2['candidates']) and 'NO WORDS' in body2 and 'COLD KITCHEN' not in [c['words'] for c in js2['candidates']], [c['words'] for c in js2['candidates']] if code2 == 0 else txt2[-200:])
    T.ok('watch: the page names the title and the same first pick as the data file', TITLE in body and js['candidates'][0]['rank'] == 1 and f"{js['candidates'][0]['t']:.2f} s (frame {js['candidates'][0]['frame']})" in body, js['candidates'][0]['t'])


def t_pick(T):
    import numpy as np
    import thumb_lab as TL
    hatted = lambda up: hat_on(face(ground(), 540, 1100, 227), 540, 1100, 227, 1100 - up * 227, (40, 110, 170))
    who = lambda name: person_at(540, 1100, 227, id=name); ps = [who('baker'), who('baker'), who('baker'), who('cook'), who('baker')]
    pics = {0: hatted(2.0), 1: hatted(2.0), 2: hatted(2.6), 3: hatted(2.3), 4: ground()}                 # frame 2: something tall behind the hat; frame 4: no face to be seen
    TL.hat_rooms([{'f': i, 'q': {'person': p}, 'texts': []} for i, p in enumerate(ps)], [0, 1, 2, 3, 4], pics)
    v = [p.get('hat_room') for p in ps]
    T.ok("pick: one hat, one height: every frame of a person gets the room most of that person's frames agree on, a frame with no face too; one measure alone is not spread",
         all(x is not None and near(x, 1.0, 0.06) for x in (v[0], v[1], v[2], v[4])) and v[3] is None, v)
    rng = np.random.default_rng(5); H = [rng.integers(0, 2, 64).astype(bool) for _ in range(40)]
    def c(n, score, t, who, kind='thing', **k):
        """one candidate. who = the colour of the robe (one robe = one person); it holds a picture, as the real ones do"""
        d = {'n': n, 'score': float(score), 't': float(t), 'shot': n, 'beat': None, 'hash': H[n], 'kind': kind, 'q': {'place': 1.0}, 'shown': [], 'red_mark': False, 'top_cut': False, 'graphic_share': 0.0, 'fill': 0.0, 'half': 0,
             'person': {'id': None, 'look': {'robe': who, 'beard': 'none', 'skin': 's'}}, 'frame': np.zeros((4, 4, 3), np.uint8)}
        d.update(k); return d
    names = lambda cs, top=6, table=None: [x['n'] for x in TL.pick_six(cs, top, table)]
    idea = lambda **k: dict({'faults': []}, **k); end = {'place': 0.2}
    KINDS = ('thing', 'hand_at_face', 'gesture', 'other_hand', 'feeling')
    got = names([c(i, 95 - i, 10.0 * i, 'red', KINDS[i]) for i in range(5)] + [c(i, 95 - i, 10.0 * i, f'other{i}') for i in range(5, 9)])
    T.ok('pick: at most three of the six show one person when others are there', len(got) == 6 and sum(n < 5 for n in got) == 3 and got == sorted(got), got)
    T.ok('pick: two moments under a second apart are one moment', names([c(0, 90, 5.0, 'a'), c(1, 89, 5.6, 'b'), c(2, 85, 9.0, 'c')]) == [0, 2])
    T.ok('pick: two pictures that look the same are one picture', names([c(0, 90, 1.0, 'a'), c(1, 89, 5.6, 'b', hash=H[0]), c(2, 85, 9.0, 'c')]) == [0, 2])
    v = [names([c(0, 90, 10.0, 'a'), c(1, 89, t, 'a', 'hand_at_face'), c(2, 88, 40, 'c')]) for t in (10 + TL.SCENE - 0.5, 10 + TL.SCENE + 0.5)]
    T.ok('pick: the same person again within one scene is the same picture, whatever the hands do', v == [[0, 2], [0, 1, 2]] and TL.SCENE >= 3, v)
    v = [names([c(0, 90, 10, 'a'), c(1, 89, 40, 'a', k), c(2, 88, 60, 'c')]) for k in ('thing', 'hand_at_face')]
    T.ok('pick: the same person never does the same thing twice, however far apart', v == [[0, 2], [0, 1, 2]], v)
    eyes = lambda n, s, t: c(n, s, t, None, 'rest', person={'id': None, 'look': {}, 'by': 'eyes'}); v = names([eyes(0, 90, 10), eyes(1, 89, 14)])
    T.ok('pick: with nobody named, two faces are not taken for one person', v == [0, 1], v)
    v = names([c(0, 90, 10, 'a', 'rest'), c(1, 89, 40, 'a', 'thing'), c(2, 88, 60, 'b', 'rest')]); T.ok('pick: a calm face goes when the same person has a picture where something happens', v == [1, 2], v)
    calm = lambda k: [c(n, 95 - n, 10.0 * n, f'calm{n}', 'rest') for n in range(k)]; ev = lambda k: [c(10 + n, 90 - n, 100 + 10.0 * n, f'busy{n}', KINDS[n]) for n in range(k)]
    v = [sum(n < 10 for n in names(calm(4) + ev(k))) for k in (0, 1, 2, 3)]; T.ok('pick: at most two calm faces, and only one beside three pictures where something happens', v == [2, 2, 2, 1], v)
    v = {k: names([c(0, 95, 1, 'a', **{k: x})] + [c(i, 90 - i, 1 + 10.0 * i, f'r{i}') for i in (1, 2)]) for k, x in (('red_mark', True), ('graphic_share', 0.2), ('top_cut', True))}
    T.ok('pick: a frame with a red ring, a big graphic or a cut head is never proposed, even when moments run out', all(x == [1, 2] for x in v.values()), v)
    v = [names([c(0, 95, 90, 'a', q=end)] + [c(i, 90 - i, 10.0 * i, f'r{i}') for i in range(1, k)]) for k in (4, 1)]; T.ok('pick: a picture of the ending is not proposed while others remain', v == [[1, 2, 3], [0]], v)
    v = [names([c(i, x, 10.0 * i, f'r{i}') for i, x in enumerate((90, 60, 59, x4))]) for x4 in (90 * TL.NEAR_TOP + 1, 90 * TL.NEAR_TOP - 1)]
    T.ok('pick: from the fourth on, only moments nearly as good as the best', v == [[0, 3, 1], [0, 1, 2]] or v == [[0, 3, 1, 2], [0, 1, 2]], v)
    # the plan's own ideas have a seat
    show = lambda w, m=1.0: [(w, m, 'why')]; six = [c(i, 95 - i, 10.0 * i, f'r{i}') for i in range(6)]
    v = names(six + [c(7, 40, 200, 'x', shown=show('ONE SPOT'))], 6, {'ONE SPOT': idea()}); T.ok("pick: an idea of the plan gets a seat at the moment that shows it, however low that scores", 7 in v and len(v) == 6, v)
    v = names(six + [c(7, 40, 200, 'x', shown=show('ONE SPOT'))], 6, {'ONE SPOT': idea(faults=['bait'])}); T.ok('pick: an idea that breaks a rule gets none', 7 not in v, v)
    v = names([c(7, 90, 200, 'x', shown=show('ONE SPOT', 0.6)), c(8, 60, 220, 'y', shown=show('ONE SPOT', 1.0)), c(9, 95, 240, 'z', shown=show('ONE SPOT'), q=end)], 1, {'ONE SPOT': idea()}); T.ok('pick: of the moments that show it, the best match, and not a picture of the ending', v == [8], v)
    W4 = ['ONE SPOT', 'WHO KNEW', 'NOT HIM', 'LOOK BACK']; v = names(six + [c(7 + i, 40, 200 + 10.0 * i, f'x{i}', shown=show(w)) for i, w in enumerate(W4)], 6, {w: idea() for w in W4}); T.ok('pick: at most three seats, the rest goes by score', sum(n >= 7 for n in v) == TL.SEATS == 3, v)
    v = names([c(i, 90 - i, 10.0 * i, 'red') for i in range(8)] + [c(8, 85, 200, 'blue'), c(9, 30, 220, 'green'), c(10, 29, 240, 'grey')]); T.ok('pick: fewer than six come back when the rest are twins or fillers', v == [0, 8, 9], v)
    first = lambda d: dict([('hash', d['hash'])] + list(d.items())); raw = [first(c(0, 92, 1, 'a')), first(c(1, 91, 20, 'b', 'rest')), first(c(2, 90, 40, 'b'))]      # the array stands first: comparing two of these as wholes is an error
    def safe(cs):
        try: return names(cs)
        except ValueError as e: return str(e)[:60]
    v = safe(raw[:2]); T.ok('pick: candidates that hold pictures are told apart without comparing the pictures', v == [0, 1], v)
    v = safe(raw); T.ok('pick: the same when a calm twin is taken out again', v == [0, 2], v)
    q = lambda i, robe: {'id': i, 'look': {'robe': robe, 'beard': 'none', 'skin': 's'}}
    ss = [{'people': [q('baker', 'white'), q('king', 'purple')]} for _ in range(20)] + [{'people': [q('king', 'white')]}]
    TL.fix_ids(ss); T.ok('ids: a wrong name for one moment is put right by the clothes', ss[-1]['people'][0]['id'] == 'baker' and ss[0]['people'][1]['id'] == 'king', ss[-1]['people'][0]['id'])


def t_give(T, root):
    """which words go on which of the chosen moments"""
    import thumb_lab as TL
    from thumb import story as ST
    def c(t, shown=(), opts=(), **k): return dict({'t': float(t), 'shown': [(w, 1.0, 'said here') for w in shown], 'options': [{'words': w, 'from': f, 'draw': d} for w, f, d in opts], 'score': 100.0 - t, 'kind': 'thing', 'person': {'id': f'p{t}', 'look': {}}}, **k)
    row = lambda **k: dict({'faults': [], 'given': False, 'pick': False, 'placed': '', 'at': None, 'best': 0.0}, **k)
    def give(order, table): r = TL.assign_words(order, table); return [r[id(x)] for x in order]
    r = give([c(1), c(2, ['ONE SPOT']), c(3, ['ONE SPOT'])], {'ONE SPOT': row()}); T.ok('words: an idea goes to the best moment that shows it, and to that one only', [x[0] for x in r] == ['', 'ONE SPOT', ''], r)
    r = give([c(1, ['ONE SPOT']), c(2, ['ONE SPOT'], seat='ONE SPOT')], {'ONE SPOT': row()}); T.ok('words: the moment that has the seat for it comes first', [x[0] for x in r] == ['', 'ONE SPOT'], r)
    same = {'id': 'baker', 'look': {}}                      # one person doing one thing twice: the better frame takes the seat's words over (propose), so it must get none here
    r = give([c(1, person=same), c(20, ['ONE SPOT'], seat='ONE SPOT', person=same)], {'ONE SPOT': row(), 'WHY NOW': row(given=True)})
    T.ok("twins: the better frame of a seat's picture is not handed other words in the meantime, not even words given by hand", [x[0] for x in r] == ['', 'ONE SPOT'], r)
    r = give([c(1, opts=[('WHO KNEW?', 'SCREEN', True)], person=same), c(20, ['ONE SPOT'], seat='ONE SPOT', person=same)], {'ONE SPOT': row()})
    T.ok("twins: nor does it keep the video's own words on screen", [x[0] for x in r] == ['', 'ONE SPOT'], r)
    r = give([c(1), c(2)], {'WHY NOW': row(given=True), 'WHO ELSE': row(given=True)}); T.ok('words: ideas given by hand are drawn even when no moment shows them, the best moments first', [x[0] for x in r] == ['WHY NOW', 'WHO ELSE'] and all('nothing here' in x[1] for x in r), r)
    r = give([c(1, ['WHO KNEW']), c(2), c(3), c(4)], {'WHO KNEW': row(), 'ONE SPOT': row(pick=True)}); T.ok("words: the plan's pick is lent once, to one of the two best moments, and the page says it is borrowed", [x[0] for x in r] == ['WHO KNEW', 'ONE SPOT', '', ''] and 'borrowed' in r[1][1] and not any('borrowed' in x[1] for x in r[2:]), r)
    r = give([c(1, ['WHO KNEW']), c(2, ['LOOK BACK']), c(3), c(4)], {'WHO KNEW': row(), 'LOOK BACK': row(), 'ONE SPOT': row(pick=True)}); T.ok('words: when the two best have words of their own it is not lent at all', [x[0] for x in r][2:] == ['', ''] and TL.LEND_TOP == 2, r)
    said, scr, flat = ('COLD KITCHEN', 'SAID', False), ('WHO KNEW?', 'SCREEN', True), ('COLD SNOW', 'SCREEN', False)
    r = give([c(1, opts=[said, flat]), c(2, opts=[said, scr]), c(3, opts=[scr])], {}); T.ok("words: the video's own words on screen are used where they stand, once", [x[0] for x in r] == ['', 'WHO KNEW?', ''] and r[1][2] == 'SCREEN', r)
    T.ok('words: a moment with nothing to say gets no words, and the page says why', r[0] == ('', TL.NO_WORDS, '') and 'no words' in TL.NO_WORDS, r[0])
    r = give([c(i, opts=[('COLD KITCHEN', 'SAID', d)]) for i, d in enumerate((False, True))], {}); T.ok('words: the narration is never put on a picture', all(x[0] == '' for x in r), r)
    # where the ideas are found
    s = ST.Story(root, VIDEO_NAME); sm, _ = moments('rest'); smp = [dict(sm[1], t=t) for t in (1.0, 2.6, 7.0)]
    for i, x in enumerate(smp): x['q'] = TL.quick_score(x, i, 1080, s, False, None)
    offered, tb = TL.idea_table(s, smp, [0, 1, 2], ['WHY NOW', 'FEEDING HIS ENEMY', 'TELL NO ONE']); shows = {i: [w for w, _, _ in v] for i, v in offered.items()}
    T.ok("ideas: every idea is held against every moment, by hand first, then the plan's pick", list(tb) == ['WHY NOW', 'FEEDING HIS ENEMY', 'TELL NO ONE', 'CAUGHT AT NIGHT'] and 'TELL NO ONE' in shows[1] and 'CAUGHT AT NIGHT' in shows[2] and 'CAUGHT AT NIGHT' not in shows[0], shows)
    T.ok('ideas: a faulty one is kept on the list with its fault', tb['FEEDING HIS ENEMY']['faults'] and not tb['TELL NO ONE']['faults'] and tb['WHY NOW']['given'] and not tb['CAUGHT AT NIGHT']['given'], {k: v['faults'] for k, v in tb.items()})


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
    # two frames of one person doing one thing: the better one has no words, the other one has the seat of an idea (the watching and the choice are set by hand, the rest is the real propose())
    def seats(best_is_twin):
        s2 = ST.Story(root, VIDEO_NAME); s2.pack_ideas = ['ONE SPOT']; seen = {}
        def six(cs, top=6, table=None):
            a, b = [c for c in cs if c['person']['rid'] == 'baker'][:2]; rest = [] if best_is_twin else [c for c in cs if c['person']['rid'] == 'soldier'][:2]
            for c, x in zip(rest, (99.0, 98.0)): c.update(score=x, shown=[])
            a.update(score=90.0, shown=[]); b.update(score=50.0, seat='CAUGHT AT NIGHT', shown=[('CAUGHT AT NIGHT', 1.0, 'said here')]); seen['t'] = (a['t'], b['t']); return rest + [a, b]
        with swapped(TL, 'watch', lambda *a, **k: wd), swapped(TL, 'pick_six', six): got, _, w2 = TL.propose(mp4, s2, None, 3, 6, log=lambda *x: None)
        return [(c['t'], c['words']) for c in got if c['person']['rid'] == 'baker'], seen['t'], w2['ideas']['CAUGHT AT NIGHT']['placed']
    got, (tb, tw), placed = seats(False); T.ok("twins: the better frame of a seat's picture takes its words over, and the seat's own frame goes", got == [(tb, 'CAUGHT AT NIGHT')] and f'{tb:.1f} s' in placed and f'{tw:.1f} s' in placed, (got, placed))
    got, (tb, tw), _ = seats(True); T.ok("twins: that also holds when the plan's pick could be lent to the better frame", got == [(tb, 'CAUGHT AT NIGHT')], got)
    who = {c['person']['rid']: c['parts']['figure'] for c in reversed(cands)}
    base = {c['person']['rid']: c['q']['size_s'] * c['q']['whole_s'] for c in reversed(cands)}
    T.ok('cast: being the known figure is worth points', set(who) == {'soldier', 'baker'} and who['baker'] - 0.5 * base['baker'] > 0.4 and who['soldier'] - 0.5 * base['soldier'] < 0.1, {k: (round(float(who[k]), 2), round(float(base[k]), 2)) for k in who})


# =============================================================== run ======================================================
def t_cover(T, root, tmp):
    """the cover frame: one frame of the video, as it is, to choose in the phone app"""
    import cv2, numpy as np
    import thumb_lab as TL
    from thumb import cover as CV, story as ST, report as RP
    s = ST.Story(root, VIDEO_NAME); T.ok('cover: the weights add up to 100', sum(CV.WEIGHTS.values()) == 100, sum(CV.WEIGHTS.values()))
    capt = lambda w: {'role': 'caption', 'text': w, 'box': (300, 1240, 480, 90)}; lab = lambda w, y=300: {'role': 'label', 'text': w, 'box': (300, y, 480, 90)}
    def strip(*parts):
        """samples 0.1 s apart. part = (kind of scene, how many, first second, what is different)"""
        out = []
        for shot, (kind, n, t0, more) in enumerate(parts):
            more = dict(more); texts = more.pop('texts', []); luma = more.pop('luma', None); graphics = more.pop('graphics', []); sm, _ = moments(kind, **more)
            for i in range(n):
                x = dict(sm[1], t=round(t0 + 0.1 * i, 2), f=int(round((t0 + 0.1 * i) * 30)), shot=shot, people=[dict(q) for q in sm[1]['people']], texts=[dict(q) for q in texts], graphics=graphics); x.pop('_happen', None)
                if luma: x['luma'] = luma
                out.append(x)
        for i, x in enumerate(out): x['q'] = TL.quick_score(x, i, 1080, s, False, None)
        return out
    why = lambda **k: CV.refuse(strip(('own', 1, k.pop('t', 2.6), k))[0], s)
    T.ok('cover: a whole face with open eyes may be the cover', why() == '', why())
    got = {'eyes shut': why(lid=[1.0, 0, 0]), 'words over the face': why(texts=[capt('X Y') | {'box': (400, 860, 300, 90)}]), 'a verse card': why(graphics=[(100, 100, 800, 800)]), 'the ending': why(t=10.0), 'a shock face': why(m=[18, 0, 16, 0]),
           'too dark': why(luma=20), 'the head cut by the tiles': why(cy=230, top=80, bottom=380), 'covered': why(face_clear=0.5), 'from behind': why(back=True)}
    T.ok('cover: each thing that spoils it is refused, by its own reason', all(got.values()) and len(set(got.values())) >= 8, got)
    a = why(texts=[lab('feeding his enemy')]); b = why(texts=[lab('OUT ALIVE')]); T.ok('cover: words in the picture that hold the answer, or tell how it ends, refuse it', 'answer' in a and 'ends' in b and why(texts=[lab('COLD KITCHEN')]) == '', (a, b))
    v = [why(cy=c, top=c - 150, bottom=c + 150, look={'head': 'santaCap'}) for c in (330, 420, 500)]; T.ok('cover: the tiles may take the tip of a tall hat, never more of it and never the bare head', v == ['the tiles cut the head', '', ''], v)
    sm = strip(('rest', 8, 1.0, {}), ('own', 13, 4.2, {}), ('rest', 8, 7.6, {})); picks, ref = CV.pick(sm, s); p = picks[0] if picks else {}
    T.ok('cover: a picture where something happens wins over a calm face', len(picks) > 1 and p['shot'] == 1 and p['score'] > max(q['score'] for q in picks[1:]), [(q['t'], round(q['score'])) for q in picks])
    T.ok('cover: it stands in the middle of the stretch that is the same picture, and says from when to when', bool(picks) and near(p['t'], 4.8, 0.11) and near(p['from'], 4.2, 0.01) and near(p['to'], 5.4, 0.01), picks and (p['from'], p['t'], p['to']))
    T.ok('cover: a reveal scene is never offered, not even as a spare', picks and all(q['shot'] != 2 for q in picks) and ref.get('a picture of the reveal or the ending') == 8, ref)
    T.ok('cover: the spares come from other scenes, three seconds or more away', len(picks) >= 2 and all(q['shot'] != p['shot'] and abs(q['t'] - p['t']) >= CV.APART for q in picks[1:]), [q['t'] for q in picks])
    sm = strip(('own', 6, 3.0, {'texts': [lab('COLD PLATE')]}), ('own', 1, 9.9, {})); more = strip(('own', 6, 3.6, {'texts': [lab('SNOW TONIGHT')]}))
    for x in more: x['shot'] = 0
    p = CV.pick(sm[:6] + more, s)[0][0]; T.ok('cover: when a label changes in the middle, only the part with one label is the same picture', near(p['to'] - p['from'], 0.5, 0.01) and p['from'] < p['t'] < p['to'], (p['from'], p['t'], p['to'], p['words']))
    walk = strip(('own', 6, 0.6, {}), ('own', 6, 4.8, {'cx': 380}))
    for x in walk: x['shot'] = 0
    got = [[q['t'] for q in CV.pick(z, s)[0]] for z in (walk, strip(('own', 6, 2.4, {}), ('own', 6, 4.4, {'cx': 380})), strip(('own', 6, 0.6, {}), ('own', 6, 4.8, {'cx': 380})))]
    T.ok('cover: neither a second place in the same shot nor a shot two seconds later is a spare; another shot four seconds away is', [len(z) for z in got] == [1, 1, 2], got)
    two = strip(('own', 2, 0.0, {}), ('own', 2, 5.0, {})); q = CV.pick(two, s)[0]; pts = {x['t']: x['parts']['hold'] for x in q}
    T.ok('cover: a short picture at the very start is easy to hit, the same one in the middle is not', q and q[0]['from'] == 0.0 and q[0]['parts']['hold'] == 1.0 and all(v < 0.2 for t, v in pts.items() if t > 1) and 'far left' in q[0]['why'], pts)
    w = [CV.score(strip(('own', 13, 3.0, {'texts': t})), 6, s)['parts']['words'] for t in ([], [lab('COLD PLATE')], [capt('AND SO HE')], [capt('AND SO HE'), lab('COLD PLATE')], [capt('AND SO HE'), lab('COLD PLATE'), lab('ONE TWO', 420)])]
    T.ok('cover: no lettering is best, a label next, then a caption, and three texts are worst', w == sorted(w, reverse=True) and len(set(w)) == 5 and w[0] == 1.0, w)
    cut = [CV.cut_text({'texts': [lab('X', y)]}) for y in (100, 140, 300, 1720, 1800)]; T.ok('cover: a line the tiles cut through is noticed, one they hide or leave whole is not', cut == [True, False, False, True, False], cut)
    f = lambda y: CV.lettering({'texts': [{'role': 'found', 'text': '', 'box': (300, y, 400, 80)}]}); T.ok('cover: lettering nobody listed is a caption in the caption band and a headline above it', f(1240) == (['...'], [], 0) and f(300) == ([], [], 1), (f(1240), f(300)))
    none, ref = CV.pick(strip(('own', 5, 3.0, {'lid': [1.0, 0, 0]})), s); L = []; RP.cover_part(L.append, {'cover': {'picks': none, 'refused': ref, 'line': ''}, 'dur': 5, 'out': 'x'})
    T.ok('cover: when no frame will do, none is named and the page says why', none == [] and sum(ref.values()) == 5 and 'None.' in ' '.join(L) and 'eyes' in ' '.join(L), ref)
    # repaired after the independent check of 2026-12-24
    import copy
    un = {'role': 'found', 'text': '', 'box': (300, 1240, 400, 80)}; say = copy.copy(s); say.used = []
    def spoken(text, t0=2.2): say.words = [{'word': w, 'start': t0 + 0.2 * i, 'end': t0 + 0.2 * i + 0.18} for i, w in enumerate(text.split())]
    ask = lambda st, **k: CV.refuse(strip(('own', 1, k.pop('t', 2.6), k))[0], st)
    spoken('feeding his enemy'); a = ask(say, texts=[un]); far = ask(say, texts=[un], t=5.0); bare = ask(say); spoken('the cold kitchen'); b = ask(say, texts=[un])
    T.ok('cover: a caption nobody listed is judged by the words spoken there, only there, and only when a caption is seen', 'answer' in a and (far, bare, b) == ('', '', ''), (a, far, bare, b))
    say.used = ['ONE SPOT']; got = [ask(say, texts=[lab(w)]) for w in ('ONE / SPOT BARE', 'ONE SPOTLESS PLATE', 'SPOT ONE')]
    T.ok("cover: the words of another upload's thumbnail refuse it, a look-alike does not", 'another upload' in got[0] and got[1:] == ['', ''], got)
    f = CV.lettering({'texts': [un | {'box': (180, 1327, 200, 30)}]})[0]; T.ok('cover: a row of short strokes in the caption band is not a caption', f == [], f)
    sm = strip(('own', 6, 3.0, {'texts': [un | {'box': (300, 300, 400, 80)}]})); p = CV.pick(sm, s)[0][0]; T.ok('cover: an unread headline is named as unread', 'did not read' in p['weak'], p['weak'])
    T.ok('cover: only the face is called whole when the hat was not measured', 'the face whole on every tile' in p['why'], p['why'])
    sm = strip(('own', 6, 1.0, {}), ('own', 6, 5.0, {'cx': 500})); seen = []
    q, ref = CV.pick(sm, s, look=lambda i, a, b: (seen.append(i), 'a three-bar cross is in the picture' if sm[i]['shot'] == 0 else '')[1])
    T.ok('cover: a frame the full-size look refuses is never named, and its whole stretch is left alone', [x['shot'] for x in q] == [1] and sum(1 for i in seen if sm[i]['shot'] == 0) == 1 and ref.get('a three-bar cross is in the picture') == 1, ([x['shot'] for x in q], seen, ref))
    old = TL.read_frames; pic = face(ground(), 540, 900, 150)
    try:
        def look_at(img, **more):
            z = strip(('own', 6, 3.0, more)); TL.read_frames = lambda video, wanted: {f: img.copy() for f in wanted}; return TL.cover_frame('x', {'samples': z, 'dur': 5.0}, s), z
        from thumb import marks as MA
        clean, z = look_at(pic); T.ok('cover: a clean picture passes the full-size look', len(clean['picks']) == 1, clean['refused'])
        got = [look_at(MA.draw_cross(pic, 60, 300, 260, bars))[0] for bars in (3, 1)]; T.ok('cover: a three-bar cross in the picture refuses it, a plain cross does not', got[0]['picks'] == [] and 'cross' in str(got[0]['refused']) and len(got[1]['picks']) == 1, [g['refused'] for g in got])
        two, z = look_at(caption(pic.copy(), 'IS ', 1240)[0]); T.ok('cover: a caption of two letters is seen at full size', 'caption' in two['picks'][0]['weak'], two['picks'][0]['weak'])
        hat = face(ground(), 540, 480, 150); cv2.fillPoly(hat, [np.array([[400, 370], [680, 370], [540, 120]])], (150, 40, 40), cv2.LINE_AA); cv2.ellipse(hat, (540, 400), (165, 90), 0, 180, 360, (150, 40, 40), -1)
        tall, z = look_at(hat, cy=480, top=330, bottom=630); w = tall['picks'][0]['weak'] if tall['picks'] else str(tall['refused']); T.ok('cover: a hat the tiles cut is measured, and never called whole', 'hat' in w or 'cut the head' in w, w)
        T.ok('cover: the look leaves the hat heights of the mocks as they were', all('hat_room' not in x['q']['person'] for x in z), [x['q']['person'].get('hat_room') for x in z])
    finally: TL.read_frames = old
    # through the command
    mp4 = os.path.join(tmp, 'cover.mp4'); make_video(mp4); out = os.path.join(tmp, 'cover_out'); code, txt = call_main(TL, root, mp4, '--name', VIDEO_NAME, '--out', out, '--cover'); have = set(os.listdir(out)) if os.path.isdir(out) else set()
    T.ok('cover: --cover names a frame and writes its picture and its data, no mocks', code == 0 and 'COVER FRAME' in txt and have == {'cover.jpg', 'cover.json'}, (code, sorted(have), txt[-160:] if code else ''))
    js = json.load(open(os.path.join(out, 'cover.json'), encoding='utf-8')) if 'cover.json' in have else {'picks': []}; im = cv2.imread(os.path.join(out, 'cover.jpg'))
    T.ok('cover: the frame it names lies inside the video and inside its own stretch', js['picks'] and all(0 <= p['from'] <= p['t'] <= p['to'] <= 6.0 and near(p['f'] / 10, p['t'], 0.06) for p in js['picks']) and im is not None and im.shape[0] > 600, [(p['t'], p['f']) for p in js['picks']])
    code, txt = call_main(TL, root, mp4, '--name', VIDEO_NAME, '--out', out, '--top', '1'); body = open(os.path.join(root, 'docs', VIDEO_NAME, 'thumb_lab.md'), encoding='utf-8').read()
    T.ok('cover: the page names it before the mocks, with the time, the steps in the app and the source', code == 0 and 0 < body.find('## THE COVER FRAME') < body.find('## 1 · ') and f"**Stop at {CV.clock(js['picks'][0]['t'])}**" in body and all(st in body for st in CV.STEPS) and CV.SOURCE in body, code or 'all there')


def t_more(T, root, tmp):
    """what the third round added: words already on the channel, who wins, the answer in other words, fire, twins in seats, a head under the words, a leaning cross"""
    import cv2, numpy as np
    import thumb_lab as TL
    from thumb import story as ST, happen as HP, marks as MA
    r = os.path.join(tmp, 'again'); d = os.path.join(r, 'docs', 'v'); os.makedirs(d)
    with open(os.path.join(d, 'youtube.md'), 'w', encoding='utf-8') as f: f.write('# Upload\n\n**Title:** x\n\n**Thumbnail:** not a twin of the old one:\nthe first upload\'s is out/a.png ("ONE / SPOT"); this time take\nthe new frame with the words "125 LB. / MISSED." or no words.\n\nLater text "NEVER READ".\n')
    with open(os.path.join(d, 'hook_lab.json'), 'w', encoding='utf-8') as f: json.dump({'thumbs': [{'words': 'ONE SPOT', 'picture': 'x', 'proves': 'y'}], 'base_plan': {'familiar_named': 'Goliath', 'answer': 'left one spot bare: his forehead'}}, f)
    s = ST.Story(r, 'v'); ids = [(i['words'], i['pick']) for i in s.ideas()]; fl = lambda st, w, src='PLAN': ' '.join(st.check_words(w, src)[0])
    T.ok("used: the page's own note says what the first upload's thumbnail says", s.used == ['ONE SPOT'], s.used)
    T.ok('used: those words are refused, whoever asks for them', 'already on the channel' in fl(s, 'ONE SPOT') and 'already on the channel' in fl(s, 'One spot.', 'GIVEN') and 'already' not in fl(s, 'NO ARMOR'), fl(s, 'ONE SPOT'))
    T.ok("used: the plan's pick moves to the words that are still free, read from the bold paragraph", ids[0] == ('125 LB. MISSED.', True) and [p for _, p in ids].count(True) == 1 and not any('NEVER' in w for w, _ in ids) and ST.pack_thumb_words(r, 'v') == '125 LB. MISSED.', ids)
    T.ok('used: words can be named by hand too', 'already' in fl(ST.Story(r, 'v', used=['NO ARMOR']), 'NO ARMOR'))
    v = {w: fl(s, w) for w in ('DAVID WINS', 'GOLIATH FELL', 'THEY SURVIVED', 'SOLDIERS DIED', 'GOLIATH FELL?', 'WHO WON?')}
    T.ok('ending: who wins, and what became of the very person the story is about, fail; the fate of others and a question do not', [bool(v[w]) for w in v] == [True, True, True, False, False, False], v)
    a = ST.Story(r, 'v', answer='left one spot bare: his forehead; between his eyes')
    T.ok('answer: the same answer in other words is refused, and so is a plain word inside it', all('answer' in fl(a, w) for w in ('HIS FOREHEAD', 'BETWEEN HIS EYES', 'HIT HIS HEAD')) and 'answer' not in fl(s, 'BETWEEN HIS EYES') and not fl(a, 'NO ARMOR'), (fl(a, 'BETWEEN HIS EYES'), fl(a, 'HIT HIS HEAD')))
    b = ST.Story(r, 'v'); b.words = [{'word': w, 'start': float(i), 'end': i + 0.5} for i, w in enumerate('One stone . . . . . hit his forehead . .'.split())]; b.duration = 12.0; b.sentences = []
    v = [b.place(t)[0] for t in (5.0, 8.0, 9.2)]; T.ok('place: with no beat sheet, a picture from after the answer is spoken counts as the ending', v[0] > 0.6 and v[1] > 0.6 and v[2] < 0.5, v)
    # fire
    story = ST.Story(root, VIDEO_NAME); rng = np.random.default_rng(4)
    def fire(hot=True, moves=True):
        out = []; pt = rng.integers(0, 1000, (60, 2))
        for i in range(5):
            fr = np.zeros((1920, 1080, 3), np.uint8); fr[:] = (40, 150, 235) if hot else (150, 120, 70)
            for n, (x, y) in enumerate(pt): cv2.circle(fr, (int(x * 1.08), int((y * 1.92 - (45 * i * (1 + n % 3) if moves else 0)) % 1920)), 46, (60, 205, 250) if hot else (190, 160, 110), -1, cv2.LINE_AA)
            fr = face(fr, 540, 900, 200); sm = cv2.resize(fr, (270, 480), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
            out.append({'f': 3 * i, 't': 2.4 + 0.1 * i, 'small': sm, 'gray': g, 'people': [person_at(540, 900, 200)], 'texts': [], 'graphics': [], 'luma': float(g.mean()), 'range': 120.0, 'diff': 0.0, 'shot': 0})
        return out
    v = {k: round(HP.fire_round(fire(*k), 2, person_at(540, 900, 200))[0], 2) for k in ((True, True), (True, False), (False, True))}
    T.ok('fire: flame-coloured ground that moves is fire; a still wall of that colour is not, nor is moving water', v[(True, True)] > 0.7 and v[(True, False)] == v[(False, True)] == 0, v)
    sm = fire(); q = [TL.quick_score(sm[2], 2, 1080, story, False, sm)]; story.words = story.words + [{'word': 'fire', 'start': 2.5, 'end': 2.8}]; q.append(TL.quick_score(sm[2], 2, 1080, story, False, sm))
    T.ok('fire: it counts as something that happens only where the story speaks of fire', TL.event_group(q[0]) == 'rest' and TL.event_group(q[1]) == 'fire' and q[1]['quick'] > q[0]['quick'] + 8, [(x['event_word'], round(x['quick'], 1)) for x in q])
    # another head under the words
    who = person_at(540, 1100, 200); king = lambda y: person_at(700, y, 150, rid='b'); line = [{'box': (300, 300, 480, 150)}]
    under = lambda y: TL.head_under_words({'person': who, 'people': [who, king(y)], 'info': {'reframe': {'x0': 0, 'y0': 0, 'k': 1.0}, 'plan': {'lines': line}}})
    T.ok("layout: another person's head under the words is noticed, one that stands clear is not", under(420) > 0.05 and under(900) == 0 and TL.head_under_words({'person': who, 'people': [who], 'info': {'reframe': {'x0': 0, 'y0': 0, 'k': 1.0}, 'plan': {'lines': line}}}) == 0, (round(under(420), 2), under(900)))
    # two seats, one person doing one thing
    bits = np.random.default_rng(9)
    c = lambda n, score, t, robe, words: {'n': n, 'score': float(score), 't': float(t), 'shot': n, 'beat': None, 'hash': bits.integers(0, 2, 64).astype(bool), 'kind': 'thing', 'q': {'place': 1.0}, 'shown': [(words, 1.0, 'why')], 'red_mark': False, 'top_cut': False,
                                          'graphic_share': 0.0, 'fill': 0.0, 'half': 0, 'person': {'id': None, 'look': {'robe': robe, 'beard': 'none', 'skin': 's'}}}
    tb = {'NO ARMOR': {'faults': []}, 'WHO KNEW': {'faults': []}}; v = [[x['n'] for x in TL.pick_six(cs, 6, tb)] for cs in ([c(0, 90, 10, 'a', 'NO ARMOR'), c(1, 80, 40, 'a', 'WHO KNEW')], [c(0, 90, 10, 'a', 'NO ARMOR'), c(1, 80, 40, 'a', 'WHO KNEW'), c(2, 60, 70, 'b', 'WHO KNEW')])]
    T.ok('pick: two ideas never seat one person doing one thing twice; the second idea takes another moment that shows it', v == [[0], [0, 2]], v)
    air = lambda n, score, t, kind, ek, robe='a': dict(c(n, score, t, robe, 'x'), kind=kind, q={'place': 1.0, 'event_kind': ek}, shown=[])
    v = [[x['n'] for x in TL.pick_six(cs, 6, {})] for cs in ([air(0, 90, 1, 'thing', 'thing'), air(1, 88, 9, 'gesture', 'thing')], [air(0, 90, 1, 'thing', 'thing'), air(1, 88, 9, 'gesture', 'own_hand')], [air(0, 90, 1, 'thing', 'thing'), air(1, 88, 9, 'gesture', 'thing', 'b')])]
    T.ok('pick: a thing in the air beside one person twice is one idea, even when the second was weak; a real gesture, or another person, is not', v == [[0], [0, 1], [0, 1]], v)
    # a cross that leans
    base = cv2.imread(os.path.join(tmp, 'mid.png')); base = base if base is not None else ground()
    def lean(deg, bars):
        big = MA.draw_cross(base, 200, 500, 180, bars); m = np.zeros((1920, 1080), np.uint8); m[485:695, 185:325] = 255; M = cv2.getRotationMatrix2D((254, 590), deg, 1.0)
        return np.where(cv2.warpAffine(m, M, (1080, 1920))[:, :, None] > 128, cv2.warpAffine(big, M, (1080, 1920)), base)
    v = [MA.find_leaning(lean(7, 3)), MA.find_leaning(lean(-12, 3)), MA.find_leaning(lean(7, 1)), MA.find_leaning(base)]
    T.ok('cross: a three-bar cross that leans is found, near its place; a plain leaning cross and an empty picture give nothing', all(len(x) == 1 and abs(x[0]['box'][0] - 200) < 60 and abs(x[0]['lean'] - want) <= 3 for x, want in zip(v, (7, -12))) and v[2] == v[3] == [], [[(q['lean'], round(q['box'][0])) for q in x] for x in v])


def run():
    t0 = time.time(); T = Tally(); project = os.path.dirname(TOOLS)
    print('THUMBNAIL LAB SELF-TEST (own drawings only)')
    with tempfile.TemporaryDirectory(prefix='thumb_selftest_', ignore_cleanup_errors=True) as tmp:
        root = os.path.join(tmp, 'root'); os.makedirs(root); make_root(root)
        T.section('surfaces and angles', t_surfaces)
        T.section('title, beats and word rules', t_story, root)
        T.section('word options', t_options, root)
        T.section('whose words, and which are drawn', t_ideas, root, tmp)
        T.section('probe and camera', t_probe, tmp)
        T.section('faces', t_faces)
        T.section('letters', t_letters)
        T.section('picture numbers', t_measure)
        T.section('mocks', t_mock)
        T.section('cleaning', t_clean)
        T.section('head and words laid out together', t_layout, root, tmp)
        T.section('checking a finished picture', t_check, root, tmp)
        T.section('crosses, hands and what must be seen', t_marks, root, tmp)
        T.section('the command line', t_command, root, tmp)
        T.section('evidence of a check', t_evidence, root, tmp)
        T.section('the upload pack', t_pack, tmp)
        T.section('what happens in a moment', t_event, root)
        T.section('choosing the six', t_pick)
        T.section('words for the chosen', t_give, root)
        T.section('watching a small video', t_watch, root, tmp)
        T.section('watching it with a probe', t_with_probe, root, tmp)
        T.section('the cover frame', t_cover, root, tmp)
        T.section('used words, endings, fire, seats, a leaning cross', t_more, root, tmp)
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
