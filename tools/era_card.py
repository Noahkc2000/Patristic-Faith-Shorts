#!/usr/bin/env python
"""era_card.py: ONE card per time period, so any period the owner picks is drawn from evidence, not from memory.

WHY (owner 2026-12-24: "accuracy of objects of people from any time period i pick"). Our period notes were deep for the
Bible and the first centuries and almost empty after AD 500. A card has the SAME sixteen parts for every period, each line
carries a confidence letter and the real objects it rests on, and this tool refuses a card that is not complete.

The cards live in src/lore/eras/<id>.md. Format: src/lore/eras/README.md (or: python tools/era_card.py template).

  python tools/era_card.py list                         every card: years, name, confidence, size
  python tools/era_card.py find "Luther nails theses"   which card? by words
  python tools/era_card.py find "Judges 7:1-22"         which card? by a Bible reference (book and chapter)
  python tools/era_card.py find gideon                  a planned video's folder name or title finds its own card
  python tools/era_card.py find --year 1520             which card? by year (BC is negative: --year -586)
  python tools/era_card.py videos                       every planned video (both idea lists) and its card; --check = short
  python tools/era_card.py show reformation             the whole card;  --section light   one part
  python tools/era_card.py traps reformation            the NEVER DRAW list (run it before any scene code)
  python tools/era_card.py rests reformation            the real objects the card rests on
  python tools/era_card.py check reformation            is the card complete? (FAIL / WARN / PASS)   --all = every card
  python tools/era_card.py links reformation            do the links in RESTS ON still answer? (needs the network)
  python tools/era_card.py template --id x --name "X"   an empty card to fill
  python tools/era_card.py index --write                rewrite src/lore/eraCards.ts from the cards (generated file)
  python tools/era_card.py --self-test

Exit code 1 on FAIL. LIMITS: the check reads the card's FORM (parts, letters, links, citations); it cannot know whether a
fact is true. A link that answers is not proof that the page says what the line says. The truth check is still a person
reading the source; the card makes that quick by naming it.
"""
import argparse, json, os, re, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
CARD_DIR = os.path.join(ROOT, 'src', 'lore', 'eras')
PLANNED = os.path.join(CARD_DIR, 'planned_videos.json')          # planned video -> its card, chosen by reading the idea
IDEA_DATA = ('top50_data', 'question50_data')                    # docs/ideas/*.py, read only
INDEX_TS = os.path.join(ROOT, 'src', 'lore', 'eraCards.ts')

# number, key (for --section), heading words, least fact lines (deep card, card that points at src/lore)
SECTIONS = [
    (1, 'dress', 'PEOPLE AND DRESS', 10, 4),
    (2, 'hair', 'HAIR AND BEARDS', 3, 1),
    (3, 'footwear', 'FOOTWEAR', 3, 1),
    (4, 'buildings', 'BUILDINGS AND ROOMS', 6, 2),
    (5, 'furniture', 'FURNITURE', 3, 1),
    (6, 'light', 'LIGHT SOURCES', 3, 1),
    (7, 'writing', 'WRITING AND BOOKS', 3, 1),
    (8, 'weapons', 'WEAPONS AND ARMOUR', 4, 1),
    (9, 'transport', 'TRANSPORT', 3, 1),
    (10, 'food', 'FOOD AND VESSELS', 4, 1),
    (11, 'money', 'MONEY', 2, 1),
    (12, 'nature', 'PLANTS AND ANIMALS', 3, 1),
    (13, 'worship', 'WORSHIP AND THE CHURCH', 4, 1),
]
NEVER = (14, 'never', 'NEVER DRAW')
DEBATED = (15, 'debated', 'DEBATED OR UNKNOWN')
RESTS = (16, 'rests', 'RESTS ON')
RIG = (17, 'rig', 'HOW TO DRAW IT WITH OUR RIG')
PHASES = (0, 'phases', 'PHASES')
HEAD_FIELDS = ('id', 'years', 'where', 'stories', 'keywords', 'lore', 'preset', 'confidence', 'checked')
DRESS_WORDS = ('men', 'women', 'children')
PHASE_SPAN = 150            # a card longer than this many years must say how the look changes inside it

TEMPLATE = """# ERA CARD: {name}

- id: {id}
- years: -000 to 000                 (BC is negative; one range for the whole card)
- where: the lands this card covers
- stories: what the channel could tell here; separated by semicolons
- keywords: lowercase words that should find this card, separated by commas
- lore: src/lore files and sections where we already go deep, or: none
- preset: the key in src/lore/eraPresets.ts if one exists, or: none
- confidence: A, B or C for the card as a whole
- checked: {today}

Every fact is ONE plain sentence that starts with its letter and ends with the objects it rests on:
`- [A] Ordinary men wore a knee-length wool tunic with a belt. (R1, R4)`
[A] = we have the object, the picture or the text from the period. [B] = what scholars agree on. [C] = our best
reconstruction or a later convention: never narrate a [C] as fact. A pointer to notes we already have is written
`- -> src/lore/05_old_testament_eras.md section 2` and counts as cited.

## 0. PHASES
(Needed when the card covers more than {span} years: how the look changes inside the era. Years | name | the look in one line.)
- 000 to 000 | name | the look in one line

## 1. PEOPLE AND DRESS
(By class, sex and age. Name the garment, its length, its cloth, its colours, how it is fastened.)
### Men
### Women
### Children and the old
### The rich and the rulers
### Workers, the poor, slaves and servants

## 2. HAIR AND BEARDS

## 3. FOOTWEAR

## 4. BUILDINGS AND ROOMS
(Walls, roofs, doors, windows, floors; a poor house, a rich house, a street, a public building. Sizes where known.)

## 5. FURNITURE

## 6. LIGHT SOURCES
(What gives light at night, what it burns, where it stands or hangs, how bright the room really is.)

## 7. WRITING AND BOOKS
(Tools, materials, the shape of a book or a letter, who can read.)

## 8. WEAPONS AND ARMOUR

## 9. TRANSPORT
(On foot, animals, carts, ships; roads.)

## 10. FOOD AND VESSELS
(What is eaten, how people sit or lie to eat, cups, plates, pots, storage.)

## 11. MONEY

## 12. PLANTS AND ANIMALS
(What grows and lives there; what had NOT arrived yet.)

## 13. WORSHIP AND THE CHURCH
(How faith LOOKED: the building, the table or altar, what the clergy wore, books, objects, how people stood or knelt.)

## 14. NEVER DRAW
(The traps: things from another period, film habits, Sunday-school habits. Eight or more. Say what to draw instead.)
- Never ... (draw ... instead)

## 15. DEBATED OR UNKNOWN
(What scholars disagree on, and what nobody knows. Two or more. The script must not state these as fact.)

## 16. RESTS ON
(Twelve or more REAL things: museum objects, excavated finds, period art, period texts. Never a link you did not open.)
(number | what it is | its date | where it is: museum and number, or the site | link)
- R1 | object | date | museum, number | https://...

## 17. HOW TO DRAW IT WITH OUR RIG
(Optional. What we already have for this period, and what would have to be built.)
"""


# ------------------------------------------------------------------------------------------------ reading a card
def parse_years(text):
    m = re.match(r'\s*(-?\d+)\s+to\s+(-?\d+)', text or '')
    return (int(m.group(1)), int(m.group(2))) if m else None


def parse_card(path):
    raw = open(path, encoding='utf-8').read()
    lines = raw.split('\n')
    card = {'path': path, 'file': os.path.basename(path), 'name': '', 'head': {}, 'sections': {}, 'raw': raw}
    m = re.match(r'#\s*ERA CARD:\s*(.+)', lines[0] if lines else '')
    card['name'] = m.group(1).strip() if m else ''
    cur = None
    for ln in lines[1:]:
        h = re.match(r'##\s+(\d+)\.\s+(.+?)\s*$', ln)
        if h:
            cur = int(h.group(1)); card['sections'][cur] = {'title': h.group(2).strip(), 'lines': []}; continue
        if cur is None:
            f = re.match(r'-\s*([a-z]+):\s*(.*)$', ln)
            if f and f.group(1) in HEAD_FIELDS:
                card['head'][f.group(1)] = re.sub(r'\s{2,}\(.*\)\s*$', '', f.group(2)).strip()
        else:
            card['sections'][cur]['lines'].append(ln)
    ys = parse_years(card['head'].get('years', ''))
    card['from'], card['to'] = ys if ys else (None, None)
    card['id'] = card['head'].get('id', '')
    return card


def bullets(sec):
    return [l.strip() for l in (sec or {}).get('lines', []) if l.strip().startswith('- ')]


# general encyclopedias: good for finding things, never enough alone for a line marked [A] (second pass, 2026-12-24).
# A photograph of the real thing on commons.wikimedia.org is NOT in this list: it shows the object itself.
ENCYCLOPEDIA = re.compile(r'//(?:[a-z0-9-]+\.)*(?:wikipedia\.org|encyclopedia\.com|britannica\.com|jewishvirtuallibrary\.org|'
                          r'worldhistory\.org|newworldencyclopedia\.org|jewishencyclopedia\.com)/', re.I)


def is_pointer(b):
    return b.startswith('- ->') or b.startswith('- →')


def fact_letter(b):
    m = re.match(r'-\s*\[([ABC])\]\s+\S', b)
    return m.group(1) if m else None


def cites(b):
    out = []
    for grp in re.findall(r'\(((?:R\d+(?:\s*,\s*)?)+)\)', b):
        out += re.findall(r'R\d+', grp)
    return out


def rests_rows(card):
    rows = []
    for b in bullets(card['sections'].get(RESTS[0])):
        parts = [p.strip() for p in b[2:].split('|')]
        rows.append({'n': parts[0] if parts else '', 'what': parts[1] if len(parts) > 1 else '',
                     'date': parts[2] if len(parts) > 2 else '', 'where': parts[3] if len(parts) > 3 else '',
                     'link': parts[4] if len(parts) > 4 else '', 'fields': len(parts)})
    return rows


def load_cards():
    cards = []
    if os.path.isdir(CARD_DIR):
        for f in sorted(os.listdir(CARD_DIR)):
            if f.endswith('.md') and f.lower() != 'readme.md':
                cards.append(parse_card(os.path.join(CARD_DIR, f)))
    return sorted(cards, key=lambda c: (c['from'] if c['from'] is not None else 99999, c['id']))


def find_card(card_id, cards=None):
    for c in (cards if cards is not None else load_cards()):
        if c['id'] == card_id or c['file'] == card_id + '.md':
            return c
    return None


# ------------------------------------------------------------------------------------------------ the check
def check_card(card):
    """returns (fails, warns, stats)"""
    F, W = [], []
    head = card['head']
    if not card['name']: F.append('line 1 must be "# ERA CARD: <name>"')
    for k in HEAD_FIELDS:
        if not head.get(k): F.append(f'header field missing or empty: {k}')
    if head.get('id') and card['file'] != head['id'] + '.md': F.append(f"id '{head.get('id')}' does not match the file name {card['file']}")
    if head.get('years') and card['from'] is None: F.append('years must read "<from> to <to>" in whole years (BC negative)')
    if card['from'] is not None and card['from'] >= card['to']: F.append('years: the first year must be before the last')
    if head.get('confidence') and head['confidence'][:1] not in 'ABC': F.append('confidence must be A, B or C')
    points_at_lore = head.get('lore', 'none').strip().lower() not in ('none', '')
    span = (card['to'] - card['from']) if card['from'] is not None else 0

    rows = rests_rows(card)
    known = {r['n'] for r in rows}
    seen_n = set()
    for r in rows:
        if not re.fullmatch(r'R\d+', r['n']): F.append(f"RESTS ON: a line must start with R and a number: {r['n'][:30]}")
        if r['n'] in seen_n: F.append(f"RESTS ON: {r['n']} is used twice")
        seen_n.add(r['n'])
        if r['fields'] < 5: F.append(f"RESTS ON {r['n']}: needs five parts (number | what | date | where | link)")
        elif not re.match(r'https://\S+$', r['link']): F.append(f"RESTS ON {r['n']}: the link must be one https address")
        elif not r['what'] or not r['where']: F.append(f"RESTS ON {r['n']}: say what it is and where it is")
    need_rests = 12
    if len(rows) < need_rests: F.append(f'RESTS ON: {len(rows)} real things, {need_rests} or more are needed')
    wiki = sum(1 for r in rows if re.search(r'//[a-z]+\.wikipedia\.org/', r['link']))
    if rows and wiki > len(rows) / 3: W.append(f'RESTS ON: {wiki} of {len(rows)} links are encyclopedia pages; a museum, a dig report or the period text is stronger')

    weak = {r['n'] for r in rows if ENCYCLOPEDIA.search(r['link'])}
    a_weak = []
    letters = {'A': 0, 'B': 0, 'C': 0}
    facts = cited = 0
    used = set()
    for num, key, title, need_deep, need_lore in SECTIONS:
        sec = card['sections'].get(num)
        if sec is None:
            F.append(f'part {num} is missing: {title}'); continue
        if title.split()[0] not in sec['title'].upper(): W.append(f"part {num} is headed '{sec['title']}', expected '{title}'")
        bs = bullets(sec)
        n_fact = 0; has_pointer = False
        for b in bs:
            if is_pointer(b):
                has_pointer = True; cited += 1; facts += 1
                if not re.search(r'src/lore/|\.claude/skills/|CLAUDE\.md|docs/', b): F.append(f'part {num}: a pointer must name a file: {b[:70]}')
                continue
            L = fact_letter(b)
            if not L:
                F.append(f'part {num}: a line has no [A] [B] [C] letter: {b[:70]}'); continue
            letters[L] += 1; n_fact += 1; facts += 1
            cs = cites(b)
            if cs: cited += 1
            if L == 'A' and cs and all(c in weak for c in cs): a_weak.append(b)
            for c in cs:
                used.add(c)
                if c not in known: F.append(f'part {num}: {c} is cited but is not in RESTS ON')
            if len(b) > 330: W.append(f'part {num}: a line of {len(b)} letters; one plain sentence is easier to check: {b[:50]}...')
        need = need_lore if (points_at_lore and has_pointer) else need_deep
        if n_fact < need: F.append(f'part {num} ({title}): {n_fact} fact lines, {need} or more are needed' + ('' if not points_at_lore else ' (a part with a pointer needs fewer)'))
        if num == 1:
            text = ' '.join(sec['lines']).lower()
            for w in DRESS_WORDS:
                if not re.search(r'\b' + w + r'\b', text): F.append(f'part 1: dress must cover {w}')
    nv = bullets(card['sections'].get(NEVER[0]))
    if card['sections'].get(NEVER[0]) is None: F.append('part 14 is missing: NEVER DRAW')
    elif len(nv) < 8: F.append(f'NEVER DRAW: {len(nv)} traps, 8 or more are needed')
    db = bullets(card['sections'].get(DEBATED[0]))
    if card['sections'].get(DEBATED[0]) is None: F.append('part 15 is missing: DEBATED OR UNKNOWN')
    elif len(db) < 2: F.append(f'DEBATED OR UNKNOWN: {len(db)} lines, 2 or more are needed (every period has open questions)')
    if card['sections'].get(RESTS[0]) is None: F.append('part 16 is missing: RESTS ON')
    if span > PHASE_SPAN:
        ph = [b for b in bullets(card['sections'].get(PHASES[0])) if b.count('|') >= 2]
        if len(ph) < 2: F.append(f'PHASES: the card covers {span} years; part 0 must give 2 or more phases (years | name | the look)')
    if a_weak: F.append(f'{len(a_weak)} line(s) marked [A] rest on an encyclopedia page alone: make each [B], or name the dated object, picture or text that shows it: {a_weak[0][:80]}')
    share = (cited / facts) if facts else 0.0
    if facts and share < 0.5: F.append(f'only {round(share * 100)} % of the fact lines name what they rest on; 50 % or more is needed')
    elif facts and share < 0.7: W.append(f'{round(share * 100)} % of the fact lines name what they rest on; 70 % is the aim')
    unused = sorted(known - used, key=lambda x: int(x[1:]) if x[1:].isdigit() else 0)
    if len(unused) > max(2, len(rows) // 4): W.append(f'RESTS ON: {len(unused)} things are never cited by a line ({", ".join(unused[:8])})')
    if facts and letters['C'] > facts * 0.5: W.append('more than half of the lines are [C]: say so to the owner before a video is planned here')
    placeholders = re.findall(r'https://\.\.\.|\b000 to 000\b', card['raw'])
    if placeholders: F.append('template text is still in the card (https://... or 000 to 000)')
    stats = {'facts': facts, 'cited': round(share * 100), 'A': letters['A'], 'B': letters['B'], 'C': letters['C'],
             'rests': len(rows), 'traps': len(nv), 'debated': len(db)}
    return F, W, stats


def print_check(card, verbose=True):
    F, W, st = check_card(card)
    word = 'FAIL' if F else ('WARN' if W else 'PASS')
    print(f"{word}  {card['id'] or card['file']:22s} {st['facts']:3d} lines  {st['cited']:3d} % cited  A {st['A']} B {st['B']} C {st['C']}  "
          f"{st['rests']} real things  {st['traps']} traps")
    if verbose:
        for x in F: print('   FAIL ' + x)
        for x in W: print('   WARN ' + x)
    return not F


# ------------------------------------------------------------------------------------------------ lookup
def year_text(y):
    return f'{-y} BC' if y < 0 else f'AD {y}'


def find_by_year(year, cards):
    hit = [c for c in cards if c['from'] is not None and c['from'] <= year <= c['to']]
    hit.sort(key=lambda c: c['to'] - c['from'])
    if hit: return hit, True
    near = sorted((c for c in cards if c['from'] is not None), key=lambda c: min(abs(year - c['from']), abs(year - c['to'])))
    return near[:2], False


def words_of(text):
    """lower-case words; a possessive falls away, so "Lions' Den" and "Gideon's army" find lions den and gideon"""
    ws = re.findall(r"[a-z0-9']+", (text or '').lower().replace('\u2019', "'"))
    return [w for w in (re.sub(r"'s$", '', w).strip("'") for w in ws) if w]


def fold_word(w):
    """crusades -> crusade, monks -> monk: a plural in a title still finds the card. Short words are left alone."""
    return w[:-1] if len(w) > 4 and w.endswith('s') and not w.endswith('ss') else w


# words that stand in a card's list of stories but say nothing about WHEN: never a reason to name a card
EMPTY_WORDS = set("""about after again allow asked become before being bible bring call called carry christ christian church cloud could does
down every everyone everybody father fathers first found friend from give given gives great greek have hears heaven house into
jesus king kings leave leaves letter light little made make makes many meets more most mother move name named never other over people
person place priest prison read ready reads room saint saints save scripture send sends sent should sinai small some still stop story
take teacher tells testament than that their there they thing think three time today under until wait wall walls want wants week were what
when where which white wife will with without woman women word words world would write writes wrote year years young your
""".split())

# Which card holds a book of the Bible: the time the STORY is set in, not the time the book was written.
# (book words, [(first chapter, last chapter, card), ...]); 999 = to the end
BIBLE = [
    ('genesis|gen', [(1, 11, 'before_abraham'), (12, 38, 'patriarchs'), (39, 999, 'egypt_middle_kingdom')]),
    ('exodus|exod|exo|ex', [(1, 15, 'egypt_new_kingdom'), (16, 999, 'wilderness')]),
    ('leviticus|lev|numbers|num|deuteronomy|deut', [(1, 999, 'wilderness')]),
    ('joshua|josh|judges|judg|ruth|1 samuel|1 sam|2 samuel|2 sam', [(1, 999, 'judges_early_kings')]),
    ('1 kings', [(1, 11, 'judges_early_kings'), (12, 999, 'assyria')]),
    ('2 kings', [(1, 23, 'assyria'), (24, 999, 'babylon')]),
    ('1 chronicles|1 chron|1 chr', [(1, 999, 'judges_early_kings')]),
    ('2 chronicles|2 chron|2 chr', [(1, 9, 'judges_early_kings'), (10, 35, 'assyria'), (36, 999, 'babylon')]),
    ('ezra|nehemiah|neh|esther|esth|haggai|hag|zechariah|zech|malachi|mal', [(1, 999, 'persia')]),
    ('job', [(1, 999, 'patriarchs')]),
    ('psalm|psalms|ps', [(1, 136, 'judges_early_kings'), (137, 137, 'babylon'), (138, 999, 'judges_early_kings')]),   # 137: by the rivers of Babylon
    ('proverbs|prov|ecclesiastes|eccl|song of songs|song of solomon', [(1, 999, 'judges_early_kings')]),
    ('isaiah|isa', [(1, 39, 'assyria'), (40, 999, 'babylon')]),
    ('jeremiah|jer|lamentations|lam|ezekiel|ezek|obadiah|obad|habakkuk|hab|baruch', [(1, 999, 'babylon')]),
    ('daniel|dan', [(1, 5, 'babylon'), (6, 6, 'persia'), (7, 8, 'babylon'), (9, 999, 'persia')]),
    ('hosea|hos|joel|amos|jonah|micah|mic|nahum|nah|zephaniah|zeph|tobit', [(1, 999, 'assyria')]),
    ('1 maccabees|1 macc|2 maccabees|2 macc|sirach|wisdom of solomon', [(1, 999, 'greek_maccabees')]),
    ('matthew|matt|mark|luke|john', [(1, 999, 'roman_judea')]),
    ('acts', [(1, 8, 'roman_judea'), (9, 9, 'apostles_world'), (10, 12, 'roman_judea'), (13, 999, 'apostles_world')]),
    ('romans|rom|1 corinthians|1 cor|2 corinthians|2 cor|galatians|gal|ephesians|eph|philippians|phil|colossians|col|'
     '1 thessalonians|1 thess|2 thessalonians|2 thess|1 timothy|1 tim|2 timothy|2 tim|titus|philemon|philem|hebrews|heb|'
     'james|jas|1 peter|1 pet|2 peter|2 pet|1 john|2 john|3 john|jude|revelation|rev', [(1, 999, 'apostles_world')]),
]
BOOK = {name: spans for names, spans in BIBLE for name in names.split('|')}
BOOK_RE = re.compile(r'(?<![a-z0-9])(' + '|'.join(sorted((re.escape(b) for b in BOOK), key=len, reverse=True)) + r')\.?\s+(\d{1,3})(?![\d,])', re.I)


def bible_cards(text):
    """[(card id, 'Judges 7'), ...] for every "book chapter" in the text, in order, each card once"""
    out = []
    for m in BOOK_RE.finditer(text or ''):
        ch = int(m.group(2))
        for lo, hi, card in BOOK[m.group(1).lower()]:
            if lo <= ch <= hi and card not in [c for c, _ in out]: out.append((card, f'{m.group(1)} {ch}'))
    return out


def load_planned():
    return json.load(open(PLANNED, encoding='utf-8')) if os.path.exists(PLANNED) else {}


def idea_rows():
    """(key, title) of every idea in the two lists; an idea list that is not there is skipped"""
    import importlib
    folder = os.path.join(ROOT, 'docs', 'ideas'); rows = []
    sys.path.insert(0, folder)
    try:
        for name in IDEA_DATA:
            if os.path.exists(os.path.join(folder, name + '.py')):
                rows += [(i['key'], i['title']) for i in importlib.import_module(name).IDEAS]
    finally:
        sys.path.remove(folder)
    return rows


def find_planned(text, cards, planned=None, rows=None):
    """a planned video by its folder name or its exact title: the card chosen by a person, or []"""
    planned = load_planned() if planned is None else planned
    want = ' '.join(words_of(text))
    if not want: return []
    keys = [k for k in planned if ' '.join(words_of(k)) == want] or \
           [k for k, t in (idea_rows() if rows is None else rows) if ' '.join(words_of(t)) == want]
    for k in keys:
        if k in planned:
            why = f"planned video '{k}'" + (f": {planned[k]['note']}" if planned[k].get('note') else '')
            return [(9, c, [why]) for c in (find_card(i, cards) for i in planned[k]['cards']) if c]
    return []


def find_by_text(text, cards):
    """score every card: a keyword that is in the text is strong, a word of the stories or the name is weak.
    When any card is named by a keyword, cards that only share a loose word are left out."""
    low = text.lower()
    # a year in the words: said clearly (AD 33, 33 AD, year 33, 2000 BC), or four digits alone (1054; "Psalm 119" is not a year)
    ex = re.search(r'\b(?:ad|a\.d\.|year)\s*(\d{1,4})\b(?!\s*(?:bc|b\.c\.))()', low) or re.search(r'(?<![\d-])(\d{1,4})\s*(bc\b|b\.c\.|ad\b|a\.d\.)', low)
    m = ex or re.search(r'(?<![\d:-])(\d{4})(?![\d:])()', low)
    by_year = []
    if m:
        y = int(m.group(1)); y = -y if (m.group(2) or '').startswith('b') else y
        held, exact = find_by_year(y, cards)
        if ex or exact: by_year = [(1, c, [year_text(y)]) for c in held]      # "the feeding of the 5000" is not a year
    if ex: text = low[:ex.start()] + ' ' + low[ex.end():]       # "2000 BC" must not match the keyword "2000s"
    verses = dict(bible_cards(text)[:4])                        # "Judges 7" names its card, whatever the other words say
    tw = [fold_word(w) for w in words_of(BOOK_RE.sub(' ', text))]
    t = ' ' + ' '.join(tw) + ' '
    out = []
    for c in cards:
        score = 0; why = []; strong = False; seen = set()
        if c['id'] in verses: score += 6; why.append(verses[c['id']]); strong = True
        for kw in [k.strip().lower() for k in c['head'].get('keywords', '').split(',') if k.strip()]:
            fk = ' '.join(fold_word(w) for w in words_of(kw))
            if fk in seen: continue                      # "monk" and "monks" are one keyword, counted once
            seen.add(fk)
            if ' ' + fk + ' ' in t:
                score += 3 + len(kw.split()); why.append(kw); strong = True
        pool = set(fold_word(w) for w in words_of(c['name'] + ' ' + c['head'].get('stories', '')))
        for w in set(tw):
            if len(w) > 4 and w in pool and w not in EMPTY_WORDS and w not in ' '.join(why): score += 1; why.append(w)
        if score: out.append((score, c, why, strong))
    ym = re.search(r'(?<![\d-])(\d{3,4})\s*(bc|b\.c\.|ad|a\.d\.)?', text.lower())
    if ym and not out and not by_year:
        y = int(ym.group(1)); y = -y if (ym.group(2) or '').startswith('b') else y
        return [(1, c, [f'year {y}']) for c in find_by_year(y, cards)[0]]
    if any(x[3] for x in out):
        out = [x for x in out if x[3]]
    if ex and by_year and not any(x[3] for x in out): return by_year      # a clear date beats a loose word
    named = sorted([x[:3] for x in out], key=lambda x: -x[0])
    have = {x[1]['file'] for x in named}
    return named + [x for x in by_year if x[1]['file'] not in have]


# ------------------------------------------------------------------------------------------------ links
def check_links(card):
    import urllib.request, urllib.error
    ok = blocked = dead = 0
    for r in rests_rows(card):
        url = r['link']
        if not url.startswith('https://'):
            print(f"  DEAD    {r['n']} no https link"); dead += 1; continue
        # the Art Institute's own pages send a robot round a loop of redirects: ask its record service instead
        m = re.match(r'https://www\.artic\.edu/artworks/(\d+)', url)
        ask = f'https://api.artic.edu/api/v1/artworks/{m.group(1)}?fields=id' if m else url
        try:
            req = urllib.request.Request(ask, headers={'User-Agent': 'Mozilla/5.0 (link check)', 'Accept': 'text/html,*/*'})
            with urllib.request.urlopen(req, timeout=20) as resp:
                resp.read(2048); ok += 1
        except urllib.error.HTTPError as e:
            if e.code in (401, 403, 405, 406, 429, 500, 502, 503):
                print(f"  BLOCKED {r['n']} ({e.code}) the site refuses robots; open it by hand: {url}"); blocked += 1
            else:
                print(f"  DEAD    {r['n']} ({e.code}) {url}"); dead += 1
        except Exception as e:
            print(f"  DEAD?   {r['n']} ({type(e).__name__}) {url}"); dead += 1
        time.sleep(0.2)
    print(f"{card['id']}: {ok} links answer, {blocked} refuse robots, {dead} dead or unreachable")
    return dead == 0


# ------------------------------------------------------------------------------------------------ index for the code
def ts_str(s):
    return "'" + (s or '').replace('\\', '\\\\').replace("'", "\\'") + "'"


def build_index(cards):
    out = ['/* GENERATED by `python tools/era_card.py index --write` from src/lore/eras/*.md. Do not edit by hand:',
           '   change the card, then run the tool. Pure data: no React, nothing here changes any video.',
           '   The cards are the source; this file only lets code find the right card and its traps. */', '',
           "export type EraCardId =", *[f"  | '{c['id']}'" for c in cards], '  ;', '',
           'export type EraCardIndex = {', '  id: EraCardId;', '  name: string;',
           '  /** whole years; BC is negative */', '  from: number;', '  to: number;', '  where: string;',
           '  stories: string[];', '  keywords: string[];',
           '  /** the key in eraPresets.ts when the older preset covers this period, else null */', '  preset: string | null;',
           "  confidence: 'A' | 'B' | 'C';", '  /** path of the card from the project folder */', '  file: string;',
           '  /** the NEVER DRAW list, word for word from the card */', '  traps: string[];', '};', '',
           'export const ERA_CARDS: Record<EraCardId, EraCardIndex> = {']
    for c in cards:
        h = c['head']
        split = lambda s, sep: [x.strip() for x in (s or '').split(sep) if x.strip()]
        preset = h.get('preset', 'none').strip()
        traps = [re.sub(r'^-\s*', '', b) for b in bullets(c['sections'].get(NEVER[0]))]
        out += [f"  {c['id']}: {{", f"    id: '{c['id']}',", f"    name: {ts_str(c['name'])},", f"    from: {c['from']},", f"    to: {c['to']},",
                f"    where: {ts_str(h.get('where'))},", '    stories: [' + ', '.join(ts_str(x) for x in split(h.get('stories'), ';')) + '],',
                '    keywords: [' + ', '.join(ts_str(x.lower()) for x in split(h.get('keywords'), ',')) + '],',
                f"    preset: {'null' if preset.lower() in ('none', '') else ts_str(preset)},",
                f"    confidence: '{(h.get('confidence') or 'C')[:1]}',", f"    file: 'src/lore/eras/{c['file']}',",
                '    traps: [', *[f'      {ts_str(t)},' for t in traps], '    ],', '  },']
    out += ['};', '',
            '/** Every card whose years hold this year (BC negative), the narrowest first. */',
            'export const eraCardsForYear = (year: number): EraCardIndex[] =>',
            '  (Object.values(ERA_CARDS) as EraCardIndex[])',
            '    .filter((c) => c.from <= year && year <= c.to)',
            '    .sort((a, b) => a.to - a.from - (b.to - b.from));', '',
            "const foldWord = (w: string): string => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);",
            "const foldText = (s: string): string =>",
            "  s.toLowerCase().replace(/\u2019/g, \"'\").replace(/[^a-z0-9']+/g, ' ').trim().split(' ')",
            "    .map((w) => foldWord(w.replace(/'s$/, '').replace(/^'+|'+$/g, ''))).filter(Boolean).join(' ');", '',
            '/** The card a title or a script line belongs to, by its keywords; undefined when none is named.',
            '    Plurals fold (crusades finds crusade), the same way as `python tools/era_card.py find`. */',
            'export const eraCardForText = (text: string): EraCardIndex | undefined => {',
            '  const t = ` ${foldText(text)} `;',
            '  let best: EraCardIndex | undefined;', '  let score = 0;',
            '  for (const c of Object.values(ERA_CARDS) as EraCardIndex[]) {',
            '    let s = 0;', "    for (const k of new Set(c.keywords.map(foldText))) if (t.includes(` ${k} `)) s += 3 + k.split(' ').length;",
            '    if (s > score) {', '      score = s;', '      best = c;', '    }', '  }', '  return best;', '};', '',
            '/** The NEVER DRAW list of a card (run it as a checklist before scene code). */',
            'export const eraCardTraps = (id: EraCardId): string[] => ERA_CARDS[id].traps;', '']
    return '\n'.join(out)


# ------------------------------------------------------------------------------------------------ self-test
GOOD_CARD = """# ERA CARD: Test Land

- id: testland
- years: 100 to 200
- where: nowhere
- stories: a test; another test
- keywords: testland, test king
- lore: none
- preset: none
- confidence: B
- checked: 2026-12-24

## 1. PEOPLE AND DRESS
### Men
- [A] Men wore a wool tunic to the knee. (R1)
- [A] Men wore a cloak pinned at the shoulder. (R2)
- [B] Working men tucked the tunic into the belt. (R1)
### Women
- [A] Women wore a long tunic to the ankle. (R3)
- [A] Women wore a mantle over the head outdoors. (R3)
- [B] Married women covered their hair. (R4)
### Children and the old
- [A] Children wore a short tunic. (R5)
- [B] Old men kept the long cloak. (R2)
### The rich and the rulers
- [A] The rich wore dyed wool with stripes. (R6)
- [C] The king wore a purple cloak.
## 2. HAIR AND BEARDS
- [A] Men wore short hair. (R7)
- [A] Men wore beards. (R7)
- [B] Women wore long hair, tied up. (R3)
## 3. FOOTWEAR
- [A] Sandals with one strap. (R8)
- [A] Closed shoes in winter. (R8)
- [B] The poor went barefoot.
## 4. BUILDINGS AND ROOMS
- [A] Houses of mud brick on stone. (R9)
- [A] Flat roofs of beams and mud. (R9)
- [A] Small high windows. (R9)
- [B] One room for the family. (R9)
- [B] A courtyard with an oven. (R10)
- [C] Doors of wood on pivots.
## 5. FURNITURE
- [A] Low stools. (R10)
- [A] Mats on the floor. (R10)
- [B] A wooden chest.
## 6. LIGHT SOURCES
- [A] A clay oil lamp. (R11)
- [A] Olive oil as fuel. (R11)
- [B] A lamp niche in the wall. (R9)
## 7. WRITING AND BOOKS
- [A] Reed pens. (R12)
- [A] Papyrus rolls. (R12)
- [B] Few people could read.
## 8. WEAPONS AND ARMOUR
- [A] Spears. (R6)
- [A] Short swords. (R6)
- [B] Round shields. (R6)
- [B] Leather caps.
## 9. TRANSPORT
- [A] Donkeys. (R5)
- [A] Ox carts. (R5)
- [B] Most people walked.
## 10. FOOD AND VESSELS
- [A] Bread. (R10)
- [A] Clay cooking pots. (R10)
- [A] Storage jars. (R10)
- [B] Meals on a mat.
## 11. MONEY
- [A] Silver coins. (R4)
- [B] Barter in villages.
## 12. PLANTS AND ANIMALS
- [A] Olives. (R1)
- [A] Sheep and goats. (R5)
- [B] No maize.
## 13. WORSHIP AND THE CHURCH
- [A] A house room for prayer. (R9)
- [A] Standing prayer with raised hands. (R3)
- [B] No special dress for leaders.
- [B] A reading table. (R12)
## 14. NEVER DRAW
- Never a stirrup (draw a cloth).
- Never glass windows.
- Never paper.
- Never trousers.
- Never a clock.
- Never a pew.
- Never a halo.
- Never maize.
## 15. DEBATED OR UNKNOWN
- The date of the first houses.
- Whether women were veiled indoors.
## 16. RESTS ON
- R1 | Tunic | AD 150 | Test Museum, 1 | https://example.org/1
- R2 | Cloak pin | AD 150 | Test Museum, 2 | https://example.org/2
- R3 | Wall painting | AD 150 | Test Site | https://example.org/3
- R4 | Coin | AD 150 | Test Museum, 4 | https://example.org/4
- R5 | Relief | AD 150 | Test Museum, 5 | https://example.org/5
- R6 | Stele | AD 150 | Test Museum, 6 | https://example.org/6
- R7 | Portrait | AD 150 | Test Museum, 7 | https://example.org/7
- R8 | Sandal | AD 150 | Test Museum, 8 | https://example.org/8
- R9 | House plan | AD 150 | Test dig report | https://example.org/9
- R10 | Pots | AD 150 | Test Museum, 10 | https://example.org/10
- R11 | Lamp | AD 150 | Test Museum, 11 | https://example.org/11
- R12 | Pen and roll | AD 150 | Test Museum, 12 | https://example.org/12
"""


def self_test():
    import tempfile
    ok = []
    def check(name, cond):
        ok.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name)
    with tempfile.TemporaryDirectory() as tmp:
        def card_from(text, fname='testland.md'):
            p = os.path.join(tmp, fname); open(p, 'w', encoding='utf-8', newline='\n').write(text); return parse_card(p)
        good = card_from(GOOD_CARD)
        F, W, st = check_card(good)
        check('a complete card passes', not F)
        check('it is read right: years, lines, real things', (good['from'], good['to']) == (100, 200) and st['rests'] == 12 and st['traps'] == 8 and st['facts'] == 51)
        F, _, _ = check_card(card_from(GOOD_CARD.replace('## 6. LIGHT SOURCES\n- [A] A clay oil lamp. (R11)\n- [A] Olive oil as fuel. (R11)\n- [B] A lamp niche in the wall. (R9)\n', '')))
        check('planted fault: a missing part fails', any('part 6 is missing' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('- [A] Sandals with one strap. (R8)', '- Sandals with one strap. (R8)')))
        check('planted fault: a line with no letter fails', any('no [A] [B] [C] letter' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('(R11)', '(R99)')))
        check('planted fault: citing a thing that is not listed fails', any('R99 is cited' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('- R12 | Pen and roll | AD 150 | Test Museum, 12 | https://example.org/12\n', '')))
        check('planted fault: eleven real things fail', any('12 or more are needed' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('https://example.org/4', 'see the museum')))
        check('planted fault: a real thing with no link fails', any('one https address' in x for x in F))
        F, _, _ = check_card(card_from(re.sub(r' \(R\d+\)', '', GOOD_CARD)))
        check('planted fault: lines that rest on nothing fail', any('name what they rest on' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('- Never maize.\n', '')))
        check('planted fault: seven traps fail', any('8 or more are needed' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('### Women', '### Wives').replace('Women wore', 'They wore').replace('Married women', 'Wives').replace('Women wore long hair', 'Wives wore long hair')))
        check('planted fault: dress that leaves out women fails', any('dress must cover women' in x for x in F))
        F, _, _ = check_card(card_from(GOOD_CARD.replace('- years: 100 to 200', '- years: 100 to 900')))
        check('planted fault: 800 years with no phases fail', any('PHASES' in x for x in F))
        long_ok = GOOD_CARD.replace('- years: 100 to 200', '- years: 100 to 900').replace('## 1. PEOPLE AND DRESS', '## 0. PHASES\n- 100 to 400 | early | tunics\n- 400 to 900 | late | long robes\n\n## 1. PEOPLE AND DRESS')
        check('800 years with phases pass', not check_card(card_from(long_ok))[0])
        F, _, _ = check_card(card_from(GOOD_CARD, 'other.md'))
        check('planted fault: id that is not the file name fails', any('does not match the file name' in x for x in F))
        lore = GOOD_CARD.replace('- lore: none', '- lore: src/lore/05_old_testament_eras.md section 2')
        lore = lore.replace('- [A] Men wore beards. (R7)\n- [B] Women wore long hair, tied up. (R3)\n', '- -> src/lore/09_casting_appearance.md section 2\n')
        check('a part that points at our own notes needs fewer lines', not check_card(card_from(lore))[0])
        F, _, _ = check_card(card_from(lore.replace('- -> src/lore/09_casting_appearance.md section 2', '- -> see the notes')))
        check('planted fault: a pointer that names no file fails', any('pointer must name a file' in x for x in F))
        a = card_from(GOOD_CARD)
        b = card_from(GOOD_CARD.replace('id: testland', 'id: later').replace('100 to 200', '150 to 600').replace('testland, test king', 'later, late king')
                      .replace('## 1. PEOPLE AND DRESS', '## 0. PHASES\n- 150 to 300 | a | x\n- 300 to 600 | b | y\n\n## 1. PEOPLE AND DRESS'), 'later.md')
        hit, exact = find_by_year(160, [a, b])
        check('year: the narrowest card comes first', exact and [c['id'] for c in hit] == ['testland', 'later'])
        hit, exact = find_by_year(700, [a, b])
        check('year: no card holds the year, the nearest is named', (not exact) and hit[0]['id'] == 'later')
        r = find_by_text('The test king rides out', [a, b])
        check('words: a keyword finds the card', r and r[0][1]['id'] == 'testland')
        r = find_by_text('what happened in 450 AD', [a, b])
        check('words: a year in the text finds the card', r and r[0][1]['id'] == 'later')
        real = load_cards()                                  # the real cards: the years this channel asks for most
        for text, want in (('AD 33', {'apostles_world', 'roman_judea'}), ('AD 70', {'apostles_world', 'roman_judea'}),
                           ('2000 BC', {'before_abraham', 'egypt_middle_kingdom', 'patriarchs'}), ('1800 BC', {'egypt_middle_kingdom', 'patriarchs'}), ('1054', {'byzantium', 'medieval_west'})):
            check(f'a date alone finds its cards: {text}', {x[1]['id'] for x in find_by_text(text, real)} == want)
        enc = GOOD_CARD.replace('https://example.org/11', 'https://en.wikipedia.org/wiki/Oil_lamp')
        F, _, _ = check_card(card_from(enc))
        check('planted fault: a line marked A that rests on an encyclopedia page alone fails', any('encyclopedia page alone' in x for x in F))
        check('the same line marked B passes', not check_card(card_from(enc.replace('- [A] A clay oil lamp. (R11)', '- [B] A clay oil lamp. (R11)').replace('- [A] Olive oil as fuel. (R11)', '- [B] Olive oil as fuel. (R11)')))[0])
        check('an A line with an encyclopedia page AND a real object passes', not check_card(card_from(enc.replace('(R11)', '(R11, R9)')))[0])
        ts = build_index([a, b])
        check('index: both cards, their traps and the lookups are written', "'testland'" in ts and "'later'" in ts and 'Never a stirrup (draw a cloth).' in ts and 'eraCardsForYear' in ts)
        check('words: a possessive falls away, plain and curly', words_of("Gideon's Lions' \u2018den\u2019") == ['gideon', 'lions', 'den'])
        ids = lambda text: [c for c, _ in bible_cards(text)]
        for text, want in (('Genesis 6', ['before_abraham']), ('Genesis 22:8', ['patriarchs']), ('Gen 41', ['egypt_middle_kingdom']),
                           ('Exodus 14', ['egypt_new_kingdom']), ('Exodus 32', ['wilderness']), ('1 Kings 3', ['judges_early_kings']),
                           ('1 Kings 18', ['assyria']), ('Daniel 3', ['babylon']), ('Daniel 6', ['persia']), ('Acts 12', ['roman_judea']),
                           ('Acts 27', ['apostles_world']), ('1 John 4', ['apostles_world']), ('John 4', ['roman_judea'])):
            check(f'a verse names its card: {text}', ids(text) == want)
        check('two verses name two cards, in order', ids('Genesis 11 and Acts 2') == ['before_abraham', 'roman_judea'])
        check('a word that only looks like a book names nothing', not ids('the job took 40 men; a market 1 mile off; mark 1,000 of them'))
        names = {c['id'] for c in real}
        check('every card a verse can name exists', {card for spans in BOOK.values() for _, _, card in spans} <= names)
        check('a verse beats a loose keyword', find_by_text('Saul on the road, Acts 9', real)[0][1]['id'] == 'apostles_world')
        r = find_by_text('a letter from prison under a cloud', real)
        check('empty words (letter, prison, cloud) name no card', not r)
        for text, want in (("Daniel in the Lions' Den Was About Eighty", 'persia'), ("Gideon's Army Was Too Big", 'judges_early_kings'),
                           ("Potiphar's wife", 'egypt_middle_kingdom'), ("How Big Was Noah's Ark Really?", 'before_abraham')):
            check(f'a real title finds its card by its words: {text}', find_by_text(text, real)[0][1]['id'] == want)
        # hard cases an independent reader found on 2026-12-24: the first card must be the right one
        for text, want in (('Joseph the carpenter', 'roman_judea'), ('Joseph of Arimathea', 'roman_judea'), ('Joseph in prison', 'egypt_middle_kingdom'),
                           ('dream of Pharaoh', 'egypt_middle_kingdom'), ('Pharaoh and the plagues', 'egypt_new_kingdom'), ('Psalm 137', 'babylon'),
                           ('Psalm 22', 'judges_early_kings'), ('Wisdom of Solomon 2', 'greek_maccabees'), ('the woman caught in adultery', 'roman_judea')):
            got = find_by_text(text, real); check(f'a hard case finds its card first: {text}', bool(got) and got[0][1]['id'] == want)
        planned = load_planned(); rows = idea_rows()
        check('planned videos: every row names cards that exist', planned and all(v['cards'] and set(v['cards']) <= names for v in planned.values()))
        check(f'planned videos: all {len(rows)} ideas in the two lists have a card', rows and all(find_planned(k, real, planned, rows) for k, _ in rows))
        toy = {'fire': {'cards': ['testland']}, 'the boy at the window': {'cards': ['later']}}; toy_rows = [('fire', 'The Fire Burned One Thing')]
        got = lambda text: [c['id'] for _, c, _ in find_planned(text, [a, b], toy, toy_rows)]
        check('planned: found by folder name, by title, and by a title written as the row itself',
              got('fire') == ['testland'] and got('the fire burned ONE thing') == ['testland'] and got('The Boy at the Window') == ['later'])
        check('planned: another title is left to the words', got('A fire at night') == [])
        tpl = card_from(TEMPLATE.format(name='X', id='x', today='2026-12-24', span=PHASE_SPAN), 'x.md')
        check('the empty template fails until it is filled', bool(check_card(tpl)[0]))
    print(f'\n{sum(ok)} of {len(ok)} checks passed')
    return 0 if all(ok) else 1


# ------------------------------------------------------------------------------------------------ main
def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    if '--self-test' in sys.argv: sys.exit(self_test())
    ap = argparse.ArgumentParser(description='era cards: one complete card per time period')
    sub = ap.add_subparsers(dest='cmd')
    sub.add_parser('list')
    p = sub.add_parser('find'); p.add_argument('text', nargs='?', default=''); p.add_argument('--year', type=int)
    p = sub.add_parser('videos'); p.add_argument('--check', action='store_true')
    p = sub.add_parser('show'); p.add_argument('id'); p.add_argument('--section')
    p = sub.add_parser('traps'); p.add_argument('id')
    p = sub.add_parser('rests'); p.add_argument('id')
    p = sub.add_parser('check'); p.add_argument('ids', nargs='*'); p.add_argument('--all', action='store_true'); p.add_argument('--quiet', action='store_true')
    p = sub.add_parser('links'); p.add_argument('id')
    p = sub.add_parser('template'); p.add_argument('--id', default='new_era'); p.add_argument('--name', default='Name of the period')
    p = sub.add_parser('index'); p.add_argument('--write', action='store_true')
    a = ap.parse_args()
    cards = load_cards()
    if a.cmd == 'template':
        print(TEMPLATE.format(name=a.name, id=a.id, today=time.strftime('%Y-%m-%d'), span=PHASE_SPAN)); return 0
    if a.cmd == 'list' or a.cmd is None:
        if not cards: print('no cards yet in src/lore/eras/'); return 0
        for c in cards:
            F, W, st = check_card(c)
            yrs = f"{year_text(c['from'])} to {year_text(c['to'])}" if c['from'] is not None else '?'
            print(f"{c['id']:22s} {yrs:24s} {c['head'].get('confidence', '?')[:1]}  {st['facts']:3d} lines  {st['rests']:2d} real things  {'FAIL' if F else 'ok  '}  {c['name']}")
        return 0
    if a.cmd == 'find':
        if a.year is not None:
            hit, exact = find_by_year(a.year, cards)
            if not hit: print('no cards'); return 1
            print(('' if exact else f'NO CARD HOLDS {year_text(a.year)}. The nearest:\n') + '\n'.join(
                f"{c['id']:22s} {year_text(c['from'])} to {year_text(c['to'])}   {c['name']}" for c in hit))
            return 0
        res = find_planned(a.text, cards) or find_by_text(a.text, cards)
        if not res:
            print('NO CARD FOUND for these words. Add the verse or a year to them (find "Judges 7", find "AD 250"), or see: list.\n'
                  'A planned video that needs a card chosen by hand gets a row in src/lore/eras/planned_videos.json.'); return 1
        for score, c, why in res[:4]:
            print(f"{c['id']:22s} {year_text(c['from'])} to {year_text(c['to'])}   {c['name']}   (because: {', '.join(why[:5])})")
        return 0
    if a.cmd == 'videos':
        planned = load_planned(); bad = 0; rows = idea_rows()
        for k, t in rows:
            got = find_planned(k, cards, planned, rows)
            if not got: bad += 1
            if not got or not a.check:
                print(f"{'ok  ' if got else 'NONE'} {k:15s} {', '.join(c['id'] for _, c, _ in got) or '-':42s} {t}")
        print(f'{len(rows)} planned videos, {bad} with no card' + ('' if bad else ': PASS')); return 1 if bad else 0
    if a.cmd == 'check':
        todo = cards if (a.all or not a.ids) else [find_card(i, cards) or i for i in a.ids]
        good = True
        for c in todo:
            if isinstance(c, str): print(f'FAIL  {c}: no such card'); good = False; continue
            good = print_check(c, verbose=not a.quiet) and good
        return 0 if good else 1
    if a.cmd == 'index':
        ts = build_index(cards)
        if a.write:
            open(INDEX_TS, 'w', encoding='utf-8', newline='\n').write(ts); print(f'wrote {os.path.relpath(INDEX_TS, ROOT)} ({len(cards)} cards)')
        else:
            print(ts)
        return 0
    c = find_card(a.id, cards)
    if not c: print(f'no such card: {a.id}. See: python tools/era_card.py list'); return 1
    if a.cmd == 'traps':
        print(f"NEVER DRAW in {c['name']} ({year_text(c['from'])} to {year_text(c['to'])}):")
        for b in bullets(c['sections'].get(NEVER[0])): print('  ' + b)
        print('  + always: no halo or ring at a holy head, no graphic violence, no New World plants before 1492 in the Old World.')
        return 0
    if a.cmd == 'rests':
        for r in rests_rows(c): print(f"{r['n']:4s} {r['what'][:60]:60s} {r['date'][:22]:22s} {r['where'][:40]:40s} {r['link']}")
        return 0
    if a.cmd == 'links': return 0 if check_links(c) else 1
    if a.cmd == 'show':
        if a.section:
            allsec = SECTIONS + [NEVER + (0, 0), DEBATED + (0, 0), RESTS + (0, 0), RIG + (0, 0), PHASES + (0, 0)]
            num = next((s[0] for s in allsec if s[1] == a.section.lower() or str(s[0]) == a.section), None)
            if num is None or num not in c['sections']:
                print('parts: ' + ', '.join(s[1] for s in allsec)); return 1
            print(f"## {num}. {c['sections'][num]['title']}  ({c['name']})"); print('\n'.join(c['sections'][num]['lines']).strip()); return 0
        print(c['raw']); return 0
    return 0


if __name__ == '__main__':
    sys.exit(main())
