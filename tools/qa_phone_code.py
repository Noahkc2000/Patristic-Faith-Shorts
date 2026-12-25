#!/usr/bin/env python3
"""THE PHONE CHECK BEFORE ANYTHING IS RENDERED: reads a video's CODE (2026-12-24, phone truth, round 3; skill phone-screen).

  python tools/qa_phone_code.py src/<video>            every .tsx file of the video (not its test sheets and thumbnails)
  python tools/qa_phone_code.py src/<video>/X.tsx      one file (constants are still looked up in its folder)
  python tools/qa_phone_code.py src/<video> --say      also list every text it placed and every one it could not
  python tools/qa_phone_code.py src/<video> --probe out/qa/<Comp>_probe.json    compare its boxes with the real ones
  python tools/qa_phone_code.py --self-test

Why: the question under YouTube's search icon, a caption line that runs under the buttons and words the probe never
reported were each found on a finished render. All three stand in the code before the first frame is drawn. It reads:
  HEADLINE   <HookHeadline top size lines>: where its first lines really land
  CAPTIONS   <LampCaptions>, <Captions>: the line held to 760 px (`maxChars={9} fitWidth={760}`)
  WORDS      <Label>, <KeyWord>: place and size against the same cover shapes tools/qa_phone.py uses
  REPORTS    words drawn outside the words kit: the probe cannot report them, so the phone check has to read them off the
             picture (that is what happened with Goliath)
A number it cannot work out (a place that follows a head, a value from another module) is counted as NOT READ, never as a
pass. Verse cards and the kit's diagrams are named and counted as NOT CHECKED: how tall they are is only known when they are drawn. It does not see the picture: tools/qa_phone.py on the draft stays the check that decides.
"""
import argparse, ast, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from phone import geometry as G, checks

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = os.path.join(ROOT, 'assets', 'fonts', 'Montserrat-VF.ttf')
CAP, LINE = 0.7, 1.22                       # Montserrat: capitals and a line, as shares of the letter size
_fonts = {}
# kit parts whose words get their place from the text itself while it is drawn (a verse is cut and broken into lines by the words that are lit)
UNSEEN = ('VerseCard', 'Ledger', 'FamilyTree', 'Compare', 'TimeLine', 'MapCallout')
KIT = r'(import[^;]*?\{)([^}]*)(\}[^;]*?from\s*[\'"][^\'"]*WordsKit[\'"])'


def text_w(text, size, weight):
    """Width of a line in the real caption font, px."""
    from PIL import ImageFont
    if weight not in _fonts:
        try: f = ImageFont.truetype(FONT, 200); f.set_variation_by_axes([weight])
        except Exception: f = None
        _fonts[weight] = f
    f = _fonts[weight]
    return (f.getlength(text) if f else 0.74 * 200 * len(text)) * size / 200


# ------------------------------------------------------------------ reading the code ------------------------------------------------------------------
def blank_comments(s):
    """Comments become spaces (line numbers stay). A // inside a string or a web address is left alone."""
    out, i, n = list(s), 0, len(s); q = None
    while i < n:
        c = s[i]
        if q:
            if c == '\\': i += 2; continue
            if c == q or (c == '\n' and q != '`'): q = None
        elif c in '\'"`' and not (c == "'" and i and s[i - 1].isalnum()): q = c
        elif s.startswith('/*', i):
            j = s.find('*/', i); j = n if j < 0 else j + 2
            for k in range(i, j):
                if out[k] != '\n': out[k] = ' '
            i = j; continue
        elif s.startswith('//', i) and (i == 0 or s[i - 1] != ':'):
            while i < n and s[i] != '\n': out[i] = ' '; i += 1
            continue
        i += 1
    return ''.join(out)


def skip(s, i):
    """The index after the quoted text or bracket that opens at i."""
    c = s[i]
    if c in '\'"`':
        j = i + 1
        while j < len(s) and s[j] != c: j += 2 if s[j] == '\\' else 1
        return j + 1
    pair = {'{': '}', '(': ')', '[': ']'}[c]; j = i + 1
    while j < len(s) and s[j] != pair: j = skip(s, j) if s[j] in '\'"`{([' else j + 1
    return j + 1


def tags(s, name):
    """[(position, {prop: raw value}, has a {...spread})] of every <name ...> in the code."""
    out = []
    for m in re.finditer(r'<' + re.escape(name) + r'(?=[\s/>])', s):
        i, props, spread = m.end(), {}, False
        while i < len(s) and s[i] != '>':
            if s[i] == '{': j = skip(s, i); spread = spread or s[i + 1:j].lstrip().startswith('...'); i = j; continue
            a = re.match(r'([A-Za-z_][\w-]*)\s*(=\s*)?', s[i:])
            if not a: i += 1; continue
            i += a.end()
            if not a.group(2): props[a.group(1)] = 'true'; continue
            if i < len(s) and s[i] in '\'"{': j = skip(s, i); raw = s[i:j]; props[a.group(1)] = raw[1:-1].strip() if raw[0] == '{' else raw; i = j
        out.append((m.start(), props, spread))
    return out


class Consts:
    """The plain numbers a video's files name (`const HOOK_TOP = 260, GUESS_Y = 505`), by file. A name given two different
    values in one file, or in two files when the asking file has none, is not guessed at."""
    def __init__(self, files):
        self.by = {}
        for p, s in files.items():
            d = {}
            for m in re.finditer(r'\bconst\s+', s):
                i = m.end()
                while True:
                    a = re.match(r'\s*([A-Za-z_]\w*)\s*(?::[^=,;\n]+)?=(?!=|>)\s*', s[i:])
                    if not a: break
                    i += a.end(); j = i
                    while j < len(s) and s[j] not in ',;\n': j = skip(s, j) if s[j] in '\'"`{([' else j + 1
                    d.setdefault(a.group(1), set()).add(s[i:j].strip()); i = j + 1
                    if j >= len(s) or s[j] != ',': break
            self.by[p] = d

    def number(self, raw, path, depth=0):
        if raw is None or depth > 6: return None
        raw = re.sub(r'\bas const\b', '', raw).strip()
        try: node = ast.parse(raw, mode='eval').body
        except (SyntaxError, ValueError): return None
        def ev(q):
            if isinstance(q, ast.Constant): return float(q.value) if isinstance(q.value, (int, float)) and not isinstance(q.value, bool) else None
            if isinstance(q, ast.UnaryOp) and isinstance(q.op, ast.USub): v = ev(q.operand); return None if v is None else -v
            if isinstance(q, ast.BinOp):
                a, b = ev(q.left), ev(q.right)
                if a is None or b is None: return None
                return a + b if isinstance(q.op, ast.Add) else a - b if isinstance(q.op, ast.Sub) else a * b if isinstance(q.op, ast.Mult) else a / b if isinstance(q.op, ast.Div) and b else None
            if isinstance(q, ast.Name):
                own = self.by.get(path, {}).get(q.id)
                if own is not None: return self.number(next(iter(own)), path, depth + 1) if len(own) == 1 else None
                have = [(p, d[q.id]) for p, d in self.by.items() if q.id in d]
                return self.number(next(iter(have[0][1])), have[0][0], depth + 1) if len(have) == 1 and len(have[0][1]) == 1 else None
            return None
        return ev(node)


def word(raw):
    """The text of a prop when it is plain text: 'x', "x", {`x`} with nothing put in."""
    if raw and len(raw) >= 2 and raw[0] in '\'"`' and raw[-1] == raw[0] and '${' not in raw and raw[0] not in raw[1:-1]: return raw[1:-1].replace('&nbsp;', ' ')
    return None


# ------------------------------------------------------------------ where a text lands ------------------------------------------------------------------
def label_box(text, x, y, size, anchor):
    w, h = text_w(text, size, 800), LINE * size
    return [x - (w / 2 if anchor == 'middle' else w if anchor == 'end' else 0), y - h / 2, w, h]


def key_box(text, x, y, size):
    text = text.upper(); fit = min(size, int((0.85 * 1080 - 44 - 40) / (0.74 * max(1, len(text))))); size = max(86, fit)      # WordsKit KeyWord; 86 = fontFor('key')
    w, h = text_w(text, size, 900) + len(text), LINE * size; return [x - w / 2, y - h / 2, w, h], size


def headline_boxes(lines, keys, top, size):
    """One box a line, laid out as src/engine/HookHeadline.tsx does: centred on x 490, each line shrunk to 860 px by its own guess of the width."""
    out, y = [], top; plain = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
    for ln in lines:
        ws = [(w.upper(), 1.22 if any(plain(k) == plain(w) for k in keys) else 1.0) for w in ln.split()]
        est = sum(len(w) * k for w, k in ws) * size * 0.78 + (len(ws) - 1) * 24; fit = min(1.0, 860 / max(1.0, est))
        szs = [round(size * fit * k) for _, k in ws]; w = sum(text_w(t, z, 900) + len(t) for (t, _), z in zip(ws, szs)) + 24 * (len(ws) - 1); h = 1.05 * max(szs)
        out.append((ln, [490 - w / 2, y, w, h], min(szs))); y += h + 4
    return out


def judge(box, cap, role):
    """[(level, what)] for one text: the same shapes and floors as tools/qa_phone.py."""
    out, lose = [], checks.lose_px(cap); hits = checks.zone_hits(box, 'iphones')
    deep = [(n, d) for n, d, _ in hits if d >= lose]; some = [(n, d) for n, d, _ in hits if d < lose]
    if deep: out.append(('FAIL', f'about {deep[0][1]:.0f} px of it is under {deep[0][0]}'))
    elif some: out.append(('WARN', f'it touches {some[0][0]}'))
    else:
        w = [(n, d) for n, d, _ in checks.zone_hits(box, 'worst') if d >= lose]
        if w: out.append(('WARN', f'about {w[0][1]:.0f} px of it is under {w[0][0]} in the worst case only'))
    least, build, _ = checks.cap_floor(role)
    if cap < least - 0.5: out.append(('FAIL', f'its capitals are {cap:.0f} px; the least for a {role} is {least:.0f}, build to {build:.0f}'))
    elif cap < build - 0.5: out.append(('WARN', f'its capitals are {cap:.0f} px; build to {build:.0f} or more'))
    return out


# ------------------------------------------------------------------ the check ------------------------------------------------------------------
class Out:
    def __init__(self, quiet=False): self.rows, self.placed, self.unread, self.unseen, self.quiet = [], [], [], [], quiet
    def add(self, level, kind, where, msg): self.rows.append((level, kind, where, msg)); self.quiet or print(f'{level}  {kind:<9}{where}  {msg}', flush=True)
    def has(self, level, kind, *need): return any(r[0] == level and r[1] == kind and all(n in r[2] + ' ' + r[3] for n in need) for r in self.rows)


def from_kit(s, name):
    """Is <name> in this file the words kit's own? (Goliath has a Label of its own.)"""
    return bool(re.search(r'import[^;]*?\{[^}]*\b' + name + r'\b[^}]*\}[^;]*?from\s*[\'"][^\'"]*WordsKit[\'"]', s))


def own_names(s):
    """`import {Label as L} from WordsKit`: read <L ...> as the <Label ...> it is."""
    for m in re.finditer(KIT, s):
        for name, other in re.findall(r'\b(\w+)\s+as\s+(\w+)', m.group(2)): s = re.sub(r'<' + other + r'\b', '<' + name, s)
    return s


def check_code(files, look=None, quiet=False):
    """files = {path: code} to check; look = {path: code} the constants may come from (the whole folder)."""
    files = {p: own_names(blank_comments(s)) for p, s in files.items()}; C = Consts({**{p: blank_comments(s) for p, s in (look or {}).items()}, **files}); o = Out(quiet); b = G.build_to()
    for p, s in files.items():
        at = lambda pos: f'{os.path.basename(p)}:{s.count(chr(10), 0, pos) + 1}'
        num = lambda props, k, dflt: dflt if k not in props else C.number(props[k], p)
        for pos, q, spread in tags(s, 'HookHeadline'):
            lines = re.findall(r'\'((?:[^\'\\]|\\.)*)\'|"((?:[^"\\]|\\.)*)"', q.get('lines', '')); lines = [(x or y).replace("\\'", "'") for x, y in lines]
            keys = [x or y for x, y in re.findall(r'\'([^\']*)\'|"([^"]*)"', q.get('keyWords', ''))]; top, size = num(q, 'top', 500.0), num(q, 'size', 104.0)
            rest = re.sub(r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\"", '', q.get('lines', ''))      # [FIRST, 'SECOND'] or a choice of two lists: the plain lines alone would be put in the wrong place
            if top is None or size is None or not lines or spread or re.search(r'\w', rest): o.unread.append((at(pos), 'HookHeadline')); continue
            for i, (ln, box, sz) in enumerate(headline_boxes(lines, keys, top, size)):
                o.placed.append((at(pos), 'headline', ln, box, CAP * sz))
                for level, what in judge(box, CAP * sz, 'headline'): o.add(level, 'HEADLINE', at(pos), f'"{ln}": {what}' + (f'. Give the headline top={{{b["top_row"]}}} or lower down' if box[1] < b['top_row'] else ''))
        for name in ('LampCaptions', 'Captions'):
            for pos, q, spread in tags(s, name):
                fw, mc, raw = num(q, 'fitWidth', None), num(q, 'maxChars', None), q.get('options', '')
                ref = raw if raw.startswith('{') else None
                if name == 'Captions' and raw and ref is None:           # options={CAPTIONS}: the object that name stands for
                    for d in [C.by.get(p, {})] + [d for f, d in C.by.items() if f != p]:
                        if len(d.get(raw, ())) == 1: ref = next(iter(d[raw])); break
                if ref:
                    m = re.search(r'fitWidth\s*:\s*([^,}]+)', ref); fw = C.number(m.group(1), p) if m else fw
                    m = re.search(r'maxChars\s*:\s*([^,}]+)', ref); mc = C.number(m.group(1), p) if m else mc
                given = 'fitWidth' in q or 'fitWidth' in (ref or '')
                if spread or (name == 'Captions' and raw and ref is None) or (given and fw is None): o.unread.append((at(pos), name + ' line width')); continue
                if fw is None or fw > b['cap_w']:
                    o.add('WARN', 'CAPTIONS', at(pos), f'<{name}> lets a line grow to {"880" if fw is None else f"{fw:.0f}"} px, and the last letters of a long line go under the buttons: give it maxChars={{9}} fitWidth={{{b["cap_w"]}}}')
                elif mc is not None and mc > 9 or mc is None and name == 'LampCaptions':
                    o.add('WARN', 'CAPTIONS', at(pos), f'<{name}> holds the line to {fw:.0f} px but packs up to {12 if mc is None else mc:.0f} letters into it, so long lines are shrunk: maxChars={{9}}')
        for name, role in (('Label', 'label'), ('KeyWord', 'key')):
            if not from_kit(s, name): continue
            for pos, q, spread in tags(s, name):
                text = word(q.get('text')); x = num(q, 'x', 470.0 if name == 'Label' else 500.0); y = num(q, 'y', 420.0 if name == 'Label' else 0.33 * 1920); size = num(q, 'size', 56.0 if name == 'Label' else 150.0)
                anchor = 'middle' if 'anchor' not in q else word(q['anchor'])
                if spread or None in (text, x, y, size, anchor): o.unread.append((at(pos), f'{name} {q.get("text", "")[:24]}')); continue
                if name == 'Label': box = label_box(text, x, y, size, anchor)
                else: box, size = key_box(text, x, y, size)
                o.placed.append((at(pos), role, text, box, CAP * size))
                for level, what in judge(box, CAP * size, role): o.add(level, 'WORDS', at(pos), f'{role} "{text}" (x {box[0]:.0f} to {box[0] + box[2]:.0f}, y {box[1]:.0f} to {box[1] + box[3]:.0f}): {what}')
        for name in UNSEEN:
            if from_kit(s, name): o.unseen += [(at(pos), name) for pos, _, _ in tags(s, name)]
        # words the probe cannot report
        own = [at(pos) for pos, q, _ in tags(s, 'text') if not any(k.startswith('data-txt') for k in q)]
        own += [at(pos) for t in ('div', 'span', 'p') for pos, q, _ in tags(s, t) if re.search(r'\bfontSize\b', q.get('style', '')) and not any(k.startswith('data-txt') for k in q) and '{...tag(' not in s[pos:pos + 80]]
        old = [at(pos) for pos, _, _ in tags(s, 'Captions')]
        mine = [] if from_kit(s, 'Label') else [at(pos) for pos, _, _ in tags(s, 'Label')]
        if mine: o.add('WARN', 'REPORTS', mine[0], f'{len(mine)} <Label> in this file are not the words kit\'s own: neither this check nor the probe can say where they are or how big. In a NEW video import {{Label}} from src/engine/words/WordsKit')
        if 'data-txt-group' not in s:
            if old: o.add('WARN', 'REPORTS', old[0], f'<Captions> by itself tells the probe nothing: use <LampCaptions>, or wrap it as WordsKit does (<div data-txt-group="caption" data-cap="0.7"> with a <TextScan /> in it)')
            if own: o.add('WARN', 'REPORTS', own[0], f'{len(own)} text(s) drawn outside the words kit in this file ({", ".join(w.split(":")[1] for w in own[:8])}{" ..." if len(own) > 8 else ""}): the probe cannot report them. Words meant to be READ: use the kit, or add data-txt="label" data-cap="0.7" and a <TextScan />. Writing on a thing in the scene may stay')
    f, w = sum(r[0] == 'FAIL' for r in o.rows), sum(r[0] == 'WARN' for r in o.rows); o.fails, o.warns = f, w
    if not quiet:
        if o.unread: print(f'NOT READ  {len(o.unread)} place(s), widths or words the code works out while it runs ({", ".join(sorted({u[0] for u in o.unread})[:10])}{" ..." if len({u[0] for u in o.unread}) > 10 else ""}): the draft has to show these')
        if o.unseen: print(f'NOT CHECKED  {", ".join(f"{n} ({p})" for p, n in o.unseen[:8])}{" ..." if len(o.unseen) > 8 else ""}: how tall a card or a diagram gets, and so where its words land, is only known when it is drawn. Look at it on a still, then tools/qa_phone.py on the draft')
        print(f'RESULT  PHONE CODE CHECK: {"FAIL" if f else "PASS"}  ({f} to fix, {w} to look at, {len(o.placed)} texts placed, {len(o.unread)} not read, {len(o.unseen)} cards or diagrams not checked)', flush=True)
    return o


def load(path):
    folder = path if os.path.isdir(path) else os.path.dirname(path) or '.'
    look = {p: open(p, encoding='utf-8', errors='replace').read() for p in sorted(glob.glob(os.path.join(folder, '**', '*.ts*'), recursive=True))}
    if os.path.isdir(path): return {p: s for p, s in look.items() if p.endswith('.tsx') and not re.search(r'(Test|Sheet|Thumb\w*)\.tsx$', p)}, look      # test sheets and thumbnails are not the video
    return {path: open(path, encoding='utf-8', errors='replace').read()}, look


def against_probe(o, probe):
    """How far the boxes worked out from the code are from the boxes the browser reported."""
    pr = checks.load_probe(probe); real = {}
    for f, its in pr['texts'].items():
        for it in its: real.setdefault((it['role'], checks.ocr.squash(it['text'])), []).append(it)
    n, worst = 0, (0, '')
    for where, role, text, box, cap in o.placed:
        got = real.get((role, checks.ocr.squash(text)), [])
        if role == 'headline' or not got: continue
        d = min(max(abs(a - c) for a, c in zip(box, it['box'])) for it in got); n += 1; worst = max(worst, (d, f'{text} ({where})'))
    print(f'AGAINST THE PROBE  {n} texts found in both; the largest difference of any edge or size is {worst[0]:.0f} px: {worst[1]}'); return n, worst


def self_test():
    ok = []; chk = lambda name, good, got='': (ok.append(bool(good)), print(('PASS  ' if good else 'FAIL  ') + name + ('' if good else f'   [{got}]'), flush=True))
    K = "import {Label, KeyWord, LampCaptions} from '../engine/words/WordsKit';\n"; run = lambda body, look=None, name='A.tsx': check_code({name: body}, look, quiet=True)
    H = "<HookHeadline tl={tl} lines={['WHY DOES SANTA', 'COME AT NIGHT?']} keyWords={['NIGHT?']} until={CUT.s2} top={%s} size={74} />"
    o = run(H % 150); chk('a headline at top 150 (Nicholas): its first line is a failed row under the top right icons or the clock', o.has('FAIL', 'HEADLINE', 'WHY DOES SANTA'), o.rows)
    o = run(H % 260); chk('the same headline at top 260 is clean', not o.rows, o.rows)
    o = run('export const HOOK_TOP = 260, GUESS_Y = 505;\n' + H % 'HOOK_TOP'); chk('a named number is looked up', not o.rows and len(o.placed) == 2, (o.rows, o.unread))
    o = run(H % 'TOPS.hook'); chk('a number it cannot work out is NOT READ, never a pass', not o.placed and len(o.unread) == 1, (o.placed, o.unread))
    o = run(H % 'A_TOP', {'B.tsx': 'const A_TOP = 100;', 'C.tsx': 'const A_TOP = 300;'}); chk('a name with two values in two files is not guessed at', len(o.unread) == 1, o.rows)
    o = run(H % 'A_TOP', {'B.tsx': 'const A_TOP = 200 / 2 + 10;'}); chk('a name from one other file, with a sum in it, is worked out', o.has('FAIL', 'HEADLINE'), (o.rows, o.unread))
    o = run(K + '<LampCaptions tl={tl} maxChars={11} />'); chk('captions with no width: a warning that gives the two settings', o.has('WARN', 'CAPTIONS', 'fitWidth={760}'), o.rows)
    o = run(K + '<LampCaptions tl={tl} quiet={Q} maxChars={9} fitWidth={760} clearAt={C} />'); chk('captions held to 760 px with 9 letters are clean', not o.rows, o.rows)
    o = run(K + '<LampCaptions tl={tl} fitWidth={760} />'); chk('held to 760 px but with the kit\'s 12 letters: a warning', o.has('WARN', 'CAPTIONS', 'maxChars'), o.rows)
    o = run("const CAPTIONS: CaptionOptions = {maxWords: 3, maxChars: 11, fitWidth: 860};\n<div data-txt-group=\"caption\"><Captions tl={tl} options={CAPTIONS} top={1190} /></div>"); chk('the old <Captions> with an options object: its fitWidth is read (860 is too wide)', o.has('WARN', 'CAPTIONS', '860') and not o.has('WARN', 'REPORTS'), o.rows)
    o = run("const CAPTIONS = {maxChars: 9, fitWidth: 760};\n<Captions tl={tl} options={CAPTIONS} />"); chk('the old <Captions> outside a report wrapper: a warning that the probe hears nothing (Goliath)', o.has('WARN', 'REPORTS', 'LampCaptions') and not o.has('WARN', 'CAPTIONS'), o.rows)
    o = run(K + '<Label text="DANIEL 3:26" at={1} x={950} y={1100} size={48} />'); chk('a label under the buttons is a failed row', o.has('FAIL', 'WORDS', 'DANIEL 3:26', 'button'), o.rows)
    o = run(K + '<Label text="DANIEL 3:26" at={1} x={470} y={420} size={48} />'); chk('a label in clear picture is clean', not o.rows and len(o.placed) == 1, o.rows)
    o = run(K + '<Label text="DANIEL 3:26" at={1} x={470} y={420} size={30} />'); chk('a label with 21 px capitals is a failed row for its size', o.has('FAIL', 'WORDS', 'capitals are 21 px'), o.rows)
    o = run(K + '<Label text="DANIEL 3:26" at={1} x={36} y={420} anchor="start" size={48} />'); chk('a label that starts at x 36 is cut by the left edge of the screen', o.has('FAIL', 'WORDS', 'left edge'), o.rows)
    o = run(K + '<Label text={`${n} OF 3`} at={1} x={470} y={420} />\n<Label {...ROW} />\n<Label text="A" at={1} x={h.x} y={9} />'); chk('worked-out words, a spread and a place that follows a head are three NOT READ', len(o.unread) == 3 and not o.rows, (o.unread, o.rows))
    o = run("import {Label} from './Bits';\n<Label x={950} y={1100} text=\"MINE\" />"); chk('a video\'s own Label is not measured as the kit\'s: a warning says the probe hears nothing from it (Goliath)', not o.placed and o.has('WARN', 'REPORTS', 'not the words kit'), o.rows)
    o = run(K + '// <Label text="OLD" at={1} x={950} y={1100} />\n/* <HookHeadline lines={[\'X\']} top={0} /> */\nconst u = "https://a.b"; <Label text="NEW" at={1} />'); chk('code in comments is not read, and a web address does not start one', len(o.placed) == 1 and o.placed[0][2] == 'NEW', (o.placed, o.rows))
    o = run(K + '<KeyWord text="THE ROPES" at={1} x={540} y={1500} />'); chk('a key word on the title block is a failed row', o.has('FAIL', 'WORDS', 'THE ROPES', 'title'), o.rows)
    o = run("<div style={{fontFamily: SERIF, fontSize: 40}}>Goliath</div><svg><text x={1}>A</text></svg>"); chk('words drawn by hand: one warning that counts them', o.has('WARN', 'REPORTS', '2 text(s)'), o.rows)
    o = run('<div data-txt="label" style={{fontSize: 40}}>x</div>'); chk('words that carry data-txt are not named', not o.rows, o.rows)
    K2 = "import {VerseCard, Ledger, Label as L} from '../engine/words/WordsKit';\n"
    o = run(K2 + '<VerseCard refText="JOHN 2:6" text={V} y={90} />\n<Ledger title="A" rows={R} />'); chk('a verse card and a ledger are named as NOT CHECKED, never passed over in silence', [n for _, n in o.unseen] == ['VerseCard', 'Ledger'] and o.unseen[0][0] == 'A.tsx:2', o.unseen)
    import contextlib, io; buf = io.StringIO()
    with contextlib.redirect_stdout(buf): check_code({'A.tsx': K2 + '<VerseCard refText="JOHN 2:6" text={V} y={90} />'})
    chk('the printed result says it too: a NOT CHECKED line with the reason, and the number in the RESULT line', 'NOT CHECKED  VerseCard (A.tsx:2)' in buf.getvalue() and '1 cards or diagrams not checked)' in buf.getvalue(), buf.getvalue())
    o = run(K2 + '<L text="DANIEL 3:26" at={1} x={950} y={1100} size={48} />'); chk('a kit label brought in under another name is still read', o.has('FAIL', 'WORDS', 'DANIEL 3:26', 'button'), (o.rows, o.unread))
    o = run("<HookHeadline lines={[FIRST, 'COME AT NIGHT?']} top={100} />"); chk('a headline with one line it cannot read is NOT READ as a whole', len(o.unread) == 1 and not o.placed, (o.placed, o.unread))
    # against what the browser really drew (Furnace v4 and Nicholas v5; numbers copied from their probe files)
    for text, box, real in [('DANIEL 3:22', label_box('DANIEL 3:22', 540, 430, 60, 'middle'), [348, 393, 384, 74]), ('90 FT OF GOLD', label_box('90 FT OF GOLD', 268, 300, 50, 'middle'), None),
                            ('LYCIA (TODAY TURKEY)', label_box('LYCIA (TODAY TURKEY)', 560, 292, 54, 'middle'), [216, 234, 687, 68]), ('EVEN IF', key_box('EVEN IF', 500, 1092, 130)[0], [207, 1009, 571, 164])]:
        if real: chk(f'"{text}": the box worked out from the code is the browser\'s to 30 px', max(abs(a - c) for a, c in zip(box, real)) <= 30, [round(v) for v in box] + real)
    print(f'RESULT {sum(ok)} of {len(ok)} checks pass'); return 0 if all(ok) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('path', nargs='?'); ap.add_argument('--say', action='store_true'); ap.add_argument('--probe'); ap.add_argument('--self-test', action='store_true'); a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if not a.path: ap.print_help(); sys.exit(2)
    if not os.path.exists(a.path): print(f'FAIL  {a.path} does not exist'); sys.exit(1)
    files, look = load(a.path)
    if not files: print(f'FAIL  no .tsx file in {a.path}'); sys.exit(1)
    print(f'PHONE CODE CHECK  {a.path}  ({len(files)} file(s))'); o = check_code(files, look)
    if a.say:
        for w, r, t, b, c in o.placed: print(f'  placed    {w:<28}{r:<9}"{t}"  x {b[0]:.0f} to {b[0] + b[2]:.0f}, y {b[1]:.0f} to {b[1] + b[3]:.0f}, capitals {c:.0f} px')
        for w, t in o.unread: print(f'  not read  {w:<28}{t}')
    if a.probe: against_probe(o, a.probe)
    sys.exit(1 if o.fails else 0)


if __name__ == '__main__':
    main()
