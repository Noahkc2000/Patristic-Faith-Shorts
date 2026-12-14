#!/usr/bin/env python3
"""qa_claims.py — every fact in a script is sourced, graded and worded as strongly as the evidence allows (scholar-script skill).

Reads a script (plain .txt, one or more sentences per line, or a script.md with a table that has a "Narration" column)
and a CLAIM LEDGER (markdown table, see .claude/skills/scholar-script/references/CLAIM_LEDGER.md):

| # | script words | claim | source | tier | confidence | on screen | status |

  script words = a few EXACT words from the sentence the row covers (case-insensitive), so rows survive re-numbering
  tier         = 1 Scripture · 2 primary ancient source / original-language text · 3 standard scholarship / reference work
                 · 4 reputable popular source · 5 unsourced (never allowed)
  confidence   = certain · strong · debated · tradition · inference · hypothetical
  status       = checked (anything else = still open)

Checks: every sentence with a factual marker (a number, a date, a quote verb, an original-language word, an absolute
word, a Bible book) is covered by a ledger row · tiers are strong enough for the confidence · "debated" sentences are
hedged in the wording, "tradition" sentences say it is tradition · absolute words (never, only, every, first…) only on
certain/strong rows from tier 1–2 · every verse reference in the script/on-screen text is in the ledger · no open rows.

Usage:
  python3 tools/qa_claims.py docs/forgive/script.md docs/forgive/claims.md
  python3 tools/qa_claims.py voiceover/scripts/forgive.txt docs/forgive/claims.md --sources   # + pinned-comment source list
Exit code 1 on any FAIL. Score = 100 − 12 per FAIL − 3 per WARN (aim: 100, never below 90).
"""
import argparse
import re
import sys

BOOKS = ('Genesis Exodus Leviticus Numbers Deuteronomy Joshua Judges Ruth Samuel Kings Chronicles Ezra Nehemiah Esther Job '
         'Psalm Psalms Proverbs Ecclesiastes Song Isaiah Jeremiah Lamentations Ezekiel Daniel Hosea Joel Amos Obadiah Jonah '
         'Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi Matthew Mark Luke John Acts Romans Corinthians Galatians '
         'Ephesians Philippians Colossians Thessalonians Timothy Titus Philemon Hebrews James Peter Jude Revelation '
         'Tobit Judith Maccabees Sirach Wisdom Baruch').split()
NUM_WORDS = r'\b(two|three|four|five|six|seven|eight|nine|ten|twelve|forty|hundred|thousand|million|billion|twice|thrice|times|years?|centur(y|ies)|decades?|days?|hours?)\b'
QUOTE_VERBS = r'\b(says?|said|told|tells|wrote|writes|called|calls|records?|reports?|commands?|promised?)\b'
LANG = r'\b(greek|hebrew|aramaic|latin|septuagint|literally|the word|original)\b'
ABSOLUTE = r'\b(never|always|only|every|everyone|no one|nobody|not one|all of|first|last|zero|proves?|impossible|nothing)\b'
HEDGE = r'\b(may|might|many|some|likely|probably|perhaps|scholars?|could|possibly|seems?|most|think|suggests?|one reading)\b'
TRAD = r'\b(tradition|early christians|legend|said to|according to|remembered|believed|the church fathers?|icons?)\b'
REF = re.compile(r'\b((?:[123]\s)?(?:' + '|'.join(BOOKS) + r'))\.?\s+(\d+)(?::(\d+)(?:[–-]\d+)?)?', re.I)
TIER_OK = {'certain': 2, 'strong': 3, 'debated': 4, 'tradition': 4, 'inference': 4, 'hypothetical': 5}


def read_script(path):
    """Return (sentences, extra_text). extra_text = other table columns (on-screen labels) for verse-reference checks."""
    text = open(path, encoding='utf-8').read()
    narr, extra, plain = [], [], []
    header = None
    for line in text.splitlines():
        s = line.strip()
        if s.startswith('|'):
            c = [x.strip() for x in s.strip('|').split('|')]
            low = [x.lower() for x in c]
            if header is None and any('narration' in x for x in low):
                header = low
                continue
            if header and not set(''.join(c)) <= set('-: '):
                row = dict(zip(header, c))
                key = next(k for k in header if 'narration' in k)
                narr.append(row.get(key, ''))
                extra.append(' '.join(v for k, v in row.items() if k != key))
            continue
        if header is None and s and not s.startswith('#'):
            plain.append(s)
    if header is None:
        narr = [] if path.endswith('.md') else plain  # a .md is read only through its "Narration" table column
    sents = []
    for chunk in narr:
        chunk = re.sub(r'\([^)]*\)', '', chunk).strip()
        for sent in re.split(r'(?<=[.?!])(?<!\.\.\.)(?<!\bSt\.)\s+(?=[A-Z"“])', chunk):
            if len(sent.strip()) > 1:
                sents.append(sent.strip())
    return sents, '\n'.join(extra)


def read_ledger(path):
    rows, header = [], None
    for line in open(path, encoding='utf-8'):
        s = line.strip()
        if not s.startswith('|'):
            continue
        c = [x.strip() for x in s.strip('|').split('|')]
        if header is None:
            if any('script words' in x.lower() for x in c):
                header = [x.lower() for x in c]
            continue
        if set(''.join(c)) <= set('-: '):
            continue
        r = dict(zip(header, c))
        r['words'] = r.get('script words', '').strip('"“”\'').lower()
        try:
            r['tier_n'] = int(re.sub(r'\D', '', r.get('tier', '')) or 9)
        except ValueError:
            r['tier_n'] = 9
        r['conf'] = r.get('confidence', '').lower().split()[0] if r.get('confidence') else ''
        rows.append(r)
    return rows


def markers(sent):
    s = sent.lower()
    m = []
    if re.search(r'\d', s) or re.search(NUM_WORDS, s):
        m.append('number/time')
    if re.search(QUOTE_VERBS, s):
        m.append('quote')
    if re.search(LANG, s):
        m.append('language')
    if re.search(ABSOLUTE, s):
        m.append('absolute')
    if any(re.search(r'\b' + b.lower() + r'\b', s) for b in BOOKS if b not in ('Mark', 'John', 'James', 'Peter', 'Song', 'Wisdom', 'Job', 'Acts', 'Numbers')):
        m.append('book')
    return m


def norm(s):
    return re.sub(r'[^a-z0-9 ]', '', re.sub(r'\s+', ' ', s.lower().replace('…', ' ').replace('...', ' ')))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('script')
    ap.add_argument('ledger')
    ap.add_argument('--sources', action='store_true', help='print a pinned-comment source list from the ledger')
    a = ap.parse_args()
    sents, extra = read_script(a.script)
    rows = read_ledger(a.ledger)
    out = []
    if not sents:
        sys.exit('no narration found in ' + a.script)
    if not rows:
        out.append(('FAIL', 'the ledger has no rows (header must contain "script words")'))
    nsents = [norm(x) for x in sents]
    covered = {}
    for r in rows:
        w = norm(r['words'])
        hits = [i for i, s in enumerate(nsents) if w and w in s]
        if not hits:
            out.append(('FAIL', f'ledger row "{r["words"]}" matches no sentence in the script (re-copy the exact words)'))
        for i in hits:
            covered.setdefault(i, []).append(r)
        st = r.get('status', '').lower()
        if st != 'checked':
            out.append(('FAIL', f'"{r["words"]}": status is "{st or "empty"}" — check it, then write "checked"'))
        if r['conf'] not in TIER_OK:
            out.append(('FAIL', f'"{r["words"]}": confidence "{r.get("confidence")}" must be one of {", ".join(TIER_OK)}'))
            continue
        if r['tier_n'] >= 5 and r['conf'] != 'hypothetical':
            out.append(('FAIL', f'"{r["words"]}": tier 5 (unsourced) cannot go in a video'))
        elif r['tier_n'] > TIER_OK[r['conf']]:
            out.append(('FAIL', f'"{r["words"]}": "{r["conf"]}" needs tier ≤ {TIER_OK[r["conf"]]} (has {r["tier_n"]}) — '
                                'find a stronger source or soften the wording'))
        if r['conf'] not in ('hypothetical',) and not r.get('source', '').strip(' –-'):
            out.append(('FAIL', f'"{r["words"]}": no source written'))
        if r['conf'] == 'inference' and not r.get('on screen', '').strip(' –-'):
            out.append(('WARN', f'"{r["words"]}": an inference — SHOW the reasoning on screen (fill "on screen")'))
    for i, s in enumerate(sents):
        m = markers(s)
        rs = covered.get(i, [])
        low = s.lower()
        if m and not rs:
            lvl = 'FAIL' if set(m) & {'number/time', 'quote', 'language', 'book'} else 'WARN'
            out.append((lvl, f'sentence {i + 1} has a factual marker ({", ".join(m)}) but no ledger row: "{s}"'))
            continue
        for r in rs:
            if r['conf'] == 'debated' and not re.search(HEDGE, low):
                out.append(('FAIL', f'sentence {i + 1} is DEBATED in the ledger but worded as settled: "{s}" '
                                    '(add "many think", "may", "likely", or name who says it)'))
            if r['conf'] == 'tradition' and not re.search(TRAD, low):
                out.append(('FAIL', f'sentence {i + 1} is TRADITION but not worded as tradition: "{s}"'))
        if 'absolute' in m and rs and not any(r['conf'] in ('certain', 'strong', 'hypothetical') and r['tier_n'] <= 2
                                              or r['conf'] == 'hypothetical' for r in rs):
            out.append(('WARN', f'sentence {i + 1} uses an absolute word but its source is weaker than tier 2: "{s}"'))
    ledger_text = ' '.join(r.get('source', '') + ' ' + r.get('on screen', '') for r in rows).lower()
    for mt in REF.finditer(extra + '\n' + '\n'.join(sents)):
        ref = mt.group(0)
        if not re.search(r'\d+:\d+', ref):
            continue
        key = re.sub(r'\s+', ' ', ref.lower().replace('.', ''))
        if key.split(':')[0] not in ledger_text:
            out.append(('FAIL', f'verse reference "{ref}" on screen/in the script is not in the ledger'))
    fails = sum(1 for l, _ in out if l == 'FAIL')
    warns = sum(1 for l, _ in out if l == 'WARN')
    score = max(0, 100 - 12 * fails - 3 * warns)
    print(f'qa_claims: {len(sents)} sentences · {len(rows)} ledger rows · {len(covered)} sentences covered')
    for lvl, msg in out:
        print(f'  [{lvl}] {msg}')
    print(f'SCORE {score}/100 — {"PASS" if not fails else "FAIL"}')
    if a.sources:
        refs = []
        for r in rows:
            if r['tier_n'] == 1 and r.get('source'):
                for part in re.split(r'[;+]', re.sub(r'\([^)]*\)', '', r['source'])):
                    part = part.strip()
                    if part and part not in refs:
                        refs.append(part)
        scripture = refs
        others = [r['source'] for r in rows if 2 <= r['tier_n'] <= 4 and r.get('source')]
        seen = []
        for o in others:
            if o not in seen:
                seen.append(o)
        print('\n--- pinned comment: sources ---')
        if scripture:
            print('Scripture: ' + '; '.join(scripture))
        for o in seen:
            print('• ' + o)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
