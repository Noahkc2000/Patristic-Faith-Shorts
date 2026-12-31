"""The script side of the thumbnail lab: the title, the beats, the word timings, the plan's own thumbnail ideas, the
answer; and the WORD OPTIONS for a moment.

The words on a thumbnail follow the owner's standing rules (THUMBNAILS.md):
  3 words at most · plain words · a word the title does not have (the words ADD a question, they never repeat the title)
  · no bait words · never the answer, never the outcome (the hidden ending stays hidden) · the picture must PROVE the words.
THE TOOL DOES NOT WRITE WORDS, and since 2026-12-24 it no longer cuts them out of the narration either: every such cut
was a scrap (NOT MISS, HIS FACE, OUT ALIVE). NO WORDS IS BETTER THAN WEAK WORDS. Words reach a mock from three places only:
  GIVEN    a person's ideas, typed with --try-words "A|B|C"
  PLAN     the ideas written at script time: docs/<video>/hook_lab.json (thumbs) and the Thumbnail section of
           docs/<video>/youtube.md, the pack's pick first. An idea goes to the moment that SHOWS it (Story.match)
  SCREEN   short words the video itself puts on screen at that moment (a label, a key word), when they open a question
What the narrator says near a moment is LISTED beside it (SAID) as raw material for a person. It is never drawn."""
import json, os, re

SMALL = set('the a an of to in and is it he she they was that this for not but with you your our his her him them from are were be been have has had what who how why when did do does at on as by or so if then than there their its i we us me my'.split())
LEAD_BAD = set('but and of to in at for with from the a an so then than or as by on that which who was were is are be has had have about'.split())
TAIL_BAD = set("and of to in at for with from the a an his her their its my your our or as by on is was are were be has had have that this who which so about means says said he she they we i you it him's he's she's it's not no very into onto over like next will would can could if when but than then all these those one's them".split())
GAP = set('no not never only why who what how secret hidden caught nothing without except before real true wrong missing last first alone nobody none still already almost really actually instead but until one'.split())
BAIT = ['shocking', "you won't believe", 'you wont believe', 'insane', 'crazy', 'exposed', 'destroyed', 'gone wrong', 'mind blowing', 'mind-blowing', 'secret they', 'what happens next', 'must watch', '!!', 'omg', 'wtf', 'unbelievable', 'jaw dropping', 'jaw-dropping', 'they lied', 'banned']


def tokens(s): return re.findall(r"[A-Za-z0-9’'\-]+", s or '')
def norm(w): return w.lower().replace('’', "'").strip("'-")
def stem(w):
    w = norm(w)
    if len(w) > 4 and w.endswith("'s"): return w[:-2]
    if len(w) > 4 and re.search(r'(ss|x|z|ch|sh)es$', w): return w[:-2]
    if len(w) > 4 and w.endswith('s') and not w.endswith('ss'): return w[:-1]          # ropes -> rope (it was "rop", so JUST THE ROPE passed)
    return w
IRREGULAR = {'caught': 'catch', 'catches': 'catch', 'threw': 'throw', 'thrown': 'throw', 'gave': 'give', 'given': 'give', 'sold': 'sell', 'lost': 'lose', 'told': 'tell', 'knew': 'know', 'known': 'know',
             'ran': 'run', 'fell': 'fall', 'fallen': 'fall', 'died': 'die', 'dead': 'die', 'burnt': 'burn', 'burned': 'burn', 'saw': 'see', 'seen': 'see', 'came': 'come', 'went': 'go', 'found': 'find', 'hid': 'hide', 'hidden': 'hide'}
GAP_ANY = set('no not never nobody nothing none only without even but still yet instead'.split()) | set('one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred thousand million'.split())
GAP_FIRST = set('why who how what did will'.split())
FLAT_NOTE = 'flat: it names or states, it adds no question'
NUMBERS = set('one two three four five six seven eight nine ten eleven twelve twenty thirty forty fifty hundred thousand million'.split())
PRONOUN = set("he she it they we i you him her them us me his their its my your our he's she's it's they're i'm".split())
OBJECT = set('him her them us me it'.split())
AUX = set('is are was were be been am will would can could shall should may might must do does did has have had'.split())
PREP = set('of to in at for with from by on into onto over under after before about against through out up down off as like than'.split())
# an OUTCOME word: how it ended. A thumbnail asks; words that tell the end close the very question the picture opens.
OUTCOME = set('alive survive survived survives lived saved safe unharmed unhurt untouched rescued healed cured risen rose freed escaped escapes won wins defeated beaten died dies dead killed fell fallen falls forgiven spared delivered'.split())
WINNING = set('won wins defeated beaten'.split())          # who wins is the end of every fight, whoever wrote it
FIRE_WORDS = set('fire flame flames burn burning burned burnt furnace blaze blazing'.split())
MACHINE = ('SCREEN', 'SAID')          # words no person wrote FOR the thumbnail
PICTURE_SMALL = set('close small behind other one two whole low front big little half near left right side top above below under beside dark light dim bright viewer picture shot eye eyes hand hands face man men'.split())


def opens_gap(text):
    """do these words OPEN A GAP (a negation, a question, a number, a contrast word)? else they are FLAT: they name or state"""
    ws = [norm(w) for w in tokens(text)]
    if not ws: return False
    return text.strip().endswith('?') or ws[0] in GAP_FIRST or any(w in GAP_ANY or w.endswith("n't") or re.search(r'\d', w) for w in ws)


PROOF_SMALL = SMALL | set('got get gets getting really just'.split())


def units(s):
    """the CONTENT words of a word idea, for the proof rule: small words dropped, "no one" kept together, simple word forms joined"""
    ws = [norm(w) for w in tokens(s)]; out = []; i = 0
    while i < len(ws):
        if ws[i] == 'no' and i + 1 < len(ws) and ws[i + 1] == 'one': out.append('no one'); i += 2; continue
        w = ws[i]; i += 1
        if not w or w in PROOF_SMALL: continue
        out.append(IRREGULAR.get(w) or IRREGULAR.get(stem(w)) or stem(w))
    return out


def plain(s): return ' '.join(norm(w) for w in tokens(s))


def content(s): return [IRREGULAR.get(norm(w)) or IRREGULAR.get(stem(w)) or stem(w) for w in tokens(s) if norm(w) not in SMALL and len(norm(w)) > 1]


def read_json(path):
    try:
        with open(path, encoding='utf-8') as f: return json.load(f)
    except Exception:
        return None


def find_title(root, video, override=None):
    """the title the video will carry: --title, else the bold first title in docs/<video>/youtube.md, else the hook lab's first"""
    if override: return override, 'given'
    p = os.path.join(root, 'docs', video, 'youtube.md')
    if os.path.exists(p):
        md = open(p, encoding='utf-8').read()
        m = re.search(r'^##\s*Title[^\n]*\n(.*?)(?=^##\s|\Z)', md, re.S | re.M | re.I)
        if m:
            b = re.search(r'\*\*(.+?)\*\*', m.group(1))
            if b: return b.group(1).strip(), 'docs/%s/youtube.md' % video
    h = read_json(os.path.join(root, 'docs', video, 'hook_lab.json')) or {}
    if h.get('titles'): return h['titles'][0], 'docs/%s/hook_lab.json' % video
    return '', 'none'


def pack_thumb_words(root, video):
    """the thumbnail words the upload pack names (docs/<video>/youtube.md, section Thumbnail): the first run of capitals"""
    p = os.path.join(root, 'docs', video, 'youtube.md')
    if not os.path.exists(p): return ''
    md = open(p, encoding='utf-8').read()
    m = re.search(r'^##\s*Thumbnail[^\n]*\n(.*?)(?=^##\s|\Z)', md, re.S | re.M | re.I)
    if not m:
        used = [same_words(w) for w in used_words(root, video)]
        return next((w for w in pack_thumb_ideas(root, video) if same_words(w) not in used), '')
    c = re.search(r"\b([A-Z][A-Z'’]+(?:[ .,?!]+[A-Z0-9][A-Z0-9'’]*){0,4}[.?!]?)", m.group(1))
    return c.group(1).strip() if c else ''


def same_words(w): return ' '.join(re.sub(r'[^A-Z0-9 ]', ' ', (w or '').upper().replace("'", '').replace('\u2019', '')).split())


def thumb_paragraph(md):
    """the pack's bold **Thumbnail:** paragraph, for a page that has no Thumbnail section"""
    m = re.search(r'^\*\*Thumbnail[^*\n]*\*\*(.*?)(?=\n\s*\n|\Z)', md, re.S | re.M | re.I)
    return re.sub(r'\s+', ' ', re.sub(r'`[^`]*`', ' ', m.group(1))) if m else ''


def quoted_words(text):
    """every "RUN OF CAPITALS" in quotation marks, one to four words; a slash is a line break on the picture (ONE / SPOT)"""
    out = []
    for q in re.findall(r'["\u201c]([^"\u201c\u201d]{3,40})["\u201d]', text):
        w = ' '.join(q.replace('/', ' ').split())
        if w == w.upper() and re.search(r'[A-Z]{3}', w) and len(tokens(w)) <= 4 and w not in out: out.append(w)
    return out


def used_words(root, video):
    """the thumbnail words ALREADY ON THE CHANNEL for another upload of this story: the page says "the first upload's is ...
    ("ONE / SPOT")". Two uploads with one thumbnail are twins on the channel page."""
    p = os.path.join(root, 'docs', video or '', 'youtube.md')
    if not video or not os.path.exists(p): return []
    md = re.sub(r'\s+', ' ', open(p, encoding='utf-8').read()); out = []
    for m in re.finditer(r"(?:first|earlier|other|published|last) upload(?:['\u2019]s|'s thumbnail)?(?: thumbnail)? (?:is|has|was|says)\b([^;]{0,160})", md, re.I):
        for w in quoted_words(m.group(1))[:1]:
            if w not in out: out.append(w)
    return out


def pack_thumb_ideas(root, video):
    """EVERY word idea the upload pack's Thumbnail section names, the pick first: each run of one to four words in capitals
    (code in `backticks` is not read; a single word needs four letters, so PNG or OK is not an idea)"""
    p = os.path.join(root, 'docs', video or '', 'youtube.md')
    if not video or not os.path.exists(p): return []
    md = open(p, encoding='utf-8').read()
    m = re.search(r'^##\s*Thumbnail[^\n]*\n(.*?)(?=^##\s|\Z)', md, re.S | re.M | re.I)
    if not m: return quoted_words(thumb_paragraph(md))
    text = re.sub(r'`[^`]*`', ' ', m.group(1)); out = []
    for c in re.finditer(r"(?<![A-Za-z0-9=_/.])([A-Z][A-Z'’]+[.?!]?(?:[ ]+[A-Z0-9][A-Z0-9'’]*[.?!]?){0,3})(?![A-Za-z0-9=_/])", text):
        w = c.group(1).strip(); letters = re.sub(r'[^A-Z]', '', w)
        if (' ' in w and len(letters) >= 4) or len(letters) >= 5:
            w = w[:-1] if w.endswith('.') and w.count('.') == 1 else w          # "TELL NO ONE." closes a sentence of the pack; "NOT TOYS. GOLD." keeps its stops
            if w.upper() not in [x.upper() for x in out]: out.append(w)
    return out


def answer_key(answer):
    """the words that ARE the answer: what stands after its last colon ("left one spot bare: his forehead" -> forehead),
    numbers left out when other words remain. Words that hold half of these give the answer away."""
    tail = answer.rsplit(':', 1)[-1] if ':' in (answer or '') and content(answer.rsplit(':', 1)[-1]) else (answer or '')
    key = list(dict.fromkeys(content(tail)))
    return [w for w in key if w not in NUMBERS] or key


def load_words(path):
    w = read_json(path)
    if w is None: return []
    if isinstance(w, dict): w = w.get('words') or []
    return [{'word': x.get('word', ''), 'start': float(x.get('start', 0)), 'end': float(x.get('end', 0))} for x in w if x.get('word')]


def clauses(words):
    """the narration cut at its own punctuation: [{'text', 'start', 'end', 'sentence_end'}]"""
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.?!,;:]["”’\']?$', w['word']):
            out.append({'text': ' '.join(x['word'] for x in cur), 'start': cur[0]['start'], 'end': cur[-1]['end'], 'sentence_end': bool(re.search(r'[.?!]["”’\']?$', w['word']))})
            cur = []
    if cur: out.append({'text': ' '.join(x['word'] for x in cur), 'start': cur[0]['start'], 'end': cur[-1]['end'], 'sentence_end': True})
    return out


def sentences(words):
    out, cur = [], []
    for c in clauses(words):
        cur.append(c)
        if c['sentence_end']:
            out.append({'text': ' '.join(x['text'] for x in cur), 'start': cur[0]['start'], 'end': cur[-1]['end']}); cur = []
    if cur: out.append({'text': ' '.join(x['text'] for x in cur), 'start': cur[0]['start'], 'end': cur[-1]['end']})
    return out


def load_beats(path):
    """docs/<video>/beats.md -> the spine and the beats (skill christian-storytelling-master, references/BEAT_SHEET.md)"""
    if not os.path.exists(path): return {}, []
    md = open(path, encoding='utf-8').read()
    spine = {}
    m = re.search(r'^##\s*THE SPINE\s*\n(.*?)(?=^##\s|\Z)', md, re.S | re.M)
    if m:
        for k, v in re.findall(r'^-\s*([a-z_]+):\s*(.+)$', m.group(1), re.M): spine[k] = v.strip()
    beats = []
    for bm in re.finditer(r'^###\s*(B\d+)\s*[·\-:]?\s*([^\n]*)\n(.*?)(?=^###\s|^##\s|\Z)', md, re.S | re.M):
        body = bm.group(3)
        tm = re.search(r'\[TIME / BEAT\]\s*([0-9.]+)\s*[-–]\s*([0-9.]+)', body)
        if not tm: continue
        b = {'id': bm.group(1), 'name': bm.group(2).strip(), 't0': float(tm.group(1)), 't1': float(tm.group(2))}
        for k, v in re.findall(r'^-\s*([a-z0-9_]+):\s*(.+)$', body, re.M):
            b.setdefault(k, v.strip())
        vm = re.search(r'\[VOICEOVER\]\s*\n(.*?)(?=^-\s|^\[)', body, re.S | re.M)
        b['vo'] = ' '.join(l.strip() for l in (vm.group(1) if vm else '').splitlines() if l.strip())
        beats.append(b)
    for i, b in enumerate(beats):
        pays = (b.get('pays') or '').upper()
        b['is_answer'] = bool(re.search(r'\bMAIN\b', pays)) or i == len(beats) - 1
        b['is_reveal'] = bool(re.search(r'\bREVEAL\b', pays))
        b['asks'] = bool(b.get('opens') or b.get('holds')) or (b.get('link', '').upper().startswith('HOOK'))
        b['clue'] = bool(re.search(r'\b(CLUE|STAKE|WANT)\b', (b.get('plants') or '').upper()))
    return spine, beats


def beat_at(beats, t):
    for b in beats:
        if b['t0'] <= t < b['t1']: return b
    return beats[-1] if beats and t >= beats[-1]['t0'] else None


GUESS = ["you'd guess", 'you would guess', "you'd think", 'you would think', 'you might think', "you'd expect", 'you would expect', 'most people', 'everyone thinks', 'people say', 'we assume', 'it looks like', 'it seems']


def guess_spans(words):
    """the stretches of the narration that say what people GUESS, which the video then takes back: from a guess marker to the
    next "but" / "yet" / sentence end. words = [{'word', 'start', 'end'}] -> [(start, end)] in seconds"""
    clean = [re.sub(r"[^a-z0-9']", '', w['word'].lower().replace('\u2019', "'")) for w in words]; marks = [m.split() for m in GUESS]; out = []
    for i in range(len(words)):
        m = next((m for m in marks if clean[i:i + len(m)] == m), None)
        if not m: continue
        last = i
        for j in range(i, len(words)):
            if j > i and clean[j] in ('but', 'yet'): break
            last = j
            if re.search(r'[.!?]["\u201d\u2019\')]*$', words[j]['word'].strip()): break
        out.append((words[i]['start'], words[last]['end']))
    return out


PROOF_WINDOW = 2.5       # seconds each way: what is said or shown this near to a moment belongs to it (our guess)
PROOF_NEAR = 1.3         # seconds each way: said this near, the words count in full (our guess)
PROOF_FAR = 0.85         # words said farther off than that, or only somewhere in the beat's voiceover, count this much (our guess)
PROOF_MIN = 0.5          # a hook-lab word idea needs at least this much proof at a moment ...
PROOF_SHARE = 0.75       # ... and at least this share of the best proof it has anywhere in the video (both our guess)


class Story:
    """everything the lab knows about the video apart from its pictures"""
    def __init__(self, root, video=None, words_path=None, title=None, answer=None, known=None, duration=None, used=None):
        self.root, self.video = root, video
        self.title, self.title_src = find_title(root, video, title) if (video or title) else ('', 'none')
        self.lab = (read_json(os.path.join(root, 'docs', video, 'hook_lab.json')) or {}) if video else {}
        self.question_plan = (read_json(os.path.join(root, 'docs', video, 'question.json')) or {}) if video else {}
        self.spine, self.beats = load_beats(os.path.join(root, 'docs', video, 'beats.md')) if video else ({}, [])
        wp = words_path or (self.lab.get('words') if self.lab else None)
        if not wp and video:
            for cand in (f'src/data/{video}_words.json',):
                if os.path.exists(os.path.join(root, cand)): wp = cand
        self.words_path = wp
        self.words = load_words(os.path.join(root, wp) if wp and not os.path.isabs(wp) else wp) if wp else []
        self.clauses = clauses(self.words); self.sentences = sentences(self.words)
        base = self.lab.get('base_plan') or {}
        self.answer = answer or self.spine.get('answer') or base.get('answer') or self.question_plan.get('answer') or ''
        self.answer, *also = [x.strip() for x in self.answer.split(';')] if answer else [self.answer]      # --answer "his forehead; between his eyes": the same answer in other words
        self.answer_also = [x for x in also if x]
        self.used = used_words(root, video) + [w for w in (used or []) if w]
        self.question = self.spine.get('question') or base.get('question') or self.question_plan.get('ask') or ''
        kn = known or base.get('familiar_named') or ''
        self.known = [k.strip().lower() for k in re.split(r'[,/]| and ', kn) if k.strip()] if isinstance(kn, str) else [str(k).lower() for k in kn]
        self.duration = duration or (self.words[-1]['end'] if self.words else (self.beats[-1]['t1'] if self.beats else 0.0))
        inside = [w['word'] for a, w in zip(self.words, self.words[1:]) if not re.search(r'[.?!:]["\u201d\u2019\']?$', a['word'])]
        self.names = {norm(w) for w in tokens(' '.join(inside)) if w[:1].isupper() and len(w) > 2} - SMALL | {norm(w) for w in tokens(base.get('familiar_named') or '') if w[:1].isupper()}      # who the story is about
        self.last_line = self.sentences[-1]['text'] if self.sentences else ''
        self.thumbs = self.lab.get('thumbs') or []
        self.pack_ideas = pack_thumb_ideas(root, video)

    def ideas(self):
        """the word ideas a PERSON wrote for this video's thumbnail, the upload pack's pick first:
        [{'words', 'picture', 'proves', 'src', 'pick'}] (read again at every call: a test may set .thumbs)"""
        key = lambda w: re.sub(r'[^A-Z0-9 ]', '', (w or '').upper()).strip()
        out = []
        for th in self.thumbs:
            w = (th.get('words') or '').strip()
            if w and key(w) not in [key(o['words']) for o in out]:
                out.append({'words': w, 'picture': th.get('picture', ''), 'proves': th.get('proves', ''), 'src': 'hook_lab.json', 'pick': False})
        taken = [same_words(w) for w in self.used]; pack = getattr(self, 'pack_ideas', []) or []
        for n, w in enumerate(sorted(pack, key=lambda w: same_words(w) in taken)):               # the pick is never what the channel already has
            hit = next((o for o in out if key(o['words']) == key(w)), None)
            if hit is None: hit = {'words': w, 'picture': '', 'proves': '', 'src': 'youtube.md', 'pick': False}; out.append(hit)
            else: hit['src'] = 'hook_lab.json and youtube.md'
            if n == 0: hit['pick'] = True
        if out and not any(o['pick'] for o in out): out[0]['pick'] = True          # no pack yet: the hook lab's first idea is the plan's pick
        out.sort(key=lambda o: not o['pick'])
        return out

    # -- where in the story is this second? ------------------------------------------------------------------------------
    def said_at(self, t, pad=0.0):
        hit = [s for s in self.sentences if s['start'] - pad <= t <= s['end'] + pad]
        if hit: return hit[0]['text']
        before = [s for s in self.sentences if s['end'] <= t]
        return before[-1]['text'] if before else (self.sentences[0]['text'] if self.sentences else '')

    def speaks_of(self, t, words):
        """does the story speak of one of these things at second t: in the beat's picture notes, else in what is said within 2.5 s?"""
        b = beat_at(self.beats, t) or {}
        text = ' '.join([str(b.get(k, '')) for k in ('seen', 'acting', 'frame0', 'name')] + [w['word'] for w in self.words if w['end'] >= t - PROOF_WINDOW and w['start'] <= t + PROOF_WINDOW])
        return bool(set(norm(w) for w in tokens(text)) & set(words))

    def place(self, t):
        """-> (score 0..1, word, beat) : does a picture from this second ASK the video's question or give its answer away?"""
        b = beat_at(self.beats, t)
        dur = max(1e-6, self.duration)
        if b is not None:
            if b['is_answer']: return 0.30, 'the answer beat: a picture from here can give the ending away', b
            if b['is_reveal']: return 0.55, 'a reveal beat: check it does not give the ending away', b
            if b['asks'] and b['clue']: return 1.00, 'asks the question and shows a clue', b
            if b['asks']: return 0.92, 'opens or holds the question', b
            if b['clue']: return 0.85, 'plants a clue or the stake', b
            return 0.70, 'a middle beat', b
        if self.sentences and t >= self.sentences[-1]['start'] - 0.3: return 0.30, 'the last line: a picture from here can give the ending away', None
        said = self.answer_said()
        if said is not None and t >= said - 0.5: return 0.45, 'the answer has been said by now: a picture from here can give the ending away', None
        if t > 0.88 * dur: return 0.45, 'the last eighth of the video (the answer usually sits here)', None
        if t < 3.2: return 0.92, 'the hook', None
        return 0.72, 'the middle', None

    # -- the words --------------------------------------------------------------------------------------------------------
    def outcome(self, text, src=None):
        """do the words TELL HOW IT ENDS (WALKED OUT ALIVE)? -> (fault or '', note or ''). Words no person wrote for the
        thumbnail fail at once. A person's idea fails when the video itself confirms it is the outcome: the words are the
        guess everybody already holds, or they are said in the answer beat or the last fifth; else it gets a note, because
        an outcome word can also OPEN a question (SOLDIERS DIED)."""
        ws = [norm(w) for w in tokens(text)]
        if not ws or text.strip().endswith('?'): return '', ''
        hit = next((w for w in reversed(ws) if w in OUTCOME), None)
        if not hit: return '', ''
        tell = f'tells how it ends ({hit.upper()}): a thumbnail asks, it does not tell'
        if src in MACHINE: return tell, ''
        us = set(units(text))
        if us:
            guess = set(units(str(self.question_plan.get('guess', ''))))
            if len(us & guess) / len(us) >= 0.67: return tell + ' (it is the guess the video starts from)', ''
            late = [s for s in self.sentences if s['start'] >= 0.80 * max(1e-6, self.duration)]
            late += [{'text': b.get('vo', '')} for b in self.beats if b.get('is_answer')] + [{'text': str(self.question_plan.get('last', ''))}]
            if any(len(us & set(units(s['text']))) / len(us) >= 0.67 for s in late): return tell + ' (the video says it at its end)', ''
        rest = [w for w in ws if w not in OUTCOME]
        if hit in WINNING: return tell + ' (who wins is the end of the story)', ''
        if rest and all(w in PRONOUN for w in rest) or any(w in self.names for w in rest): return tell + ' (of the very person the story is about)', ''
        return '', f'an outcome word ({hit.upper()}): check that it opens a question and does not close one'

    def gives_answer(self, text):
        """do these words hold half of the words that ARE the answer (or of one of the ways it was also written down)? A plain
        word inside a longer answer word counts (HEAD in "forehead")."""
        cw = set(content(text)); hold = lambda k: k in cw or any(len(w) >= 4 and k.endswith(w) for w in cw)
        for a in [self.answer] + self.answer_also:
            key = answer_key(a)
            if key and cw and sum(1 for k in key if hold(k)) / len(key) >= 0.5: return True
        return False

    def answer_said(self):
        """the second at which the narrator says the answer (first time after 60 % of the video), or None"""
        key = answer_key(self.answer); dur = max(1e-6, self.duration)
        return next((w['start'] for w in self.words if key and w['start'] >= 0.6 * dur and set(content(w['word'])) & set(key)), None) if len(key) <= 2 else None

    def check_words(self, text, src=None, max_words=3):
        """the standing rules on a thumbnail's words -> (faults, notes). src = where the words come from (GIVEN, PLAN,
        SCREEN, SAID): the outcome rule is harder on words no person wrote for the thumbnail."""
        faults, notes = [], []
        ws = tokens(text)
        tw = set(content(self.title))
        if not ws: return ['no words'], notes
        if len(ws) > max_words: faults.append(f'{len(ws)} words ({max_words} at most)')
        cw = content(text)
        in_title = set(norm(w) for w in tokens(self.title))
        if self.title and ((cw and not [w for w in cw if w not in tw]) or all(norm(w) in in_title for w in ws)): faults.append('adds no word the title does not already have')
        if self.title and not cw: notes.append('only small words: they add nothing to the title by themselves')
        low = ' ' + text.lower() + ' '
        bad = [b for b in BAIT if b in low]
        if bad: faults.append('bait: ' + ', '.join(bad))
        if text.count('!') > 1: faults.append('more than one exclamation mark')
        if same_words(text) in [same_words(w) for w in self.used]: faults.append('already on the channel: another upload of this story has these words on its thumbnail')
        if self.gives_answer(text): faults.append(f'gives the answer away ("{self.answer}")')
        of, on = self.outcome(text, src)
        if of: faults.append(of)
        if on: notes.append(on)
        lw = set(content(self.last_line))
        if lw and cw and all(w in lw for w in cw) and len(cw) >= 2 and not all(w in tw for w in cw): notes.append('all its words are in the last line: check it is not the ending')
        longest = max(len(re.sub(r"[^A-Za-z0-9]", '', w)) for w in ws)
        if longest > 10: notes.append(f'a {longest}-letter word: it will be small at feed size')
        if sum(len(re.sub(r"[^A-Za-z0-9]", '', w)) for w in ws) > 16: notes.append('over 16 letters: two lines will be tight')
        return faults, notes

    def proves(self, text, beat):
        """which of the option's words the beat's own picture notes also use: a hint that the picture can prove them"""
        if not beat: return []
        pic = set(content(' '.join(str(beat.get(k, '')) for k in ('seen', 'acting', 'frame0', 'text', 'contrast', 'name'))))
        return [w for w in content(text) if w in pic]

    def proof(self, words, t, screen_texts=()):
        """does the moment at second t PROVE these words? -> (0..1, plain reason)
        1.0 the exact phrase is said within 1.3 s; 0.85 it is said within 2.5 s or in the beat's voiceover; else the share of
        its content words said within 1.3 s or on screen there (x 0.8; words said farther off or only in the beat's voiceover
        count 0.85 of that), or in the beat's own picture notes seen / acting / text (x 0.7). The best counts.
        So of two moments in one scene, the one where the words are said wins."""
        b = beat_at(self.beats, t) or {}
        said = lambda win: ' '.join(w['word'] for w in self.words if w['end'] >= t - win and w['start'] <= t + win)
        near, wide = said(PROOF_NEAR), said(PROOF_WINDOW) + ' . ' + b.get('vo', '')
        ph = plain(words); has = lambda x: bool(ph) and (' ' + ph + ' ') in (' ' + plain(x) + ' ')
        if has(near): return 1.0, 'said here'
        if has(wide): return PROOF_FAR, 'said within a few seconds of here'
        us = list(dict.fromkeys(units(words)))
        if not us: return 0.0, 'only small words: nothing to prove'
        shown = ' . '.join((x.get('text') or '') for x in screen_texts)
        share = lambda text: sum(1 for u in us if u in set(units(text))) / len(us)
        a = 0.8 * max(share(near + ' . ' + shown), PROOF_FAR * share(wide + ' . ' + shown))
        c = 0.7 * share(' . '.join(str(b.get(k, '')) for k in ('seen', 'acting', 'text')))
        if max(a, c) == 0: return 0.0, 'not said, shown or noted here'
        return (a, 'its words are said or shown here') if a >= c else (c, 'the beat\'s picture notes have its words')

    def match(self, idea, t, screen_texts=(), extra=''):
        """does the moment at second t SHOW this idea? -> (0..1, plain reason). The best of: its words are proven here
        (Story.proof), and the plan's own picture of it fits this moment: the share of the picture's telling words that the
        beat's picture notes, the words said here, the words on screen and `extra` (who is there, what happens) also use,
        x 0.9, counted only from 40 % up."""
        pv, why = self.proof(idea.get('words', ''), t, screen_texts)
        pic = [u for u in dict.fromkeys(units(re.sub(r'\([^)]*\)', ' ', idea.get('picture', '')))) if u not in PICTURE_SMALL]      # a remark in brackets is not the picture
        if len(pic) >= 4:
            b = beat_at(self.beats, t) or {}
            near = ' '.join(w['word'] for w in self.words if w['end'] >= t - PROOF_WINDOW and w['start'] <= t + PROOF_WINDOW)
            bag = set(units(' . '.join([near, extra] + [str(b.get(k, '')) for k in ('seen', 'acting', 'frame0', 'text', 'name')] + [(s.get('text') or '') for s in screen_texts])))
            share = sum(1 for u in pic if u in bag) / len(pic)
            if share >= 0.40 and 0.9 * share > pv: return 0.9 * share, f"the plan's picture of it fits this moment ({share * 100:.0f} % of its telling words)"
        return pv, why

    def said_near(self, t):
        """what the narrator says around second t, as RAW MATERIAL for a person: [(words, kind)], best first. kind 'a whole
        short line' (a sentence of one to three words), 'the end of a line' (its last three words when they stand alone: they
        start with a number or say X NOT Y), or 'a piece of a line'. Scraps are left out: an end that starts with NOT, a
        pronoun, a helper verb or a preposition, or that ends in HIM / US / IT."""
        t0, t1 = t - PROOF_WINDOW, t + PROOF_WINDOW; out = []
        clean = lambda c: [w for w in (re.sub(r'^[^A-Za-z0-9]+|[^A-Za-z0-9?]+$', '', x) for x in c['text'].split()) if w]
        for s in self.sentences:
            if s['end'] < t0 - 0.2 or s['start'] > t1 + 0.2: continue
            ws = clean(s)
            if 1 <= len(ws) <= 3 and [w for w in ws if norm(w) not in SMALL]:
                q = '?' if s['text'].rstrip('"”’\'').endswith('?') else ''
                out.append((' '.join(w.rstrip('?') for w in ws) + q, 'a whole short line', 0))
        for c in self.clauses:
            if not (t0 - 0.2 <= c['end'] <= t1 + 0.2): continue
            ws = clean(c)
            if len(ws) <= 3: continue
            q = '?' if c['text'].rstrip('"”’\'').endswith('?') else ''
            for n in (3, 2):
                g = [w.rstrip('?') for w in ws[-n:]]; first, last = norm(g[0]), norm(g[-1])
                if first in LEAD_BAD or last in TAIL_BAD or first == 'not' or first in PRONOUN or first in AUX or first in PREP or last in OBJECT: continue
                if len([w for w in g if norm(w) not in SMALL]) < 2: continue
                strong = n == 3 and (first in NUMBERS or bool(re.match(r'\d', first)) or norm(g[1]) == 'not')
                out.append((' '.join(g) + q, 'the end of a line' if strong else 'a piece of a line', 1 if strong else 2))
                break                                              # the longest end that stands: never also its own last two words
        seen = set(); res = []
        for w, kind, order in sorted(out, key=lambda x: x[2]):
            k = re.sub(r'[^A-Z0-9 ]', '', w.upper()).strip()
            if k and k not in seen: seen.add(k); res.append((w, kind))
        return res

    def options(self, t, screen_texts=(), people_ids=(), limit=8, lab=None, given=()):
        """word options for the moment at second t, best first: [{'words', 'from', 'faults', 'notes', 'proved', 'rank', 'why',
        'gap', 'draw', 'why_not'}]. 'draw' = it may stand on a mock: GIVEN and PLAN words that pass the rules (flat ones are
        marked), SCREEN words that pass AND open a question. SAID words are listed and never drawn.
        lab = [(words, match, why)] the plan's ideas shown at this moment (propose() works that out over all moments);
        given = the words typed with --try-words."""
        b = beat_at(self.beats, t)
        opts = {}
        spans = guess_spans(self.words)

        def add(words, src, bonus, why='', fault=None):
            words = re.sub(r'\s+', ' ', words.strip().strip('"“”'))
            if not words: return
            key = re.sub(r'[^A-Z0-9 ]', '', words.upper()).strip()
            if not key: return
            faults, notes = self.check_words(words, src)
            if fault: faults = faults + [fault]
            proved = self.proves(words, b); gap = opens_gap(words)
            rank = bonus + (1.5 if gap else 0) + 0.8 * min(2, len(proved)) - 6 * len(faults) - 0.4 * len(notes)
            draw = not faults and src != 'SAID' and (gap or src in ('GIVEN', 'PLAN'))
            why_not = '' if draw else 'fails the rules' if faults else 'said here: the tool lists the narration, it never draws it' if src == 'SAID' else 'flat (it names or states): not drawn'
            o = {'words': words.upper(), 'from': src, 'faults': faults, 'notes': notes, 'proved': proved, 'rank': round(rank, 2), 'why': why, 'gap': gap, 'draw': draw, 'why_not': why_not}
            if key not in opts or opts[key]['rank'] < o['rank']: opts[key] = o

        for wtxt in given: add(wtxt, 'GIVEN', 20.0, 'given with --try-words')
        # PLAN: the ideas written at script time, only where the moment SHOWS them
        if lab is None:
            lab = []
            for idea in self.ideas():
                mv, why = self.match(idea, t, screen_texts)
                if mv >= PROOF_MIN: lab.append((idea['words'], mv, why))
        for wtxt, mv, why in lab:
            add(wtxt, 'PLAN', 8.0 + 4.0 * mv, f'the plan\'s own idea; {why} ({mv:.2f})')
        # SCREEN: short words the video itself shows at this moment
        for s in screen_texts:
            txt = (s.get('text') or '').strip()
            if s.get('role') in ('caption', 'verse', 'ref') or not txt: continue
            if 1 <= len(tokens(txt)) <= 3 and re.search(r'[A-Za-z]{3}', txt): add(txt, 'SCREEN', 4.0, 'the video itself puts these words on screen here')
        # SAID: raw material, listed and never drawn
        for n, (wtxt, kind) in enumerate(self.said_near(t)):
            c_end = next((c['end'] for c in self.clauses if plain(wtxt) and plain(c['text']).endswith(plain(wtxt))), None)
            taken_back = 'a guess the video takes back' if c_end is not None and any(a - 0.02 <= c_end - 0.02 <= z for a, z in spans) else None
            add(wtxt, 'SAID', 1.0 - 0.1 * n, kind + ' of the narration here', taken_back)
        out = sorted(opts.values(), key=lambda o: (not o['draw'], -o['rank']))
        keep = [o for o in out if o['draw']] + [o for o in out if not o['draw'] and o['from'] != 'SAID'] + [o for o in out if o['from'] == 'SAID' and not o['faults']][:4] + [o for o in out if o['from'] == 'SAID' and o['faults']][:2]
        return keep[:limit]
