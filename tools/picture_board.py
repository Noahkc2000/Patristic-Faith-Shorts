#!/usr/bin/env python3
"""PICTURE BOARD (Ultra T27): one picture for every line of the script, chosen WITH the script, then checked.

  python tools/picture_board.py template <script.txt> > docs/<video>/board.json     (then fill it in)
  python tools/picture_board.py check    docs/<video>/board.json [--say]
  python tools/picture_board.py check    docs/<video>/animatic.json [--say]      (an animatic IS a board: each shot's
        `device` is its rung and `shows` is its picture; a shot's description also names the background, so the
        one-second test is looser there: WARN over 30 words)

Each row: the line, the RUNG of the picture ladder it uses, the picture in a few plain words, what is on screen.
The ladder (.claude/skills/shot-design/references/VISUAL_STORYTELLING.md):
  literal     the thing the line names, as it is
  evidence    the proof itself on screen: a verse, a ledger, a date, a map, a document
  example     one concrete case that stands for the general claim
  comparison  two things side by side, or one thing against a known size
  time        time made visible: a counter, a calendar, a shadow moving, a line of years
  metaphor    a picture that is LIKE the idea (said or plainly shown to be a likeness)
  symbol      one object that carries the idea and comes back

Checks (a FAIL stops it):
  PICTURE   every line has a picture                                                           FAIL
  ONE       the picture can be said in 14 words or fewer (the one-second test)                 FAIL over 20, WARN over 14
  NOUN      a person or thing NAMED in the line is in the picture (or the row says why not)    WARN
  LADDER    four rungs or more are used in the video                                           FAIL under 3, WARN under 4
  LITERAL   at least three pictures are not literal                                            FAIL
  SAME      no rung fills more than 60 % of the lines; no two neighbours are the same picture  WARN / FAIL
  PROOF     an evidence picture is on screen by 7 s                                            WARN
  HOLY      a metaphor or symbol never stands IN for a holy person's face or body              FAIL when `holy_standin` is true
  KNOWN     a symbol a first-time viewer would not know has `explained: true`                  WARN
Score out of 100; pass = 85 or more and no FAIL."""
import json, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
RUNGS = ['literal', 'evidence', 'example', 'comparison', 'time', 'metaphor', 'symbol']
SMALL = set('the a an of to in and is it he she they was that this for not but with you your our his her him them from are were be been have has had what who how why when just only even so then me my we us'.split())

def sentences(text):
    raw = re.sub(r'\s+', ' ', text).strip()
    parts = re.findall(r'[^.!?…]+(?:[.!?…]+["”’\']?|$)', raw)
    return [s.strip() for s in parts if s.strip() and re.search(r'[A-Za-z0-9]', s)]

def words(s): return re.findall(r"[A-Za-z0-9’'\-]+", s or '')

def named(line, all_mid_caps):
    ws = words(line)
    return [w for i, w in enumerate(ws) if w[:1].isupper() and (i > 0 or w in all_mid_caps) and w.lower() not in SMALL and w.lower() not in ('i',)]

def cmd_template(path, wpm=157.0):
    sents = sentences(open(path, encoding='utf-8').read()); t = 0.15; rows = []
    for i, s in enumerate(sents):
        rows.append({'i': i + 1, 't': round(t, 1), 'line': s, 'rung': '', 'picture': '', 'on_screen': '', 'why_this': ''})
        t += len(words(s)) * 60.0 / wpm + (0.55 if '...' in s or '…' in s else 0)
    print(json.dumps({'_how': 'rung = one of ' + ', '.join(RUNGS) + '. picture = what the viewer SEES, in 14 words or fewer. on_screen = who and what. '
                      'why_this = one short reason (needed when the picture is not literal). Lines said over ONE picture may share it: give the later row "same_as": <row number>.',
                      'script': path, 'rows': rows}, indent=1, ensure_ascii=False))

def cmd_check(path, say):
    B = json.load(open(path, encoding='utf-8')); rows = B.get('rows', []); animatic = 'shots' in B
    if animatic:      # the shot list of tools/make_animatic.ts: one row a shot
        rows = [{'i': i + 1, 't': sh.get('t', sh.get('at', 0 if i == 0 else 99 if i > 4 else 5)), 'line': str(sh.get('from') or '').split('#')[0], 'rung': sh.get('device', ''), 'picture': sh.get('shows', ''),
                 'on_screen': ' '.join([str(sh.get('subject', ''))] + [str(x) for x in (sh.get('text') or [])] + [str(a) for a in (sh.get('actors') or {})]),
                 'why_this': sh.get('feel', '') or sh.get('why', ''), 'known': True, 'noun_ok': True} for i, sh in enumerate(B['shots'])]
    lim_fail, lim_warn = (60, 30) if animatic else (20, 14)
    fails, warns = [], []
    mid = set(w for r in rows for w in words(r.get('line', ''))[1:] if w[:1].isupper())
    own = [r for r in rows if not r.get('same_as')]
    for r in rows:
        if r.get('same_as'):
            if not any(x.get('i') == r['same_as'] for x in rows): fails.append(f"PICTURE  row {r['i']} says it shares row {r['same_as']}, which is not there")
            continue
        pic = (r.get('picture') or '').strip()
        if not pic: fails.append(f"PICTURE  row {r['i']} has no picture: \"{r.get('line', '')[:60]}\""); continue
        if r.get('rung') not in RUNGS: fails.append(f"PICTURE  row {r['i']} has no rung of the ladder (one of: {', '.join(RUNGS)})")
        n = len(words(pic))
        if n > lim_fail: fails.append(f"ONE      row {r['i']}: the picture takes {n} words to say, so it is more than one picture: \"{pic[:70]}\"")
        elif n > lim_warn: warns.append(f"ONE      row {r['i']}: the picture takes {n} words to say (aim for {lim_warn} or fewer)")
        seen = ' '.join([pic, r.get('on_screen', '')]).lower()
        miss = [w for w in named(r.get('line', ''), mid) if w.lower() not in seen and w.lower().rstrip('s') not in seen]
        if miss and not r.get('noun_ok'): warns.append(f"NOUN     row {r['i']} names {', '.join(sorted(set(miss)))} but the picture does not show it (or set \"noun_ok\": \"why\")")
        if r.get('rung') in ('metaphor', 'symbol') and r.get('holy_standin'): fails.append(f"HOLY     row {r['i']}: a {r['rung']} stands in for a holy person. Show the person, as the icons do, and put the {r['rung']} beside them")
        if r.get('rung') == 'symbol' and not r.get('explained') and not r.get('known'): warns.append(f"KNOWN    row {r['i']}: would a first-time viewer know this symbol in one second? Set \"known\": true or \"explained\": true")
        if r.get('rung') not in ('literal', '') and not (r.get('why_this') or '').strip(): warns.append(f"PICTURE  row {r['i']}: a picture that is not literal needs its one-line reason (why_this)")
    used = [r.get('rung') for r in own if r.get('rung') in RUNGS]; kinds = sorted(set(used))
    if len(kinds) < 3: fails.append(f"LADDER   only {len(kinds)} rung(s) of the ladder used ({', '.join(kinds) or 'none'}): a video of one kind of picture is a slide show")
    elif len(kinds) < 4: warns.append(f"LADDER   {len(kinds)} rungs used ({', '.join(kinds)}); four or more reads as a made film")
    nonlit = sum(1 for u in used if u != 'literal')
    if nonlit < 3: fails.append(f"LITERAL  only {nonlit} picture(s) are not literal; the rule is three or more")
    for k in kinds:
        share = used.count(k) / max(1, len(used))
        if share > 0.6: warns.append(f"SAME     {share * 100:.0f} % of the pictures are '{k}'")
    for a, b in zip(own, own[1:]):
        if (a.get('picture') or '').strip() and (a.get('picture') or '').strip().lower() == (b.get('picture') or '').strip().lower(): fails.append(f"SAME     rows {a['i']} and {b['i']} are the same picture (use \"same_as\" if the picture is meant to hold)")
    ev = [r for r in own if r.get('rung') == 'evidence']
    if ev and not animatic and min(r.get('t', 99) for r in ev) > 7: warns.append(f"PROOF    the first proof picture comes at {min(r.get('t', 99) for r in ev):.0f} s; the first proof belongs inside the first 7 s")
    if not ev: warns.append('PROOF    no evidence picture at all: a claim with no proof on screen asks to be believed')
    score = max(0, 100 - 12 * len(fails) - 3 * len(warns))
    if say:
        for r in rows: print(f"  {r['i']:2d} {r.get('t', 0):5.1f}s  {('= row ' + str(r['same_as'])) if r.get('same_as') else (r.get('rung') or '?'):11s} {(r.get('picture') or '')[:64]:64s} | {r.get('line', '')[:50]}")
    for x in fails: print('FAIL  ' + x)
    for x in warns: print('WARN  ' + x)
    ok = not fails and score >= 85
    print(f"PICTURE BOARD: {'PASS' if ok else 'FAIL'}  score {score}/100 · {len(own)} pictures for {len(rows)} lines · rungs: {', '.join(f'{k} {used.count(k)}' for k in kinds)} · {nonlit} not literal")
    return 0 if ok else 1

if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ('template', 'check'): print(__doc__); sys.exit(2)
    if a[0] == 'template': cmd_template(a[1])
    else: sys.exit(cmd_check(a[1], '--say' in a))
