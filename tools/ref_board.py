#!/usr/bin/env python
"""ref_board.py: a board of REAL objects for one thing, before we draw it.

WHY (owner 2026-12-24: "accuracy of objects of people from any time period i pick ... the way you gather ... all things i
request"; earlier: "Look up comparisons if needed to find the accurate objects or poses"). Three kit objects drawn from
memory were wrong by a third or more (ULTRA T19). A lookup by hand is slow, so it was skipped. This tool does the lookup
in one line and leaves a file trail, so every object card can name the real objects it rests on.

WHAT IT DOES. It asks four open museum services that need no key and no account:
  The Met Open Access, the Art Institute of Chicago, the Cleveland Museum of Art, Wikimedia Commons.
It keeps ONLY pictures marked public domain or CC0, keeps only records that match the words (and the years, when given),
saves a small re-encoded preview of each, and writes into out/refs/<slug>/ :
  board.md    the list: number, title, date, culture, material, size, museum, link, licence + REAL SIZES in cm
  board.json  the same as data
  sheet.jpg   one contact sheet of all previews with their numbers
  R01_*.jpg   the previews (never committed: out/ is ignored by git)

  python tools/ref_board.py "Herodian oil lamp" --from -50 --to 150
  python tools/ref_board.py "Byzantine censer" --era byzantium            (years come from the era card)
  python tools/ref_board.py "printing press" --also "Buchdrucker" --also "printer's workshop" --from 1450 --to 1620
  python tools/ref_board.py "Roman helmet" --n 16 --sources met,cma,commons --must helmet
  python tools/ref_board.py --list                                        (boards already made)
  python tools/ref_board.py --self-test                                   (no network needed)

Exit code: 0 a board was made, 2 nothing matched (try --also, --loose or wider years), 1 no service answered.

HOW TO READ A BOARD. A museum record is evidence for ONE object, not for a period: look at five or more, note what they
share (that is the type) and what differs (that is choice). Sizes are the museums' own measurements. A photo on Commons
is evidence only when its page names the museum or the find; the link is in board.md, open it before you rely on it.

PRIVACY. The only thing sent out is the search words and a generic client name. Never put the owner's name, channel or
project in a query.
LIMITS. Search engines are loose: check every record's title and date by eye. Not every museum is here (the British
Museum, the Louvre and the Israel Museum have no key-free picture service we could use). Dates are the museum's.
A thing may be absent because no museum photographed it, not because it did not exist.
"""
import argparse, io, json, os, re, statistics, sys, time, html
import urllib.parse, urllib.request, urllib.error

UA = 'ref-board/1.0 (museum open-access reference lookup)'
ALLOWED_HOSTS = ('metmuseum.org', 'artic.edu', 'clevelandart.org', 'wikimedia.org')
OUT_ROOT = os.path.join('out', 'refs')
MAX_BYTES = 8 * 1024 * 1024
STOP = {'a', 'an', 'the', 'of', 'and', 'in', 'on', 'with', 'for', 'from', 'to', 'century', 'c', 'ad', 'bc', 'st', 'nd',
        'rd', 'th', 'period', 'style', 'type', 'ancient', 'old', 'early', 'late'}
SOURCES = ('met', 'aic', 'cma', 'commons')
SOURCE_NAME = {'met': 'The Met', 'aic': 'Art Institute of Chicago', 'cma': 'Cleveland Museum of Art',
               'commons': 'Wikimedia Commons'}


# ------------------------------------------------------------------------------------------------ small helpers
def slugify(text):
    s = re.sub(r'[^a-z0-9]+', '-', text.lower()).strip('-')
    return s[:60] or 'board'


def host_ok(url):
    try:
        p = urllib.parse.urlparse(url)
    except Exception:
        return False
    if p.scheme != 'https' or not p.hostname:
        return False
    h = p.hostname.lower()
    return any(h == a or h.endswith('.' + a) for a in ALLOWED_HOSTS)


def fetch(url, cap=MAX_BYTES, timeout=30, tries=3):
    """GET from an allowed https host only; the final address after redirects must be allowed too."""
    if not host_ok(url):
        raise ValueError('host not allowed: ' + url[:80])
    last = None
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
            with urllib.request.urlopen(req, timeout=timeout) as r:
                if not host_ok(r.geturl()):
                    raise ValueError('redirected to a host that is not allowed')
                data = r.read(cap + 1)
                if len(data) > cap:
                    raise ValueError('answer larger than the cap')
                return data
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (429, 500, 502, 503, 504):
                time.sleep(1.5 * (k + 1)); continue
            raise
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            last = e; time.sleep(1.5 * (k + 1))
    raise last if last else RuntimeError('fetch failed')


def get_json(url, **kw):
    return json.loads(fetch(url, **kw).decode('utf-8', 'replace'))


def strip_html(s):
    s = re.sub(r'<[^>]+>', ' ', s or '')
    return re.sub(r'\s+', ' ', html.unescape(s)).strip()


def tokens(text):
    out = []
    for w in re.findall(r"[a-z0-9']+", (text or '').lower()):
        w = w.strip("'")
        if w.endswith("'s"): w = w[:-2]
        if len(w) > 3 and w.endswith('es') and not w.endswith('ses'): w = w[:-1]     # presses -> presse (handled below)
        if len(w) > 3 and w.endswith('s') and not w.endswith('ss'): w = w[:-1]
        if w.endswith('sse'): w = w[:-1]                                              # presse -> press
        if w and w not in STOP and not any(ch.isdigit() for ch in w):          # "16th" and "1568" are dates, not words
            out.append(w)
    return out


def relevance(queries, hay):
    """the best share of a query's words found in the record's own words (0..1)"""
    h = set(tokens(hay))
    best = 0.0
    for q in queries:
        qt = tokens(q)
        if not qt: continue
        hit = sum(1 for w in qt if w in h or any(x.startswith(w) or w.startswith(x) for x in h if len(x) > 4 and len(w) > 4))
        best = max(best, hit / len(qt))
    return best


def date_years(when):
    """(first year, last year) read from a date in words: '1568', '586 BC', '3rd to early 4th century',
    '18th to 17th century B.C.'; (None, None) when it cannot be read"""
    if not when: return None, None
    bc = bool(re.search(r'\bB\.?\s?C', when, re.I))
    if re.search(r'centur', when, re.I):
        nums = [int(x) for x in re.findall(r'(?<!\d)(\d{1,2})(?:st|nd|rd|th)\b', when)]
        if nums:
            return (-max(nums) * 100, -(min(nums) - 1) * 100) if bc else ((min(nums) - 1) * 100, max(nums) * 100)
    m = re.search(r'(?<!\d)(\d{3,4})(?!\d)', when)
    if m:
        y = -int(m.group(1)) if bc else int(m.group(1))
        return y, y
    return None, None


class ServiceDown(Exception):
    """a museum service refused us or was too busy: NOT the same as 'it has no such object'"""


def why_down(e):
    if isinstance(e, urllib.error.HTTPError):
        return f'HTTP {e.code}' + (': too many requests' if e.code == 429 else ': refused' if e.code == 403 else '')
    return str(e)[:70] if isinstance(e, ServiceDown) else type(e).__name__


def head_noun(query):
    """the thing's own name is the LAST word in English: 'Roman helmet' -> helmet, 'oil lamp' -> lamp"""
    t = tokens(query)
    return t[-1] if t else ''


PLACE_STOP = {'christian', 'church', 'east', 'eastern', 'west', 'western', 'north', 'south', 'world', 'empire', 'kingdom',
              'part', 'about', 'under', 'first', 'land', 'lands', 'countries', 'valley', 'shore', 'city', 'cities',
              'field', 'fields', 'mission', 'colonies', 'colony', 'through', 'their', 'seen', 'then', 'after', 'before'}
PLACE_ALIAS = {'greece': ('gree', 'helle', 'attic'), 'britain': ('brit', 'engl', 'scot'), 'england': ('engl', 'brit'),
               'france': ('fren', 'fran'), 'netherlands': ('dutc', 'nethe', 'flem'), 'germany': ('germ',), 'german': ('germ',),
               'spain': ('span',), 'italy': ('ital',), 'switzerland': ('swis',), 'scotland': ('scot',), 'ireland': ('iris',),
               'america': ('amer',), 'russia': ('russ',), 'judea': ('juda', 'jude', 'jewi', 'isra'), 'judah': ('juda', 'jude', 'isra'),
               'israel': ('isra', 'juda'), 'persia': ('pers', 'achae', 'iran'), 'babylon': ('baby', 'mesop'),
               'assyria': ('assy', 'mesop'), 'rome': ('roma',), 'canaan': ('cana', 'levan'), 'minor': ('anat',),
               'mesopotamia': ('mesop', 'baby', 'assy', 'sume'), 'europe': ('euro', 'fren', 'germ', 'ital', 'dutc', 'span')}


# Lands far from almost every period this channel draws. A record that NAMES one is kept last and marked, unless the
# era card's own "where" line names that land (the mission fields of the 1800s and 1900s do). Whole words only:
# "chin strap", "Tiberius", "kore" and "Incarnation" must not count.
FAR_LANDS = {'china', 'chinese', 'japan', 'japanese', 'korea', 'korean', 'india', 'indian', 'tibet', 'tibetan', 'nepal',
             'nepalese', 'thailand', 'thai', 'vietnam', 'vietnamese', 'khmer', 'cambodia', 'cambodian', 'java', 'javanese',
             'mongolia', 'mongolian', 'peru', 'peruvian', 'mexico', 'mexican', 'maya', 'mayan', 'aztec', 'inca', 'olmec',
             'moche', 'nasca', 'nazca', 'buddhist', 'buddha', 'hindu', 'jain', 'ming', 'qing', 'zhou', 'meiji'}


def place_prefixes(text):
    """short word starts that say 'this record is from the era's own lands' (Byzantium -> byzan, Egypt -> egyp)"""
    out = set()
    for w in tokens(text):
        out.update(PLACE_ALIAS.get(w, ()))
        if len(w) < 4 or w in PLACE_STOP or w in ('asia', 'minor', 'citie', 'colonie', 'countrie'): continue
        out.add(w[:5] if len(w) >= 6 else w[:4])
    return out


def far_lands(text):
    """the far lands that an era's own lands do NOT name"""
    own = set(tokens(text))
    far = {f for f in FAR_LANDS if not any(f[:4] == o[:4] for o in own if len(o) >= 4)}
    if any(o.startswith('amer') for o in own): far.discard('indian')            # "Plains Indian" is at home in America
    return far


def place_fit(r, place):
    """place = (near word starts, far whole words) from the era card, or (). '' when nothing can be said."""
    if not place: return ''
    near, far = place
    words = tokens(' '.join(str(r.get(k) or '') for k in ('culture', 'title', 'what')))
    if any(w.startswith(p) for w in words for p in near): return 'era place'
    if any(w in far for w in words): return 'OTHER PLACE'
    return ''


def licence_ok(lic_code, lic_short):
    """public domain or CC0 only; anything else (CC BY, CC BY-SA, fair use, unknown) is refused"""
    code = (lic_code or '').strip().lower()
    short = (lic_short or '').strip().lower()
    if code in ('cc0', 'pd') or code.startswith('pd-') or code.startswith('pd '):
        return True
    if short.startswith('cc0') or short.startswith('public domain') or short.startswith('pd-') or short == 'pd':
        return True
    return False


def years_overlap(a0, a1, b0, b1):
    if a0 is None and a1 is None: return None                      # the record gives no date
    a0 = a1 if a0 is None else a0; a1 = a0 if a1 is None else a1
    if a0 > a1: a0, a1 = a1, a0
    return not (a1 < b0 or a0 > b1)


def year_text(y):
    if y is None: return '?'
    return f'{-y} BC' if y < 0 else f'AD {y}'


def clean_dims(d):
    """keep sensible centimetre numbers only"""
    out = {}
    for k, v in (d or {}).items():
        try:
            f = float(v)
        except (TypeError, ValueError):
            continue
        if 0.05 <= f <= 5000: out[k] = round(f, 1)
    return out


# ------------------------------------------------------------------------------------------------ the four services
def search_met(query, want, y0, y1, log):
    q = urllib.parse.quote(query)
    extra = f'&dateBegin={y0}&dateEnd={y1}' if y0 is not None and y1 is not None else ''
    # the old address (.../v1/search) was retired on 2026-10-01 and now answers 410, so only v1.1 is asked.
    # An error here goes up to run(), which reports "did not answer" (never "0 records").
    d = get_json('https://collectionapi.metmuseum.org/public/collection/v1.1/search'
                 f'?hasImages=true&q={q}&limit={want * 3}&offset=0{extra}')
    ids = d.get('objectIDs') or []
    recs, refused = [], 0
    for oid in ids[: want * 3]:
        if len(recs) >= want: break
        try:
            o = get_json(f'https://collectionapi.metmuseum.org/public/collection/v1/objects/{int(oid)}')
        except Exception:
            refused += 1
            if refused >= 4 and not recs:
                raise ServiceDown('the search answered but the object records were refused')
            continue
        if not o.get('isPublicDomain') or not o.get('primaryImageSmall'): continue
        dims = {}
        for m in o.get('measurements') or []:
            em = m.get('elementMeasurements') or {}
            if (m.get('elementName') or '').lower() in ('overall', '') or not dims:
                dims = {'H': em.get('Height'), 'W': em.get('Width'), 'L': em.get('Length'), 'D': em.get('Depth'),
                        'Diam': em.get('Diameter')}
                if (m.get('elementName') or '').lower() == 'overall': break
        recs.append({
            'source': 'met', 'id': str(o.get('objectID')), 'title': o.get('title') or o.get('objectName') or '',
            'what': o.get('objectName') or '', 'date': o.get('objectDate') or '',
            'y0': o.get('objectBeginDate'), 'y1': o.get('objectEndDate'),
            'culture': ' · '.join(x for x in (o.get('culture'), o.get('period')) if x),
            'material': o.get('medium') or '', 'size_text': (o.get('dimensions') or '').replace('\r', '').replace('\n', '; '),
            'dims_cm': clean_dims(dims), 'museum': 'The Met', 'ref': o.get('accessionNumber') or '',
            'link': o.get('objectURL') or f'https://www.metmuseum.org/art/collection/search/{oid}',
            'licence': 'CC0 (The Met Open Access)', 'image': o.get('primaryImageSmall'),
            'hay': ' '.join(str(o.get(k) or '') for k in ('title', 'objectName', 'culture', 'period', 'medium')),
        })
        time.sleep(0.03)
    return recs


def search_aic(query, want, y0, y1, log):
    fields = ('id,title,date_display,date_start,date_end,place_of_origin,medium_display,dimensions,dimensions_detail,'
              'is_public_domain,image_id,artwork_type_title,main_reference_number,classification_title,style_title')
    url = ('https://api.artic.edu/api/v1/artworks/search?q=' + urllib.parse.quote(query) + f'&limit={min(want * 3, 90)}'
           '&fields=' + fields + '&query[term][is_public_domain]=true')
    d = get_json(url)                    # an error goes up to run(), which reports "did not answer" (never "0 records")
    iiif =((d.get('config') or {}).get('iiif_url') or 'https://www.artic.edu/iiif/2').rstrip('/')
    recs = []
    for o in d.get('data') or []:
        if not o.get('is_public_domain') or not o.get('image_id'): continue
        dd = (o.get('dimensions_detail') or [{}])[0] or {}
        recs.append({
            'source': 'aic', 'id': str(o.get('id')), 'title': o.get('title') or '', 'what': o.get('artwork_type_title') or '',
            'date': o.get('date_display') or '', 'y0': o.get('date_start'), 'y1': o.get('date_end'),
            'culture': ' · '.join(x for x in (o.get('place_of_origin'), o.get('style_title')) if x),
            'material': o.get('medium_display') or '', 'size_text': (o.get('dimensions') or '').replace('\n', '; '),
            'dims_cm': clean_dims({'H': dd.get('height'), 'W': dd.get('width'), 'D': dd.get('depth'), 'Diam': dd.get('diameter')}),
            'museum': 'Art Institute of Chicago', 'ref': o.get('main_reference_number') or '',
            'link': f"https://www.artic.edu/artworks/{o.get('id')}", 'licence': 'CC0 (AIC public domain)',
            'image': f"{iiif}/{o.get('image_id')}/full/843,/0/default.jpg",
            'hay': ' '.join(str(o.get(k) or '') for k in ('title', 'place_of_origin', 'medium_display', 'style_title')),
        })
    return recs[: want * 2]


def search_cma(query, want, y0, y1, log):
    url = ('https://openaccess-api.clevelandart.org/api/artworks/?q=' + urllib.parse.quote(query) +
           f'&cc0=1&has_image=1&limit={min(want * 3, 90)}')
    if y0 is not None and y1 is not None:
        url += f'&created_after={y0}&created_before={y1}'
    d = get_json(url)                    # an error goes up to run(), which reports "did not answer" (never "0 records")
    recs = []
    for o in d.get('data') or []:
        if (o.get('share_license_status') or '').upper() != 'CC0': continue
        img = ((o.get('images') or {}).get('web') or {}).get('url')
        if not img: continue
        ov = ((o.get('dimensions') or {}).get('overall') or {})
        m = lambda k: (ov.get(k) * 100 if isinstance(ov.get(k), (int, float)) else None)       # metres -> cm
        recs.append({
            'source': 'cma', 'id': str(o.get('id')), 'title': o.get('title') or '', 'what': o.get('type') or '',
            'date': o.get('creation_date') or '', 'y0': o.get('creation_date_earliest'), 'y1': o.get('creation_date_latest'),
            'culture': ' · '.join(o.get('culture') or []), 'material': o.get('technique') or '',
            'size_text': o.get('measurements') or '',
            'dims_cm': clean_dims({'H': m('height'), 'W': m('width'), 'L': m('length'), 'D': m('depth'), 'Diam': m('diameter')}),
            'museum': 'Cleveland Museum of Art', 'ref': o.get('accession_number') or '',
            'link': o.get('url') or '', 'licence': 'CC0 (CMA Open Access)', 'image': img,
            'hay': ' '.join([o.get('title') or '', ' '.join(o.get('culture') or []), o.get('technique') or '']),
        })
    return recs[: want * 2]


def search_commons(query, want, y0, y1, log):
    url = ('https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6'
           f'&gsrlimit={min(want * 4, 50)}&gsrsearch=' + urllib.parse.quote(query + ' filetype:bitmap') +
           '&prop=imageinfo&iiprop=url%7Cextmetadata%7Csize%7Cmime&iiurlwidth=640'
           '&iiextmetadatafilter=License%7CLicenseShortName%7CArtist%7CImageDescription%7CDateTimeOriginal%7CObjectName%7CCredit')
    d = None
    for k in range(4):
        try:
            d = get_json(url)
        except Exception as e:
            log(f'  commons search: {type(e).__name__}'); time.sleep(2); continue
        if 'error' in d:
            time.sleep(2.5 * (k + 1)); d = None; continue
        break
    if not d: raise ServiceDown('too busy, or it limits our requests')
    pages = sorted(((d.get('query') or {}).get('pages') or {}).values(), key=lambda p: p.get('index', 999))
    recs = []
    for p in pages:
        ii = (p.get('imageinfo') or [{}])[0]
        em = ii.get('extmetadata') or {}
        g = lambda k: strip_html((em.get(k) or {}).get('value', ''))
        if not licence_ok(g('License'), g('LicenseShortName')): continue
        if (ii.get('mime') or '') not in ('image/jpeg', 'image/png'): continue
        thumb = (ii.get('thumburl') or '').split('?')[0]
        if not thumb: continue
        when = re.sub(r'\s*date QS:.*$', '', g('DateTimeOriginal'))
        if re.search(r'\d\d:\d\d|\d{4}-\d\d-\d\d', when): when = ''     # the day the PHOTO was taken is not the object's date
        oy, oy1 = date_years(when)
        name = re.sub(r'^File:', '', p.get('title') or '')
        name = re.sub(r'\.(jpe?g|png)$', '', name, flags=re.I)
        desc = g('ImageDescription')
        recs.append({
            'source': 'commons', 'id': str(p.get('pageid')), 'title': name[:140], 'what': g('ObjectName')[:80],
            'date': when[:60], 'y0': oy, 'y1': oy1, 'culture': '', 'material': '',
            'size_text': '', 'dims_cm': {}, 'museum': 'Wikimedia Commons', 'ref': (g('Credit') or g('Artist'))[:80],
            'link': ii.get('descriptionurl') or '', 'licence': g('LicenseShortName') or g('License'),
            'image': thumb, 'note': desc[:300], 'hay': name + ' ' + desc,
        })
    return recs[: want * 2]


SEARCH = {'met': search_met, 'aic': search_aic, 'cma': search_cma, 'commons': search_commons}


# ------------------------------------------------------------------------------------------------ choosing
def choose(recs, queries, y0, y1, n, must=(), loose=False, any_date=False, floor=0.5, place=()):
    """score, filter by words and years, drop doubles, then take turns between the museums.
    A record must carry MORE than half of the words: "table lamp" is not an "oil lamp".
    It must also carry the thing's own name (the last word of one of the requests): a "Roman coin" is not a "Roman helmet".
    With an era, records from the era's own lands come first; others fill a quarter at most and are marked."""
    seen, kept, dropped = set(), [], {'words': 0, 'years': 0, 'double': 0}
    heads = {h for h in (head_noun(q) for q in queries) if h}
    for r in recs:
        key = (r['source'], r['id'])
        if key in seen: dropped['double'] += 1; continue
        seen.add(key)
        r['score'] = round(relevance(queries, r.get('hay', '')), 2)
        hay_t = set(tokens(r.get('hay', '')))
        if must and not all(any(t in hay_t for t in tokens(m)) for m in must): dropped['words'] += 1; continue
        if not loose and r['score'] <= floor: dropped['words'] += 1; continue
        if not loose and heads and not (hay_t & heads): dropped['words'] += 1; continue
        fit = None
        if y0 is not None and y1 is not None:
            fit = years_overlap(r.get('y0'), r.get('y1'), y0, y1)
            if fit is False and not any_date: dropped['years'] += 1; continue
        r['date_fit'] = {True: 'in range', False: 'OUT OF RANGE', None: 'date not given'}[fit] if y0 is not None else ''
        r['place_fit'] = place_fit(r, place)
        if r['place_fit'] == 'OTHER PLACE' and 'OTHER PLACE' not in (r.get('culture') or ''):
            r['culture'] = (r.get('culture') or '') + ' (OTHER PLACE?)'
        kept.append(r)
    out = []
    other = [r for r in kept if r.get('place_fit') == 'OTHER PLACE']
    home = [r for r in kept if r.get('place_fit') != 'OTHER PLACE']
    dated = [r for r in home if r.get('date_fit') != 'date not given']
    undated = [r for r in home if r.get('date_fit') == 'date not given']
    # when years are asked for, records that GIVE a date come first; photos with no date get a quarter of the board at most
    # (a full board of wrong things is worse than a short board of right ones)
    asked = y0 is not None and y1 is not None
    cap = min(len(undated), max(1, n // 4)) if asked else len(undated)
    for pool, room in ((dated, n - (cap if dated else 0)), (undated, cap if asked else n),
                       (other, min(len(other), max(1, n // 4)))):
        took = 0
        for lo, hi in ((0.99, 9), (0.74, 0.99), (-1, 0.74)):       # best matches first; inside a tier the museums take turns
            # inside one museum's list, records that name the era's own lands are taken first (the sort keeps the rest in order)
            by = {s: sorted([r for r in pool if r['source'] == s and lo < r['score'] <= hi],
                            key=lambda r: r.get('place_fit') != 'era place') for s in SOURCES}
            while len(out) < n and took < room and any(by.values()):
                for s in SOURCES:
                    if by[s] and len(out) < n and took < room: out.append(by[s].pop(0)); took += 1
    return out, dropped


def size_summary(recs):
    rows = []
    for k, label in (('H', 'height'), ('W', 'width'), ('L', 'length'), ('D', 'depth'), ('Diam', 'diameter')):
        vals = sorted(r['dims_cm'][k] for r in recs if r.get('dims_cm', {}).get(k))
        if len(vals) >= 3:
            rows.append((label, len(vals), vals[0], statistics.median(vals), vals[-1]))
    return rows


# ------------------------------------------------------------------------------------------------ pictures
def save_preview(data, path, side=480):
    """decode with Pillow and write OUR OWN small JPEG (the downloaded bytes are never kept or run)"""
    from PIL import Image
    im = Image.open(io.BytesIO(data)); im.load()
    if im.mode not in ('RGB', 'L'):
        bg = Image.new('RGB', im.size, (245, 242, 235))
        im = im.convert('RGBA'); bg.paste(im, mask=im.split()[-1]); im = bg
    im = im.convert('RGB'); im.thumbnail((side, side))
    im.save(path, 'JPEG', quality=86)
    return im.size


def font(size, bold=False):
    from PIL import ImageFont
    for name in (('arialbd.ttf', 'segoeuib.ttf', 'DejaVuSans-Bold.ttf') if bold else ('arial.ttf', 'segoeui.ttf', 'DejaVuSans.ttf')):
        for folder in ('C:/Windows/Fonts', '/usr/share/fonts/truetype/dejavu', ''):
            try:
                return ImageFont.truetype(os.path.join(folder, name) if folder else name, size)
            except Exception:
                continue
    return ImageFont.load_default()


def fit_text(draw, text, fnt, width):
    text = text or ''
    if draw.textlength(text, font=fnt) <= width: return text
    while text and draw.textlength(text + '…', font=fnt) > width: text = text[:-1]
    return text + '…'


def make_sheet(folder, title, recs, cols=4):
    from PIL import Image, ImageDraw
    cw, ih, cap_h, pad, head = 330, 300, 92, 14, 96
    rows = max(1, (len(recs) + cols - 1) // cols)
    W, H = pad + cols * (cw + pad), head + rows * (ih + cap_h + pad) + pad
    sheet = Image.new('RGB', (W, H), (250, 248, 243)); d = ImageDraw.Draw(sheet)
    f_h, f_s, f_b, f_c = font(30, True), font(17), font(17, True), font(15)
    d.text((pad, 14), fit_text(d, title, f_h, W - 2 * pad), fill=(27, 22, 17), font=f_h)
    d.text((pad, 56), 'Real objects, public domain or CC0 only. Numbers match board.md. Check every title and date by eye.',
           fill=(90, 80, 70), font=f_s)
    for i, r in enumerate(recs):
        x = pad + (i % cols) * (cw + pad); y = head + (i // cols) * (ih + cap_h + pad)
        d.rectangle([x, y, x + cw, y + ih], fill=(236, 232, 224))
        try:
            im = Image.open(os.path.join(folder, r['file'])).convert('RGB'); im.thumbnail((cw - 8, ih - 8))
            sheet.paste(im, (x + (cw - im.width) // 2, y + (ih - im.height) // 2))
        except Exception:
            d.text((x + 12, y + ih // 2), '(no picture)', fill=(150, 60, 50), font=f_s)
        d.rectangle([x, y, x + 58, y + 30], fill=(27, 22, 17)); d.text((x + 8, y + 5), r['n'], fill=(255, 217, 59), font=f_b)
        d.text((x, y + ih + 6), fit_text(d, r['title'], f_b, cw), fill=(27, 22, 17), font=f_b)
        line2 = ' · '.join(z for z in (r.get('date'), r.get('culture')) if z)
        d.text((x, y + ih + 30), fit_text(d, line2, f_c, cw), fill=(70, 60, 50), font=f_c)
        line3 = ' · '.join(z for z in (SOURCE_NAME[r['source']] + (' ' + r['ref'] if r['source'] != 'commons' and r.get('ref') else ''), r.get('licence')) if z)
        d.text((x, y + ih + 50), fit_text(d, line3, f_c, cw), fill=(70, 60, 50), font=f_c)
        dm = r.get('dims_cm') or {}
        if dm:
            d.text((x, y + ih + 70), fit_text(d, 'cm: ' + '  '.join(f'{k} {v:g}' for k, v in dm.items()), f_c, cw), fill=(158, 43, 34), font=f_c)
    out = os.path.join(folder, 'sheet.jpg'); sheet.save(out, 'JPEG', quality=88)
    return out


def write_board(folder, title, queries, y0, y1, era, recs, dropped, answered):
    sizes = size_summary(recs)
    md = [f'# Reference board: {title}', '']
    md.append(f'- Made: {time.strftime("%Y-%m-%d")} by `tools/ref_board.py`. Search words: ' + ' | '.join(f'"{q}"' for q in queries))
    if y0 is not None: md.append(f'- Years asked for: {year_text(y0)} to {year_text(y1)}' + (f' (era card `{era}`)' if era else ''))
    md.append(f'- Services that answered: {", ".join(SOURCE_NAME[s] for s in answered) or "none"}. '
              f'Left out: {dropped["words"]} for the words, {dropped["years"]} for the years, {dropped["double"]} doubles.')
    md.append('- Every picture is public domain or CC0. Previews are small copies for reference; they stay in `out/` and are never committed.')
    md.append('- Read it like this: what five records SHARE is the type; what differs is choice. Open the link before you rely on a record.')
    md += ['', '| # | Title | Date | Culture | Material | Size (museum) | Museum, number | Licence | Link |', '|---|---|---|---|---|---|---|---|---|']
    cell = lambda s: (s or '').replace('|', '/').replace('\n', ' ')[:110]
    for r in recs:
        md.append(f"| {r['n']} | {cell(r['title'])} | {cell(r['date'])}{' (' + r['date_fit'] + ')' if r.get('date_fit') and r['date_fit'] != 'in range' else ''} | {cell(r['culture'])} | "
                  f"{cell(r['material'])} | {cell(r['size_text'])} | {SOURCE_NAME[r['source']]} {cell(r['ref'])} | {cell(r['licence'])} | {r['link']} |")
    md += ['', '## Real sizes (cm), from the museums\' own measurements', '']
    if sizes:
        md += ['| Measure | Objects | Smallest | Middle | Largest |', '|---|---|---|---|---|']
        md += [f'| {a} | {n} | {lo:g} | {mid:g} | {hi:g} |' for a, n, lo, mid, hi in sizes]
        md += ['', 'Use the middle value on the object card. 400 rig units = 1 m, so 1 cm = 4 units.']
    else:
        md.append('Fewer than three records carry measurements. Read the Size column, or search with other words.')
    md += ['', '## For the object card (copy these lines)', '', 'RESTS ON:']
    md += [f"- {r['n']} {cell(r['title'])}, {cell(r['date']) or 'date not given'}, {SOURCE_NAME[r['source']]} {cell(r['ref'])}: {r['link']}" for r in recs]
    with open(os.path.join(folder, 'board.md'), 'w', encoding='utf-8', newline='\n') as f: f.write('\n'.join(md) + '\n')
    data = {'title': title, 'queries': queries, 'from': y0, 'to': y1, 'era': era, 'made': time.strftime('%Y-%m-%d'),
            'sizes_cm': [{'measure': a, 'objects': n, 'min': lo, 'median': mid, 'max': hi} for a, n, lo, mid, hi in sizes],
            'records': [{k: v for k, v in r.items() if k not in ('hay', 'image')} for r in recs]}
    with open(os.path.join(folder, 'board.json'), 'w', encoding='utf-8', newline='\n') as f: json.dump(data, f, indent=1, ensure_ascii=False)
    return sizes


def era_years(era):
    """years of an era card (tools/era_card.py), or None"""
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import era_card
        c = era_card.find_card(era)
        return (c['from'], c['to']) if c else None
    except Exception:
        return None


def era_place(era):
    """word starts for the lands of an era card (from its id, its name and its 'where' line), or ()"""
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import era_card
        c = era_card.find_card(era)
        if not c: return ()
        head = c.get('head') or {}
        text = ' '.join([str(era).replace('_', ' '), str(c.get('name') or ''), str(head.get('where') or '')])
        return place_prefixes(text), far_lands(text)
    except Exception:
        return ()


# ------------------------------------------------------------------------------------------------ run
def run(args):
    say = (lambda *a: None) if args.json else (lambda *a: print(*a))
    queries = [args.thing] + list(args.also or [])
    y0, y1, era = args.year_from, args.year_to, args.era
    if era and (y0 is None or y1 is None):
        ys = era_years(era)
        if not ys:
            print(f'ERA NOT FOUND: {era}. See: python tools/era_card.py list'); return 1
        y0, y1 = ys
    sources = [s for s in (args.sources.split(',') if args.sources else SOURCES) if s in SEARCH]
    per = max(6, args.n)
    recs, answered, down = [], [], {}
    for s in sources:
        got, err = [], ''
        for q in queries:
            try:
                got += SEARCH[s](q, per, y0, y1, say)
            except Exception as e:
                err = why_down(e)
        if err and not got:
            down[s] = err                                  # refused or too busy is NOT "it has no such object"
            say(f'{SOURCE_NAME[s]:28s} DID NOT ANSWER ({err}). The board will be thinner: run it again later.')
        else:
            say(f'{SOURCE_NAME[s]:28s} {len(got):3d} open-access records for the words')
        if got: answered.append(s)
        recs += got
    if not recs:
        if down:
            print('NO SERVICE ANSWERED (' + '; '.join(f'{SOURCE_NAME[s]}: {w}' for s, w in down.items()) +
                  '). Wait some minutes and run it again.'); return 1
        print('NO SERVICE GAVE A RECORD. Check the network, or try other words.'); return 1
    place = era_place(era) if era else ()
    chosen, dropped = choose(recs, queries, y0, y1, args.n, must=args.must or (), loose=args.loose, any_date=args.any_date,
                             place=place)
    if not chosen:
        print(f'NOTHING MATCHED ({dropped["words"]} left out for the words, {dropped["years"]} for the years). '
              f'Try --also "other words", --loose, wider years or --any-date.'); return 2
    slug = args.slug or slugify(args.thing + (f' {era}' if era else ''))
    folder = os.path.join(OUT_ROOT, slug); os.makedirs(folder, exist_ok=True)
    for f in os.listdir(folder):                                            # a fresh board each run
        if re.match(r'R\d\d_.*\.jpg$', f) or f in ('sheet.jpg', 'board.md', 'board.json'): os.remove(os.path.join(folder, f))
    final = []
    for r in chosen:
        n = f'R{len(final) + 1:02d}'
        name = f"{n}_{r['source']}_{re.sub(r'[^A-Za-z0-9]+', '', r['id'])[:16]}.jpg"
        try:
            save_preview(fetch(r['image']), os.path.join(folder, name))
        except Exception as e:
            say(f'  picture skipped ({type(e).__name__}): {r["title"][:50]}'); continue
        r['n'], r['file'] = n, name; final.append(r)
    if not final:
        print('RECORDS FOUND BUT NO PICTURE COULD BE READ.'); return 1
    title = args.thing + (f'  ({year_text(y0)} to {year_text(y1)})' if y0 is not None else '')
    sizes = write_board(folder, title, queries, y0, y1, era, final, dropped, answered)
    made = (f'python tools/ref_board.py "{args.thing}"' + ''.join(f' --also "{a}"' for a in (args.also or [])) +
            ''.join(f' --must "{m}"' for m in (args.must or [])) + (f' --era {era}' if era else '') +
            (f' --from {args.year_from} --to {args.year_to}' if args.year_from is not None and args.year_to is not None else '') +
            f' --n {args.n}' + (f' --sources {args.sources}' if args.sources else '') + (' --loose' if args.loose else '') +
            (' --any-date' if args.any_date else '') + (f' --slug {args.slug}' if args.slug else ''))
    with open(os.path.join(folder, 'board.md'), 'a', encoding='utf-8', newline='\n') as f:
        f.write(f'\n## Made with\n\n`{made}`\n')                 # so the same board can be made again from its own page
    if down:
        with open(os.path.join(folder, 'board.md'), 'a', encoding='utf-8', newline='\n') as f:
            f.write('\n## Services that did not answer this time\n\n' +
                    ''.join(f'- {SOURCE_NAME[s]}: {w}\n' for s, w in down.items()) +
                    '\nThe board may be thinner than it should be. Run it again later (not many boards at once).\n')
    sheet = make_sheet(folder, title, final)
    if args.json:
        print(json.dumps({'folder': folder, 'records': len(final), 'sheet': sheet, 'did_not_answer': sorted(down)}))
    else:
        print(f'\nBOARD: {len(final)} real objects from {len({r["source"] for r in final})} services -> {folder}')
        for r in final:
            print(f"  {r['n']} [{r['score']:.2f}] {r['title'][:54]:54s} {r['date'][:22]:22s} {SOURCE_NAME[r['source']]}")
        for a, n, lo, mid, hi in sizes:
            print(f'  real {a}: {lo:g} to {hi:g} cm, middle {mid:g} cm ({n} objects)')
        for s, w in down.items():
            print(f'  THINNER BOARD: {SOURCE_NAME[s]} did not answer ({w}). Run it again later.')
        print(f'  sheet: {sheet}\n  list:  {os.path.join(folder, "board.md")}')
    return 0


def list_boards():
    if not os.path.isdir(OUT_ROOT):
        print('no boards yet'); return 0
    for s in sorted(os.listdir(OUT_ROOT)):
        p = os.path.join(OUT_ROOT, s, 'board.json')
        if os.path.isfile(p):
            d = json.load(open(p, encoding='utf-8'))
            print(f"{s:44s} {len(d.get('records', [])):2d} objects  {d.get('made', '')}  {d.get('title', '')}")
    return 0


def self_test():
    import tempfile
    from PIL import Image
    ok = []
    def check(name, cond):
        ok.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name)
    check('slug is safe for a folder', slugify('Herodian oil-lamp (1st c.)!') == 'herodian-oil-lamp-1st-c')
    check('host: the four services pass', all(host_ok(u) for u in (
        'https://images.metmuseum.org/x.jpg', 'https://www.artic.edu/iiif/2/a/full/843,/0/default.jpg',
        'https://openaccess-cdn.clevelandart.org/a.jpg', 'https://upload.wikimedia.org/a.jpg')))
    check('host: any other host is refused', not host_ok('https://example.com/a.jpg') and not host_ok('https://metmuseum.org.evil.com/a.jpg'))
    check('host: plain http is refused', not host_ok('http://images.metmuseum.org/x.jpg'))
    check('licence: public domain and CC0 pass', licence_ok('pd', 'Public domain') and licence_ok('cc0', 'CC0') and licence_ok('', 'CC0 1.0'))
    check('licence: CC BY-SA, CC BY and unknown are refused (planted fault)',
          not licence_ok('cc-by-sa-4.0', 'CC BY-SA 4.0') and not licence_ok('cc-by-4.0', 'CC BY 4.0') and not licence_ok('', ''))
    check('words: plural and possessive fold', tokens("Roman helmets, the printer's presses") == ['roman', 'helmet', 'printer', 'press'])
    check('relevance: a lamp beats a table', relevance(['Herodian oil lamp'], 'Terracotta oil lamp Roman Herodian') == 1.0
          and relevance(['Herodian oil lamp'], 'Peacock table lamp America') < 0.5)
    check('years: overlap, no overlap, no date', years_overlap(-50, 70, -100, 100) is True and years_overlap(1830, 1900, -100, 200) is False
          and years_overlap(None, None, 0, 1) is None)
    check('year text', year_text(-586) == '586 BC' and year_text(325) == 'AD 325')
    check('sizes: nonsense numbers are dropped', clean_dims({'H': 9.53, 'W': 0, 'L': 'x', 'D': 99999}) == {'H': 9.5})
    recs = [
        {'source': 'met', 'id': '1', 'hay': 'Terracotta oil lamp Roman', 'y0': 1, 'y1': 100, 'dims_cm': {'L': 9.0}},
        {'source': 'met', 'id': '1', 'hay': 'Terracotta oil lamp Roman', 'y0': 1, 'y1': 100, 'dims_cm': {'L': 9.0}},
        {'source': 'met', 'id': '2', 'hay': 'Oil lamp American glass', 'y0': 1830, 'y1': 1900, 'dims_cm': {'L': 19.0}},
        {'source': 'cma', 'id': '3', 'hay': 'Peacock table lamp', 'y0': 50, 'y1': 60, 'dims_cm': {}},
        {'source': 'cma', 'id': '4', 'hay': 'Lamp with oil filling hole, Roman', 'y0': -20, 'y1': 60, 'dims_cm': {'L': 10.0}},
        {'source': 'commons', 'id': '5', 'hay': 'Herodian oil lamp Jerusalem', 'y0': None, 'y1': None, 'dims_cm': {'L': 8.5}},
    ]
    out, dropped = choose([dict(r) for r in recs], ['oil lamp'], -50, 150, 12)
    ids = [r['id'] for r in out]
    check('choose: the double, the wrong years and the wrong words are left out', sorted(ids) == ['1', '4', '5']
          and dropped == {'words': 1, 'years': 1, 'double': 1})
    check('choose: museums take turns, records with a date first', [r['source'] for r in out] == ['met', 'cma', 'commons'])
    many = [{'source': 'met', 'id': str(100 + i), 'hay': 'oil lamp', 'y0': 1, 'y1': 50, 'dims_cm': {}} for i in range(12)] + \
           [{'source': 'commons', 'id': str(200 + i), 'hay': 'oil lamp', 'y0': None, 'y1': None, 'dims_cm': {}} for i in range(12)]
    out2, _ = choose(many, ['oil lamp'], -50, 150, 12)
    check('choose: photos with no date get a quarter of the board at most when dated records fill it',
          sum(1 for r in out2 if r['source'] == 'commons') == 3 and len(out2) == 12)
    check('choose: --must refuses a record without the word', [r['id'] for r in choose([dict(r) for r in recs], ['oil lamp'], -50, 150, 12, must=['Herodian'])[0]] == ['5'])
    s = size_summary(out)
    check('sizes: summary needs three objects and gives the middle', s == [('length', 3, 8.5, 9.0, 10.0)])
    check('words: a date is not a word', tokens('16th-century printing press of 1568') == ['printing', 'press'])
    check('dates in words are read: centuries, BC, a plain year, nothing',
          date_years('3rd to early 4th century') == (200, 400) and date_years('18th to 17th century B.C.') == (-1800, -1600)
          and date_years('ca. 1568') == (1568, 1568) and date_years('586 BC') == (-586, -586) and date_years('') == (None, None))
    helm = [{'source': 'met', 'id': 'h1', 'hay': 'Bronze helmet Roman', 'y0': 1, 'y1': 100, 'dims_cm': {}},
            {'source': 'met', 'id': 'h2', 'hay': 'Roman coin of Tiberius, bronze', 'y0': 14, 'y1': 37, 'dims_cm': {}},
            {'source': 'aic', 'id': 'h3', 'hay': 'Portrait bust of a Roman man', 'y0': 50, 'y1': 90, 'dims_cm': {}}]
    out3, drop3 = choose([dict(r) for r in helm], ['Roman bronze helmet'], -50, 150, 12)
    check('choose: a Roman coin is not a Roman helmet: the thing\'s own name is needed (planted fault)',
          [r['id'] for r in out3] == ['h1'] and drop3['words'] == 2)
    check('choose: --loose keeps them again', len(choose([dict(r) for r in helm], ['Roman bronze helmet'], -50, 150, 12, loose=True)[0]) == 3)
    byz = 'byzantium Byzantium and the Christian East Constantinople, Asia Minor, Greece, Syria and Egypt'
    place = (place_prefixes(byz), far_lands(byz))
    cens = [{'source': 'aic', 'id': 'c1', 'hay': 'Tripod Censer', 'title': 'Tripod Censer', 'culture': 'China · Jin dynasty', 'y0': 1115, 'y1': 1234, 'dims_cm': {}},
            {'source': 'aic', 'id': 'c2', 'hay': 'Censer bronze', 'title': 'Censer', 'culture': 'Byzantine', 'y0': 500, 'y1': 700, 'dims_cm': {}},
            {'source': 'aic', 'id': 'c3', 'hay': 'Censer with chin strap chain', 'title': 'Censer with chin strap chain', 'culture': 'Coptic', 'y0': 500, 'y1': 700, 'dims_cm': {}}]
    out4, _ = choose([dict(r) for r in cens], ['censer'], 500, 1453, 12, place=place)
    check('era place: the era\'s own lands first, a far land last and marked, a neighbour unmarked (planted fault)',
          [r['id'] for r in out4] == ['c2', 'c3', 'c1'] and 'OTHER PLACE?' in out4[2]['culture']
          and 'OTHER PLACE' not in out4[0]['culture'] + out4[1]['culture'])
    check('era place: a mission-field card keeps its own far lands', 'china' not in far_lands('Britain, America, India and China')
          and 'japan' in far_lands('Britain, America, India and China'))
    import urllib.error as ue
    check('service: refused or too busy is told apart from "no such object"',
          'refused' in why_down(ue.HTTPError('u', 403, 'x', None, None)) and 'too many' in why_down(ue.HTTPError('u', 429, 'x', None, None))
          and why_down(ServiceDown('too busy')) == 'too busy')
    with tempfile.TemporaryDirectory() as tmp:
        buf = io.BytesIO(); Image.new('RGBA', (900, 600), (200, 120, 40, 255)).save(buf, 'PNG')
        w, h = save_preview(buf.getvalue(), os.path.join(tmp, 'R01_met_1.jpg'))
        check('preview: re-encoded small JPEG', (w, h) == (480, 320) and Image.open(os.path.join(tmp, 'R01_met_1.jpg')).format == 'JPEG')
        try:
            save_preview(b'MZ this is not a picture', os.path.join(tmp, 'bad.jpg')); bad = False
        except Exception:
            bad = True
        check('preview: a file that is not a picture is refused (planted fault)', bad and not os.path.exists(os.path.join(tmp, 'bad.jpg')))
        rs = [{'n': 'R01', 'file': 'R01_met_1.jpg', 'source': 'met', 'title': 'Terracotta oil lamp', 'date': '1st century', 'culture': 'Roman',
               'ref': '74.51', 'licence': 'CC0', 'dims_cm': {'L': 9.0}, 'material': 'Terracotta', 'size_text': 'L. 9 cm', 'link': 'https://x', 'id': '1'}]
        write_board(tmp, 'oil lamp', ['oil lamp'], -50, 150, None, rs, {'words': 0, 'years': 0, 'double': 0}, ['met'])
        sheet = make_sheet(tmp, 'oil lamp', rs)
        md = open(os.path.join(tmp, 'board.md'), encoding='utf-8').read()
        check('board: list, link and RESTS ON lines are written', '| R01 |' in md and 'RESTS ON:' in md and 'https://x' in md)
        check('board: contact sheet is written', os.path.getsize(sheet) > 5000)
    print(f'\n{sum(ok)} of {len(ok)} checks passed')
    return 0 if all(ok) else 1


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    ap = argparse.ArgumentParser(description='a board of real museum objects for one thing (public domain / CC0 only)')
    ap.add_argument('thing', nargs='?', help='what to look for, in plain words: "Herodian oil lamp"')
    ap.add_argument('--also', action='append', help='other words for the same thing (may be given several times)')
    ap.add_argument('--must', action='append', help='a word every record must carry')
    ap.add_argument('--era', help='an era card id (python tools/era_card.py list): its years are used')
    ap.add_argument('--from', dest='year_from', type=int, help='first year (BC is negative: -586)')
    ap.add_argument('--to', dest='year_to', type=int, help='last year')
    ap.add_argument('--n', type=int, default=12, help='how many objects on the board (default 12)')
    ap.add_argument('--sources', help='comma list from: met,aic,cma,commons (default: all four)')
    ap.add_argument('--loose', action='store_true', help='keep records that match fewer than half of the words')
    ap.add_argument('--any-date', action='store_true', help='keep records outside the years, marked OUT OF RANGE')
    ap.add_argument('--slug', help='folder name under out/refs/ (default: made from the words)')
    ap.add_argument('--json', action='store_true', help='print one line of JSON only')
    ap.add_argument('--list', action='store_true', help='list the boards already made')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if a.list: sys.exit(list_boards())
    if not a.thing:
        ap.print_help(); sys.exit(1)
    if (a.year_from is None) != (a.year_to is None):
        print('Give both --from and --to, or neither.'); sys.exit(1)
    sys.exit(run(a))


if __name__ == '__main__':
    main()
