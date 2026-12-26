#!/usr/bin/env python3
"""HUMAN SCRIPT CHECK: the measurable rules of the skill human-retention-scriptwriter (owner 2026-12-26). Every channel.

    python tools/qa_human_script.py <script.md>
    python tools/qa_human_script.py --template      # an empty script: all headers and three empty beats
    python tools/qa_human_script.py --self-test

A script file = optional header lines, then beats. Headers (before the first beat, one a line, any case):
    CHANNEL: christian|jobs|fathom|stickman (christian)   MODE: short|long (short)   LENGTH: 50 (planned seconds)
    [TONE: REVERENT] / [TONE: LIVELY] / [TONE: WITTY]     PAYOFF: ...   PROP: ...   MIRROR: ...
A beat = exactly three lines in this order, blank lines only BETWEEN beats:
    [VISUAL: camera angle, posture/expression, prop action, light]
    [SFX: a foley sound, or HARD SILENCE]
    AUDIO: Spoken line with (pause 0.5s), *vocal punch* or [drop tone].

Spoken words = the AUDIO text without [...] tags, (...) cues and asterisks, split on spaces. Exit 0 = no FAIL, 1 = a FAIL,
2 = NOT RUN (no file, an empty file, no beats). It measures; it does not judge the story (qa_story.py, a cold reader)."""
import argparse, contextlib, io, os, re, sys

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

WPM = 155.0
CHANNELS = ('christian', 'jobs', 'fathom', 'stickman')
TONES = ('REVERENT', 'LIVELY', 'WITTY')
HEADERS = ('CHANNEL', 'MODE', 'LENGTH', 'TONE', 'PAYOFF', 'PROP', 'MIRROR')

# ---------------------------------------------------------------- the word lists
GAP = r"[\s,]+"
BANNED = [r"delv(?:e|es|ed|ing)", r"tapestr(?:y|ies)", r"(?<!\bold )(?<!\bnew )testaments?", r"pivotal", r"crucial", r"landscapes?",
          r"underscor(?:e|es|ed|ing)", r"realms?", r"embark(?:s|ed|ing)?", r"unveil(?:s|ed|ing)?", r"beacons?", r"symphon(?:y|ies)"]
BANNED += [p.replace(' ', GAP) for p in (
    "little did they know", "in a world where", "have you ever wondered", "today we'?re going to", "it is important to note",
    "fast forward to", "let'?s dive in", "imagine this", "the rest is history")]
BANNED_RE = re.compile(r"\b(?:" + '|'.join(BANNED) + r")\b", re.I)
AND_THEN = re.compile(r"\band(?:[\s,…—–-]|\.{3})+then\b", re.I)
SIGN_OFF = re.compile(r"\b(?:" + '|'.join(p.replace(' ', GAP) for p in (
    "subscribe", "follow for more", "like and share", "thanks for watching", "thank you for watching", "see you next",
    "comments? below", "hit the bell")) + r")\b", re.I)

NEGATED = r"(?:did|does|do|was|were|is|are|has|have|had|could|would|should|will|can)\s+not|cannot"
JOINED = r"(?:they|we|you)\s+are|(?:it|that|there|he|she)\s+is|i\s+am|(?:i|they|we|you)\s+(?:have|will)"
# "That's who he is." cannot be shortened: a pronoun + verb that ENDS its clause is left alone
CONTRACT = re.compile(r"\b(?:" + NEGATED + r"|(?:" + JOINED + r")(?!\s*(?:[!?,;:]|\.(?!\.)|$))|let\s+us)\b(?!')", re.I)

NOT_PARTICIPLE = set('''red bed bred wicked naked sacred hundred indeed seed need kindred wretched rugged ragged crooked beloved speed
greed creed feed weed deed reed fled shed sled hatred steed breed exceed proceed succeed jagged'''.split())
IRREGULAR = '''known seen taken given made built sent thrown broken written found told left held kept lost put killed brought caught
chosen driven forgotten hidden led paid sold struck torn worn won beaten bound buried burned burnt called carried cast cut drawn eaten
fed forbidden forgiven hung laid raised read set shut slain stolen sworn taught hurt hit split spent spoken stuck swept fought bought
sought woven frozen bitten stricken shot shown shaken sewn sown understood met done lit dug swung borne'''.split()
ADVERBS = r"\w+ly|not|never|soon|still|already|also|then|just|now|once|ever|even|always|again|almost|all|both|so|too|very|quite|first|later|well"
BE = r"(?:am|is|are|was|were|be|been|being|got|gets|get|(?:is|are|was|were)n't|(?:they|we|you)'re|i'm)"
PASSIVE = re.compile(r"(?<![\w'])" + BE + r"\s+(?:(?:" + ADVERBS + r")\s+)?(?P<pp>[a-z]+ed|" + '|'.join(IRREGULAR) + r")\b(?!')", re.I)

EMOTION = re.compile(
    r"(?<![\w'])(?:was|were|is|are|felt|feels|feel|became|grew|seemed|looked|(?:they|we|you)'re|i'm|(?:he|she|it|who|everyone|everybody|nobody)'s)\s+"
    r"(?:(?:very|so|deeply|utterly|truly|completely)\s+)?(?:terrified|afraid|scared|frightened|angry|furious|enraged|sad|happy|joyful|chaotic|"
    r"faithful|nervous|anxious|shocked|surprised|amazed|astonished|heartbroken|devastated|proud|ashamed|jealous|brave|desperate|hopeless|"
    r"confused|overwhelmed|humiliated|excited|worried|upset|lonely|guilty|horrified|stunned)\b", re.I)

LOW_SOUND = re.compile(r"\b(?:risers?|boom(?:s|ing)?|sub[- ]?bass|sub[- ]hits?|deep\b[\w ,-]{0,20}\bthuds?)\b", re.I)
COMEDY = re.compile(r"\b(?:trips|tripped|tripping|trip over|smug(?:ly)?|side[- ]?eye(?:s|d|ing)?|blank stares?|stares? blankly|crickets?|slips|slipped|"
                    r"slipping|pratfalls?|eye[- ]?rolls?|rolls? (?:his|her|their|its) eyes)\b", re.I)
WRAP = re.compile(r"^\W*(?:so,|in the end\b|(?:and )?that's why\b|(?:and )?that's how\b|remember\b|the lesson\b)", re.I)
NUM_WORD = r"(?:\d[\d,]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\w+teen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)"
YEAR = re.compile(r"(?<![\d,.])\d{3,4}(?![\d,]*\d)|^\W*in\s+" + NUM_WORD + r"\b", re.I)

VERBS = {w.split()[0]: set(w.split()) for w in '''run runs ran running;walk walks walked walking;kneel kneels knelt kneeled kneeling;
point points pointed pointing;climb climbs climbed climbing;fall falls fell fallen falling;throw throws threw thrown throwing;
lift lifts lifted lifting;open opens opened opening;close closes closed closing;sit sits sat sitting;stand stands stood standing;
turn turns turned turning;grab grabs grabbed grabbing;hold holds held holding;drop drops dropped dropping;pour pours poured pouring;
write writes wrote written writing;strike strikes struck striking;bow bows bowed bowing;hide hides hid hidden hiding;
pull pulls pulled pulling;push pushes pushed pushing;carry carries carried carrying;enter enters entered entering;
leave leaves left leaving;look looks looked looking;stare stares stared staring;cry cries cried crying;smile smiles smiled smiling;
shout shouts shouted shouting;pray prays prayed praying;jump jumps jumped jumping;swing swings swung swinging;
draw draws drew drawn drawing;kick kicks kicked kicking;light lights lit;cut cuts cutting;dig digs dug digging;
row rows rowed rowing'''.replace('\n', ' ').split(';')}
# nouns and camera words that only LOOK like those verbs
NOT_VERB = re.compile(r"\bclose[- ]?ups?\b|\bclose on\b|\bcuts? to\b|\b(?:the|his|her|its|their|to|on|from|at|screen|frame|camera)[- ]left\b|"
                      r"\bleft (?:hand|arm|leg|foot|eye|side|shoulder|edge|third|half|of)\b|\blight(?!\s+(?:a|an|the|his|her|their|it|up)\b)|"
                      r"\b(?:the|a|of) lights\b|\brows? of\b|\b(?:front|back|first|second|third|last) row\b|\bpoint of\b", re.I)

STOP3 = set('the and his her its for with from that this one two old new big red own our out all any who their into over your'.split())


# ---------------------------------------------------------------- reading the file
def plain(s):
    """Same length as the input: curly apostrophes made straight, so a pattern needs one spelling."""
    return s.replace('’', "'").replace('‘', "'")


def filled(value):
    """A value somebody wrote. '<camera angle>' is the template's own placeholder, so it is empty."""
    v = (value or '').strip()
    return '' if re.fullmatch(r'<[^<>]*>', v) or not re.search(r'\w', v) else v


def clean_audio(s):
    """The spoken text: no [tags], no (cues), no asterisks."""
    old = None
    while old != s:
        old, s = s, re.sub(r'\[[^\[\]]*\]|\([^()]*\)', ' ', s)
    return re.sub(r'\s+', ' ', s.replace('*', '')).strip()


def word_list(s):
    return [w for w in s.split() if re.search(r'[^\W_]', w)]


VIS_RE = re.compile(r'^[\s>*_`-]*\[\s*(VISUAL|SFX)\b', re.I)
TAG_RE = re.compile(r'^[\s>*_`-]*\[\s*(?:VISUAL|SFX)\s*:(.*)\][\s*_`]*$', re.I)
AUDIO_RE = re.compile(r'^[\s>*_`-]*(\[?)\s*AUDIO[*_`]*\]?\s*:[*_`]*(.*)$', re.I)
FOOT_RE = re.compile(r'^[\s>*_`-]*(SPOKEN WORDS|CHECK)\b[*_`]*\s*:', re.I)
HEAD_RE = re.compile(r'^[\s>*_`#-]*\[?\s*(' + '|'.join(HEADERS) + r')[*_`]*\s*:[*_`]*\s*(.*?)\s*$', re.I)


def parse(text):
    """{'head', 'beats': [{n, line, vis, sfx, raw, say}], 'tags': [(kind, text, label)], 'other': lines, 'format', 'stray'}"""
    text = text.lstrip('\ufeff')
    head, beats, tags, other, bad, stray = {}, [], [], [], [], []
    pend, prev, started, foot = [], '', False, False    # pend: the VISUAL/SFX lines waiting for their AUDIO line
    for ln, line in enumerate(text.splitlines(), 1):
        if not line.strip():
            prev = 'blank' if started else ''
            continue
        mv, ma = VIS_RE.match(line), AUDIO_RE.match(line)
        if mv:
            started, foot = True, False
            kind, mt = mv.group(1).upper(), TAG_RE.match(line)
            n = len(beats) + 1
            if not mt:
                bad.append(f'beat {n}: line {ln} is not written as [{kind}: ...] on one line')
            body = filled(mt.group(1) if mt else re.sub(r'^.*?\b(?:VISUAL|SFX)\b\W*', '', line, count=1, flags=re.I).rstrip('] '))
            pend.append({'kind': kind, 'text': body, 'line': ln})
            tags.append((kind, body, n))
            prev = kind
        elif ma:
            started = True
            n, raw = len(beats) + 1, ma.group(2)
            if ma.group(1):
                bad.append(f'beat {n}: write AUDIO: without square brackets (line {ln})')
                raw = raw.rstrip().rstrip(']')
            shape = [(p['kind'], p['line']) for p in pend]
            if shape != [('VISUAL', ln - 2), ('SFX', ln - 1)]:
                kinds = [k for k, _ in shape]
                why = ('no [VISUAL: ...] and no [SFX: ...] line above it' if not kinds else
                       'a blank or other line inside the beat' if kinds == ['VISUAL', 'SFX'] else
                       'the order must be VISUAL, SFX, AUDIO' if sorted(kinds) == ['SFX', 'VISUAL'] else
                       f'no [{"SFX" if kinds == ["VISUAL"] else "VISUAL"}: ...] line above it' if len(kinds) == 1 else
                       'more than one VISUAL or SFX line')
                bad.append(f'beat {n}: {why} (line {ln})')
            bad += [f'beat {n}: the {p["kind"]} line is empty (line {p["line"]})' for p in pend if not p['text']]
            if not filled(raw):
                bad.append(f'beat {n}: the AUDIO line is empty (line {ln})')
                raw = ''
            beats.append({'n': n, 'line': ln, 'raw': raw, 'say': clean_audio(raw),
                          'vis': ' '.join(p['text'] for p in pend if p['kind'] == 'VISUAL'),
                          'sfx': ' '.join(p['text'] for p in pend if p['kind'] == 'SFX')})
            other.append((ln, line))
            pend, prev = [], 'AUDIO'
        else:
            other.append((ln, line))
            mh = HEAD_RE.match(line)
            if not started:
                if mh and mh.group(1).upper() not in head:
                    v = mh.group(2)
                    head[mh.group(1).upper()] = filled(v.rstrip('*_` ').rstrip(']') if '[' in line[:mh.start(1)] else v)
                elif mh and mh.group(1).upper() == 'TONE':
                    head['TONE'] += ' ' + mh.group(2)
            elif prev not in ('blank', 'other'):
                bad.append(f'line {ln} belongs to no field ("{line.strip()[:40]}"): a beat is exactly three lines')
            elif FOOT_RE.match(line):
                foot = True                                  # the word count and the checklist a finished script ends with
            elif not foot and not re.match(r'^\s*(#|-{3,}|={3,}|\*{3,})', line):
                stray.append(ln)
            if started and prev in ('blank', 'other'):
                prev = 'other'
    if pend:
        bad.append(f'the VISUAL or SFX line at line {pend[0]["line"]} has no AUDIO line under it')
    return {'head': head, 'beats': beats, 'tags': tags, 'other': other, 'format': bad, 'stray': stray}


class Stream:
    """All spoken text as one string that knows, for every character, its beat and whether it stands inside quotation marks."""

    def __init__(self, beats):
        parts, self.owner, self.ends = [], [], set()
        for b in beats:
            if not b['say']:
                continue
            if parts:
                self.owner.append(b['n'])
            parts.append(plain(b['say']))
            self.owner += [b['n']] * len(b['say'])
            self.ends.add(len(self.owner))
        self.text = ' '.join(parts)
        self.quoted, self.unclosed = self._quotes()
        self.outside = ''.join('\0' if q else c for c, q in zip(self.text, self.quoted))
        self.sentences = self._sentences()

    def _quotes(self):
        t, q, lost = self.text, [False] * len(self.text), []
        spans = [(m.start(), m.end()) for m in re.finditer(r'“[^“”]*”', t)]
        lost += [i for i, c in enumerate(t) if c == '“' and not any(a <= i < b for a, b in spans)]
        marks = [i for i, c in enumerate(t) if c == '"']
        if len(marks) % 2:                       # one mark is missing: pair inside each line, so it cannot hide the rest
            start = 0
            for end in sorted(self.ends):
                line = [i for i in marks if start <= i < end]
                spans += [(a, b + 1) for a, b in zip(line[::2], line[1::2])]
                lost += line[-1:] if len(line) % 2 else []
                start = end
        else:
            spans += [(a, b + 1) for a, b in zip(marks[::2], marks[1::2])]
        for a, b in spans:
            q[a:b] = [True] * (b - a)
        return q, sorted({self.owner[i] for i in lost})

    def _sentences(self):
        hide = lambda m: m.group(0).replace('.', '\1')
        t = re.sub(r'(?<=\d)\.(?=\d)|\b(?:St|Mt|Dr|Mr|Mrs|Ms|vs|ca)\.(?=\s)', hide, self.text)
        t = re.sub(r'\b(?:[A-Za-z]\.){2,}(?=\s+[^\sA-Z"“])', hide, t)              # "539 B.C. and", "A.D. 325" go on
        t = re.sub(r'\b(?:[A-Za-z]\.)+(?=[A-Za-z]\.)', hide, t)                    # the inner dots never end anything
        out, start = [], 0
        for m in re.finditer(r'[.!?…]+["”\')]*', t):
            e, rest = m.end(), t[m.end():]
            nxt = rest.lstrip()[:1]
            if e not in self.ends:
                if nxt.islower() and (re.search(r'…|\.{3}', m.group(0)) or m.group(0)[-1] in '"”\')'):
                    continue                     # '"Stop!" he said.' and 'He opened it… and froze.' are one sentence
                if rest[:1] and not rest[:1].isspace() and not nxt.isupper():
                    continue
            if word_list(self.text[start:e]):
                out.append((start, e))
                start = e
        if word_list(self.text[start:]):
            out.append((start, len(self.text)))
        res = []
        for a, b in out:
            toks = [m for m in re.finditer(r'\S+', self.text[a:b]) if re.search(r'[^\W_]', m.group(0))]
            inq = sum(self.quoted[a + m.start() + re.search(r'[^\W_]', m.group(0)).start()] for m in toks)
            res.append({'text': self.text[a:b].strip(), 'n': len(toks), 'quote': inq, 'beat': self.owner[a + toks[0].start()]})
        return res

    def find(self, rx, outside=False):
        return [(self.owner[m.start()], m) for m in rx.finditer(self.outside if outside else self.text)]


# ---------------------------------------------------------------- the checks
CODES = {  # every code and the level it is caught at (the self-test plants a fault for each one)
    'H0': 'WARN', 'H1': 'FAIL', 'H1n': 'WARN', 'H2': 'FAIL', 'H2d': 'WARN', 'H3': 'FAIL', 'H4': 'FAIL', 'H5': 'FAIL', 'H6': 'FAIL', 'H7': 'FAIL',
    'H8': 'FAIL', 'H9': 'FAIL', 'H9q': 'WARN', 'H9s': 'WARN', 'H10': 'FAIL', 'H11': 'FAIL', 'H11c': 'WARN', 'H11m': 'WARN', 'H12': 'FAIL', 'H12e': 'WARN',
    'H13': 'FAIL', 'H14': 'FAIL', 'H15': 'FAIL', 'H15m': 'WARN', 'H16': 'WARN', 'H17': 'WARN', 'H18': 'FAIL', 'H18x': 'WARN'}


def rhythm(sents):
    """The runs of three or more neighbours of similar length: [(first index, last index)]."""
    band = lambda n: 0 if n <= 5 else 1 if n <= 11 else 2
    runs = []
    for i in range(len(sents) - 2):
        three = [s['n'] for s in sents[i:i + 3]]
        if len({band(n) for n in three}) == 1 or max(three) - min(three) <= 3:
            if runs and i <= runs[-1][1] - 1:
                runs[-1] = (runs[-1][0], i + 2)
            else:
                runs.append((i, i + 2))
    return runs


def forms(word):
    """A word and its simple singular and plural."""
    w = word.lower()
    out = {w, w + 's', w + 'es'}
    if w.endswith('y'):
        out.add(w[:-1] + 'ies')
    if w.endswith('f') or w.endswith('fe'):
        out.add(w.rstrip('e')[:-1] + 'ves')
    if w.endswith('ies') and len(w) > 4:
        out.add(w[:-3] + 'y')
    elif w.endswith('ves') and len(w) > 4:
        out |= {w[:-3] + 'f', w[:-3] + 'fe'}
    if w.endswith('es') and len(w) > 4:
        out.add(w[:-2])
    if w.endswith('s') and not w.endswith('ss') and len(w) > 3:
        out.add(w[:-1])
    return out


def prop_keys(prop):
    ws = re.findall(r"[a-z]+(?:'s|s')?", plain(prop).lower())
    ws = [w for w in ws if "'" not in w] or [w.split("'")[0] for w in ws]       # "the emperor's map": the map, not the emperor
    return [w for w in ws if len(w) >= 3 and w not in STOP3]


def not_denied(rx, text):
    """Matches that are not denied just before ('no riser or boom', 'never smug')."""
    return [m for m in rx.finditer(text) if not re.search(
        r"\b(?:no|not|never|without|nor)\s+(?:(?:a|an|any|the|deep|big|risers?|booms?|sub[- ]?bass|hits?|thuds?|smug|or|nor|and),?\s+)*$", text[:m.start()], re.I)]


def seconds(value):
    m = re.search(r'(\d+):(\d{2})\b', value) or re.search(r'\d+(?:\.\d+)?', value)
    if not m:
        return None
    return int(m.group(1)) * 60 + int(m.group(2)) if ':' in m.group(0) else float(m.group(0))


def check(doc):
    head, beats, rows, notes = doc['head'], doc['beats'], [], []
    st = Stream(beats)
    sents, total, n = st.sentences, sum(len(word_list(b['say'])) for b in beats), len(beats)
    q = lambda s: '"' + re.sub(r'\s+', ' ', s).strip() + '"'

    def row(code, faults, good, level=None, lead=''):
        """One line a check. A sub-code (H2d, H9s ...) has no PASS line of its own: good=None."""
        if faults:
            rows.append((level or CODES[code], code, lead + '; '.join(faults)))
        elif good:
            rows.append(('PASS', code, good))

    # --- the headers
    odd = []
    channel, mode = head.get('CHANNEL', '').lower() or 'christian', head.get('MODE', '').lower() or 'short'
    if channel not in CHANNELS:
        odd.append(f'CHANNEL {q(channel)} is not one of {", ".join(CHANNELS)}: read as christian')
        channel = 'christian'
    if mode not in ('short', 'long'):
        odd.append(f'MODE {q(mode)} is not short or long: read as short')
        mode = 'short'
    length = seconds(head.get('LENGTH', ''))
    if head.get('LENGTH') and not length:
        odd.append(f'LENGTH {q(head["LENGTH"])} is not a number of seconds: left out')
        length = None
    tone_said = re.findall(r'[A-Z]+', head.get('TONE', '').upper())
    tones = [t for t in TONES if t in tone_said]
    if head.get('TONE') and (not tones or len(set(tone_said)) > len(tones)):
        odd.append(f'TONE {q(head["TONE"])}: only {", ".join(TONES)} are known')
    if 'REVERENT' in tones and len(tones) > 1:
        odd.append('REVERENT together with a comic tone: read as REVERENT')
    if st.unclosed:
        odd.append(f'a quotation mark that never closes (beat {", ".join(map(str, st.unclosed))})')
    open_cue = [str(b['n']) for b in beats if re.search(r'[()\[\]]', b['say'])]
    if open_cue:
        odd.append(f'a cue bracket that never closes, so its words are counted as spoken (beat {", ".join(open_cue)})')
    row('H0', odd, None, lead='headers and marks: ')

    # --- H1, H2
    row('H1', doc['format'], f'all {n} beats are three lines: VISUAL, SFX, AUDIO')
    row('H1n', [f'line {", ".join(map(str, doc["stray"][:8]))}'] if doc['stray'] else [], None, lead='text outside the beats that no spoken-word check reads: ')
    hook = beats[0]['say']
    hn = len(word_list(hook))
    row('H2', [f'beat 1: the hook has {hn} spoken words (11 at most): {q(hook)}'] if hn > 11 else
        ['beat 1: the hook has no spoken words'] if not hn else [], f'the hook has {hn} spoken words (11 at most)')
    m = YEAR.search(plain(hook))
    row('H2d', [f'beat 1: the hook leans on a date or a number ({q(m.group(0))}): open on the person or the act'] if m else [], None)

    # --- H3: every line but the VISUAL and SFX ones, and the spoken text as a whole (a phrase can run over two lines or a cue)
    found, line_beat = {}, {b['line']: b['n'] for b in beats}
    for ln, line in doc['other']:
        t = re.sub(r'\s+', ' ', re.sub(r'[*_]', '', plain(line)))
        for m in BANNED_RE.finditer(t):
            found.setdefault((ln in line_beat and f'beat {line_beat[ln]}') or f'line {ln}', []).append(m.group(0).lower())
    for bn, m in st.find(BANNED_RE):
        if m.group(0).lower() not in found.get(f'beat {bn}', []):
            found.setdefault(f'beat {bn}', []).append(m.group(0).lower())
    row('H3', [f'{where}: {", ".join(q(w) for w in ws)}' for where, ws in found.items()], 'no banned AI word or phrase', lead='banned words: ')
    row('H4', [f'beat {bn}' for bn, _ in st.find(AND_THEN)], 'no "and then": every link can be BUT or THEREFORE', lead='"and then" (use BUT or THEREFORE): ')
    row('H5', [f'beat {bn}: {q(m.group(0))}' for bn, m in st.find(SIGN_OFF)], 'no sign-off', lead='a sign-off: ')
    row('H6', [f'beat {bn}: {q(m.group(0))}' for bn, m in st.find(CONTRACT, True)], 'natural contractions all through (words inside quotation marks are free)',
        lead='say it as people say it (didn\'t, wasn\'t, they\'re): ')

    # --- H7, H8
    felt = st.find(EMOTION, True)
    label = [(m.start(), m.end()) for _, m in felt]
    passive = [(bn, m) for bn, m in st.find(PASSIVE, True)
               if m.group('pp').lower() not in NOT_PARTICIPLE and not any(a <= m.start('pp') < b for a, b in label)]
    row('H7', [f'beat {bn}: {q(m.group(0))}' for bn, m in passive], 'no passive voice found (a heuristic: it reads word pairs)',
        lead='passive voice (a heuristic that reads word pairs; name who does it): ')
    row('H8', [f'beat {bn}: {q(m.group(0))}' for bn, m in felt], 'no feeling is named; the body shows it', lead='a feeling is named (show it in a hand, a jaw, a step): ')

    # --- H9
    bad = []
    for a, b in rhythm(sents):
        run = sents[a:b + 1]
        bad.append(f'beats {run[0]["beat"]} to {run[-1]["beat"]}: {len(run)} sentences in a row of similar length ({", ".join(str(s["n"]) for s in run)} words), from {q(run[0]["text"][:40])}')
    cited = lambda s: s['quote'] * 2 > s['n']
    bad += [f'beat {s["beat"]}: a sentence of {s["n"]} words (16 at most): {q(s["text"][:60])}' for s in sents if s['n'] > 16 and not cited(s)]
    if not any(12 <= s['n'] <= 16 for s in sents):
        bad.append('no momentum sentence of 12 to 16 words')
    if not any(s['n'] <= 5 for s in sents):
        bad.append('no punchline of 1 to 5 words')
    short = sum(s['n'] <= 5 for s in sents)
    row('H9', bad, f'long and short sentences alternate ({len(sents)} sentences: {" ".join(str(s["n"]) for s in sents[:40])}{" ..." if len(sents) > 40 else ""})')
    row('H9q', [f'beat {s["beat"]}: a quotation of {s["n"]} words (20 at most)' for s in sents if s['n'] > 20 and cited(s)], None)
    row('H9s', [f'only {short} of {len(sents)} sentences have 1 to 5 words (one in five is the aim)'] if short * 5 < len(sents) else [], None)

    # --- H10, H11
    row('H10', [f'beat {b["n"]} ({len(word_list(b["say"]))} words)' for b in beats if len(word_list(b['say'])) > 14],
        'no more than 14 spoken words without a new picture', lead='more than 14 spoken words on one picture (split the line over two beats): ')
    note = None
    if mode == 'long':
        lo, hi, plan = 1240, None, 'long: 8 minutes or more'
        notes.append('NOTE  long mode: the cold open, the re-hook every 90 seconds and the three acts are checked by eye')
    elif not length:
        lo, hi, plan = 115, 155, 'short, no LENGTH given'
    elif 45 <= length <= 50:
        lo, hi, plan = 115, 130, f'{length:g} s'
    elif length == 60:
        lo, hi, plan = 145, 155, '60 s'
    else:
        goal = length * WPM / 60
        lo, hi, plan = goal * .96, goal * 1.04, f'{length:g} s, 4 percent either way'
        if not 45 <= length <= 60:
            note = f'LENGTH {length:g} s: Mode A is 45 to 60 seconds'
    lo_n, hi_n = int(-(-lo // 1)), None if hi is None else int(hi // 1)
    want = f'{lo_n} or more' if hi_n is None else f'{lo_n} to {hi_n}'
    over = total < lo_n or (hi_n is not None and total > hi_n)
    if channel == 'christian' or mode == 'long':
        row('H11', [f'{total} spoken words; the budget is {want} ({plan})'] if over else [],
            f'{total} spoken words, inside the budget of {want} ({plan})')
    else:
        # skill section 12, point 7: on the other channels that channel's own speaking rate, length and word count stay
        # until the owner says these budgets replace them there. So a miss is said, and it does not fail the script.
        row('H11', [], f'{total} spoken words; the {channel} channel keeps its own rate and length (skill section 12, point 7)')
        row('H11c', [f'{total} spoken words; the 155-a-minute budget would be {want} ({plan}). The {channel} channel\'s own skill sets '
                     f'its numbers: check the script against those'] if over else [], None)
    row('H11m', [note] if note else [], None)

    # --- H12, H13
    sfx = [(t, bn) for kind, t, bn in doc['tags'] if kind == 'SFX']
    quiet = sorted({bn for t, bn in sfx if re.search(r'\bhard\s+silence\b', t, re.I)})
    row('H12', [] if quiet else ['no SFX line says HARD SILENCE: the big moment needs one'], f'HARD SILENCE in beat {", ".join(map(str, quiet))}')
    row('H12e', [f'the only HARD SILENCE sits in beat {quiet[0]} of {n}, in the first third: keep it for the big moment'] if len(quiet) == 1 and quiet[0] * 3 <= n else [], None)
    if channel == 'christian':
        row('H13', [f'beat {bn}: {q(m.group(0))}' for t, bn in sfx for m in not_denied(LOW_SOUND, t)], 'no riser, boom, sub-bass hit or deep thud',
            lead='the Christian channel uses none of these (CLAUDE.md, Sound): ')
    else:
        row('H13', [], f'not a rule of the {channel} channel')

    # --- H14, H15, H16
    keys = prop_keys(head.get('PROP', ''))
    if not head.get('PROP'):
        row('H14', ['no PROP: header (Chekhov\'s prop: seen early, paid late)'], None)
    elif not keys:
        row('H14', [f'PROP {q(head["PROP"])} holds no word that can be looked for'], None)
    else:
        wanted = {f: k for k in keys for f in forms(k)}
        seen = {}
        for b in beats:
            for w in re.findall(r'[a-z]+', plain(b['vis'] + ' ' + b['say']).lower()):
                if w in wanted:
                    seen.setdefault(b['n'], w)
        early = [i for i in seen if (i - 1) * 100 < 25 * n]
        late = [i for i in seen if i * 100 > 70 * n and i != min(early, default=0)]
        miss = ([] if early else ['not in the first 25 percent of the beats']) + ([] if late else ['not again in the last 30 percent'])
        row('H14', [f'the prop {q(head["PROP"])} is {" and ".join(miss)} (looked for: {", ".join(keys)})'] if miss else [],
            miss or f'the prop is planted in beat {early[0]} ({q(seen[early[0]])}) and pays in beat {late[-1]} ({q(seen[late[-1]])})')
    row('H15', [] if head.get('PAYOFF') else ['no PAYOFF: header: lock the last line before the first one'], 'the payoff is written down first')
    row('H15m', [] if head.get('MIRROR') else ['no MIRROR: header (the human flaw or drive the viewer knows from inside)'], None)
    spoken = [b for b in beats if b['say']]
    last = spoken[-1] if spoken else beats[-1]
    m = WRAP.match(plain(last['say']))
    row('H16', [f'beat {last["n"]}: the last line opens with a wrap-up ({q(m.group(0))}): say the thing itself'] if m else [], 'the last line does not open with a wrap-up')

    # --- H17, H18
    twice = []
    for b in beats:
        a, v = (set(re.findall(r'[a-z]+', NOT_VERB.sub(' ', plain(t)).lower())) for t in (b['say'], b['vis']))
        both = [verb for verb, fs in VERBS.items() if a & fs and v & fs]
        if both:
            twice.append(f'beat {b["n"]}: {", ".join(both)}')
    row('H17', twice, 'the voice never repeats the action on screen', lead='the voice says what the picture already shows: ')
    if 'REVERENT' in tones:
        row('H18', [f'beat {bn} {kind}: {q(m.group(0))}' for kind, t, bn in doc['tags'] for m in not_denied(COMEDY, plain(t))],
            'reverent: no comedy cue', lead='a comedy cue under [TONE: REVERENT]: ')
    elif tones:
        loud = [f'beat {b["n"]}' for b in beats if '!' in b['say']]
        row('H18x', loud, None, lead='an exclamation mark (the narration stays deadpan): ')
        row('H18', [], None if loud else f'{tones[0].lower()}: the narration stays deadpan')
    else:
        row('H18', [], 'no tone tag: nothing to check')
    return {'rows': rows, 'notes': notes, 'words': total, 'clock': (25, 35) if mode == 'long' else (7, 9), 'beats': beats, 'first': beats[0]['say'], 'last': last['say'], 'sentences': sents}


def codes(res, level):
    return [c for l, c, _ in res['rows'] if l == level]


# ---------------------------------------------------------------- printing
def report(res):
    for level, code, msg in res['rows']:
        print(f'{level:<4}  {code:<4}  {msg}')
    for t in res['notes']:
        print(t)
    print(f'\nSPOKEN WORDS: {res["words"]} · ESTIMATED RUNTIME: {res["words"] * 60 / WPM:.1f} s (155 words a minute)')
    print('\nbeat  starts at  words')
    said, mark, (lo, hi) = 0, 0.0, res['clock']      # a Short resets every 7 to 9 s, a long video every 25 to 35 s
    for b in res['beats']:
        t, n = said * 60 / WPM, len(word_list(b['say']))
        flag = ''
        if t > mark and (t - mark >= lo or (said + n) * 60 / WPM - mark > hi):     # the last beat that starts inside the clock
            flag, mark = f'   <- {t - mark:.1f} s since the last arrow: a small payoff or a new question by here', t
        print(f'{b["n"]:>4}  {t:>7.1f} s  {n:>5}{flag}')
        said += n
    print(f'\nLOOP TEST: "{res["last"]}" -> "{res["first"]}"')
    failed = bool(codes(res, 'FAIL'))
    print('RESULT: ' + ('FAIL' if failed else 'PASS'))
    return 1 if failed else 0


def not_run(why):
    print(f'RESULT: NOT RUN ({why})')
    return 2


def run_text(text):
    if not text.strip('\ufeff \t\r\n\0'):
        return not_run('the file is empty')
    doc = parse(text)
    if not doc['beats']:
        return not_run('no beats found: a beat is a [VISUAL: ...] line, an [SFX: ...] line and an AUDIO: line')
    return report(check(doc))


def run_file(path):
    if not os.path.isfile(path):
        return not_run(f'no file at {path}')
    try:
        with open(path, 'rb') as f:
            data = f.read()
    except OSError as e:
        return not_run(f'the file cannot be read: {e.strerror}')
    return run_text(data.decode('utf-16' if data[:2] in (b'\xff\xfe', b'\xfe\xff') else 'utf-8-sig', errors='replace'))


TEMPLATE = '''CHANNEL: christian
MODE: short
LENGTH: 50
[TONE: <REVERENT, LIVELY or WITTY; delete this line for none>]
PAYOFF: <the one-sentence ending, written first>
PROP: <Chekhov's prop: seen in the first quarter, back at the end>
MIRROR: <the human flaw or drive>
''' + '''
[VISUAL: <camera angle, posture/expression, prop action, light>]
[SFX: <a foley sound, or HARD SILENCE>]
AUDIO: <spoken line>
''' * 3

# ---------------------------------------------------------------- self-test (an invented emperor and his map; no file needed)
GOOD_HEAD = '''CHANNEL: christian
MODE: short
LENGTH: 50
[TONE: LIVELY]
PAYOFF: Silence cost the emperor more than the false map did.
PROP: the crooked map
MIRROR: we would rather keep quiet than correct a powerful man
'''
GOOD_BEATS = [
    ('Low angle, emperor puffs his chest, thumb on a map, lamp from the left', 'parchment crackle', 'The emperor bet his whole army on *one crooked map.*'),
    ('Close-up, a boy with ink on his fingers, eyes down', 'quill scratch', 'His own son drew it.'),
    ('Tavern, a sailor waves a mug, the boy copies fast', 'mug on wood', 'The boy copied every road from a story some drunk sailor sold him.'),
    ('One brow goes up in a line of blank faces', 'leather creak', 'One general noticed. (pause 0.4s)'),
    ('Wide, a grey river in his memory, dry reeds', 'slow water', 'He knew that river, and no bridge had crossed it in forty years.'),
    ('Empty chairs at the long table, dust in the light', 'a chair scrape', 'But generals who corrected this man tended to vanish.'),
    ('The general folds his arms, jaw tight', 'cloth rustle', '[drop tone] So he said nothing.'),
    ('High angle, a thin column under heavy rain', 'boots in mud', 'Nine thousand soldiers marched for six days through rain, mud and empty villages.'),
    ('Front boots halt at a wet edge', 'boots halt', 'Then the road stopped.'),
    ('Wide, a river from bank to bank, the map wet in his fist', 'river rush', 'Black water spread where the ink promised them a stone bridge.'),
    ('Ranks frozen, rain on helmets, two slow blinks', 'HARD SILENCE', 'Nobody moved.'),
    ('Tent at night, the boy by one candle', 'candle hiss', 'That night his son whispered the one thing nobody else would tell him.'),
    ('The boy, lips barely apart', 'a small breath', '"I made it up."'),
    ('The general in the tent door, eyes on the floor', 'rain on canvas', "Nine thousand men had followed a child's drawing, because one general kept quiet."),
    ('The map on the mud, ink running off it', 'one soft drip', 'Silence cost more than the map ever did.'),
]


def build(beats=None, head=GOOD_HEAD):
    return head + ''.join(f'\n[VISUAL: {v}]\n[SFX: {s}]\nAUDIO: {a}\n' for v, s, a in (beats or GOOD_BEATS))


def self_test():
    ok, bad, planted = 0, [], set()

    def expect(name, text, want=(), level='FAIL', absent=()):
        """want: codes that must be there at `level`; absent: codes that must not FAIL or WARN."""
        nonlocal ok
        res = check(parse(text))
        report_out = io.StringIO()
        with contextlib.redirect_stdout(report_out):
            report(res)
        got, any_bad = codes(res, level), codes(res, 'FAIL') + codes(res, 'WARN')
        if [c for c in want if c not in got] or [c for c in absent if c in any_bad]:
            bad.append(f'{name}: wanted {level} {list(want)} without {list(absent)}, got FAIL {codes(res, "FAIL")} WARN {codes(res, "WARN")}')
        else:
            ok += 1
            planted.update((c, level) for c in want)

    def is_(name, got, want):
        nonlocal ok
        if got == want:
            ok += 1
        else:
            bad.append(f'{name}: got {got!r}, wanted {want!r}')

    def swap(i, vis=None, sfx=None, say=None, head=GOOD_HEAD):
        b = list(GOOD_BEATS)
        v, s, a = b[i - 1]
        b[i - 1] = (v if vis is None else vis, s if sfx is None else sfx, a if say is None else say)
        return build(b, head)

    def heads(old, new):
        assert old in GOOD_HEAD, f'fixture lost: {old}'
        return build(head=GOOD_HEAD.replace(old, new))

    good = build()
    res = check(parse(good))
    is_('the good script passes every check', [r for r in res['rows'] if r[0] != 'PASS'], [])
    is_('its words', res['words'], 125)
    is_('its sentences', [s['n'] for s in res['sentences']], [10, 5, 13, 3, 13, 9, 4, 13, 4, 11, 2, 13, 4, 13, 8])
    is_('every main check has its PASS line', codes(res, 'PASS'), [f'H{i}' for i in range(1, 19)])

    # H0, H1
    for name, t in [('an unknown channel', heads('CHANNEL: christian', 'CHANNEL: cooking')), ('an unknown mode', heads('MODE: short', 'MODE: medium')),
                    ('a length in words', heads('LENGTH: 50', 'LENGTH: soon')), ('an unknown tone', heads('LIVELY', 'SPICY')),
                    ('reverent and lively', heads('[TONE: LIVELY]', '[TONE: REVERENT]\n[TONE: LIVELY]')),
                    ('an open quotation mark', swap(13, say='"I made it up.')), ('an open cue', swap(4, say='One general noticed. (pause'))]:
        expect(name, t, ['H0'], 'WARN')
    expect('an open quotation mark hides nothing', swap(13, say='"I made it up.').replace('kept quiet', 'did not speak'), ['H6'])
    expect('no SFX line', good.replace('[SFX: quill scratch]\n', ''), ['H1'])
    expect('SFX before VISUAL', good.replace('[VISUAL: Front boots halt at a wet edge]\n[SFX: boots halt]', '[SFX: boots halt]\n[VISUAL: Front boots halt at a wet edge]'), ['H1'])
    expect('an empty VISUAL', swap(2, vis=' '), ['H1'])
    expect('an empty AUDIO', swap(2, say=''), ['H1'])
    expect('a blank line inside a beat', good.replace('[SFX: quill scratch]\n', '[SFX: quill scratch]\n\n'), ['H1'])
    expect('a fourth line in a beat', good.replace('Then the road stopped.\n', 'Then the road stopped.\nAnd nobody spoke.\n'), ['H1'])
    expect('a VISUAL with no AUDIO at the end', good + '\n[VISUAL: black]\n[SFX: rain]\n', ['H1'])
    expect('a tag that never closes', good.replace('[SFX: quill scratch]', '[SFX: quill scratch'), ['H1'])
    expect('a note after a blank line', good + '\nSources: none.\n', ['H1n'], 'WARN', ['H1'])
    expect('the closing count and checklist are no notes', good + '\nSPOKEN WORDS: 125 · ESTIMATED RUNTIME: 48.4 s\nCHECK: Hook (<12 words): 10 words\nlast opens one\n', absent=list(CODES))
    expect('an act title is no note', good.replace('\n[VISUAL: Front boots', '\n## ACT TWO\n\n[VISUAL: Front boots'), absent=['H1', 'H1n'])
    expect('bold tags, Windows line ends, small letters', good.replace('AUDIO:', '**Audio:**').replace('[SFX', '[sfx').replace('\n', '\r\n'), absent=list(CODES))
    # H2
    expect('a 12-word hook', swap(1, say='The emperor bet his whole tired army on one very crooked map.'), ['H2'])
    expect('an 11-word hook', swap(1, say='The emperor bet his whole tired army on one crooked map.'), absent=['H2'])
    expect('a silent hook', swap(1, say='(pause 1s)'), ['H2'])
    expect('a year in the hook', swap(1, say='By 1204 the emperor had bet everything on one map.'), ['H2d'], 'WARN')
    expect('In <number>', swap(1, say='In twelve days the emperor lost an army to one map.'), ['H2d'], 'WARN')
    # H3
    for w in ('delving', 'tapestries', 'testament', 'pivotal', 'crucial', 'landscapes', 'underscored', 'realm', 'embarked', 'unveils', 'beacon', 'symphony',
              'little did they know', 'in a world where', 'have you ever wondered', 'today we’re going to', 'today, we\'re going to', 'it is important to note',
              'fast forward to', 'let\'s dive in', 'imagine this', 'the rest is history', 'little did *they* (pause 0.2s) know'):
        expect(f'banned: {w}', swap(9, say=f'Then {w} stopped.'), ['H3'])
    expect('a banned word in a header', heads('MIRROR: we', 'MIRROR: a crucial flaw, we'), ['H3'])
    expect('a banned phrase over two beats', swap(9, say='Then the rest is').replace('Black water', 'history, black water'), ['H3'])
    expect('a banned word in a VISUAL is free', swap(9, vis='Wide landscape, boots halt'), absent=['H3'])
    expect('the Old and the New Testament are names', swap(9, say='Then the Old Testament and New *Testament* stopped.'), absent=['H3'])
    # H4, H5
    expect('and then', swap(9, say='And (pause 0.3s) then the road stopped.'), ['H4'])
    for w in ('Subscribe', 'Follow for more', 'Like and share', 'Thanks for watching', 'See you next', 'Comment below', 'Hit the bell'):
        expect(f'sign-off: {w}', swap(9, say=f'{w} time.'), ['H5'])
    # H6
    for w in ('did not', 'does not', 'do not', 'was not', 'were not', 'is not', 'are not', 'has not', 'have not', 'had not', 'could not', 'would not', 'should not',
              'will not', 'cannot', 'can not', 'they are', 'we are', 'you are', 'it is', 'that is', 'there is', 'he is', 'she is', 'I am', 'I have', 'I will', 'they have',
              'we have', 'you have', 'they will', 'we will', 'you will', 'let us'):
        expect(f'no contraction: {w}', swap(9, say=f'Then {w} here.'), ['H6'])
    expect('a contraction inside quotes is free', swap(13, say='"I did not lie."'), absent=['H6'])
    expect('"who he is" cannot be shortened', swap(9, say="That's who he is."), absent=['H6'])
    # H7
    for w in ('The road was closed.', 'It was never found.', 'He got caught.', "The men weren't told.", "They're quickly beaten.", 'Being led hurts.'):
        expect(f'passive: {w}', swap(9, say=w), ['H7'])
    for w in ('He was born here.', 'The flag was red.', 'It was wicked.', 'He raised it.', '"It was sealed."'):
        expect(f'not passive: {w}', swap(9, say=w), absent=['H7'])
    # H8
    for w in ('He was terrified.', 'They felt so ashamed.', "He's afraid.", 'He looked utterly devastated.'):
        expect(f'a named feeling: {w}', swap(9, say=w), ['H8'], absent=['H7'])
    expect('a named feeling inside quotes is free', swap(9, say='"He was afraid."'), absent=['H8'])
    # H9
    expect('three short sentences in a row', swap(9, say='Then it stopped. Dead. Gone.'), ['H9'])
    expect('three lengths within 3 words, in two bands', swap(8, say='Nine thousand soldiers marched on.'), ['H9'])
    expect('a 17-word sentence', swap(8, say='Nine thousand very tired soldiers marched on for six long days through rain, mud and four empty villages.'), ['H9'])
    expect('no long sentence', build([(v, s, a if len(word_list(clean_audio(a))) < 12 else 'Nine men walked on through the cold rain.') for v, s, a in GOOD_BEATS]), ['H9'])
    expect('no short sentence', build([(v, s, a if len(word_list(clean_audio(a))) > 5 else 'The old road went on for miles.') for v, s, a in GOOD_BEATS]), ['H9'])
    expect('a 21-word quotation', swap(13, say='"I made it up, all of it, the road and the bridge and the hills and the town, all of it."'), ['H9q'], 'WARN')
    expect('too few punchlines', build([(v, s, a if i in (3,) or len(word_list(clean_audio(a))) > 5 else 'The old road went on for miles.') for i, (v, s, a) in enumerate(GOOD_BEATS)]), ['H9s'], 'WARN')
    is_('rhythm: one band', rhythm([{'n': n} for n in (1, 5, 3)]), [(0, 2)])
    is_('rhythm: a spread of 3', rhythm([{'n': n} for n in (10, 13, 11)]), [(0, 2)])
    is_('rhythm: a spread of 4 in two bands', rhythm([{'n': n} for n in (5, 9, 6)]), [])
    is_('rhythm: a long run is one report', rhythm([{'n': n} for n in (3, 3, 3, 3, 14, 3)]), [(0, 3)])
    lens = lambda *says: [s['n'] for s in Stream([{'n': i + 1, 'say': clean_audio(a)} for i, a in enumerate(says)]).sentences]
    is_('a sentence over two lines', lens('He crossed the river', 'at night. Alone.'), [6, 1])
    is_('a line that ends in an ellipsis ends the sentence', lens('He waited…', 'nothing came.'), [2, 2])
    is_('a quotation and its speaker', lens('"Stop!" he said. St. Basil turned in 539 B.C. and left.'), [3, 8])
    is_('a number with a point', lens('It took 3.5 days. Rain — fell.'), [4, 2])
    # H10, H11
    expect('15 words on one picture', swap(8, say='Nine thousand soldiers marched for six long days through rain, mud. Then came empty villages.'), ['H10'])
    expect('too few words for 50 s', build(GOOD_BEATS[:10] + GOOD_BEATS[-2:]), ['H11'])
    expect('125 words do not fill 60 s', heads('LENGTH: 50', 'LENGTH: 60'), ['H11'])
    expect('125 words do not fill 55 s', heads('LENGTH: 50', 'LENGTH: 55'), ['H11'])
    expect('no LENGTH', heads('LENGTH: 50\n', ''), absent=['H11', 'H11m'])
    expect('another channel keeps its own budget', build(GOOD_BEATS[:10] + GOOD_BEATS[-2:], GOOD_HEAD.replace('christian', 'fathom')),
           ['H11c'], 'WARN', absent=['H11'])
    expect('another channel inside the budget', heads('CHANNEL: christian', 'CHANNEL: jobs'), absent=['H11', 'H11c'])
    expect('a 40-second plan', heads('LENGTH: 50', 'LENGTH: 40'), ['H11m'], 'WARN')
    expect('a long script that is short', heads('MODE: short', 'MODE: long'), ['H11'])
    expect('a long script', build(GOOD_BEATS * 10, GOOD_HEAD.replace('short', 'long')), absent=['H11'])
    # H12, H13
    expect('no silence', swap(11, sfx='rain'), ['H12'])
    expect('the only silence comes early', swap(11, sfx='rain').replace('quill scratch', 'HARD SILENCE'), ['H12e'], 'WARN')
    for w in ('a slow riser', 'cinematic boom', 'sub-bass hit', 'sub bass', 'a deep, wooden thud'):
        expect(f'channel sound: {w}', swap(9, sfx=w), ['H13'])
    expect('a denied riser is fine', swap(9, sfx='boots halt, no riser or boom'), absent=['H13'])
    expect('another channel may boom', swap(9, sfx='cinematic boom', head=GOOD_HEAD.replace('christian', 'stickman')), absent=['H13'])
    # H14, H15, H16
    expect('no prop', heads('PROP: the crooked map\n', ''), ['H14'])
    expect('the prop never comes back', heads('the crooked map', 'a sailor\'s mug'), ['H14'])
    expect('the prop is never planted', heads('the crooked map', 'a candle'), ['H14'])
    expect('a plural prop', heads('the crooked map', 'the emperor\'s maps'), absent=['H14'])
    expect('no payoff', heads('PAYOFF: Silence cost the emperor more than the false map did.\n', ''), ['H15'])
    expect('a payoff still in template form', heads('Silence cost the emperor more than the false map did.', '<the ending>'), ['H15'])
    expect('no mirror', heads('MIRROR: we would rather keep quiet than correct a powerful man\n', ''), ['H15m'], 'WARN')
    for w in ('So, silence cost him.', 'In the end he lost.', 'That’s why he lost.', "And that's how he lost.", 'Remember the map.', 'The lesson was dear.'):
        expect(f'wrap-up: {w}', swap(15, say=w), ['H16'], 'WARN')
    # H17, H18
    expect('the voice repeats the picture', swap(9, vis='Boots run, one man kneels', say='Then he knelt.'), ['H17'], 'WARN')
    expect('camera words are no actions', swap(9, vis='Close-up from the left, light on his left hand', say='He left. Close it.'), absent=['H17'])
    rev = GOOD_HEAD.replace('LIVELY', 'REVERENT')
    for w in ('He trips on his cape', 'A smug grin', 'A side-eye', 'A blank stare', 'He slips', 'A pratfall', 'An eye roll'):
        expect(f'reverent: {w}', swap(9, vis=w, head=rev), ['H18'])
    expect('reverent: crickets', swap(9, sfx='cricket chirp', head=rev), ['H18'])
    expect('lively may trip', swap(9, vis='He trips on his cape'), absent=['H18', 'H18x'])
    expect('an exclamation mark in a lively script', swap(9, say='Then the road stopped!'), ['H18x'], 'WARN')

    is_('every code has a planted fault at its own level', sorted(set(CODES.items()) - planted), [])

    # odd input, through the same door as the command line
    def door(fn, arg):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = fn(arg)
        return code, out.getvalue().strip().splitlines()[-1].split(' (')[0]
    is_('the good script at the door', door(run_text, good), (0, 'RESULT: PASS'))
    is_('a faulty script at the door', door(run_text, swap(9, say='And then it stopped.')), (1, 'RESULT: FAIL'))
    is_('a beat in the wrong order at the door', door(run_text, 'AUDIO: No.\n[SFX: rain]\n[VISUAL: rain]\n'), (1, 'RESULT: FAIL'))
    is_('the empty template is not ready', door(run_text, TEMPLATE), (1, 'RESULT: FAIL'))
    is_('the template has three beats and every header', (len(parse(TEMPLATE)['beats']), sorted(parse(TEMPLATE)['head'])), (3, sorted(HEADERS)))
    for name, fn, arg in [('an empty text', run_text, ''), ('spaces only', run_text, ' \n\t\n'), ('headers and no beats', run_text, GOOD_HEAD), ('prose', run_text, 'Hello.\nWorld.'),
                          ('a VISUAL and nothing else', run_text, '[VISUAL: rain]'), ('a file that does not exist', run_file, 'no/such/file.md'),
                          ('a folder', run_file, os.path.dirname(os.path.abspath(__file__)))]:
        is_(name, door(fn, arg), (2, 'RESULT: NOT RUN'))
    for i, t in enumerate(['AUDIO:', 'AUDIO: ???', 'AUDIO: ((([', '[VISUAL]\n[SFX]\nAUDIO: "', 'AUDIO: “ ” " ’', '\0\1AUDIO\nAUDIO: … … …', 'AUDIO: \U0001F600 ٣٣٣ 你好。', '[AUDIO: Yes.]']):
        is_(f'odd input {i + 1} does not crash', door(run_text, t), (1, 'RESULT: FAIL'))

    for b in bad:
        print('FAIL  ' + b)
    print(f'SELF-TEST: {"FAIL" if bad else "PASS"}, {ok} of {ok + len(bad)}')
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser(description='Check a video script against the measurable human-retention rules.')
    ap.add_argument('script', nargs='?', help='the script file (.md or .txt)')
    ap.add_argument('--self-test', action='store_true')
    ap.add_argument('--template', action='store_true', help='print an empty script')
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.template:
        print(TEMPLATE, end='')
        return 0
    return run_file(a.script) if a.script else not_run('no script file given; --template prints an empty one')


if __name__ == '__main__':
    sys.exit(main())
