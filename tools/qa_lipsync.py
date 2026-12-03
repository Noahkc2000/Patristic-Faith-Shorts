#!/usr/bin/env python3
"""Lip-sync check (section H3): lists every character whose mouth moves in each shot and checks it matches who is speaking.
Rules: the narrator's lines move only the MONK's mouth; the quote "No one is good but God alone" moves only CHRIST's mouth;
everyone else's mouth stays closed; the old generic `talking` flapping is not allowed.
Usage: python3 tools/qa_lipsync.py src/moral/MoralV2Scenes.tsx"""
import re, sys
src = open(sys.argv[1]).read()
blocks = re.split(r'\n(?:export )?const (S\w+|Triptych|doge)\b', src)
ok = True
print('H3 lip sync — shot: characters with moving mouths')
for name, body in zip(blocks[1::2], blocks[2::2]):
    movers = []
    for m in re.finditer(r'<Person look=\{(\w+)\}', body):
        look = m.group(1)
        i, depth = m.end(), 0
        while i < len(body):
            c = body[i]
            if c == '{': depth += 1
            elif c == '}': depth -= 1
            elif depth == 0 and body.startswith('/>', i): break
            i += 1
        props = body[m.end():i]
        if re.search(r'(^|\s)talking(=|\s|$)', props):
            movers.append(f'{look}(generic flapping!)'); ok = False
        v = re.search(r"viseme=\{lip\(t,(?: T,)? '(\w+)'\)\}", props)
        if v:
            who = v.group(1)
            movers.append(f'{look}<-{who}')
            owner = {'narrator': 'MONK', 'christ': 'CHRIST', 'damascene': 'JOHN_DAMASCENE', 'dandolo': 'DANDOLO', 'jp2': 'JPII', 'bartholomew': 'BARTHOLOMEW'}
            alias = {'BART': 'BARTHOLOMEW'}  # per-video variants of a cast look
            if who in owner and alias.get(look, look) != owner[who]: ok = False
    # MonkCell carries the monk with the narrator's lip sync
    if '<MonkCell' in body: movers.append('MONK<-narrator (MonkCell)')
    print(f'   {name:<9} {", ".join(movers) if movers else "no moving mouths (narrator off screen)"}')
mc = re.search(r'const MonkCell[\s\S]*?</g>\n  \);', src)
if 'const MonkCell' in src and (not mc or "viseme={lip(t, T, 'narrator')}" not in mc.group(0)): ok = False
print('LIP-SYNC QA: PASS' if ok else 'LIP-SYNC QA: FAIL')
sys.exit(0 if ok else 1)
