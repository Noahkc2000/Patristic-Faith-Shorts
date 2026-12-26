#!/usr/bin/env python3
"""STORY CHECK of a beat sheet (skill christian-storytelling-master, owner 2026-12-22). Christian channel.

    python tools/qa_story.py <video>                      # reads docs/<video>/beats.md
    python tools/qa_story.py path/to/beats.md [--words W.json] [--script S.txt]
    python tools/qa_story.py <video> --say                # every row, with what it means
    python tools/qa_story.py <video> --human              # the human script rule (or the line "script rule: human" in the sheet):
                                                          # sentences of 12 to 16 words are allowed, a payoff every 9 s at most
    python tools/qa_story.py <video> --vo                 # the narration only, one beat a line (the text to record)
    python tools/qa_story.py <video> --vo --out voiceover/scripts/<video>.txt   # ... written as the script file
    python tools/qa_story.py --template <video> [--beats 11] [--dur 45]   # an empty sheet (never over an existing one)
    python tools/qa_story.py --self-test

A beat sheet is the story of one Short, beat by beat, four fields a beat:
    [TIME / BEAT]   [VOICEOVER]   [2D VISUAL & CHARACTER ACTING]   [SFX & PACING]
Format and every allowed word: .claude/skills/christian-storytelling-master/references/BEAT_SHEET.md

It checks the six pillars of the skill:
  1 the hook (a question, a kind of tension, a first frame, nothing cheap)
  2 BUT / THEREFORE links, a turn every 8 s at most, never "and then"
  3 a want, a stake and a human struggle, known early; reverence on holy figures; no church label
  4 four fields a beat; sentences under 12 words; what the voice ADDS; the words fit their time
  5 pace that changes, a hold and a silence before the reveal, a payoff every 15 s at most, each opening a question
  6 the answer is the last line: short, no wrap-up, no moral shape, a loop
When src/data/<video>_words.json or voiceover/scripts/<video>.txt exist it also checks the sheet against the recording.

Score = 100 - 12 a FAIL - 4 a WARN. PASS = 85 or more and no FAIL. Exit 1 otherwise.
It does not score what another tool owns (line-1 length: qa_script.py; the first proof by 7 s: hook_scorecard.py; the
question itself: qa_question.py); it reports those as INFO. What only a person can judge is listed at the end."""
import argparse, difflib, json, os, re, sys, tempfile

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPS = 157 / 60.0                      # Marcus, measured on four real voiceovers (qa_script.py uses the same number)
LPS = 11.6                            # letters a second inside a line (our voiceovers, docs/research/ULTRA_2026-12/31_NARRATOR.md)

# ---------------------------------------------------------------- the words the sheet may use
TENSIONS = ('gap', 'misread', 'stakes', 'turning')
LINKS = ('HOOK', 'BUT', 'THEREFORE', 'BECAUSE', 'AND')
PAYS = ('PROOF', 'STEP', 'REVEAL', 'INSIGHT', 'MAIN')
ADDS = ('WHO', 'WHEN', 'WHERE', 'NUMBER', 'WHY', 'THOUGHT', 'QUOTE', 'MEANING', 'QUESTION', 'UNSEEN', 'ECHO', 'SILENT')
PACES = ('FAST', 'STEADY', 'HOLD')
PLANTS = ('STAKE', 'WANT', 'CLUE')
KNOWN_KEYS = {'link', 'plants', 'pays', 'opens', 'holds', 'turn', 'adds', 'read', 'frame0', 'shot', 'seen', 'acting',
              'contrast', 'text', 'holy', 'place', 'pace', 'sound', 'silence', 'score', 'loop',
              'pic', 'tone'}      # pic, tone: the picture bank's choice for the beat (tools/picture_pick.py, opt-in, 2026-12-25)
SPINE_KEYS = {'video', 'title', 'length', 'message', 'question', 'gap_word', 'tension', 'answer', 'who', 'want', 'stake',
              'struggle', 'in_text', 'ours', 'holy', 'ledger', 'loop', 'words', 'script', 'type', 'date'}

FIELD_RE = [
    ('time', re.compile(r'^[\s*_`>]*\[\s*TIME\s*/\s*BEAT\s*\][*_`]*\s*(.*)$', re.I)),      # "**[TIME / BEAT]**" is read too
    ('vo', re.compile(r'^[\s*_`>]*\[\s*VOICE\s*-?\s*OVER\s*\][*_`]*\s*(.*)$', re.I)),
    ('vis', re.compile(r'^[\s*_`>]*\[\s*2D\s+VISUAL\s*(?:&|AND)\s*CHARACTER\s+ACTING\s*\][*_`]*\s*(.*)$', re.I)),
    ('sfx', re.compile(r'^[\s*_`>]*\[\s*SFX\s*(?:&|AND)\s*PACING\s*\][*_`]*\s*(.*)$', re.I)),
]
FIELD_NAME = {'time': '[TIME / BEAT]', 'vo': '[VOICEOVER]', 'vis': '[2D VISUAL & CHARACTER ACTING]', 'sfx': '[SFX & PACING]'}
BEAT_RE = re.compile(r'^\s*#{2,4}\s+([Bb]\d+[a-z]?)\b\s*[·:\-–—.]?\s*(.*)$')
KEY_RE = re.compile(r'^\s*[-*]\s*([A-Za-z][A-Za-z_0-9 ]{0,18}?)\s*:\s*(.*)$')     # the spine ("- in text: ...")
BKEY_RE = re.compile(r'^\s*[-*]\s*([A-Za-z][A-Za-z_0-9]{0,18})\s*:\s*(.*)$')      # inside a beat a key is ONE word
TIME_RE = re.compile(r'(\d+(?:\.\d+)?)\s*s?\s*(?:-|–|—|\bto\b)\s*(\d+(?:\.\d+)?)')
WORD_RE = re.compile(r"[A-Za-z0-9]+(?:[’'\-][A-Za-z0-9]+)*")
QTOK_RE = re.compile(r'[“”"]|' + WORD_RE.pattern)
ABBR_RE = re.compile(r'\b(St|Mt|Dr|Mr|Mrs|Ms|vs|ca|cf)\.')
BOOK_RE = re.compile(r'\b(Gen|Ex|Exod|Lev|Num|Deut|Josh|Judg|Sam|Kgs|Chr|Neh|Ps|Pss|Prov|Eccl|Isa|Jer|Lam|Ezek|Dan|Hos|Mic|Hab|Zeph|Hag|'
                     r'Zech|Mal|Matt|Mk|Lk|Jn|Rom|Cor|Gal|Eph|Phil|Col|Thess|Tim|Tit|Heb|Jas|Pet|Rev|ch|chs|v|vv)\.(?=\s*\d)')
INITIALS_RE = re.compile(r'\b((?:[A-Z]\.){2,})')            # B.C., A.D.
HUMAN_RE = re.compile(r'^\s*(?:[-*]\s+)?script rule\s*:\s*human\s*(?:\(.*\))?\.?\s*$', re.I)    # opt-in (skill human-retention-scriptwriter)
SILENT_RE = re.compile(r'^\(?\s*(no words|silent|silence|no narration|-+)\s*\)?\.?$', re.I)

STOP = set('''a an the and or but so then than that this these those there here it its is are was were be been being am do does did
done have has had having i you he she we they me him her us them my your his our their mine yours of in on at by for from to
into onto out up down over under off with without about as if not no nor yes who whom whose what which when where why how all
any both each few more most other some such only own same too very can will just should would could may might must shall one
two three also even still yet ever never again once says said say'''.split())

BANNED_OPEN = re.compile(r"^\W*(hey|hi|hello|welcome|today,? we|in this video|in today'?s video|have you ever wondered|"
                         r"did you know|what if i told you|let me tell you|let'?s dive|once upon a time)\b", re.I)
CLICKBAIT = (r"(you won'?t believe|shocking|insane|mind[- ]?blowing|this changes everything|scholars are baffled|"
             r"nobody tells you|they don'?t want you to know|the truth they hide|100 ?% proof|wait for the end|"
             r"the secret the church)")
WRAP = (r"(and that'?s why|in the end\b|the lesson\b|the moral\b|remember this|so remember|next time you|to sum up|"
        r"in conclusion|that'?s the story|follow for more|like and subscribe|\bsubscribe\b|comment below|"
        r"thanks for watching|god bless|\bamen\b|let us pray|share this)")
MORAL = (r"(^\W*(don'?t|do not|remember|be the|be a|go and|let us|let'?s|may we|ask yourself|never forget|always remember)\b|"
         r"\b(you|we) (should|must|need to|have to|ought to)\b|\bthat('s| is) why\b|\bit'?s whether you|\bwhen we forget\b|"
         r"\bwill you\b)")
LABEL_FAIL = (r"(in the orthodox church|we orthodox|according to orthodoxy|orthodoxy teaches|eastern tradition teaches|"
              r"the orthodox (church )?(teaches|says|believes|still))")
LABEL_WARN = r"\b(orthodox|catholics?|protestants?|evangelicals?|baptists?|lutherans?)\b"
INSIDER = r"\b(theotokos|pascha|homoousios|hypostasis|liturgy|patristic|septuagint|theosis|kenosis|eschatolog\w+|soteriolog\w+|christolog\w+)\b"
DEEP = (r"\b(sub[- ]?bass|sub[- ]?hits?|bass (hit|drop|boom)s?|(deep|low|heavy|big|cinematic|trailer|epic)\s+(hits?|thuds?|thumps?|booms?|impacts?)|"
        r"booms?|risers?|braams?|stingers?|impact hits?|whoosh[- ]hits?)\b")
THUD = r"\b(thuds?|thumps?)\b"                              # alone it warns: name the real thing that makes the sound
SOFT_REAL = r"\b(soft|small|light|quiet|muffled|dull|real|faint|gentle)\b"
HOOK_SOUND = r"\b(score|music|whoosh|swish|ambience|ambient bed)\b"
# NEVER on a holy figure. A face that Scripture itself sometimes gives a saint (fear, fury, laughter) is in FACE_TEXT:
# it fails on Christ, Mary and angels, and on anyone else it needs its verse in the spine's in_text.
FACE_NEVER = (r"\b(grin(s|ned|ning)?|smirk(s|ed|ing)?|snarl(s|ed|ing)?|sneer(s|ed|ing)?|scream(s|ed|ing)?|shriek(s|ed|ing)?|"
              r"panic(s|ked|king)?|goofy|slapstick|wink(s|ed|ing)?|teeth|toothy|jaw[- ]drop(s|ped|ping)?|jaw drops|open[- ]mouthed|"
              r"round,? open mouth|wide[- ]open mouth|mouth (hangs|hanging|falls|fell|wide|gaping) open|gap(e|es|ed|ing)|cower(s|ed|ing)?)\b")
FACE_TEXT = {'fear': r"\b(terror|terrified|afraid|fear(s|ed|ful)?|frightened|scared)\b",
             'fury': r"\b(rage(s|d)?|raging|furious|fury)\b",
             'laughter': r"\b(laugh(s|ed|ing|ter)?|giggl(e|es|ed|ing))\b"}
TEXT_SAYS = {'fear': r"\b(afraid|fear\w*|frighten\w*|terrif\w*|terror|scared|trembl\w*)\b",
             'fury': r"\b(rage\w*|raging|furious|fury|anger\w*|angry|wrath)\b", 'laughter': r"\blaugh\w*\b"}
ANY_FACE = '|'.join([FACE_NEVER] + list(FACE_TEXT.values()))
FORBID_CAM = r"\b(dutch|shak(e|es|ing|y)|whip(s|ped)?|punch(es)?[- ]?in|crash[- ]zoom|snap[- ]zoom|worm'?s[- ]eye|smash cut|flash cut)\b"
STRICT_HOLY = re.compile(r"\b(jesus|christ|lord|saviou?r|messiah|son of god|son of man|god|heavenly father|god the father|holy spirit|"
                         r"the spirit|mary(?!\s+(magdalene|of\s+\w+|and\s+martha))|theotokos|virgin|mother of (jesus|god|the lord|christ)|"
                         r"angels?|archangels?|gabriel|michael|raphael|cherub\w*|seraph\w*)\b", re.I)
GRAPHIC = r"\b(gore|gory|blood spurt|pool of blood|entrails|severed|decapitat\w+|disembowel\w*)\b"
CHANGE = r"(->|→|;|\b(cut|then|push|pull|tilt|pan|track|crane|jib|drift|rack|arc|truck|rises?|snaps?)\b)"


# ---------------------------------------------------------------- small helpers
def words(s):
    return WORD_RE.findall(s or '')


def norm(w):
    return re.sub(r'[^a-z0-9]', '', (w or '').lower().replace('’', "'"))


def content(s):
    return [norm(w) for w in words(s) if norm(w) not in STOP and len(norm(w)) >= 3]


def same(a, b):
    if a == b:
        return True
    lo, hi = (a, b) if len(a) <= len(b) else (b, a)
    return len(lo) >= 3 and hi.startswith(lo) and len(hi) - len(lo) <= 3


def shared(a_words, b_words):
    return sorted({a for a in a_words for b in b_words if same(a, b)})


def spoken_words(s):
    """About how many words the narrator says (a figure like 125 is said as about three words)."""
    n = 0
    for w in words(s):
        n += (1 if len(w) <= 2 else 3) if w.isdigit() else 1
    return n


def split_sentences(text):
    t = re.sub(r'\.{3}|…', ' ', text or '')              # a written pause is not the end of a sentence
    t = re.sub(r'(?<=\d)\.(?=\d)', '·', t)                # 8.5 is one number
    t = ABBR_RE.sub(lambda m: m.group(1), t)
    t = BOOK_RE.sub(lambda m: m.group(1), t)
    src = t

    def initials(m):                                      # "539 B.C." ends a sentence only before a new one, or at the end
        rest = src[m.end():]
        return m.group(1).replace('.', '') + ('.' if (not rest.strip() or re.match(r'\s+["“]?[A-Z]', rest)) else '')
    t = INITIALS_RE.sub(initials, src)
    t = re.sub(r'\s+', ' ', t).strip()
    return [p.strip() for p in re.findall(r'[^.!?]+(?:[.!?]+["”’\')\]]*|$)', t) if re.search(r'[A-Za-z0-9]', p)]


def hits_at(pattern, text):
    """(position, word) of each match of pattern in text that is not denied just before it: 'no shake', 'never grinning',
    'no dutch angle, shake or whip'. A denial stops at 'but' ('not calm but terrified') and at a comma that carries
    no list on ('no tears, laughing')."""
    text = (text or '').replace('’', "'")
    out = []
    for m in re.finditer(pattern, text, re.I):
        before, d = text[max(0, m.start() - 46):m.start()], None
        for d in re.finditer(r"\b(no|not|never|without|nor|nothing|neither)\b", before, re.I):
            pass                                              # the last denial word before the match
        if d:
            between, after = before[d.end():], text[m.end():m.end() + 12]
            if not re.search(r"[.;:]|\bbut\b", between, re.I):
                listed = re.search(r"\b(or|nor)\b", between, re.I) or re.match(r"\s*,?\s*(or|nor)\b", after, re.I)
                if (',' not in between and len(between) <= 24) or (',' in between and listed):
                    continue
        out.append((m.start(), m.group(0).strip()))
    return out


def hits(pattern, text):
    return [w for _, w in hits_at(pattern, text)]


def first_upper_tokens(value):
    """The capital words a value starts with: 'WHO, WHERE (the window)' -> ['WHO', 'WHERE']."""
    head = re.split(r'[(\[]|\s[-–—]\s|[–—]|:', value or '', maxsplit=1)[0]
    return [t for t in re.split(r'[\s,+/&|]+', head.strip()) if t]


def fmt_t(x):
    return f'{x:.2f}'.rstrip('0').rstrip('.') if x is not None else '?'


def caps(value):
    """The capital words outside brackets: 'STAKE, CLUE (the WANT comes later)' -> STAKE, CLUE."""
    return re.findall(r'\b[A-Z]{3,}\b', re.sub(r'\([^)]*\)|\[[^\]]*\]', ' ', value or ''))


ARTS = r"the|an?|his|her|their|our|saint|st\.?|holy|young|old|risen"
ART = re.compile(r'^(' + ARTS + r')\s+', re.I)
SUBJ_RE = re.compile(r'^\s*([^:]{1,60}?[A-Za-z)\]])\s*:\s+')       # "the king: fury" (never the colon of "Daniel 3:22")
NOBODY = re.compile(r'^\W*(none|nobody|no one|-+)\W*$', re.I)
BODY = (r"(?:face|faces|mouth|mouths|eyes?|lips?|brows?|jaw|teeth|expression|head|heads|smile|look|gaze|cheeks?|voice|hands?|palms?|"
        r"fists?|fingers?|shoulders?|body|bodies|arms?|wrists?|knees?|legs?|feet|foot|back|hair|beard|chin|chest|breath|tears?)")
ADJ = set('own open left right whole two both free freed bound raised lifted closed bare one steady calm shut wide half other'.split())
LEAD = r"(?:(?:and|but|then|now|still|while|as|when|so|here|there|only)\s+)*"
POSS = r"(?:'s|s'|')"
NUMBERISH = set('one two three four five six seven eight nine ten eleven twelve first second third fourth fifth sixth seventh '
                'twelfth others rest both all'.split())
VERBISH = set('is are was were be stand stands stood walk walks walked kneel kneels knelt sit sits sat stay stays look looks looked '
              'turn turns turned step steps come comes came go goes went fall falls fell rise rises rose do does did have has had '
              'will can keep keeps kept hold holds held lift lifts bow bows pray prays stop stops wait waits watch watches see sees '
              'say says speak speaks answer answers remain remains still never just now all each both together not'.split())
SUBSPLIT = re.compile(r",|\bbut\b|\bwhile\b|\bthen\b|\band\s+(?=(?:the|an?|his|her|their|two|three|both|all)\b)", re.I)
NEWSUBJ = re.compile(r"^" + LEAD + r"(?:the|an?|his|her|their|its|some|many|other|another|no one|nobody|everyone|everybody)\b"
                     r"\s*(?P<n1>[A-Za-z'-]+)?(?:\s+(?P<n2>[A-Za-z'-]+))?", re.I)


def strip_art(name):
    n = re.sub(r'\(.*?\)', ' ', name or '').strip()
    while ART.match(n):
        n = ART.sub('', n, count=1).strip()
    return n


def holy_names(text):
    """'the three (Shadrach, Meshach and Abednego), the fourth (an angel)' -> three, Shadrach, Meshach, Abednego, fourth, angel:
    each {name (lower case, no article), proper (a proper name?), strict (Christ, Mary, an angel: the strict guard)}.
    A bracket holds a group's members, or says who an unnamed figure is."""
    out, seen = [], set()
    for m in re.finditer(r'([^,;()]+)?(?:\(([^)]*)\))?', text or ''):
        if not (m.group(1) or m.group(2)):
            continue
        strict = bool(STRICT_HOLY.search((m.group(1) or '') + ' ' + (m.group(2) or '')))
        for gi, chunk in enumerate((m.group(1), m.group(2))):
            for piece in re.split(r',|;|\band\b|&', chunk or ''):
                n = strip_art(piece)
                if not n or NOBODY.match(n) or (gi == 1 and (len(n.split()) > 3 or re.search(r'\d', n))):
                    continue                                  # "(an angel, in the king's words, 3:28)": only "angel" is a name
                if n.lower() not in seen:
                    seen.add(n.lower())
                    out.append({'name': n.lower(), 'proper': bool(re.match(r'^[A-Z]', n)), 'strict': strict})
    return out


def _rx(a):
    return re.escape(a['name']).replace(r'\ ', r'\s+')


def _is_body(n1, n2):
    return bool(n1 and re.fullmatch(BODY, n1, re.I)) or bool(n1 and n1.lower() in ADJ and n2 and re.fullmatch(BODY, n2, re.I))


def colon_subject(prefix, aliases):
    """The holy figure named before a colon ('Shadrach, Meshach: ...', "Daniel's face: ..."), or None for someone else
    ("Daniel's guards: ...", 'the three officials: ...')."""
    for piece in re.split(r',|&|/|\band\b', prefix):
        n = strip_art(piece).lower().replace('’', "'")
        if not n:
            continue
        for a in aliases:
            name = a['name']
            if n == name:
                return a
            m = re.match(r'^' + re.escape(name) + POSS + r"\s+(?:own\s+)?([a-z-]+)$", n)
            if m:
                if re.fullmatch(BODY, m.group(1)):
                    return a
                continue
            if re.search(BODY + r"\s+of\s+(?:the\s+)?" + re.escape(name) + r'$', n):
                return a
            if a['proper'] and (n.startswith(name + ' ') or n.endswith(' ' + name)):
                return a
    return None


def start_subject(sub, aliases):
    """The holy figure a clause STARTS with ('Daniel laughed', 'the fourth walks'), or None ('the watchers laugh at Daniel',
    "Daniel's guards laugh", 'the three officials lean in')."""
    for a in aliases:
        art = r"(?:(?:" + ARTS + r")\s+)" + ('*' if a['proper'] else '+')
        m = re.match(r"^\s*" + LEAD + art + _rx(a) + r"\b(?P<poss>" + POSS + r")?\s*(?P<next>[A-Za-z'-]+)?(?:\s+(?P<n2>[A-Za-z'-]+))?", sub, re.I)
        if not m:
            continue
        nxt = (m.group('next') or '').lower()
        if m.group('poss'):
            if _is_body(nxt, m.group('n2')):
                return a
            continue
        if a['proper'] or a['name'] not in NUMBERISH or not nxt or nxt in VERBISH or re.fullmatch(ANY_FACE, nxt, re.I):
            return a
    return None


def body_subject(sub, aliases):
    """'a grin on Daniel's face', 'the face of the fourth': the holy figure whose face or body the clause names."""
    for a in aliases:
        art = '' if a['proper'] else r"(?:the|an?|his|her|their)\s+"
        if (re.search(r"\b" + art + _rx(a) + POSS + r"\s+(?:own\s+)?" + BODY + r"\b", sub, re.I)
                or re.search(r"\b" + BODY + r"\s+of\s+(?:the\s+)?" + _rx(a) + r"\b", sub, re.I)):
            return a
    return None


def holy_spans(clause, aliases):
    """Cut one clause into its parts (at commas, 'but', 'while', 'then', 'and the ...') and say whom each part is about:
    [(start, end, holy figure or None)]. A part with no subject of its own keeps the subject of the part before it."""
    clause = clause.replace('’', "'")
    m = SUBJ_RE.match(clause)
    base = m.end() if m else 0
    cur = colon_subject(m.group(1), aliases) if m else None
    starts, ends = [base], []
    for mm in SUBSPLIT.finditer(clause, base):
        ends.append(mm.start())
        starts.append(mm.end())
    ends.append(len(clause))
    spans = []
    for i, (s0, s1) in enumerate(zip(starts, ends)):
        sub = clause[s0:s1]
        if not (i == 0 and m):
            a = start_subject(sub, aliases) or body_subject(sub, aliases)
            if a:
                cur = a
            else:
                ns = NEWSUBJ.match(sub.strip())
                other = (ns and not _is_body(ns.group('n1'), ns.group('n2'))) or re.match(r"^\s*" + LEAD + r"[A-Z][a-z]+", sub)
                if other or (i == 0 and not m):
                    cur = None
        spans.append((s0, s1, cur))
    return spans


def text_says(in_text, family):
    """Does the spine's in_text line give a verse for this feeling? ('Peter afraid: Matthew 14:30'; not 'their fear is not stated')"""
    for seg in re.split(r'[·;|]|\.\s', in_text or ''):
        if (re.search(TEXT_SAYS[family], seg, re.I) and re.search(r'\d+:\d+', seg)
                and not re.search(r"\b(not|no|never|nowhere|silent)\b|n't", seg, re.I)):
            return True
    return False


# ---------------------------------------------------------------- reading the sheet
def parse(text):
    spine, beats, cur, field, lastkey, in_spine = {}, [], None, None, None, True
    for ln, raw in enumerate(text.splitlines(), 1):
        line = raw.rstrip()
        if HUMAN_RE.match(line):                          # a switch for the whole sheet, wherever it stands; never narration
            spine['script_rule'] = 'human'
            continue
        mb = BEAT_RE.match(line)
        if mb:
            cur = {'id': 'B' + mb.group(1)[1:], 'title': mb.group(2).strip(), 'line': ln, 'has': [], 'keys': {}, 'where': {},
                   'unknown': [], 'free': {'time': [], 'vo': [], 'vis': [], 'sfx': []}}
            beats.append(cur)
            field, lastkey, in_spine = None, None, False
            continue
        if in_spine:                                      # the spine: only before the first beat, only its own keys
            mk = KEY_RE.match(line)
            if mk:
                k = mk.group(1).strip().lower().replace(' ', '_')
                if k in SPINE_KEYS and k not in spine:
                    spine[k] = mk.group(2).strip()
            continue
        if line.lstrip().startswith('#'):                  # any other heading closes the beat (an act title, notes at the end)
            cur, field = None, None
            continue
        if cur is None:
            continue
        hit = None
        for name, rx in FIELD_RE:
            mf = rx.match(line)
            if mf:
                hit = (name, mf.group(1).strip())
                break
        if hit:
            field, lastkey = hit[0], None
            if field not in cur['has']:
                cur['has'].append(field)
            if hit[1]:
                cur['free'][field].append(hit[1])
            continue
        if field is None or not line.strip():
            continue
        mk = BKEY_RE.match(line)
        if mk and mk.group(1).lower() in KNOWN_KEYS:
            k = mk.group(1).lower()
            cur['keys'].setdefault(k, []).append(mk.group(2).strip())
            cur['where'][k] = field
            lastkey = k
            continue
        if mk and not (field == 'vo' and mk.group(1)[:1].isupper()):
            cur['unknown'].append(mk.group(1).lower())     # "- add: WHY": a typo must not become narration
            lastkey = '?'
            continue
        if lastkey and raw[:1] in (' ', '\t'):             # a key's value running on to the next line (never narration)
            if lastkey != '?':
                cur['keys'][lastkey][-1] += ' ' + line.strip()
            continue
        if field == 'vo':                                  # narration; "- Then a voice: Daniel was alive." is narration too
            cur['free']['vo'].append(re.sub(r'^\s*[-*]\s+', '', line).strip())
            lastkey = None
        else:
            cur['free'][field].append(line.strip())
    for b in beats:
        m = TIME_RE.search(' '.join(b['free']['time']))
        b['t0'], b['t1'] = (float(m.group(1)), float(m.group(2))) if m else (None, None)
        vo_lines = [l for l in b['free']['vo'] if l]
        b['silent'] = (not vo_lines) or all(SILENT_RE.match(l) for l in vo_lines)
        b['vo'] = '' if b['silent'] else ' '.join(vo_lines)
        b['k'] = lambda name, b=b: ' | '.join(b['keys'].get(name, []))
    return spine, beats


def quoted_share(sentences):
    """For the sentences of ONE beat: the share of each sentence's words that stand inside quotation marks, and whether a
    mark is still open at the end of the beat. One quoted word does not make a long sentence a quotation."""
    shares, inside = [], False
    for s in sentences:
        n = q = 0
        for tok in QTOK_RE.findall(s):
            if tok == '“':
                inside = True
            elif tok == '”':
                inside = False
            elif tok == '"':
                inside = not inside
            else:
                n, q = n + 1, q + (1 if inside else 0)
        shares.append(q / n if n else 0.0)
    return shares, inside


# ---------------------------------------------------------------- the check
class Rows:
    def __init__(self):
        self.rows = []

    def add(self, pillar, level, code, msg):
        self.rows.append((pillar, level, code, msg))

    def codes(self, level=None):
        return [c for _, l, c, _ in self.rows if level is None or l == level]


def check(spine, beats, opts=None):
    opts = opts or {}
    human = bool(opts.get('human')) or spine.get('script_rule') == 'human'      # off = every rule below is the old one
    R, F = Rows(), {}
    if not beats:
        R.add(4, 'FAIL', 'F0', 'no beats found: a beat starts with a line like "### B01 · THE HOOK"')
        return R, F
    timed = [b for b in beats if b['t0'] is not None]
    ml = re.search(r'\d+(?:\.\d+)?', spine.get('length', ''))        # "30 s (0:30)" is 30, never 30030
    said = float(ml.group(0)) if ml else 0.0
    length = timed[-1]['t1'] if timed else said                      # the beats are the clock; the spine's length is checked against them
    last, first = beats[-1], beats[0]
    ids = lambda bs: ', '.join(b['id'] for b in bs)

    # sentences of the whole narration, in order
    sents, qflags, unpaired = [], [], []                   # (beat, text) · is it a quotation · beats with a mark left open
    for b in beats:
        ss = split_sentences(b['vo'])
        shares, still_open = quoted_share(ss)
        sents += [(b, s) for s in ss]
        qflags += [x >= 0.6 for x in shares]
        if still_open:
            unpaired.append(b)
    line1 = sents[0][1] if sents else ''
    lastline = sents[-1][1] if sents else ''
    total_words = sum(len(words(b['vo'])) for b in beats)
    F.update(length=length, beats=len(beats), words=total_words, line1=line1, lastline=lastline)

    # ============ PILLAR 4: the four fields (first, the rest leans on them)
    miss = [(b, [FIELD_NAME[f] for f in ('time', 'vo', 'vis', 'sfx') if f not in b['has']]) for b in beats]
    miss = [(b, m) for b, m in miss if m]
    if miss:
        R.add(4, 'FAIL', 'F1', 'a beat without all four fields: ' + '; '.join(f'{b["id"]} has no {" ".join(m)}' for b, m in miss))
    else:
        R.add(4, 'PASS', 'F1', f'all {len(beats)} beats have the four fields')
    notime = [b for b in beats if b['t0'] is None]
    if notime:
        R.add(4, 'FAIL', 'F7', f'no times on {ids(notime)}: write them as seconds, "7.68-10.28", after [TIME / BEAT]')
    need = [(b, [k for k in ('seen', 'acting', 'pace', 'sound') if not b['k'](k)]) for b in beats]
    need = [(b, m) for b, m in need if m]
    if need:
        R.add(4, 'FAIL', 'F2', 'needed keys missing: ' + '; '.join(f'{b["id"]}: {", ".join(m)}' for b, m in need))
    else:
        R.add(4, 'PASS', 'F2', 'every beat says what is seen, the acting, the pace and the sound')
    unk = [(b, k) for b in beats for k in b.get('unknown', [])]
    if unk:
        R.add(4, 'WARN', 'F2u', 'a key the sheet does not know (a typo?): ' + '; '.join(f'{b["id"]}: "{k}"' for b, k in unk)
              + '. The keys: ' + ', '.join(sorted(KNOWN_KEYS)))
    odd = [(b, k, v) for b in beats for k in ('pic', 'tone') for v in b['keys'].get(k, [])
           if not (re.fullmatch(r'(literal|[a-z]+(\.[a-z0-9\-]+)+)([,;\s]+(literal|[a-z]+(\.[a-z0-9\-]+)+))*', v.split('#')[0].strip(' `*.').replace('`', ''), re.I) if k == 'pic'
                   else re.fullmatch(r'light|solemn', v.split('#')[0].strip(' `*.'), re.I))]
    if odd:                                                # free words here are read by no other check: say so
        R.add(4, 'WARN', 'F2p', 'a PIC line holds `literal` or bank ids, a TONE line `light` or `solemn`, nothing else (words here are checked by nobody; write them in seen: or acting:): '
              + '; '.join(f'{b["id"]}: {k}: "{v[:40]}"' for b, k, v in odd))
    twice = [(b, k) for b in beats for k in ('pace', 'adds', 'turn', 'frame0', 'silence') if len(b['keys'].get(k, [])) > 1]
    if twice:
        R.add(4, 'WARN', 'F2d', 'a key written twice in one beat (only the first is read): ' + '; '.join(f'{b["id"]}: {k}' for b, k in twice))
    noshot = [b for b in beats if not b['k']('shot')]
    if noshot:
        R.add(4, 'WARN', 'F2s', f'no shot: line (size, angle, move) on {ids(noshot)}')
    gaps = []
    if not notime:
        if first['t0'] > 0.05:
            R.add(1, 'FAIL', 'H1', f'the first beat starts at {fmt_t(first["t0"])} s: the hook starts at 0')
        for a, b in zip(beats, beats[1:]):
            if abs(b['t0'] - a['t1']) > 0.06:
                gaps.append(f'{a["id"]} ends {fmt_t(a["t1"])}, {b["id"]} starts {fmt_t(b["t0"])}')
        bad = [b for b in beats if b['t1'] <= b['t0']]
        if gaps or bad:
            R.add(4, 'FAIL', 'F7', 'times are not one unbroken line: ' + '; '.join(gaps + [f'{b["id"]} ends before it starts' for b in bad]))
        else:
            R.add(4, 'PASS', 'F7', f'the beats run without a gap from 0 to {fmt_t(last["t1"])} s')
        if said and abs(last['t1'] - said) > 2.0:
            R.add(4, 'FAIL', 'F7e', f'the last beat ends at {fmt_t(last["t1"])} s but the spine says the video is {fmt_t(said)} s: one of them is wrong')
        elif said and abs(last['t1'] - said) > 0.5:
            R.add(4, 'WARN', 'F7e', f'the last beat ends at {fmt_t(last["t1"])} s but the spine says the video is {fmt_t(said)} s')
    # sentence length
    long_plain = [(b, s, len(words(s))) for (b, s), q in zip(sents, qflags) if not q and len(words(s)) >= 12]
    long_quote = [(b, s, len(words(s))) for (b, s), q in zip(sents, qflags) if q and len(words(s)) >= 17]
    too_long = [x for x in long_plain if x[2] > 16] + [x for x in long_quote if x[2] > 22]
    show = lambda x: f'{x[0]["id"]} ({x[2]} words) "{x[1][:70]}"'
    if too_long:
        R.add(4, 'FAIL', 'F3', 'a sentence nobody can say in one breath: ' + '; '.join(show(x) for x in too_long))
    mid = [] if human else [x for x in long_plain if x[2] <= 16]
    if len(mid) >= 3:
        R.add(4, 'FAIL', 'F3', f'{len(mid)} sentences of 12 words or more (two is the most): ' + '; '.join(show(x) for x in mid))
    else:
        for x in mid:
            R.add(4, 'WARN', 'F3', f'a sentence of 12 words or more (11 is the limit, split it or cut a word): {show(x)}')
    for x in [q for q in long_quote if q[2] <= 22]:
        R.add(4, 'WARN', 'F3q', f'a quotation over 16 words (shorten it, keep the sense): {show(x)}')
    if unpaired:
        R.add(4, 'WARN', 'F3u', f'a quotation mark is opened and never closed ({ids(unpaired)})')
    if not too_long and not mid and not long_quote:
        R.add(4, 'PASS', 'F3', f'no sentence is over 16 words ({len(sents)} sentences; the human script rule is on: 12 to 16 words is allowed, as often as you like)'
              if human else f'every sentence is under 12 words ({len(sents)} sentences; a quotation may run to 16)')
    F['long'] = len(mid) + len(too_long)
    # what the voice adds
    spoken = [b for b in beats if not b['silent']]
    if not spoken:
        R.add(4, 'FAIL', 'F0v', 'no narration in any beat: write the words under [VOICEOVER] (a beat with none says "(no words)")')
    else:
        if first['silent']:
            R.add(1, 'FAIL', 'H1v', 'beat 1 has no words: the first word is heard by 0.2 s')
        if last['silent']:
            R.add(6, 'FAIL', 'E1v', 'the last beat has no words: the answer is the last LINE, said as the picture lands')
    bad_adds, echo = [], []
    for b in spoken:
        toks = [t.upper() for t in first_upper_tokens(b['k']('adds')) if t.upper() not in ('AND', 'THEN', 'PLUS')]
        if not toks or any(t not in ADDS for t in toks):
            bad_adds.append(b)
        elif 'ECHO' in toks and b is not last and (b['t0'] or 0) >= 7.0:
            echo.append(b)
    if bad_adds:
        R.add(4, 'FAIL', 'F4', f'no "- adds:" under [VOICEOVER] (or a word that is not one of {" ".join(ADDS)}) on {ids(bad_adds)}')
    if echo and len(echo) > max(1, len(spoken) // 4):
        R.add(4, 'FAIL', 'F4e', f'the voice only says what the picture shows in {len(echo)} beats ({ids(echo)}): give the voice the reason or the cost, or cut the words')
    else:
        for b in echo:
            R.add(4, 'WARN', 'F4e', f'{b["id"]}: the voice says what the picture already shows ("{b["vo"][:60]}"): cut the words, or let the voice give the reason or the cost')
    if not bad_adds and not echo:
        R.add(4, 'PASS', 'F4', 'every spoken beat says what the voice adds; no echo after 7 s')
    F['echo'] = len(echo)
    # the words fit the time (an estimate, until the real word times exist)
    if not notime and not opts.get('real_times'):
        tight = []
        for b in spoken:                                   # two estimates; the beat gets the benefit of the kinder one
            letters = sum(len(re.sub(r'[^A-Za-z0-9]', '', w)) for w in words(b['vo']))
            by_letters = letters / LPS + 0.2 * max(0, len(split_sentences(b['vo'])) - 1)
            needs, slot = min(spoken_words(b['vo']) / WPS, by_letters), b['t1'] - b['t0']
            if needs > slot * 1.15 + 0.3:
                tight.append(f'{b["id"]} needs about {needs:.1f} s, has {slot:.1f} s')
        if tight:
            R.add(4, 'WARN', 'F6', 'the words do not fit their beat at Marcus\'s pace (never speed him up: cut words or give time): ' + '; '.join(tight))
        else:
            R.add(4, 'PASS', 'F6', 'the words of every beat fit its time at 157 words a minute')
    if not notime:
        big = [b for b in beats if b['t1'] - b['t0'] > 8.0]
        if big:
            R.add(4, 'WARN', 'F8', f'a beat over 8 seconds is usually two beats: {", ".join(b["id"] + " (" + fmt_t(b["t1"] - b["t0"]) + " s)" for b in big)}')
        tiny = [b for b in beats if 0 < b['t1'] - b['t0'] < 1.0]
        if tiny:
            R.add(4, 'WARN', 'F8s', f'a beat under 1 second is a cut, not a story move ({ids(tiny)}): join it to its neighbour')
        still = [b for b in beats if b['t1'] - b['t0'] > 4.0 and b['k']('shot') and not re.search(CHANGE, b['k']('shot'), re.I)]
        if still:
            R.add(4, 'WARN', 'F9', f'over 4 seconds and the shot line names no cut or move ({ids(still)}): say what changes inside the beat')
    contrasts = [b for b in beats if b['k']('contrast') and not re.match(r'^(none|no|-)\b', b['k']('contrast'), re.I)]
    if len(contrasts) < 3:
        R.add(4, 'WARN', 'F11', f'only {len(contrasts)} beat(s) carry a contrast: line (bound / free, one / many, light / dark ...): three or more make the pictures mean something')
    else:
        R.add(4, 'PASS', 'F11', f'{len(contrasts)} beats carry a contrast')
    for b in spoken:                                       # by-eye prompts, not scored
        if b in echo or b is last or (b['t0'] or 0) < 7.0:
            continue
        unq = lambda s: re.sub(r'["“][^"”]*["”]', ' ', s)      # cue words quoted in the picture lines do not count
        vw, pw = content(b['vo']), content(unq(b['k']('seen') + ' ' + b['k']('acting')))
        sh = shared(vw, pw)
        if len(vw) >= 3 and len(sh) / len(vw) >= 0.6:
            R.add(4, 'INFO', 'F5', f'{b["id"]}: voice and picture use the same words ({", ".join(sh[:5])}). Cover the picture: does the voice still add something?')
        tw = content(b['k']('text'))
        if len(tw) >= 4 and len(shared(tw, content(b['vo']))) / len(tw) >= 0.85:
            R.add(4, 'INFO', 'F10', f'{b["id"]}: the words on screen repeat the voice. Fine for a verse card or a tally; otherwise let the text add something.')

    # ============ PILLAR 1: the hook
    q = spine.get('question', '')
    if not q and not spine.get('gap_word'):
        R.add(1, 'FAIL', 'H2', 'the spine has no question: (the question on screen from frame 0)')
    elif q and len(words(q)) > 7:
        R.add(1, 'WARN', 'H2', f'the question on screen has {len(words(q))} words (7 or fewer): "{q}"')
    else:
        R.add(1, 'PASS', 'H2', f'the question on screen: "{q or spine.get("gap_word")}"')
    ten = spine.get('tension', '').strip().lower().split(' ')[0].strip('.,;:(')
    if ten not in TENSIONS:
        R.add(1, 'FAIL', 'H3', f'the spine needs tension: one of {" | ".join(TENSIONS)} (found "{spine.get("tension", "")}")')
    else:
        R.add(1, 'PASS', 'H3', f'the kind of tension is named: {ten}')
    opening = ' '.join(s for _, s in sents[:2])
    cheap = ([BANNED_OPEN.match(line1).group(0).strip()] if BANNED_OPEN.match(line1) else []) + hits(CLICKBAIT, opening)
    if cheap:
        R.add(1, 'FAIL', 'H5', f'a banned opener or a clickbait word in the first lines: {", ".join(cheap)}')
    else:
        R.add(1, 'PASS', 'H5', 'no greeting, no "did you know", no clickbait word')
    f0 = first['k']('frame0')
    if not f0:
        R.add(1, 'FAIL', 'H6', 'beat 1 has no frame0: line (the first picture: its subject, what is light, what is dark, what moves)')
    else:
        if not first['k']('contrast'):
            R.add(1, 'WARN', 'H6c', 'beat 1 has no contrast: line (the first frame is one subject, light against dark)')
        if line1 and not shared(content(f0), content(line1)):
            R.add(1, 'WARN', 'H7', f'frame 0 and line 1 share no word: is the subject of the first picture the subject of "{line1[:60]}"?')
        elif first['k']('contrast'):
            R.add(1, 'PASS', 'H6', 'frame 0 is described, has a contrast, and shows the subject of line 1')
    allsound = [(b, ' ; '.join(b['k'](k) for k in ('sound', 'silence', 'score') if b['k'](k))) for b in beats]
    deep = [(b, h) for b, s in allsound for h in hits(DEEP, s)]
    if deep:
        R.add(1, 'FAIL', 'H8', 'a deep hit, a riser or a stinger (never on this channel): ' + '; '.join(f'{b["id"]}: {h}' for b, h in deep))
    thud = [(b, h) for b, s in allsound for part in re.split(r';|\.\s', s) if not re.search(DEEP, part, re.I) and not re.search(SOFT_REAL, part, re.I)
            for h in hits(THUD, part)]
    if thud:
        R.add(1, 'WARN', 'H8t', 'a "thud" with nothing said about it (' + '; '.join(f'{b["id"]}: {h}' for b, h in thud)
              + '): name the real thing that is SEEN making the sound (wood on stone, a jar set down). A deep thud is never used')
    later = r"\b(after|once|until|from \d|enters? (at|on|after)|arrives? (at|on|after)|comes? in (at|on|after))\b"
    hooksnd = [h for k in ('sound', 'score') for part in re.split(r';|\.\s', first['k'](k)) if not re.search(later, part, re.I)
               and not re.search(r'\b(none|not yet|nothing)\b', part, re.I) for h in hits(HOOK_SOUND, part)]
    if hooksnd:
        R.add(1, 'WARN', 'H8h', f'under the hook sentence there is only the voice and at most one soft real sound (found: {", ".join(hooksnd)})')
    if not deep and not hooksnd and not thud:
        R.add(1, 'PASS', 'H8', 'nothing under the hook but the voice; no deep hits anywhere')
    if first['t0'] is not None and first['t1'] - first['t0'] > 5.0:
        R.add(1, 'WARN', 'H9', f'beat 1 runs {fmt_t(first["t1"] - first["t0"])} s: the hook beat is line 1 and its picture, and it ends at the first cut '
                               '(2.0 to 2.8 s; a held hook 3.5 to 5 s)')
    n1 = len(words(line1))
    R.add(1, 'INFO', 'H4', f'line 1 has {n1} words' + (' (8 is the aim, 11 the limit: qa_script.py S1 scores it)' if n1 > 8 else ''))

    # ============ PILLAR 2: but / therefore
    link_of, nolink, noreason, twolinks, andthen = {}, [], [], [], []
    for i, b in enumerate(beats):
        v = b['k']('link')
        tok = (first_upper_tokens(v) or [''])[0].upper()
        tok = 'THEREFORE' if tok == 'SO' else tok
        if tok not in LINKS or (i == 0) != (tok == 'HOOK'):
            nolink.append(b)
            continue
        link_of[b['id']] = tok
        reason = re.sub(r'^\W*\w+\W*', '', v)
        if tok != 'HOOK' and len(words(reason)) < 3:
            noreason.append(b)
        if len(b['keys'].get('link', [])) > 1 or len([t for t in first_upper_tokens(v) if t.upper() in LINKS + ('SO',)]) > 1:
            twolinks.append(b)
        if tok in ('BUT', 'THEREFORE') and re.match(r"^\W*(and\s+then|then|and|next|after\s+that|later)\b", reason, re.I):
            andthen.append(b)
    if nolink:
        R.add(2, 'FAIL', 'C1', f'no link: (HOOK on beat 1, then BUT / THEREFORE / BECAUSE with its reason) on {ids(nolink)}')
    else:
        R.add(2, 'PASS', 'C1', 'every beat is tied to the one before it')
    if noreason:
        R.add(2, 'WARN', 'C1r', f'a link with no reason in brackets ({ids(noreason)}): write WHAT reverses or WHY it follows')
    if twolinks:
        R.add(2, 'WARN', 'C1d', f'two links in one beat ({ids(twolinks)}): a beat is ONE move. Split it, or keep the link that is true')
    if andthen:
        R.add(2, 'WARN', 'C2t', f'a BUT or THEREFORE whose reason starts with "and" or "then" ({ids(andthen)}): that is "and then" with a label on it')
    ands = [b for b in beats if link_of.get(b['id']) == 'AND']
    if len(ands) >= 2:
        R.add(2, 'FAIL', 'C2', f'{len(ands)} beats joined by AND ({ids(ands)}): that is "and then". Cut them or give each a BUT or a THEREFORE')
    elif ands:
        R.add(2, 'WARN', 'C2', f'{ands[0]["id"]} is joined by AND ("and then"): could it be cut? If not, what does it reverse or cause?')
    if not notime:
        turns = [b for b in beats if link_of.get(b['id']) in ('BUT', 'THEREFORE')]
        pts = [(0.0, 'the start')] + [(b['t0'], b['id']) for b in turns] + [(last['t1'], 'the end')]
        worst = max(((b2[0] - a2[0], a2[1], b2[1]) for a2, b2 in zip(pts, pts[1:])), default=(length, 'the start', 'the end'))
        F['turns'], F['turn_gap'] = len(turns), worst[0]
        if worst[0] > 12.0:
            R.add(2, 'FAIL', 'C3', f'{worst[0]:.1f} s with no BUT or THEREFORE (from {worst[1]} to {worst[2]}): the story stands still')
        elif worst[0] > 8.0:
            R.add(2, 'WARN', 'C3', f'{worst[0]:.1f} s with no BUT or THEREFORE (from {worst[1]} to {worst[2]}): 8 s is the limit')
        else:
            R.add(2, 'PASS', 'C3', f'{len(turns)} turns; the longest stretch without one is {worst[0]:.1f} s (8 s is the limit)')
        run, runs = [], []
        for b in beats[1:] + [None]:
            if b is not None and link_of.get(b['id']) in ('BECAUSE', 'AND') and not b['k']('pays'):
                run.append(b)
            else:
                if run:
                    runs.append(run)
                run = []
        worst_run = max(runs, key=lambda r: r[-1]['t1'] - r[0]['t0'], default=None)
        if worst_run:
            d = worst_run[-1]['t1'] - worst_run[0]['t0']
            if d > 10.0:
                R.add(2, 'FAIL', 'C4', f'{d:.1f} s of set-up that pays nothing ({ids(worst_run)}): viewers left Forgive on exactly this')
            elif d > 6.0:
                R.add(2, 'WARN', 'C4', f'{d:.1f} s of set-up that pays nothing ({ids(worst_run)}): keep it under 6 s or pay something inside it')
    nb, nt = sum(1 for v in link_of.values() if v == 'BUT'), sum(1 for v in link_of.values() if v == 'THEREFORE')
    if not nolink and (nb < 2 or nt < 1):
        R.add(2, 'WARN', 'C5', f'{nb} BUT and {nt} THEREFORE: a story needs at least two reversals and one consequence')
    becs = [b for b in beats if link_of.get(b['id']) == 'BECAUSE']
    twice = [b for a, b in zip(beats, beats[1:]) if link_of.get(a['id']) == 'BECAUSE' and link_of.get(b['id']) == 'BECAUSE']
    if twice or len(becs) > 2:
        R.add(2, 'WARN', 'C6', f'{len(becs)} BECAUSE beats ({ids(becs)}): one rewind after the hook is the most a Short can carry')

    # ============ PILLAR 3: stakes, accuracy, reverence
    lost = [k for k in ('who', 'want', 'stake', 'struggle') if not spine.get(k)]
    if lost:
        R.add(3, 'FAIL', 'K1', f'the spine has no {", ".join(lost)}: a story is someone who wants something and can lose something')
    else:
        R.add(3, 'PASS', 'K1', f'{spine["who"][:50]} · wants: {spine["want"][:60]} · can lose: {spine["stake"][:60]} · struggle: {spine["struggle"][:40]}')
    for what in ('STAKE', 'WANT'):
        at = [b for b in beats if what in caps(b['k']('plants'))]
        if not at:
            R.add(3, 'FAIL', 'K2', f'no beat has "- plants: {what}": mark the beat where the viewer first knows the {what.lower()}')
        elif at[0]['t0'] is not None:
            F[what.lower() + '_by'] = at[0]['t0']
            if at[0]['t0'] > 20.0:
                R.add(3, 'FAIL', 'K2', f'the {what.lower()} is first known at {fmt_t(at[0]["t0"])} s ({at[0]["id"]}): by then the viewer has no reason to care')
            elif at[0]['t0'] > 8.0:
                R.add(3, 'WARN', 'K2', f'the {what.lower()} is first known at {fmt_t(at[0]["t0"])} s ({at[0]["id"]}): by 8 s is the aim (one clause, or one picture)')
            else:
                R.add(3, 'PASS', 'K2', f'the {what.lower()} is known at {fmt_t(at[0]["t0"])} s ({at[0]["id"]})')
    lost = [k for k in ('in_text', 'ours') if not spine.get(k)]
    if lost:
        R.add(3, 'WARN', 'K3', f'the spine has no {", ".join(lost)}: say where the want and the stake are in the source, and what is our own reading ("nothing" if nothing)')
    if not opts.get('skip_files'):
        led = spine.get('ledger', '').split(' ')[0]
        if not led or not os.path.exists(os.path.join(ROOT, led)):
            R.add(3, 'WARN', 'K4', f'no claim ledger found ({led or "the spine has no ledger: line"}): every fact needs its row (scholar-script, tools/qa_claims.py)')
    vo_all = ' '.join(b['vo'] for b in beats)
    lab = hits(LABEL_FAIL, vo_all)
    if lab:
        R.add(3, 'FAIL', 'K5', f'the voice labels the channel ({", ".join(lab)}): Orthodox in substance, never labelled')
    else:
        lab = sorted(set(h.lower() for h in hits(LABEL_WARN, vo_all)))
        if lab:
            R.add(3, 'WARN', 'K5', f'a church label in the voice ({", ".join(lab)}): fine only when the video is fairly ABOUT that difference')
    early = ' '.join(b['vo'] for b in beats if (b['t0'] or 0) < 3.0) + ' ' + q
    ins = sorted(set(h.lower() for h in hits(INSIDER, early)))
    if ins:
        R.add(3, 'WARN', 'K6', f'a church word in the first seconds ({", ".join(ins)}): say it plainly or move it later')
    holy_all = holy_names(spine.get('holy', ''))
                                                               # everyone the spine calls holy is holy in every beat
    irrev, soft, holy_beats = [], [], []
    for b in beats:
        line = b['k']('holy')
        explicit = bool(line) and not NOBODY.match(line.split('(')[0])
        aliases = holy_names(line) if explicit else []
        for a in aliases:                                      # "the fourth" keeps what the spine says about it
            a['strict'] = a['strict'] or any(h['name'] == a['name'] and h['strict'] for h in holy_all)
        aliases += [a for a in holy_all if a['name'] not in [x['name'] for x in aliases]]
        if not aliases:
            continue
        found = explicit
        for clause in re.split(r';|\.\s+|\s·\s|\s\|\s', b['k']('acting') + ' ; ' + b['k']('seen')):
            if not clause.strip():
                continue
            spans = holy_spans(clause, aliases)
            found = found or any(a for _, _, a in spans)
            for fam, rx in [(None, FACE_NEVER)] + list(FACE_TEXT.items()):
                for pos, w in hits_at(rx, clause):
                    who = next((a for s0, s1, a in spans if s0 <= pos < s1), None)
                    if not who or (w.lower() == 'teeth' and re.search(r"(lions?'?s?|beasts?'?s?|its|dogs?'?s?|wolves'?|wolf's)\s+$", clause[:pos], re.I)):
                        continue
                    whom = who['name'].title() if who['proper'] else 'the ' + who['name']
                    if fam is None or who['strict']:
                        irrev.append(f'{b["id"]}: "{w}" on {whom}')
                    elif not text_says(spine.get('in_text', ''), fam):
                        soft.append(f'{b["id"]}: "{w}" on {whom}')
        if found:
            holy_beats.append(b)
            irrev += [f'{b["id"]}: camera "{h}" with a holy figure in the shot' for h in hits(FORBID_CAM, b['k']('shot'))]
    if soft:
        R.add(3, 'WARN', 'K7f', 'fear, fury or laughter on a holy figure must be in the text: ' + '; '.join(soft)
              + '. Give the verse in the spine\'s in_text ("Peter afraid: Matthew 14:30"), or show the threat and the body instead')
    if irrev:
        R.add(3, 'FAIL', 'K7', 'the reverence guard: ' + '; '.join(irrev) + '. (Each person in their own clause: "the king: fury; the three: calm".)')
    elif holy_all and not holy_beats:
        R.add(3, 'WARN', 'K7h', f'the spine names holy figures ({spine.get("holy")}) but no beat has a "- holy:" line: say which beats they are in')
    elif holy_beats:
        R.add(3, 'PASS', 'K7', f'{len(holy_beats)} beats with holy figures: no forbidden face or camera word')
    gr = [(b, h) for b in beats for h in hits(GRAPHIC, b['k']('seen') + ' ' + b['k']('acting'))]
    if gr:
        R.add(3, 'WARN', 'K8', 'never graphic violence: ' + '; '.join(f'{b["id"]}: {h}' for b, h in gr))

    # ============ PILLAR 5: rhythm and payoffs
    pace_of, badpace = {}, []
    for b in beats:
        p = (first_upper_tokens(b['k']('pace')) or [''])[0].upper()
        if p in PACES:
            pace_of[b['id']] = p
        elif b['k']('pace'):
            badpace.append(b)
    if badpace:
        R.add(5, 'FAIL', 'R1', f'pace: must start with FAST, STEADY or HOLD ({ids(badpace)})')
    seq = [pace_of.get(b['id']) for b in beats]
    flat = [beats[i]['id'] for i in range(2, len(seq)) if seq[i] and seq[i] == seq[i - 1] == seq[i - 2]]
    if flat:
        R.add(5, 'WARN', 'R2', f'three beats in a row at one pace (ending at {", ".join(flat)}): squeeze the conflict, stretch before the reveal')
    holds = [b for b in beats if pace_of.get(b['id']) == 'HOLD']
    if not holds and not badpace:
        R.add(5, 'WARN', 'R3', 'no HOLD beat: the reveal needs a breath before it (0.6 to 1.0 s where only breath and eyes move)')
    sil, unread = [], []
    for b in beats:
        v = b['k']('silence')
        if not v or re.match(r'^\W*(none|no|-)\b', v, re.I):
            continue
        m = re.search(r'(\d+(?:\.\d+)?)\s*(ms|milliseconds?|s|sec|seconds?)\b', v, re.I)
        if m:
            sil.append((b, round(float(m.group(1)) / (1000 if m.group(2).lower().startswith('m') else 1), 3)))
        else:
            unread.append(b)
    if unread:
        R.add(5, 'WARN', 'R3f', f'a silence: line with no length ({ids(unread)}): write it as seconds, "0.55 s before \\"the word\\"", or "none"')
    F['holds'], F['silences'] = len(holds), len(sil)
    F['silence_before'] = [re.search(r'before\s+["“]([^"”]+)["”]', b['k']('silence')).group(1) for b, _ in sil if re.search(r'before\s+["“]([^"”]+)["”]', b['k']('silence'))]
    if not sil:
        R.add(5, 'WARN', 'R3s', 'no silence: line with seconds ("0.55 s before \\"the ropes\\""): one drop before the main reveal is the cheapest emphasis there is')
    elif len(sil) > 3:
        R.add(5, 'WARN', 'R3s', f'{len(sil)} silences ({ids([b for b, _ in sil])}): three at most, or they stop working')
    odd = [f'{b["id"]} ({d} s)' for b, d in sil if not 0.3 <= d <= 1.0]
    if odd:
        R.add(5, 'WARN', 'R3d', f'a silence outside 0.3 to 1.0 s: {", ".join(odd)}')
    pay_types, badpay = {}, []
    for b in beats:
        ts = []
        for v in b['keys'].get('pays', []):
            t = (first_upper_tokens(v) or [''])[0].upper()
            (ts if t in PAYS else badpay).append(t if t in PAYS else b)
        if ts:
            pay_types[b['id']] = ts
    if badpay:
        R.add(5, 'FAIL', 'R4w', f'pays: must start with one of {" ".join(PAYS)} ({ids([b for b in badpay if isinstance(b, dict)])})')
    paying = [b for b in beats if b['id'] in pay_types]
    idx = {b['id']: i for i, b in enumerate(beats)}
    nopay_after = [b for b in set_list(holds + [b for b, _ in sil])
                   if not any(c['id'] in pay_types for c in beats[idx[b['id']]:idx[b['id']] + 2])]
    if nopay_after:
        R.add(5, 'WARN', 'R3p', f'a hold or a silence that sets up nothing ({ids(nopay_after)}): the beat after it must pay')
    if holds and sil and not nopay_after and not flat and not odd and len(sil) <= 3:
        R.add(5, 'PASS', 'R3', f'{len(holds)} hold(s), {len(sil)} silence(s), each followed by a payoff; the pace changes')
    if not notime:
        if not any('PROOF' in pay_types[b['id']] and b['t0'] <= 10.0 for b in paying):
            R.add(5, 'WARN', 'R4p', 'no "- pays: PROOF" in the first 10 s: the first checkable proof belongs by 7 s')
        first_proof = next((b['t0'] for b in paying if 'PROOF' in pay_types[b['id']]), None)
        if first_proof is not None:
            R.add(5, 'INFO', 'R4i', f'the first proof is at {fmt_t(first_proof)} s' + (' (hook_scorecard.py wants it by 7 s)' if first_proof > 7.0 else ''))
        ps = [(b['t0'], b['id']) for b in paying]
        worst = max(((b2[0] - a2[0], a2[1], b2[1]) for a2, b2 in zip(ps, ps[1:])), default=(0, '', ''))
        F['payoffs'], F['pay_gap'] = len(ps), worst[0]
        wait = 9.0 if human else 15.0
        if len(ps) < 2:
            R.add(5, 'WARN', 'R4', f'fewer than two payoffs marked: a Short pays something small about every {"7 to 9" if human else "10 to 15"} s')
        elif worst[0] > 20.0:
            R.add(5, 'FAIL', 'R4', f'{worst[0]:.1f} s between payoffs ({worst[1]} to {worst[2]}): nobody waits that long')
        elif worst[0] > wait + (1e-6 if human else 0):
            R.add(5, 'WARN', 'R4', f'{worst[0]:.1f} s between payoffs ({worst[1]} to {worst[2]}): {wait:.0f} s is the limit')
        else:
            R.add(5, 'PASS', 'R4', f'{len(ps)} payoffs; the longest wait between two is {worst[0]:.1f} s ({wait:.0f} s is the limit)')
    dead = [b for b in paying if b is not last
            and not any(c['k']('opens') or c['k']('holds') for c in beats[idx[b['id']]:idx[b['id']] + 2])]
    if dead:
        R.add(5, 'WARN', 'R5', f'a payoff that leaves nothing open ({ids(dead)}): add "- opens:" (a new question) or "- holds:" (the main one, still open)')
    elif paying:
        R.add(5, 'PASS', 'R5', 'every payoff before the last leaves a question open')
    early_main = [b for b in paying if b is not last and 'MAIN' in pay_types[b['id']]]
    if early_main:
        R.add(5, 'FAIL', 'R6', f'the main answer is paid before the last beat ({ids(early_main)}): Forgive and Canon each lost viewers this way')
    if not notime and length:
        late = [b for b in beats if b['k']('opens') and (b['t0'] >= length - 12.0 or b is last)]
        if late:
            R.add(5, 'WARN', 'R7', f'a NEW question in the last 12 seconds ({ids(late)}): use "- holds:" there, or the ending sounds like a slogan')
    tb = [b for b in beats if re.match(r'^\W*(yes|true|y)\b', b['k']('turn'), re.I)]
    if len(tb) != 1:
        R.add(5, 'WARN', 'R8', f'{len(tb)} beats marked "- turn: yes": mark the ONE big reversal (it sits at 60 to 75 % of the length)')
    elif not notime and length:
        p0, p1 = 100 * tb[0]['t0'] / length, 100 * tb[0]['t1'] / length
        F['turn_at'] = [round(p0), round(p1)]
        if p1 < 40 or p0 > 90:
            R.add(5, 'WARN', 'R8', f'the turn ({tb[0]["id"]}) runs from {p0:.0f} to {p1:.0f} % of the video: 60 to 75 % is where it holds the second half')
        else:
            R.add(5, 'INFO', 'R8', f'the turn ({tb[0]["id"]}) runs from {p0:.0f} to {p1:.0f} % of the video (aim 60 to 75 %: instant-question owns this number)')

    # ============ PILLAR 6: the ending
    if 'MAIN' not in pay_types.get(last['id'], []):
        R.add(6, 'FAIL', 'E0', f'the last beat ({last["id"]}) does not have "- pays: MAIN": the answer is the last line')
    else:
        R.add(6, 'PASS', 'E0', 'the answer is paid in the last beat and nowhere earlier' if not early_main else 'the last beat pays the answer')
    nl = len(words(lastline))
    if nl > 14:
        R.add(6, 'FAIL', 'E1', f'the last line has {nl} words (10 or fewer): "{lastline}"')
    elif nl > 10:
        R.add(6, 'WARN', 'E1', f'the last line has {nl} words (10 or fewer): "{lastline}"')
    else:
        R.add(6, 'PASS', 'E1', f'the last line is short ({nl} words): "{lastline}"')
    if not notime and length:
        tail = ' '.join(b['vo'] for b in beats if b['t1'] > length - 12.0)
        wr = sorted(set(h.lower() for h in hits(WRAP, tail)))
        if wr:
            R.add(6, 'FAIL', 'E2', f'wrap-up words in the last 12 seconds: {", ".join(wr)}')
        else:
            R.add(6, 'PASS', 'E2', 'no wrap-up words in the last 12 seconds')
    mo = sorted(set(m.group(0).strip().lower() for s in split_sentences(last['vo']) for m in re.finditer(MORAL, s, re.I)))
    if mo:
        R.add(6, 'WARN', 'E3', f'the last beat tells or explains ({", ".join(mo)}): say what IS, never what you SHOULD. If "and the lesson is" would add anything, the story has not shown it yet')
    if re.match(r"^\W*(and so|so|thus|therefore|and that is|and that's)\b", lastline, re.I):
        R.add(6, 'WARN', 'E3s', f'the last line starts by summing up ("{" ".join(lastline.split()[:2])} ..."): say the thing itself')
    if re.search(r'\?\W*$', lastline):
        R.add(6, 'FAIL', 'E5q', f'the last line is a question ("{lastline}"): the answer is the last line')
    loop = spine.get('loop') or last['k']('loop')
    if not loop:
        R.add(6, 'FAIL', 'E4', 'no loop: line (how the last picture and the last line meet frame 0)')
    else:
        seam = shared(content(lastline), content(line1) + content(q))
        if not seam:
            R.add(6, 'WARN', 'E4s', 'the last line shares no word with line 1 or with the question on screen: the loop has no seam')
        else:
            R.add(6, 'PASS', 'E4', f'the loop is planned; the seam word: {", ".join(seam[:3])}')
    ans = content(spine.get('answer', ''))
    if ans:
        if len(shared(ans, content(last['vo']))) < len(set(ans)):
            R.add(6, 'WARN', 'E5', f'the answer in the spine ("{spine["answer"]}") is not said in the last beat')
        heard = [b for b in beats[:-1] if len(shared(ans, content(b['vo']))) >= len(set(ans))]
        if heard:
            R.add(6, 'WARN', 'E5e', f'the answer\'s own words are heard early ({ids(heard)}): keep them for the last line')
    elif not spine.get('answer'):
        R.add(6, 'WARN', 'E5', 'the spine has no answer: line (the few words that answer the question on screen)')
    return R, F


def set_list(bs):
    seen, out = set(), []
    for b in bs:
        if b['id'] not in seen:
            seen.add(b['id'])
            out.append(b)
    return out


# ---------------------------------------------------------------- the sheet against the recording
def load_words(path):
    data = json.load(open(path, encoding='utf-8'))
    if isinstance(data, dict):
        data = data.get('words') or data.get('items') or []
    return [w for w in data if isinstance(w, dict) and norm(w.get('word', ''))]


def is_estimate(path):
    """True when a word-timing file was written by tools/estimate_timings.py (no voice yet): every word's length follows
    its formula, 0.11 s + 0.058 s a letter. A recording never does."""
    try:
        W = load_words(path)
    except (OSError, ValueError):
        return False
    fit = [abs((w['end'] - w['start']) - (0.11 + 0.058 * sum(c.isalnum() for c in w['word']))) < 0.003 for w in W if 'start' in w and 'end' in w]
    return len(fit) >= 5 and sum(fit) >= 0.95 * len(fit)


# Voices that were recorded before the story rule of 2026-12-22. Those videos are finished and no beat sheet is asked of
# them. A video that is NOT in this list needs one, recorded or not: recording first is never a way round the rule.
BEFORE_RULE = frozenset((
    'arkedit cana canon christmas christmas_raw clipsedit coal_miner daniel80 episode1 figtree forgive furnace god god2 goliath '
    'goliath_recut hell iota jonah joseph manger moment moral prayer sack1204 santa stick_bats stick_bats_raw stick_captain '
    'stick_captain_raw stick_horse stick_pig stick_sample stick_surgeon stick_surgeon_raw trinity trinity_raw unforgivable war '
    'wisemen wisemen_raw').split())


def before_rule(video):
    """Was this video's voice recorded before the story rule (so no beat sheet is asked of it)?"""
    return video in BEFORE_RULE


def check_recording(beats, R, F, words_file=None, script_file=None, length=0):
    sheet = [(i, norm(w)) for i, b in enumerate(beats) for w in words(b['vo']) if norm(w)]
    if script_file:
        txt = [norm(w) for w in words(open(script_file, encoding='utf-8').read()) if norm(w)]
        mine = [w for _, w in sheet]
        if txt == mine:
            R.add(7, 'PASS', 'S1', f'the sheet and {rel(script_file)} say the same {len(mine)} words')
        else:
            sm = difflib.SequenceMatcher(a=mine, b=txt, autojunk=False)
            op = next((o for o in sm.get_opcodes() if o[0] != 'equal'), None)
            where = f'sheet "{" ".join(mine[max(0, op[1] - 3):op[2] + 2])}" / file "{" ".join(txt[max(0, op[3] - 3):op[4] + 2])}"' if op else ''
            R.add(7, 'FAIL', 'S1', f'the sheet and {rel(script_file)} say different words ({where}). The sheet is the source: python tools/qa_story.py <video> --vo')
    if words_file:
        W = load_words(words_file)
        wn = [norm(w['word']) for w in W]
        sm = difflib.SequenceMatcher(a=[w for _, w in sheet], b=wn, autojunk=False)
        amap = {}
        for blk in sm.get_matching_blocks():
            for k in range(blk.size):
                amap[blk.a + k] = blk.b + k
        ratio = len(amap) / max(1, len(sheet))
        F['match'] = ratio
        if ratio < 0.9:
            R.add(7, 'WARN', 'T2', f'only {100 * ratio:.0f} % of the sheet\'s words were found in the recording ({rel(words_file)}): is this the recorded wording?')
        drift, pos = [], 0
        for i, b in enumerate(beats):
            n = len([1 for j, _ in sheet if j == i])
            got = [amap[p] for p in range(pos, pos + n) if p in amap]
            pos += n
            if not got or b['t0'] is None:
                continue
            b['w0'], b['w1'] = W[got[0]]['start'], W[got[-1]]['end']
            if b['w0'] < b['t0'] - 0.25 or b['w1'] > b['t1'] + 0.25:
                drift.append(f'{b["id"]} says {fmt_t(b["t0"])}-{fmt_t(b["t1"])} but its words run {fmt_t(b["w0"])}-{fmt_t(b["w1"])}')
        if drift:
            R.add(7, 'WARN', 'T1', 'a beat\'s words fall outside its times: ' + '; '.join(drift))
        elif ratio >= 0.9:
            R.add(7, 'PASS', 'T1', 'every beat\'s words fall inside its times in the recording')
        if W and length:
            tail = length - W[-1]['end']
            F['tail'] = tail
            if tail > 0.75:                                # the rule is 0.3 to 0.6 s; word times are good to about a tenth
                R.add(6, 'WARN', 'E6', f'the picture runs {tail:.2f} s after the last word: cut 0.3 to 0.6 s after it (Forgive lost viewers in seconds like these)')
            elif tail < 0.25:
                R.add(6, 'WARN', 'E6', f'the video ends {tail:.2f} s after the last word: leave 0.3 to 0.6 s')
            else:
                R.add(6, 'PASS', 'E6', f'the cut comes {tail:.2f} s after the last word (0.3 to 0.6 s is the rule)')
            F['wpm'] = 60 * len(W) / max(1e-6, W[-1]['end'] - W[0]['start'])


# ---------------------------------------------------------------- printing
PILLARS = {1: '1 THE HOOK (0 to 3 s)', 2: '2 BUT / THEREFORE', 3: '3 HUMAN STAKES, ACCURACY, REVERENCE',
           4: '4 THE FOUR FIELDS (show, don\'t over-narrate)', 5: '5 RHYTHM AND PAYOFFS', 6: '6 THE ENDING AND THE LOOP',
           7: 'THE SHEET AGAINST THE RECORDING'}
BY_EYE = ['CHAIN: read only the link: lines aloud. Is it a story?',
          'DELETE and SWAP: cut a beat, or exchange two. If nothing breaks, they were joined by "and then".',
          'COVER and MUTE: cover the picture, then mute the voice. Each must still give something.',
          'BREATH: every sentence aloud at Marcus\'s pace, one breath each.',
          'FAIR: would a pastor, a teacher of church history and a curious sceptic each call the hook fair?',
          'LOOP: read the last line and line 1 as one sentence.']


def rel(path):
    try:
        r = os.path.relpath(os.path.abspath(path), ROOT)
        return path if r.startswith('..') else r.replace(os.sep, '/')
    except ValueError:
        return path


def score_of(R):
    f, w = len(R.codes('FAIL')), len(R.codes('WARN'))
    if 'F0' in R.codes('FAIL') or 'F0v' in R.codes('FAIL'):   # nothing to score
        return 0, f, w
    return max(0, 100 - 12 * f - 4 * w), f, w


def report(path, spine, beats, R, F, say=False):
    s, f, w = score_of(R)
    name = spine.get('video') or os.path.basename(os.path.dirname(path))
    print(f'STORY CHECK · {name} · {rel(path)} · {F.get("beats", 0)} beats · '
          f'{fmt_t(F.get("length"))} s · {F.get("words", 0)} words')
    for p in sorted(PILLARS):
        rows = [r for r in R.rows if r[0] == p]
        if not rows:
            continue
        bad = [r for r in rows if r[1] in ('FAIL', 'WARN')]
        print(f'\n{PILLARS[p]}' + ('' if bad else '   ok'))
        for _, level, code, msg in rows:
            if level in ('FAIL', 'WARN') or say or (level == 'INFO'):
                print(f'  {level:<4}  {code:<4} {msg}')
    print(f'\nSTORY SCORE: {s}/100   ({f} FAIL, {w} WARN)   {"PASS" if s >= 85 and not f else "NOT YET"}   (pass = 85 or more and no FAIL)')
    print('\nTHE STORY IN ONE BLOCK (for the owner)')
    print(f'  question on screen : {spine.get("question", "(none)")}   ·   tension: {spine.get("tension", "(none)")}')
    print(f'  who / want / stake : {spine.get("who", "?")} · wants {spine.get("want", "?")} · can lose {spine.get("stake", "?")}')
    print(f'  struggle           : {spine.get("struggle", "?")}   ·   stake known at {fmt_t(F.get("stake_by"))} s, want at {fmt_t(F.get("want_by"))} s')
    print(f'  turns              : {F.get("turns", "?")} (longest stretch without one {fmt_t(F.get("turn_gap"))} s)   ·   payoffs: {F.get("payoffs", "?")} (longest wait {fmt_t(F.get("pay_gap"))} s)')
    print(f'  holds / silences   : {F.get("holds", 0)} / {F.get("silences", 0)}' + (f'   ·   silence before: {", ".join(chr(34) + x + chr(34) for x in F["silence_before"])}' if F.get('silence_before') else ''))
    print(f'  line 1             : {F.get("line1", "")}')
    print(f'  last line          : {F.get("lastline", "")}')
    if 'wpm' in F:
        print(f'  the recording      : {F["wpm"]:.0f} words a minute · the cut {F.get("tail", 0):.2f} s after the last word')
    print('\nONLY A PERSON CAN JUDGE (two minutes, by eye; the score reads the labels, these read the story)')
    for t in BY_EYE:
        print('  - ' + t)
    return s, f, w


# ---------------------------------------------------------------- template
def template(video, n, dur):
    out = [f'# BEAT SHEET: {video} ("<working title>")', '',
           'Format and every allowed word: .claude/skills/christian-storytelling-master/references/BEAT_SHEET.md',
           f'Check: python tools/qa_story.py {video}', '', '## THE SPINE',
           f'- video: {video}', f'- length: {dur}', '- message: <one plain sentence a viewer could say to a friend afterwards>',
           '- question: <THE QUESTION ON SCREEN, 7 WORDS OR FEWER>', '- tension: <gap | misread | stakes | turning>',
           '- answer: <the few words that answer the question>', '- who: <the person the story happens to>',
           '- want: <what they want>', '- stake: <what they lose if they fail>',
           '- struggle: <fear, pride, betrayal, endurance, doubt, grief, shame ...>',
           '- in_text: <where the want, stake and struggle are in the source; what is NOT stated>',
           '- ours: <what is our reading and not the text\'s own words, or "nothing">',
           '- holy: <holy figures in this video, short names, comma between them>', f'- ledger: docs/{video}/claims.md',
           '- loop: <how the last picture and the last line meet frame 0>', '', '## THE BEATS', '']
    step = dur / n
    for i in range(n):
        a, b = round(i * step, 2), round((i + 1) * step, 2) if i < n - 1 else dur
        firstb, lastb = i == 0, i == n - 1
        out += [f'### B{i + 1:02d} · ' + ('THE HOOK' if firstb else 'THE ANSWER' if lastb else '<name>'),
                f'[TIME / BEAT] {fmt_t(a)}-{fmt_t(b)}',
                '- link: HOOK' if firstb else '- link: <BUT | THEREFORE> (<what reverses, or why it follows>)']
        if firstb:
            out.append('- plants: STAKE')
        out.append('- pays: MAIN (<the answer>)' if lastb else '- opens: <the question the viewer has now>')
        out += ['[VOICEOVER]', '<11 words or fewer a sentence>', '- adds: ' + ('ECHO' if firstb else 'MEANING' if lastb else '<WHO WHEN WHERE NUMBER WHY THOUGHT QUOTE MEANING QUESTION UNSEEN>'),
                '[2D VISUAL & CHARACTER ACTING]']
        if firstb:
            out.append('- frame0: <the first picture: its subject, what is light, what is dark, what already moves>')
        out += ['- shot: <size, angle, move and why>', '- seen: <what HAPPENS>',
                '- acting: <each person: face and what changes it, hands, body, on which word>',
                '- contrast: <bound / free, one / many, high / low, light / dark ...>', '- text: <words on screen, or none>',
                '[SFX & PACING]', '- pace: ' + ('FAST' if firstb else 'HOLD' if lastb else '<FAST | STEADY | HOLD>'),
                '- sound: ' + ('the voice alone; one soft real sound of the place' if firstb else '<the place; the actions that are seen; the score>'),
                '- silence: ' + ('<0.55 s before "the last word" (the beds thin, the room tone stays)>' if lastb else 'none'), '']
    return '\n'.join(out)


# ---------------------------------------------------------------- self-test
GOOD = '''# BEAT SHEET: selftest ("Who shut the lions' mouths")
## THE SPINE
- video: selftest
- length: 30
- message: The king who signed the law lay awake, and the man he condemned was kept safe.
- question: WHAT SHUT THE LIONS' MOUTHS?
- tension: stakes
- answer: His angel
- who: Daniel, the king's best official
- want: to keep praying to his God
- stake: a night in a den of lions
- struggle: endurance under a threat
- in_text: want Daniel 6:10; stake 6:7, 6:16; his fear is not stated
- ours: nothing
- holy: Daniel
- ledger: docs/selftest/claims.md
- loop: the last picture is the sealed stone of frame 0, now rolled away

## THE BEATS
### B01 · THE HOOK
[TIME / BEAT] 0-3
- link: HOOK
- plants: STAKE
[VOICEOVER]
A king sealed his best man in with lions.
- adds: ECHO
[2D VISUAL & CHARACTER ACTING]
- frame0: the king's hand pressing his seal ring into wet clay on a stone; torch light on the hand, the den mouth black behind
- shot: CU the hand and the seal, slightly low; a slow push
- seen: the ring presses in and lifts; the clay holds the mark
- acting: the king: the hand shakes once, then steadies
- contrast: a small ring / a great stone
- text: WHAT SHUT THE LIONS' MOUTHS?
[SFX & PACING]
- pace: FAST
- sound: the voice alone; one soft scrape of stone on stone
- silence: none
### B02
[TIME / BEAT] 3-6.5
- link: BECAUSE (his own law forced his hand)
- pays: PROOF (the law itself, on screen: Daniel 6:7)
- opens: who broke it?
[VOICEOVER]
He had signed a law. Pray only to me.
- adds: WHY
[2D VISUAL & CHARACTER ACTING]
- shot: insert, the clay tablet, high
- seen: the seal comes down on the law
- acting: the king: a careless flick of the wrist
- text: DANIEL 6:7
[SFX & PACING]
- pace: STEADY
- sound: the hall, far voices
- silence: none
### B03
[TIME / BEAT] 6.5-10
- link: BUT (one man keeps praying where everyone can see him)
- plants: WANT
- pays: STEP (who broke it: Daniel, on purpose)
- opens: what will the king do to his best man?
[VOICEOVER]
But Daniel prayed anyway, at his open window.
- adds: WHO, WHERE
[2D VISUAL & CHARACTER ACTING]
- shot: WS from the street, low, up at the window
- seen: Daniel kneels at the open window; two men below point up
- acting: Daniel: calm, eyes lifted, hands open; the watchers: a nudge, a pointing finger
- contrast: one man kneeling / a city that has stopped
- holy: Daniel
[SFX & PACING]
- pace: STEADY
- sound: the street goes quiet
- silence: none
### B04
[TIME / BEAT] 10-14
- link: THEREFORE (the law cannot be changed, so the king must give the order)
- opens: can anyone live through that night?
[VOICEOVER]
So the king, trapped by his law, gave the order.
- adds: THOUGHT
[2D VISUAL & CHARACTER ACTING]
- shot: MCU the king, low; cut to the stone rolling
- seen: his hand drops; soldiers heave the stone across
- acting: the king: eyes shut on the word "order"; the soldiers: both hands on the stone
[SFX & PACING]
- pace: FAST
- sound: the stone grinding (a real recording)
- silence: none
### B05
[TIME / BEAT] 14-18
- link: BUT (it is the king who cannot eat or sleep)
- pays: INSIGHT (the king fasted all night: Daniel 6:18)
- holds: what is happening in the den?
[VOICEOVER]
That night the king ate nothing and slept nothing.
- adds: THOUGHT
[2D VISUAL & CHARACTER ACTING]
- shot: WS the royal bed, high
- seen: the food untouched, the lamp burning down, the king sitting on the edge of the bed
- acting: the king: hands gripping his knees, eyes open
- contrast: a king awake / a prisoner we cannot see
[SFX & PACING]
- pace: HOLD
- sound: the lamp, his breath
- silence: 0.5 s before the next line (the beds thin, the room tone stays)
### B06
[TIME / BEAT] 18-22.5
- link: THEREFORE (at first light he runs to the den himself)
- turn: yes
- holds: is Daniel alive?
[VOICEOVER]
At dawn he ran to the den and called out.
- adds: WHEN
[2D VISUAL & CHARACTER ACTING]
- shot: MS the king running, the camera tracks; cut to the den mouth
- seen: he runs past his own guards and stops at the stone
- acting: the king: one hand flat on the stone, the other at his mouth
[SFX & PACING]
- pace: FAST
- sound: bare feet on stone, the morning birds stop
- silence: none
### B07
[TIME / BEAT] 22.5-26
- link: BUT (a voice answers from the dark)
- pays: REVEAL (Daniel alive, unhurt)
- holds: what shut the lions' mouths?
[VOICEOVER]
A voice answered from the dark. Daniel was alive.
- adds: UNSEEN
[2D VISUAL & CHARACTER ACTING]
- shot: CU the king's face at the gap
- seen: his face lifts as the voice comes
- acting: the king: relief, 0.2 s after "alive"
[SFX & PACING]
- pace: STEADY
- sound: the den's echo
- silence: none
### B08 · THE ANSWER
[TIME / BEAT] 26-30
- link: THEREFORE (Daniel says what kept him)
- pays: MAIN (His angel)
[VOICEOVER]
"My God sent His angel and shut the lions' mouths."
- adds: QUOTE
[2D VISUAL & CHARACTER ACTING]
- shot: MS inside the den, the stone rolling away behind; a slow drift
- seen: light falls in on Daniel standing among sleeping lions
- acting: Daniel: calm, a hand raised toward the light; never grinning
- contrast: one man standing / the lions lying down
- holy: Daniel
[SFX & PACING]
- pace: HOLD
- sound: the stone, then only breath
- silence: 0.5 s before "angel" (the beds thin, the room tone stays)
'''


def self_test():
    ok, bad = 0, []

    def run(text, **o):
        spine, beats = parse(text)
        o.setdefault('skip_files', True)
        return check(spine, beats, o)

    def expect(name, text, want=(), absent=(), level=None, **o):
        nonlocal ok
        R, _ = run(text, **o)
        got = R.codes('FAIL') + R.codes('WARN') if level is None else R.codes(level)
        miss = [c for c in want if c not in got]
        extra = [c for c in absent if c in R.codes('FAIL') + R.codes('WARN')]
        if miss or extra:
            bad.append(f'{name}: wanted {list(want)} without {list(absent)}, got FAIL {R.codes("FAIL")} WARN {R.codes("WARN")}')
        else:
            ok += 1

    def sub(old, new, text=GOOD, count=1):
        assert old in text, f'self-test fixture lost: {old[:50]}'
        return text.replace(old, new, count)

    R, F = run(GOOD)
    if R.codes('FAIL') or R.codes('WARN'):
        bad.append(f'the good sheet is not clean: FAIL {R.codes("FAIL")} WARN {R.codes("WARN")}')
    else:
        ok += 1
    if score_of(R)[0] == 100 and F['beats'] == 8 and abs(F['turn_gap'] - 6.5) < 0.01 and abs(F['pay_gap'] - 8.5) < 0.01:
        ok += 1
    else:
        bad.append(f'the good sheet\'s numbers are wrong: {score_of(R)} {F}')
    expect('no question', sub("- question: WHAT SHUT THE LIONS' MOUTHS?\n", ''), ['H2'], level='FAIL')
    expect('bad tension', sub('- tension: stakes', '- tension: exciting'), ['H3'], level='FAIL')
    expect('did you know', sub('A king sealed his best man in with lions.', 'Did you know a king sealed his best man in with lions?'), ['H5'], level='FAIL')
    expect('clickbait', sub('A king sealed his best man in with lions.', 'A shocking thing happened to a king.'), ['H5'], level='FAIL')
    expect('no frame0', sub("- frame0: the king's hand pressing his seal ring into wet clay on a stone; torch light on the hand, the den mouth black behind\n", ''), ['H6'], level='FAIL')
    expect('frame0 off the subject', sub("- frame0: the king's hand pressing his seal ring into wet clay on a stone; torch light on the hand, the den mouth black behind", '- frame0: a wide view of a city at dusk'), ['H7'], level='WARN')
    expect('a deep thud', sub('- sound: the stone grinding (a real recording)', '- sound: the stone lands with a deep thud'), ['H8'], level='FAIL')
    expect('no deep thud is fine', sub('- sound: the stone grinding (a real recording)', '- sound: the stone grinding, no deep thud, never a riser'), absent=['H8'])
    expect('score under the hook', sub('- sound: the voice alone; one soft scrape of stone on stone', '- sound: the score swells with a whoosh'), ['H8h'], level='WARN')
    expect('no link', sub('- link: BUT (a voice answers from the dark)\n', ''), ['C1'], level='FAIL')
    expect('link with no reason', sub('- link: BUT (a voice answers from the dark)', '- link: BUT'), ['C1r'], level='WARN')
    expect('one AND', sub('- link: THEREFORE (at first light he runs to the den himself)', '- link: AND (then it was morning and he went)'), ['C2'], level='WARN')
    t = sub('- link: THEREFORE (at first light he runs to the den himself)', '- link: AND (then it was morning and he went)')
    expect('two ANDs', sub('- link: BUT (a voice answers from the dark)', '- link: AND (then a voice was heard there)', t), ['C2'], level='FAIL')
    t = sub('- link: BUT (one man keeps praying where everyone can see him)', '- link: BECAUSE (there was a man who prayed there)')
    t = sub('- link: THEREFORE (the law cannot be changed, so the king must give the order)', '- link: BECAUSE (the law could not be changed by anyone)', t)
    expect('a long stretch with no turn', t, ['C3', 'C6'])
    expect('set-up that pays nothing', sub('- pays: STEP (who broke it: Daniel, on purpose)\n', '', t), ['C4'])
    expect('no want in the spine', sub('- want: to keep praying to his God\n', ''), ['K1'], level='FAIL')
    expect('want never planted', sub('- plants: WANT\n', ''), ['K2'], level='FAIL')
    t = sub('- plants: WANT\n', '')
    expect('want planted late', sub('- link: THEREFORE (the law cannot be changed, so the king must give the order)\n', '- link: THEREFORE (the law cannot be changed, so the king must give the order)\n- plants: WANT\n', t), ['K2'], level='WARN')
    expect('no in_text', sub('- in_text: want Daniel 6:10; stake 6:7, 6:16; his fear is not stated\n', ''), ['K3'], level='WARN')
    expect('a self label', sub('But Daniel prayed anyway, at his open window.', 'In the Orthodox Church we pray like Daniel.'), ['K5'], level='FAIL')
    expect('a bare label', sub('But Daniel prayed anyway, at his open window.', 'Catholics and Protestants both know this window.'), ['K5'], level='WARN')
    expect('an insider word early', sub('A king sealed his best man in with lions.', 'The Septuagint says a king sealed him in.'), ['K6'], level='WARN')
    expect('a holy figure grinning', sub('- acting: Daniel: calm, a hand raised toward the light; never grinning', '- acting: Daniel: grinning, a hand raised toward the light'), ['K7'], level='FAIL')
    expect('never grinning is fine', GOOD, absent=['K7'])
    expect('another person may be afraid', sub('- acting: Daniel: calm, eyes lifted, hands open; the watchers: a nudge, a pointing finger', '- acting: Daniel: calm, eyes lifted, hands open; the watchers: afraid, a pointing finger'), absent=['K7'])
    expect('a dutch angle on a holy figure', sub('- shot: WS from the street, low, up at the window', '- shot: WS from the street, a dutch angle up at the window'), ['K7'], level='FAIL')
    bare = sub('- holy: Daniel\n[SFX & PACING]\n- pace: STEADY', '[SFX & PACING]\n- pace: STEADY').replace('- holy: Daniel\n[SFX & PACING]\n- pace: HOLD', '[SFX & PACING]\n- pace: HOLD')
    expect('holy figures never placed', sub('- holy: Daniel\n- ledger', '- holy: the prophet\n- ledger', bare), ['K7h'], level='WARN')
    expect('a named holy person needs no holy: line', bare, absent=['K7h', 'K7'])
    expect('a named holy person grinning, no holy: line', sub('- acting: Daniel: calm, a hand raised toward the light; never grinning', '- acting: Daniel: grinning, a hand raised toward the light', bare), ['K7'], level='FAIL')
    grp = sub('- holy: Daniel\n- ledger', '- holy: the prophet (Daniel)\n- ledger').replace('- holy: Daniel\n[SFX', '- holy: the prophet\n[SFX')
    expect('a group and its members', sub('- acting: Daniel: calm, eyes lifted, hands open; the watchers: a nudge, a pointing finger', '- acting: the prophet: smirking; the watchers: a nudge', grp), ['K7'], level='FAIL')
    expect('a member named by name', sub('- acting: Daniel: calm, eyes lifted, hands open; the watchers: a nudge, a pointing finger', '- acting: Daniel: sneering; the watchers: a nudge', grp), ['K7'], level='FAIL')
    # --- the reverence guard: what it must catch, and what it must leave alone
    A3 = '- acting: Daniel: calm, eyes lifted, hands open; the watchers: a nudge, a pointing finger'
    act = lambda new, text=GOOD: sub(A3, '- acting: ' + new, text)
    for name, line in [('past tense', 'Daniel: grinned; the watchers: a nudge'), ('screamed', 'Daniel: screamed'), ('then he cowered', 'then Daniel cowered'),
                       ('a round open mouth', 'Daniel: a round open mouth'), ('mouth wide open', 'Daniel: eyes shut, mouth wide open'),
                       ('a grin on his face', "a grin spreads across Daniel's face"), ('his own face before the colon', "Daniel's face: a wide grin")]:
        expect('reverence: ' + name, act(line), ['K7'], level='FAIL')
    for name, line in [('fear is not in this text', 'Daniel: afraid, eyes on the door'), ('laughter, no colon', 'Daniel laughed as the watchers pointed'),
                       ('a denial does not cross a comma', 'Daniel: no tears, laughing'), ('a denial stops at but', 'Daniel: not calm but terrified')]:
        expect('reverence: ' + name, act(line), ['K7f'], absent=['K7'], level='WARN')
    for name, line in [('others laugh AT him', 'the watchers laugh at Daniel'), ('others are furious', 'the watchers are furious, Daniel calm'),
                       ('his guards', "Daniel's guards: laughing; Daniel: calm"), ('a list after a denial', 'Daniel: calm, never grinning, smirking or laughing'),
                       ("the lions' teeth", "Daniel: calm beside the lions' teeth"), ('someone else after a comma', 'Daniel: calm, the watchers laugh and sneer')]:
        expect('reverence, left alone: ' + name, act(line), absent=['K7', 'K7f'])
    said = sub('his fear is not stated', 'Daniel afraid: 6:20 (made up for this test)')
    expect('fear that the text gives is allowed', act('Daniel: afraid, eyes on the door', said), absent=['K7', 'K7f'])
    ang = sub('- holy: Daniel\n- ledger', '- holy: Daniel, the angel\n- ledger').replace('- holy: Daniel\n[SFX & PACING]\n- pace: STEADY', '- holy: Daniel, the angel\n[SFX & PACING]\n- pace: STEADY')
    expect('an angel is never afraid', act('Daniel: calm; the angel: afraid', ang), ['K7'], level='FAIL')
    expect('a curly apostrophe in a camera word', sub('- shot: WS from the street, low, up at the window', '- shot: WS from the street, a worm’s-eye view of the window'), ['K7'], level='FAIL')
    expect('a camera list after a denial', sub('- shot: WS from the street, low, up at the window', '- shot: WS from the street, low, no dutch angle, shake or whip'), absent=['K7'])
    al = holy_names('the three (Shadrach, Meshach, Abednego), the fourth (an angel, in the king\'s words, 3:28)')
    about = lambda clause: sorted({a['name'] for _, _, a in holy_spans(clause, al) if a})
    units = [(about('the three officials lean in and laugh'), []), (about('the three are laughing'), ['three']), (about("the fourth's face: a wide grin"), ['fourth']),
             (about('the soldiers heave the three in and laugh'), []), (about('the three: calm, walking, their faces turned to the fourth'), ['three']),
             (about('the king: fury; the three: calm'), []), (about('the fourth walks among them'), ['fourth']),
             (sorted(a['name'] for a in al if a['strict']), ['angel', 'fourth']), (sorted(a['name'] for a in al), ['abednego', 'angel', 'fourth', 'meshach', 'shadrach', 'three'])]
    for i, (got, want) in enumerate(units):
        if got == want:
            ok += 1
        else:
            bad.append(f'who a clause is about, case {i}: got {got}, wanted {want}')
    # --- reading the sheet
    vo_of = lambda text, bid: next(b['vo'] for b in parse(text)[1] if b['id'] == bid)
    wrapped = sub('- adds: THOUGHT\n[2D VISUAL & CHARACTER ACTING]\n- shot: MCU the king', '- adds: THOUGHT (that the order is his own,\n  and that he hates it)\n[2D VISUAL & CHARACTER ACTING]\n- shot: MCU the king')
    bullet = sub('A voice answered from the dark. Daniel was alive.', '- Then a voice: Daniel was alive.')
    note = sub('- adds: THOUGHT\n[2D VISUAL & CHARACTER ACTING]\n- shot: MCU the king', '- adds: THOUGHT\n- note: said flat,\n  with no stress at all\n[2D VISUAL & CHARACTER ACTING]\n- shot: MCU the king')
    for name, got, want in [('a wrapped note is not narration', vo_of(wrapped, 'B04'), 'So the king, trapped by his law, gave the order.'),
                            ('narration written as a bullet is kept', vo_of(bullet, 'B07'), 'Then a voice: Daniel was alive.'),
                            ('an unknown key and its second line are not narration', vo_of(note, 'B04'), 'So the king, trapped by his law, gave the order.')]:
        if got == want:
            ok += 1
        else:
            bad.append(f'{name}: got "{got}"')
    expect('narration written as a bullet is no typo', bullet, absent=['F2u', 'F4'])
    expect('an unknown key still warns', note, ['F2u'], level='WARN')
    wrap = sub('"My God sent His angel and shut the lions\' mouths."', 'And that\'s why an angel shut the lions\' mouths.')
    expect('a note in length: does not switch the ending checks off', sub('- length: 30\n', '- length: 30 s (0:30)\n', wrap), ['E2'], absent=['F7e'], level='FAIL')
    expect('the spine and the beats disagree on the length', sub('- length: 30\n', '- length: 45\n'), ['F7e'], level='FAIL')
    expect('a key written twice', sub('- pace: FAST\n- sound: the stone grinding', '- pace: FAST\n- pace: HOLD\n- sound: the stone grinding'), ['F2d'], level='WARN')
    expect('a dash in adds', sub('- adds: WHEN', '- adds: WHEN — the hour matters'), absent=['F4'])
    # --- sentences and quotations
    expect('one quoted word is not a quotation', sub('At dawn he ran to the den and called out.', 'At dawn the king ran down the long road to the den and he called out "Daniel" loudly.'), ['F3'], level='FAIL')
    t = sub('He had signed a law. Pray only to me.', 'He had signed a law. "Pray only to me.')
    expect('an unclosed quotation mark', sub('At dawn he ran to the den and called out.', 'At dawn the king ran down to the den and he called out loudly.', t), ['F3u', 'F3'], level='WARN')
    for name, text, want in [('B.C. does not break the last line', sub('"My God sent His angel and shut the lions\' mouths."', 'An angel shut the lions\' mouths in 539 B.C.'), 'An angel shut the lions\' mouths in 539 BC.'),
                             ('a decimal does not break a sentence', sub('"My God sent His angel and shut the lions\' mouths."', 'An angel shut the lions\' mouths for 8.5 hours.'), 'An angel shut the lions\' mouths for 8·5 hours.')]:
        got = run(text)[1]['lastline']
        if got == want:
            ok += 1
        else:
            bad.append(f'{name}: the last line was read as "{got}"')
    # --- the human script rule (opt-in): the line in the sheet, or opts human (--human)
    dawn, law = 'At dawn he ran to the den and called out.', 'So the king, trapped by his law, gave the order.'
    long13, long16 = 'At dawn the king ran down to the den and he called out loudly.', 'So the king, trapped by the law he had signed himself, stood and gave the order.'
    many = sub('That night the king ate nothing and slept nothing.', 'That night the king ate nothing at all and he slept for no hours.', sub(law, long16, sub(dawn, long13)))
    rule = lambda text, line='- script rule: human': sub('- loop: the last picture', line + '\n- loop: the last picture', text)
    in_beat = lambda text, line: sub(dawn if dawn in text else long13, line + '\n' + (dawn if dawn in text else long13), text)
    expect('off: three sentences of 12 to 16 words', many, ['F3'], level='FAIL')
    expect('human, the line: three sentences of 12 to 16 words', rule(many), absent=['F3'])
    expect('human, the flag: three sentences of 12 to 16 words', many, absent=['F3'], human=True)
    for line in ('script rule: human', '- Script Rule: HUMAN', '* script rule: human (owner 2026-12-26)'):
        expect(f'human, "{line}" inside a beat', in_beat(many, line), absent=['F3', 'F2u'])
        if vo_of(in_beat(GOOD, line), 'B06') == dawn:
            ok += 1
        else:
            bad.append(f'the switch line became narration: {vo_of(in_beat(GOOD, line), "B06")}')
    expect('another script rule does not switch it on', rule(many, '- script rule: old'), ['F3'], level='FAIL')
    expect('"not human" does not switch it on', rule(many, '- script rule: not human'), ['F3'], level='FAIL')
    over = sub(dawn, 'At dawn the king got up and ran all the way to the den and called out.')
    expect('human: a 17-word sentence still fails', rule(over), ['F3'], level='FAIL')
    quote = '"My God sent His angel, and he shut the mouths of all the lions that lay around me in the dark."'
    expect('human: the quotation rule stays', rule(sub('"My God sent His angel and shut the lions\' mouths."', quote)), ['F3q'], absent=['F3'], level='WARN')
    msg = lambda text, code, **o: ' '.join(m for _, _, c, m in run(text, **o)[0].rows if c == code)
    late = sub('[TIME / BEAT] 14-18', '[TIME / BEAT] 14-17', sub('[TIME / BEAT] 18-22.5', '[TIME / BEAT] 17-23.5', sub('[TIME / BEAT] 22.5-26', '[TIME / BEAT] 23.5-26')))
    expect('off: 9.5 s between payoffs is fine', late, absent=['R4'])
    expect('human: 9.5 s between payoffs', rule(late), ['R4'], level='WARN')
    expect('human, the flag: 9.5 s between payoffs', late, ['R4'], level='WARN', human=True)
    expect('human: 8.5 s between payoffs is fine', rule(GOOD), absent=['R4', 'F3'])
    for name, got, want in [('the PASS line says the rule', '12 to 16 words is allowed' in msg(rule(GOOD), 'F3') and '(9 s is the limit)' in msg(rule(GOOD), 'R4'), True),
                            ('the old PASS lines are unchanged', (msg(GOOD, 'F3'), msg(GOOD, 'R4')),
                             ('every sentence is under 12 words (10 sentences; a quotation may run to 16)', '5 payoffs; the longest wait between two is 8.5 s (15 s is the limit)'))]:
        if got == want:
            ok += 1
        else:
            bad.append(f'{name}: got {got}')
    # --- sound
    expect('a riser in the score line', sub('- sound: the hall, far voices', '- sound: the hall, far voices\n- score: a riser into a bass drop'), ['H8'], level='FAIL')
    expect('score: none under the hook is fine', sub('- sound: the voice alone; one soft scrape of stone on stone', '- sound: the voice alone; one soft scrape of stone on stone\n- score: none'), absent=['H8h'])
    expect('the score after the hook sentence is fine', sub('- sound: the voice alone; one soft scrape of stone on stone', '- sound: the voice alone; the score enters after the sentence'), absent=['H8h'])
    expect('a bare thud', sub('- sound: the stone grinding (a real recording)', '- sound: the stone lands with a thud'), ['H8t'], absent=['H8'], level='WARN')
    expect('a soft thud of a real thing', sub('- sound: the stone grinding (a real recording)', '- sound: the stone settles with a soft thud of real stone'), absent=['H8', 'H8t'])
    expect('a silence in milliseconds', sub('- silence: 0.5 s before "angel"', '- silence: 500 ms before "angel"'), absent=['R3s', 'R3d', 'R3f'])
    expect('a silence with no length', sub('- silence: 0.5 s before "angel" (the beds thin, the room tone stays)', '- silence: a breath before the line'), ['R3f'], level='WARN')
    # --- links, stakes, the ending
    expect('two link lines in one beat', sub('- link: BUT (a voice answers from the dark)', '- link: BUT (a voice answers from the dark)\n- link: AND (the king hears it)'), ['C1d'], level='WARN')
    expect('and then with a label on it', sub('- link: THEREFORE (at first light he runs to the den himself)', '- link: THEREFORE (and then he ran to the den)'), ['C2t'], level='WARN')
    long_end = sub('[TIME / BEAT] 26-30', '[TIME / BEAT] 26-45', sub('- length: 30\n', '- length: 45\n'))
    expect('a long last beat with no turn', long_end, ['C3'], level='FAIL')
    expect('a capital WANT inside brackets is not a planted WANT', sub('- plants: WANT\n', '- plants: CLUE (the WANT comes later)\n'), ['K2'], level='FAIL')
    slow = sub('[TIME / BEAT] 3-6.5', '[TIME / BEAT] 6-6.5', sub('[TIME / BEAT] 0-3', '[TIME / BEAT] 0-6'))
    expect('a six-second hook beat and a half-second beat', slow, ['H9', 'F8s'], level='WARN')
    expect('the last line starts with So', sub('"My God sent His angel and shut the lions\' mouths."', 'So His angel shut the lions\' mouths.'), ['E3s'], level='WARN')
    expect('the last line is a question', sub('"My God sent His angel and shut the lions\' mouths."', 'What shut the lions\' mouths if not His angel?'), ['E5q'], level='FAIL')
    # --- a sheet typed a little differently is still read
    for name, text in [('a lower-case b01 heading', GOOD.replace('### B0', '### b0')), ('bold field markers', GOOD.replace('[VOICEOVER]', '**[VOICEOVER]**')),
                       ('star bullets and Windows line ends', GOOD.replace('\n- ', '\n* ').replace('\n', '\r\n')),
                       ('score: none inside the sound line', sub('- sound: the voice alone; one soft scrape of stone on stone', '- sound: the voice alone; one soft scrape of stone; score: none'))]:
        Rx, Fx = run(text)
        if not Rx.codes('FAIL') and not Rx.codes('WARN') and Fx.get('beats') == 8:
            ok += 1
        else:
            bad.append(f'{name} should read as the clean sheet: FAIL {Rx.codes("FAIL")} WARN {Rx.codes("WARN")}')
    ang2 = sub('- holy: Daniel\n- ledger', '- holy: Daniel, an angel\n- ledger')
    expect('a holy figure from the spine, in a beat that does not list it', sub('- acting: Daniel: calm, a hand raised toward the light; never grinning', '- acting: Daniel: calm; the angel: grinning, a hand raised', ang2), ['K7'], level='FAIL')
    expect('a verse reference is not a person', sub('- seen: the seal comes down on the law', '- seen: the seal comes down; DANIEL 6:7 lands; the scribes laugh'), absent=['K7'])
    expect('a picture choice from the bank is no typo', sub('- adds: WHEN', '- PIC: act.gives.hands, literal\n- TONE: solemn\n- adds: WHEN'), absent=['F2u', 'F2p'])
    expect('free words in a PIC line are warned', sub('- adds: WHEN', '- PIC: the king grins\n- adds: WHEN'), ['F2p'], level='WARN')
    expect('free words in a TONE line are warned', sub('- adds: WHEN', '- TONE: goofy\n- adds: WHEN'), ['F2p'], level='WARN')
    expect('a typo in a key', sub('- adds: WHEN', '- add: WHEN'), ['F2u'], level='WARN')
    expect('no narration anywhere', re.sub(r'(\[VOICEOVER\]\n)[^\n]+\n', r'\1(no words)\n', GOOD), ['F0v'], level='FAIL')
    expect('a silent last beat', sub('"My God sent His angel and shut the lions\' mouths."', '(no words)'), ['E1v'], level='FAIL')
    expect('a silent first beat', sub('A king sealed his best man in with lions.', '(no words)'), ['H1v'], level='FAIL')
    expect('one silent beat in the middle is fine', sub('That night the king ate nothing and slept nothing.\n- adds: THOUGHT', '(no words)'), absent=['F0v', 'F4', 'F1'])
    R0, _ = run('')
    if score_of(R0)[0] == 0 and 'F0' in R0.codes('FAIL'):
        ok += 1
    else:
        bad.append(f'an empty file should score 0: {score_of(R0)}')
    expect('notes after the beats are not read', GOOD + '\n## NOTES\n- answer: his prayer\n- pace: SLOW\n- link: AND (x)\n', absent=['E5', 'R1', 'C2', 'F2u'])
    expect('an act title between beats', sub('### B05\n', '## ACT TWO\nThe night.\n\n### B05\n'), absent=['F1', 'F7', 'C1'])
    expect('a lower-case want in brackets is not a planted WANT', sub('- plants: WANT\n', '- plants: CLUE (what they want most)\n'), ['K2'], level='FAIL')
    expect('a field missing', sub('[SFX & PACING]\n- pace: FAST\n- sound: the stone grinding (a real recording)\n- silence: none\n', ''), ['F1'], level='FAIL')
    expect('no acting line', sub('- acting: the king: relief, 0.2 s after "alive"\n', ''), ['F2'], level='FAIL')
    expect('a 19-word sentence', sub('At dawn he ran to the den and called out.', 'At dawn the king got up and ran all the way down to the den and he called out loudly.'), ['F3'], level='FAIL')
    expect('a 13-word sentence', sub('At dawn he ran to the den and called out.', 'At dawn the king ran down to the den and he called out loudly.'), ['F3'], level='WARN')
    expect('a 14-word quotation is fine', sub('"My God sent His angel and shut the lions\' mouths."', '"My God sent His angel, and he shut the mouths of all the lions."'), absent=['F3'])
    expect('no adds', sub('- adds: WHEN\n', ''), ['F4'], level='FAIL')
    expect('echo after 7 s', sub('- adds: WHEN', '- adds: ECHO'), ['F4e'], level='WARN')
    expect('echo in the hook is free', GOOD, absent=['F4e'])
    expect('words that do not fit', sub('He had signed a law. Pray only to me.', 'He had signed a new law for his whole kingdom. Pray only to me for thirty days.'), ['F6'], level='WARN')
    expect('times with a hole', sub('[TIME / BEAT] 10-14', '[TIME / BEAT] 11-14'), ['F7'], level='FAIL')
    expect('a bad pace word', sub('- pace: FAST\n- sound: the stone grinding', '- pace: SLOW\n- sound: the stone grinding'), ['R1'], level='FAIL')
    t = GOOD.replace('- pace: FAST', '- pace: STEADY').replace('- pace: HOLD', '- pace: STEADY')
    expect('one pace all through', t, ['R2', 'R3'], level='WARN')
    t = sub('- silence: 0.5 s before the next line (the beds thin, the room tone stays)', '- silence: none')
    expect('no silence', sub('- silence: 0.5 s before "angel" (the beds thin, the room tone stays)', '- silence: none', t), ['R3s'], level='WARN')
    expect('a silence that is too long', sub('- silence: 0.5 s before "angel"', '- silence: 2.5 s before "angel"'), ['R3d'], level='WARN')
    expect('a hold that sets up nothing', sub('- pays: INSIGHT (the king fasted all night: Daniel 6:18)\n', ''), ['R3p'], level='WARN')
    t = sub('- pays: INSIGHT (the king fasted all night: Daniel 6:18)\n', '')
    expect('16 s between payoffs', t, ['R4'], level='WARN')
    expect('over 20 s between payoffs', sub('- pays: REVEAL (Daniel alive, unhurt)\n', '', sub('- pays: STEP (who broke it: Daniel, on purpose)\n', '', t)), ['R4'], level='FAIL')
    expect('a payoff that opens nothing', sub("- holds: what shut the lions' mouths?\n", ''), ['R5'], level='WARN')
    expect('the answer paid early', sub('- pays: REVEAL (Daniel alive, unhurt)', '- pays: MAIN (the answer already)'), ['R6'], level='FAIL')
    expect('a new question at the end', sub('- holds: is Daniel alive?', '- opens: and what about the lions afterwards?'), ['R7'], level='WARN')
    expect('no turn marked', sub('- turn: yes\n', ''), ['R8'], level='WARN')
    expect('the last beat does not pay', sub('- pays: MAIN (His angel)\n', ''), ['E0'], level='FAIL')
    expect('a long last line', sub('"My God sent His angel and shut the lions\' mouths."', 'Daniel said that it was an angel sent by his God who shut the lions\' mouths that night.'), ['E1'])
    expect('a wrap-up', sub('"My God sent His angel and shut the lions\' mouths."', 'And that\'s why an angel shut the lions\' mouths.'), ['E2'], level='FAIL')
    expect('a moral', sub('"My God sent His angel and shut the lions\' mouths."', 'Don\'t fear the lions: an angel shuts their mouths.'), ['E3'], level='WARN')
    expect('no loop', sub('- loop: the last picture is the sealed stone of frame 0, now rolled away\n', ''), ['E4'], level='FAIL')
    expect('no seam', sub('"My God sent His angel and shut the lions\' mouths."', '"My God sent an angel."'), ['E4s'], level='WARN')
    expect('the answer not said', sub('- answer: His angel', '- answer: his prayer'), ['E5'], level='WARN')
    expect('the answer heard early', sub('A voice answered from the dark. Daniel was alive.', 'An angel answered from the dark. Daniel was alive.'), ['E5e'], level='WARN')
    # --vo, the script file, the word times
    spine, beats = parse(GOOD)
    vo = [b['vo'] for b in beats if not b['silent']]
    if len(vo) == 8 and vo[0] == 'A king sealed his best man in with lions.' and vo[-1].startswith('"My God sent His angel'):
        ok += 1
    else:
        bad.append(f'--vo: {vo[:2]}')
    tmp = tempfile.mkdtemp(prefix='qa_story_')
    wl, t = [], 0.1
    for b in beats:
        ws = words(b['vo'])
        step = (b['t1'] - b['t0'] - 0.5) / len(ws)
        for i, w in enumerate(ws):
            wl.append({'word': w, 'start': round(b['t0'] + 0.1 + i * step, 2), 'end': round(b['t0'] + 0.1 + (i + 0.8) * step, 2)})
    wf, sf = os.path.join(tmp, 'w.json'), os.path.join(tmp, 's.txt')
    json.dump(wl, open(wf, 'w', encoding='utf-8'))
    open(sf, 'w', encoding='utf-8').write('\n'.join(vo))
    R, F = check(spine, beats, {'skip_files': True, 'real_times': True})
    check_recording(beats, R, F, wf, sf, 30)
    if 'S1' in R.codes('PASS') and 'T1' in R.codes('PASS') and 'E6' in R.codes('PASS') and not R.codes('FAIL') and not R.codes('WARN'):
        ok += 1
    else:
        bad.append(f'the recording check on a matching recording: FAIL {R.codes("FAIL")} WARN {R.codes("WARN")} PASS {R.codes("PASS")[-4:]}')
    spine, beats = parse(GOOD)
    R, F = check(spine, beats, {'skip_files': True, 'real_times': True})
    check_recording(beats, R, F, wf, None, 30.45)
    if 'E6' in R.codes('WARN'):
        ok += 1
    else:
        bad.append(f'a cut 0.9 s after the last word should warn: {F.get("tail")}')
    open(sf, 'w', encoding='utf-8').write('\n'.join(vo).replace('best man', 'best friend'))
    for w in wl:
        if w['start'] > 18:
            w['start'] += 1.6
            w['end'] += 1.6
    json.dump(wl, open(wf, 'w', encoding='utf-8'))
    spine, beats = parse(GOOD)
    R, F = check(spine, beats, {'skip_files': True, 'real_times': True})
    check_recording(beats, R, F, wf, sf, 33)
    if 'S1' in R.codes('FAIL') and 'T1' in R.codes('WARN') and 'E6' in R.codes('WARN'):
        ok += 1
    else:
        bad.append(f'the recording check on a changed recording: FAIL {R.codes("FAIL")} WARN {R.codes("WARN")}')
    spine, beats = parse(template('x', 9, 40))
    R, F = check(spine, beats, {'skip_files': True})
    if F.get('beats') == 9 and 'F1' in R.codes('PASS') and 'F7' in R.codes('PASS'):
        ok += 1
    else:
        bad.append(f'the template does not parse: {F} {R.codes("FAIL")}')
    for b in bad:
        print('FAIL  ' + b)
    print(f'qa_story self-test: {"FAIL" if bad else "PASS"}  {ok} of {ok + len(bad)} checks')
    return 1 if bad else 0


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description='Story check of a beat sheet (skill christian-storytelling-master).')
    ap.add_argument('sheet', nargs='?', help='a video name (docs/<video>/beats.md) or a path to a beat sheet')
    ap.add_argument('--words'); ap.add_argument('--script'); ap.add_argument('--say', action='store_true')
    ap.add_argument('--vo', action='store_true'); ap.add_argument('--json', action='store_true')
    ap.add_argument('--out'); ap.add_argument('--force', action='store_true')
    ap.add_argument('--template'); ap.add_argument('--beats', type=int, default=11); ap.add_argument('--dur', type=float, default=45)
    ap.add_argument('--human', action='store_true', help='the human script rule: 12 to 16 word sentences allowed, a payoff every 9 s at most')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    if a.template:
        path = os.path.join(ROOT, 'docs', a.template, 'beats.md')
        if os.path.exists(path):
            sys.exit(f'{os.path.relpath(path, ROOT)} already exists: it is not overwritten')
        os.makedirs(os.path.dirname(path), exist_ok=True)
        open(path, 'w', encoding='utf-8', newline='\n').write(template(a.template, max(3, a.beats), a.dur) + '\n')
        print(f'wrote {os.path.relpath(path, ROOT)} ({max(3, a.beats)} beats, {fmt_t(a.dur)} s). Fill it, then: python tools/qa_story.py {a.template}')
        return
    if not a.sheet:
        ap.error('give a video name or a beat sheet, or --template <video>, or --self-test')
    path = a.sheet if (a.sheet.endswith('.md') or os.path.exists(a.sheet)) else os.path.join(ROOT, 'docs', a.sheet, 'beats.md')
    if not os.path.exists(path):
        sys.exit(f'no beat sheet at {path}. Start one: python tools/qa_story.py --template {a.sheet}')
    spine, beats = parse(open(path, encoding='utf-8').read())
    if a.vo:
        lines = [b['vo'] for b in beats if not b['silent']]
        if not a.out:
            print('\n'.join(lines))
            return
        new = '\n'.join(lines) + '\n'
        if os.path.exists(a.out):
            old = open(a.out, encoding='utf-8-sig').read()
            if [norm(w) for w in words(old)] == [norm(w) for w in words(new)]:
                print(f'{rel(a.out)} already says these {len(words(new))} words: left as it is')
                return
            if not a.force:
                sys.exit(f'{rel(a.out)} exists and says different words. Look at both, then add --force to replace it.')
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        open(a.out, 'w', encoding='utf-8', newline='\n').write(new)
        print(f'wrote {rel(a.out)} ({len(lines)} lines, {len(words(new))} words)')
        return
    video = spine.get('video') or os.path.basename(os.path.dirname(os.path.abspath(path)))
    pick = lambda given, key, default: next((p for p in [given, spine.get(key) and os.path.join(ROOT, spine[key]), default] if p and os.path.exists(p)), None)
    wf = pick(a.words, 'words', os.path.join(ROOT, 'src', 'data', f'{video}_words.json'))
    sf = pick(a.script, 'script', os.path.join(ROOT, 'voiceover', 'scripts', f'{video}.txt'))
    estimate = bool(wf) and is_estimate(wf)
    if estimate:
        wf = None                                          # estimated times are not a recording: the sheet keeps its own clock
    R, F = check(spine, beats, {'real_times': bool(wf), 'human': a.human})
    if estimate:
        R.add(7, 'INFO', 'T0', 'the word times on disk are ESTIMATES (no voice yet): the beats are not checked against a recording')
    if beats and (wf or sf):
        check_recording(beats, R, F, wf, sf, F.get('length', 0))
    if a.json:
        s, f, w = score_of(R)
        print(json.dumps({'video': video, 'score': s, 'fail': f, 'warn': w, 'pass': s >= 85 and not f, 'facts': {k: v for k, v in F.items()},
                          'rows': [{'pillar': p, 'level': l, 'code': c, 'msg': m} for p, l, c, m in R.rows]}, indent=1, ensure_ascii=False))
        sys.exit(0 if s >= 85 and not f else 1)
    s, f, w = report(path, spine, beats, R, F, a.say)
    sys.exit(0 if s >= 85 and not f else 1)


if __name__ == '__main__':
    main()
