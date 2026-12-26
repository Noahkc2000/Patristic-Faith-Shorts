#!/usr/bin/env python3
"""PICTURE PICK (stage 4, 2026-12-25): many ways to show one line, taken from the picture bank.

  python tools/picture_pick.py for "<a line of the script>" [--tone solemn|light] [--holy | --ordinary] [--n 8] [--video <name>] [--first] [--as gives,grace]
  python tools/picture_pick.py check docs/<video>/beats.md        (or docs/<video>/animatic.json)   [--json]
  python tools/picture_pick.py stats
  python tools/picture_pick.py subjects [action|meaning|view|time|humour]
  python tools/picture_pick.py show <id>
  python tools/picture_pick.py log <video>                         (after the plan is fixed: writes the video's devices into the channel log)
  python tools/picture_pick.py --self-test

The bank: docs/ideas/picture_bank/*.json (actions, meanings, views, time, humour). One entry = one drawable picture, with what
must be in the frame, when it is right, its clarity risk, a reverence class and what builds it.

`for` prints the LITERAL picture first (the fallback), then options of different kinds and different devices.
  - Humour and "light only" pictures are hidden unless BOTH are said: --tone light AND --ordinary (in a beat sheet: `TONE: light`
    AND `- holy: none`). No word list knows every holy person, so somebody has to say that nobody holy is in the picture.
    A line that names death, sin, the cross and the like stays solemn whatever is said.
  - A line that names a holy person (Christ, His mother, a saint, an angel, a prophet) gets only pictures that are fine with
    holy figures, with or without --holy. There is no switch that turns this off.
  - A line that only says he, she, they, I, "the teacher", "the shepherd" and the like MAY be about a holy person: the tool cannot
    know, so it is treated as holy too, and says so. --ordinary (you say: nobody holy is in this picture) clears that, and only
    that: it never clears a holy name. In a beat sheet the same is said by the beat's own line `- holy: none`.
  - With --video it reads docs/<video>/beats.md (or animatic.json): a device that video already uses twice is not offered,
    and for the first line the device the LAST video opened with is not offered (docs/ideas/picture_bank/channel_log.json).

In a beat sheet the choice is written inside the field [2D VISUAL & CHARACTER ACTING] as one line:
    PIC: <bank id>            (or  PIC: literal ;  two pictures in one beat:  PIC: <id>, <id>)
    TONE: light               (only for a light beat; without it the beat is solemn)
`check` reads those lines. It warns when one device repeats too often, when more creative pictures are used than the
creativity budget allows (.claude/skills/creative-visuals/references/CREATIVITY_BUDGET.md), when an idea line has only its
literal noun; it FAILS when a humour picture sits on a holy figure, on a "he" nobody has named, or on a solemn beat, or an id is not in the bank.
A sheet with no PIC line at all is "NOT USED" (older videos): nothing is claimed about it.
For an animatic it first runs tools/picture_board.py (the rungs of the picture ladder) and prints its result line: the two
tools agree because every bank entry carries its rung.

HONEST LIMITS: the tool matches WORDS, it does not understand the line. The holy and solemn guards are word lists too: a holy
person or a sad event told in words that are not on the lists gets through, so give --holy when you know. Say the point in five plain words when nothing fits
(`--as` names the subjects directly). It cannot see a picture: whether an option is understood in one second is tested by a
person on mute (creative-visuals section 4). The verses in the bank were written from memory: check one before it goes on screen.
"""
import glob, hashlib, json, math, os, re, subprocess, sys, tempfile, unicodedata

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANK = os.path.join(ROOT, 'docs', 'ideas', 'picture_bank')
LOG = os.path.join(BANK, 'channel_log.json')
KIND_FILES = {'action': 'actions.json', 'meaning': 'meanings.json', 'view': 'views.json', 'time': 'time.json', 'humour': 'humour.json'}
KINDS = list(KIND_FILES)
NOT_COUNTED = ('hidden', 'continuous')   # device names added after the 17-video count: no row could carry them
REV_SAYS = {'holy': 'fine with holy figures', 'ordinary': 'ordinary people only', 'light': 'never in a solemn beat (ordinary people only)'}
NEED = ['id', 'kind', 'shows', 'device', 'rung', 'picture', 'frame', 'right', 'wrong', 'reverence', 'build']

# words that carry no picture: never used to match a subject
FUNC = set('''a an the of to in on at for with from by and or but not no nor it its is was be been being he she they his her him them their our we
you your i me my that this these those who whom which what when where why how as so then than too very just only even still again also all any each
every up down out off over under into onto away back there here now if do does did done would could should will shall may might must can cannot
has have had were are am himself herself themselves itself one two three us about around through upon'''.split())
# too common in our scripts to tell one subject from another
GENERIC = set('god lord jesus christ man men woman women people person thing things said say says did made make got own like one day new come came will'.split())

# a line that names one of these gets only pictures that are fine with holy figures (no flag needed, no switch to turn it off)
HOLY_NAMES = set('''jesus christ messiah saviour savior immanuel emmanuel mary theotokos angel angels archangel gabriel michael raphael cherubim seraphim
apostle apostles disciple disciples peter paul john james andrew philip thomas matthew bartholomew thaddaeus matthias barnabas timothy titus luke mark
stephen saint saints st prophet prophets moses aaron miriam elijah elisha isaiah jeremiah ezekiel daniel hosea joel amos obadiah jonah micah nahum
habakkuk zephaniah haggai zechariah malachi samuel nathan david solomon abraham sarah isaac rebekah jacob rachel leah joseph noah adam eve abel enoch
job joshua ruth esther hannah simeon anna elizabeth zechariah baptist magdalene martha lazarus nicodemus nicholas basil athanasius chrysostom irenaeus
justin polycarp ignatius anthony spirit trinity
baptizer baptiser virgin yahweh jehovah nazarene redeemer creator almighty seraph cherub godhead evangelist evangelists archangels martyr martyrs saintly
silas lydia phoebe priscilla aquila gideon deborah samson hagar melchizedek ishmael enos methuselah jonathan mordecai nehemiah ezra zerubbabel caleb
shadrach meshach abednego hananiah azariah mishael joachim joakim zebedee cleopas zacchaeus cornelius philemon onesimus perpetua felicity
ambrose augustine monica cyprian macarius pachomius cyril gregory ephrem clement athenagoras tertullian origen jerome benedict teresa francis patrick
constantine helena valentine christopher george demetrius catherine barbara cecilia lucy agnes blandina symeon saul tabitha dorcas eutychus naaman balaam magi galilean galilee nazareth nehemiah manger'''.split())
HOLY_TYPO = ('jesus', 'christ', 'messiah', 'saviour', 'gabriel', 'nicholas', 'elijah')     # one slip of the finger in these is still these
# more than one word, in any letter case
HOLY_PHRASES = re.compile(r"""\b(sons? of (god|man|david)|mother of (god|jesus)|holy (one|spirit|ghost|child|family|bishop|man|men|woman|women)|good shepherd|(king|lord) of (kings|lords|glory)
|newborn king|most high|prince of peace|lamb of god|word of god|voice of god|risen one|anointed one|i am who i am|the great i am|god|heavenly (host|messenger|father|being|visitor)s?
|(messenger|voice|hand)s? (from|out of|of) (heaven|god|the (sky|cloud))|(his|jesus['’]s?) (mother|father)|the word (became|was made|was with)|carpenter['’]?s son|the (twelve|eleven|seventy)
|(three|four) (young )?men in the (fire|furnace)|(baby|child|infant|boy) (in|lying in) (the|a) manger|beloved son|wise men|good samaritan)\b""".replace('\n', ''), re.I)
# words that MAY mean a holy person (a "he", a title): treated as holy until somebody says who it is (--ordinary, or `- holy: none` in the beat)
MAYBE_HOLY = set('''he him his himself she her hers herself they them their theirs themselves i me my mine teacher master rabbi father son lamb word shepherd
shepherds carpenter dove infant baby messenger messengers bishop monk monks priest priests hermit abbot fisherman fishermen virgin healer preacher prisoner prisoners
pilgrim twelve eleven stranger bridegroom deaconess hermits abbess guest visitor winged preachers bishops'''.split())
HOLY_CAPS = set('Lord God Father Son Spirit He Him His Saviour Savior Christ Almighty Most High'.split())   # counted only with a capital letter
# a line that names one of these is solemn whatever --tone says
SOLEMN = set('''die dies died dying death dead kill killed killing murder murdered cross crucified crucifixion crucify tomb grave buried burial bury
blood bled sin sins sinned guilt guilty hell judgement judgment condemned condemn wept weeping weep grief grieve grieved mourn mourning mourned martyr
martyred martyrs suffer suffered suffering betray betrayed betrayal denied deny tortured torture persecuted persecution plague famine starving starved
slaughter slaughtered sacrifice sacrificed funeral corpse body wounds wounded scourged flogged beaten slave slavery enslaved exile exiled massacre
destroyed destruction drowned drowning perish perished repent repented repentance holy passion gethsemane golgotha calvary
sick sickness ill illness disease fever cancer leper lepers leprosy lame crippled paralysed paralyzed blind blinded dumb plagues epidemic hospital miscarriage barren stillborn
nails nailed pierced stoned stoning hanged hanging executed execution executioner behead beheaded sword swords spear strangled stabbed poisoned suicide abortion
devoured mauled chains chained shackles prison imprisoned jailed captive captives captivity slain slay slew war wars battle bomb terror
orphan orphans orphaned widowed bereaved coffin mourners mourner ashes sorrow sorrows sorrowful sadness despair despaired misery anguish agony pain painful hurt
tears cry cries cried crying sob sobbed lament lamented lamentation heartbroken brokenhearted lonely loneliness forsaken abandoned rejected
demon demons devil satan possessed curse cursed wrath damned damnation doom judged forgive forgiven forgiveness mercy
resurrection risen communion eucharist altar worship worshipped worshiped prayer sacred rape raped violence violent violated trafficked refugee refugees beggar beggars begged begging beat beats bury buries dragged'''.split())
SOLEMN_PHRASES = re.compile(r"""\b(no more|in(to)? the (ground|earth)|last breath|stop(s|ped)? breathing|(his|her|their) own life|(everyone|everybody|they all) left|(could|can) not walk|never (came|come|went|saw|see|returned|return)( \w+)?( home| back| again)?|would not wake|did not wake
|lost (everything|all|his|her|their)|(heart|hearts) (broke|break|breaks|broken|was broken|were broken)|(sold|sell|sells) (his|her|their|by|him|them|into)|gave up (his|the) (life|spirit|ghost)|passed away|laid (him|her|them) (to rest|in)|threw (him|her|them) in)\b""".replace('\n', ''), re.I)
SOLEMN_ST = None                     # the stems of SOLEMN, filled after stem() below
PRONOUNS = set('he him his she her hers they them their it its you i we us me my our your'.split())


def rel(p):
    return os.path.relpath(p, ROOT).replace(os.sep, '/')


def stem(w):
    """a small, plain stemmer: gives, gave and giving are listed in the bank; this only joins the regular endings"""
    w = w.lower().strip("'’")
    w = re.sub(r"['’]s$", '', w)
    if w == 'singed':                    # not a song
        return 'singe'
    if w.endswith('ing') and len(w) > 5:
        w = w[:-3]
    elif w.endswith('ed') and len(w) > 4:
        w = w[:-2]
    elif w.endswith('ies') and len(w) > 4:
        w = w[:-3] + 'y'
    elif w.endswith(('sses', 'xes', 'zes', 'ches', 'shes')):
        w = w[:-2]
    elif w.endswith('s') and not w.endswith(('ss', 'us', 'is')) and len(w) > 3:
        w = w[:-1]
    if w.endswith('e') and len(w) > 3:
        w = w[:-1]
    if len(w) > 3 and w[-1] == w[-2] and w[-1] not in 'aeiouls':
        w = w[:-1]
    return w


def plain(s):
    """accents off (Jésus -> Jesus), so a name is still seen"""
    return ''.join(c for c in unicodedata.normalize('NFKD', s or '') if not unicodedata.combining(c))


def words_of(s):
    return re.findall(r"[A-Za-z][A-Za-z'’\-]*", plain(s))


SOLEMN_ST = set(stem(w) for w in SOLEMN)


def stems_of(s):
    return [stem(w) for w in words_of(s) if w.lower() not in FUNC]


GENERIC_ST = set(stem(w) for w in GENERIC)


class Bank:
    def __init__(self, folder=BANK):
        self.entries, self.subjects, self.by_id, self.problems = [], [], {}, []
        for kind, fn in KIND_FILES.items():
            p = os.path.join(folder, fn)
            if not os.path.exists(p):
                self.problems.append(f'missing file {rel(p)}'); continue
            j = json.load(open(p, encoding='utf-8'))
            for s in j.get('subjects', []):
                s = dict(s); s['kind'] = kind; self.subjects.append(s)
            for e in j.get('entries', []):
                if e.get('id') in self.by_id:
                    self.problems.append(f'id twice: {e.get("id")}')
                self.entries.append(e); self.by_id[e.get('id')] = e
        dj = json.load(open(os.path.join(folder, '_devices.json'), encoding='utf-8'))
        self.devices, self.rungs = dj['devices'], dj['rungs']
        self.kits = json.load(open(os.path.join(folder, '_kits.json'), encoding='utf-8'))['kits']
        # stage 5 (the camera): each view picture's own move, lens and reason, when the file is there (python tools/camera_pick.py view <id>)
        vc = os.path.join(folder, '_view_camera.json')
        self.view_cam = json.load(open(vc, encoding='utf-8')).get('views', {}) if os.path.exists(vc) else {}
        self.by_subject = {}
        for e in self.entries:
            self.by_subject.setdefault(e['id'].rsplit('.', 1)[0], []).append(e)
        df = {}
        for s in self.subjects:
            s['stems'] = set(stem(w) for w in s.get('words', []) + words_of(s['subject']) if w.lower() not in FUNC and w.lower() not in GENERIC) - GENERIC_ST
            for t in s['stems']:
                df[t] = df.get(t, 0) + 1
        self.w = {t: 1.0 / math.sqrt(n) for t, n in df.items()}
        # the words of each picture, so a line that names a coin finds the pictures with coins in them
        edf = {}
        for e in self.entries:
            e['_stems'] = set(st for st in stems_of(' '.join([e['picture'], e['right'], e['frame']])) if len(st) > 2 and st not in GENERIC_ST)
            for t in e['_stems']:
                edf[t] = edf.get(t, 0) + 1
        n_e = max(1, len(self.entries))
        self.idf = {t: min(6.0, math.log(n_e / c)) for t, c in edf.items()}

    def match(self, line, kinds=None):
        """subjects whose trigger words are in the line, best first: [(score, subject)]"""
        got = set(stems_of(line)) - GENERIC_ST; out = []
        for s in self.subjects:
            if kinds and s['kind'] not in kinds:
                continue
            sc = sum(self.w[t] for t in s['stems'] & got)
            if sc >= 0.5:
                out.append((round(sc, 3), s))
        out.sort(key=lambda x: (-x[0], x[1]['key']))
        return out

    def near(self, e, got):
        """how many rare words of the line are in this picture's own words (about 1.0 for each rare word shared)"""
        return sum(self.idf.get(t, 0) for t in e['_stems'] & got) / 6.0

    def of_subject(self, s):
        own = list(self.by_subject.get(s['key'], []))
        return own + [self.by_id[i] for i in s.get('also', []) if i in self.by_id and self.by_id[i] not in own]


def one_slip(a, b):
    """True when a is b with one letter missing, added, changed, or two neighbours swapped"""
    if a == b or abs(len(a) - len(b)) > 1:
        return a == b
    if len(a) == len(b):
        d = [i for i in range(len(a)) if a[i] != b[i]]
        return len(d) == 1 or (len(d) == 2 and d[1] == d[0] + 1 and a[d[0]] == b[d[1]] and a[d[1]] == b[d[0]])
    lo, sh = (a, b) if len(a) > len(b) else (b, a)
    return any(lo[:i] + lo[i + 1:] == sh for i in range(len(lo)))


def holy_words(line, extra=()):
    found = [m.group(0) for m in HOLY_PHRASES.finditer(plain(line))]
    ws = words_of(line)
    for i, w in enumerate(ws):
        lw = w.lower().strip("'’"); lw = re.sub(r"['’]s$", '', lw)
        if lw in HOLY_NAMES or lw in extra or (lw.endswith('s') and lw[:-1] in HOLY_NAMES):
            found.append(w)
        elif any(one_slip(lw, t) for t in HOLY_TYPO):
            found.append(w + ' (a typing slip?)')
        elif i > 0 and w in ('Lot', 'Word', 'Lamb', 'Shepherd', 'Teacher', 'Master', 'Rabbi', 'Creator', 'Baptist'):
            found.append(w)
        elif w in HOLY_CAPS and (i > 0 or w in ('Lord', 'God', 'Christ', 'Saviour', 'Savior', 'Almighty')):
            found.append(w)
    return found


def maybe_holy(line):
    """words that may mean a holy person ("he", "the teacher"), and letters this tool cannot read"""
    got = [w for w in words_of(line) if re.sub(r"['’]s$", '', w.lower()) in MAYBE_HOLY or re.sub(r"['’](s|d|ll|ve|re|m)$", '', w.lower()) in MAYBE_HOLY]
    if re.search(r'[^\W\d_A-Za-z]', plain(line)):
        got.append('letters this tool cannot read')
    return got


def solemn_words(line):
    return [w for w in words_of(line) if w.lower() in SOLEMN or stem(w) in SOLEMN_ST] + [m.group(0) for m in SOLEMN_PHRASES.finditer(plain(line))]


def load_log():
    if os.path.exists(LOG):
        try:
            return json.load(open(LOG, encoding='utf-8'))
        except Exception:
            pass
    return {'videos': []}


def channel_use(log):
    """device -> in how many logged videos it was a main device"""
    use = {}
    for v in log.get('videos', []):
        for d, n in (v.get('devices') or {}).items():
            if n:
                use[d] = use.get(d, 0) + 1
    return use


# ---------------------------------------------------------------- reading a beat sheet or an animatic
def parse_beats(text):
    beats = []
    parts = re.split(r'(?m)^###\s+', text)
    for part in parts[1:]:
        head, _, body = part.partition('\n')
        m = re.match(r'(B\d+[a-z]?)', head.strip())
        if not m:
            continue
        fields = {}
        cur = None
        for ln in body.split('\n'):
            fm = re.match(r'\s*\[(TIME / BEAT|VOICEOVER|2D VISUAL & CHARACTER ACTING|SFX & PACING)\]\s*(.*)', ln)
            if fm:
                cur = fm.group(1); fields[cur] = fm.group(2) + '\n'; continue
            if re.match(r'^##\s', ln):
                break
            if cur:
                fields[cur] += ln + '\n'
        vis = fields.get('2D VISUAL & CHARACTER ACTING', '')
        pics = []
        for pm in re.finditer(r'(?mi)^[\s*\-]*PIC:\s*(.+)$', vis):
            pics += [x.strip(' `*.') for x in re.split(r'[,;]\s*|\s+', pm.group(1).split('#')[0].strip()) if x.strip(' `*.')]
        tm = re.search(r'(?mi)^[\s*\-]*TONE:\s*(light|solemn)', vis)
        # the spoken words only: the sheet's own key lines (`- adds: ...`, `- read: ...`) are notes, not the line
        vo = re.sub(r'(?m)^\s*[-*]\s*[A-Za-z][A-Za-z0-9_ ]{0,13}:.*$', '', fields.get('VOICEOVER', ''))
        vo = re.sub(r'(?m)^\s*(want|stake|link|adds|read|PIC|TONE)\s*:.*$', '', vo)
        # the sheet's own `holy:` key names the holy figures in THIS beat (it may say "the three": no name to match)
        hk = re.search(r'(?mi)^[\s*\-]*holy:\s*(.+)$', vis)
        holy_key = hk.group(1).strip(' .`*') if hk else ''
        nobody = bool(hk) and holy_key.lower() in ('none', 'no', 'nobody', 'no one', 'n/a')      # the sheet SAYS nobody holy is in this beat
        if holy_key.lower() in ('', '-', 'none', 'no', 'nobody', 'no one', 'n/a'):
            holy_key = ''
        beats.append({'id': m.group(1), 'title': head.strip(), 'vo': ' '.join(vo.split()), 'visual': vis, 'pics': pics, 'tone': tm.group(1).lower() if tm else None, 'holy_key': holy_key, 'nobody_holy': nobody})
    return beats


def parse_animatic(j):
    beats = []
    for i, sh in enumerate(j.get('shots', [])):
        pics = sh.get('pic') or []
        if isinstance(pics, str):
            pics = [x.strip() for x in re.split(r'[,;]\s*|\s+', pics) if x.strip()]
        line = str(sh.get('from') or '').split('#')[0]
        beats.append({'id': f'S{i + 1:02d}', 'title': str(sh.get('id', '')), 'vo': line, 'visual': str(sh.get('shows', '')), 'pics': list(pics),
                      'tone': (sh.get('tone') or '').lower() or None, 'subject': sh.get('subject')})
    return beats


def cast_holy(j):
    out = set()
    for k, c in (j.get('cast') or {}).items():
        if isinstance(c, dict) and c.get('holy'):
            for nm in [k, c.get('name', '')] + list(c.get('aliases') or []):
                for w in words_of(str(nm)):
                    if w.lower() not in PRONOUNS and w.lower() not in FUNC:
                        out.add(w.lower())
    return out


def read_video(arg):
    """arg = a video name, or a path to beats.md / animatic.json. Returns (name, beats, holy cast words, path read) or (name, None, set(), None)."""
    paths = []
    if os.path.isfile(arg):
        paths = [arg]; name = os.path.basename(os.path.dirname(os.path.abspath(arg)))
    else:
        name = arg
        paths = [os.path.join(ROOT, 'docs', arg, 'beats.md'), os.path.join(ROOT, 'docs', arg, 'animatic.json')]
    beats, holy, used = None, set(), None
    for p in paths:
        if not os.path.exists(p):
            continue
        if p.endswith('.json'):
            j = json.load(open(p, encoding='utf-8')); holy |= cast_holy(j)
            if beats is None:
                beats, used = parse_animatic(j), p
        else:
            if beats is None:
                beats, used = parse_beats(open(p, encoding='utf-8').read()), p
    if not os.path.isfile(arg):       # the cast of the animatic also counts when the beat sheet was read
        ap = os.path.join(ROOT, 'docs', arg, 'animatic.json')
        if os.path.exists(ap):
            try:
                holy |= cast_holy(json.load(open(ap, encoding='utf-8')))
            except Exception:
                pass
    return name, beats, holy, used


def norm(s):
    return ' '.join(w.lower() for w in words_of(s))


# ---------------------------------------------------------------- for
def decide_tone(line, tone_arg, holy_flag, extra_holy=(), beat_tone=None, ordinary=False, beat_holy=''):
    notes = []
    hw = holy_words(line, extra_holy)
    if not hw and beat_holy:
        hw = [f'`holy: {beat_holy[:40]}` in the beat sheet']
    mb = [] if (hw or holy_flag or ordinary) else maybe_holy(line)
    holy = bool(holy_flag or hw or mb)
    sw = solemn_words(line)
    asked = tone_arg or beat_tone
    if asked == 'light' and (sw or holy):
        tone = 'solemn'
        why = []
        if sw: why.append('the line names ' + ', '.join(sorted(set(sw))[:3]))
        if holy: why.append('a holy person is named' if hw else '--holy was given' if holy_flag else 'nobody has said who "' + mb[0] + '" is')
        notes.append('TONE: solemn (light was asked, but ' + ' and '.join(why) + ')')
    elif asked == 'light' and not ordinary:
        tone = 'solemn'
        notes.append('TONE: solemn (light was asked, but nobody has said that no holy person is in the picture: add --ordinary, or `- holy: none` in the beat, and the light pictures are offered)')
    elif asked == 'light':
        tone = 'light'; notes.append('TONE: light (' + ('--tone light' if tone_arg else 'the beat sheet marks this beat light') + ')')
    else:
        tone = 'solemn'; notes.append('TONE: solemn (' + ('asked' if asked == 'solemn' else 'the default: no --tone was given') + ')')
    if mb:
        notes.append('HOLY: maybe (who is "' + '", "'.join(sorted(set(mb))[:3]) + '"?): treated as holy, so only pictures that are fine with holy figures are offered. If nobody holy is in this picture, add --ordinary for the rest')
    elif holy:
        notes.append('HOLY: yes (' + ('the line names ' + ', '.join(sorted(set(hw))[:4]) if hw else '--holy') + '): only pictures that are fine with holy figures are offered')
    else:
        notes.append('HOLY: no holy person is named in the line (add --holy when one is in the picture)')
    return tone, holy, notes


def allowed(e, tone, holy):
    if holy and e['reverence'] != 'holy':
        return False
    if tone != 'light' and (e['reverence'] == 'light' or e['kind'] == 'humour'):
        return False
    return True


def pick(bank, line, tone, holy, n=8, used_twice=(), skip_devices=(), as_subjects=None, log=None):
    """returns (literal entry or None, [options], info dict)"""
    use = channel_use(log or {'videos': []})
    if as_subjects:
        matched = []
        for nm in as_subjects:
            for s in bank.subjects:
                if s['subject'].lower() == nm.lower() or s['key'].split('.', 1)[1] == re.sub(r'[^a-z0-9]+', '-', nm.lower()).strip('-'):
                    matched.append((9.0, s))
    else:
        matched = bank.match(line)
    info = {'matched': [(sc, s['subject'], s['kind']) for sc, s in matched], 'hidden_tone': 0, 'hidden_holy': 0, 'hidden_used': set(), 'hidden_open': set()}
    literal = None
    for sc, s in matched:
        if s['kind'] == 'action':
            for e in bank.by_subject.get(s['key'], []):
                if e['device'] == 'whole' and (not holy or e['reverence'] == 'holy'):
                    literal = e; break
            if literal:
                break
    got = set(stems_of(line)) - GENERIC_ST
    cands, views = [], []
    seen = set([literal['id']] if literal else [])
    h = lambda e: int(hashlib.md5((norm(line) + e['id']).encode('utf-8')).hexdigest()[:8], 16) / 0xFFFFFFFF

    def consider(e, score, why):
        if e['id'] in seen:
            return
        seen.add(e['id'])
        if holy and e['reverence'] != 'holy':
            info['hidden_holy'] += 1; return
        if tone != 'light' and (e['reverence'] == 'light' or e['kind'] == 'humour'):
            info['hidden_tone'] += 1; return
        if e['device'] in used_twice:
            info['hidden_used'].add(e['device']); return
        if e['device'] in skip_devices:
            info['hidden_open'].add(e['device']); return
        (views if e['kind'] == 'view' and why == 'view' else cands).append((score, e, why))

    # 1. the pictures of every subject whose words are in the line; a picture that shares the line's own nouns goes first
    for sc, s in matched[:6]:
        for e in bank.of_subject(s):
            consider(e, sc + 0.5 * bank.near(e, got), s['subject'])
    # 2. any other picture in the bank that holds two or more of the line's rarer words (a coin, a net, a lamp)
    if not as_subjects:
        for e in bank.entries:
            r = bank.near(e, got)
            if r >= 1.4:
                consider(e, 0.3 + 0.5 * r, 'its own words')
    # 3. views fit almost any line: every view is a candidate, so each answer has another kind in it
    for e in bank.entries:
        if e['kind'] == 'view':
            consider(e, 0.2 + 0.1 * h(e), 'view')
    # best match first; among equals a device the channel has rarely used; then a fixed shuffle (the same line gives the same answer)
    key = lambda x: (-x[0], use.get(x[1]['device'], 0), h(x[1]))
    cands.sort(key=key); views.sort(key=lambda x: (use.get(x[1]['device'], 0) > 2, -x[0], h(x[1])))
    kinds_here = set(e['kind'] for _, e, _ in cands) | ({'view'} if views else set())
    cap = max(2, math.ceil(n / 2)) if len(kinds_here) > 1 else min(n, 6)      # never eight of one kind; one kind alone gives six at most
    n_view = 0 if not views else (2 if n >= 6 else 1)
    options, dev_used, per_kind = [], set(['whole'] if literal else []), {}
    info['why'] = {}

    def take(pool, limit):
        for sc, e, why in pool:
            if len(options) >= limit:
                return
            if e['device'] in dev_used or per_kind.get(e['kind'], 0) >= cap or e in options:
                continue
            options.append(e); dev_used.add(e['device']); per_kind[e['kind']] = per_kind.get(e['kind'], 0) + 1; info['why'][e['id']] = why

    take(cands, n - n_view)          # the best matches, of different devices
    take(views, n)                   # then views
    take(cands, n)                   # then whatever is left
    return literal, options, info


def show_entry(bank, e, n=None, head=None, use=None, total=None, why=None):
    tag = head or f"[{e['kind']}: {e['shows']} · {e['device']} · rung {e['rung']}]"
    extra = ''
    if use is not None and total:
        u = use.get(e['device'], 0)
        extra = f"   (channel: {'never a main device so far' if u == 0 else f'main device in {u} of {total} videos'})"
    print(f"{(str(n) + '. ') if n is not None else ''}{tag}  {e['id']}{extra}")
    if e['kind'] == 'view' and why == 'view':
        print(f"   VIEW IDEA   {e['shows']}: {bank.devices[e['device']]['says']}. Put THIS line's subject in it. The bank's example:")
    elif why and why not in (e['shows'], 'view'):
        print(f"   FOUND BY    {why}")
    print(f"   PICTURE     {e['picture']}")
    print(f"   IN FRAME    {e['frame']}")
    print(f"   RIGHT WHEN  {e['right']}")
    print(f"   RISK        {e['wrong']}")
    print(f"   BUILDS WITH {', '.join(e['build'])}" + (f"   ·   VERSE {e['verse']} (from memory: read it in a Bible before it is used)" if e.get('verse') else ''))
    print(f"   CLASS       {REV_SAYS[e['reverence']]}" + (f"   ·   SAFE BECAUSE {e['safe']}" if e.get('safe') else ''))
    cam = bank.view_cam.get(e['id']) if e['kind'] == 'view' else None
    if cam:
        print(f"   CAMERA      {cam['size']}, {cam['angle']} angle, {cam['lens']} mm, {cam['move']}, {cam['seconds'][0]} to {cam['seconds'][1]} s: {cam['why']}" + (f"   FIRST: {cam['first']}" if cam.get('first') else ''))


def cmd_for(a):
    bank = Bank(); log = load_log()
    line = a['line']
    if not line.strip():
        print('PICTURE PICK: the line is empty. Give one line of the script in quotes.'); return 2
    extra_holy, used_twice, skip_open, beat_tone, vname, vnotes = set(), set(), set(), None, None, []
    first = a.get('first', False); beat_holy, ordinary = '', bool(a.get('ordinary'))
    if a.get('video'):
        vname, beats, extra_holy, pathread = read_video(a['video'])
        if beats is None:
            vnotes.append(f'VIDEO: no beats.md and no animatic.json found for "{a["video"]}": nothing was read')
        else:
            cnt = {}
            for b in beats:
                for pid in b['pics']:
                    if pid in bank.by_id:
                        d = bank.by_id[pid]['device']; cnt[d] = cnt.get(d, 0) + 1
            src = 'the PIC lines of ' + rel(pathread)
            if not cnt:                        # an older video: use what was measured from its frames, if it is in the log
                for v in log.get('videos', []):
                    if v.get('video') == vname:
                        cnt = dict(v.get('devices') or {}); src = 'the channel log (measured from the finished video)'
            used_twice = set(d for d, c in cnt.items() if c >= 2 and d != 'whole')
            vnotes.append(f'VIDEO: {vname}: devices already used twice or more ({src}): ' + (', '.join(sorted(used_twice)) or 'none'))
            nl = norm(line)
            for i, b in enumerate(beats):
                if nl and (nl in norm(b['vo']) or norm(b['vo']) in nl and norm(b['vo'])):
                    beat_tone = b['tone']; beat_holy = b.get('holy_key') or ''; ordinary = ordinary or bool(b.get('nobody_holy'))
                    if i == 0:
                        first = True
                    break
    if first:
        prev = [v for v in log.get('videos', []) if v.get('video') != vname]
        if prev and prev[-1].get('opening'):
            if prev[-1]['opening'] != 'whole':
                skip_open = {prev[-1]['opening']}
            vnotes.append(f'FIRST LINE: the last video in the channel log ({prev[-1]["video"]}) opened with "{prev[-1]["opening"]}"' +
                          (': not offered here' if skip_open else ': the plain whole figure; open on something else if you can'))
    tone, holy, notes = decide_tone(line, a.get('tone'), a.get('holy'), extra_holy, beat_tone, ordinary, beat_holy)
    literal, options, info = pick(bank, line, tone, holy, a.get('n', 8), used_twice, skip_open, a.get('as'), log)
    total = len(log.get('videos', [])); use = channel_use(log)
    if a.get('json'):
        print(json.dumps({'line': line, 'tone': tone, 'holy': holy, 'literal': literal, 'options': options,
                          'matched': info['matched'], 'hidden': {'tone': info['hidden_tone'], 'holy': info['hidden_holy'], 'used': sorted(info['hidden_used']), 'opening': sorted(info['hidden_open'])}}, ensure_ascii=False, indent=1))
        return 0
    print(f'LINE: "{line}"')
    for x in notes + vnotes:
        print(x)
    if info['matched']:
        print('MATCHED: ' + ', '.join(f'{s} ({k})' for sc, s, k in info['matched'][:6]))
    elif a.get('as'):
        print('MATCHED: --as names no subject of the bank (' + ', '.join(a['as']) + '). The names: python tools/picture_pick.py subjects. Only views are offered below.')
    else:
        print('MATCHED: no action or meaning in the bank has the words of this line. Say the point in five plain words, or name subjects with --as (list: python tools/picture_pick.py subjects). Only views are offered below.')
    print()
    print('1. LITERAL (the fallback, and often the right answer)')
    print(f'   PICTURE     Draw what the line says, plainly: the people and things it names, whole in the frame, doing it, in the place and hour of the account.')
    if literal:
        print(f"   LIKE        {literal['id']}: {literal['picture']}")
        print(f"   BUILDS WITH {', '.join(literal['build'])}")
    print('   IN FRAME    everyone the line names, head to feet; important things at y 20 to 58 %, captions at y 62 to 72 %')
    print('   RISK        the third plain whole-figure picture in a row is a slide show (in 17 finished videos it was 39 % of all pictures)')
    for i, e in enumerate(options, 2):
        print(); show_entry(bank, e, i, use=use, total=total, why=info.get('why', {}).get(e['id']))
    kinds = sorted(set(e['kind'] for e in options))
    print()
    hid = []
    if info['hidden_tone']: hid.append(f"{info['hidden_tone']} humour or light-only picture(s) (the tone is solemn)")
    if info['hidden_holy']: hid.append(f"{info['hidden_holy']} picture(s) for ordinary people only (a holy person is, or may be, in this line)")
    if info['hidden_used']: hid.append('device(s) this video already used twice: ' + ', '.join(sorted(info['hidden_used'])))
    if info['hidden_open']: hid.append('the device the last video opened with: ' + ', '.join(sorted(info['hidden_open'])))
    print('HIDDEN: ' + ('; '.join(hid) if hid else 'nothing'))
    print(f'OFFERED: the literal picture and {len(options)} option(s) of {len(kinds)} kind(s) ({", ".join(kinds)}), every device different.')
    print('NEXT: run the one-second test on your pick (creative-visuals section 4), then write it into the beat: `PIC: <id>` (or `PIC: literal`).')
    return 0


# ---------------------------------------------------------------- check
def cmd_check(path, as_json=False, quiet=False):
    bank = Bank(); log = load_log()
    out = {'path': rel(path) if os.path.exists(path) else path, 'used': False, 'pass': False, 'fails': [], 'warns': [], 'beats': 0, 'with_pic': 0}
    say = (lambda *x: None) if (as_json or quiet) else print
    if not os.path.exists(path):
        say(f'PICTURE PICK CHECK: file not found: {path}'); out['fails'].append('file not found')
        if as_json: print(json.dumps(out))
        return 2, out
    name, beats, holy_cast, _ = read_video(path)
    animatic = path.endswith('.json')
    board_line = None
    if animatic:
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'picture_board.py'), 'check', path], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120,
                               env={**os.environ, 'PYTHONUTF8': '1'})
            board_line = (r.stdout.strip().split('\n') or [''])[-1]
        except Exception as ex:
            board_line = f'tools/picture_board.py did not run ({type(ex).__name__})'
        out['picture_board'] = board_line
        say('picture ladder (tools/picture_board.py): ' + board_line)
    beats = beats or []
    out['beats'] = len(beats)
    tagged = [b for b in beats if b['pics']]
    out['with_pic'] = len(tagged)
    if not tagged:
        say(f'PICTURE PICK CHECK: NOT USED  {out["path"]}: {len(beats)} beat(s), no `PIC:` line. This sheet does not use the picture bank; nothing was checked.')
        if as_json: print(json.dumps(out))
        return 0, out
    out['used'] = True
    F, W = out['fails'], out['warns']
    devs, rungs, ids, light_n = [], [], [], 0
    for b in beats:
        text = b['vo'] + ' ' + b['visual']
        hw = holy_words(b['vo'], holy_cast) or holy_words(re.sub(r'(?mi)^[\s*\-]*(PIC|TONE):.*$', '', b['visual']), holy_cast)
        if not hw and b.get('holy_key'):
            hw = ['its own line `holy: ' + b['holy_key'][:40] + '`']
        mb = [] if (hw or b.get('nobody_holy')) else maybe_holy(b['vo'])
        sw = solemn_words(b['vo'])
        light_beat = b['tone'] == 'light'
        if not b['pics']:
            W.append(f"NONE     {b['id']}: no PIC line (write `PIC: literal` when the plain picture is the choice)")
            devs.append(None); rungs.append(None); continue
        bdev, brung = [], []
        for pid in b['pics']:
            if pid.lower() == 'literal':
                bdev.append('whole'); brung.append('literal'); continue
            e = bank.by_id.get(pid)
            if not e:
                F.append(f"UNKNOWN  {b['id']}: `{pid}` is not in the picture bank (python tools/picture_pick.py show <id>)"); continue
            ids.append((b['id'], pid)); bdev.append(e['device']); brung.append(e['rung'])
            if e['reverence'] == 'light' or e['kind'] == 'humour':
                light_n += 1
                if hw:
                    F.append(f"HUMOUR   {b['id']}: `{pid}` is a light picture, and a holy person is in the beat ({', '.join(sorted(set(hw))[:3])}). Never on a holy figure")
                elif not b.get('nobody_holy'):
                    F.append(f"HUMOUR   {b['id']}: `{pid}` is a light picture, and the beat does not say that nobody holy is in it" + (f' (who is "{mb[0]}"?)' if mb else '') + ". If nobody holy is, write `- holy: none` in the beat; if somebody is, take another picture")
                if not light_beat:
                    F.append(f"HUMOUR   {b['id']}: `{pid}` is a light picture, and the beat is not marked `TONE: light` (a beat is solemn unless it says so)")
                elif sw:
                    F.append(f"HUMOUR   {b['id']}: `{pid}` is a light picture, and the voice names {', '.join(sorted(set(sw))[:3])}: a solemn beat whatever the tag says")
            elif e['reverence'] == 'ordinary' and hw:
                W.append(f"HOLY     {b['id']}: `{pid}` is for ordinary people only and a holy person is in the beat ({', '.join(sorted(set(hw))[:3])}): make sure no holy figure is in THIS frame, or take another picture")
            elif e['reverence'] == 'ordinary' and mb:
                W.append(f"WHO      {b['id']}: `{pid}` is for ordinary people only and nobody has said who \"{mb[0]}\" is: write `- holy: none` in the beat, or name the holy person and take another picture")
        if bdev and all(d == 'whole' for d in bdev) and not hw is None:
            m = bank.match(b['vo'], kinds=('meaning',))
            am = bank.match(b['vo'], kinds=('action',))
            if m and (not am or m[0][0] > am[0][0]):
                W.append(f"ABSTRACT {b['id']}: the line is about an idea ({m[0][1]['subject']}) and has only its literal picture. Try: python tools/picture_pick.py for \"{b['vo'][:60]}\"")
        devs.append(bdev[0] if bdev else None); rungs.append(brung[0] if brung else None)
        for d, r in zip(bdev[1:], brung[1:]):
            devs.append(d); rungs.append(r)
    got = [d for d in devs if d]
    n = len(got)
    cnt = {}
    for d in got:
        cnt[d] = cnt.get(d, 0) + 1
    for d, c in sorted(cnt.items(), key=lambda x: -x[1]):
        if d == 'whole':
            if n >= 4 and c / n > 0.5:
                W.append(f'REPEAT   the plain whole figure is {c} of {n} pictures ({c * 100 // n} %): more than half. The budget is 35 to 50 % literal')
        elif c > 3 or (n >= 6 and c / n > 0.3):
            W.append(f'REPEAT   the device "{d}" is used {c} times in {n} pictures: one device that often becomes a habit the viewer sees')
    seen_ids = {}
    for bid, pid in ids:
        seen_ids.setdefault(pid, []).append(bid)
    again = [(pid, bs) for pid, bs in seen_ids.items() if len(bs) > 1]
    out['motif'] = again[0][0] if len(again) == 1 else None        # ONE returning picture is the video's motif (budget: one)
    if len(again) == 1:
        say(f'NOTE  one picture returns: `{again[0][0]}` in {", ".join(again[0][1])}. That is this video\'s one motif: fine when it is meant, a repeat when it is not')
    if len(again) > 1:
        W.append('REPEAT   ' + str(len(again)) + ' pictures return (' + '; '.join(f'`{pid}` in {", ".join(bs)}' for pid, bs in again) + '): the budget is ONE returning picture (the motif) a video')
    creative = [r for r in rungs if r and r not in ('literal', 'evidence')]
    if len(creative) > 6:
        W.append(f'BUDGET   {len(creative)} creative pictures (comparison, time, metaphor, symbol, example); the creativity budget is 3 to 6 a video')
    if n >= 8 and len(creative) < 3:
        W.append(f'BUDGET   only {len(creative)} creative picture(s); the creativity budget asks for 3 to 6 a video')
    if light_n > 2:
        W.append(f'BUDGET   {light_n} light or playful pictures; the budget is 0 to 2 a video')
    if cnt.get('words', 0) > 3:
        W.append(f'BUDGET   {cnt["words"]} pictures made of words; the budget is 2 to 3 a video')
    run = 0
    for d in devs:
        run = run + 1 if d == 'whole' else 0
        if run == 4:
            W.append('BUDGET   four plain whole-figure pictures in a row; the budget allows three'); break
    first = next((d for d in devs if d), None)
    prev = [v for v in log.get('videos', []) if v.get('video') != name]
    if first and prev and prev[-1].get('opening') == first and first != 'whole':
        W.append(f'OPEN     this video opens with "{first}", and so did the last one in the channel log ({prev[-1]["video"]})')
    out['pass'] = not F
    out['devices'] = cnt
    for x in F: say('FAIL  ' + x)
    for x in W: say('WARN  ' + x)
    say(f"PICTURE PICK CHECK: {'PASS' if not F else 'FAIL'}  {out['path']}: {len(tagged)} of {len(beats)} beats have a PIC line · {n} pictures · devices: " +
        ', '.join(f'{d} {c}' for d, c in sorted(cnt.items(), key=lambda x: -x[1])) + f' · {len(creative)} creative · {len(F)} FAIL, {len(W)} WARN' +
        ('' if len(tagged) == len(beats) else ' · NOT EVERY BEAT HAS A PIC LINE: this is a part check'))
    if as_json:
        print(json.dumps(out, ensure_ascii=False))
    return (0 if not F else 1), out


# ---------------------------------------------------------------- stats, subjects, show, log
def cmd_stats():
    bank = Bank(); log = load_log(); use = channel_use(log); total = len(log.get('videos', []))
    by = {k: 0 for k in KINDS}
    for e in bank.entries:
        by[e['kind']] += 1
    print(f'PICTURE BANK: {len(bank.entries)} pictures in {len(bank.subjects)} subjects  ({rel(BANK)})')
    for k in KINDS:
        print(f'  {k:8s} {by[k]:4d} pictures   {sum(1 for s in bank.subjects if s["kind"] == k):3d} subjects')
    rv = {}
    for e in bank.entries:
        rv[e['reverence']] = rv.get(e['reverence'], 0) + 1
    print('  by reverence class: ' + ', '.join(f'{REV_SAYS[k]} {v}' for k, v in sorted(rv.items(), key=lambda x: -x[1])))
    nb = sum(1 for e in bank.entries if all(not b.startswith('new drawing') for b in e['build']))
    print(f'  built from the kits alone: {nb}; need a new drawing: {len(bank.entries) - nb}')
    print(f'  by device (pictures in the bank · main device in how many of the {total} logged videos):')
    dv = {}
    for e in bank.entries:
        dv[e['device']] = dv.get(e['device'], 0) + 1
    for d in bank.devices:
        print(f'    {d:11s} {dv.get(d, 0):4d} · {use.get(d, 0):2d}   {bank.devices[d]["says"]}')
    never = [d for d in bank.devices if not use.get(d) and dv.get(d)]
    if total:
        print(f'  devices the channel has never used as a main device, now in the bank: {", ".join(never) or "none"}')
        late = [d for d in never if d in NOT_COUNTED]
        if late:
            print(f'    (of these, {", ".join(late)}: not looked for in the 2026-12-25 count, the name was added afterwards; read "not known")')
    return 0


def cmd_subjects(kind=None):
    bank = Bank()
    for k in KINDS:
        if kind and k != kind:
            continue
        ss = [s for s in bank.subjects if s['kind'] == k]
        print(f'{k} ({len(ss)}): ' + ', '.join(f"{s['subject']} [{len(bank.by_subject.get(s['key'], []))}]" for s in ss))
    return 0


def cmd_show(pid):
    bank = Bank(); e = bank.by_id.get(pid)
    if not e:
        near = [i for i in bank.by_id if pid in i][:12]
        print(f'no picture "{pid}" in the bank' + (': did you mean ' + ', '.join(near) if near else '')); return 1
    show_entry(bank, e); return 0


def cmd_log(video, date=None):
    bank = Bank(); log = load_log()
    name, beats, _, pathread = read_video(video)
    if not beats or not any(b['pics'] for b in beats):
        print(f'picture_pick log: "{video}" has no PIC lines to log'); return 1
    cnt, first = {}, None
    for b in beats:
        for pid in b['pics']:
            d = 'whole' if pid.lower() == 'literal' else (bank.by_id.get(pid) or {}).get('device')
            if d:
                cnt[d] = cnt.get(d, 0) + 1; first = first or d
    row = {'video': name, 'date': date or '', 'opening': first, 'devices': cnt, 'source': 'PIC lines of ' + rel(pathread)}
    log['videos'] = [v for v in log.get('videos', []) if v.get('video') != name] + [row]
    with open(LOG, 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(log, ensure_ascii=False, indent=1) + '\n')
    print(f'channel log: {name} opens with "{first}"; devices {cnt}; written to {rel(LOG)}')
    return 0


# ---------------------------------------------------------------- self-test
REVIEW_HOLY = [x.strip() for x in '''He rose. | She said yes. | He wrote in the dust | He climbed down from the boat and walked | His mother said they have no wine | the Baptizer refused | the son of god slept in the boat
 | the Lamb was led away | the Word became flesh | the carpenter's son came home | the Nazarene stood before them | the Teacher sat down | the King of kings rode a donkey | the good shepherd carries the sheep
 | the risen one ate fish | the dove came down | god closed the door | the Father's voice | the Creator bent down | Yahweh spoke | Jeuss wept | Jesis fed them | Chirst rose | J\u00e9sus pleura | the Twelve argued
 | the fishermen dropped their nets and followed him | a heavenly messenger | the bishop of Myra gave the gold | the three young men in the fire | the shepherd boy took a stone | the child in the manger smiled
 | Augustine heard a child sing | Zacchaeus climbed | Gideon hid in the winepress | they left the nets'''.replace('\n', '').split('|')]
REVIEW_SOLEMN = [x.strip() for x in '''They laid her in the ground | the child was sick | the child would not wake | They nailed him up | she lost everything | the lepers stood far off | the blind man begged
 | they stoned him | they were in chains | he was sold by his brothers | the tears would not stop | her heart broke | the orphan at the door | the baby stopped breathing | they threw him in prison | the mourners
 | a coffin | despair | the fever took her | she was barren | the demon threw him down | he is no more | they never came home | the ashes | the last breath'''.replace('\n', '').split('|')]


def self_test():
    ok, bad = [], []

    def t(name, cond, detail=''):
        (ok if cond else bad).append(name + ((': ' + detail) if detail and not cond else ''))

    bank = Bank()
    t('bank files load', not bank.problems, '; '.join(bank.problems[:3]))
    t('the bank is large (600 or more)', len(bank.entries) >= 600, str(len(bank.entries)))
    miss = [e.get('id', '?') for e in bank.entries if any(not e.get(k) for k in NEED)]
    t('every entry has every field', not miss, ', '.join(miss[:5]))
    t('every device is a known device', all(e['device'] in bank.devices for e in bank.entries))
    t('every reverence class is holy, ordinary or light', all(e['reverence'] in REV_SAYS for e in bank.entries))
    t('every kind is known', all(e['kind'] in KINDS for e in bank.entries))
    nov = [e['id'] for e in bank.entries if e['kind'] == 'meaning' and not re.search(r'[A-Za-z]+ \d+', e.get('verse', ''))]
    t('every meaning has its verse', not nov, ', '.join(nov[:5]))
    hum = [e for e in bank.entries if e['kind'] == 'humour']
    t('every humour entry is class light and says why it is safe', hum and all(e['reverence'] == 'light' and len(e.get('safe', '')) > 20 for e in hum))
    t('the humour list is short (25 or fewer)', len(hum) <= 25, str(len(hum)))
    t('no picture from straight above is offered for holy figures', all(e['reverence'] != 'holy' for e in bank.entries if e['device'] == 'top'))
    t('no keyhole, shadow, reflection or tool view is offered for holy figures',
      all(e['reverence'] != 'holy' for e in bank.entries if e['device'] in ('reflection', 'toolpov') or (e['device'] == 'shadow' and e['kind'] != 'meaning')),
      ', '.join(e['id'] for e in bank.entries if e['reverence'] == 'holy' and (e['device'] in ('reflection', 'toolpov') or (e['device'] == 'shadow' and e['kind'] != 'meaning')))[:200])
    banned = re.compile(r'\b(halo|nimbus|gore|gory|corpse|bleeding|whipped|slave market|old man in the clouds|grinning|toothy)\b', re.I)
    hit = [e['id'] for e in bank.entries if banned.search(e['picture'])]
    t('no picture asks for a halo, gore or a grin', not hit, ', '.join(hit[:5]))
    ring = [e['id'] for e in bank.entries if re.search(r'\b(ring|disc|circle) of light\b', e['picture'], re.I)]
    t('no picture asks for a ring or disc of light', not ring, ', '.join(ring[:5]))
    onesent = [e['id'] for e in bank.entries if not e['picture'].rstrip().endswith('.') or not 6 <= len(e['picture'].split()) <= 42]
    t('every picture is one plain sentence (6 to 42 words)', not onesent, ', '.join(onesent[:5]))
    # kits are real
    kb = []
    for k, v in bank.kits.items():
        p = os.path.join(ROOT, v['file'])
        if not os.path.exists(p) or v['has'] not in open(p, encoding='utf-8', errors='replace').read():
            kb.append(k)
    t('every kit name points at a real file that holds it', not kb, ', '.join(kb))
    ub = sorted(set(b for e in bank.entries for b in e['build'] if b not in bank.kits and not re.fullmatch(r'new drawing \((small|medium|large)\)', b)))
    t('every "build" is a kit name or "new drawing (size)"', not ub, ', '.join(ub[:6]))
    refs = [a for s in bank.subjects for a in s.get('also', []) if a not in bank.by_id]
    t('every cross reference exists', not refs, ', '.join(refs[:5]))
    # no two pictures are the same frame (word overlap)
    stop = FUNC | set('small large great little near beside behind ahead toward towards while same other another'.split())
    tk = [(e['id'], set(stem(w) for w in words_of(e['picture']) if w.lower() not in stop and len(w) > 2)) for e in bank.entries]
    twins = []
    for i in range(len(tk)):
        for j in range(i + 1, len(tk)):
            a, b = tk[i][1], tk[j][1]
            if a and b and len(a & b) / len(a | b) >= 0.5:
                twins.append(f'{tk[i][0]} ~ {tk[j][0]}')
    t('no two pictures share half their words (twins are one entry)', not twins, '; '.join(twins[:4]))
    # agreement with picture_board
    try:
        sys.path.insert(0, os.path.join(ROOT, 'tools'))
        import picture_board
        t('the rungs are the rungs of tools/picture_board.py', set(bank.rungs) == set(picture_board.RUNGS) and all(e['rung'] in picture_board.RUNGS for e in bank.entries))
    except Exception as ex:
        t('tools/picture_board.py can be read', False, type(ex).__name__)
    # ---- the picker's guards, with the flag LEFT OUT
    nolog = {'videos': []}

    def run(line, tone=None, holy=False, n=8, **kw):
        tn, hl, _ = decide_tone(line, tone, holy, kw.pop('extra', ()), kw.pop('beat_tone', None), kw.pop('ordinary', False), kw.pop('beat_holy', ''))
        lit, opts, info = pick(bank, line, tn, hl, n, log=kw.pop('log', nolog), **kw)
        return tn, hl, lit, opts, info

    holy_lines = ['Jesus told the servants to fill the jars', 'Then Peter climbed out of the boat', 'An angel woke him in the night', 'Mary kept all these things',
                  'The Lord said to Moses, go', 'Saint Nicholas gave the gold in secret', 'Daniel refused to bow', 'the disciples argued about who was greatest']
    for ln in holy_lines:
        for tone in (None, 'light'):
            tn, hl, lit, opts, info = run(ln, tone)                    # --holy is NOT given
            allp = ([lit] if lit else []) + opts
            t(f'holy line without --holy, tone {tone}: "{ln[:28]}" gets no humour and only holy-safe pictures',
              hl and tn == 'solemn' and all(e['reverence'] == 'holy' and e['kind'] != 'humour' for e in allp) and len(opts) >= 3,
              f'holy={hl} tone={tn} n={len(opts)} bad={[e["id"] for e in allp if e["reverence"] != "holy"][:3]}')
    for ln in ['The servant counted the jars', 'A rich man climbed a tree', 'The steward tasted the wine', 'He was too proud to wash in a muddy river']:
        tn, hl, lit, opts, info = run(ln)                              # --tone is NOT given
        t(f'no --tone: "{ln[:28]}" is treated as solemn, no light picture', tn == 'solemn' and all(e['reverence'] != 'light' and e['kind'] != 'humour' for e in opts))
    tn, hl, lit, opts, info = run('A rich official climbed a tree to see', 'light')
    t('--tone light alone shows no light picture: somebody must also say --ordinary', tn == 'solemn' and all(e['reverence'] != 'light' and e['kind'] != 'humour' for e in opts))
    tn, hl, lit, opts, info = run('A rich official climbed a tree to see', 'light', ordinary=True)
    t('--tone light with --ordinary may show a light picture', tn == 'light' and any(e['reverence'] == 'light' for e in opts), str([e['id'] for e in opts]))
    for ln in ['He died that night', 'They buried him in the tomb', 'She wept at the grave', 'the price of sin']:
        tn, hl, lit, opts, info = run(ln, 'light')
        t(f'--tone light on a solemn line "{ln}" stays solemn', tn == 'solemn' and all(e['reverence'] != 'light' and e['kind'] != 'humour' for e in opts))
    tn, hl, lit, opts, info = run('He lifts her by the hand', None, True)
    t('--holy alone (no name in the line) gives only holy-safe pictures', hl and all(e['reverence'] == 'holy' for e in ([lit] if lit else []) + opts))
    tn, hl, lit, opts, info = run('the father ran to meet him', None, False, extra={'father'})
    t('a holy person from the video cast is honoured', hl and all(e['reverence'] == 'holy' for e in ([lit] if lit else []) + opts))
    # the reviewer's cases (2026-12-25): holy people told without a listed name, and sad lines in plain words. Every one got through before
    clean = lambda lit, opts: all(e['reverence'] == 'holy' and e['kind'] != 'humour' for e in ([lit] if lit else []) + opts)
    leaks = []
    for ln in REVIEW_HOLY:
        for tone in (None, 'light'):
            tn, hl, lit, opts, info = run(ln, tone)
            if not (hl and tn == 'solemn' and clean(lit, opts)):
                leaks.append(ln)
    t(f'{len(REVIEW_HOLY)} lines about a holy person with no listed name (he, his mother, the Baptizer, a typing slip) get only holy-safe pictures', not leaks, '; '.join(leaks[:5]))
    leaks = []
    for ln in REVIEW_SOLEMN:
        tn, hl, lit, opts, info = run(ln, 'light', ordinary=True)
        if tn != 'solemn' or any(e['reverence'] == 'light' or e['kind'] == 'humour' for e in opts):
            leaks.append(ln)
    t(f'{len(REVIEW_SOLEMN)} sad lines stay solemn with --tone light, also with --ordinary', not leaks, '; '.join(leaks[:5]))
    tn, hl, lit, opts, info = run('He was too proud to wash in a muddy river', 'light', ordinary=True)
    t('--ordinary clears a bare "he", so a light beat about an ordinary man can be light', tn == 'light' and not hl)
    tn, hl, lit, opts, info = run('Peter climbed out of the boat', 'light', ordinary=True)
    t('--ordinary never clears a holy name', hl and tn == 'solemn' and clean(lit, opts))
    tn, hl, lit, opts, info = run('the three walked out', 'light', beat_holy='the three', ordinary=True)
    t("the beat sheet's own `holy:` line is honoured by `for --video`", hl and tn == 'solemn' and clean(lit, opts))
    # variety
    samples = ['A widow gives two small coins', 'He walked for three days', 'She waited at the door for years', 'Grace is not a wage', 'The debt was too great to pay',
               'They fled by night', 'He chose the narrow road', 'Pride comes before a fall', 'The king commanded everyone to bow', 'A farmer sows seed in his field',
               'Forty years passed in the desert', 'He hid the money in the ground']
    for ln in samples:
        tn, hl, lit, opts, info = run(ln, ordinary=True)
        devs = [e['device'] for e in opts]
        kinds = set(e['kind'] for e in opts)
        per = max([sum(1 for e in opts if e['kind'] == k) for k in kinds] or [0])
        t(f'variety: "{ln[:30]}" gives 8 options, every device different, 2 or more kinds, never more than 4 of one kind',
          len(opts) == 8 and len(set(devs)) == 8 and len(kinds) >= 2 and per <= 4 and (lit is None or 'whole' not in devs), f'n={len(opts)} devs={devs} kinds={sorted(kinds)}')
    tn, hl, lit, opts, info = run('A widow gives two small coins')
    t('the literal picture comes first and is the whole figure', lit is not None and lit['device'] == 'whole' and lit['id'] == 'act.gives.whole', str(lit and lit['id']))
    tn, hl, lit, opts, info = run('xyzzy plugh')
    t('a line with no known words still gets views, and says nothing matched', not info['matched'] and len(opts) >= 5 and all(e['kind'] == 'view' for e in opts))
    # a device the video used twice is not offered; the last video's opening device is not offered
    tn, hl, lit, opts, info = run('A widow gives two small coins', used_twice={'hands', 'trace'})
    t('a device the video already used twice is not offered', all(e['device'] not in ('hands', 'trace') for e in opts) and info['hidden_used'] == {'hands', 'trace'})
    tn, hl, lit, opts, info = run('A widow gives two small coins', skip_devices={'watcher'})
    t("the device the last video opened with is not offered for the first line", all(e['device'] != 'watcher' for e in opts) and 'watcher' in info['hidden_open'])
    # ---- check, on sheets written here
    tmp = tempfile.mkdtemp(prefix='picpick_')

    def sheet(beats, fn='beats.md', folder='tvid', nobody=False):
        d = os.path.join(tmp, folder); os.makedirs(d, exist_ok=True)
        L = ['# BEAT SHEET: test', '', '## THE BEATS', '']
        for i, (vo, pics, tone) in enumerate(beats, 1):
            L += [f'### B{i:02d} · TEST', f'[TIME / BEAT] {i}.00-{i + 1}.00', '[VOICEOVER]', vo, '[2D VISUAL & CHARACTER ACTING]', 'A picture.'] + \
                 ([f'PIC: {pics}'] if pics else []) + ([f'TONE: {tone}'] if tone else []) + (['- holy: none'] if nobody and tone else []) + ['[SFX & PACING]', 'quiet', '']
        p = os.path.join(d, fn); open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(L)); return p

    good = [('A widow walks into the temple court.', 'literal', None), ('She gives two small coins.', 'act.gives.hands', None), ('Rich men pour in gold.', 'act.gives.watcher', None),
            ('Grace is not a wage.', 'mean.grace.split', None), ('It is a gift.', 'mean.grace.scripture', None), ('She goes home with nothing.', 'act.leaves.back', None),
            ('Nobody noticed her.', 'view.the-main-thing-small.hidden2', None), ('One man did.', 'act.looks.ots', None)]
    rc, o = cmd_check(sheet(good), quiet=True)
    t('check: a clean sheet passes', rc == 0 and o['used'] and o['pass'] and not o['fails'], str(o['fails'] + o['warns']))
    rc, o = cmd_check(sheet([(vo, None, None) for vo, _, _ in good], folder='old'), quiet=True)
    t('check: a sheet with no PIC line is NOT USED, never a pass and never a fail', rc == 0 and not o['used'] and not o['pass'])
    rc, o = cmd_check(sheet(good[:7] + [('Jesus told the servants to fill the jars.', 'hum.the-small-thing-against-the-huge.ordinary2', 'light')], folder='h1'), quiet=True)
    t('check: humour in a beat that names Christ FAILS, even marked light', rc == 1 and any('HUMOUR' in x and 'holy' in x for x in o['fails']), str(o['fails']))
    hk = sheet(good[:7] + [('The servant counted six huge jars.', 'hum.the-small-thing-against-the-huge.ordinary2', 'light')], folder='h0')
    txt = open(hk, encoding='utf-8').read()
    i8 = txt.rindex('A picture.')
    open(hk, 'w', encoding='utf-8', newline='\n').write(txt[:i8] + 'A picture.\n- holy: the three' + txt[i8 + len('A picture.'):])
    rc, o = cmd_check(hk, quiet=True)
    t('check: humour in a beat whose own `holy:` key names someone FAILS, though the voice names nobody', rc == 1 and any('HUMOUR' in x and 'holy' in x for x in o['fails']), str(o['fails']))
    pb = parse_beats('### B01 · T\n[TIME / BEAT] 0-1\n[VOICEOVER]\nHe walked out alive.\n- adds: MEANING (death, sin and grace)\n- read: slow\n[2D VISUAL & CHARACTER ACTING]\n- seen: a door\n- PIC: literal\n- holy: none\n[SFX & PACING]\nquiet\n')
    t('the spoken line is read without the sheet\'s own key lines; `holy: none` names nobody', len(pb) == 1 and pb[0]['vo'] == 'He walked out alive.' and pb[0]['holy_key'] == '' and pb[0]['pics'] == ['literal'], str(pb))
    rc, o = cmd_check(sheet(good[:7] + [('The servant counted six huge jars.', 'hum.the-small-thing-against-the-huge.ordinary2', None)], folder='h2'), quiet=True)
    t('check: humour in a beat with no TONE line FAILS (solemn unless it says light)', rc == 1 and any('not marked' in x for x in o['fails']), str(o['fails']))
    rc, o = cmd_check(sheet(good[:7] + [('The servant counted six huge jars.', 'hum.the-small-thing-against-the-huge.ordinary2', 'light')], folder='h3', nobody=True), quiet=True)
    t('check: humour on ordinary people in a beat marked light, with `- holy: none`, passes', rc == 0 and o['pass'], str(o['fails']))
    rc, o = cmd_check(sheet(good[:7] + [('The guest spoke to the servants.', 'hum.the-small-thing-against-the-huge.ordinary2', 'light')], folder='m0'), quiet=True)
    t('check: humour in a light beat without `- holy: none` FAILS', rc == 1 and any('does not say' in x for x in o['fails']), str(o['fails']))
    mh = sheet(good[:7] + [('He counted six huge jars.', 'hum.the-small-thing-against-the-huge.ordinary2', 'light')], folder='m1')
    rc, o = cmd_check(mh, quiet=True)
    t('check: humour on a "he" nobody has named FAILS', rc == 1 and any('who is "He"?' in x for x in o['fails']), str(o['fails']))
    txt = open(mh, encoding='utf-8').read(); i8 = txt.rindex('A picture.')
    open(mh, 'w', encoding='utf-8', newline='\n').write(txt[:i8] + 'A picture.\n- holy: none' + txt[i8 + len('A picture.'):])
    rc, o = cmd_check(mh, quiet=True)
    t('check: the same beat with `- holy: none` passes', rc == 0 and o['pass'], str(o['fails']))
    rc, o = cmd_check(sheet(good[:7] + [('He died that night.', 'hum.our-own-habits.prop', 'light')], folder='h4'), quiet=True)
    t('check: humour on a line about death FAILS whatever the tag says', rc == 1 and any('solemn beat' in x for x in o['fails']), str(o['fails']))
    rc, o = cmd_check(sheet(good[:7] + [('Then it ends.', 'act.nothing.here', None)], folder='u1'), quiet=True)
    t('check: an id that is not in the bank FAILS', rc == 1 and any('UNKNOWN' in x for x in o['fails']))
    rc, o = cmd_check(sheet([('Grace is a free gift.', 'literal', None)] + good[1:], folder='a1'), quiet=True)
    t('check: an idea line with only its literal picture is warned', any('ABSTRACT' in x for x in o['warns']), str(o['warns']))
    rep = [('He gives.', 'act.gives.hands', None), ('He pays.', 'act.pays.hands', None), ('He steals.', 'act.steals.hands', None), ('He writes.', 'act.writes.hands', None),
           ('He reads.', 'literal', None), ('He walks.', 'literal', None)]
    rc, o = cmd_check(sheet(rep, folder='r1'), quiet=True)
    t('check: one device four times is warned', any('REPEAT' in x and '"hands"' in x for x in o['warns']), str(o['warns']))
    many = [('x.', pid, None) for pid in ['mean.grace.split', 'mean.grace.scripture', 'mean.debt.scripture', 'mean.mercy.scripture2', 'mean.sin.scripture', 'mean.pride.scripture2',
                                          'mean.faith.scripture', 'mean.hope.scripture2']]
    rc, o = cmd_check(sheet(many, folder='b1'), quiet=True)
    t('check: more creative pictures than the budget (3 to 6) is warned', any('BUDGET' in x and 'creative' in x for x in o['warns']), str(o['warns']))
    rc, o = cmd_check(sheet([('He walks.', 'literal', None)] * 5 + good[1:4], folder='l1'), quiet=True)
    t('check: four plain pictures in a row and more than half plain are warned', any('in a row' in x for x in o['warns']) and any('more than half' in x for x in o['warns']), str(o['warns']))
    rc, o = cmd_check(sheet([('Jesus sat down to teach.', 'act.steals.shadow', None)] + good[1:], folder='o1'), quiet=True)
    t('check: an ordinary-only picture on a beat that names Christ is warned', any(x.startswith('HOLY') for x in o['warns']), str(o['warns']))
    # the video reader: devices used twice, read from PIC lines
    p = sheet([('He gives.', 'act.gives.hands', None), ('He pays.', 'act.pays.hands', None), ('A widow gives two coins.', None, None)], folder='v1')
    nm, bts, hc, pr = read_video(p)
    cnt = {}
    for b in bts:
        for pid in b['pics']:
            cnt[bank.by_id[pid]['device']] = cnt.get(bank.by_id[pid]['device'], 0) + 1
    t('the video reader counts devices from PIC lines', cnt == {'hands': 2})
    aj = os.path.join(tmp, 'v1', 'animatic.json')
    json.dump({'cast': {'nick': {'name': 'Nicholas', 'holy': True, 'aliases': ['the young man', 'him']}}, 'shots': [{'id': 'a', 'from': 'He gives.', 'device': 'literal', 'shows': 'x', 'pic': 'act.gives.hands'}]},
              open(aj, 'w', encoding='utf-8'))
    hc2 = cast_holy(json.load(open(aj, encoding='utf-8')))
    t('holy cast names are read from the animatic, pronouns left out', 'nicholas' in hc2 and 'young' in hc2 and 'him' not in hc2, str(hc2))
    nm, bts, hc, pr = read_video(aj)
    t('an animatic with `pic` fields is read as a sheet', bts and bts[0]['pics'] == ['act.gives.hands'])
    print(f"picture_pick --self-test: {'PASS' if not bad else 'FAIL'}: {len(ok)} checks passed, {len(bad)} failed · bank {len(bank.entries)} pictures")
    for x in bad:
        print('  FAILED  ' + x)
    return 0 if not bad else 1


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return 2
    if a[0] == '--self-test':
        return self_test()
    if a[0] == 'stats':
        return cmd_stats()
    if a[0] == 'subjects':
        return cmd_subjects(a[1] if len(a) > 1 else None)
    if a[0] == 'show' and len(a) > 1:
        return cmd_show(a[1])
    if a[0] == 'log' and len(a) > 1:
        d = a[a.index('--date') + 1] if '--date' in a else None
        return cmd_log(a[1], d)
    if a[0] == 'check' and len(a) > 1:
        return cmd_check(a[1], '--json' in a)[0]
    if a[0] == 'for' and len(a) > 1:
        o = {'line': a[1], 'tone': None, 'holy': '--holy' in a, 'ordinary': '--ordinary' in a, 'first': '--first' in a, 'json': '--json' in a, 'n': 8, 'video': None, 'as': None}
        for flag, key, conv in (('--tone', 'tone', str), ('--n', 'n', int), ('--video', 'video', str), ('--as', 'as', lambda s: [x.strip() for x in s.split(',') if x.strip()])):
            if flag in a:
                try:
                    o[key] = conv(a[a.index(flag) + 1])
                except Exception:
                    print(f'{flag} needs a value'); return 2
        if o['tone'] not in (None, 'solemn', 'light'):
            print('--tone is solemn or light'); return 2
        o['n'] = max(1, min(16, o['n']))
        return cmd_for(o)
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main())
