"""BROKEN ON PURPOSE: this file tests the TEST of the thumbnail lab.

    python tools/thumb/breaks.py              all breaks (10 to 15 minutes, the longer the busier the PC)
    python tools/thumb/breaks.py C17 R        only the breaks whose rule name starts with C17 or with R
    python tools/thumb/breaks.py --list       print the breaks, run nothing

`python tools/thumb_lab.py --self-test` says "all passed". That is only worth something when a check really fails once the
tool is wrong. So here the tool is made wrong on purpose, one fault at a time: a number is changed, a rule is left out, an old
bug is put back. For each fault the part of the self-test that should notice it is run again. One line per break:

    caught | rule | what was broken | N: the first checks that noticed
    MISSED | rule | what was broken | no self-test check notices this fault (a hole in the self-test, or listed in EXPECTED_MISSED)
    STALE  | rule | what was broken | the break itself could not be made: the code it changes has moved on. Repair the break HERE

Every fault exists only IN MEMORY, inside this run. No file of the project is changed. Pictures, small projects and one broken
copy of tools/qa_package.py are written to a folder in the system's temporary folder, which is removed at the end.

It is NOT part of --self-test (it takes too long for that). Run it after a change to thumb_lab.py, to tools/thumb/ or to the
self-test. It tests the code as it was when the run began: a change saved meanwhile needs a new run. Exit code 0 = nothing missed and nothing stale; 1 = something was; 2 = no break has the name you gave."""
import contextlib, functools, gc, inspect, io, os, shutil, sys, tempfile, textwrap, time

sys.dont_write_bytecode = True                      # leave no __pycache__ behind
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE)
if TOOLS not in sys.path: sys.path.insert(0, TOOLS)

import thumb_lab as TL
from thumb import cover as CV, evidence as EV, faces as F, happen as HP, layout as LY, marks as MA, mock as MK, probe as P, selftest as SE, story as ST, surfaces as SF

# Breaks that are rightly not noticed, each with its reason. A miss that is not in here is a real hole in the self-test.
EXPECTED_MISSED = {
    'N1 crown_top, one guard': 'crown_top has four guards against following the ground, and the other three stop the same fault '
                               '("N1 crown_top, all guards" takes all four away and is caught)',
}

# Breaks that end the self-test's part with an error, and that is the right way to notice them. Any other break that is noticed
# ONLY by such an error counts as STALE: the error may come from the break itself.
CRASH_IS_RIGHT = {'A3 two values'}

# The source of every module as it was when it was loaded. Asking for it later would read the file on disk again, and somebody may
# have saved a change in the minutes this takes: the lines would no longer fit the code we are running.
SOURCE = {}
for _m in (TL, CV, EV, F, HP, LY, MA, MK, P, SE, ST, SF):
    with open(_m.__file__, encoding='utf-8') as _f: SOURCE[_m.__name__] = _f.read().splitlines(keepends=True)

TMP = None                                          # our folder in the system's temporary folder, set in main()


# ===================================================== ways to break something ============================================
# Each returns (object, name, new value). broken() puts the new value in and the old one back.
def cut(owner, name, *pairs, times=1):
    """a function (or a method of a class) with pieces of its source exchanged. pairs = (old piece, new piece), and each old
    piece must be there exactly `times` times, or the break is stale"""
    old = getattr(owner, name)
    lines = SOURCE[old.__module__][old.__code__.co_firstlineno - 1:]
    text = textwrap.dedent(''.join(inspect.getblock(lines)))
    for a, b in pairs:
        n = text.count(a)
        if n != times: raise LookupError(f'{name}() holds {n} times, not {times}: {a}')
        text = text.replace(a, b)
    space = {}
    exec(compile(text, name, 'exec'), sys.modules[old.__module__].__dict__, space)
    return owner, name, space[name]


def wrap(owner, name, new):
    """a function whose calls go to new(the old function, the same arguments)"""
    old = getattr(owner, name)
    return owner, name, functools.wraps(old)(functools.partial(new, old))


def method(cls, name, new):
    """the same for a method: new(the old method, self, the same arguments)"""
    old = getattr(cls, name)
    return cls, name, lambda self, *a, **k: new(old, self, *a, **k)


def value(owner, name, new):
    """another number, list or function in its place"""
    getattr(owner, name)                            # it must still be there
    return owner, name, new


def pack_tool(a, b):
    """a broken copy of tools/qa_package.py; the self-test is told to run that one"""
    folder = tempfile.mkdtemp(prefix='pack_', dir=TMP)
    shutil.copytree(HERE, os.path.join(folder, 'thumb'), ignore=shutil.ignore_patterns('__pycache__'))
    with open(os.path.join(TOOLS, 'qa_package.py'), encoding='utf-8') as f: text = f.read()
    if text.count(a) != 1: raise LookupError(f'qa_package.py holds {text.count(a)} times, not 1: {a}')
    path = os.path.join(folder, 'qa_package.py')
    with open(path, 'w', encoding='utf-8') as f: f.write(text.replace(a, b))
    return SE, 'PACK_TOOL', path


@contextlib.contextmanager
def broken(change):
    owner, name, new = change
    old = getattr(owner, name); setattr(owner, name, new)
    try: yield
    finally: setattr(owner, name, old)


# ===================================================== the longer faults ==================================================
def plan_without(what):
    """LY.plan() that does not listen to one of the things it is asked for"""
    def new(old, up, words='', points=(), wide=(-1.0, 1.0), head_max=None, soft=(), from_tile=False):
        if what == 'points': points = ()
        if what == 'soft': points, soft = tuple(points) + tuple(soft), ()       # a soft point is kept like a hard one
        if what == 'from_tile': from_tile = False
        return old(up, words, points, wide, head_max, soft, from_tile)
    return new


def narration_drawn(old, self, *a, **k):
    options = old(self, *a, **k)
    for o in options: o['draw'] = o['draw'] or o['from'] == 'SAID'
    return options


def eyes_mirrored(old, bgr, person):
    result = old(bgr, person)
    person['eye_dx'] = -(person.get('eye_dx') or 0)
    return result


def every_hand_twice(old, *a, **k):
    hands = old(*a, **k)
    return hands + [dict(h) for h in hands]


def judge_without_keep(old, face, lines, hands=(), keep=()): return old(face, lines, hands, ())


def narration_everywhere(order, table): return {id(c): ('COLD KITCHEN', 'said here', 'SAID') for c in order}


def plant_does_nothing(kind):
    """TL.plant() that gives back the unchanged picture for one kind of fault"""
    return lambda old, src, k, dst: shutil.copy(src, dst) if k == kind else old(src, k, dst)


# ===================================================== the breaks =========================================================
# (rule, what is broken, the part of the self-test that must notice, how to break it)
BREAKS = [
    # --- head and words laid out together
    ('A1 plans pass the rules', 'the head may sit under the title', 't_layout', lambda: cut(LY, 'plan', ('ty - 0.80 * rx', 'ty - 0.40 * rx'))),
    ('A2 KEY PROOF', 'words are drawn 130 px higher than planned', 't_layout', lambda: wrap(MK, 'draw_words', lambda old, im, text, top, *a: old(im, text, top - 130, *a))),
    ('A2 title', 'the title on the tile covers nothing', 't_layout', lambda: value(SF, 'covers', lambda *a: ([], []))),
    ('A2/A3 capital height', 'LY.CAP = 0.6', 't_layout', lambda: value(LY, 'CAP', 0.6)),
    ('A3 geometry of the component', 'LY.KEY_GAP = 40', 't_layout', lambda: value(LY, 'KEY_GAP', 40)),
    ('A3 two values', 'draw_words() returns three values', 't_layout', lambda: wrap(MK, 'draw_words', lambda old, *a, **k: old(*a, **k) + (True,))),
    ('A4 paste line', 'thumbtext() forgets the lead size 0', 't_layout', lambda: wrap(LY, 'thumbtext', lambda old, *a: old(*a).replace('leadSize={0}', 'leadSize={112}'))),
    ('A5 head share', 'LY.HEAD_MAX = 0.6', 't_layout', lambda: value(LY, 'HEAD_MAX', 0.6)),
    ('A6 hard points', 'plan() ignores the points to keep', 't_layout', lambda: wrap(LY, 'plan', plan_without('points'))),
    ('A6 soft points', 'soft points are never let go', 't_layout', lambda: wrap(LY, 'plan', plan_without('soft'))),
    ('A7 crop slides', 'frame_crop() never slides aside', 't_layout', lambda: cut(LY, 'frame_crop', ('(0, 60, -60, 120, -120, 180, -180)', '(0,)'))),
    ('A7 fill', 'outside the frame the edge is stretched into stripes', 't_layout', lambda: cut(MK, 'crop_picture', ('fill = soft.astype(np.float32) * (0.62 + 0.30 * far)', 'fill = src.astype(np.float32)'))),
    ('A8 --layout', 'check_words() finds no fault', 't_command', lambda: value(ST.Story, 'check_words', lambda self, *a: ([], []))),

    # --- whose words, and which are drawn
    ('B9 SAID never drawn', 'words of the narration may be drawn', 't_ideas', lambda: method(ST.Story, 'options', narration_drawn)),
    ('B10 ideas', 'code marks on the page are read as ideas', 't_ideas', lambda: cut(ST, 'pack_thumb_ideas', ("re.sub(r'`[^`]*`', ' ', m.group(1))", "m.group(1).replace('`', ' ')"))),
    ('B10 pick first', 'the ideas come in the opposite order', 't_ideas', lambda: method(ST.Story, 'ideas', lambda old, self: old(self)[::-1])),
    ('B11a answer key', 'every word of the answer is forbidden', 't_ideas', lambda: value(ST, 'answer_key', lambda a: list(dict.fromkeys(ST.content(a))))),
    ('B11b outcome', 'telling how it ends is never a fault', 't_ideas', lambda: value(ST.Story, 'outcome', lambda self, *a: ('', ''))),
    ('B11c old rules', 'there are no bait words', 't_story', lambda: value(ST, 'BAIT', ())),
    ('B12 proof', 'PROOF_FAR = 1.0', 't_ideas', lambda: value(ST, 'PROOF_FAR', 1.0)),
    ('B12 match', 'a remark in brackets counts as part of the picture', 't_ideas', lambda: cut(ST.Story, 'match', ("re.sub(r'\\([^)]*\\)', ' ', idea.get('picture', ''))", "idea.get('picture', '')"))),

    # --- what happens in a moment, and the choice of the six
    ('C13 weights', 'event 10, figure 26', 't_event', lambda: value(TL, 'WEIGHTS', dict(TL.WEIGHTS, event=10, figure=26))),
    ('C14 what happens', 'nothing ever happens', 't_event', lambda: value(TL, 'happening', lambda *a: (0.0, 'a resting face, idle hands', 'rest', None))),
    ('C14 shock face', 'a shock face is never seen', 't_event', lambda: value(P, 'shock_face', lambda p: False)),
    ('C15 looks at it', 'LOOKS_AT = 0.2', 't_event', lambda: value(TL, 'LOOKS_AT', 0.2)),
    ('C15 eye side', 'eyes_seen() is mirrored', 't_event', lambda: wrap(F, 'eyes_seen', eyes_mirrored)),
    ('C16 event_group', 'it gives back the raw kind', 't_event', lambda: value(TL, 'event_group', lambda q: q.get('event_kind'))),
    ('C17 twins', 'no two moments are ever twins', 't_pick', lambda: value(TL, 'twins', lambda c, d: False)),
    ('C17 one scene', 'SCENE = 0', 't_pick', lambda: value(TL, 'SCENE', 0)),
    ('C17 fillers', 'NEAR_TOP = 0', 't_pick', lambda: value(TL, 'NEAR_TOP', 0)),
    ('C17 ending', 'ENDING = -1', 't_pick', lambda: value(TL, 'ENDING', -1)),
    ('C17 seats', 'SEATS = 0', 't_pick', lambda: value(TL, 'SEATS', 0)),
    ('C17 bad frames', 'a red ring is not refused', 't_pick', lambda: cut(TL, 'pick_six', ("c.get('red_mark') or ", ''))),
    ('C17 calm faces', 'three calm faces are allowed', 't_pick', lambda: cut(TL, 'pick_six', ('(1 if len(event) >= 3 else 2)', '3'))),
    ('C17 identity', 'candidates are looked up by comparing them', 't_pick', lambda: cut(TL, 'pick_six', ('any(c is d for d in chosen)', 'c in chosen'))),
    ('C18 lending', 'LEND_TOP = 9', 't_give', lambda: value(TL, 'LEND_TOP', 9)),
    ('C18 no narration', 'words of the narration are handed out', 't_give', lambda: cut(TL, 'assign_words', ("o['from'] == 'SCREEN'", 'True'))),
    ('C19 takeover', 'no two moments are ever twins', 't_with_probe', lambda: value(TL, 'twins', lambda c, d: False)),
    ('C20 fill', 'a filled-in edge costs nothing', 't_event', lambda: cut(TL, 'full_score', ("rf['fill'], rf['half']", "0.0, rf['half']"))),
    ('C20 half', 'half a head at the edge costs nothing', 't_event', lambda: cut(TL, 'full_score', ("rf['fill'], rf['half']", "rf['fill'], 0"))),
    ('C21 page', 'every picture gets words of the narration', 't_watch', lambda: value(TL, 'assign_words', narration_everywhere)),

    # --- the check of a finished picture, its evidence and the upload pack
    ('D22 K12', 'find_crosses() finds none', 't_marks', lambda: value(MA, 'find_crosses', lambda *a, **k: [])),
    ('D22 --accept', 'K5 can be accepted too', 't_evidence', lambda: value(TL, 'ACCEPTABLE', ('K12', 'K5'))),
    ('D23 K6h', 'hands_in() finds none', 't_marks', lambda: value(MA, 'hands_in', lambda *a, **k: [])),
    ('D23 one row a hand', 'each hand is told twice', 't_marks', lambda: wrap(MA, 'hands_in', every_hand_twice)),
    ('D24 K6k', 'judge() ignores what must be seen', 't_marks', lambda: wrap(LY, 'judge', judge_without_keep)),
    ('D24 --keep', 'boxes that cannot be read count as none', 't_evidence', lambda: value(TL, 'parse_keep', lambda text: [])),
    ('D25 evidence', 'every file has the same fingerprint', 't_evidence', lambda: value(EV, 'sha1', lambda path: '0')),
    ('D25 stale', 'evidence is never stale', 't_evidence', lambda: cut(EV, 'state', ("sha1(ap) != d.get('sha1')", 'False'))),
    ('D26 plants', 'the plant head_low moves nothing', 't_marks', lambda: wrap(TL, 'plant', plant_does_nothing('head_low'))),
    ('D27 K2 stale', 'a picture changed after its check: no row', 't_pack', lambda: pack_tool("if st['state'] in ('STALE', 'NOFILE'):", 'if False:')),
    ('D27 K2 failed', 'a failed check is only a warning', 't_pack', lambda: pack_tool("add('FAIL', 'K2'", "add('WARN', 'K2'")),
    ('D27 K2 missing', 'never checked: no row', 't_pack', lambda: pack_tool('if ksec.strip(): add(', 'if False: add(')),
    ('D27 K2 words', 'the words are not compared with the page', 't_pack', lambda: pack_tool("if st['words'] and named and", 'if False and')),

    # --- hats, hands, and words inside the common tile
    ('N1 crown_top, bare', 'it always gives the bare crown', 't_faces', lambda: value(F, 'crown_top', lambda bgr, cx, crown_y, rx, *a, **k: crown_y)),
    ('N1 crown_top, one guard', 'the guard against running out sideways is off', 't_faces', lambda: cut(F, 'crown_top', ('if up[:, 0].any() or up[:, -1].any(): continue', 'pass'))),
    ('N1 crown_top, all guards', 'all four guards against following the ground are off', 't_faces', lambda: cut(F, 'crown_top',
        ('if up[:, 0].any() or up[:, -1].any(): continue', 'pass'), ('if top == 0: continue', 'pass'),
        ('if up.sum(1).max() > 3.0 * rx: continue', 'pass'), ('if (m & beside).sum() > 0.02 * m.sum(): continue', 'pass'))),
    ('N2 head_top raises', 'the picture is not asked', 't_mock', lambda: wrap(MK, 'head_top', lambda old, person, frame=None: old(person))),
    ('N2 head_top never lowers', 'what is seen always wins over the estimate', 't_mock', lambda: cut(MK, 'head_top', ('max(room, seen or 0.0)', '(room if seen is None else seen)'))),
    ('N3 judge K5', 'LY.TOUCH = 0', 't_layout', lambda: value(LY, 'TOUCH', 0)),
    ('N3 plan gap', 'LY.GAP = 5', 't_layout', lambda: value(LY, 'GAP', 5)),
    ('N4 check measures the hat', 'crown_top() never says anything', 't_layout', lambda: value(F, 'crown_top', lambda *a, **k: None)),
    ('N5 hand point', 'a hand is its fingertips alone', 't_event', lambda: cut(TL, 'story_points', ("w_ = h.get('w') or h['tip']", "w_ = h['tip']"))),
    ('N6 from_tile', 'plan() ignores it', 't_layout', lambda: wrap(LY, 'plan', plan_without('from_tile'))),
    ('N6 --from-tile', 'the command ignores it', 't_command', lambda: wrap(LY, 'plan', plan_without('from_tile'))),

    # --- the page for the builder, and the output folder
    ('P1 brief camera', 'the offset of a leaning head is left out', 't_event', lambda: cut(TL, 'builder_brief', ("if abs(ex - p['cx']) < 1.5 * p['rx']", "if False and abs(ex - p['cx']) < 1.5 * p['rx']"))),
    ('P2 leftovers', 'numbered pictures of an earlier run stay', 't_watch', lambda: cut(TL, 'run_watch', ('int(fn[:2]) > len(chosen)', 'False'))),

    # --- repaired on 2026-12-24: each old bug put back
    ('R1 taken out by identity', 'old bug: a calm twin is taken out by comparing whole candidates', 't_pick', lambda: cut(TL, 'pick_six', ('chosen[:] = [x for x in chosen if x is not c]', 'chosen.remove(c)'), times=2)),
    ('R2 pick and the better twin', "old bug: the plan's pick may be lent to the better twin of a seat", 't_with_probe', lambda: cut(TL, 'assign_words', ('id(c) not in taken and not own(c) and not over(c)', 'id(c) not in taken and not own(c)'))),
    ('R3 --layout without --name', 'old bug: the word rules are skipped without --name', 't_command', lambda: cut(TL, 'main', ('if a.layout.strip() else', 'if a.layout.strip() and a.name else'))),
    ('R4 known by the robe', 'matches_known() ignores a robe colour', 't_event', lambda: cut(TL, 'matches_known', (" or (k.startswith('#') and k == robe)", ''))),
    ('R5 plant words_on_hat', 'the plant gives back the unchanged picture', 't_marks', lambda: wrap(TL, 'plant', plant_does_nothing('words_on_hat'))),
    ('R6 better twin and words by hand', "the better frame of a seat's picture is handed --try-words in the meantime", 't_give', lambda: cut(TL, 'assign_words',
        ('if not own(c) and not over(c)', 'if not own(c)'), ('for c in free() if not over(c)', 'for c in free()'))),
    ('R7 better twin and screen words', "the better frame of a seat's picture keeps the video's own words", 't_give', lambda: cut(TL, 'assign_words', ('None if over(c) else own(c, used)', 'own(c, used)'))),

    # --- one hat, one height (the hat measure of 24 December, second part)
    ('S1 spike', 'a spike on a hat is not followed', 't_faces', lambda: wrap(F, 'crown_top', lambda old, bgr, cx, crown_y, rx, finial=True, avoid=(): old(bgr, cx, crown_y, rx, False, avoid))),
    ('S2 lettering on a hat', 'lettering that stands on a hat counts as part of it', 't_faces', lambda: wrap(F, 'crown_top', lambda old, bgr, cx, crown_y, rx, finial=True, avoid=(): old(bgr, cx, crown_y, rx, finial))),
    ('S3 agreement', "the highest measure of a person's frames is taken", 't_faces', lambda: value(F, 'typical_room', lambda rooms, near=0.08: max([r for r in rooms if r is not None], default=None))),
    ('S4 bowed head', 'a head is always taken where the probe has it', 't_faces', lambda: wrap(F, 'head_place', lambda old, bgr, person: None if old(bgr, person) is None else (person['cx'], person['top'], False))),
    ('S5 agreed height in the mock', 'head_top() ignores what the frames agreed on', 't_mock', lambda: cut(MK, 'head_top', ("seen = person.get('hat_room'); base", "seen = None; base"))),
    ('S6 hat_rooms', 'no frame is given the agreed height', 't_pick', lambda: value(TL, 'hat_rooms', lambda samples, shortlist, frames: None)),

    # --- the cover frame (third round)
    ('V1 refusals', 'any frame may be the cover', 't_cover', lambda: value(CV, 'refuse', lambda s, story: '')),
    ('V2 answer', 'the answer may stand in the picture', 't_cover', lambda: value(CV, 'tells_answer', lambda s, story: False)),
    ('V3 ending', 'the picture may say how it ends', 't_cover', lambda: value(CV, 'tells_ending', lambda s, story: False)),
    ('V4 reveal', 'a reveal scene may be the cover', 't_cover', lambda: cut(CV, 'refuse', ("q.get('place', 1) <= 0.55", 'False'))),
    ('V5 head', 'the tiles may cut any part of the head', 't_cover', lambda: cut(CV, 'refuse', ('view[0] < 1 - HAT_CUT or view[2] < 0.97', 'False'))),
    ('V5 hat tip', 'not even the tip of a hat may be cut', 't_cover', lambda: value(CV, 'HAT_CUT', 0.0)),
    ('V6 hold', 'only the frame itself counts as the same picture', 't_cover', lambda: value(CV, 'still', lambda samples, i, story: (i, i))),
    ('V7 start', 'the start of the video is no easier to hit', 't_cover', lambda: value(CV, 'START', -1.0)),
    ('V8 spares', 'a spare may be the same scene again', 't_cover', lambda: cut(CV, 'pick', ("o['shot'] == s['shot'] or abs(o['t'] - s['t']) < APART", "o['t'] == s['t']"))),
    ('V9 label', 'a label that changes does not end the stretch', 't_cover', lambda: cut(CV, 'pick', ("lettering(samples[a - 1])[1] == kit", 'True'), ("lettering(samples[b + 1])[1] == kit", 'True'))),
    ('V10 cut text', 'a line cut by the tiles is not noticed', 't_cover', lambda: value(CV, 'cut_text', lambda s: False)),
    ('V11 caption band', 'unlisted lettering is always a headline', 't_cover', lambda: value(CV, 'CAPTION_BAND', (2.0, 3.0))),
    ('V12 page', 'the page does not name the cover frame', 't_cover', lambda: value(sys.modules['thumb.report'], 'cover_part', lambda A, meta: None)),

    ('V13 spoken', 'a caption nobody listed is never judged by what is said', 't_cover', lambda: value(CV, 'caption_words', lambda s, story: ' '.join(CV.lettering(s)[0]))),
    ('V14 twin', "another upload's thumbnail words may stand in the picture", 't_cover', lambda: value(CV, 'twin_words', lambda s, story: False)),
    ('V15 strokes', 'any small lettering in the band is a caption', 't_cover', lambda: value(CV, 'CAPTION_TALL', 0)),
    ('V16 no look', 'the full-size picture is never opened', 't_cover', lambda: value(TL, 'cover_look', lambda video, samples: None)),
    ('V17 cross', 'a three-bar cross may be in the picture', 't_cover', lambda: cut(TL, 'cover_look', ("return 'a three-bar cross is in the picture'", 'pass'))),
    ('V18 hat', 'the hat of the cover frame is not measured', 't_cover', lambda: cut(TL, 'cover_look', ('if room is not None', 'if False'))),
    ('V19 stretch', 'a refused look does not close the stretch', 't_cover', lambda: cut(CV, 'pick', ("bad.update(range(r['a'], r['b'] + 1)); ", ''))),

    # --- the other things of the third round
    ('W1 used words', 'words already on the channel are offered again', 't_more', lambda: value(ST, 'used_words', lambda root, video: [])),
    ('W2 who wins', 'WINS is no ending', 't_more', lambda: value(ST, 'WINNING', set())),
    ('W3 other words', 'only the first wording of the answer counts', 't_more', lambda: cut(ST.Story, 'gives_answer', ('[self.answer] + self.answer_also', '[self.answer]'))),
    ('W4 after the answer', 'without a beat sheet no moment is the ending', 't_more', lambda: method(ST.Story, 'answer_said', lambda old, self: None)),
    ('W5 living fire', 'a still wall of the same colour is fire', 't_more', lambda: value(HP, 'FLICKER', -1.0)),
    ('W6 fire and the story', 'fire is never something that happens', 't_more', lambda: value(HP, 'fire_round', lambda samples, i, main: (0.0, 0.0, 0.0))),
    ('W7 seats', 'two ideas may seat one person doing one thing twice', 't_more', lambda: cut(TL, 'pick_six', (' and not any(twins(c, d) for d in chosen)), None)', '), None)'))),
    ('W7 the air', 'a weak thing in the air is never a twin', 't_more', lambda: cut(TL, 'twins', (' or air)', ')'))),
    ('W8 head under the words', "another person's head under the words is not noticed", 't_more', lambda: value(TL, 'head_under_words', lambda cand: 0.0)),
    ('W9 leaning cross', 'only a cross that leans 3 degrees is looked for', 't_more', lambda: value(MA, 'LEAN', (-3, 3))),
    ('W9 bars', 'a plain leaning cross counts too', 't_more', lambda: cut(MA, 'find_leaning', ("if q['bars'] != 3: continue", 'pass'))),
]


# ===================================================== running a part of the self-test ====================================
SHARED = ('mid.png', 'good.png', 'on_face.png', 'small.mp4')      # what earlier parts of the self-test leave for later ones
UNBROKEN = {}                                       # part of the self-test -> the checks that fail with nothing broken


def draw_shared():
    mid, good, on_face, video = (os.path.join(TMP, n) for n in SHARED)
    SE.good_thumb(mid); SE.good_thumb(good, 2160); TL.plant(mid, 'on_face', on_face); SE.make_video(video)


def failing(part):
    """run one part of the self-test in a fresh folder of its own -> the names of the checks that fail"""
    folder = tempfile.mkdtemp(prefix='run_', dir=TMP); root = os.path.join(folder, 'root'); os.makedirs(root); SE.make_root(root)
    for n in SHARED: shutil.copy(os.path.join(TMP, n), folder)
    fn = getattr(SE, part); tally = SE.Tally(); have = {'root': root, 'tmp': folder}
    with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
        tally.section(part, fn, *[have[p] for p in list(inspect.signature(fn).parameters)[1:]])
    shutil.rmtree(folder, ignore_errors=True)
    return [name for name, passed in tally.rows if not passed] + [name for name, _ in tally.open]


def unbroken(part):
    if part not in UNBROKEN:
        UNBROKEN[part] = failing(part)
        if UNBROKEN[part]: print(f'NOTE: with nothing broken {part} already fails: ' + ' ## '.join(UNBROKEN[part]), flush=True)
    return UNBROKEN[part]


def try_break(rule, part, make):
    """-> (caught, MISSED or STALE; what to print about it)"""
    before = unbroken(part)
    try: change = make()
    except Exception as e: return 'STALE', f'{type(e).__name__}: {e}'
    with broken(change): seen = [x for x in failing(part) if x not in before]
    if not seen and rule not in EXPECTED_MISSED:    # perhaps another part of the self-test notices it
        for other in (n for n in dir(SE) if n.startswith('t_') and n != part):
            before = unbroken(other)
            with broken(change): seen = [f'(in {other}) {x}' for x in failing(other) if x not in before]
            if seen: break
    if not seen: return 'MISSED', ('0: as expected, ' + EXPECTED_MISSED[rule]) if rule in EXPECTED_MISSED else '0: no check notices'
    if all(x.endswith(': runs to its end') for x in seen) and rule not in CRASH_IS_RIGHT:
        return 'STALE', 'only an error in the self-test, no check: ' + seen[0]
    return 'caught', f'{len(seen)}: ' + ' ## '.join(x[:110] for x in seen[:3])


def remove(folder):
    """take our own temporary folder away; Windows may hold a video open for a moment"""
    for _ in range(10):
        gc.collect(); shutil.rmtree(folder, ignore_errors=True)
        if not os.path.exists(folder): return
        time.sleep(0.5)
    print(f'NOTE: could not remove {folder}')


def main(args):
    global TMP
    names = [b[0] for b in BREAKS]
    twice = {n for n in names if names.count(n) > 1}; unknown = (set(EXPECTED_MISSED) | CRASH_IS_RIGHT) - set(names)
    if twice or unknown: print(f'BREAKS: this file is wrong: names used twice {sorted(twice)}, names of no break {sorted(unknown)}'); return 1
    only = [a for a in args if a != '--list']
    todo = [b for b in BREAKS if not only or any(b[0].startswith(o) for o in only)]
    if not todo: print('BREAKS: no break starts with ' + ' or '.join(only) + '; see --list'); return 2
    if '--list' in args:
        for rule, what, part, _ in todo: print(f'{rule} | {what} | {part}')
        return 0
    t0 = time.time(); count = {'caught': 0, 'MISSED': 0, 'STALE': 0, 'expected': 0}
    TMP = tempfile.mkdtemp(prefix='thumb_breaks_')
    try:
        draw_shared()
        for rule, what, part, make in todo:
            result, told = try_break(rule, part, make)
            count['expected' if result == 'MISSED' and rule in EXPECTED_MISSED else result] += 1
            print(f'{result:6} | {rule} | {what} | {told}', flush=True)
    finally:
        remove(TMP)
    print(f'({time.time() - t0:.0f} s)')
    print(f"BREAKS: {len(todo)} tried, {count['caught']} caught, {count['expected']} missed as expected, {count['MISSED']} missed, {count['STALE']} stale")
    return 1 if count['MISSED'] or count['STALE'] else 0


if __name__ == '__main__':
    try: sys.stdout.reconfigure(encoding='utf-8')
    except Exception: pass
    sys.exit(main(sys.argv[1:]))
