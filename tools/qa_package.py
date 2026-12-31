#!/usr/bin/env python3
"""UPLOAD-PACK CHECK — reads docs/<video>/youtube.md and checks the packaging against the channel's rules
(skill channel-growth, references/PACKAGING_CHECKLIST.md; YouTube rules: variation-engine/references/YOUTUBE_RULES.md).

  python tools/qa_package.py docs/christmas/youtube.md     (or --all for every docs/*/youtube.md)

Checks (FAIL = fix before upload, WARN = look at it):
  T1 a title is marked (first **bold** line under a "## Title" heading)          FAIL if none
  T2 title ≤ 50 characters (Shorts shelves cut longer ones; ≤ 70 hard limit here)  WARN > 50, FAIL > 70
  T3 honest wording: no clickbait words, no ALL-CAPS words, no "!!", no emoji       FAIL
  T4 searchable: a question or a plain topic phrase (≥ 1 word of 5+ letters that isn't filler) WARN
  K1 thumbnail text ≤ 3 words and not a copy of the title (it should ADD a question) WARN
  K2 the thumbnail's own check (python tools/thumb_lab.py --check <png> --name <video>, kept in docs/<video>/thumb_check.json):
     FAIL when the picture on disk failed it · WARN when the pack names a thumbnail and no check was written, when the picture
     changed after the check or is gone, or when the checked words are not among the words this pack names
  D1 description: ≤ 3 sentences before the sources line; a "Sources:" line; 3 hashtags with #Shorts first   WARN
  P1 pinned comment section with a question ("?") and sources                      WARN
  A1 "Altered or synthetic content" ticked (AI voice / AI music)                     FAIL if not mentioned
  S1 series / playlist named (Shorts series & playlist on upload)                    WARN
  R1 related video named (the link under a Short)                                     WARN
Exit code 1 when any FAIL."""
import glob, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
for _s in (sys.stdout, sys.stderr):                       # the packs hold arrows and dashes: never crash on a Windows console
    try: _s.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass

CLICKBAIT = ['shocking', "won't believe", 'wont believe', 'gone wrong', 'exposed', 'destroyed', 'insane', 'must watch',
             'you need to see', 'secret they', "they don't want", 'banned', 'leaked', 'no one is talking', '100%', 'proof']
FILLER = {'about', 'there', 'their', 'which', 'would', 'could', 'should', 'these', 'those', 'where', 'really'}


def section(md, name):
    """a '## Name' section, or a '**Name**' / '**Name:** …' block (older packs use both styles)"""
    m = re.search(rf'^##\s*{name}[^\n]*\n(.*?)(?=^##\s|\Z)', md, re.S | re.M | re.I)
    if m: return m.group(1)
    m = re.search(rf'^\*\*{name}:?\*\*:?(.*?)(?=^\*\*[A-Z][^*\n]*\*\*|^##\s|\Z)', md, re.S | re.M | re.I)
    return m.group(1) if m else ''


def thumb_row(path, ksec, add):
    """K2: is there a thumbnail check for this video, is it for the picture on disk, did it pass, and for which words?"""
    try: from thumb import evidence as EV, story as ST
    except Exception as e:
        add('WARN', 'K2', f'the thumbnail check could not be read (tools/thumb is missing: {e})'); return
    folder = os.path.dirname(os.path.abspath(path)); video = os.path.basename(folder); root = os.path.dirname(os.path.dirname(folder))
    st = EV.state(root, video)
    if st['state'] == 'MISSING':
        if ksec.strip(): add('WARN', 'K2', f'the pack names a thumbnail but it was never checked: python tools/thumb_lab.py --check <png> --name {video}')
        return
    if st['state'] in ('STALE', 'NOFILE'):
        add('WARN', 'K2', f"the thumbnail check is out of date: {st['why']}"); return
    if st['verdict'] != 'PASS':
        add('FAIL', 'K2', f"the thumbnail on disk FAILED its check ({st['fails']} FAIL, {st['file']}): python tools/thumb_lab.py --check {st['file']} --name {video}"); return
    key = lambda t: re.sub(r'[^A-Z0-9]', '', (t or '').upper())
    named = [key(x) for x in ST.pack_thumb_ideas(root, video)] + [key(ST.pack_thumb_words(root, video))]   # the pick itself: a full question of five words is cut in two by the ideas reader
    if st['words'] and named and key(st['words']) not in named:
        add('WARN', 'K2', f"the checked thumbnail says \"{st['words']}\" but this pack's Thumbnail section does not name those words: which is right?")


def check(path):
    md = open(path, encoding='utf-8').read()
    res = []
    add = lambda lvl, code, msg: res.append((lvl, code, msg))
    tsec = section(md, 'Title')
    tm = re.search(r'\*\*(.+?)\*\*', tsec)
    title = tm.group(1).strip() if tm else ''
    if not title:   # plain first line / first numbered option
        first = next((l.strip() for l in tsec.splitlines() if l.strip() and not l.strip().startswith('(')), '')
        title = re.sub(r'^\d+\.\s*', '', first).split(' ← ')[0].strip()
    if not title:
        add('FAIL', 'T1', 'no title found under "## Title" / "**Title:**"')
    else:
        n = len(title)
        if n > 70: add('FAIL', 'T2', f'title {n} chars (> 70): "{title}"')
        elif n > 50: add('WARN', 'T2', f'title {n} chars (> 50 gets cut on the Shorts shelf): "{title}"')
        low = title.lower()
        bad = [w for w in CLICKBAIT if w in low]
        caps = [w for w in re.findall(r"[A-Za-z']+", title) if len(w) > 3 and w.isupper()]
        if bad or caps or '!!' in title or re.search(r'[\U0001F300-\U0001FAFF]', title):
            add('FAIL', 'T3', f'clickbait signal in title: {bad + caps}')
        words = [w for w in re.findall(r"[a-z']+", low) if len(w) >= 5 and w not in FILLER]
        if not ('?' in title or words):
            add('WARN', 'T4', 'title has no searchable topic word — say the thing people type ("hell", "Christmas", "Mark 3")')
    ksec = section(md, 'Thumbnail')
    km = re.findall(r'"([^"]+)"|·\s*([A-Z][A-Z \'/.?!,0-9]+)$', ksec, re.M)
    texts = [x or y for x, y in km if (x or y) and (x or y).upper() == (x or y)]
    if texts:
        t = texts[0]
        n = len(re.findall(r"[A-Za-z0-9']+", t))
        if n > 3: add('WARN', 'K1', f'thumbnail text {n} words (≤ 3): "{t}"')
        if title and set(re.findall(r"[a-z']+", t.lower())) <= set(re.findall(r"[a-z']+", title.lower())):
            add('WARN', 'K1', f'thumbnail text "{t}" only repeats the title — make it add a question')
    thumb_row(path, ksec, add)
    dsec = section(md, 'Description')
    if dsec:
        body = dsec.split('Sources:')[0]
        body = re.sub(r'^UPLOAD:.*$', '', body, flags=re.M)
        sents = [s for s in re.split(r'(?<=[.?!])\s+', body.strip()) if len(s.split()) > 2]
        if len(sents) > 3: add('WARN', 'D1', f'description has {len(sents)} sentences before the sources (house rule 1–2)')
        if 'Sources:' not in dsec: add('WARN', 'D1', 'description has no "Sources:" line')
        tags = re.findall(r'#\w+', dsec)
        if len(tags) != 3 or (tags and tags[0].lower() != '#shorts'):
            add('WARN', 'D1', f'hashtags {tags} (want 3, #Shorts first)')
    else:
        add('WARN', 'D1', 'no "## Description" section')
    psec = section(md, 'Pinned comment')
    if not psec: add('WARN', 'P1', 'no "## Pinned comment" section')
    else:
        if '?' not in psec: add('WARN', 'P1', 'pinned comment has no question for viewers')
        if not re.search(r'[Ss]ources|\d+:\d+', psec): add('WARN', 'P1', 'pinned comment has no sources')
    if not re.search(r'altered or synthetic', md, re.I):
        add('FAIL', 'A1', 'no "Altered or synthetic content: Yes" line (AI narrator / AI music must be disclosed)')
    if not re.search(r'\bseries\b|\bplaylist\b', md, re.I):
        add('WARN', 'S1', 'no series / playlist named (add the video to its Shorts series + playlist)')
    if not re.search(r'related video', md, re.I):
        add('WARN', 'R1', 'no related video named (the link under the Short → the best long video or a same-topic Short)')
    return title, res


paths = sorted(glob.glob('docs/*/youtube.md')) if '--all' in sys.argv else [p for p in sys.argv[1:] if not p.startswith('--')]
if not paths: sys.exit(__doc__)
fails = 0
for p in paths:
    title, res = check(p)
    f = sum(1 for r in res if r[0] == 'FAIL'); w = len(res) - f; fails += f
    print(f'{p}: "{title}" — {"PASS" if not res else f"{f} FAIL, {w} WARN"}')
    for lvl, code, msg in res:
        print(f'   {lvl} {code} {msg}')
sys.exit(1 if fails else 0)
