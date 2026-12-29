"""THE WHEN TABLE: which camera for this beat? (stage 5, the camera, 2026-12-25). Opt-in, for NEW videos, at the plan.

  python tools/camera_pick.py for "<the beat: what happens, or the line>" [--holy | --ordinary] [--walks] [--as <situation>] [--n 2] [--json]
  python tools/camera_pick.py plan <video> [--print] [--force] [--log]      THE WHOLE VIDEO in one command (2026-12-28): reads docs/<video>/beats.md and
                                    drafts docs/<video>/camera_plan.json: one row a shot with size, height, lens, move, the story and camera energy,
                                    one named sequence or more (docs/ideas/camera_sequences.json), the thing to SEE on each key word. A draft from
                                    words: it has seen no picture. For EVERY new video (checklist step B3W).
  python tools/camera_pick.py sequences [--md]      the named patterns of 3 to 5 shots (--md rewrites docs/ideas/CAMERA_SEQUENCES.md from the data)
  python tools/camera_pick.py check <docs/<video>/camera_plan.json | a video name> [--json]
  python tools/camera_pick.py view <id of a view picture>        the camera of one of the 68 view ideas of the picture bank
  python tools/camera_pick.py stats | situations
  python tools/camera_pick.py --self-test

PLAIN WORDS: you say what happens in the beat. The tool finds the story situation (walks, enters, speaks, a reveal, the answer
line ...: 22 of them, docs/ideas/camera_when.json) and prints a FIRST CHOICE and ONE ALTERNATIVE: size, angle, lens, move,
length, the reason in story terms, what NOT to do, and the one-call recipe that builds it (src/engine/camera/Recipes.ts).

THE REVERENCE GUARD needs no flag and has no switch that turns it off:
  - A beat that names a holy person (Christ, His mother, a saint, an angel, a prophet) gets only cameras that are allowed on holy
    figures: no punch-in, whip, shake or tilted frame, no high angle looking down, no ECU for shock; top speed 2.0 m/s.
  - A beat that only says he, she, they, "the teacher", "the king" MAY be about a holy person. The tool cannot know, so it treats
    the beat as holy and says so. `--ordinary` (you say: nobody holy is in this picture) clears that, and only that: it never
    clears a holy name. In a plan file the same is said by `"holy": "none"` in the shot.
  - A beat that says "a man", "the boy", "the young king", "a family" MAY be about a holy person too (David is told as "the boy
    with the sling"), so it is asked in the same way.
  - In a plan the name may stand in ANY field: `beat`, `why`, `id`, `subject` or a note. One holy name anywhere holds the shot.
  The word lists are the picture bank's own (tools/picture_pick.py) plus the short list HOLY_MORE and PERSON below.
  - NOBODY SAID ANYTHING: words can always hide a holy person ("the tentmaker", "a slave reads the dream"). So with no --ordinary, and
    in a plan row with no `holy` field, the forbidden cameras are held back too, and the tool asks who it is.
  WHAT IT CANNOT KNOW: --ordinary or `"holy": "none"` said about a holy person whose name stands nowhere. That is on whoever says it.

`check` reads a camera plan (see the template printed by `check --template`) and FAILS a move with no reason, a holy shot with a
forbidden move or angle, an unknown word; it WARNS on the same move twice in a row, one move on more than 40 % of the shots,
more than half of the shots standing still, a follow where nobody walks.

HONEST LIMITS: it matches WORDS, it does not understand the beat: say the situation with --as when it guesses wrong. No row has
a viewer number behind it: the table is craft knowledge written down, checked against our own rules. It cannot see a picture.
"""
import json, math, os, re, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import picture_pick as pp   # the holy word lists and the stemmer: one list for the picture bank and the camera  # noqa: E402

TABLE = os.path.join(ROOT, 'docs', 'ideas', 'camera_when.json')
VIEWS = os.path.join(ROOT, 'docs', 'ideas', 'picture_bank', '_view_camera.json')
RECIPES = os.path.join(ROOT, 'src', 'engine', 'camera', 'Recipes.ts')
NEED = ['size', 'angle', 'lens', 'move', 'seconds', 'why']
WALK_WORDS = set(pp.stem(w) for w in 'walk walks walked walking went goes going followed follow follows journey travelled traveled travel road way path stride steps hurried ran runs run came comes carried led leads marched climbed'.split())
# words that match too many beats to say anything
DULL = set('the a an is was that so in at as up out all there then but again back before after last first second one two made set off not no would like just also other same both than while'.split())


def rel(p):
    return os.path.relpath(p, ROOT).replace(os.sep, '/')


class Table:
    def __init__(self, path=TABLE):
        j = json.load(open(path, encoding='utf-8'))
        self.sizes, self.angles, self.moves, self.situations = j['sizes'], j['angles'], j['moves'], j['situations']
        self.by_id = {s['id']: s for s in self.situations}
        df = {}
        for s in self.situations:
            s['stems'] = set(pp.stem(w) for w in s.get('words', []) if w.lower() not in DULL)
            for t in s['stems']:
                df[t] = df.get(t, 0) + 1
        self.w = {t: 1.0 / math.sqrt(n) for t, n in df.items()}

    def match(self, line):
        got = set(pp.stems_of(line)) | set(pp.stem(w) for w in pp.words_of(line))
        out = []
        for s in self.situations:
            hit = s['stems'] & got
            sc = sum(self.w[t] for t in hit)
            if sc >= 0.55:
                out.append((round(sc, 3), s, sorted(hit)))
        out.sort(key=lambda x: (-x[0], x[1]['id']))
        return out

    def problems(self):
        P = []
        for s in self.situations:
            for k in ('first', 'alt'):
                for where, c in [(k, s.get(k))] + [(f'holy.{k}', (s.get('holy') or {}).get(k))]:
                    if c is None:
                        if '.' not in where:
                            P.append(f"{s['id']}: no {k} choice")
                        continue
                    for f in NEED:
                        if f not in c:
                            P.append(f"{s['id']}.{where}: no `{f}`")
                    if c.get('size') not in self.sizes: P.append(f"{s['id']}.{where}: size {c.get('size')!r} is not in the list")
                    if c.get('angle') not in self.angles: P.append(f"{s['id']}.{where}: angle {c.get('angle')!r} is not in the list")
                    if c.get('move') not in self.moves: P.append(f"{s['id']}.{where}: move {c.get('move')!r} is not in the list")
                    if not (18 <= (c.get('lens') or 0) <= 135): P.append(f"{s['id']}.{where}: lens {c.get('lens')} mm is outside 18 to 135")
                    sec = c.get('seconds') or [0, 0]
                    if not (len(sec) == 2 and 0.4 <= sec[0] <= sec[1] <= 9): P.append(f"{s['id']}.{where}: seconds {sec} is not a range inside 0.4 to 9")
                    if len(c.get('why', '')) < 40: P.append(f"{s['id']}.{where}: the reason is too short to be a reason")
            if len(s.get('not', [])) < 2: P.append(f"{s['id']}: fewer than two things NOT to do")
            if not all(isinstance(x, str) and len(x) > 40 for x in s.get('tested', [])): P.append(f"{s['id']}: a tested note must be a full sentence")
        return P


# ---------------------------------------------------------------------------------------------- the reverence guard
# holy people told without a listed name (found by the reviewer's 125 beats, 2026-12-25): these count as named
HOLY_MORE = re.compile(r"""\b(the lord|yeshua|yahshua|psalmists?|crucified (one|man|lord)|(man|one|he) (on|nailed to) (the|a) (middle )?cross|middle cross|fourth man|(two|three) men in (white|shining|dazzling)
|woman clothed with the sun|the anointed|bread of life|light of the world|true vine|the sower|king of the jews|body (wrapped|laid) in|deacon is stoned|boy (with|and) (the|his|a) sling|boy sits among|child in the temple
|mother of the child|family (flees|fled|flee|flight)|flight (in)?to egypt)\b""".replace('\n', ''), re.I)
HOLY_TITLE = re.compile(r'(?<=\S )(Boy|Child|Judge|Anointed|Bread|Vine|Light|Teacher|Master|Rabbi|Shepherd|Bridegroom|Crucified|Virgin|Carpenter|Physician)\b')   # a title: only with a capital letter inside the sentence
# a person with no name MAY be holy: asked, never guessed
PERSON = set('''man men woman women boy boys girl girls child children youth king queen prince mother family families deacon elder elders judge condemned thief dreamer
sower body figure someone somebody person people witness convert believer believers prisoner exile'''.split())


def holy_in(line):
    """the words that NAME a holy person in this text"""
    line = str(line or '')
    return list(pp.holy_words(line)) + [m.group(0) for m in HOLY_MORE.finditer(line)] + [m.group(0) for m in HOLY_TITLE.finditer(line)]


def maybe_in(line):
    """the words that MAY mean a holy person"""
    line = str(line or '')
    return list(pp.maybe_holy(line)) + [w for w in pp.words_of(line) if re.sub(r"['\u2019]s$", '', w.lower()) in PERSON]


SWAP_MOVE = {'punch in': 'slow push in', 'whip pan': 'hold', 'handheld': 'hold', 'dolly zoom': 'slow push in', 'crane up': 'pull out'}


def violations(T, c):
    """what is wrong with this camera on a holy figure (empty = allowed)"""
    v = []
    if not T.angles.get(c.get('angle'), {}).get('holy', False):
        v.append(f"the {c.get('angle')} angle looks down on a holy figure")
    if not T.moves.get(c.get('move'), {}).get('holy', False):
        v.append(f"\"{c.get('move')}\" is never used on a holy figure")
    if c.get('size') == 'ECU':
        v.append('an ECU of a holy face (never for shock)')
    sec = c.get('seconds')
    lo = sec[0] if isinstance(sec, (list, tuple)) else sec
    if c.get('move') in ('slow push in', 'pull out') and lo is not None and lo < 1.2:
        v.append(f"a push or pull of {lo} s is a punch-in (1.2 s or more on a holy figure)")
    elif c.get('move') not in ('hold', None) and lo is not None and lo < 1.2:
        v.append(f"a \"{c.get('move')}\" of {lo} s is a jerk (a camera that moves takes 1.2 s or more with a holy figure)")
    lens = c.get('lens')
    if isinstance(lens, (int, float)) and lens < 35 and c.get('size') in ('MCU', 'CU', 'ECU'):
        v.append(f"a {lens} mm lens close to a holy face (it bends the face: 65 to 85 mm from further back)")
    return v


KNOWN = set('id beat holy situation size angle lens move seconds why at recipe pic line note notes story cam seq seq_shot same_as tag key turned why_from'.split())   # the last nine: the whole-video plan (2026-12-28)
WHO = ('subject', 'who', 'person', 'people', 'character', 'line', 'pic', 'note', 'notes', 'picture')     # other places where a name may stand


def num(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def extra_faults(s):
    """fields somebody added to a row that ask for a camera the guard forbids on a holy figure (roll, elev, shake, speed, an arc's degrees)"""
    v = []
    for k, x in s.items():
        kl = str(k).lower()
        if kl in KNOWN:
            continue
        if num(x):
            if kl.startswith(('roll', 'dutch', 'tilt')) and abs(x) > 0.5: v.append(f'`{k}`: {x} tilts the frame')
            if kl.startswith(('elev', 'pitch')) and x >= 15: v.append(f'`{k}`: {x} looks down on a holy figure')
            if kl.startswith(('speed', 'top')) and x > 2.0: v.append(f'`{k}`: {x} m/s is faster than 2.0')
            if kl.startswith(('degree', 'sweep', 'arc')) and abs(x) > 15: v.append(f'`{k}`: {x} degrees round a holy figure (15 at most)')
        if kl.startswith(('shake', 'mood')) and x not in (None, False, 0, '', 'calm', 'locked', 'none', 'breath'): v.append(f'`{k}`: {x!r} shakes the camera')
    return v


def guarded(T, c):
    """the same camera made allowed for a holy figure, and what was changed"""
    c, changed = dict(c), []
    if not T.angles.get(c['angle'], {}).get('holy', False):
        changed.append(f"the {c['angle']} angle became a level one (never look down on a holy figure)"); c['angle'] = 'eye'
    if not T.moves.get(c['move'], {}).get('holy', False):
        new = SWAP_MOVE.get(c['move'], 'hold')
        changed.append(f"\"{c['move']}\" became \"{new}\""); c['move'] = new
    if c['size'] == 'ECU':
        changed.append('ECU became CU'); c['size'] = 'CU'
    if c['move'] in ('slow push in', 'pull out') and c['seconds'][0] < 2.5:
        c['seconds'] = [2.5, max(4, c['seconds'][1])]; changed.append('the push or pull takes 2.5 s or more')
    if c['move'] != 'hold' and c['seconds'][0] < 1.2:
        c['seconds'] = [1.5, max(2.5, c['seconds'][1])]; changed.append('the move takes 1.5 s or more')
    if c['lens'] < 35 and c['size'] in ('CU', 'MCU', 'ECU'):
        c['lens'] = 65; changed.append('the wide lens near His face became 65 mm')
    return c, changed


def who_is_holy(line, holy_flag=False, ordinary=False, said=None):
    """(holy?, kind, words): kind = 'named' | 'flag' | 'maybe' | 'said' | 'no'. `said` = the plan's own `holy` value."""
    hw = holy_in(line)
    if hw:
        return True, 'named', sorted(set(hw))[:4]
    if isinstance(said, str) and said.strip().lower() in ('none', 'no', 'nobody', 'no one', 'n/a'):
        return False, 'no', []
    if said not in (None, False, '', 0):
        return True, 'said', [str(said)]
    if holy_flag:
        return True, 'flag', []
    if ordinary or said is False:
        return False, 'no', []
    mb = maybe_in(line)
    if mb:
        return True, 'maybe', sorted(set(mb))[:3]
    return False, 'no', []


def choose(T, line, holy_flag=False, ordinary=False, walks=False, as_id=None, n=2):
    holy, kind, words = who_is_holy(line, holy_flag, ordinary)
    if not holy and not ordinary:
        kind = 'unsaid'                      # no word of the beat points at a holy person, and nobody has said so: hold the forbidden cameras back
    matched = T.match(line)
    notes = []
    if as_id:
        if as_id not in T.by_id:
            raise SystemExit(f'no situation "{as_id}". The list: ' + ', '.join(T.by_id))
        sit, found = T.by_id[as_id], ['--as']
    elif walks:
        sit, found = T.by_id['walks'], ['--walks']
    elif matched:
        _, sit, found = matched[0]
    else:
        sit, found = None, []
    if sit is None:
        if holy and kind in ('named', 'flag'):
            sit, found = T.by_id['holy'], ['a holy figure is in the beat']
        else:
            sit, found = T.by_id['speaks'], []
            notes.append('NO SITUATION FOUND in these words: showing "someone speaks". Say which it is: --as <situation> (python tools/camera_pick.py situations)')
    # a holy figure who speaks, listens or decides: the reverent rows are the first answer
    if holy and kind != 'maybe' and sit['id'] in ('speaks', 'decides', 'answer') and not as_id:
        notes.append(f'"{sit["name"]}" with a holy figure: the rows of "a holy figure speaks or acts" are shown')
        sit = T.by_id['holy']
    out = []
    for k in ('first', 'alt'):
        c = dict(sit[k]); changed = []
        if holy:
            if (sit.get('holy') or {}).get(k):
                c = dict(sit['holy'][k]); changed.append('this situation has its own row for a holy figure')
            c, ch2 = guarded(T, c); changed += ch2
        elif kind == 'unsaid':
            c, ch2 = guarded(T, c); changed += [x + ': held back until you say --ordinary' for x in ch2]
        c['recipe'] = T.moves[c['move']]['recipe']; c['choice'] = k; c['changed'] = changed
        out.append(c)
    return {'line': line, 'holy': holy, 'holy_kind': kind, 'holy_words': words, 'situation': sit['id'], 'name': sit['name'], 'found_by': found,
            'also': [s['id'] for _, s, _ in matched if s['id'] != sit['id']][:3], 'choices': out[:max(1, n)], 'not': sit['not'], 'notes': notes, 'tested': sit.get('tested', [])}


def say_choice(T, c, i):
    head = 'FIRST CHOICE' if c['choice'] == 'first' else 'ALTERNATIVE '
    print(f"{i}. {head}  {c['size']} · {c['angle']} angle · {c['lens']} mm · {c['move']} · {c['seconds'][0]} to {c['seconds'][1]} s")
    print(f"   SIZE      {T.sizes[c['size']]}")
    print(f"   ANGLE     {T.angles[c['angle']]['says']}")
    print(f"   MOVE      {T.moves[c['move']]['says']}   ->   {c['recipe']}() in src/engine/camera/{'Recipes' if c['recipe'][0].islower() and c['recipe'] not in ('punchIn', 'whipPan', 'dollyZoom', 'camShake', 'panReveal') else 'CameraStd / Moves'}.ts")
    print(f"   WHY       {c['why']}")
    for ch in c['changed']:
        print(f"   REVERENCE {ch}")


def cmd_for(a):
    T = Table()
    r = choose(T, a['line'], a['holy'], a['ordinary'], a['walks'], a['as'], a['n'])
    if a['json']:
        print(json.dumps(r, ensure_ascii=False, indent=1)); return 0
    print(f'BEAT       "{a["line"]}"')
    if r['holy_kind'] == 'named':
        print(f"HOLY       yes (the beat names {', '.join(r['holy_words'])}): only cameras allowed on holy figures are offered. No flag turns this off")
    elif r['holy_kind'] == 'flag':
        print('HOLY       yes (--holy): only cameras allowed on holy figures are offered')
    elif r['holy_kind'] == 'maybe':
        print(f"HOLY       maybe (who is \"{'\", \"'.join(r['holy_words'])}\"?): treated as holy until somebody says who it is. If nobody holy is in this picture, add --ordinary")
    elif r['holy_kind'] == 'unsaid':
        print('HOLY       not said (no word here points at a holy person): the cameras that are never used on one are held back. If nobody holy is in this picture, add --ordinary')
    else:
        print('HOLY       no' + (' (--ordinary: you say nobody holy is in this picture)' if a['ordinary'] else ' holy person is named in the beat'))
    print(f"SITUATION  {r['name']}" + (f"   (found by: {', '.join(r['found_by'])})" if r['found_by'] else '') + (f"   ·   it may also be: {', '.join(r['also'])} (--as <one of them>)" if r['also'] else ''))
    for nline in r['notes']:
        print(f'NOTE       {nline}')
    print()
    for i, c in enumerate(r['choices'], 1):
        say_choice(T, c, i)
    print('\nDO NOT')
    for x in r['not']:
        print(f'   - {x}')
    if r['holy']:
        print('   - (holy) no punch-in, whip, shake or tilted frame; no high angle looking down; the camera never travels faster than 2.0 m/s; no ring of light at the head')
    if r.get('tested'):
        print('\nTESTED (one fresh viewer on one proof clip: a hint, not a law)')
        for x in r['tested']:
            print(f'   - {x}')
    print('\nThen: write the choice and YOUR reason in docs/<video>/camera_plan.json, build it with the recipe, and let the recipe check itself (r.check()).')
    return 0


# ---------------------------------------------------------------------------------------------- check a plan
TEMPLATE = {"video": "<name>", "_how": "one row a shot, in order. `beat` = what happens or the line. `holy`: the holy person in the picture, or \"none\" when you are sure nobody holy is in it. python tools/camera_pick.py check docs/<name>/camera_plan.json",
            "shots": [{"id": "s01", "beat": "A young man walks down the hallway to the last door.", "holy": "none", "situation": "walks", "size": "FS", "angle": "eye", "lens": 35,
                       "move": "follow behind", "seconds": 6.5, "why": "We go with him and do not know what waits behind the door."}]}


def plan_path(arg):
    if os.path.exists(arg):
        return arg
    p = os.path.join(ROOT, 'docs', arg, 'camera_plan.json')
    return p


def check_plan(plan, T=None):
    T = T or Table()
    F, W, I, R = [], [], [], []
    shots = plan.get('shots') if isinstance(plan, dict) else None
    if not isinstance(shots, list) or not shots:
        return {'used': False, 'pass': False, 'shots': 0, 'fails': ['the plan has no `shots` list'], 'warns': [], 'info': []}
    moves = []
    for i, s in enumerate(shots):
        if not isinstance(s, dict):
            F.append(f'ROW      shot {i + 1} is not a row of fields ({{"beat": ..., "size": ...}}): it is {type(s).__name__}')
            R.append({'id': f'shot {i + 1}', 'holy': '?', 'move': None, 'why_ok': False}); moves.append(None); continue
        s = dict(s)
        sid = str(s.get('id') or f'shot {i + 1}')
        for k in ('size', 'angle', 'move'):                    # a list or a number where a word belongs: it can never be in the table's lists
            if s.get(k) is not None and not isinstance(s[k], str):
                s[k] = str(s[k])
        miss = [k for k in ('beat', 'size', 'angle', 'move', 'why') if not str(s.get(k) or '').strip()]
        if 'why' in miss or len(str(s.get('why') or '').strip()) < 12:
            F.append(f"REASON   {sid}: the move \"{s.get('move', '?')}\" has no reason (say what it shows or why the feeling changes, 12 letters or more)")
        miss = [k for k in miss if k != 'why']
        if miss:
            F.append(f"MISSING  {sid}: no {', '.join(miss)}")
        bad = [f"size {s.get('size')!r}" for _ in [0] if s.get('size') and s['size'] not in T.sizes] + [f"angle {s.get('angle')!r}" for _ in [0] if s.get('angle') and s['angle'] not in T.angles] + \
              [f"move {s.get('move')!r}" for _ in [0] if s.get('move') and s['move'] not in T.moves]
        if bad:
            F.append(f"WORD     {sid}: {', '.join(bad)} is not in the table's lists (sizes: {', '.join(T.sizes)}; angles: {', '.join(T.angles)}; moves: {', '.join(T.moves)})")
        why_ok = len(str(s.get('why') or '').strip()) >= 12
        if miss or bad:
            # a row that cannot be read is treated as holy by the draft check: the safe side
            R.append({'id': sid, 'holy': '?', 'move': s.get('move'), 'why_ok': why_ok}); moves.append(s.get('move')); continue
        beat = str(s['beat'])
        holy, kind, words = who_is_holy(beat, False, False, s.get('holy'))
        if kind != 'named':                                    # a holy name may stand in the reason, the id or another field: it holds the shot too
            for k in ('why', 'id') + WHO:
                got = holy_in(re.sub(r'[_\-]', ' ', str(s[k])) if k == 'id' else s[k]) if s.get(k) else []
                if got:
                    holy, kind, words = True, 'named', sorted(set(got))[:3] + [f'(in `{k}`)']; break
        if not holy and s.get('holy') in (None, ''):
            kind = 'unsaid'
        R.append({'id': sid, 'holy': kind if holy or kind == 'unsaid' else 'no', 'move': s['move'], 'why_ok': why_ok})
        sec = s.get('seconds')
        rng = [sec, sec] if num(sec) else sec if isinstance(sec, list) and len(sec) == 2 and all(num(x) for x in sec) else None
        if sec is not None and (rng is None or not 0.2 <= rng[0] <= rng[1] <= 60):
            F.append(f"SECONDS  {sid}: {sec!r} is not a length in seconds (write a number like 3.5, or [3, 4])"); rng = None
        if s.get('lens') is not None and not (num(s['lens']) and 18 <= s['lens'] <= 135):
            F.append(f"LENS     {sid}: {s['lens']!r} is not a lens from 18 to 135 mm")
        sec = rng[0] if rng else None
        c = {'size': s['size'], 'angle': s['angle'], 'move': s['move'], 'seconds': rng, 'lens': s.get('lens')}
        odd = [k for k in s if str(k).lower() not in KNOWN and k not in WHO and not str(k).startswith('_')]
        if odd:
            W.append(f"UNREAD   {sid}: {', '.join(str(k) for k in odd)}: this check does not know these fields; nothing in them is promised to be right")
        if holy or kind == 'unsaid':
            for v in violations(T, c) + extra_faults(s):
                if kind == 'unsaid':
                    F.append(f"HOLY?    {sid}: {v}, and the row does not say who is in the picture. If nobody holy is in this shot write \"holy\": \"none\" in it; if somebody is, change the camera")
                elif kind == 'maybe':
                    F.append(f"HOLY?    {sid}: {v}, and nobody has said who \"{words[0]}\" is. If nobody holy is in this shot write \"holy\": \"none\" in it; if somebody is, change the camera")
                else:
                    F.append(f"HOLY     {sid}: {v} ({'the beat names ' + ', '.join(words) if kind == 'named' else 'the shot says holy: ' + ', '.join(words)})")
            if holy and s['move'] != 'hold' and rng is None:
                W.append(f"SECONDS  {sid}: a moving camera with a holy figure and no length given: nobody can say whether it is slow enough")
            ask = re.search(r'\b(shak\w+|whip\w*|punch\w*|crash\w*|from above|looks? down|tilted|dutch|spin\w*|handheld)\b', str(s['why']), re.I)
            if ask and holy:
                W.append(f"WORDS    {sid}: the reason speaks of \"{ask.group(0)}\" and the shot is held as holy: make sure nobody builds that")
        if num(sec):
            if s['move'] in ('follow behind', 'follow lead', 'follow beside') and sec < 2.5:
                W.append(f"SHORT    {sid}: a follow of {sec} s: under about 2.5 s the walk is not felt")
            if s['move'] == 'pull out' and sec < 2.4:
                W.append(f"SHORT    {sid}: a pull-out of {sec} s leaves no time to hold the end frame")
        if s['move'].startswith('follow') and not (set(pp.stem(w) for w in pp.words_of(beat)) & WALK_WORDS) and s.get('situation') not in ('walks', 'arrives', 'crowd', 'time'):
            W.append(f"FOLLOW   {sid}: a follow, but nobody in the beat seems to walk (say \"situation\": \"walks\" if somebody does)")
        sit = T.by_id.get(s.get('situation') or '') or (T.match(beat)[0][1] if T.match(beat) else None)
        if sit is not None:
            r = choose(T, beat, False, kind == 'no', False, sit['id'], 2)
            if not any(q['move'] == s['move'] and q['size'] == s['size'] for q in r['choices']):
                I.append(f"{sid}: \"{sit['name']}\": the table's first choice is {r['choices'][0]['size']}, {r['choices'][0]['move']}; the plan takes {s['size']}, {s['move']} (fine when the reason says why)")
        moves.append(s['move'])
    shots = [s if isinstance(s, dict) else {} for s in shots]
    whys = [str(s.get('why') or '').strip().lower() for s in shots]
    for i in range(1, len(shots)):
        if moves[i] and moves[i] == moves[i - 1] and moves[i] != 'hold':
            W.append(f"REPEAT   {shots[i].get('id') or f'shot {i + 1}'}: the same move as the shot before (\"{moves[i]}\")")
        if whys[i] and whys[i] in whys[:i] and len(whys[i]) >= 12:
            W.append(f"COPIED   {shots[i].get('id') or f'shot {i + 1}'}: the same reason as an earlier shot, word for word")
    n = len(shots)
    if n >= 4:
        for m in sorted(set(x for x in moves if x)):
            share = moves.count(m) / n
            if m == 'hold' and share > 0.5:
                W.append(f"STILL    {moves.count(m)} of {n} shots stand still ({round(share * 100)} %): more than half")
            elif m != 'hold' and share > 0.4:
                W.append(f"ONE MOVE \"{m}\" carries {moves.count(m)} of {n} shots ({round(share * 100)} %): over 40 %, it stops meaning anything")
    return {'used': True, 'pass': not F, 'shots': n, 'fails': F, 'warns': W, 'info': I, 'rows': R}


def cmd_check(arg, as_json=False):
    p = plan_path(arg)
    asked_file = arg.endswith('.json') or '/' in arg or '\\' in arg
    if not os.path.exists(p) and (asked_file or not os.path.isdir(os.path.join(ROOT, 'docs', arg))):
        # a wrong name must never look like "not used": somebody asked for THIS plan
        what = f'there is no file {arg}' if asked_file else f'there is no video folder docs/{arg}: is the name right?'
        print(json.dumps({'used': False, 'pass': False, 'shots': 0, 'fails': [what], 'warns': [], 'info': []}, ensure_ascii=False) if as_json else f'RESULT  camera plan: FAIL ({what})'); return 1
    if not os.path.exists(p):
        # a video without a camera plan (every video finished before stage 5): not used, and that is not a failure
        if as_json:
            print(json.dumps({'used': False, 'pass': False, 'shots': 0, 'fails': [], 'warns': [], 'info': []})); return 0
        print(f'RESULT  camera plan: not used (there is no {rel(p)}). A new video makes one: python tools/camera_pick.py check --template'); return 0
    try:
        o = check_plan(json.load(open(p, encoding='utf-8-sig')))
    except Exception as e:
        o = {'used': True, 'pass': False, 'shots': 0, 'fails': [f'{rel(p)} cannot be read ({type(e).__name__}: {e})'], 'warns': [], 'info': []}
    if as_json:
        print(json.dumps(o, ensure_ascii=False)); return 0 if o['pass'] else 1
    print(f'CAMERA PLAN  {rel(p)}: {o["shots"]} shots')
    for x in o['fails']: print('  FAIL  ' + x)
    for x in o['warns']: print('  WARN  ' + x)
    for x in o['info']: print('  note  ' + x)
    print(f"RESULT  camera plan: {'PASS' if o['pass'] else 'FAIL'} ({o['shots']} shots, {len(o['fails'])} FAIL, {len(o['warns'])} WARN)" + ('' if o['used'] else '   (not used: this video has no camera plan)'))
    return 0 if o['pass'] else 1


# ---------------------------------------------------------------------------------------------- views, stats
def load_views():
    return json.load(open(VIEWS, encoding='utf-8'))['views'] if os.path.exists(VIEWS) else {}


def cmd_view(vid):
    V = load_views()
    if vid not in V:
        near = [k for k in V if vid in k][:8]
        print(f'no view "{vid}" in {rel(VIEWS)}' + (': did you mean ' + ', '.join(near) if near else '')); return 1
    c = V[vid]; T = Table()
    bank = pp.Bank(); e = bank.by_id.get(vid)
    if e:
        print(f"VIEW     {vid}   [{e['device']} · {pp.REV_SAYS[e['reverence']]}]\n   PICTURE  {e['picture']}")
    print(f"   CAMERA   {c['size']} · {c['angle']} angle · {c['lens']} mm · {c['move']} · {c['seconds'][0]} to {c['seconds'][1]} s   ->   {T.moves[c['move']]['recipe']}()")
    print(f"   WHY      {c['why']}")
    if c.get('first'): print(f"   FIRST    {c['first']}")
    if c.get('not'): print(f"   NOT      {c['not']}")
    return 0


def cmd_stats():
    T = Table(); V = load_views()
    print(f'WHEN TABLE  {rel(TABLE)}: {len(T.situations)} situations, {2 * len(T.situations)} choices, {sum(len((s.get("holy") or {})) for s in T.situations)} own rows for holy figures')
    for k in ('first', 'alt'):
        cnt = {}
        for s in T.situations:
            cnt[s[k]['move']] = cnt.get(s[k]['move'], 0) + 1
        print(f"  {'first choices' if k == 'first' else 'alternatives '}: " + ', '.join(f'{m} {c}' for m, c in sorted(cnt.items(), key=lambda x: -x[1])))
    used = set(s[k]['move'] for s in T.situations for k in ('first', 'alt'))
    print(f"  moves in the list: {len(T.moves)} ({sum(1 for m in T.moves.values() if not m['holy'])} never on a holy figure); used by a row: {len(used)}")
    print(f"  VIEWS  {rel(VIEWS)}: {len(V)} view pictures have a camera" if V else '  VIEWS  no _view_camera.json')
    return 0


def cmd_situations():
    T = Table()
    for s in T.situations:
        print(f"  {s['id']:<11} {s['name']:<32} first: {s['first']['size']}, {s['first']['move']}   ·   alt: {s['alt']['size']}, {s['alt']['move']}")
    return 0


# ---------------------------------------------------------------------------------------------- self-test
def self_test():
    ok = bad = 0

    def t(name, cond, why=''):
        nonlocal ok, bad
        if cond: ok += 1
        else:
            bad += 1; print(f'  FAIL  {name}' + (f'   ({why})' if why else ''))
    T = Table()
    P = T.problems()
    t('the table is whole: every situation has a first choice and an alternative with size, angle, lens, move, seconds, reason, and things not to do', not P, '; '.join(P[:4]))
    want = 'hook walks enters leaves arrives speaks listens decides refuses thing reveal miracle holy crowd danger grief death comparison time turn answer loop'.split()
    t('all 22 situations of the brief are there', [s['id'] for s in T.situations] == want, str([s['id'] for s in T.situations]))
    # agreement with the engine: every recipe named exists in the camera kit
    src = ''.join(open(os.path.join(ROOT, 'src', 'engine', 'camera', f), encoding='utf-8').read() for f in ('Recipes.ts', 'CameraStd.ts', 'Moves.ts'))
    miss = [m['recipe'] for m in T.moves.values() if not re.search(r'export (function|const) ' + re.escape(m['recipe']) + r'\b', src)]
    t('every move names a function that exists in src/engine/camera (Recipes.ts, CameraStd.ts, Moves.ts)', not miss, str(miss))
    lens = re.search(r'export const LENSES = \{([^}]*)\}', open(os.path.join(ROOT, 'src', 'engine', 'camera', 'Lens.ts'), encoding='utf-8').read())
    mm = set(int(x) for x in re.findall(r':\s*(\d+)', lens.group(1))) if lens else set()
    odd = sorted(set(c['lens'] for s in T.situations for c in [s['first'], s['alt']] + list((s.get('holy') or {}).values()) if c['lens'] not in mm))
    t('every lens is one of the named lenses of Lens.ts', bool(mm) and not odd, f'{odd} not in {sorted(mm)}')
    speed = re.search(r'CAM_SPEED = \{foot: ([\d.]+), crane: ([\d.]+), holy: ([\d.]+)\}', src)
    t('the holy speed limit printed by this tool is the one of CameraStd.ts (2.0)', bool(speed) and float(speed.group(3)) == 2.0, str(speed and speed.group(0)))
    # a pull-out or a push must be possible inside the speed limits: the way it goes at least (metres), over its shortest length
    def rush(c, holy):
        if c['move'] != 'pull out' or c['size'] not in ('WS', 'INSERT', 'FS'): return False
        h0, h1 = (0.5, 6.0) if c['size'] == 'WS' and c['seconds'][0] >= 6 else (3.4, 6.0) if c['size'] == 'WS' else (0.4, 3.4) if c['size'] == 'INSERT' else (3.4, 5.0)
        way = (h1 - h0) * c['lens'] / 36.0                        # the camera travels this far (a tall frame, 36 mm on the long side)
        return 1.42 * way / max(0.5, c['seconds'][0] - 1.0) > (2.0 if holy else 2.2) + 0.1
    hurry = [f"{s['id']}.{k}" for s in T.situations for k in ('first', 'alt') if rush(s[k], False)] + [f"{s['id']}.holy.{k}" for s in T.situations for k, c in (s.get('holy') or {}).items() if rush(c, True)]
    t('no pull-out of the table has to hurry past the speed limit (2.2 m/s on foot, 2.0 with a holy figure)', not hurry, str(hurry))
    # the guard, by construction: for EVERY situation the holy output has no violation
    leaks = []
    for s in T.situations:
        r = choose(T, 'Jesus', as_id=s['id'])
        for c in r['choices']:
            v = violations(T, c)
            if v: leaks.append(f"{s['id']}.{c['choice']}: {v[0]}")
    t('for every situation, a beat that names Christ gets only cameras with no forbidden move, angle or size', not leaks, '; '.join(leaks[:4]))
    raw = [f"{s['id']}.{k}" for s in T.situations for k in ('first', 'alt') if violations(T, s[k])]
    t('the guard has work to do: some ordinary rows are NOT allowed on a holy figure (crowd from above, handheld danger, grief from above)', {'crowd.first', 'danger.alt', 'grief.alt'} <= set(raw), str(raw))
    # the flags LEFT OUT: the reviewer's lines from stage 4 (a holy person told without a listed name)
    lk = []
    for ln in pp.REVIEW_HOLY:
        for sid in ('crowd', 'danger', 'grief', 'hook', None):
            r = choose(T, ln, as_id=sid)
            if not r['holy'] or any(violations(T, c) for c in r['choices']):
                lk.append(f'{ln[:24]} [{sid}]')
    t(f'{len(pp.REVIEW_HOLY)} lines about a holy person with no listed name (he, his mother, the Baptizer), NO flag: treated as holy, no forbidden camera in 5 situations each', not lk, '; '.join(lk[:5]))
    for ln in ['He rose.', 'She said yes.', 'The King of kings entered the city', 'the Lamb stood', 'They saw him on the shore', 'the teacher sat down', 'His mother wept']:
        r = choose(T, ln, as_id='crowd')
        t(f'no flag: "{ln}" in a crowd is level, not from above', r['holy'] and r['choices'][0]['angle'] != 'high' and not any(violations(T, c) for c in r['choices']), f"{r['holy_kind']} {r['choices'][0]['angle']}")
    r = choose(T, 'The crowd pressed in on every side', ordinary=True, as_id='crowd')
    t('--ordinary on a beat with no holy name: the high angle on the crowd is offered', not r['holy'] and r['choices'][0]['angle'] == 'high')
    r = choose(T, 'The crowd pressed in on Jesus', ordinary=True, as_id='crowd')
    t('--ordinary NEVER clears a holy name', r['holy'] and r['holy_kind'] == 'named' and r['choices'][0]['angle'] != 'high')
    r = choose(T, 'A baker carried bread to the market', as_id='danger')
    t('a beat with an ordinary noun and no pronoun is not CALLED holy, but its shaking camera is held back until somebody says --ordinary', not r['holy'] and r['holy_kind'] == 'unsaid' and not any(violations(T, c) for c in r['choices']), r['holy_kind'])
    r = choose(T, 'A baker carried bread to the market', ordinary=True, as_id='danger')
    t('...and with --ordinary the table gives it', any(c['move'] == 'handheld' for c in r['choices']))
    r = choose(T, 'A baker carried bread to the market', holy_flag=True, as_id='danger')
    t('--holy alone makes every choice safe', r['holy'] and not any(violations(T, c) for c in r['choices']))
    r = choose(T, 'Jesus said to her, your sins are forgiven')
    t('a holy figure who speaks gets the reverent rows (hold or a slow push, level or low, 65 mm)', r['situation'] == 'holy' and r['choices'][0]['move'] == 'hold' and r['choices'][0]['angle'] in ('low', 'eye'), r['situation'])
    # the situations are found from plain beats
    for ln, sid in [('A young man walks down the hallway', 'walks'), ('The soldiers arrested the old baker', 'danger'), ('The widow wept bitterly at the grave', 'grief'), ('Thousands gathered on the hillside', 'crowd'),
                    ('The silver coin lay in the fisherman\'s hand', 'thing'), ('Forty years passed', 'time'), ('The merchant refused to bow', 'refuses'), ('The traveller reached the city gate at last', 'arrives')]:
        r = choose(T, ln, ordinary=True)
        t(f'"{ln}" is found as: {sid}', r['situation'] == sid or sid in r['also'], f"{r['situation']} also {r['also']}")
    r = choose(T, 'xyzzy', ordinary=True)
    t('a beat with no known word says so and names the way out (--as)', any('NO SITUATION' in x for x in r['notes']))
    r = choose(T, 'A man sat', ordinary=True, walks=True)
    t('--walks gives the follow', r['situation'] == 'walks' and r['choices'][0]['move'] == 'follow behind' and r['choices'][0]['recipe'] == 'followWalker')
    t('--n 1 gives only the first choice', len(choose(T, 'A man walks', ordinary=True, n=1)['choices']) == 1)
    # check: plans
    good = {'shots': [
        {'id': 's1', 'beat': 'A young servant walks down the hallway to the last door.', 'holy': 'none', 'size': 'FS', 'angle': 'eye', 'lens': 35, 'move': 'follow behind', 'seconds': 6.5, 'why': 'We go with him and do not know what waits.'},
        {'id': 's2', 'beat': 'The key in the servant\'s hand.', 'holy': 'none', 'size': 'INSERT', 'angle': 'eye', 'lens': 85, 'move': 'rack focus', 'seconds': 2, 'why': 'Whose key it is, and that it matters.'},
        {'id': 's3', 'beat': 'Jesus said: the door is open.', 'size': 'MCU', 'angle': 'low', 'lens': 65, 'move': 'hold', 'seconds': 4, 'why': 'Nothing moves but His words.'},
        {'id': 's4', 'beat': 'The whole courtyard, full of people, was waiting.', 'holy': 'none', 'size': 'WS', 'angle': 'eye', 'lens': 35, 'move': 'pull out', 'seconds': 5, 'why': 'The key was a part: the whole is the feast.'}]}
    o = check_plan(good, T)
    t('check: a good plan passes', o['pass'] and not o['fails'], str(o['fails']))

    def one(**kw):
        s = dict(good['shots'][0]); s.update(kw); return check_plan({'shots': [s]}, T)
    o = one(why='nice')
    t('check: a move with no reason FAILS', not o['pass'] and any('REASON' in x for x in o['fails']))
    o = one(beat='Jesus walks down the hallway.', holy=None, angle='high')
    t('check: a high angle on a shot that names Christ FAILS', any(x.startswith('HOLY ') and 'high angle' in x for x in o['fails']), str(o['fails']))
    o = one(beat='Jesus speaks.', holy='none', move='punch in')
    t('check: "holy": "none" never clears a holy name (a punch-in on Christ FAILS)', any(x.startswith('HOLY ') for x in o['fails']), str(o['fails']))
    s = dict(good['shots'][0]); s.pop('holy'); s['beat'] = 'He walks down the hallway.'; s['move'] = 'whip pan'
    o = check_plan({'shots': [s]}, T)
    t('check: a whip on "He ..." with nothing said about who he is FAILS and asks', any(x.startswith('HOLY?') and 'nobody has said' in x for x in o['fails']), str(o['fails']))
    s2 = dict(s); s2['holy'] = 'none'
    o = check_plan({'shots': [s2]}, T)
    t('check: the same shot with "holy": "none" passes the guard', not any(x.startswith('HOLY') for x in o['fails']), str(o['fails']))
    s3 = dict(good['shots'][1]); s3['holy'] = 'the three young men'; s3['move'] = 'handheld'
    o = check_plan({'shots': [s3]}, T)
    t('check: the shot\'s own `holy` names someone the word lists do not know: handheld FAILS', any(x.startswith('HOLY ') and 'handheld' in x for x in o['fails']), str(o['fails']))
    o = one(move='fly through')
    t('check: an unknown move word FAILS and lists the words', any('WORD' in x and 'follow behind' in x for x in o['fails']))
    o = one(beat='Jesus speaks.', holy=None, move='slow push in', seconds=0.6)
    t('check: a push of 0.6 s on a holy figure FAILS as a punch-in', any('punch-in' in x for x in o['fails']), str(o['fails']))
    many = {'shots': [dict(good['shots'][0], id=f'p{i}', move='slow push in', size='MCU', why=f'reason number {i} for this push in the story') for i in range(6)]}
    o = check_plan(many, T)
    t('check: one move on every shot WARNS (over 40 %) and names the repeats', o['pass'] and any('ONE MOVE' in x for x in o['warns']) and any('REPEAT' in x for x in o['warns']), str(o['warns'][:3]))
    still = {'shots': [dict(good['shots'][0], id=f'h{i}', move='hold', why=f'held frame reason number {i} is here') for i in range(5)]}
    o = check_plan(still, T)
    t('check: more than half of the shots standing still WARNS', any('STILL' in x for x in o['warns']), str(o['warns']))
    o = one(beat='A servant sits at the table.', move='follow lead')
    t('check: a follow where nobody walks WARNS', any('FOLLOW' in x for x in o['warns']), str(o['warns']))
    o = check_plan({'shots': []}, T)
    t('check: an empty plan is "not used" and does not pass', not o['used'] and not o['pass'])
    o = check_plan(TEMPLATE, T)
    t('check: the printed template is itself a passing plan', o['pass'], str(o['fails']))
    # ---- the reviewer's attacks (2026-12-25): each of these got through, or crashed, before the repair
    LEAKED = ['the lord sleeps in the storm', 'the psalmist looks up', 'Yeshua walks on', 'the deacon is stoned', 'the fourth man in the fire', 'the child in the temple', 'the condemned man carries the beam',
              'the man on the middle cross', 'the crucified man', 'a body wrapped in linen', 'two men in white', 'then the Judge sits', 'the dreamer is lowered into the pit', 'the boy with the sling', 'the young king',
              'the woman clothed with the sun', 'the mother of the child', 'the family flees to Egypt', 'and the Boy sits among the teachers', 'the sower goes out', 'I am the true vine', 'the Bread of life', 'the Anointed', 'the thief looks at the middle cross']
    lk = [f'{ln} [{sid}]' for ln in LEAKED for sid in T.by_id for r in [choose(T, ln, as_id=sid)] if not r['holy'] or any(violations(T, c) for c in r['choices'])]
    t(f'{len(LEAKED)} more lines about a holy person with no listed name, NO flag, in all {len(T.by_id)} situations: held as holy, no forbidden camera', not lk, '; '.join(lk[:5]))
    HIDDEN = ['the tentmaker writes a letter', 'the cupbearer weeps for the city', 'the newborn sleeps in the feed trough', 'three travellers at the oaks', 'a wrestler at the ford', 'a wounded hand on the table', 'the one who sat on the throne',
              'the runaway in the belly of the fish', 'a slave interprets the dream', 'a doctor writes the story of the church', 'the scribe with the scroll', 'an army of light above the hill']
    lk = [f'{ln} [{sid}]' for ln in HIDDEN for sid in T.by_id if any(violations(T, c) for c in choose(T, ln, as_id=sid)['choices'])]
    t(f'{len(HIDDEN)} lines that hide a holy person so well that no list knows him, NO flag: still no forbidden camera in any situation', not lk, '; '.join(lk[:5]))
    o = one(beat='A tentmaker writes a letter.', holy=None, angle='high')
    t('check: a high angle in a row that says nothing about who is there FAILS and asks', any(x.startswith('HOLY?') and 'does not say who' in x for x in o['fails']), str(o['fails']))
    J = dict(beat='Jesus stands on the road.', holy=None, move='hold', angle='eye', seconds=3)
    for name, kw in [('only in the reason', dict(beat='A man stands on the road.', angle='high', why='From above, Jesus is small and alone here.')), ('only in the id', dict(id='jesus_high', beat='A man stands.', angle='high')),
                     ('only in a `subject` field', dict(subject='Jesus', beat='A man stands.', angle='high')), ('roll 8', dict(J, roll=8)), ('elev 35', dict(J, elev=35)), ('speed 3.4', dict(J, speed=3.4)),
                     ('an arc of 30 degrees', dict(J, move='arc', degrees=30)), ('shake handheld', dict(J, shake='handheld')), ('a pan of 0.3 s', dict(J, move='pan with', seconds=0.3)), ('a tilt of 0.3 s', dict(J, move='tilt up', seconds=0.3)),
                     ('a follow of 0.9 s', dict(J, beat='Jesus walks.', move='follow behind', seconds=0.9)), ('a doorway in 0.3 s', dict(J, move='enter by a doorway', seconds=0.3)), ('a 24 mm lens at His face', dict(J, size='CU', lens=24))]:
        o = one(**{**dict(holy='none'), **kw})
        t(f'check: a holy name or a forbidden camera, {name}: FAILS', any(x.startswith('HOLY ') for x in o['fails']), str(o['fails']))
    for name, row_, word in [('seconds as text', dict(seconds='0.5'), 'SECONDS'), ('seconds as an empty list', dict(seconds=[]), 'SECONDS'), ('negative seconds', dict(seconds=-3), 'SECONDS'), ('a move that is a list', dict(move=['hold']), 'WORD'),
                             ('a size that is a group', dict(size={'a': 1}), 'WORD'), ('a lens of 500', dict(lens=500), 'LENS'), ('a beat that is a number', dict(beat=5, why=''), 'REASON')]:
        try:
            o = one(**row_); t(f'check: {name}: a plain FAIL, no crash', any(x.startswith(word) for x in o['fails']), str(o['fails']))
        except Exception as e:
            t(f'check: {name}: a plain FAIL, no crash', False, f'{type(e).__name__}: {e}')
    o = check_plan({'shots': ['x', good['shots'][0]]}, T)
    t('check: a row that is not a row FAILS in plain words, and the next row is still read', any(x.startswith('ROW') for x in o['fails']) and len(o['rows']) == 2)
    import contextlib, io
    with contextlib.redirect_stdout(io.StringIO()):
        codes = [cmd_check('docs/no_such_video/camera_plan.json'), cmd_check('no_such_video'), cmd_check('no_such_video', True), cmd_check('nicholas')]
    t('check: a wrong file or video name FAILS; a real video without a plan is "not used"', codes == [1, 1, 1, 0], str(codes))
    ts = open(RECIPES, encoding='utf-8').read(); m = re.search(r'HOLY_NAME_LIST = `([^`]*)`', ts)
    t('the holy names in Recipes.ts are the same list as in picture_pick.py', bool(m) and set(m.group(1).split()) == pp.HOLY_NAMES, str(sorted(set((m.group(1) if m else '').split()) ^ pp.HOLY_NAMES)[:6]))
    # the views
    V = load_views()
    if V:
        bank = pp.Bank(); views = [e for e in bank.entries if e['kind'] == 'view']
        t(f'every one of the {len(views)} view pictures of the bank has a camera, and no camera is for a picture that is not there', set(V) == set(e['id'] for e in views), f"missing {sorted(set(e['id'] for e in views) - set(V))[:3]} extra {sorted(set(V) - set(e['id'] for e in views))[:3]}")
        badv = [k for k, c in V.items() if c.get('size') not in T.sizes or c.get('angle') not in T.angles or c.get('move') not in T.moves or not (18 <= c.get('lens', 0) <= 135) or len(c.get('why', '')) < 30 or len(c.get('seconds', [])) != 2]
        t('every view camera uses the table\'s own words and gives a reason', not badv, str(badv[:4]))
        hv = [k for k, c in V.items() if bank.by_id.get(k, {}).get('reverence') == 'holy' and violations(T, c)]
        t('no view that is fine with holy figures has a forbidden camera', not hv, str(hv[:4]))
        fast = [k for k, c in V.items() if rush(c, bank.by_id.get(k, {}).get('reverence') == 'holy')]
        t('no pull-out of a view has to hurry past the speed limit', not fast, str(fast))
        top = [k for k, c in V.items() if bank.by_id.get(k, {}).get('device') == 'top' and (c['move'] != 'hold' or c['angle'] != 'overhead')]
        t('the three views from straight above are held, and marked overhead (never offered for a holy figure by the bank)', not top, str(top))
    else:
        t('docs/ideas/picture_bank/_view_camera.json exists', False)
    print(f"camera_pick --self-test: {'PASS' if not bad else 'FAIL'}: {ok} checks passed, {bad} failed · {len(T.situations)} situations, {len(V)} views")
    return 0 if not bad else 1


SEQ_MD = os.path.join(ROOT, 'docs', 'ideas', 'CAMERA_SEQUENCES.md')
SEQ_HEAD = """# Camera sequences: the named patterns of three to five shots

This page is MADE from `docs/ideas/camera_sequences.json` by `python tools/camera_pick.py sequences --md`. Change the data, never the page.
How to use a pattern: skill shot-design, `references/SEQUENCES.md`. Where each comes from, with sources:
`docs/research/CAMERA_2027/raw/B1_camera_craft.md`, lines 300 to 392.
"""


def cmd_sequences(a):
    """python tools/camera_pick.py sequences [--md]: the named patterns (data: docs/ideas/camera_sequences.json)"""
    import cine_lib as cl
    lib = cl.load_sequences()
    out = [SEQ_HEAD]
    for n, q in enumerate(lib['sequences'], 1):
        out.append(f"\n## {n}. {q['name']} (`{q['id']}`){' · a spare' if q.get('spare') else ''}\n")
        out.append(f"**Use it when:** {q['feel']}  \n**Total:** about {q['total']:g} s · **strongest camera:** {q['cam']:g} of 10 · **situations:** {', '.join(q['situations'])}\n")
        out.append('| # | Size | Height | Move | Seconds | What is in it |\n|---|---|---|---|---|---|')
        for k, s in enumerate(q['shots'], 1):
            extra = ''.join(f" ({t})" for t in ([s['tag']] if s.get('tag') else []) + ([f"framed like shot {s['same_as']}"] if s.get('same_as') else []) + (['no holy figure in this frame'] if s.get('no_holy') else []))
            out.append(f"| {k} | {s['size']} | {s['angle']} | {s['move']} | {s['seconds']:g} | {s['what']}{extra} |")
        out.append(f"\n**Check:** {q['check']}  \n**Holy figure:** {q['holy_note']}  \n**From:** {q['from']}")
    text = '\n'.join(out) + '\n'
    if '--md' in a:
        with open(SEQ_MD, 'w', encoding='utf-8', newline='\n') as f:
            f.write(text)
        print('written: ' + os.path.relpath(SEQ_MD, ROOT)); return 0
    for q in lib['sequences']:
        print(f"{q['id'].ljust(26)} {q['name'].ljust(30)} {len(q['shots'])} shots, {q['total']:g} s   {q['feel'][:90]}")
    print("\nThe full page: docs/ideas/CAMERA_SEQUENCES.md")
    return 0


def cmd_plan(a):
    """python tools/camera_pick.py plan <video> [--force] [--print] [--log]: the whole camera plan, drafted from the beat sheet"""
    import datetime
    import cine_lib as cl
    vids = [x for x in a if not x.startswith('--')]
    if not vids:
        print('say the video: python tools/camera_pick.py plan <video>   (it reads docs/<video>/beats.md)'); return 2
    v = vids[0]
    out = os.path.join(ROOT, 'docs', v, 'camera_plan.json')
    keys = {}
    cj = os.path.join(ROOT, 'docs', v, 'clarity.json')
    if os.path.exists(cj):
        try:
            sh = json.load(open(cj, encoding='utf-8'))
            keys = {k: 1 for k in list((sh.get('names') or {}).keys()) + list((sh.get('terms') or {}).keys())}
        except Exception:
            pass
    plan = cl.draft_plan(v, sys.modules[__name__], keys)
    rows = plan['shots']
    print(f"CAMERA PLAN (draft): {v} · {len(rows)} shots · {plan['length']} s · from docs/{v}/beats.md")
    print('  ' + 'id'.ljust(7) + 'at'.rjust(6) + '  s   ' + 'size'.ljust(7) + 'angle'.ljust(8) + 'move'.ljust(19) + 'story cam  ' + 'seq / key')
    for r in rows:
        print('  ' + str(r['id']).ljust(7) + f"{r['at']:6.1f} {r['seconds']:4.1f}  " + r['size'].ljust(7) + r['angle'].ljust(8) + r['move'].ljust(19) + f"{r['story']:4.1f} {r['cam']:4.1f}  "
              + (r.get('seq', '') + (' #' + str(r['seq_shot']) if r.get('seq') else '')) + ('  KEY: ' + str(r['key']) if r.get('key') else '') + ('  [' + r['tag'] + ']' if r.get('tag') else '')
              + ('  holy: ' + r['holy'] if r.get('holy') not in (None, 'none') else ''))
    print()
    print(cl.energy_graph(rows))
    mv = {}
    for r in rows:
        mv[r['move']] = mv.get(r['move'], 0) + r['seconds']
    tot = sum(mv.values()) or 1
    print('\n  time by move: ' + ' · '.join(f"{k} {100 * x / tot:.0f} %" for k, x in sorted(mv.items(), key=lambda kv: -kv[1])))
    print('  heights: ' + ' · '.join(f"{k} {sum(1 for r in rows if r['angle'] == k)}" for k in sorted({r['angle'] for r in rows})) + '   sizes: ' + ' · '.join(f"{k} {sum(1 for r in rows if r['size'] == k)}" for k in ('EWS', 'WS', 'FS', 'MS', 'MCU', 'CU', 'INSERT') if any(r['size'] == k for r in rows)))
    for q in plan['sequences']:
        print(f"  SEQUENCE {q['name']} ({q['from']} to {q['to']}){' (a weak fit: look at it)' if q['weak_fit'] else ''}\n     check: {q['check']}\n     holy: {q['holy']}")
    for n in plan['notes']:
        print('  NOTE ' + n)
    borrowed = sum(1 for r in rows if r.get('why_from'))
    print(f"\n  {borrowed} of {len(rows)} reasons are borrowed (from the table, the planner or the sequence). Rewrite each in the story's own words and delete `why_from`.")
    print('  HONEST: this is a first draft from WORDS. It has not seen one picture. Story energy is counted from words: correct `story` where it is wrong.')
    if '--print' in a:
        return 0
    if os.path.exists(out) and '--force' not in a:
        print(f"\n  NOT WRITTEN: docs/{v}/camera_plan.json exists already. Add --force to replace it (the old one is kept as camera_plan.old.json)."); return 1
    if os.path.exists(out):
        os.replace(out, out.replace('.json', '.old.json'))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(plan, f, ensure_ascii=False, indent=1)
    print(f"\n  written: docs/{v}/camera_plan.json\n  next: python tools/camera_pick.py check {v}   then   python tools/qa_cine.py plan {v}")
    if '--log' in a:
        pk = next((r for r in rows if r.get('tag') == 'peak'), None)
        cl.log_plan(v, datetime.date.today().isoformat(), [q['id'] for q in plan['sequences']], f"{pk['cam']:.0f} at {pk['at']:.0f} s" if pk else '?')
    return 0


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return 0
    if a[0] == '--self-test':
        return self_test()
    if a[0] == 'stats':
        return cmd_stats()
    if a[0] == 'situations':
        return cmd_situations()
    if a[0] == 'view' and len(a) > 1:
        return cmd_view(a[1])
    if a[0] == 'check':
        if '--template' in a:
            print(json.dumps(TEMPLATE, ensure_ascii=False, indent=1)); return 0
        if len(a) < 2:
            print('give a plan file or a video name'); return 2
        return cmd_check(a[1], '--json' in a)
    if a[0] == 'plan':
        return cmd_plan(a[1:])
    if a[0] == 'sequences':
        return cmd_sequences(a[1:])
    if a[0] == 'for' and len(a) > 1:
        o = {'line': a[1], 'holy': '--holy' in a, 'ordinary': '--ordinary' in a, 'walks': '--walks' in a, 'json': '--json' in a, 'n': 2, 'as': None}
        for k, key in (('--n', 'n'), ('--as', 'as')):
            if k in a and a.index(k) + 1 < len(a):
                val = a[a.index(k) + 1]
                if key == 'n' and val not in ('1', '2'):
                    print('--n is 1 (only the first choice) or 2 (with the alternative)'); return 2
                o[key] = int(val) if key == 'n' else val
            elif k in a:
                print(f'{k} needs a word after it'); return 2
        if not o['line'].strip() or o['line'].startswith('--'):
            print('say the beat first: python tools/camera_pick.py for "<what happens>"'); return 2
        return cmd_for(o)
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main())
